import CustomEvent from "./customevent";
import { Logger, LOGGER_LEVEL } from "./logger";
import { bindProviderGlToSource } from "./provider_gl_bind";
import {
  createElement,
  createOnceWarner,
  normalizeDegree,
  createMapInfo,
  normalizeArg,
  isUsableTransparency,
  warnGlobalZoomSettingsDeprecated,
  warnMaplatAppDeprecated
} from "./functions";
import EventTarget from "ol/events/Target";
import { transform, toLonLat } from "ol/proj";
import { MaplatMap } from "./map_ex";
import { defaults, DragRotateAndZoom } from "ol/interaction";
import { altKeyOnly } from "ol/events/condition";
import { HistMap } from "./source/histmap";
import { TmsMap } from "./source/tmsmap";
import { BackmapSource, MaplatSource, mapSourceFactory } from "./source_ex";
import {
  getUnusableSources,
  IiifDeliveryError,
  isUnusableSource,
  setUnusableSources,
  unusableSource,
  type UnusableSourceEntry
} from "./iiif/delivery";
import { ViewpointArray } from "./source/mixin";
import { mapMetaIiif } from "./iiif/section";
// META_KEYS の正本は依存の無い src/meta_keys.ts（@maplat/core/common の分割で source/mixin.ts から移した）
import { META_KEYS } from "./meta_keys";
import { recursiveRound } from "./math_ex";
import { ownEntry } from "./own-lookup";
import {
  normalizeLayers,
  addIdToPoi,
  normalizeLayer,
  normalizePoi
} from "./normalize_pois";
import { applyPoiTemplates } from "./template_works";
import {
  addMarkerItem,
  backMarkerDataAt,
  centerOnOutsidePoi,
  locateMerc,
  backMercAtPixel,
  classifyMarker,
  lnglatOf,
  placeMarkerLayers,
  pullBackInside,
  replaceMarkers,
  settleOutsideSelection,
  type MarkerItem,
  type OutsideSelection
} from "./outside_pois";
import { Geolocation } from './geolocation';
import { ViewportOffsetCache, measureViewportOffset } from "./viewport_offset";
import { AttributionDisplay, displayedAttributionSources, resolveAttributionLang } from "./attribution";
import { TextLayerDisplay } from "./text_layer";
import { notTextLayer } from "./text_layer_style";
import { IconAnimationDisplay, type MarkerAnimation } from "./icon_animation";

import { Coordinate } from "ol/coordinate";
import BaseEvent from "ol/events/Event";

// サニタイズ層の公開窓口（許可リストの正本は src/sanitize.ts の1箇所のみ）
export { sanitizeHtml, escapeAttr, toPlainText, buildSlideAttrs } from "./sanitize";

/** EPSG:3857 → 経緯度。経度は ±180 に巻き戻す（ol の toLonLat と同じ規則）。
 *  <maplat-app> の getMapEnvelope・getViewExtent が使う（旧クラスは transform のまま）。 */
export function mercToLngLat(merc: readonly number[]): [number, number] {
  const ll = toLonLat(merc as Coordinate);
  return [ll[0]!, ll[1]!];
}

/** 既定のピンの画像（POI にも祖先にも icon が無いマーカーに地図が描く画像）。 */
export function defaultPinIcon(selected = false): string {
  return selected ? assets.defaultpin_selected : assets.defaultpin;
}

/** これより長く押し続けた（押してから離すまで）あとは、押せる文字を押したことにしない（ms）。 */
const TEXT_LONG_PRESS_MS = 500;

/**
 * 起動時と起動後で共有する機能系キーの既定値（prepareMap と applyRuntimeOptions が読む）。
 * export しない（公開面を増やさない）。`controls` は起動時だけの値なので表に入れない（共有インスタンス回避）。
 */
const RUNTIME_DEFAULTS = {
  noRotate: false,
  northUp: false,
  homeMarginPixels: 50,
  tapDuration: 3000,
  tapUIVanish: false,
  debug: false
} as const;

/** テンプレート類（コンテンツ側）の既定: 設定ファイルの値、無ければ false。 */
function contentOption(appData: any, key: "poiTemplate" | "poiStyle" | "iconTemplate"): unknown {
  return appData?.[key] ?? false;
}

/**
 * POI に描くピンの画像。選択中は `selectedIcon`、無ければ既定のピン（`defaultPinIcon`）。
 * 範囲内と範囲外で見た目を変えないため、setMarker と redrawMarkers が同じ関数を読む。
 */
function markerIconFor(core: { __selectedMarker?: any }, data: any): any {
  const selected = core.__selectedMarker == data.namespaceID;
  if (!data.icon) return defaultPinIcon(selected);
  return selected && data.selectedIcon ? data.selectedIcon : data.icon;
}

/**
 * POI のピンの動き（機能 icon-animation）。`when: "selected"` は、選んでいる POI だけ動かす。
 * 動かさないときは undefined（止まったピン）。値の決まり方は createIconSet が済ませている。
 * コマ送りの画像（sprite）は、動かさない間も 1 コマ目を切り出すので、paused を付けて返す。既定のピンはコマに切らない。
 */
function markerAnimationFor(core: { __selectedMarker?: any }, data: any): MarkerAnimation | undefined {
  const animation = normalizeIconAnimation(data.iconAnimation);
  if (!animation) return undefined;
  const waiting = animation.when === "selected" && core.__selectedMarker != data.namespaceID;
  if (animation.type !== "sprite") return waiting ? undefined : animation;
  if (!data.icon) return undefined;
  return { ...animation, paused: waiting || animation.fps === 0 || animation.frames === 1 };
}

/**
 * POI を、格納している実体と、テンプレートを当てる祖先（近い段から順）で引く。
 * 祖先はアプリの層なら [層, アプリ]、地図の層なら [層, 地図（source）, アプリ]（1.2 までと同じ。マーカーの描画と同じ）。
 * アプリの層（`#` なし）は最初に当たったもの、地図の層（`#` あり）は最後に当たったもの。
 */
function findPoiEntry(app: any, id: string): { poi: any; ancestors: any[] } | undefined {
  if (!id.includes("#")) {
    for (const key of Object.keys(app.pois)) {
      const cluster = app.pois[key];
      for (const poi of cluster.pois) {
        if (poi.id === id) return { poi, ancestors: [cluster, app] };
      }
    }
    return undefined;
  }
  const splits = id.split("#");
  const source = ownEntry<MaplatSource>(app.cacheHash, splits[0]) as any;
  if (!source?.pois) return undefined;
  let ret: { poi: any; ancestors: any[] } | undefined;
  for (const key of Object.keys(source.pois)) {
    const cluster = source.pois[key];
    for (const poi of cluster.pois) {
      if (poi.id === splits[1]) ret = { poi, ancestors: [cluster, source, app] };
    }
  }
  return ret;
}

interface AppData {
  sources: string[];
  lang?: string;
  pois?: any;
  homePosition?: Coordinate;
  defaultZoom?: number;
  zoomRestriction?: boolean;
  /** @deprecated 全体の最大・最小ズームは非推奨。レイヤ単位の設定（各ソースの minZoom）へ寄せる。2.0 で削除 */
  minZoom?: number;
  /** @deprecated 全体の最大・最小ズームは非推奨。レイヤ単位の設定（各ソースの maxZoom）へ寄せる。2.0 で削除 */
  maxZoom?: number;
  appName?: string;
  /** 「この地図について」の本文とリンク（読んで見せるのは層 B。読み方は @maplat/core/about） */
  about?: MaplatAbout;
  fakeGps?: Coordinate;
  fakeRadius?: number;
  noRotate?: boolean;
  poiTemplate?: string;
  poiStyle?: string;
  iconTemplate?: string;
  startFrom?: string;
  controls?: any[];
  northUp?: boolean;
  tapDuration?: number;
  homeMarginPixels: number;
  tapUIVanish: boolean;
}

type PositionSet = { x: number; y: number; zoom: number; rotation: number };
interface Restore {
  mapID?: string;
  backgroundID?: string;
  position?: PositionSet;
  transparency?: number;
  hideMarker?: number;
  hideLayer?: string;
  hideTextLayer?: string;
}

// 切替前の地図の視点（地図の座標系の値）。変換核
// __convertParameters の入力で、view の getCenter / getZoom / getDecimalZoom /
// getRotation をそのまま控えたもの。
interface CapturedViewState {
  center: Coordinate;
  zoom: number;
  decimalZoom: number;
  rotation: number;
}

// 非表示中（寸法 0）・初期化済みの changeMap で保留した視点確定。
// from/state は非表示中の最初の切替の時点の値のまま保つ（非表示の間は view が
// 動かないので、それが「最後に表示していた地図と視点」である）。state が無いのは
// 控えた値が有限でなかった場合で、再表示時は goHome で確定する。
interface PendingView {
  from: MaplatSource;
  state?: CapturedViewState;
  position?: PositionSet;
  positionMapID?: string;
}

// ライフサイクルの段階の正本は element_contract.ts の LIFECYCLE_PHASES
// （element_contract.ts は何も import しないので依存は増えない。動くピンの値の読み方 normalizeIconAnimation もここから読む）
import { normalizeIconAnimation, type LifecyclePhaseId, type MapMeta } from "./element_contract";

interface LifecycleContext {
  phaseId: LifecyclePhaseId;
  appData?: any;
  mapDivDocument?: HTMLElement | null;
  core: MaplatApp;
  uiHookResults?: Partial<Record<LifecyclePhaseId, any>>;
  uiHookResult?: any;
}

interface UiHooks {
  onSettingLoaded?: (context: LifecycleContext) => Promise<any> | any;
  onAppdataReady?: (context: LifecycleContext) => Promise<any> | any;
  onUiConfigure?: (context: LifecycleContext) => Promise<any> | any;
  onCoreDomReady?: (context: LifecycleContext) => Promise<any> | any;
  onUiDomReady?: (context: LifecycleContext) => Promise<any> | any;
  onCoreReady?: (context: LifecycleContext) => Promise<any> | any;
  onUiReady?: (context: LifecycleContext) => Promise<any> | any;
}

const lifecycleHookMap: Record<LifecyclePhaseId, keyof UiHooks> = {
  "setting-loaded": "onSettingLoaded",
  "appdata-ready": "onAppdataReady",
  "ui-configure": "onUiConfigure",
  "core-dom-ready": "onCoreDomReady",
  "ui-dom-ready": "onUiDomReady",
  "core-ready": "onCoreReady",
  "ui-ready": "onUiReady"
};

export class GPSErrorEvent extends BaseEvent {
  detail: string;
  constructor(detail: string) {
    super("gps_error");
    this.detail = detail;
  }
}

export class GPSResultEvent extends BaseEvent {
  detail: any;
  constructor(detail: any) {
    super("gps_result");
    this.detail = detail;
  }
}

export class GPSRequestEvent extends BaseEvent {
  constructor() {
    super("gps_request");
  }
}

// POI レイヤ未解決時の開発用 warning ヘルパ
// getPoiLayer には置かない（state 復元経路 :1546-1553 が直接呼ぶ query 契約）。
// "main" 先頭ガードは仕様上の拒否であり warning 対象外。
function warnPoiLayerNotFound(id: string, api: string) {
  console.warn(
    `MaplatCore: POI layer "${id}" not found (${api}). Pass namespaceID (e.g. "<mapID>#<layerId>" for map-derived layers), not the layer-local id.`
  );
}

// div を HTMLElement で受けたとき（id 無し）に内部の子要素の id 接頭辞を一意にする連番
let elementDivSeq = 0;

// 公開型: listPoiLayers の戻り値要素
export interface PoiLayer {
  id: string;
  namespaceID: string;
  name: string | Record<string, string>;
  pois: any[];
  hide?: boolean;
  icon?: string;
  selectedIcon?: string;
  [key: string]: any;
}

// 公開型: 線・面の種類と、clearLine／clearVector の絞り込み（#91）
export type VectorType = "Line" | "Polygon";
export interface VectorFilter {
  type?: VectorType;
}

// addLine／addVector で登録した線・面の 1 件
interface VectorEntry {
  id: string;
  data: any; // 描画に使う写し（呼び手の data は変えない）
  kind: VectorType; // data.type === "Line" なら "Line"、それ以外は "Polygon"
  feature?: any; // 描いた OL の Feature（未描画・座標変換中は undefined）
  drawToken: number; // 描画の世代。古い変換の完了を捨てるのに使う
}

/**
 * <maplat-app> が Core の実装にだけ求める内部面。
 * 公開面ではない（公開文書には載せない）。要素は `as any` でなくこの型で受ける。
 * @internal
 */
export interface ElementImplementationInternals {
  /** sourceLoaded の { mapID, usable }[] の材料（cacheHash の同一性）。 */
  sourceLoadedDetail(sources: unknown): { mapID: string | null; usable: boolean }[];
  /** pixel → 地図の座標 → merc の連鎖（旧 clientPointToLngLat と同じ・点検なし）。 */
  pixelToMerc(pixel: readonly [number, number]): Promise<number[] | undefined>;
  /** 表示領域の大きさ（pixel）。地図が無い・寸法が 0 以下なら undefined。 */
  viewportSize(): [number, number] | undefined;
  /** 前面と背面の地図の大きさを測り直す。 */
  updateSize(): void;
  /** 中心の目印の表現を当てる。 */
  setCenterMarker(next: { hidden?: boolean; src?: string | null }): void;
  /** 起動後の機能系キー・テンプレート・icon を当てる（undefined は既定／設定ファイル）。 */
  applyRuntimeOptions(values: Record<string, unknown>): void;
}

/**
 * 旧 API のアプリ本体（OpenLayers の地図・POI・GPS 等を持つクラス）。
 *
 * @deprecated `MaplatApp` クラスは非推奨です。代わりに `<maplat-app>` 要素
 *   （`@maplat/core/element`）を使ってください。1.x では従来どおり使えますが、
 *   このクラスは 2.0 で閉じます（2.0 で削除します）。移行の対応表は
 *   `docs/api/maplat-app.md`（日本語は `docs/api/maplat-app.ja.md`）。
 */
export class MaplatApp extends EventTarget implements ElementImplementationInternals {
  // Static method declaration
  /**
   * 旧 API の生成口（`new MaplatApp(option)` のあと `waitReady` を待つ）。
   *
   * @deprecated `MaplatApp` クラスは非推奨です。代わりに `<maplat-app>` 要素
   *   （`@maplat/core/element`）を使ってください。1.x では従来どおり使えますが、
   *   この口は 2.0 で閉じます（2.0 で削除します）。
   */
  static createObject: (option: any) => Promise<MaplatApp>;

  translateUI = false;
  stateBuffer: Restore = {};
  mobileMapMoveBuffer?: ViewpointArray;
  waitReady: Promise<any>; // Changed to Promise<any> to match settingLoader
  changeMapSeq?: Promise<void>;
  appData?: AppData;
  backMap?: MaplatMap;
  mercSrc?: BackmapSource;
  mercBuffer: any;
  timer: any = undefined;
  appName: any;
  cacheHash: any;
  currentPosition: any;
  startFrom? = "";
  from?: MaplatSource;
  mapObject: any;
  mapboxMap: any;
  maplibreMap: any;
  pois: any;
  poiTemplate?: string;
  poiStyle?: string;
  iconTemplate?: string;
  logger: Logger;
  icon?: string;
  selectedIcon?: string;
  homePosition?: [number, number];
  geolocation?: Geolocation;
  moveTo_ = false;
  gpsEnabled_ = false;
  firstGpsRequest_ = false;
  initialGpsMove_ = false;
  private __backMapMoving = false;
  private __backMapErrorWarned = false;
  /** @internal 選択中の POI の namespaceID（範囲外の扱いは src/outside_pois.ts が読む） */
  __selectedMarker?: any;
  /** @internal 範囲外の POI を選んでいる間の状態（src/outside_pois.ts が読む） */
  __outsideSelection?: OutsideSelection;
  /** @internal 範囲外の POI を描かない指定（hide-outside-pois。src/outside_pois.ts が読む） */
  __hideOutsidePois = false;
  /** @internal 範囲外の選択を外した後の引き戻しの予約（selectMarker で取り消す） */
  __pullBackTimer?: { cancelled?: boolean };
  // 可視化時の自己修復（issue #101）で使うリソース参照。
  private __resizeObserver: ResizeObserver | null = null;
  // 前面と背面の viewport のずれ（紙の外のポインタの移動で毎回測らないために取っておく）
  private __viewportOffset?: ViewportOffsetCache;
  private __visibilityHandler = () => {
    this.__applyInitialViewpoint();
    this.__schedulePendingView();
  };
  // 非表示中の changeMap で保留した視点確定と、その適用の予約状態。
  private __pendingView: PendingView | null = null;
  private __pendingViewScheduled = false;
  // 中心の目印の img（setCenterMarker が表現を当てる）
  private __centerMarkerImg?: HTMLImageElement;
  private lifecycleHookResults: Partial<Record<LifecyclePhaseId, any>> = {};
  private __init = true;
  private __redrawMarkerBlock = false;
  private __redrawMarkerThrottle: MaplatSource[] = [];
  private __transparency: any;
  // 線・面の登録簿と連番。Object.create(MaplatApp.prototype) の殻でも
  // 動くよう初期化子に頼らず遅延で作る（__vectorStore・連番は undefined を 0 とみなす）。
  private __vectors?: Map<string, VectorEntry>;
  private __vectorSeq?: number;
  private __vectorDrawSeq?: number;
  // 表示中の現代の地図の出典の表示（src/attribution.ts）と、appOption.lang（言語の候補の 1 つ）
  private __attribution?: AttributionDisplay;
  private __attributionLangOption?: unknown;
  // 文字のレイヤーの描画（src/text_layer.ts）。レイヤーの写しと隠した状態は要素が持ち、地図を作ったときに渡す。
  // MaplatApp の prototype は公開面として固定しているので、メソッドにせず要素がこのフィールドを直接読む
  private __textLayer?: TextLayerDisplay;
  // 動くピン（機能 icon-animation）の描画と時計（src/icon_animation.ts）。同じ理由でフィールドに持つ
  __iconAnimation?: IconAnimationDisplay;

  lastClickEvent: any;

  // ---- 起動時だけ効くキー（起動後は変更不可） ----
  // 公開面は getter のみ（TypeScript 上は readonly）。実行時は lockStartupFields() が
  // 警告して無視する setter を足す（strict mode の代入で例外にしないため）。
  // Core 自身の書き込みは下の __ で始まる保管場所へ行う。
  // lockStartupFields() の setter だけが読む（private だと未使用扱いになるので protected）
  /** @internal */
  protected __startupLocked = false;
  /** @internal */
  protected __startupWarner?: (key: string, message: string) => void;
  private __appid = "sample";
  private __mapDiv = "map_div";
  private __mapDivDocument: HTMLElement | null = null;
  private __enableCache = false;
  private __noRotate = false;
  private __alwaysGpsOn = false;
  private __overlay = true;
  private __googleApiKey?: string;
  private __restoreSession = false;
  private __initialRestore: Restore = {};
  private __uiHooks?: UiHooks;
  private __fakeGps: any = false;
  private __fakeRadius?: number;
  // 設定ファイルの機能系キーの扱い
  private __elementMode = false;
  private __settingFileKeys?: Set<string>;
  private __featureKeyWarner?: (key: string, message: string) => void;

  /** アプリ ID（appOption.appid）。起動後は変更不可。 */
  get appid(): string {
    return this.__appid;
  }
  /** 地図の箱の id（要素で渡したときは内部の子要素の id 接頭辞）。起動後は変更不可。 */
  get mapDiv(): string {
    return this.__mapDiv;
  }
  /** 地図の箱の要素。起動後は変更不可。 */
  get mapDivDocument(): HTMLElement | null {
    return this.__mapDivDocument;
  }
  /** タイルキャッシュを使うか（appOption.enableCache）。起動後は変更不可。 */
  get enableCache(): boolean {
    return this.__enableCache;
  }
  /** 回転操作を止めるか（appOption.noRotate ／設定ファイル）。起動後は変更不可。 */
  get noRotate(): boolean {
    return this.__noRotate;
  }
  /** 常時 GPS モード（appOption.alwaysGpsOn）。起動後は変更不可。 */
  get alwaysGpsOn(): boolean {
    return this.__alwaysGpsOn;
  }
  /** 背面地図を持つか（appOption.overlay）。起動後は変更不可。 */
  get overlay(): boolean {
    return this.__overlay;
  }
  /** Google の API キー（appOption.googleApiKey）。起動後は変更不可。 */
  get googleApiKey(): string | undefined {
    return this.__googleApiKey;
  }
  /** 状態を localStorage に保存・復元するか（appOption.restoreSession）。起動後は変更不可。 */
  get restoreSession(): boolean {
    return this.__restoreSession;
  }
  /** 起動時に使った復元値（appOption.restore または localStorage）。起動後は差し替え不可。 */
  get initialRestore(): Restore {
    return this.__initialRestore;
  }
  /** 偽 GPS の中心（appOption.fake が真のときの設定ファイルの fakeGps）。起動後は変更不可。 */
  get fakeGps(): any {
    return this.__fakeGps;
  }
  /** 偽 GPS の半径（同上）。起動後は変更不可。 */
  get fakeRadius(): number | undefined {
    return this.__fakeRadius;
  }
  /** 起動時の hook（appOption.uiHooks）。起動後は変更不可。 */
  private get uiHooks(): UiHooks | undefined {
    return this.__uiHooks;
  }

  /**
   * 機能系キーを appOption ＞ 設定ファイル ＞ 既定値 の順で決める。
   * 「与えられたか」は undefined / null で判定する（false・0 は与えられた値）。
   * 要素の経路（<maplat-app>）では設定ファイルの値を読まない。旧クラスの経路では読むが、
   * メジャー版で廃止する旨を 1 回警告する。
   */
  private __featureOption<T>(appOption: any, key: string, defaultValue: T): T {
    const fromOption = appOption?.[key];
    if (fromOption != null) return fromOption as T;
    const fromSetting = (this.appData as any)?.[key];
    if (fromSetting == null) return defaultValue;
    const fromFile = !this.__settingFileKeys || this.__settingFileKeys.has(key);
    if (!fromFile) return fromSetting as T;
    // キーごと・インスタンスごとに 1 回だけ警告するしくみは createOnceWarner に置く
    if (!this.__featureKeyWarner) this.__featureKeyWarner = createOnceWarner();
    if (this.__elementMode) {
      this.__featureKeyWarner(
        key,
        `<maplat-app>: the setting file key "${key}" is a presentation (feature) setting and is ignored; ` +
          `give it as an attribute or property of the element instead.`
      );
      return defaultValue;
    }
    this.__featureKeyWarner(
      key,
      `MaplatApp: reading the feature key "${key}" from the setting file is deprecated and will be ` +
        `removed in the next major version; pass it in appOption (or as an attribute of <maplat-app>) instead.`
    );
    return fromSetting as T;
  }

  // Maplat App Class
  constructor(appOption: any) {
    super();
    appOption = normalizeArg(appOption);
    // 旧 API（クラス）の非推奨を、同一プロセスで 1 回だけ告知する
    // （重複の排除は src/functions.ts の warnMaplatAppDeprecated がモジュール水準で持つ。
    //   インスタンスごとではないので、旧クラスを 2 つ作っても警告は 1 回）。
    // 要素（<maplat-app>）は内部でこのクラスを作るが、その経路では警告しない。見分けは
    // option の内部キー "__maplatElementMode" の**有無**（in）で行い、値では行わない。
    // 根拠: src/element.ts の createImplementation は、通常モードで true・旧 UI API の互換層
    // （MaplatUI。<maplat-app> を経由する）の互換モードで false を、必ずこのキーに入れて作る。
    // ∴ 値で見分けると、互換モード（false）だけ「要素の経路なのに警告する」ことになる。
    if (!(appOption && "__maplatElementMode" in appOption)) warnMaplatAppDeprecated();
    this.__appid = appOption.appid || "sample";
    // 要素（<maplat-app>）の経路: 設定ファイルの機能系キーを読まない
    this.__elementMode = appOption.__maplatElementMode === true;
    // Mapbox GL JS support
    const mapboxgl = appOption.mapboxgl || (typeof window !== 'undefined' ? (window as any).mapboxgl : undefined);
    if (mapboxgl && appOption.mapboxToken) {
      mapboxgl.accessToken = appOption.mapboxToken;
    }

    // MapLibre GL JS support (separate from Mapbox)
    if (appOption.googleApiKey) {
      this.__googleApiKey = appOption.googleApiKey;
    }

    // div は id 文字列（従来）か HTMLElement（<maplat-app> 等）。要素で渡された場合、
    // mapDiv は内部の子要素（_front / _back 等）の id の接頭辞にだけ使うので、要素に id が
    // 無ければ要素へ id を付けずに一意の接頭辞を作る。
    const div = appOption.div;
    if (div && typeof div === "object" && (div as Node).nodeType === 1) {
      this.__mapDivDocument = div as HTMLElement;
      this.__mapDiv = (div as HTMLElement).id || `maplat_app_${++elementDivSeq}`;
    } else {
      this.__mapDiv = div || "map_div";
      this.__mapDivDocument = document.querySelector(`#${this.__mapDiv}`);
    }
    this.mapDivDocument!.classList.add("maplat");
    this.logger = new Logger(
      appOption.debug ? LOGGER_LEVEL.ALL : LOGGER_LEVEL.INFO
    );
    this.__enableCache = appOption.enableCache || false;
    this.icon = appOption.icon;
    this.selectedIcon = appOption.selectedIcon;

    this.translateUI = appOption.translateUI;
    this.__uiHooks = appOption.uiHooks;
    const setting = appOption.setting;
    if (appOption.restore) {
      if (appOption.restoreSession) this.__restoreSession = true;
      this.__initialRestore = appOption.restore;
    } else if (appOption.restoreSession) {
      this.__restoreSession = true;
      const lastEpoch = parseInt(localStorage.getItem("epoch") || "0");
      const currentTime = Math.floor(new Date().getTime() / 1000);
      if (lastEpoch && currentTime - lastEpoch < 3600) {
        this.initialRestore.mapID =
          localStorage.getItem("mapID") ||
          localStorage.getItem("sourceID") ||
          undefined;
        this.initialRestore.backgroundID =
          localStorage.getItem("backgroundID") ||
          localStorage.getItem("backID") ||
          undefined;
        this.initialRestore.position = {
          x: parseFloat(localStorage.getItem("x") || "0"),
          y: parseFloat(localStorage.getItem("y") || "0"),
          zoom: parseFloat(localStorage.getItem("zoom") || "0"),
          rotation: parseFloat(localStorage.getItem("rotation") || "0")
        };
        this.initialRestore.transparency = parseFloat(
          localStorage.getItem("transparency") || "0"
        );
        this.initialRestore.hideMarker = parseInt(
          localStorage.getItem("hideMarker") || "0"
        );
        this.initialRestore.hideLayer =
          localStorage.getItem("hideLayer") || undefined;
        // 文字のレイヤー（<maplat-app> の text-layer）の隠している id（「,」でつないだもの）
        this.initialRestore.hideTextLayer =
          localStorage.getItem("hideTextLayer") || undefined;
        // restoreExtensionKeys: 層 B の拡張キー（showBorder 等）も同じ期限で読む。
        // 値は localStorage の文字列のまま（型は書いた側が知っている）。無いキーは載せない。
        const extensionKeys = appOption.restoreExtensionKeys;
        if (Array.isArray(extensionKeys)) {
          for (const key of extensionKeys) {
            if (typeof key !== "string" || key in this.__initialRestore) continue;
            const value = localStorage.getItem(key);
            if (value !== null) (this.__initialRestore as any)[key] = value;
          }
        }
      }
    }
    // <maplat-app> の map-id・transparency（属性 ＞ restore ＞ localStorage）。
    // restore として渡すと localStorage の読み込みが止まるので、読んだ後に上書きする。
    // 地図を差し替えたときは、別の地図の座標系の position を捨てる。
    const restoreOverride = appOption.__restoreOverride as Restore | undefined;
    if (restoreOverride) {
      const merged: Restore = { ...this.__initialRestore };
      if (
        restoreOverride.mapID !== undefined &&
        restoreOverride.mapID !== merged.mapID
      ) {
        delete merged.position;
      }
      for (const [key, value] of Object.entries(restoreOverride)) {
        if (value !== undefined) (merged as any)[key] = value;
      }
      this.__initialRestore = merged;
    }
    // Add UI HTML Element
    // 中心の目印。id は旧来の CSS・UI のため残し、class maplat-center-marker を
    // 表現の差し替え口として足す（<maplat-app> の no-center-marker / center-marker-src も使う）
    const newElems =
      createElement(`<img id="center_circle" class="prevent-default maplat-center-marker" alt=""
            style="position:absolute;top:50%;left:50%;margin-top:-10px;
            margin-left:-10px;" src="${assets.redcircle}">`);
    // 表現を当て直す口（setCenterMarker）のために、作った img を控える
    this.__centerMarkerImg = newElems[0] as HTMLImageElement;
    [...newElems].reverse().forEach(elem => {
      this.mapDivDocument!.insertBefore(
        elem,
        this.mapDivDocument!.firstChild
      );
    });

    // Inject styles for .maplat (replacing core.less)
    const styleId = 'maplat-core-style';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.innerHTML = `
        .maplat * {
          -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
        }
      `;
      document.head.appendChild(style);
    }

    const prevDefs = this.mapDivDocument!.querySelectorAll(".prevent-default");
    prevDefs.forEach(target => {
      target.addEventListener("touchstart", (evt: any) => {
        evt.preventDefault();
      });
    });
    // 「与えられたか」は undefined で判定。overlay: undefined を渡しても既定の true
    this.__overlay = appOption.overlay ?? true;
    if (this.overlay) {
      this.mapDivDocument!.classList.add("with-opacity");
    }
    this.waitReady = (async () => {
      const x = await this.settingLoader(setting);
      return this.handleSetting(x, appOption);
    })();
    // ここから先、起動時だけ効くキーへの外からの代入は警告して無視する
    this.__startupLocked = true;
  }

  /**
   * @internal 中心の目印の表現を当てる。既定の画像は Core が持つ assets.redcircle で、
   * 要素は「既定 src の控え」を持たない。
   */
  setCenterMarker(next: { hidden?: boolean; src?: string | null }): void {
    const img = this.__centerMarkerImg;
    if (!img) return;
    const hidden = next.hidden === true;
    img.hidden = hidden;
    img.style.display = hidden ? "none" : "";
    if (next.src) {
      img.setAttribute("src", next.src);
      // 大きさの違う画像でも中心に置く（既定の画像は 20px 角を margin -10px で寄せている）
      img.style.margin = "0";
      img.style.transform = "translate(-50%, -50%)";
      img.classList.add("maplat-center-marker--custom");
    } else {
      img.setAttribute("src", assets.redcircle);
      img.style.margin = "-10px 0 0 -10px";
      img.style.transform = "";
      img.classList.remove("maplat-center-marker--custom");
    }
  }

  /**
   * @internal 起動後の機能系キー・テンプレート・icon を当てる。
   * `undefined` は「与えられていない」＝ Core の既定（RUNTIME_DEFAULTS）／設定ファイルの値。
   * キーの有無は `in` で見る（`{ northUp: undefined }` は「外された」を意味する）。
   */
  applyRuntimeOptions(values: Record<string, unknown>): void {
    const map = this.mapObject;
    if ("northUp" in values && map) {
      map.northUp = (values.northUp ?? RUNTIME_DEFAULTS.northUp) as boolean;
    }
    if ("homeMarginPixels" in values && map) {
      map.homeMarginPixels = (values.homeMarginPixels ?? RUNTIME_DEFAULTS.homeMarginPixels) as number;
    }
    if ("debug" in values) {
      this.logger = new Logger(
        (values.debug ?? RUNTIME_DEFAULTS.debug) ? LOGGER_LEVEL.ALL : LOGGER_LEVEL.INFO
      );
    }
    let redraw = false;
    for (const prop of ["icon", "selectedIcon"] as const) {
      if (!(prop in values)) continue;
      this[prop] = values[prop] as string | undefined;
      redraw = true;
    }
    for (const prop of ["poiTemplate", "poiStyle", "iconTemplate"] as const) {
      if (!(prop in values)) continue;
      this[prop] = (values[prop] ?? contentOption(this.appData, prop)) as any;
      redraw = true;
    }
    if ("hideOutsidePois" in values) {
      this.__hideOutsidePois = values.hideOutsidePois === true;
      redraw = true;
      // 文字のレイヤーも、範囲外を描くかに従う
      this.__textLayer?.refresh();
    }
    // 描き直しは 1 回だけ（今の要素の applyRuntimeChanges と同じ）
    if (redraw && this.from) this.redrawMarkers();
  }

  private buildLifecycleContext(
    phaseId: LifecyclePhaseId,
    appDataOverride?: any
  ): LifecycleContext {
    return {
      phaseId,
      appData: appDataOverride ?? this.appData,
      mapDivDocument: this.mapDivDocument,
      core: this,
      uiHookResults: { ...this.lifecycleHookResults }
    };
  }

  private async runLifecyclePhase(
    phaseId: LifecyclePhaseId,
    appDataOverride?: any
  ): Promise<LifecycleContext> {
    this.logger?.debug?.(`lifecycle:${phaseId}`);
    const context = this.buildLifecycleContext(phaseId, appDataOverride);
    const hookName = lifecycleHookMap[phaseId];
    const hook = this.uiHooks?.[hookName];
    if (hook) {
      try {
        const result = await hook(context);
        this.lifecycleHookResults[phaseId] = result;
        context.uiHookResult = result;
        context.uiHookResults = { ...this.lifecycleHookResults };
      } catch (error) {
        this.logger?.debug?.(`lifecycle:error:${phaseId}`);
        this.dispatchEvent(new CustomEvent("lifecycle:error", { phaseId, error }));
        throw error;
      }
    }
    this.dispatchEvent(
      new CustomEvent(`lifecycle:${phaseId}`, context)
    );
    return context;
  }

  // Async initializers 1: Load application setting
  async settingLoader(setting: any) {
    if (setting) return setting;
    const response = await fetch(`apps/${this.appid}.json`);
    return response.json();
  }

  // Async initializer 6: Load pois setting => move to normalize_pois.js
  // Async initializer 8: Load sources setting asynchronous
  async sourcesLoader(mapReturnValue: any) {
    const dataSource = this.appData!.sources;
    const sourcePromise: Promise<any>[] = [];
    const commonOption = {
      homePos: mapReturnValue.homePos,
      defZoom: mapReturnValue.defZoom,
      zoomRestriction: mapReturnValue.zoomRestriction,
      mercMinZoom: mapReturnValue.mercMinZoom,
      mercMaxZoom: mapReturnValue.mercMaxZoom,
      enableCache: this.enableCache,
      key: this.googleApiKey,
      mapboxMap: this.mapboxMap, // Pass mapbox map instance
      maplibreMap: this.maplibreMap // Pass maplibre map instance
    };
    dataSource.forEach(option => {
      // IIIF の地図の失敗（IIIF の取得に失敗した・配れない等）だけを受けて印に変える。
      // それ以外の失敗の扱いは今のまま変えない（起動を止める）
      sourcePromise.push(
        mapSourceFactory(option, commonOption).catch(err =>
          err instanceof IiifDeliveryError
            ? unusableSource(option, err)
            : Promise.reject(err)
        )
      );
    });
    return Promise.all(sourcePromise);
  }
  // Async initializers 2: Handle application setting
  async handleSetting(setting: any, appOption: any) {
    await this.runLifecyclePhase("setting-loaded", setting);
    this.appData = normalizeArg(setting as Record<string, any>) as AppData;
    // 設定ファイル（または appOption.setting）が持っていたキーを hook が触る前に控える。
    // 機能系キーの廃止警告は、ここに載っていたキーだけを対象にする（UI が後で足す値は除く）。
    this.__settingFileKeys = new Set(Object.keys(this.appData || {}));
    await this.runLifecyclePhase("appdata-ready");
    await this.runLifecyclePhase("ui-configure");
    const mapReturnValue = await this.prepareMap(appOption);
    await this.runLifecyclePhase("ui-dom-ready");
    const x = await normalizeLayers(this.appData!.pois || [], this);
    await this.handlePois(x, mapReturnValue);
    this.initGeolocation(appOption);
  }
  // Async Initializers 2.5: For geolocation settings
  initGeolocation(appOption: any) {
    this.__alwaysGpsOn = appOption.alwaysGpsOn || false;
    const geolocation = this.geolocation = new Geolocation({
      timerBase: appOption.fake as boolean,
      homePosition: this.appData!.homePosition!
    });

    // alwaysGpsOnモードでは起動時からGPS有効、そうでなければ無効
    if (this.alwaysGpsOn) {
      geolocation.setTracking(true);
      this.gpsEnabled_ = true;
      this.initialGpsMove_ = true;
    } else {
      geolocation.setTracking(false);
      this.gpsEnabled_ = false;
    }

    geolocation.on("change", () => {
      (async () => {
        const map = this.mapObject;
        const overlayLayer = map.getLayer("overlay").getLayers().item(0);
        const firstLayer = map.getLayers().item(0);
        const source = (overlayLayer ? overlayLayer.getSource() : firstLayer.getSource());
        const lnglat = geolocation.getPosition();
        const acc = geolocation.getAccuracy();
        if (!lnglat || !acc) return;

        let ignoreMove = !this.moveTo_ && !this.firstGpsRequest_;
        if (this.alwaysGpsOn) {
          ignoreMove = !this.initialGpsMove_;
        }
        // 範囲外の POI を選んでいる間は、GPS で中心を動かさない
        if (this.__outsideSelection) {
          ignoreMove = true;
        }

        const insideCheck = await source.setGPSMarkerAsync({ lnglat, acc }, ignoreMove);
        this.moveTo_ = false;
        this.firstGpsRequest_ = false;
        this.initialGpsMove_ = false;

        if (!insideCheck) {
          // 本流モードでは範囲外エラー時にGPSオフ、傍流モードでは継続
          if (!this.alwaysGpsOn) {
            this.handleGPS(false, true);
          }
          source.setGPSMarker();
        }
        // GPS結果をUI側に通知
        // alwaysGpsOn時はgps_out_hide (モーダル非表示)、通常時はgps_out (モーダル表示)
        const outError = this.alwaysGpsOn ? "gps_out_hide" : "gps_out";
        this.dispatchEvent(new GPSResultEvent(insideCheck ? { lnglat, acc } : { error: outError }));
      })();
    });

    geolocation.on("error", (evt: any) => {
      const code = evt.code;
      if (code === 3) return;

      // GPS無効化
      geolocation.setTracking(false);
      this.gpsEnabled_ = false;

      // マーカークリア
      const map = this.mapObject;
      const overlayLayer = map.getLayer("overlay").getLayers().item(0);
      const firstLayer = map.getLayers().item(0);
      const source = (overlayLayer ? overlayLayer.getSource() : firstLayer.getSource());
      source.setGPSMarker();

      // エラーイベント発火
      this.dispatchEvent(new GPSErrorEvent(code === 1 ? "user_gps_deny" : code === 2 ? "gps_miss" : "gps_timeout"));
      this.dispatchEvent(new GPSResultEvent({ error: "gps_off" }));
    });

    this.addEventListener("mapChanged", () => {
      (async () => {
        if (geolocation.getTracking()) {
          const map = this.mapObject;
          const overlayLayer = map.getLayer("overlay").getLayers().item(0);
          const firstLayer = map.getLayers().item(0);
          const source = (overlayLayer ? overlayLayer.getSource() : firstLayer.getSource());
          const lnglat = geolocation.getPosition();
          const acc = geolocation.getAccuracy();
          if (!lnglat || !acc) return;
          const insideCheck = await source.setGPSMarkerAsync({ lnglat, acc }, true);
          if (!insideCheck) {
            // 本流モードでは範囲外エラー時にGPSオフ、傍流モードでは継続
            if (!this.alwaysGpsOn) {
              this.handleGPS(false, true);
            }
            source.setGPSMarker();
          }
          // 地図変更時のGPS結果をUI側に通知
          const outError = this.alwaysGpsOn ? "gps_out_hide" : "gps_out";
          this.dispatchEvent(new GPSResultEvent(insideCheck ? { lnglat, acc } : { error: outError }));
        }
      })();
    });

  }

  // GPS handling methods
  handleGPS(enable: boolean, avoidEventForOff = false) {
    if (!this.geolocation) return;

    if (enable) {
      // alwaysGpsOnモードでは既に有効、本流モードではリクエスト時に有効化
      if (!this.alwaysGpsOn) {
        this.firstGpsRequest_ = true;
        this.geolocation.setTracking(true);
        this.gpsEnabled_ = true;
        this.dispatchEvent(new GPSRequestEvent());
      } else {
        // alwaysGpsOnモードでは位置移動のみ
        const lnglat = this.geolocation.getPosition();
        const acc = this.geolocation.getAccuracy();
        if (lnglat && acc) {
          const map = this.mapObject;
          const overlayLayer = map.getLayer("overlay").getLayers().item(0);
          const firstLayer = map.getLayers().item(0);
          const source = (overlayLayer ? overlayLayer.getSource() : firstLayer.getSource());

          (async () => {
            // ignoreMove=false (移動する)。範囲外の POI を選んでいる間だけは動かさない
            const insideCheck = await source.setGPSMarkerAsync(
              { lnglat, acc },
              !!this.__outsideSelection
            );
            if (!insideCheck) {
              source.setGPSMarker();
              // 手動操作時は範囲外でもモーダルを表示したいので gps_out を返す
              this.dispatchEvent(new GPSResultEvent({ error: "gps_out" }));
            }
          })();
        }
      }
    } else {
      // GPS無効化
      if (!this.alwaysGpsOn) {
        this.geolocation.setTracking(false);
        this.gpsEnabled_ = false;

        // マーカークリア
        const map = this.mapObject;
        const overlayLayer = map.getLayer("overlay").getLayers().item(0);
        const firstLayer = map.getLayers().item(0);
        const source = (overlayLayer ? overlayLayer.getSource() : firstLayer.getSource());
        source.setGPSMarker();

        if (!avoidEventForOff) {
          this.dispatchEvent(new GPSResultEvent({ error: "gps_off" }));
        }
      }
    }
  }

  getGPSEnabled(): boolean {
    return this.gpsEnabled_;
  }

  // Async initializers 5: Prepare map base elements and objects
  async prepareMap(appOption: any) {
    appOption = normalizeArg(appOption);
    this.mercBuffer = null;
    const homePos = this.appData!.homePosition;
    const defZoom = this.appData!.defaultZoom;
    const zoomRestriction = this.appData!.zoomRestriction;
    // 全体の最大・最小ズームは非推奨（レイヤ単位の設定へ寄せる）。書かれていればキーごとに 1 回だけ知らせる。
    // 値そのものは従来どおりレイヤ単位の設定へ写して使う（source_ex.ts の writeGlobalZoomIntoLayer）。
    warnGlobalZoomSettingsDeprecated(this.appData);
    const mercMinZoom = this.appData!.minZoom;
    const mercMaxZoom = this.appData!.maxZoom;
    this.appName = this.appData!.appName;
    // 設定ファイルの fakeGps / fakeRadius は Core では保存するだけで使っていない。
    // 要素の経路では読まない（旧クラスは 1.x の間は従来どおり保存する）
    const fakeGps = appOption.fake && !this.__elementMode ? this.appData!.fakeGps : false;
    const fakeRadius = appOption.fake && !this.__elementMode ? this.appData!.fakeRadius : false;
    // 「与えられたか」は undefined で判定（false・0 が既定値に負けないように）。
    // 機能系キー（noRotate 等）は __featureOption、テンプレート類はコンテンツ側
    // 既定値の正本は起動時と起動後で共有する RUNTIME_DEFAULTS
    this.__noRotate = this.__featureOption(appOption, "noRotate", RUNTIME_DEFAULTS.noRotate);
    this.poiTemplate = (appOption.poiTemplate ?? contentOption(this.appData, "poiTemplate")) as any;
    this.poiStyle = (appOption.poiStyle ?? contentOption(this.appData, "poiStyle")) as any;
    this.iconTemplate = (appOption.iconTemplate ?? contentOption(this.appData, "iconTemplate")) as any;
    this.currentPosition = null;
    // 範囲外の POI を描かない指定。設定ファイルは読まない（機能のキーは HTML 側）
    this.__hideOutsidePois = appOption.hideOutsidePois === true;
    this.__init = true;
    const frontDiv = `${this.mapDiv}_front`;
    let newElem = createElement(
      `<div id="${frontDiv}" class="map" style="top:0; left:0; right:0; bottom:0; ` +
      `position:absolute;"></div>`
    )[0];
    this.mapDivDocument!.insertBefore(newElem, this.mapDivDocument!.firstChild);
    this.__fakeGps = fakeGps;
    this.__fakeRadius = fakeRadius as number;
    this.homePosition = homePos as [number, number];

    this.mapObject = new MaplatMap({
      div: frontDiv,
      controls: this.__featureOption<any[]>(appOption, "controls", []),
      interactions: this.noRotate
        ? defaults({ altShiftDragRotate: false, pinchRotate: false })
        : defaults().extend([
          new DragRotateAndZoom({
            condition: altKeyOnly
          })
        ]),
      fakeGps,
      fakeRadius,
      homePosition: homePos,
      northUp: this.__featureOption(appOption, "northUp", RUNTIME_DEFAULTS.northUp),
      tapDuration: this.__featureOption(appOption, "tapDuration", RUNTIME_DEFAULTS.tapDuration),
      homeMarginPixels: this.__featureOption(appOption, "homeMarginPixels", RUNTIME_DEFAULTS.homeMarginPixels),
      tapUIVanish: this.__featureOption(appOption, "tapUIVanish", RUNTIME_DEFAULTS.tapUIVanish),
      alwaysGpsOn: appOption.alwaysGpsOn || false
    });
    let backDiv: any;
    if (this.overlay) {
      backDiv = `${this.mapDiv}_back`;
      newElem = createElement(
        `<div id="${backDiv}" class="map" style="top:0; left:0; right:0; bottom:0; ` +
        `position:absolute;"></div>`
      )[0];
      this.mapDivDocument!.insertBefore(
        newElem,
        this.mapDivDocument!.firstChild
      );
      this.backMap = new MaplatMap({
        off_control: true,
        div: backDiv
      });
      this.__viewportOffset = new ViewportOffsetCache(this.mapObject, this.backMap);
    }
    // Mapbox GL JS support
    const mapboxgl = appOption.mapboxgl || (typeof window !== 'undefined' ? (window as any).mapboxgl : undefined);
    if (mapboxgl) {
      const mapboxDiv = `${this.mapDiv}_mapbox`;
      newElem = createElement(
        `<div id="${mapboxDiv}" class="map" style="top:0; left:0; right:0; bottom:0; ` +
        `position:absolute;visibility:hidden;"></div>`
      )[0];
      this.mapDivDocument!.insertBefore(
        newElem,
        this.mapDivDocument!.firstChild
      );
      this.mapboxMap = new (mapboxgl as any).Map({
        attributionControl: false,
        boxZoom: false,
        container: mapboxDiv,
        doubleClickZoom: false,
        dragPan: false,
        dragRotate: false,
        interactive: false,
        keyboard: false,
        pitchWithRotate: false,
        scrollZoom: false,
        touchZoomRotate: false,
        // mapbox-gl-js v3 系は既定・状況により Globe 投影になり得るため、
        // Maplat は常に平面（Mercator）表示を前提とする本ライブラリの用途上、明示的に固定する
        projection: 'mercator'
      });
    }

    // 可視化時の自己修復（issue #101）。非表示コンテナで初期化すると
    // view の resolution が未確定のまま初期視点適用が defer されるため、可視化の
    // 契機（visibilitychange / コンテナ寸法確定）で初期視点を再適用する。
    this.registerSelfHeal();

    // MapLibre GL JS support (separate instance)
    const maplibregl = appOption.maplibregl || (typeof window !== 'undefined' ? (window as any).maplibregl : undefined);
    if (maplibregl) {
      const maplibreDiv = `${this.mapDiv}_maplibre`;
      newElem = createElement(
        `<div id="${maplibreDiv}" class="map" style="top:0; left:0; right:0; bottom:0; ` +
        `position:absolute;visibility:hidden;"></div>`
      )[0];
      this.mapDivDocument!.insertBefore(
        newElem,
        this.mapDivDocument!.firstChild
      );
      this.maplibreMap = new (maplibregl as any).Map({
        attributionControl: false,
        boxZoom: false,
        container: maplibreDiv,
        doubleClickZoom: false,
        dragPan: false,
        dragRotate: false,
        interactive: false,
        keyboard: false,
        pitchWithRotate: false,
        scrollZoom: false,
        touchZoomRotate: false,
        // Set a basic style to prevent render errors
        style: {
          version: 8,
          sources: {},
          layers: []
        }
      });
    }
    // 表示中の現代の地図の出典（地図の箱の最後の子。中身は changeMap のたびに作り直す）
    this.__attributionLangOption = appOption.lang;
    this.__attribution?.dispose();
    this.__attribution = new AttributionDisplay(this.mapDivDocument!, () =>
      resolveAttributionLang(this.mapDivDocument, this.__attributionLangOption, this.appData?.lang)
    );
    // 文字のレイヤーの描画（前面・背面の text 層へ描く。レイヤーは要素が地図の準備の後に渡す）
    this.__textLayer?.dispose();
    this.__textLayer = new TextLayerDisplay(this);
    // 動くピンの描画と時計。動くピンが無い間は何もしない（監視も描き直しも始めない）。移動の終わりに条件を見直す
    this.__iconAnimation?.dispose();
    this.__iconAnimation = new IconAnimationDisplay(this);
    this.mapObject.on("moveend", () => queueMicrotask(() => this.__iconAnimation?.refresh()));
    // 背面の地図は前面に遅れて動く（変換が非同期）ので、背面の移動の終わりでも見直す
    this.backMap?.on("moveend", () => this.__iconAnimation?.refresh());
    // 地図の設定に attr が無い現代の地図と、Google の地図（attr があっても）の、提供元の申告の出典を読む。
    // 読むのは提供元の申告の型の source だけ（Google の copyright・TileJSON の attribution。attribution.ts の
    // providerAttributionKind）。ほかの source の出典（OpenLayers の既定値など）は読まない。
    // Google は表示範囲ごとに copyright が変わるので、地図を描くたびに渡す（取りに行くのは範囲が変わったときだけ）
    const frontMap = this.mapObject;
    frontMap.on("postrender", (evt: any) => {
      this.__attribution?.refreshDynamic(
        [frontMap.getSource(), this.from instanceof TmsMap ? this.from : undefined],
        evt.frameState
      );
    });
    const backMapForAttribution = this.backMap;
    backMapForAttribution?.on("postrender", (evt: any) => {
      this.__attribution?.refreshDynamic([backMapForAttribution.getSource()], evt.frameState);
    });
    await this.runLifecyclePhase("core-dom-ready");
    this.startFrom = this.appData!.startFrom;
    return {
      homePos,
      defZoom,
      zoomRestriction,
      mercMinZoom,
      mercMaxZoom
    };
  }

  // Async initializer 7: Handle pois loading result
  async handlePois(pois: any, mapReturnValue: any) {
    this.pois = pois;
    const x = await this.sourcesLoader(mapReturnValue);
    return this.handleSources(x);
  }

  /**
   * @internal sourceLoaded の材料。「GL 未ロード等で落とした source は usable: false」の
   * 判断は keep を決めている側（cacheHash の同一性）に 1 つだけ置く。Set は持たない。
   */
  sourceLoadedDetail(sources: unknown): { mapID: string | null; usable: boolean }[] {
    const list = Array.isArray(sources) ? sources : [];
    const detail = list.map((source: any) => ({
      mapID: source?.mapID ?? null,
      usable: !!(source && this.cacheHash?.[source.mapID] === source)
    }));
    // 起動のときに使えなかった地図（IIIF の取得に失敗した等）は、生の source が無いので
    // ここで末尾に足す（受け手が存在しない source のメソッドを呼ばないようにする）。
    // 控えは delivery のモジュールがアプリのインスタンスを鍵に持つ（公開の型に出さない）
    getUnusableSources(this).forEach(entry => {
      detail.push({ mapID: entry.mapID, usable: false });
    });
    return detail;
  }

  // Async initializer 9: Handle sources loading result
  async handleSources(sources: any) {
    const cache: any[] = [];
    const loaded: any[] = [];
    const unusable: UnusableSourceEntry[] = [];
    this.cacheHash = Object.create(null);
    sources.forEach((source: any) => {
      // IIIF の地図の失敗の印は source ではない。cacheHash にも生の sourceLoaded の
      // detail にも入れず、控えておいて要素の経路（sourceLoadedDetail）にだけ足す
      if (isUnusableSource(source)) {
        unusable.push({
          mapID: source.mapID,
          reason: source.__maplatUnusable.reason
        });
        console.error(
          `Maplat: IIIF image for map "${source.mapID}" is not usable: ${source.__maplatUnusable.reason}`
        );
        return;
      }
      loaded.push(source);
      source.setMap(this.mapObject);
      // GL 未ロード時は throw せず当該ソースを落とす
      const keep = bindProviderGlToSource(source, {
        mapboxMap: this.mapboxMap,
        maplibreMap: this.maplibreMap,
        warn: (msg, ...args) => {
          // Logger.warn は level に応じて no-op になり得る
          if (this.logger?.warn) this.logger.warn(msg, ...args);
          else console.warn(msg, ...args);
        }
      });
      if (!keep) return;
      cache.push(source);
      this.cacheHash[source.mapID] = source;
    });
    // 起動のたびに控えを作り直す（使えなかった地図が無ければ空になる）
    setUnusableSources(this, unusable);
    // mercSrc は cache（GL 未ロードで落とされたソースを含まない）から選ぶ。
    // 未フィルタの sources から選ぶと、混在 app + GL 未ロード時に死んだ provider ソースを
    // 指し、backMap 経由で毎フレーム error を吐く
    this.mercSrc = cache.reduce((prev: any, curr: any) => {
      if (prev) return prev;
      if (curr.isBasemap()) return curr;
    }, null);
    this.dispatchEvent(new CustomEvent("sourceLoaded", loaded));
    if (cache.length === 0) {
      // 使えるソースが0件（provider-only + GL 未ロード等）。
      // 初期地図選択と操作/自動ハンドラ登録を行わない（this.from 未設定のまま
      // postrender/pointermove/click が走り TypeError で停止するのを防ぐ）。
      // lifecycle 2相は実行する（UI 側が ready を待つ経路をハングさせない）
      if (this.logger?.warn) {
        this.logger.warn("No usable sources; skipping map initialization handlers");
      } else {
        console.warn("No usable sources; skipping map initialization handlers");
      }
      await this.runLifecyclePhase("core-ready");
      await this.runLifecyclePhase("ui-ready");
      return;
    }
    await this.setInitialMap(cache);
    this.setMapClick();
    this.setPointerEvents();
    // 操作ボタンの自動非表示（.ol-control への fade）は層 B の責務。要素では動かさない
    if (!this.__elementMode) this.setMapOnOff();
    this.setMouseCursor();
    this.setBackMapBehavior();
    this.raiseChangeViewpoint();
    await this.runLifecyclePhase("core-ready");
    await this.runLifecyclePhase("ui-ready");
  }

  // Async initializer 10: Handle initial map
  async setInitialMap(cache: MaplatSource[]) {
    let initial: string =
      this.initialRestore.mapID ||
      this.startFrom ||
      cache[cache.length - 1].mapID;
    // 初期の地図が cacheHash に無い（IIIF の取得に失敗した・GL 未ロードで落とした等）とき、
    // changeMap は「not found」の警告だけで何もしないので、画面が空になる。今の既定と同じ
    // 規則（cache の最後）の地図に変える（この 1 か所で両方の理由を直す）
    if (!cache.some(source => source.mapID === initial)) {
      const fallback: string = cache[cache.length - 1].mapID;
      console.warn(
        `Maplat: the initial map "${initial}" is not usable; starting from "${fallback}" instead.`
      );
      initial = fallback;
    }
    this.from = cache.reduce(
      (prev: MaplatSource | undefined, curr: MaplatSource) => {
        if (prev) {
          return !(prev instanceof HistMap) && curr.mapID != initial
            ? curr
            : prev;
        }
        if (curr.mapID != initial) return curr;
        return prev;
      },
      undefined
    );
    await this.changeMap(initial, this.initialRestore);
  }
  // Async initializer 11: Handle map click event
  setMapClick() {
    // 押し始めの時刻（長押しの後の clickText を出さないため。長押しは OpenLayers の click も出す）
    let pressStartedAt = 0;
    this.mapObject.on("pointerdown", () => {
      pressStartedAt = performance.now();
    });
    this.mapObject.on("click", (evt: any) => {
      this.logger.debug(evt.pixel);
      this.lastClickEvent = evt;
      const features: any[] = [];
      // 文字のレイヤーの層は POI の当たり判定に入れない（POI の datum を持たない。判定の費用も掛けない）
      evt.target.forEachFeatureAtPixel(
        evt.pixel,
        (feature: any) => {
          this.logger.debug(evt.pixel);
          if (feature.get("datum")) features.push(feature.get("datum"));
        },
        { layerFilter: notTextLayer }
      );
      // 前面で当たらなければ、紙の外の点では背面の地図のピンも見る
      if (features.length === 0) features.push(...backMarkerDataAt(this, evt));
      if (features.length > 0) {
        this.dispatchEvent(new CustomEvent("clickMarker", features[0]));
        this.dispatchEvent(new CustomEvent("clickMarkers", features));
      } else {
        // ピンに当たらず、押せる文字の下地に当たれば clickText だけ（clickMap 系は出さない）。
        // 押せる文字が無いときは何も判定しない
        // 長押し（押してから離すまでが長い）は、押せる文字を押したことにしない（clickMap のほうへ回す）
        const longPress = performance.now() - pressStartedAt > TEXT_LONG_PRESS_MS;
        const textHit = longPress ? undefined : this.__textLayer?.hitAt(evt);
        if (textHit) {
          this.__textLayer!.emitClick(textHit);
          return;
        }
        const xy = evt.coordinate;
        this.dispatchEvent(new CustomEvent("clickMapXy", xy));
        // 古地図の紙の外は背面の地図に見えている地点（clientPointToLngLat と同じ規則）
        const back = backMercAtPixel(this, evt.pixel, this.__offsetNow);
        (back
          ? Promise.resolve(back.merc)
          : (this.from as MaplatSource).sysCoord2MercAsync(xy)
        ).then((merc: any) => {
          if (!merc) return;
          this.dispatchEvent(new CustomEvent("clickMapMerc", merc));
          const lnglat = transform(merc, "EPSG:3857", "EPSG:4326");
          this.dispatchEvent(
            new CustomEvent("clickMap", {
              longitude: lnglat[0],
              latitude: lnglat[1]
            })
          );
        });
      }
    });
  }
  // Async initializer 12: Handle pointer event
  setPointerEvents() {
    let waiting = false;
    let dragging = false;
    const pointerCounter: any = {};
    // 計算中に来た移動は最後の 1 つだけを残す（前面の座標と、背面で測るための画素）
    let xyBuffer: { xy: any; pixel: any } | undefined;
    const pointermoveHandler = (xy: any, pixel: any) => {
      this.dispatchEvent(new CustomEvent("pointerMoveOnMapXy", xy));
      // 古地図の紙の外は背面の地図に見えている地点（clickMapMerc と同じ規則）。
      // 判定や変換が投げても次の移動を止めないよう、同期の判定も Promise の中で行う
      new Promise<any>(resolve => {
        // ずれは取っておいた値を使う（毎回測ると受け手の DOM の書き換えのたびに layout が走る）
        const back = pixel ? backMercAtPixel(this, pixel, this.__offsetCached) : undefined;
        resolve(back ? back.merc : (this.from as MaplatSource).sysCoord2MercAsync(xy));
      })
        .then((merc: any) => {
          // 背面の画素が座標にならなければ merc は出さない（clickMapMerc と同じ）
          if (merc) this.dispatchEvent(new CustomEvent("pointerMoveOnMapMerc", merc));
        })
        .catch((e: unknown) => {
          // 変換に失敗した移動は merc を出さないだけにする（回数が多いので debug に留める）
          this.logger.debug(e);
        })
        .then(() => {
          if (xyBuffer) {
            const next = xyBuffer;
            xyBuffer = undefined;
            pointermoveHandler(next.xy, next.pixel);
          } else {
            waiting = false;
          }
        });
    };
    this.mapObject.on("pointermove", (evt: any) => {
      if (dragging) return;
      if (waiting) {
        xyBuffer = { xy: evt.coordinate, pixel: evt.pixel };
      } else {
        waiting = true;
        pointermoveHandler(evt.coordinate, evt.pixel);
      }
    });
    this.mapObject.on("pointerdown", (evt: any) => {
      if (evt.originalEvent && evt.originalEvent.pointerId != null) {
        pointerCounter[evt.originalEvent.pointerId] = true;
      }
      dragging = true;
    });
    this.mapObject.on("pointerdrag", (evt: any) => {
      if (evt.originalEvent && evt.originalEvent.pointerId != null) {
        pointerCounter[evt.originalEvent.pointerId] = true;
      }
      dragging = true;
    });
    this.mapObject.on("pointerup", (evt: any) => {
      // Android
      if (evt.originalEvent && evt.originalEvent.pointerId != null) {
        delete pointerCounter[evt.originalEvent.pointerId];
        if (Object.keys(pointerCounter).length == 0) {
          dragging = false;
        }
        // iOS
      } else if (evt.originalEvent && evt.originalEvent.touches) {
        if (evt.originalEvent.touches.length == 0) {
          dragging = false;
        }
      } else {
        dragging = false;
      }
    });
  }
  // Async initializer 13: Handle map UI on/off
  setMapOnOff() {
    // MapUI on off
    let timer: any;

    // Helper function to get controls - reduces redundant DOM queries
    const getControls = () => this.mapDivDocument!.querySelectorAll(".ol-control");

    // Helper function to add class to all controls
    const addFadeToControls = (ctls: NodeListOf<Element>) => {
      ctls.forEach(ctl => ctl.classList.add("fade"));
    };

    // Helper function to remove class from all controls
    const removeFadeFromControls = (ctls: NodeListOf<Element>) => {
      ctls.forEach(ctl => ctl.classList.remove("fade"));
    };

    this.mapObject.on("click", () => {
      if (timer) {
        clearTimeout(timer);
        timer = undefined;
      }
      const ctls = getControls();
      const hasFade = ctls.length && ctls[0].classList.contains("fade");

      if (!this.mapObject.tapUIVanish || hasFade) {
        removeFadeFromControls(ctls);
      } else {
        addFadeToControls(ctls);
        timer = setTimeout(() => {
          timer = undefined;
          removeFadeFromControls(getControls());
        }, this.mapObject.tapDuration);
      }
    });

    this.mapObject.on("pointerdrag", () => {
      if (timer) {
        clearTimeout(timer);
        timer = undefined;
      }
      addFadeToControls(getControls());
    });

    this.mapObject.on("moveend", () => {
      if (timer) {
        clearTimeout(timer);
        timer = undefined;
      }
      timer = setTimeout(() => {
        timer = undefined;
        removeFadeFromControls(getControls());
      }, this.mapObject.tapDuration);
    });
  }
  // Async initializer 14: Handle mouse cursor
  setMouseCursor() {
    // change mouse cursor when over marker
    // 同じ値なら書かない（移動のたびに style を書き換えない）
    const setCursor = (target: string, cursor: string) => {
      const el = this.mapDivDocument!.querySelector(`#${target}`)! as HTMLElement;
      if (el.style.cursor !== cursor) el.style.cursor = cursor;
    };
    const moveHandler = (evt: any) => {
      // evt.pixel は OL がイベントに取っておく値。getEventPixel で測り直さない
      const pixel = evt.pixel;
      const hit = evt.target.hasFeatureAtPixel(pixel, { layerFilter: notTextLayer });
      const target = evt.target.getTarget();
      // ピンの上、またはピンに当たらず押せる文字の上だけ指の形（クリックと同じ順。押せる文字が無いときは文字を判定しない）
      const onText = () => !!this.__textLayer?.hitAt(evt);
      if (hit) {
        const feature = evt.target.forEachFeatureAtPixel(
          pixel,
          (feature: any) => {
            if (feature.get("datum")) return feature;
          },
          { layerFilter: notTextLayer }
        );
        setCursor(target, feature || onText() ? "pointer" : "");
        return;
      }
      // 前面で当たらなくても、紙の外の点で背面のピンの上なら指の形にする
      const onBackPin = backMarkerDataAt(this, evt).length > 0;
      setCursor(target, onBackPin || onText() ? "pointer" : "");
    };
    this.mapObject.on("pointermove", moveHandler);
    const mapOutHandler = (evt: any) => {
      // 縁の外へ出た中心を戻す。範囲外の POI を選んでいる間は何もしない。
      // 視点確定の保留中も、view の中心が切替前の地図の座標系の
      // 値のままなので、新しい地図の範囲で縁へ引き戻さない（保留の適用に委ねる）。
      pullBackInside(this, evt.target.getView());
    };
    this.mapObject.on("moveend", mapOutHandler);
  }
  // Async initializer 15: Handle back map's behavior
  setBackMapBehavior() {
    const backMapMove = (_evt: any) => {
      if (!this.backMap) return;
      // 保留中は誤った視点で背面地図を動かさず、mercBuffer も
      // 切替前の状態のまま保つ（保留の適用が同じ変換核でキャッシュを使うため）。
      if (this.__pendingView) return;
      if (this.__backMapMoving) {
        this.logger.debug("Backmap moving skipped");
        return;
      }
      const backSrc = (this.backMap as MaplatMap).getSource();
      if (backSrc) {
        this.__backMapMoving = true;
        this.logger.debug("Backmap moving started");
        // #108: 変換が同期で投げても非同期で失敗しても、フラグを戻して
        // 次の postrender で追従を再開する。例外は postrender の dispatch へ出さない。
        const onError = (err: any) => {
          this.__backMapMoving = false;
          this.__reportBackMapError(err);
        };
        this.__convertFromCurrent(backSrc, (size: any) => {
          if (!size) {
            // 未確定ガードにより座標変換がスキップされた場合
            // （非表示コンテナで view 未確定）。後段の setCenter(size[0]) が
            // undefined 参照になるため、ここで終了する。
            this.__backMapMoving = false;
            return;
          }
          const view = (this.backMap as MaplatMap).getView();
          view.setCenter(size[0]);
          view.setZoom(size[1]);
          view.setRotation(this.noRotate ? 0 : size[2]);
          this.logger.debug("Backmap moving ended");
          this.__backMapMoving = false;
        }, onError);
      }
    };
    this.mapObject.on("postrender", backMapMove);
  }
  // #108: 変換が恒常的に失敗する地図では postrender ごとに失敗するので、
  // warn は最初の 1 回だけにし、以降は debug に落とす。
  private __reportBackMapError(err: any) {
    if (!this.__backMapErrorWarned) {
      this.__backMapErrorWarned = true;
      this.logger.warn("Backmap follow skipped: coordinate conversion failed", err);
    } else {
      this.logger.debug("Backmap follow skipped: coordinate conversion failed", err);
    }
  }
  // Async initializer 16: Handle back map's behavior
  raiseChangeViewpoint() {
    this.mapObject.on("postrender", async (_evt: any) => {
      // 未確定ガード。非表示コンテナ（寸法 0）では mercs2Viewpoint が
      // size=0 から NaN の zoom/rotation を返し、後続の normalizeDegree(NaN) が
      // while(1) 無限ループに陥る（issue #101）。コンテナ寸法が確定するまで変換を
      // 行わず、可視化時の自己修復（__applyInitialViewpoint）の再描画に委ねる。
      if (!this.__hasMapSize()) return;
      // 視点確定の保留中は、切替前の地図の座標系の値を
      // changeViewpoint・stateBuffer（restoreSession 時は localStorage）へ出さない。
      // 再表示の契機（ResizeObserver 等）が来ない場合に備え、ここからも適用を予約する。
      if (this.__pendingView) {
        this.__schedulePendingView();
        return;
      }
      // ソース未準備時や背景地図（mercSrc）が無いときは merc へ変換できないので、
      // getDirection と同じ受け止めでここで抜ける。無いまま mercs2ViewpointAsync を
      // 呼ぶと、視点が変わるたび（postrender ごと）に例外になっていた。
      if (!this.from || !this.mercSrc) return;
      const view = this.mapObject.getView();
      const center = view.getCenter();
      const zoom = view.getDecimalZoom();
      const rotation = normalizeDegree((view.getRotation() * 180) / Math.PI);
      const mercs = await this.from!.viewpoint2MercsAsync();
      const viewpoint = await this.mercSrc!.mercs2ViewpointAsync(mercs);
      // 文字のレイヤーの拡大の範囲（変わったときだけ描き直す）
      this.__textLayer?.setMercZoom(viewpoint[1]!);
      if (
        this.mobileMapMoveBuffer &&
        this.mobileMapMoveBuffer[0]![0] == viewpoint[0]![0] &&
        this.mobileMapMoveBuffer[0]![1] == viewpoint[0]![1] &&
        this.mobileMapMoveBuffer[1] == viewpoint[1] &&
        this.mobileMapMoveBuffer[2] == viewpoint[2]
      ) return;
      this.mobileMapMoveBuffer = viewpoint;
      const ll = transform(viewpoint[0]!, "EPSG:3857", "EPSG:4326");
      const direction = normalizeDegree((viewpoint[2]! * 180) / Math.PI);
      this.dispatchEvent(
        new CustomEvent("changeViewpoint", {
          x: center[0],
          y: center[1],
          longitude: ll[0],
          latitude: ll[1],
          mercator_x: viewpoint[0]![0],
          mercator_y: viewpoint[0]![1],
          zoom,
          mercZoom: viewpoint[1],
          direction,
          rotation
        })
      );
      this.requestUpdateState({
        position: {
          x: center[0],
          y: center[1],
          zoom,
          rotation
        }
      });
    });
  }
  // 現在の地図回転角を度数で返す (入力側restore.position.rotationと同じ単位系, #61)
  getRotation(): number {
    const view = this.mapObject?.getView();
    if (!view) return 0;
    return normalizeDegree((view.getRotation() * 180) / Math.PI);
  }
  // 現在の実世界方位角を度数で返す。TIN地図では歪み補正込みの非同期計算になるためPromiseを返す (#61)
  async getDirection(): Promise<number> {
    // ソース未準備時やベース地図のみの状態では、方位角は画面回転角に一致する
    if (!this.from || !this.mercSrc) return this.getRotation();
    const mercs = await this.from.viewpoint2MercsAsync();
    const viewpoint = await this.mercSrc.mercs2ViewpointAsync(mercs);
    return normalizeDegree((viewpoint[2]! * 180) / Math.PI);
  }
  currentMapInfo() {
    return createMapInfo(this.from);
  }
  mapInfo(mapID: string) {
    return createMapInfo(ownEntry<MaplatSource>(this.cacheHash, mapID));
  }
  /** @internal 要素の viewExtent。pixel → 地図の座標 → merc を旧の連鎖のまま返す。 */
  async pixelToMerc(pixel: readonly [number, number]): Promise<number[] | undefined> {
    const map = this.mapObject;
    const from = this.from;
    if (!map || !from) return undefined;
    const xy = map.getCoordinateFromPixel(pixel as any);
    if (!xy) return undefined;
    const merc = await (from as MaplatSource).sysCoord2MercAsync(xy);
    return merc as number[];
  }
  /** @internal 表示領域の大きさ。4 隅の作り方は要素が持つ。 */
  viewportSize(): [number, number] | undefined {
    const size = this.mapObject?.getSize?.();
    if (!size || !(size[0] > 0 && size[1] > 0)) return undefined;
    return [size[0], size[1]];
  }
  // 前面と背面の viewport のずれ。ポインタの移動は取っておいた値、クリックと
  // clientPointToLngLat は回数が少ないので毎回測り、その値を取っておく
  private __offsetCached = () =>
    this.__viewportOffset ? this.__viewportOffset.get() : measureViewportOffset(this.mapObject, this.backMap!);
  private __offsetNow = () =>
    this.__viewportOffset ? this.__viewportOffset.refresh() : measureViewportOffset(this.mapObject, this.backMap!);
  /** @internal 前面と背面の地図の大きさを測り直す。 */
  updateSize(): void {
    this.mapObject?.updateSize?.();
    this.backMap?.updateSize?.();
  }
  async clientPointToLngLat(clientX: number, clientY: number) {
    if (!this.from || !this.mapObject) return undefined;
    const viewport = this.mapObject.getViewport();
    const rect = viewport.getBoundingClientRect();
    const pixel: [number, number] = [clientX - rect.left, clientY - rect.top];
    // 古地図の紙の外は、背面の地図に見えている地点（lngLatToClientPoint・ピンと同じ規則の逆向き）。
    // pixelToMerc は getViewExtent と共用なので変えず、ここで振り分ける
    const back = backMercAtPixel(this, pixel, this.__offsetNow);
    // pixel → 座標 → merc の連鎖は pixelToMerc に 1 つだけ置く（戻り値は旧のまま undefined）
    const merc = back ? back.merc : await this.pixelToMerc(pixel);
    if (!merc) return undefined;
    const lnglat = transform(merc, "EPSG:3857", "EPSG:4326");
    return {
      longitude: lnglat[0],
      latitude: lnglat[1]
    };
  }
  async lngLatToClientPoint(longitude: number, latitude: number) {
    if (!this.from || !this.mapObject) return undefined;
    const merc = transform([longitude, latitude], "EPSG:4326", "EPSG:3857");
    // ピンと同じ規則で描かれる地図を選ぶ（範囲外の点は背面のメルカトル。前面の外挿とは紙の外で離れる）
    const located = await locateMerc(this, merc);
    const map = located ? located.map : this.mapObject;
    const coord = located
      ? located.coord
      : await (this.from as MaplatSource).merc2SysCoordAsync(merc);
    const pixel = map.getPixelFromCoordinate(coord);
    if (!pixel) return undefined;
    const rect = map.getViewport().getBoundingClientRect();
    return {
      x: pixel[0] + rect.left,
      y: pixel[1] + rect.top
    };
  }
  setMarker(data: any) {
    this.logger.debug(data);
    const icon = markerIconFor(this, data);
    const animation = markerAnimationFor(this, data);
    // 範囲内なら前面の marker 層、範囲外なら背面（前面がメルカトルの地図なら前面）へ 1 件だけ足す
    return classifyMarker(this, data).then(classified => {
      addMarkerItem(this, data, icon, classified, animation);
    });
  }
  resetMarker() {
    // 前面だけでなく背面の marker 層も空にする（消す処理は replaceMarkers の 1 か所）
    replaceMarkers(this, { front: [], back: [] });
  }
  setLine(data: any) {
    // Ready for Polygon
    data.type = "Line";
    if (!data.style && data.stroke) {
      data.style = {
        stroke: data.stroke
      };
    }
    this.setVector(data);
  }
  setVector(data: any) {
    // Ready for Polygon
    // 登録せずに描く（地図の切替では描き直されない）。挙動は従来どおり。
    this.__projectVector(data).then(xys => {
      this.mapObject.setVector(xys, data.type, data.style);
    });
  }
  // data の座標（coordinates はメルカトル・lnglats は経緯度）を今の地図の座標へ変換する
  private __projectVector(data: any): Promise<any> {
    this.logger.debug(data);
    let xyPromises;
    const merc2XyRecurse = (coords: any, isLnglat = false) =>
      Promise.all(
        coords.map((coord: any) => {
          if (Array.isArray(coord[0])) {
            return merc2XyRecurse(coord, isLnglat);
          } else {
            if (isLnglat) coord = transform(coord, "EPSG:4326", "EPSG:3857");
            return (this.from as MaplatSource).merc2SysCoordAsync(coord);
          }
        })
      );

    if (data.coordinates) {
      xyPromises = merc2XyRecurse(data.coordinates);
    } else {
      xyPromises = merc2XyRecurse(data.lnglats, true);
    }
    return xyPromises;
  }
  private __vectorStore(): Map<string, VectorEntry> {
    if (!this.__vectors) this.__vectors = new Map();
    return this.__vectors;
  }
  private __nextVectorDrawToken(): number {
    this.__vectorDrawSeq = (this.__vectorDrawSeq || 0) + 1;
    return this.__vectorDrawSeq;
  }
  // 登録簿の 1 件を描く。変換の解決までに消された・置き換えられた・
  // 描き直しが始まった（世代が進んだ）場合は描かない。
  private __drawVectorEntry(entry: VectorEntry) {
    const token = this.__nextVectorDrawToken();
    entry.drawToken = token;
    entry.feature = undefined;
    this.__projectVector(entry.data).then(xys => {
      if (
        this.__vectorStore().get(entry.id) !== entry ||
        entry.drawToken !== token
      )
        return;
      entry.feature = this.mapObject.setVector(
        xys,
        entry.data.type,
        entry.data.style
      );
    });
  }
  private __addEntry(givenId: any, data: any): string {
    const store = this.__vectorStore();
    let id: string;
    if (givenId !== undefined && givenId !== null) {
      id = String(givenId);
    } else {
      do {
        this.__vectorSeq = (this.__vectorSeq || 0) + 1;
        id = `vector_${this.__vectorSeq}`;
      } while (store.has(id));
    }
    // 既にある id なら置き換える
    if (store.has(id)) this.removeVector(id);
    const entry: VectorEntry = {
      id,
      data,
      kind:
        data.type === undefined || data.type === "Line" ? "Line" : "Polygon",
      drawToken: 0
    };
    store.set(id, entry);
    this.__drawVectorEntry(entry);
    return id;
  }
  // addLine／addVector で登録した線・面の data（写し）の配列。読み取り専用。
  get vectors(): any[] {
    return Array.from(this.__vectorStore().values()).map(entry => entry.data);
  }
  resetLine() {
    // Ready for Polygon
    this.resetVector();
  }
  resetVector() {
    // Ready for Polygon
    this.mapObject.resetVector();
    // 登録簿は残し、描いた Feature の参照を外して、変換中の描画の完了を捨てる
    this.__vectorStore().forEach(entry => {
      entry.feature = undefined;
      entry.drawToken = this.__nextVectorDrawToken();
    });
  }
  redrawMarkers(source: MaplatSource | undefined = undefined) {
    if (!source) {
      source = this.from;
    }
    if (this.__redrawMarkerBlock) {
      // 描画中は同 source でも素通りせず、最新の要求一件だけを保留する。
      this.__redrawMarkerThrottle = [source as MaplatSource];
      return;
    }
    this.__redrawMarkerBlock = true;
    const redrawLogic = (source: any) => {
      // 1. 描く全件を集める（この時点では層に触らない）
      const items: MarkerItem[] = [];
      let selected: MarkerItem | undefined;
      // 祖先は近い段から: アプリの層は (層, アプリ)、地図の層は (層, 地図, アプリ)
      const collect = (data: any, ...ancestors: any[]) => {
        const dataCopy = applyPoiTemplates(data, ...ancestors);
        const item: MarkerItem = {
          data: dataCopy,
          icon: markerIconFor(this, dataCopy),
          animation: markerAnimationFor(this, dataCopy)
        };
        if (this.__selectedMarker == dataCopy.namespaceID) {
          selected = item;
        } else {
          items.push(item);
        }
      };
      if (!this.stateBuffer.hideMarker) {
        for (const key of Object.keys(this.pois)) {
          const cluster = this.pois[key];
          if (!cluster.hide) {
            for (const data of cluster.pois) collect(data, cluster, this);
          }
        }
        if (source.pois) {
          for (const key of Object.keys(source.pois)) {
            const cluster = source.pois[key];
            if (!cluster.hide) {
              for (const data of cluster.pois) {
                collect(data, cluster, source, this);
              }
            }
          }
        }
      }
      // 選択中は各層の配列の最後に置く（この回の判定は全件まとめて行う）
      const all = selected ? [...items, selected] : items;
      // 2. 全件を並べて判定する。この間は前面も背面も消さない（ちらつかない）
      Promise.all(all.map(item => classifyMarker(this, item.data))).then(
        classes => {
          // 3. 1 つの同期の区間で層を入れ替える
          replaceMarkers(this, placeMarkerLayers(this, all, classes));
          // マーカーを隠している間は判定できないので、選択の扱いは次の描き直しに委ねる
          const outside = this.__outsideSelection;
          if (outside && !this.stateBuffer.hideMarker) {
            if (selected) {
              // 今回描いた選択中が、範囲外として控えている POI と同じときだけ決め直す。
              // 判定待ちの印が無くても決め直す（切り替えの最初の分岐で印が立たない道、
              // 隠すのをやめた後の描き直し）。id が違うときは古い描き直しなので触らない。
              if (selected.data?.namespaceID === outside.id) {
                settleOutsideSelection(this, classes[classes.length - 1]);
              }
            } else if (outside.pending) {
              // 切り替え先にその POI が無い（判定待ちのまま）ときは従来どおり外す
              settleOutsideSelection(this, undefined);
            }
          }
          // 4. 描画中に来た要求は、最新の 1 件だけを続けて描く
          if (
            this.__redrawMarkerThrottle &&
            this.__redrawMarkerThrottle.length > 0
          ) {
            redrawLogic(this.__redrawMarkerThrottle.shift());
          } else {
            this.__redrawMarkerBlock = false;
          }
        }
      );
    };
    redrawLogic(source);
  }
  selectMarker(id: any) {
    const data = this.getMarker(id);
    if (!data) return;
    this.__selectedMarker = id;
    // 範囲外を外した直後に予約した引き戻しは取り消す（外 → 外・外 → 内で縁を挟まない）。
    // 判定待ちの印と二重の守りで、これ単独では振る舞いに現れない。
    this.__pullBackTimer = undefined;
    // 範囲の判定が終わるまで縁への引き戻しを止める（範囲外の POI は縁の外に居る）
    this.__outsideSelection = { id, pending: true };
    const [longitude, latitude] = lnglatOf(data);
    this.setViewpoint({ latitude, longitude });
    this.redrawMarkers();
    classifyMarker(this, data).then(classified => {
      // 途中で別の POI を選んだ・選択を外したときは触らない
      if (this.__selectedMarker !== id) return;
      // 選ぶ操作そのものなので、判定が済んだら必ず中心をその POI に合わせる
      settleOutsideSelection(this, classified, { recenter: true });
    });
  }
  unselectMarker() {
    delete this.__selectedMarker;
    const wasOutside = !!this.__outsideSelection;
    delete this.__outsideSelection;
    this.redrawMarkers();
    if (!wasOutside) return;
    // 引き戻しは microtask の後に予約する（その間に選び直されたら取り消す）
    const token = {};
    this.__pullBackTimer = token;
    queueMicrotask(() => {
      if (this.__pullBackTimer !== token) return;
      this.__pullBackTimer = undefined;
      const view = this.mapObject?.getView?.();
      if (view) pullBackInside(this, view);
    });
  }
  getMarker(id: any) {
    const entry = findPoiEntry(this, id);
    if (!entry) return undefined;
    return applyPoiTemplates(entry.poi, ...entry.ancestors);
  }
  updateMarker(id: any, data: any, overwrite: any) {
    const poi = findPoiEntry(this, id)?.poi;
    if (!poi) return;
    data = normalizePoi(data || {});
    if (overwrite) {
      for (const key of Object.keys(poi)) {
        if (key !== "id" && key !== "namespaceID") {
          delete poi[key];
        }
      }
      Object.assign(poi, data);
    } else {
      for (const key of Object.keys(data)) {
        if (key === "id" || key === "namespaceID") continue;
        if (data[key] === "____delete____") {
          delete poi[key];
        } else {
          poi[key] = data[key];
        }
      }
    }
    this.redrawMarkers();
  }
  addMarker(data: any, clusterId: any) {
    if (!clusterId) {
      clusterId = "main";
    }
    if (!clusterId.includes("#")) {
      const cluster = ownEntry<any>(this.pois, clusterId);
      if (cluster) {
        cluster["pois"].push(normalizePoi(data));
        addIdToPoi(this.pois, clusterId, {
          name: this.appName
        });
        this.dispatchPoiNumber();
        this.redrawMarkers();
        return data.namespaceID;
      }
    } else {
      const splits = clusterId.split("#");
      const source = ownEntry<MaplatSource>(this.cacheHash, splits[0]);
      if (source) {
        const ret = source.addPoi(data, splits[1]);
        this.dispatchPoiNumber();
        this.redrawMarkers();
        return ret;
      }
    }
  }
  removeMarker(id: any) {
    if (!id.includes("#")) {
      let removed = 0;
      for (const key of Object.keys(this.pois)) {
        const pois = this.pois[key].pois;
        // 逆順に回す: splice で後ろが詰まっても、未検査の要素を飛ばさない（#111）。
        // 同じ id が複数あれば全部消す（変更前の delete 版と同じ範囲）。
        for (let i = pois.length - 1; i >= 0; i--) {
          if (pois[i].id === id) {
            pois.splice(i, 1);
            removed++;
          }
        }
      }
      if (removed > 0) {
        this.dispatchPoiNumber();
        this.redrawMarkers();
      }
    } else {
      const splits = id.split("#");
      const source = ownEntry<MaplatSource>(this.cacheHash, splits[0]);
      if (source) {
        source.removePoi(splits[1]);
        this.dispatchPoiNumber();
        this.redrawMarkers();
      }
    }
  }
  clearMarker(clusterId: any) {
    if (!clusterId) {
      clusterId = "main";
    }
    if (!clusterId.includes("#")) {
      if (clusterId === "all") {
        for (const key of Object.keys(this.pois)) {
          this.pois[key]["pois"] = [];
        }
      } else {
        const cluster = ownEntry<any>(this.pois, clusterId);
        if (!cluster) return;
        cluster["pois"] = [];
      }
      this.dispatchPoiNumber();
      this.redrawMarkers();
    } else {
      const splits = clusterId.split("#");
      const source = ownEntry<MaplatSource>(this.cacheHash, splits[0]);
      if (source) {
        source.clearPoi(splits[1]);
        this.dispatchPoiNumber();
        this.redrawMarkers();
      }
    }
  }
  showAllMarkers() {
    this.requestUpdateState({ hideMarker: 0 });
    this.redrawMarkers();
  }
  hideAllMarkers() {
    this.requestUpdateState({ hideMarker: 1 });
    this.redrawMarkers();
  }
  dispatchPoiNumber() {
    this.dispatchEvent(
      new CustomEvent(
        "poi_number",
        this.listPoiLayers(false, true).reduce(
          (prev, curr) => prev + curr.pois.length,
          0
        )
      )
    );
  }
  listPoiLayers(hideOnly = false, nonzero = false) {
    // アルファベット順ソートを廃止し pois 定義順（アプリ設定の並び順）を保持する。
    // main レイヤのみ先頭固定。Array.prototype.sort は ES2019+ で stable なので
    // 0 を返すペアは Object.keys の挿入順（= normalize_pois の pois 配列順）が保たれる。
    const appPois = Object.keys(this.pois)
      .sort((a, b) => (a === "main" ? -1 : b === "main" ? 1 : 0))
      .map(key => this.pois[key])
      .filter(layer =>
        nonzero
          ? hideOnly
            ? layer.pois.length && layer.hide
            : layer.pois.length
          : hideOnly
            ? layer.hide
            : true
      );
    const mapPois = (this.from as MaplatSource).listPoiLayers(
      hideOnly,
      nonzero
    );
    return appPois.concat(mapPois);
  }
  showPoiLayer(id: any) {
    const layer = this.getPoiLayer(id);
    if (!layer) {
      warnPoiLayerNotFound(id, "showPoiLayer");
      return;
    }
    delete layer.hide;
    this.requestUpdateState({
      hideLayer: this.listPoiLayers(true)
        .map(layer => layer.namespaceID)
        .join(",")
    });
    this.redrawMarkers();
  }
  hidePoiLayer(id: any) {
    const layer = this.getPoiLayer(id);
    if (!layer) {
      warnPoiLayerNotFound(id, "hidePoiLayer");
      return;
    }
    layer.hide = true;
    this.requestUpdateState({
      hideLayer: this.listPoiLayers(true)
        .map(layer => layer.namespaceID)
        .join(",")
    });
    this.redrawMarkers();
  }
  getPoiLayer(id: any) {
    if (typeof id !== "string") return undefined;
    if (!id.includes("#")) {
      return ownEntry<any>(this.pois, id);
    } else {
      const splits = id.split("#");
      const source = ownEntry<MaplatSource>(this.cacheHash, splits[0]);
      if (source) {
        return source.getPoiLayer(splits[1]);
      }
    }
  }
  addPoiLayer(id: any, data: any) {
    if (id === "main") return;
    if (this.pois[id]) return;
    if (!id.includes("#")) {
      this.pois[id] = normalizeLayer(data || [], id, {
        name: this.appName
      });
      this.redrawMarkers();
    } else {
      const splits = id.split("#");
      const source = ownEntry<MaplatSource>(this.cacheHash, splits[0]);
      if (source) {
        source.addPoiLayer(splits[1], data);
        this.redrawMarkers();
      } else {
        warnPoiLayerNotFound(id, "addPoiLayer");
      }
    }
  }
  removePoiLayer(id: any) {
    if (id === "main") return;
    if (!id.includes("#")) {
      if (!this.pois[id]) {
        warnPoiLayerNotFound(id, "removePoiLayer");
        return;
      }
      delete this.pois[id];
      this.requestUpdateState({
        hideLayer: this.listPoiLayers(true)
          .map(layer => layer.namespaceID)
          .join(",")
      });
      this.dispatchPoiNumber();
      this.redrawMarkers();
    } else {
      const splits = id.split("#");
      const source = ownEntry<MaplatSource>(this.cacheHash, splits[0]);
      if (!source) {
        warnPoiLayerNotFound(id, "removePoiLayer");
        return;
      }
      if (!source.getPoiLayer(splits[1])) {
        warnPoiLayerNotFound(id, "removePoiLayer");
        return;
      }
      source.removePoiLayer(splits[1]);
      this.requestUpdateState({
        hideLayer: this.listPoiLayers(true)
          .map(layer => layer.namespaceID)
          .join(",")
      });
      this.dispatchPoiNumber();
      this.redrawMarkers();
    }
  }
  // #91: 線を足して id を返す。data.id を与えればその id、無ければ自動の id。
  // 呼び手の data は変えず、写しに setLine と同じ正規化（type・stroke → style）をする。
  addLine(data: any): string {
    const d: any = { ...data, type: "Line" };
    if (!d.style && d.stroke) {
      d.style = {
        stroke: d.stroke
      };
    }
    delete d.id;
    return this.__addEntry(data.id, d);
  }
  // #91: 線・面を足して id を返す（data.type が "Line" なら線、それ以外は面）
  addVector(data: any): string {
    const d: any = { ...data };
    delete d.id;
    return this.__addEntry(data.id, d);
  }
  // #91: id の 1 件だけを消す。消したら true、無ければ false
  removeVector(id: string): boolean {
    const store = this.__vectorStore();
    const entry = store.get(id);
    if (!entry) return false;
    store.delete(id);
    if (entry.feature) {
      this.mapObject.removeFeature(entry.feature, "feature");
      entry.feature = undefined;
    }
    return true;
  }
  // removeVector の別名（種類で絞らない）
  removeLine(id: string): boolean {
    return this.removeVector(id);
  }
  // 引数なしは線も面も全部消す（従来どおり）。filter.type で線だけ・面だけを消す
  clearLine(filter?: VectorFilter) {
    this.clearVector(filter);
  }
  clearVector(filter?: VectorFilter) {
    const type = filter?.type;
    if (!type) {
      this.__vectorStore().clear();
      this.resetVector();
      return;
    }
    Array.from(this.__vectorStore().values())
      .filter(entry => entry.kind === type)
      .forEach(entry => this.removeVector(entry.id));
  }
  setGPSMarker(position: any) {
    this.currentPosition = position;
    (this.from as MaplatSource).setGPSMarker(position, true);
  }
  changeMap(mapID: string, restore?: Restore) {
    if (restore === undefined) restore = {};
    const now = this.mercSrc;
    const to = ownEntry<MaplatSource>(this.cacheHash, mapID);
    if (!to) {
      this.logger.warn(`changeMap: mapID "${mapID}" not found in cacheHash`);
      return Promise.resolve();
    }
    if (!this.changeMapSeq) {
      this.changeMapSeq = Promise.resolve();
    }
    // 前の切り替えが失敗しても、この切り替えは走らせる（失敗を引き継ぐと、以後の切り替えが
    // すべて止まる）。この切り替えの失敗は、この呼び出しの Promise にだけ返る。
    const run = () =>
      new Promise((resolve, reject) => {
          // 変換が済んだ後の切り替えの本体。例外は下の convert で受けて reject する
          const onConverted = (size: any) => {
            // ソースの差し替え・zoomRestriction の setMinZoom より前に、
            // 切替前の地図と視点を控える（非表示中に視点確定を保留する場合の入力）。
            const prevFrom = this.from;
            const prevState = this.__captureViewState();
            let backSrc: any = null;
            let backTo: any = null;
            const backRestore = restore!.backgroundID
              ? ownEntry<MaplatSource>(this.cacheHash, restore!.backgroundID)
              : undefined;
            if (this.backMap) {
              // Overlay = true case:
              backSrc = this.backMap.getSource(); // Get current source of background map
              if (!to.isWmts()) {
                // If new foreground source is nonlinear map:
                if (backRestore) {
                  backTo = backRestore;
                  this.backMap.exchangeSource(backTo);
                } else {
                  if (!backSrc) {
                    // If current background source is not set, specify it
                    backTo = now as any;
                    if (this.from!.isWmts()) {
                      backTo =
                        this.from instanceof TmsMap
                          ? // If current foreground is a TMS overlay, use the current
                            // basemap as new background. On initial load no foreground
                            // source is set yet, so fall back to the default basemap
                            // (mercSrc) to avoid a null background source.
                            this.mapObject.getSource() || now
                          : this.from; // If current foreground source is basemap, set current foreground as new background
                    }
                    if (backTo) this.backMap.exchangeSource(backTo);
                  } else {
                    // If current background source is set, use it again
                    backTo = backSrc;
                  }
                }
                if (backTo) {
                  this.requestUpdateState({ backgroundID: backTo.mapID });
                }
              } else {
                // If new foreground source is basemap or TMS overlay, remove source from background map
                this.backMap.exchangeSource();
              }
              // Overlay = true case: end
            }
            if (to instanceof TmsMap) {
              // Foreground is TMS overlay case: set TMS as Layer
              this.mapObject.setLayer(to);
              // If current foreground is basemap then set it as basemap layer
              if (backRestore) {
                this.mapObject.exchangeSource(backRestore);
              } else if (!this.from!.isWmts()) {
                const backToLocal = backSrc || now;
                this.mapObject.exchangeSource(backToLocal);
              }
              // On initial load a TMS-overlay foreground may not have an underlying
              // basemap source yet; guard against a null source to avoid a crash.
              const foreground = this.mapObject.getSource();
              if (foreground) {
                this.requestUpdateState({ backgroundID: foreground.mapID });
              }
            } else {
              // Remove overlay from foreground and set current source to foreground
              this.mapObject.setLayer();
              this.mapObject.exchangeSource(to);
            }
            const updateState = {
              mapID: to.mapID
            };
            if (to.isBasemap()) {
              (updateState as any).backgroundID = "____delete____";
            }
            this.requestUpdateState(updateState);
            // This must be here: Because, render process works after view.setCenter,
            // and Changing "from" content must be finished before "postrender" event
            this.from = to;
            // 文字のレイヤー: 前の地図の座標の文字を 1 コマも描かないよう、同じ同期の区間で全部消す
            this.__textLayer?.mapSwitched();
            this.dispatchPoiNumber();
            const view = this.mapObject.getView();
            if (this.appData!.zoomRestriction) {
              view.setMaxZoom(to.maxZoom!);
              view.setMinZoom(to.minZoom || 0);
            }
            if (size && to.insideCheckSysCoord(size[0])) {
              if (this.__outsideSelection) {
                // 範囲外の POI を選んでいる間は、切替先でも描き直しの判定に委ねて
                // 中心をその POI に合わせる
                this.__outsideSelection = {
                  ...this.__outsideSelection,
                  pending: true
                };
              }
              view.setCenter(size[0]);
              view.setZoom(size[1]);
              view.setRotation(this.noRotate ? 0 : size[2]);
            } else if (!this.__init && !size && !this.__hasMapSize() && prevFrom) {
              // 初期化済みで非表示中（寸法 0）の切替。変換ができないので
              // outOfMap を発火せず goHome も呼ばず、視点の確定を再表示まで保留する。
              // 非表示中に切替が続いても from/state は最初の保留のまま保つ。
              if (!this.__pendingView) {
                this.__pendingView = { from: prevFrom, state: prevState };
              } else if (this.__pendingView.positionMapID !== to.mapID) {
                // position は行き先の地図の座標系の値なので、別の地図への切替が続いたら捨てる。
                delete this.__pendingView.position;
                delete this.__pendingView.positionMapID;
              }
            } else if (!this.__init) {
              if (this.__outsideSelection) {
                // 範囲外の POI を選んでいる間は outOfMap を出さない。切替先での扱いは
                // 描き直しの判定に委ねる（範囲外のままならその POI を中心に据える）
                this.__outsideSelection = {
                  ...this.__outsideSelection,
                  pending: true
                };
              } else {
                this.dispatchEvent(new CustomEvent("outOfMap", {}));
                this.goHome(to);
              }
            } else if (!size) {
              if (!this.__hasMapSize()) {
                // 未確定時（非表示コンテナ）は goHome が NaN 変換を起こす
                // ため呼ばず、初期視点の適用を可視化時の自己修復へ defer する。
              } else {
                this.goHome(to);
              }
            }
            to.setGPSMarker(this.currentPosition, true);
            if (restore!.hideLayer) {
              const layers = restore!.hideLayer.split(",");
              layers.map((key: any) => {
                const layer = this.getPoiLayer(key);
                if (layer) {
                  layer.hide = true;
                }
              });
              this.requestUpdateState({ hideLayer: restore!.hideLayer });
            }
            if (restore!.hideMarker) {
              this.hideAllMarkers();
            } else {
              this.redrawMarkers();
            }
            // 文字のレイヤー: 新しい地図の位置を判定して描く（POI の描き直しと同じ契機）
            this.__textLayer?.refresh();
            this.resetVector();
            // 登録簿に残っている線・面だけを新しい地図の座標で描き直す
            this.__vectorStore().forEach(entry => this.__drawVectorEntry(entry));
            // 表示中の現代の地図（前面の basemap・重ね地図・背面の basemap）の出典を描き直す。
            // MaplatApp の prototype は公開面として固定しているので、メソッドにせずここで呼ぶ
            // 重ね地図の出典は背景地図の出典と別の箱に出す
            const attributionOverlay = to instanceof TmsMap ? to : undefined;
            this.__attribution?.update(
              displayedAttributionSources({
                front: this.mapObject.getSource(),
                overlay: attributionOverlay,
                back: this.backMap?.getSource()
              }),
              attributionOverlay ? [attributionOverlay] : []
            );
            this.dispatchEvent(
              new CustomEvent("mapChanged", this.getMapMeta(to.mapID))
            );
            this.mapObject.updateSize();
            this.mapObject.render();
            if (restore!.position) {
              if (!this.__hasMapSize()) {
                // 未確定時は __init を維持したまま自己修復へ defer する
                // （setViewpointRadian が未確定ガードで安全に return するため、
                //   ここで __init を false にすると初期視点未適用のまま扱われてしまう）。
                // 視点確定を保留中なら、position を行き先の mapID と共に
                // 保留へ添え、再表示時に変換の後で上書きする。
                if (this.__pendingView) {
                  this.__pendingView.position = restore!.position;
                  this.__pendingView.positionMapID = to.mapID;
                }
              } else {
                this.__init = false;
                to.setViewpoint(restore!.position);
              }
            }
            // 透過度はアプリの状態として保ち、地図を切り替えても同じ値を当て直す
            // （OL の層は切替で作り直される・NowMap と古地図で当てる層が違うので、毎回当てる）。
            // restore で与えた値は 0 も有効（旧は 0 を「与えていない」扱いにしていた）。
            // 起動時にも当てるので、state（updateState の detail）に transparency が必ず載る。
            // 有限の数（と数として読める文字列）でない値（NaN・空の文字列など）は当てず、今の値を保つ。
            this.setTransparency(
              isUsableTransparency(restore!.transparency)
                ? restore!.transparency
                : this.getTransparency()
            );
            if (this.__init) {
              if (!this.__hasMapSize()) {
                // 未確定時は __init を維持したまま初期視点の適用を
                // 可視化時の自己修復（__applyInitialViewpoint）へ defer する。
              } else {
                this.__init = false;
                this.goHome(to);
              }
            } else if (this.backMap && backTo) {
              this.convertParametersFromCurrent(backTo, (size: any) => {
                if (!size) {
                  // 未確定ガードにより座標変換がスキップされた場合。
                  return;
                }
                const view = (this.backMap as MaplatMap).getView();
                view.setCenter(size[0]);
                view.setZoom(size[1]);
                view.setRotation(this.noRotate ? 0 : size[2]);
                (this.backMap as MaplatMap).updateSize();
                (this.backMap as MaplatMap).render();
              });
            }
          };
          // 変換の失敗（同期・非同期とも）と本体の例外は、この切り替えの reject にする
          // （決着しないままだと、後の切り替えが鎖の後ろで待ち続ける）
          const convert = () =>
            this.__convertFromCurrent(
              to,
              (size: any) => {
                try {
                  onConverted(size);
                  resolve(undefined);
                } catch (err) {
                  reject(err);
                }
              },
              reject
            );
          if (this.__pendingView) {
            // 保留が残ったまま寸法がある状態で切替が来た場合（アプリが
            // 自分で updateSize した直後など）、先に保留を適用してから変換する。
            // 保留が無い通常の切替は従来どおり同期で変換へ進む。
            this.__applyPendingView().then(convert).catch(reject);
          } else {
            convert();
          }
        });
    return (this.changeMapSeq = this.changeMapSeq.then(run, run) as Promise<void>);
  }

  requestUpdateState(data: Restore) {
    this.stateBuffer = Object.assign(this.stateBuffer, data);
    if (this.stateBuffer.backgroundID == "____delete____") {
      delete this.stateBuffer.backgroundID;
    }
    if (this.restoreSession) {
      const currentTime = Math.floor(new Date().getTime() / 1000);
      localStorage.setItem("epoch", `${currentTime}`);
      const loopSession = function (data: any) {
        Object.keys(data).map(key => {
          if (key == "position") {
            loopSession(data[key]);
          } else if (key == "backgroundID" && data[key] == "____delete____") {
            localStorage.removeItem(key);
          } else {
            localStorage.setItem(key, data[key]);
          }
        });
      };
      loopSession(data);
    }
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.timer = undefined;
      this.dispatchEvent(new CustomEvent("updateState", this.stateBuffer));
    }, 50);
  }
  setTransparency(percentage: any) {
    this.__transparency = percentage;
    this.mapObject.setTransparency(percentage);
    this.requestUpdateState({ transparency: percentage });
  }
  getTransparency() {
    return this.__transparency == null ? 0 : this.__transparency;
  }
  setViewpoint(cond: any) {
    (this.from as MaplatSource).setViewpoint(cond);
  }
  goHome(useTo?: MaplatSource) {
    const src = useTo || this.from!;
    src.goHome();
  }
  // 可視化時の自己修復ハンドラの登録（issue #101）。
  // 非表示コンテナ（寸法 0）で初期化すると view の resolution が未確定のままとなり、
  // changeMap での初期視点適用（goHome / setViewpoint）が defer される（__init が
  // true のまま残る）。可視化の契機（visibilitychange / コンテナ寸法確定）で
  // __applyInitialViewpoint を呼び、初期視点を再適用する。
  private registerSelfHeal() {
    const div = this.mapDivDocument;
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", this.__visibilityHandler);
    }
    if (div && typeof ResizeObserver !== "undefined") {
      this.__resizeObserver = new ResizeObserver(() => {
        this.__applyInitialViewpoint();
        this.__schedulePendingView();
        this.__iconAnimation?.refresh();
      });
      this.__resizeObserver.observe(div);
    }
  }
  // 初期視点が未適用（__init）かつコンテナ寸法が有効なときに、初期視点
  // を再適用して view を確定させる。再適用は initialRestore.position があれば
  // setViewpoint、なければ goHome を使い、適用後に updateSize + render を呼ぶ
  // （changeMap の既存描画順序 mapChanged → updateSize → render と同一の流れ）。
  private __applyInitialViewpoint() {
    if (!this.__init) return;
    const map = this.mapObject;
    const view = map ? map.getView() : undefined;
    if (!map || !view) return;
    // #map_div の client 寸法では判定しない。前面地図が絶対配置の
    // 画面（e2e/test.html 等）では表示中も #map_div の clientHeight が 0 のため、
    // 自己修復が一度も動かなかった。寸法の判定は下の updateSize 後の __hasMapSize で行う。
    if (!this.mapDivDocument) return;
    const to = this.from;
    if (!to) return;
    // 未確定のまま setViewpointRadian を呼ぶと viewpoint2MercsAsync が NaN 変換を
    // 起こすため、先に viewport size を確定して resolution を確定させる。
    map.updateSize();
    if (!this.__hasMapSize()) return;
    this.__init = false;
    if (this.initialRestore.position) {
      to.setViewpoint(this.initialRestore.position);
    } else {
      to.goHome();
    }
    map.updateSize();
    map.render();
  }
  // 保留した視点確定の適用を changeMapSeq の後ろに予約する。
  // 寸法が無ければ予約しない。ResizeObserver・visibilitychange・postrender が
  // 続けて来ても、適用が走るまでは 1 回だけ予約する。
  private __schedulePendingView() {
    if (!this.__pendingView || this.__pendingViewScheduled) return;
    const map = this.mapObject;
    if (!map) return;
    map.updateSize();
    if (!this.__hasMapSize()) return;
    this.__pendingViewScheduled = true;
    if (!this.changeMapSeq) {
      this.changeMapSeq = Promise.resolve();
    }
    // 前の切り替えが失敗していても、保留の適用は走らせる（changeMap の鎖と同じ）
    const apply = () => {
      this.__pendingViewScheduled = false;
      return this.__applyPendingView();
    };
    this.changeMapSeq = this.changeMapSeq.then(apply, apply);
  }
  // 保留した視点確定を、表示中の changeMap と同じ規則で適用する。
  // 切替前の地図と視点を変換核 __convertParameters に通し（mercBuffer を含む同じ変換）、
  // 範囲内なら setCenter/setZoom/setRotation、範囲外なら outOfMap + goHome。
  // 保留に position があり行き先が一致すれば、変換の後で setViewpoint で上書きする。
  // 締めは __applyInitialViewpoint と同じ updateSize + render。
  private __applyPendingView(): Promise<void> {
    const pending = this.__pendingView;
    const map = this.mapObject;
    const to = this.from;
    if (!pending || !map || !to) return Promise.resolve();
    map.updateSize();
    if (!this.__hasMapSize()) return Promise.resolve();
    return new Promise<void>(resolve => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        if (this.__pendingView === pending) this.__pendingView = null;
        if (pending.position && pending.positionMapID === to.mapID) {
          to.setViewpoint(pending.position);
        }
        map.updateSize();
        map.render();
        resolve();
      };
      const fallbackHome = (err: any) => {
        // 変換が失敗しても保留を残さず changeMapSeq を止めない（後続の changeMap が
        // 固まらないため）。確定できない切替と同じく goHome で確定する。
        if (done) return;
        this.logger.warn(`changeMap: pending viewpoint conversion failed: ${err}`);
        this.goHome(to);
        finish();
      };
      if (!pending.state) {
        // 控えた視点が有限でなかった。変換せず goHome で確定する
        // （outOfMap は発火しない。変換核へ NaN を流すと #101 と同じ例外になるため）。
        this.goHome(to);
        finish();
        return;
      }
      try {
        this.__convertParameters(
          pending.from,
          pending.state,
          to,
          (size: any) => {
            const view = map.getView();
            if (size && to.insideCheckSysCoord(size[0])) {
              view.setCenter(size[0]);
              view.setZoom(size[1]);
              view.setRotation(this.noRotate ? 0 : size[2]);
            } else if (this.__outsideSelection?.merc) {
              // 範囲外の POI を選んでいる間は、切替先でもその POI を中心に据える
              centerOnOutsidePoi(this, this.__outsideSelection.merc);
            } else {
              this.dispatchEvent(new CustomEvent("outOfMap", {}));
              this.goHome(to);
            }
            finish();
          },
          fallbackHome
        );
      } catch (err) {
        fallbackHome(err);
      }
    });
  }
  // 現在の view の視点を控える。有限でない値を含む場合は undefined
  // （非表示中に resolution が NaN へ崩れた後など。変換核へ流すと #101 と同じ例外になる）。
  private __captureViewState(): CapturedViewState | undefined {
    const view = this.mapObject ? this.mapObject.getView() : undefined;
    if (!view) return undefined;
    const state = this.__captureRawViewState(view);
    const { center, zoom, decimalZoom, rotation } = state;
    if (
      !center ||
      ![center[0], center[1], zoom, decimalZoom, rotation].every(v =>
        Number.isFinite(v)
      )
    ) {
      return undefined;
    }
    return { center: [center[0], center[1]], zoom, decimalZoom, rotation };
  }
  // view の値を検査せずにそのまま読む（切り出し前の
  // convertParametersFromCurrent が変換の直前に読んでいた値と同じ）。
  private __captureRawViewState(view: any): CapturedViewState {
    return {
      center: view.getCenter(),
      zoom: view.getZoom(),
      decimalZoom: view.getDecimalZoom(),
      rotation: view.getRotation()
    };
  }
  // コンテナ寸法が有効（map size が正）かどうか。非表示コンテナ
  // （display:none 等）では OL の map size が [0,0] となり、view の resolution が
  // NaN に崩れて座標変換が破綻する（issue #101）。未確定ガードと自己修復の判定に使う。
  private __hasMapSize(): boolean {
    const size = this.mapObject ? this.mapObject.getSize() : undefined;
    return !!(size && size[0] > 0 && size[1] > 0);
  }
  resetRotation() {
    this.from!.resetRotation();
  }
  resetDirection() {
    this.from!.resetDirection();
  }
  resetCirculation() {
    this.from!.resetCirculation();
  }
  getMapMeta(mapID: any) {
    let source: MaplatSource | undefined;
    if (!mapID) {
      source = this.from;
    } else {
      source = ownEntry<MaplatSource>(this.cacheHash, mapID);
    }
    if (!source) return;
    const meta: MapMeta = META_KEYS.reduce(
      (prev: any, curr: string) => {
        prev[curr] = (source as any).get(curr);
        return prev;
      },
      {
        mapID: source.mapID,
        label: source.label
      }
    );
    // IIIF の書誌は、地図データに iiif 節があるときだけ載せる
    const iiif = mapMetaIiif(source?.iiif, source?.iiifMetadataDisplay);
    if (iiif) meta.iiif = iiif;
    return meta;
  }
  getMapCacheEnable(mapID: string) {
    let source: MaplatSource | undefined;
    if (!mapID) {
      source = this.from;
    } else {
      source = ownEntry<MaplatSource>(this.cacheHash, mapID);
    }
    if (!source) return false;
    return source.getCacheEnable();
  }
  async getMapTileCacheStatsAsync(mapID: string) {
    let source: MaplatSource | undefined;
    if (!mapID) {
      source = this.from;
    } else {
      source = ownEntry<MaplatSource>(this.cacheHash, mapID);
    }
    if (!source) return {};
    return await source.getTileCacheStatsAsync();
  }
  async getMapTileCacheSizeAsync(mapID: string) {
    const stats: any = await this.getMapTileCacheStatsAsync(mapID);
    return stats.size || 0;
  }
  async clearMapTileCacheAsync(mapID: string) {
    let source: MaplatSource | undefined;
    if (!mapID) {
      source = this.from;
    } else {
      source = ownEntry<MaplatSource>(this.cacheHash, mapID);
    }
    if (!source) return;
    await source.clearTileCacheAsync();
  }
  async fetchAllMapTileCacheAsync(mapID: string, callback: any) {
    let source: MaplatSource | undefined;
    if (!mapID) {
      source = this.from;
    } else {
      source = ownEntry<MaplatSource>(this.cacheHash, mapID);
    }
    if (!source) {
      callback("stop", {});
      return;
    }
    await source.fetchAllTileCacheAsync(callback);
  }
  async cancelMapTileCacheAsync(mapID: string) {
    let source: MaplatSource | undefined;
    if (!mapID) {
      source = this.from;
    } else {
      source = ownEntry<MaplatSource>(this.cacheHash, mapID);
    }
    if (!source) return;
    await source.cancelTileCacheAsync();
  }

  convertParametersFromCurrent(to: any, callback: any) {
    this.__convertFromCurrent(to, callback);
  }
  // #108: convertParametersFromCurrent の本体。公開の型を変えずに
  // onError の口を得るために private へ移した。onError を渡したときだけ、同期例外も
  // 非同期の失敗（__convertParameters の onError）も投げずに onError へ渡す。
  // onError が無いときは今までと同じ（例外をそのまま投げる）。
  private __convertFromCurrent(
    to: any,
    callback: any,
    onError?: (err: any) => void
  ) {
    try {
      const view = this.mapObject.getView();
      // 未確定ガード。非表示コンテナ（寸法 0）では view の resolution が
      // NaN になる（OL が viewport size を [0,0] として resolveConstraints を走らせる
      // ため。実測: convertParametersFromCurrent 時点 res=39135.75 → updateSize 後 NaN）。
      // 後続の viewpoint2MercsAsync が NaN を xy2MercWithLayer へ流して issue #101 の
      // "coordinates must contain numbers" を投げる。コンテナ寸法が無い間は座標変換を
      // 行わず、初期視点の適用を可視化時の自己修復（__applyInitialViewpoint）へ委ねる。
      if (view && !this.__hasMapSize()) {
        if (callback) callback();
        return;
      }
      if (!this.from) {
        if (callback) callback();
        return;
      }
      const state = this.__captureRawViewState(view);
      this.__convertParameters(
        this.from as MaplatSource,
        state,
        to,
        callback,
        onError
      );
    } catch (err) {
      if (onError) onError(err);
      else throw err;
    }
  }
  // 変換核。切替前の地図 fromSrc と、そのときの視点 state（地図の
  // 座標系の値）から、行き先 to の視点を求めて callback(size) を呼ぶ。中身は切り出し前の
  // convertParametersFromCurrent と同じ（mercBuffer のキャッシュ判定・
  // viewpoint2MercsAsync・mercs2ViewpointAsync・mercBuffer の更新）。
  // viewpoint2MercsAsync へは省略時に内部で読む値（center・getDecimalZoom・rotation）を
  // 明示で渡す。onError を渡した場合だけ、変換の失敗を投げずに onError へ渡す。
  private __convertParameters(
    fromSrc: MaplatSource,
    state: CapturedViewState,
    to: any,
    callback: any,
    onError?: (err: any) => void
  ) {
    let fromPromise = fromSrc.viewpoint2MercsAsync([
      state.center,
      state.decimalZoom,
      state.rotation
    ]);
    const current = recursiveRound(
      [state.center, state.zoom, state.rotation],
      10
    );
    if (
      this.mercBuffer &&
      this.mercBuffer.mercs &&
      this.mercBuffer.buffer[fromSrc.mapID]
    ) {
      const buffer =
        this.mercBuffer.buffer[fromSrc.mapID];
      if (
        buffer[0][0] == current[0][0] &&
        buffer[0][1] == current[0][1] &&
        buffer[1] == current[1] &&
        buffer[2] == current[2]
      ) {
        this.logger.debug(buffer);
        this.logger.debug(current);
        this.logger.debug("From: Use buffer");
        fromPromise = new Promise((res, _rej) => {
          res(this.mercBuffer.mercs);
        });
      } else {
        this.mercBuffer = {
          // 地図の ID を鍵にする表。Object.prototype の名前（constructor など）と混ざらないよう、原型を持たせない
          buffer: Object.create(null)
        };
        this.mercBuffer.buffer[fromSrc.mapID] = current;
      }
    } else {
      this.mercBuffer = {
        buffer: Object.create(null)
      };
      this.mercBuffer.buffer[fromSrc.mapID] = current;
    }
    this.logger.debug(
      `From: Center: ${current[0]} Zoom: ${current[1]} Rotation: ${current[2]}`
    );
    this.logger.debug(`From: ${fromSrc.mapID}`);
    fromPromise
      .then((mercs: any) => {
        this.mercBuffer.mercs = mercs;
        this.logger.debug(`Mercs: ${mercs}`);
        let toPromise = to.mercs2ViewpointAsync(mercs);
        const key = to.mapID;
        if (this.mercBuffer.buffer[key]) {
          this.logger.debug("To: Use buffer");
          toPromise = new Promise((res, _rej) => {
            res(this.mercBuffer.buffer[key]);
          });
        }
        toPromise
          .then((size: any) => {
            this.logger.debug(
              `To: Center: ${size[0]} Zoom: ${size[1]} Rotation: ${size[2]}`
            );
            this.logger.debug(`To: ${to.mapID}`);
            this.mercBuffer.buffer[to.mapID] = recursiveRound(size, 10);
            callback(size);
          })
          .catch((err: any) => {
            if (onError) onError(err);
            else throw err;
          });
      })
      .catch((err: any) => {
        if (onError) onError(err);
        else throw err;
      });
  }

  remove() {
    if (typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", this.__visibilityHandler);
    }
    if (this.__resizeObserver) {
      this.__resizeObserver.disconnect();
      this.__resizeObserver = null;
    }
    this.__viewportOffset?.dispose();
    this.__viewportOffset = undefined;
    // 出典の表示を外し、言語（lang 属性）の監視をやめる
    this.__attribution?.dispose();
    this.__attribution = undefined;
    this.__textLayer?.dispose();
    this.__textLayer = undefined;
    this.__iconAnimation?.dispose();
    this.__iconAnimation = undefined;
    // 今まで要素の経路だけが塞いでいた漏れを旧クラスでも塞ぐ。
    // OL の Map を target から外して内部の ResizeObserver・リスナを解放し、MapLibre の地図も消す。
    this.mapObject?.setTarget?.(undefined);
    this.backMap?.setTarget?.(undefined);
    this.maplibreMap?.remove?.();
    if (this.mapboxMap) {
      this.mapboxMap.remove();
    }
    this.mapDivDocument!.innerHTML = "";
    this.mapDivDocument!.classList.remove("maplat");
  }
}
/**
 * 起動時だけ効くキーに対応する MaplatApp の公開フィールド。起動後（コンストラクタの
 * 完了後）に外から代入されたら警告して無視する（キーごと・インスタンスごとに 1 回）。
 * 読み取りは従来どおり。Core 自身は __<name> の保管場所へ書く。
 */
export const MAPLAT_APP_STARTUP_FIELDS = [
  "appid",
  "mapDiv",
  "mapDivDocument",
  "enableCache",
  "noRotate",
  "alwaysGpsOn",
  "overlay",
  "googleApiKey",
  "restoreSession",
  "initialRestore",
  "uiHooks",
  "fakeGps",
  "fakeRadius"
] as const;

(function lockStartupFields() {
  const proto = MaplatApp.prototype as any;
  for (const name of MAPLAT_APP_STARTUP_FIELDS) {
    const desc = Object.getOwnPropertyDescriptor(proto, name);
    if (!desc?.get) throw new Error(`MaplatApp: missing getter for startup field "${name}"`);
    const backing = `__${name}`;
    Object.defineProperty(proto, name, {
      configurable: true,
      enumerable: false,
      get: desc.get,
      set(this: any, value: unknown) {
        // コンストラクタを通らない生成（Object.create による検査用の殻）と構築中は書ける
        if (!this.__startupLocked) {
          this[backing] = value;
          return;
        }
        // キーごと・インスタンスごとに 1 回だけ警告するしくみは createOnceWarner に置く
        if (!this.__startupWarner) this.__startupWarner = createOnceWarner();
        this.__startupWarner(
          name,
          `MaplatApp: "${name}" is fixed at startup and cannot be changed after construction; the assignment was ignored.`
        );
      }
    });
  }
})();

export { createElement };
export { CustomEvent };
// 外部(MaplatEditor等)がdeep importせずに地図・ソースを直接生成できるようにする (#71)
export { MaplatMap };
export { mapSourceFactory };
export type { MaplatSource, BackmapSource };

// Static method for cleaner initialization
MaplatApp.createObject = function (option: any): Promise<MaplatApp> {
  return new Promise((resolve) => {
    const app = new MaplatApp(option);
    app.waitReady.then(() => {
      resolve(app);
    });
  });
};


import { assets } from "./assets";
import type { MaplatAbout } from "./about";
export { assets };

// For backward compatibility - Maplat namespace
if (typeof window !== 'undefined') {
  const Maplat = {
    createObject: MaplatApp.createObject
  };
  (window as any).Maplat = Maplat;
  (window as any).MaplatApp = MaplatApp;
  (window as any).assets = assets;
}
