// 層 A（<maplat-app>）・層 B（<maplat-ui>）の共通の取り決め（名前の表と型）。
//
// @maplat/core/common から公開する。実装（OpenLayers 版の Core・有償版）にも、層 B（UI・UI-Pro）にも、
// ページの TypeScript にも共通の 1 つの表として置く。
// **このファイルは何も import しない**（common の入口からたどれる連鎖に OpenLayers・Weiwudi・
// @maplat/transform・turf を入れないため。spec/common-entry.spec.ts が機械的に確かめる）。
//
// 公開 API は docs/api/maplat-app.md を参照。

// ---------------------------------------------------------------------------
// タグ名
// ---------------------------------------------------------------------------

export const MAPLAT_APP_TAG = "maplat-app";
export const MAPLAT_UI_TAG = "maplat-ui";

// ---------------------------------------------------------------------------
// イベント名
// ---------------------------------------------------------------------------

/**
 * 層 A の要素が出すイベントのうち、旧クラス（MaplatApp）の名前をそのまま使うもの。
 * Core は src/index.ts の dispatchEvent をこの表と突き合わせる（spec/element.spec.ts）。
 */
export const MAPLAT_APP_EVENTS = [
  "lifecycle:setting-loaded",
  "lifecycle:appdata-ready",
  "lifecycle:ui-configure",
  "lifecycle:core-dom-ready",
  "lifecycle:ui-dom-ready",
  "lifecycle:core-ready",
  "lifecycle:ui-ready",
  "lifecycle:error",
  "sourceLoaded",
  "mapChanged",
  "changeViewpoint",
  "updateState",
  "outOfMap",
  "poi_number",
  "clickMarker",
  "clickMarkers",
  "clickMap",
  "clickMapXy",
  "clickMapMerc",
  "pointerMoveOnMapXy",
  "pointerMoveOnMapMerc",
  "gps_request",
  "gps_result",
  "gps_error"
] as const;
export type MaplatAppEventName = (typeof MAPLAT_APP_EVENTS)[number];

/** 層 A の要素が新設するイベント。 */
export const ELEMENT_OWN_EVENTS = ["gpsEnabledChanged", "moveStart", "moveEnd"] as const;
export type ElementOwnEventName = (typeof ELEMENT_OWN_EVENTS)[number];

/** 層 A のうち Pro 固有のイベント（supports() が真のときだけ出る）。 */
export const LAYER_A_PRO_EVENTS = [
  { event: "modechange", feature: "display-mode" },
  { event: "viewchange", feature: "display-mode" }
] as const;

/**
 * 機能つきのイベントの全部（Pro 固有のものを含む）。対応する機能が supports() で偽の実装は出さない。
 * LAYER_A_PRO_EVENTS は Pro 固有の分だけの表のまま（中身を変えない。この表を自分のイベントの一覧と
 * 比べている実装を壊さないため）。
 */
export const LAYER_A_FEATURE_EVENTS = [
  ...LAYER_A_PRO_EVENTS,
  // 文字のレイヤーの文字（clickable なもの）を押した
  { event: "clickText", feature: "text-layer" }
] as const;

/** ライフサイクルの段階（旧と同順）。 */
export const LIFECYCLE_PHASES = [
  "setting-loaded",
  "appdata-ready",
  "ui-configure",
  "core-dom-ready",
  "ui-dom-ready",
  "core-ready",
  "ui-ready"
] as const;
export type LifecyclePhaseId = (typeof LIFECYCLE_PHASES)[number];

// ---------------------------------------------------------------------------
// メソッド名
// ---------------------------------------------------------------------------

/** 旧クラスから引き継ぐ公開メソッド（46 個。旧クラスが持つ 44 個＋#91 の removeVector・removeLine）。要素は実装の同名メソッドへ委譲する。 */
export const MAPLAT_APP_METHODS = [
  "handleGPS",
  "getGPSEnabled",
  "getRotation",
  "getDirection",
  "currentMapInfo",
  "mapInfo",
  "clientPointToLngLat",
  "lngLatToClientPoint",
  "selectMarker",
  "unselectMarker",
  "getMarker",
  "updateMarker",
  "addMarker",
  "removeMarker",
  "clearMarker",
  "showAllMarkers",
  "hideAllMarkers",
  "listPoiLayers",
  "showPoiLayer",
  "hidePoiLayer",
  "getPoiLayer",
  "addPoiLayer",
  "removePoiLayer",
  "addLine",
  "addVector",
  // #91: 線・面を id で 1 件だけ消す
  "removeVector",
  "removeLine",
  "clearLine",
  "clearVector",
  "setGPSMarker",
  "changeMap",
  "requestUpdateState",
  "setTransparency",
  "getTransparency",
  "setViewpoint",
  "goHome",
  "resetRotation",
  "resetDirection",
  "resetCirculation",
  "getMapMeta",
  "getMapCacheEnable",
  "getMapTileCacheStatsAsync",
  "getMapTileCacheSizeAsync",
  "clearMapTileCacheAsync",
  "fetchAllMapTileCacheAsync",
  "cancelMapTileCacheAsync"
] as const;
export type MaplatAppMethodName = (typeof MAPLAT_APP_METHODS)[number];

/** 層 A で新設したメソッド。 */
export const ELEMENT_OWN_METHODS = [
  "getViewpoint",
  "listMaps",
  "supports",
  "setEnvelopes",
  "getMapEnvelope",
  "getViewExtent",
  "zoomBy",
  "getDefaultPinIcon"
] as const;
export type ElementOwnMethodName = (typeof ELEMENT_OWN_METHODS)[number];

/** Pro 固有のメソッド。対応する機能が supports() で偽なら要素に**定義しない**。 */
export const LAYER_A_PRO_METHODS = [
  { method: "setDisplayMode", feature: "display-mode" },
  { method: "getDisplayMode", feature: "display-mode" }
] as const;

/**
 * 機能つきのメソッドの全部（Pro 固有のものを含む）。対応する機能が supports() で偽の実装は、要素に
 * **定義しない**（真の実装は関数を持つ）。使う側は `el.supports(feature)` を見てから呼ぶ。
 * LAYER_A_PRO_METHODS は Pro 固有の分だけの表のまま（中身を変えない。この表を自分のメソッドの一覧と
 * 比べている実装を壊さないため）。
 */
export const LAYER_A_FEATURE_METHODS = [
  ...LAYER_A_PRO_METHODS,
  { method: "setExtraAttributions", feature: "attribution-extras" },
  // 地図の上に文字だけを置く口（文字のレイヤー）
  { method: "setTextLayer", feature: "text-layer" },
  { method: "removeTextLayer", feature: "text-layer" },
  { method: "showTextLayer", feature: "text-layer" },
  { method: "hideTextLayer", feature: "text-layer" },
  { method: "listTextLayers", feature: "text-layer" }
] as const;
export type LayerAFeatureMethodName = (typeof LAYER_A_FEATURE_METHODS)[number]["method"];

/** 層 A の状態の読み取り（読み取り専用プロパティ）。 */
export const LAYER_A_STATE_PROPERTIES = [
  "ready",
  "implementation",
  "version",
  "appData",
  "initialRestore",
  "state",
  "currentMapId",
  "viewpoint",
  "gpsEnabled"
] as const;

// ---------------------------------------------------------------------------
// 機能名
// ---------------------------------------------------------------------------

export type LayerAImplementationName = "core" | "core-pro";

/** 機能名の表。足すときはこの表と適合テスト（src/conformance）も更新する。 */
export const LAYER_A_FEATURES: Readonly<Record<string, Readonly<Record<LayerAImplementationName, boolean>>>> = {
  "display-mode": { core: false, "core-pro": true },
  "display-mode:map-warp": { core: false, "core-pro": true },
  "tile-cache": { core: true, "core-pro": true },
  mapbox: { core: true, "core-pro": false },
  "pointer-move": { core: true, "core-pro": true },
  envelopes: { core: true, "core-pro": true },
  // 地図の帰属表記の欄へ、地図のもの以外の表記を足せる（setExtraAttributions）
  "attribution-extras": { core: true, "core-pro": true },
  // 地図の上に文字だけを置く口（setTextLayer ほか 5 つのメソッド・clickText・state.hideTextLayer）
  "text-layer": { core: true, "core-pro": true },
  // POI・POI のレイヤーの iconAnimation（pulse・ripple・bounce・sprite）。メソッド・イベント・状態は足さない
  "icon-animation": { core: true, "core-pro": true }
};
export const LAYER_A_FEATURE_NAMES = Object.keys(LAYER_A_FEATURES);

/** 実装名から機能表の 1 列を取り出す（未知の実装名は全部 false）。 */
export function featuresOf(implementation: string): Record<string, boolean> {
  const out: Record<string, boolean> = {};
  for (const name of LAYER_A_FEATURE_NAMES) {
    out[name] = !!(LAYER_A_FEATURES[name] as Record<string, boolean>)[implementation];
  }
  return out;
}

// ---------------------------------------------------------------------------
// 属性・プロパティの表
// ---------------------------------------------------------------------------

/**
 * 属性の値の種類。"boolean-or-string" は真偽と文字列の両方を取るキー（pwa-manifest:
 * ""・"true"・属性名＝true／"false"＝false／それ以外は文字列のまま）。
 */
export type AttrKind = "string" | "number" | "boolean" | "boolean-or-string";

/** 属性と同期するキーの定義。 */
export interface AttrDef {
  /** 属性名（kebab-case） */
  attr: string;
  /** プロパティ名（camelCase） */
  prop: string;
  kind: AttrKind;
  /** 起動時だけ効く（起動後は変更不可・警告して無視） */
  startup?: boolean;
  /** 旧 appOption のキー名（移行用の口 appOption と、実装への受け渡しに使う） */
  option?: string;
  /** 地図の準備を待たずに DOM だけで当てるキー（中心の目印） */
  dom?: boolean;
  /** Pro 固有のキー: この機能が supports() で偽の実装は警告して無視する */
  feature?: string;
  /**
   * 内部の操作（UI・メソッド・状態 URL の復元）で変わる状態のキー（2026-10-11 改訂）。
   * 実装は変化のたびに属性へ書き戻す（"change"）。連続して変わるものは描画 1 回につき 1 回にまとめる（"frame"）。
   * 書き戻しは属性の変更として扱わない（二重に処理しない）。
   */
  state?: "change" | "frame";
}

/** プロパティのみのキー（JS からしか渡せない値）の定義。 */
export interface PropDef {
  prop: string;
  startup?: boolean;
  option?: string;
  feature?: string;
}

/** 層 A の属性と同期するキー（中心の目印を含む）。 */
export const ELEMENT_ATTRIBUTES: readonly AttrDef[] = [
  { attr: "app-id", prop: "appId", kind: "string", startup: true, option: "appid" },
  { attr: "app-src", prop: "appSrc", kind: "string", startup: true },
  { attr: "map-id", prop: "mapId", kind: "string", state: "change" },
  { attr: "transparency", prop: "transparency", kind: "number", state: "frame" },
  { attr: "no-rotate", prop: "noRotate", kind: "boolean", startup: true, option: "noRotate" },
  { attr: "north-up", prop: "northUp", kind: "boolean", option: "northUp" },
  { attr: "home-margin-pixels", prop: "homeMarginPixels", kind: "number", option: "homeMarginPixels" },
  { attr: "always-gps-on", prop: "alwaysGpsOn", kind: "boolean", startup: true, option: "alwaysGpsOn" },
  { attr: "fake", prop: "fake", kind: "boolean", startup: true, option: "fake" },
  { attr: "enable-cache", prop: "enableCache", kind: "boolean", startup: true, option: "enableCache" },
  { attr: "restore-session", prop: "restoreSession", kind: "boolean", startup: true, option: "restoreSession" },
  { attr: "overlay", prop: "overlay", kind: "boolean", startup: true, option: "overlay" },
  { attr: "debug", prop: "debug", kind: "boolean", option: "debug" },
  { attr: "icon", prop: "icon", kind: "string", option: "icon" },
  { attr: "selected-icon", prop: "selectedIcon", kind: "string", option: "selectedIcon" },
  // 中心の目印（既定で表示。消す・画像を差し替える口）
  { attr: "no-center-marker", prop: "noCenterMarker", kind: "boolean", dom: true },
  { attr: "center-marker-src", prop: "centerMarkerSrc", kind: "string", dom: true },
  // 範囲外の POI を描かない指定（起動後にも変えられる）
  { attr: "hide-outside-pois", prop: "hideOutsidePois", kind: "boolean", option: "hideOutsidePois" }
];

/** 層 A のプロパティのみのキー。 */
export const ELEMENT_PROPERTIES: readonly PropDef[] = [
  { prop: "setting", startup: true, option: "setting" },
  { prop: "restore", startup: true, option: "restore" },
  { prop: "restoreExtensionKeys", startup: true, option: "restoreExtensionKeys" },
  { prop: "googleApiKey", startup: true, option: "googleApiKey" },
  { prop: "mapboxToken", startup: true, option: "mapboxToken" },
  { prop: "maplibregl", startup: true, option: "maplibregl" },
  { prop: "mapboxgl", startup: true, option: "mapboxgl" },
  { prop: "uiHooks", startup: true, option: "uiHooks" },
  { prop: "appOption", startup: true },
  { prop: "poiTemplate", option: "poiTemplate" },
  { prop: "poiStyle", option: "poiStyle" },
  { prop: "iconTemplate", option: "iconTemplate" }
];

/**
 * 層 A の Pro 固有の属性。要素は全実装でこの属性を観測し、対応する機能を持たない実装
 * （Core 等）は**キーごとに 1 回**警告して無視する。警告文に実装の名を出さない。
 * ここに挙がっているのは display-mode だけ（足すときはこの表と一緒に更新する）。
 */
export const LAYER_A_PRO_ATTRIBUTES: readonly AttrDef[] = [
  { attr: "display-mode", prop: "displayMode", kind: "string", feature: "display-mode", state: "change" }
];

/** 層 A の Pro 固有のプロパティのみのキー（現時点では無し）。 */
export const LAYER_A_PRO_PROPERTIES: readonly PropDef[] = [];

/** 起動時だけ効くキーのプロパティ名（属性・プロパティのみの両方）。 */
export const ELEMENT_STARTUP_KEYS: readonly string[] = [
  ...ELEMENT_ATTRIBUTES.filter(d => d.startup).map(d => d.prop),
  ...ELEMENT_PROPERTIES.filter(d => d.startup).map(d => d.prop)
];

/** 旧 appOption の名前 → 要素のプロパティ名。appOption に新しい名前で書かれていたら旧名へ寄せる。 */
export const APP_OPTION_ALIASES: Readonly<Record<string, string>> = {
  appId: "appid",
  tapUiVanish: "tapUIVanish"
};

/** プロパティ名 → 属性名（大文字の前で区切り、略語は 1 語として扱う）。 */
export function propToAttributeName(prop: string): string {
  return prop
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .toLowerCase();
}

/** 属性名 → プロパティ名。 */
export function attributeToPropName(attr: string): string {
  return attr.replace(/-([a-z0-9])/g, (_m, c: string) => c.toUpperCase());
}

/**
 * ライフサイクルの hook の名前（7 つ。LIFECYCLE_PHASES と 1 対 1）。
 * 写しを作るときに名前で引くための表（プロトタイプ上の hook も拾う）。
 */
const UI_HOOK_NAMES = [
  "onSettingLoaded",
  "onAppdataReady",
  "onUiConfigure",
  "onCoreDomReady",
  "onUiDomReady",
  "onCoreReady",
  "onUiReady"
] as const;

/**
 * 要素の経路の uiHooks に、`context.core` と `context.mapDivDocument` を要素に差し替えた写しを返す
 * 元の hook オブジェクトは書き換えない（旧クラスの経路は `core: MaplatApp` のまま）。
 * hook は名前の表を回して `hooks[name]` で引く（クラスのインスタンスや `Object.create` で作った
 * オブジェクトのプロトタイプ上の hook も落とさない）。表に無いキーは今までどおり写す。
 */
export function wrapUiHooksForElement<H extends Record<string, any>>(
  hooks: H,
  element: HTMLElement
): Record<string, any> {
  const wrapped: Record<string, any> = {};
  // 重複は Set で除く（`name in wrapped` は Object.prototype までたどるので、
  // constructor・toString のような名前の自作キーが落ちる）
  const names = new Set<string>([...UI_HOOK_NAMES, ...Object.keys(hooks)]);
  for (const name of names) {
    // "__proto__" は写しのプロトタイプを差し替えてしまうので写さない
    if (name === "__proto__") continue;
    const fn = hooks[name];
    wrapped[name] =
      typeof fn === "function"
        ? (context: any) =>
            (fn as (this: unknown, ...args: any[]) => unknown).call(hooks, {
              ...context,
              core: element,
              mapDivDocument: element
            })
        : fn;
  }
  return wrapped;
}

/** 属性の文字列 → 値。undefined は「未指定」。不正な値は warn を呼んで未指定にする。 */
export function parseAttributeValue(
  def: Pick<AttrDef, "attr" | "kind">,
  raw: string | null,
  warn?: (message: string) => void,
  tagName: string = MAPLAT_APP_TAG
): unknown {
  if (raw == null) return undefined;
  switch (def.kind) {
    case "boolean-or-string":
      if (raw === "" || raw === "true" || raw === def.attr) return true;
      if (raw === "false") return false;
      return raw;
    case "boolean":
      if (raw === "" || raw === "true" || raw === def.attr) return true;
      if (raw === "false") return false;
      warn?.(
        `<${tagName}>: invalid boolean value "${raw}" for attribute "${def.attr}" (use "true" / "false"); treated as unspecified.`
      );
      return undefined;
    case "number": {
      if (raw === "") return undefined;
      const n = Number(raw);
      if (Number.isNaN(n)) {
        warn?.(`<${tagName}>: invalid number "${raw}" for attribute "${def.attr}"; treated as unspecified.`);
        return undefined;
      }
      return n;
    }
    default:
      return raw === "" ? undefined : raw;
  }
}

/** 値 → 属性の文字列（null は属性を外す）。 */
export function formatAttributeValue(def: Pick<AttrDef, "kind">, value: unknown): string | null {
  if (value == null) return null;
  if (def.kind === "boolean") return value ? "" : "false";
  if (def.kind === "boolean-or-string" && typeof value === "boolean") return value ? "" : "false";
  return String(value);
}

/** 未対応の Pro 固有キーの警告文（実装の名を出さない）。 */
export function unsupportedKeyMessage(
  key: { attr?: string; prop: string },
  via: "attribute" | "property",
  tagName: string = MAPLAT_APP_TAG
): string {
  return via === "attribute"
    ? `<${tagName}>: ignored unsupported attribute "${key.attr ?? propToAttributeName(key.prop)}"`
    : `<${tagName}>: ignored unsupported property "${key.prop}"`;
}

// ---------------------------------------------------------------------------
// 層 B（<maplat-ui>）の名前の表
// ---------------------------------------------------------------------------

/** 層 B が自分で持つ属性（層 A へ流すキーは ELEMENT_ATTRIBUTES）。 */
export const MAPLAT_UI_ATTRIBUTES: readonly AttrDef[] = [
  { attr: "lang", prop: "lang", kind: "string" },
  { attr: "enable-share", prop: "enableShare", kind: "boolean" },
  { attr: "enable-border", prop: "enableBorder", kind: "boolean" },
  { attr: "enable-hide-marker", prop: "enableHideMarker", kind: "boolean" },
  { attr: "enable-marker-list", prop: "enableMarkerList", kind: "boolean" },
  { attr: "enable-search", prop: "enableSearch", kind: "boolean" },
  { attr: "enable-poi-html-no-scroll", prop: "enablePoiHtmlNoScroll", kind: "boolean" },
  { attr: "presentation-mode", prop: "presentationMode", kind: "boolean" },
  { attr: "state-url", prop: "stateUrl", kind: "boolean", startup: true },
  // "" と "true" は true（既定のパス）・"false" は false・それ以外は URL
  { attr: "pwa-manifest", prop: "pwaManifest", kind: "boolean-or-string", startup: true },
  { attr: "pwa-worker", prop: "pwaWorker", kind: "string", startup: true },
  { attr: "pwa-scope", prop: "pwaScope", kind: "string", startup: true },
  { attr: "app-envelope", prop: "appEnvelope", kind: "boolean", startup: true },
  { attr: "tap-duration", prop: "tapDuration", kind: "number", option: "tapDuration" },
  { attr: "tap-ui-vanish", prop: "tapUiVanish", kind: "boolean", option: "tapUIVanish" },
  { attr: "set-document-title", prop: "setDocumentTitle", kind: "boolean" }
];

/** 層 B が出すイベント（層 A のイベントは子から泡立って通る）。 */
export const MAPLAT_UI_EVENTS = ["uiReady"] as const;

/** 層 B の公開メソッド。 */
export const MAPLAT_UI_METHODS = [
  "translateText",
  "t",
  "setShowBorder",
  "setHideMarker",
  "openMarker",
  "mapsAt",
  "getShareUrl",
  "showToast"
] as const;

// ---------------------------------------------------------------------------
// 型
// ---------------------------------------------------------------------------

export type LngLat = { longitude: number; latitude: number };
export type Localized = string | Record<string, string>;

/** changeViewpoint の detail・viewpoint プロパティ・getViewpoint() の戻り値。 */
export interface Viewpoint {
  /** 地図の座標（不透明な値。sysCoord） */
  x: number;
  y: number;
  longitude: number;
  latitude: number;
  mercator_x: number;
  mercator_y: number;
  /** 地図の zoom */
  zoom: number;
  mercZoom: number;
  /** 実世界の方位（度） */
  direction: number;
  /** 画面の回転（度） */
  rotation: number;
}

/**
 * getMapMeta / mapChanged の MapMeta.iiif。
 * IIIF の Manifest の書誌のうち、表示に使う値だけを持つ（Manifest は取得しない）。
 */
export interface MapMetaIiif {
  /** Manifest の URL */
  manifest?: string;
  /** 選んだ canvas の URL */
  canvas?: string;
  /** 地図の画像の URL */
  image?: string;
  /** 書誌を写した日時 */
  copiedAt?: string;
  /** 書誌の表を出すか（アプリの設定で選ぶ。設定が無ければ hidden） */
  display: "all" | "hidden";
  /** 写した metadata（Manifest と canvas の全件） */
  metadata?: Array<{ from: "manifest" | "canvas"; label: Localized; value: Localized }>;
}

/** getMapMeta / mapChanged の detail。 */
export interface MapMeta {
  mapID: string;
  label?: Localized;
  title?: Localized;
  officialTitle?: Localized;
  author?: Localized;
  createdAt?: Localized;
  era?: Localized;
  contributor?: Localized;
  mapper?: Localized;
  license?: string;
  dataLicense?: string;
  licenseNote?: Localized;
  dataLicenseNote?: Localized;
  attr?: Localized;
  dataAttr?: Localized;
  reference?: Localized;
  description?: Localized;
  /** IIIF の書誌（地図データに iiif 節があるときだけ） */
  iiif?: MapMetaIiif;
}

/** listMaps() の要素（設定ファイルの sources の順、使える地図のみ）。 */
export interface MapListItem {
  mapID: string;
  label: Localized;
  thumbnail: string | null;
  isBasemap: boolean;
  isOldMap: boolean;
  isOverlay: boolean;
  hasEnvelope: boolean;
  cacheEnable: boolean;
}

export interface RestorePosition {
  x?: number;
  y?: number;
  zoom?: number;
  rotation?: number;
  longitude?: number;
  latitude?: number;
  mercZoom?: number;
  direction?: number;
}

/** 起動時の復元値（restore・initialRestore）。層 B の拡張キーも載る。 */
export interface Restore {
  mapID?: string;
  backgroundID?: string;
  position?: RestorePosition;
  transparency?: number;
  hideMarker?: number;
  hideLayer?: string;
  /** 隠している文字のレイヤーの id を「,」でつないだもの（機能 text-layer。空の文字列は「何も隠していない」） */
  hideTextLayer?: string;
  [extension: string]: unknown;
}
/** updateState の detail と state プロパティ。 */
export type AppState = Restore;

export interface EnvelopeStroke {
  color: string;
  width?: number;
  lineDash?: [number, number];
}

/** setEnvelopes の要素。 */
export interface EnvelopeSpec {
  /** どの地図の範囲か（現在の古地図なら画像の 4 隅、それ以外は getMapEnvelope の範囲） */
  mapID: string;
  stroke?: EnvelopeStroke;
  /** CSS の色（不透明度を含めてよい） */
  fill?: string;
}

/** lifecycle:* の detail（要素のイベントには内部の core・mapDivDocument を載せない）。 */
export interface LifecycleDetail {
  phaseId: LifecyclePhaseId;
  appData: Readonly<Record<string, any>> | null;
}
export interface LifecycleErrorDetail {
  phaseId: LifecyclePhaseId;
  error: unknown;
}

/** sourceLoaded の detail の要素。 */
export interface SourceLoadedItem {
  mapID: string | null;
  usable: boolean;
}

/** getMapTileCacheStatsAsync の戻り値（total を含める）。 */
export interface TileCacheStats {
  size?: number;
  count?: number;
  total?: number;
  percent?: number;
}
export type TileCacheProgressType = "proceed" | "finish" | "stop" | "canceled";
export interface TileCacheProgress {
  size?: number;
  count?: number;
  processed?: number;
  total?: number;
  [key: string]: unknown;
}

/**
 * POI の画像・動画の 1 件（POI の image / media の要素）。文字列なら src だけを書いた形。
 * 相対の src（"/" を含まない名前）は層 B が既定の置き場（img/）の下として読む（旧 ui_utils.resolveRelativeLink）。
 */
export type MaplatPoiMedia =
  | string
  | {
      src: string;
      /** "image" / "video" / "youtube" / "3dmodel" / "gaussian"。無ければ src の拡張子から決める */
      type?: string;
      thumbnail?: string;
      caption?: Localized;
      /** caption の旧名 */
      desc?: Localized;
      /** 表示部品（ビューア）に渡す追加の属性等 */
      [key: string]: unknown;
    };

/**
 * POI の datum（clickMarker / clickMarkers の detail・getMarker の戻り値）。
 * 設定ファイル・POI ファイル由来の**信頼できない**値（html・desc はサニタイズしてから描く。url・directgo は
 * http/https だけを通す）。実装は読み込みで正規化する: 座標は lnglat にまとめる（lng/lat/longitude/latitude は
 * 消す）・id と namespaceID を必ず付ける。マーカーの描画のたびに、祖先（POI のレイヤー → 地図 → アプリ）の
 * テンプレートから icon・selectedIcon（iconTemplate / icon）と html・poiStyle（poiTemplate）を補った複製が
 * クリックの detail になる（`getMarker` の戻り値も同じ複製）。ここに無いキー（テンプレートが読む独自のキー等）もそのまま載る。
 */
export interface MaplatPoi {
  /** レイヤーの中の id（無ければ実装が `${レイヤーのキー}_${連番}` を付ける） */
  id: string | number;
  /** アプリ全体で一意な id（`[名前空間#]id`。selectMarker・openMarker に渡す） */
  namespaceID: string;
  /** 経緯度（[経度, 緯度]）。地図の座標（x・y）だけで置く POI では要素が undefined のことがある */
  lnglat?: [number, number];
  /** 古地図の画像の座標で置く POI（x・y の両方があれば lnglat より強い） */
  x?: number;
  y?: number;
  name?: Localized;
  desc?: Localized;
  address?: Localized;
  image?: MaplatPoiMedia | MaplatPoiMedia[];
  media?: MaplatPoiMedia | MaplatPoiMedia[];
  /** 吹き出しの本文の HTML（あれば image・media・desc より強い。poiTemplate からも作られる） */
  html?: Localized;
  /** html の表示に添える CSS（poiTemplate と一緒に祖先から補う） */
  poiStyle?: string;
  /** 吹き出しに埋め込む頁の URL（html が無いとき） */
  url?: Localized;
  /** 吹き出しを出さずに遷移する先（blank なら新しいタブ） */
  directgo?: string | { href: string; blank?: boolean };
  /** マーカーの画像の URL（無ければ祖先の iconTemplate・icon、それも無ければ実装の既定のピン） */
  icon?: string;
  selectedIcon?: string;
  /** ピンの動き（機能 icon-animation。無ければ動かさない）。決まり方は IconAnimationValue を参照 */
  iconAnimation?: IconAnimationValue;
  [key: string]: unknown;
}

/**
 * POI のレイヤー（listPoiLayers の要素・getPoiLayer の戻り値。実装確認 1）。アプリのレイヤー（id がそのまま
 * namespaceID）と、地図のレイヤー（namespaceID は `${mapID}#${id}`）がある。main（アプリの既定のレイヤー）は常に在る。
 * 返るのは実装の持つレイヤーそのもの（複製ではない）: 書き換えず、表示の切り替えは showPoiLayer / hidePoiLayer を使う。
 */
export interface PoiLayer {
  /** レイヤーの中の id（main・設定ファイルのキー） */
  id: string;
  /** アプリ全体で一意な id（showPoiLayer・hidePoiLayer・getPoiLayer・addMarker に渡す） */
  namespaceID: string;
  /** レイヤーの名前（main はアプリの appName。設定ファイルに appName が無ければ無い） */
  name?: Localized;
  /** レイヤーのマーカーの画像（無ければ POI ごと・実装の既定のピン） */
  icon?: string;
  selectedIcon?: string;
  /** このレイヤーのピンの動き（POI 自身の iconAnimation が強い。機能 icon-animation） */
  iconAnimation?: IconAnimationValue;
  /** 非表示か（無ければ表示） */
  hide?: boolean;
  pois: MaplatPoi[];
  [key: string]: unknown;
}

export type GpsResultDetail =
  | { lnglat: [number, number]; acc: number }
  | { error: "gps_off" | "gps_out" | "gps_out_hide" };
export type GpsErrorDetail = "user_gps_deny" | "gps_miss" | "gps_timeout";

/** イベント名 → detail の型。 */
export interface MaplatAppEventDetailMap {
  "lifecycle:setting-loaded": LifecycleDetail;
  "lifecycle:appdata-ready": LifecycleDetail;
  "lifecycle:ui-configure": LifecycleDetail;
  "lifecycle:core-dom-ready": LifecycleDetail;
  "lifecycle:ui-dom-ready": LifecycleDetail;
  "lifecycle:core-ready": LifecycleDetail;
  "lifecycle:ui-ready": LifecycleDetail;
  "lifecycle:error": LifecycleErrorDetail;
  sourceLoaded: SourceLoadedItem[];
  mapChanged: MapMeta;
  changeViewpoint: Viewpoint;
  updateState: AppState;
  outOfMap: Record<string, never>;
  poi_number: number;
  clickMarker: MaplatPoi;
  /** その点に重なるマーカーの全部（先頭が clickMarker と同じ） */
  clickMarkers: MaplatPoi[];
  clickMap: LngLat;
  clickMapXy: [number, number];
  clickMapMerc: [number, number];
  pointerMoveOnMapXy: [number, number];
  pointerMoveOnMapMerc: [number, number];
  gps_request: null | undefined;
  gps_result: GpsResultDetail;
  gps_error: GpsErrorDetail;
  gpsEnabledChanged: { enabled: boolean };
  moveStart: Record<string, never>;
  moveEnd: Viewpoint | null;
  modechange: { mode: DisplayMode };
  viewchange: { viewState: unknown };
  clickText: TextClickDetail;
}
export type MaplatAppEvent<K extends keyof MaplatAppEventDetailMap> = CustomEvent<MaplatAppEventDetailMap[K]>;

export type DisplayMode = "maplat" | "map-warp";

// ---------------------------------------------------------------------------
// 層 A の公開面
// ---------------------------------------------------------------------------

/** 層 A の要素の設定のキー（属性と同期するもの・プロパティのみのもの）。 */
export interface MaplatAppElementSettings {
  appId: string | undefined;
  appSrc: string | undefined;
  mapId: string | undefined;
  transparency: number | undefined;
  noRotate: boolean | undefined;
  northUp: boolean | undefined;
  homeMarginPixels: number | undefined;
  alwaysGpsOn: boolean | undefined;
  fake: boolean | undefined;
  enableCache: boolean | undefined;
  restoreSession: boolean | undefined;
  overlay: boolean | undefined;
  debug: boolean | undefined;
  icon: string | undefined;
  selectedIcon: string | undefined;
  noCenterMarker: boolean | undefined;
  centerMarkerSrc: string | undefined;
  hideOutsidePois: boolean | undefined;
  setting: Record<string, any> | undefined;
  restore: Restore | undefined;
  restoreExtensionKeys: string[] | undefined;
  googleApiKey: string | undefined;
  mapboxToken: string | undefined;
  maplibregl: unknown;
  mapboxgl: unknown;
  uiHooks: Record<string, any> | undefined;
  appOption: Record<string, any> | undefined;
  poiTemplate: string | undefined;
  poiStyle: string | undefined;
  iconTemplate: string | undefined;
}

/** 層 A の状態の読み取り。 */
export interface MaplatAppElementState {
  readonly ready: Promise<void>;
  readonly implementation: string;
  readonly version: string;
  readonly appData: Readonly<Record<string, any>> | null;
  readonly initialRestore: Readonly<Restore>;
  readonly state: Readonly<AppState>;
  readonly currentMapId: string | null;
  readonly viewpoint: Viewpoint | null;
  readonly gpsEnabled: boolean;
}

type AnyFn = (...args: any[]) => any;

/** 旧クラスから引き継ぐ 46 のメソッド（旧クラスの 44 個＋#91 の 2 個）。型を揃えたもの以外は実装の戻り値のまま。 */
export interface MaplatAppDelegatedMethods {
  handleGPS: (enable: boolean, avoidEventForOff?: boolean) => any;
  getGPSEnabled: () => boolean;
  getRotation: () => number;
  /** 実世界の方位（度）。旧クラス（Core・Pro とも）が async なので Promise */
  getDirection: () => Promise<number>;
  currentMapInfo: () => any;
  mapInfo: (mapID: string) => any;
  clientPointToLngLat: (clientX: number, clientY: number) => Promise<LngLat | null>;
  lngLatToClientPoint: (longitude: number, latitude: number) => Promise<{ x: number; y: number } | null>;
  selectMarker: AnyFn;
  unselectMarker: AnyFn;
  /**
   * POI の datum（id か namespaceID で引く）。`clickMarker` の detail と同じ形: 祖先（POI のレイヤー → 地図 → アプリ。
   * アプリの層ならレイヤー → アプリ）のテンプレートから icon・selectedIcon・html・poiStyle を補った複製を返す
   * （格納している POI そのものではない。書き換えは `updateMarker`）。見つからなければ undefined。
   * 他の層 A の実装（MaplatCorePro など）は追随中で、実体を返すことがある
   */
  getMarker: (id: string) => MaplatPoi | undefined;
  updateMarker: AnyFn;
  addMarker: AnyFn;
  removeMarker: AnyFn;
  clearMarker: AnyFn;
  showAllMarkers: AnyFn;
  hideAllMarkers: AnyFn;
  /** POI のレイヤー（アプリのレイヤー → 現在の地図のレイヤー）。hideOnly で非表示のもの、nonzero で POI のあるものだけ */
  listPoiLayers: (hideOnly?: boolean, nonzero?: boolean) => PoiLayer[];
  showPoiLayer: AnyFn;
  hidePoiLayer: AnyFn;
  getPoiLayer: (id: string) => PoiLayer | undefined;
  addPoiLayer: AnyFn;
  removePoiLayer: AnyFn;
  addLine: AnyFn;
  addVector: AnyFn;
  removeVector: AnyFn;
  removeLine: AnyFn;
  clearLine: AnyFn;
  clearVector: AnyFn;
  setGPSMarker: AnyFn;
  changeMap: (mapID: string, restore?: Restore) => Promise<unknown>;
  requestUpdateState: (partial: Partial<AppState>) => void;
  setTransparency: (percentage: number) => void;
  getTransparency: () => number;
  setViewpoint: AnyFn;
  goHome: AnyFn;
  resetRotation: AnyFn;
  resetDirection: AnyFn;
  resetCirculation: AnyFn;
  getMapMeta: (mapID?: string) => MapMeta | undefined;
  getMapCacheEnable: (mapID?: string) => boolean;
  getMapTileCacheStatsAsync: (mapID?: string) => Promise<TileCacheStats>;
  getMapTileCacheSizeAsync: (mapID?: string) => Promise<number>;
  clearMapTileCacheAsync: (mapID?: string) => Promise<void>;
  fetchAllMapTileCacheAsync: (
    mapID: string | undefined,
    callback: (type: TileCacheProgressType, detail: TileCacheProgress) => void
  ) => Promise<void>;
  cancelMapTileCacheAsync: (mapID?: string) => Promise<void>;
}

/** 層 A で新設したメソッド。 */
export interface MaplatAppOwnMethods {
  getViewpoint(): Viewpoint | null;
  listMaps(): MapListItem[];
  supports(feature: string): boolean;
  setEnvelopes(items: EnvelopeSpec[]): void;
  getMapEnvelope(mapID: string): LngLat[] | null;
  getViewExtent(): LngLat[] | null;
  zoomBy(delta: number): void;
  /**
   * 実装の既定のピンの画像（POI にも祖先にも icon が無いマーカーに地図が描く画像。実装確認 6）。
   * selected なら選択中の画像。地図の準備前でも答える（実装に固定の値）。
   */
  getDefaultPinIcon(selected?: boolean): string;
}

/** Pro 固有のメソッド。supports("display-mode") が真の実装だけが持つ。 */
export interface MaplatAppProMethods {
  setDisplayMode(mode: DisplayMode): Promise<void>;
  getDisplayMode(): DisplayMode | null;
}

/**
 * 帰属表記を足すメソッド。supports("attribution-extras") が真の実装だけが持つ
 * （偽の実装は要素に定義しない。呼ぶ前に supports() を見る）。
 */
export interface MaplatAppAttributionExtrasMethods {
  /**
   * 地図の帰属表記の欄に、地図のもの以外の帰属表記（位置検索などの提供元のもの）を足す。
   * `owner` は呼ぶ側の名前。`owner` ごとに置き換える（同じ `owner` で呼び直すと前の分は消える。
   * ほかの `owner` の分は変わらない）。空の配列でその `owner` の分を外す。
   * 値は地図の提供元の申告と同じ狭い許可表で洗って出す。欄は行数の上限で切るので、全文は呼ぶ側の
   * 画面（地図情報など）にも出すこと。地図を作る前に呼んでもよい（作った後に出る）。
   * `providerAttributions`・`attributionChanged` には載らない（地図の提供元のものだけ）。
   */
  setExtraAttributions(owner: string, attributions: readonly string[]): void;
}

/** 層 A の公開面（`<maplat-app>`）。 */
export interface MaplatAppElement
  extends HTMLElement,
    MaplatAppElementSettings,
    MaplatAppElementState,
    MaplatAppDelegatedMethods,
    MaplatAppOwnMethods {}

// ---------------------------------------------------------------------------
// 文字のレイヤー（機能名 text-layer。地図の上に文字だけを置く口）
// ---------------------------------------------------------------------------

/** 文字のレイヤーの文字 1 件。 */
export interface TextLayerItem {
  /**
   * レイヤーの中で一意の文字列（1〜200 字）。clickText の detail に載る。有限の数は文字列にして受ける。
   * 省くと並びの番号の文字列（"0"・"1"…）。形の合わない id・レイヤーの中で先のものと重なる id の文字は捨てる（警告する）。
   */
  id?: string;
  /** 描く文字（1 つの文字列。"\n" で改行。HTML ではなく文字として描く） */
  text: string;
  /** 経緯度（[経度, 緯度]） */
  lnglat?: [number, number];
  /** 古地図の画像の座標（両方があれば lnglat より強い。レイヤーに mapID が要る） */
  x?: number;
  y?: number;
  /** 見える拡大（mercZoom。両端を含む）。レイヤーの範囲をさらに絞る */
  minZoom?: number;
  maxZoom?: number;
  /** 押せるか（既定 false。false の文字は地図のクリックを遮らない） */
  clickable?: boolean;
}

/** 文字のレイヤー 1 つ（setTextLayer に渡す）。 */
export interface TextLayerSpec {
  items: readonly TextLayerItem[];
  /** 指すと、その地図を表示しているときだけ描く（x・y の文字には必須） */
  mapID?: string;
  /** 最初に足すときに隠すか（置き換えのときは読まない） */
  hide?: boolean;
  minZoom?: number;
  maxZoom?: number;
  /** 文字の色（#rgb・#rrggbb。既定 #2a2a2a） */
  color?: string;
  /** 文字の大きさ（CSS の px。10〜32。既定 14） */
  size?: number;
  /**
   * 文字の言語（BCP 47）。書体の並びを選ぶのに使う（日・中・韓で字形が変わるため）。
   * 省くと日本語の並び。形の合わない値は、読める先頭の部分（"zh-Hans"・"en" など）だけで選び、
   * 読めなければ「その他」の並びにする（日本語の並びへは落とさない）。
   */
  lang?: string;
}

/** listTextLayers の要素。 */
export interface TextLayerInfo {
  id: string;
  hide: boolean;
  mapID?: string;
  /** 受け取った文字の件数（形の合わないものを捨てた後） */
  count: number;
}

/** clickText の detail。 */
export interface TextClickDetail {
  /** 文字のレイヤーの id */
  layer: string;
  /** 文字の id */
  id: string;
}

/**
 * 文字のレイヤーのメソッド。supports("text-layer") が真の実装だけが持つ
 * （偽の実装は要素に定義しない。呼ぶ前に supports() を見る）。
 * 旧クラス MaplatApp にはメソッドもイベントも足さない（層 A の要素だけの口）。
 */
export interface MaplatAppTextLayerMethods {
  /** 足す。同じ id が在れば丸ごと置き換える（隠した状態は保つ）。地図を作る前に呼んでもよい */
  setTextLayer(id: string, layer: TextLayerSpec): void;
  /** 外す。在れば true。隠した状態の覚えも消す */
  removeTextLayer(id: string): boolean;
  showTextLayer(id: string): void;
  hideTextLayer(id: string): void;
  /** 足した順。地図を作る前でも答える */
  listTextLayers(): TextLayerInfo[];
}

/** 文字のレイヤーの id（POI のレイヤーの id とは別の名前空間）。 */
export const TEXT_LAYER_ID_PATTERN = /^[A-Za-z0-9_:.-]{1,64}$/;

/** 文字のレイヤーの上限。超えた分は捨てて警告する。 */
export const TEXT_LAYER_LIMITS = Object.freeze({
  /** レイヤーの数 */
  layers: 64,
  /** 1 レイヤーの文字の件数 */
  itemsPerLayer: 5000,
  /** 全レイヤーの文字の件数 */
  items: 10000,
  /** 1 件の文字数（コードポイント） */
  textLength: 200,
  /** 1 件の行数（"\n" で区切る） */
  textLines: 8,
  /** 隠している id の集まりの件数（state.hideTextLayer・restore.hideTextLayer・hideTextLayer()）。超えた分は捨てて 1 回だけ警告する。先に隠したものを残す */
  hiddenIds: 256
});

/**
 * 拡大の範囲（minZoom・maxZoom）を両端を含めて比べるための許し（mercZoom は計算の丸めでずれるため）。
 * Core も模擬も、範囲の比べは textLayerZoomInRange を使う。
 */
export const TEXT_LAYER_ZOOM_EPSILON = 1e-6;

/** 拡大 zoom が範囲に入るか（両端を含む。範囲を持たない側は常に真）。 */
export function textLayerZoomInRange(
  range: { minZoom?: number; maxZoom?: number },
  zoom: number
): boolean {
  return (
    (range.minZoom === undefined || zoom >= range.minZoom - TEXT_LAYER_ZOOM_EPSILON) &&
    (range.maxZoom === undefined || zoom <= range.maxZoom + TEXT_LAYER_ZOOM_EPSILON)
  );
}

/** 文字の色・大きさの既定と範囲。 */
export const TEXT_LAYER_DEFAULTS = Object.freeze({
  color: "#2a2a2a",
  size: 14,
  sizeMin: 10,
  sizeMax: 32
});

/**
 * 文字の見た目の取り決め。実装（OpenLayers 版の Core・有償版）が同じ見た目に揃えるための定数で、
 * 値は版で変わりうる（実装は版ごとにこの表を読む。画素までの一致は求めない）。
 *
 * 下地は文字の外接の箱に左右 paddingX・上下 paddingY を足した矩形。箱の下端の中央が、地点の anchorGap
 * 上に来る。地点の dotCenterOffset 上に半径 dotRadius の点（文字の色・縁 dotStrokeColor・縁の幅 dotStrokeWidth）。
 * 複数行は "\n" で分け、中央ぞろえ。文字は画面に水平のまま（地図を回しても回らない）。
 */
export const TEXT_LAYER_STYLE = Object.freeze({
  fontWeight: 600,
  strokeColor: "#ffffff",
  strokeWidth: 3.5,
  strokeLineJoin: "round" as const,
  plateColor: "#ffffff",
  plateOpacity: 0.8,
  paddingX: 5,
  paddingY: 7,
  anchorGap: 10,
  dotRadius: 3,
  dotStrokeColor: "#ffffff",
  dotStrokeWidth: 1.5,
  dotCenterOffset: 4,
  textAlign: "center" as const
});

/** 日本語の書体の並び（言語が分からないときの並びでもある）。端末にある書体だけを使い、取りに行かない。 */
const TEXT_FONT_JA =
  "'Hiragino Sans','Hiragino Kaku Gothic ProN','Noto Sans CJK JP','Yu Gothic','Meiryo',sans-serif";

/** 言語ごとの書体の並び（日・簡体・繁体・韓・その他）。 */
export const TEXT_LAYER_FONT_STACKS = Object.freeze({
  ja: TEXT_FONT_JA,
  // 簡体字・繁体字・ハングルは、日本の字形にならないよう、その言語の書体を先に置く
  "zh-hans":
    "'PingFang SC','Hiragino Sans GB','Noto Sans CJK SC','Source Han Sans SC','Microsoft YaHei','SimHei',sans-serif",
  "zh-hant": "'PingFang TC','Noto Sans CJK TC','Source Han Sans TC','Microsoft JhengHei',sans-serif",
  ko: "'Apple SD Gothic Neo','Noto Sans CJK KR','Source Han Sans K','Malgun Gothic',sans-serif",
  // 欧文・その他は、システムの書体を先にし、漢字が混ざったときだけ日本語の書体へ落とす
  other:
    "system-ui,'Helvetica Neue','Segoe UI','Noto Sans',Arial,'Hiragino Sans','Noto Sans CJK JP','Yu Gothic','Meiryo',sans-serif"
});

const TEXT_LANG_PREFIX = /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}(?![A-Za-z0-9])/;
const TEXT_LANG_READ_MAX = 64;

/**
 * 言語（BCP 47）の読める先頭の部分（"zh-Hans"・"en" など）。読めなければ "und"（その他の並びになる）。
 * lang を省いた（undefined）ときだけ undefined を返す（日本語の並びになる）。
 */
export function normalizeTextLayerLang(raw: unknown): string | undefined {
  if (raw === undefined) return undefined;
  if (typeof raw !== "string") return "und";
  const m = TEXT_LANG_PREFIX.exec(raw.slice(0, TEXT_LANG_READ_MAX).trim());
  return m ? m[0] : "und";
}

/**
 * 言語（BCP 47）から書体の並びを選ぶ。lang を省いたときだけ日本語の並び。
 * 形の合わない lang は、読める先頭の部分だけで選び、読めなければ「その他」の並び。
 */
export function textLayerFontStack(lang?: string): string {
  const read = normalizeTextLayerLang(lang);
  const tag = (read ?? "").toLowerCase();
  if (tag === "" || tag === "ja" || tag.startsWith("ja-")) return TEXT_LAYER_FONT_STACKS.ja;
  if (tag === "ko" || tag.startsWith("ko-")) return TEXT_LAYER_FONT_STACKS.ko;
  if (tag === "zh" || tag.startsWith("zh-")) {
    return /^zh-(?:hant|tw|hk|mo)\b/.test(tag) ? TEXT_LAYER_FONT_STACKS["zh-hant"] : TEXT_LAYER_FONT_STACKS["zh-hans"];
  }
  return TEXT_LAYER_FONT_STACKS.other;
}

/** CSS の font の値（太さ・大きさ・言語ごとの書体の並び）。 */
export function textLayerFont(size: number, lang?: string): string {
  return `${TEXT_LAYER_STYLE.fontWeight} ${size}px ${textLayerFontStack(lang)}`;
}

/** 形を確かめて写した文字 1 件（呼び手の値とは別のもの。凍結している）。 */
export interface NormalizedTextItem {
  readonly id: string;
  /** 描く文字（"\n" 改行。上限で切った後） */
  readonly text: string;
  readonly lnglat?: readonly [number, number];
  readonly x?: number;
  readonly y?: number;
  readonly minZoom?: number;
  readonly maxZoom?: number;
  readonly clickable: boolean;
}

/** 形を確かめて写した文字のレイヤー（呼び手の値とは別のもの。凍結している）。 */
export interface NormalizedTextLayer {
  readonly id: string;
  readonly mapID?: string;
  readonly minZoom?: number;
  readonly maxZoom?: number;
  readonly color: string;
  readonly size: number;
  readonly lang?: string;
  readonly items: readonly NormalizedTextItem[];
}

/** normalizeTextLayerSpec が捨てた・切ったものの数。 */
export interface TextLayerNormalizeReport {
  /** 形の合わない文字（文字が空・座標が有限の数でない・x・y なのに mapID が無い・id の形が合わない 等） */
  malformed: number;
  /** レイヤーの中で、先の文字と id が重なって捨てた文字 */
  duplicated: number;
  /** 上限（1 レイヤー・全体）を超えて捨てた文字 */
  overLimit: number;
  /** 文字数・行数の上限で切った文字 */
  truncated: number;
}

const TEXT_COLOR_PATTERN = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const TEXT_ITEM_ID_MAX = 200;
/** 切る前に読む文字の長さ（上限の数倍。それより後ろは切るので読まない）。 */
const TEXT_READ_MAX = TEXT_LAYER_LIMITS.textLength * 4;
const TEXT_MAP_ID_MAX = 256;

/** 文字のレイヤーの id として使えるか（POI のレイヤーの id とは別の名前空間）。 */
export function isTextLayerId(value: unknown): value is string {
  return typeof value === "string" && TEXT_LAYER_ID_PATTERN.test(value);
}

/** 信頼できない値の読み取り（getter が投げても例外にしない）。 */
function textGet(source: unknown, key: string): unknown {
  try {
    return (source as Record<string, unknown>)[key];
  } catch (_e) {
    return undefined;
  }
}

const textFinite = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

/** 文字（"\r\n"・"\r" は "\n" に）を上限で切る。切ったら truncated を true にする。 */
function clipText(raw: string): { text: string; truncated: boolean } {
  let truncated = false;
  // 極端に長い文字は、行・コードポイントに分ける前に上限の数倍で切る（切った分は後で切る分より先に落ちる）
  let text = raw;
  if (text.length > TEXT_READ_MAX) {
    text = text.slice(0, TEXT_READ_MAX);
    truncated = true;
  }
  if (text.indexOf("\r") >= 0) text = text.replace(/\r\n?/g, "\n");
  if (text.indexOf("\n") >= 0) {
    const lines = text.split("\n");
    if (lines.length > TEXT_LAYER_LIMITS.textLines) {
      text = lines.slice(0, TEXT_LAYER_LIMITS.textLines).join("\n");
      truncated = true;
    }
  }
  if (text.length > TEXT_LAYER_LIMITS.textLength) {
    const chars = Array.from(text);
    if (chars.length > TEXT_LAYER_LIMITS.textLength) {
      text = chars.slice(0, TEXT_LAYER_LIMITS.textLength).join("");
      truncated = true;
    }
  }
  return { text, truncated };
}

/**
 * setTextLayer の引数を、信頼できない入力として写す（呼び手の値は変えず、凍結した値でも例外にしない）。
 * 形の合わない文字（文字が空・座標が有限の数でない・x・y なのに mapID が無い）は捨て、上限を超えた分と、
 * 文字数・行数の上限で切った分は数に入れて report に返す（警告は呼び手が 1 回にまとめる）。
 * `itemsLeft` は、ほかのレイヤーの分を引いた、このレイヤーに残せる全体の件数。
 * `raw` が（配列でない）オブジェクトでなければ null。
 */
export function normalizeTextLayerSpec(
  id: string,
  raw: unknown,
  itemsLeft: number = TEXT_LAYER_LIMITS.items
): { layer: NormalizedTextLayer; hide: boolean; report: TextLayerNormalizeReport } | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const report: TextLayerNormalizeReport = { malformed: 0, duplicated: 0, overLimit: 0, truncated: 0 };
  const usedIds = new Set<string>();
  const mapIDRaw = textGet(raw, "mapID");
  const mapID =
    typeof mapIDRaw === "string" && mapIDRaw !== "" && mapIDRaw.length <= TEXT_MAP_ID_MAX ? mapIDRaw : undefined;
  const colorRaw = textGet(raw, "color");
  const color = typeof colorRaw === "string" && TEXT_COLOR_PATTERN.test(colorRaw) ? colorRaw : TEXT_LAYER_DEFAULTS.color;
  const sizeRaw = textGet(raw, "size");
  const size = textFinite(sizeRaw)
    ? Math.min(TEXT_LAYER_DEFAULTS.sizeMax, Math.max(TEXT_LAYER_DEFAULTS.sizeMin, sizeRaw))
    : TEXT_LAYER_DEFAULTS.size;
  const langRaw = textGet(raw, "lang");
  const lang = normalizeTextLayerLang(langRaw);
  const minZoom = textGet(raw, "minZoom");
  const maxZoom = textGet(raw, "maxZoom");

  const limit = Math.max(0, Math.min(TEXT_LAYER_LIMITS.itemsPerLayer, Math.floor(itemsLeft)));
  const rawItems = textGet(raw, "items");
  const items: NormalizedTextItem[] = [];
  if (Array.isArray(rawItems)) {
    const total = rawItems.length;
    for (let index = 0; index < total; index++) {
      if (items.length >= limit) {
        report.overLimit += total - index;
        break;
      }
      const item = normalizeTextItem(rawItems[index], index, mapID !== undefined, report);
      if (!item) continue;
      if (usedIds.has(item.id)) {
        report.duplicated++;
        continue;
      }
      usedIds.add(item.id);
      items.push(item);
    }
  }
  const layer: NormalizedTextLayer = Object.freeze({
    id,
    ...(mapID !== undefined ? { mapID } : {}),
    ...(textFinite(minZoom) ? { minZoom } : {}),
    ...(textFinite(maxZoom) ? { maxZoom } : {}),
    color,
    size,
    ...(lang !== undefined ? { lang } : {}),
    items: Object.freeze(items)
  });
  return { layer, hide: textGet(raw, "hide") === true, report };
}

function normalizeTextItem(
  raw: unknown,
  index: number,
  hasMapID: boolean,
  report: TextLayerNormalizeReport
): NormalizedTextItem | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    report.malformed++;
    return null;
  }
  const textRaw = textGet(raw, "text");
  if (typeof textRaw !== "string" || textRaw.trim() === "") {
    report.malformed++;
    return null;
  }
  // x・y は両方が有限の数のときだけ。両方があれば lnglat より強い（レイヤーに mapID が要る）
  const x = textGet(raw, "x");
  const y = textGet(raw, "y");
  const hasXY = textFinite(x) && textFinite(y);
  if (hasXY && !hasMapID) {
    report.malformed++;
    return null;
  }
  const ll = textGet(raw, "lnglat");
  const lnglat =
    Array.isArray(ll) && ll.length === 2 && textFinite(ll[0]) && textFinite(ll[1])
      ? (Object.freeze([ll[0], ll[1]]) as readonly [number, number])
      : undefined;
  if (!hasXY && !lnglat) {
    report.malformed++;
    return null;
  }
  // id: 1〜200 字の文字列（有限の数は文字列にして受ける）。省いたら並びの番号。形が合わなければ捨てる
  const idRaw = textGet(raw, "id");
  let id: string;
  if (idRaw === undefined) id = String(index);
  else if (typeof idRaw === "string" && idRaw !== "" && idRaw.length <= TEXT_ITEM_ID_MAX) id = idRaw;
  else if (textFinite(idRaw) && String(idRaw).length <= TEXT_ITEM_ID_MAX) id = String(idRaw);
  else {
    report.malformed++;
    return null;
  }
  const { text, truncated } = clipText(textRaw);
  if (truncated) report.truncated++;
  const minZoom = textGet(raw, "minZoom");
  const maxZoom = textGet(raw, "maxZoom");
  return Object.freeze({
    id,
    text,
    ...(lnglat ? { lnglat } : {}),
    ...(hasXY ? { x, y } : {}),
    ...(textFinite(minZoom) ? { minZoom } : {}),
    ...(textFinite(maxZoom) ? { maxZoom } : {}),
    clickable: textGet(raw, "clickable") === true
  });
}

/** 隠した id の読み取りの結果。dropped: 上限（件数・長さ）で読まずに捨てた分が在る。 */
export interface HiddenTextLayersParsed {
  ids: string[];
  dropped: boolean;
}

/**
 * state.hideTextLayer・restore.hideTextLayer の値（「,」でつないだ id）を読む。合わない id・重複は除く。
 * 件数は max（既定 TEXT_LAYER_LIMITS.hiddenIds）まで（先のものを残す）。長い文字列は、読む前に
 * 上限の件数が入る長さで切る（件数に比例する時間で済ませるため）。
 */
export function readHiddenTextLayers(value: unknown, max: number = TEXT_LAYER_LIMITS.hiddenIds): HiddenTextLayersParsed {
  const out: string[] = [];
  if (typeof value !== "string" || value === "") return { ids: out, dropped: false };
  // 1 つの id は最長 64 字・区切り 1 字。空白の余裕を見て倍まで読む
  const readMax = max * 2 * 65;
  let dropped = false;
  let text = value;
  if (text.length > readMax) {
    // 途中で切れた最後の id は読まない
    text = text.slice(0, readMax);
    const cut = text.lastIndexOf(",");
    text = cut >= 0 ? text.slice(0, cut) : "";
    dropped = true;
  }
  const seen = new Set<string>();
  for (const part of text.split(",")) {
    const id = part.trim();
    if (!isTextLayerId(id) || seen.has(id)) continue;
    if (out.length >= max) {
      dropped = true;
      break;
    }
    seen.add(id);
    out.push(id);
  }
  return { ids: out, dropped };
}

/** readHiddenTextLayers の id の並びだけ。 */
export function parseHiddenTextLayers(value: unknown, max: number = TEXT_LAYER_LIMITS.hiddenIds): string[] {
  return readHiddenTextLayers(value, max).ids;
}

/** 隠している id の集まりを state.hideTextLayer の値（「,」でつないだ文字列。空なら ""）にする。 */
export function formatHiddenTextLayers(ids: Iterable<string>): string {
  return [...ids].join(",");
}

/** clickText の detail の形。 */
export function isTextClickDetail(v: unknown): v is TextClickDetail {
  const o = v as TextClickDetail | null;
  return !!o && typeof o === "object" && typeof o.layer === "string" && typeof o.id === "string";
}

// ---------------------------------------------------------------------------
// 層 B の公開面
// ---------------------------------------------------------------------------

/**
 * 層 B の公開面（`<maplat-ui>`）。
 * 注: 文言の訳のメソッドは translateText（HTMLElement の translate＝真偽のグローバル属性の
 * プロパティと衝突させない）。旧クラス MaplatUi のメソッド名は translate のまま（人間の決定: 互換を壊さない）。
 */
export interface MaplatUiElement extends HTMLElement {
  lang: string;
  enableShare: boolean | undefined;
  enableBorder: boolean | undefined;
  enableHideMarker: boolean | undefined;
  enableMarkerList: boolean | undefined;
  enableSearch: boolean | undefined;
  enablePoiHtmlNoScroll: boolean | undefined;
  presentationMode: boolean | undefined;
  stateUrl: boolean | undefined;
  pwaManifest: string | boolean | undefined;
  pwaWorker: string | undefined;
  pwaScope: string | undefined;
  appEnvelope: boolean | undefined;
  tapDuration: number | undefined;
  tapUiVanish: boolean | undefined;
  setDocumentTitle: boolean | undefined;
  restore: Restore | undefined;
  appOption: Record<string, any> | undefined;

  readonly ready: Promise<void>;
  readonly implementation: "ui" | "ui-pro";
  readonly version: string;
  readonly app: MaplatAppElement | null;
  readonly currentLang: string;

  translateText(fragment?: Localized): string | undefined;
  t(key: string, option?: object): string;
  setShowBorder(flag: boolean): void;
  setHideMarker(flag: boolean): void;
  openMarker(id: string): void;
  mapsAt(point: LngLat, threshold?: number): Promise<string[]>;
  getShareUrl(type: "app" | "view"): string;
  showToast(message: string, target?: HTMLElement): void;
}

// ---------------------------------------------------------------------------
// プラグイン manifest・context
// ---------------------------------------------------------------------------

export type PluginKind = "core" | "ui" | "editor";
export type PluginSlotName = "panel" | "overlay";
export type PluginCommandPlace = "menu" | "toolbar";

export interface PluginCommand {
  id: string;
  title: Localized;
  icon?: string;
  places?: PluginCommandPlace[];
  action: "panel" | "call";
  toggle?: boolean;
}

export interface EditorActionDeclaration {
  /** ^[a-z][a-z0-9-]*$（contributes.commands の id と同じ） */
  id: string;
  /** ボタン・メニューの行に出す名前 */
  title: Localized;
  /** 置き場の名前。一覧は Editor の側。未知の名前は読み飛ばす */
  places: string[];
  /** 既定 true */
  requireClean?: boolean;
  confirm?: { message: Localized; destructive?: boolean };
  /** 明示できるのは "none" だけ。省くと置き場から決まる */
  refreshAfter?: "none";
}

export interface EditorSourceDeclaration {
  id: string;
  /** 選び元の名前 */
  title: Localized;
  /** 置き場の名前（1 つ）。返り値の形が置き場で決まるため */
  place: string;
}

export interface EditorPanelDeclaration {
  /** ^[a-z][a-z0-9-]*$（actions の id と同じ）。重複は同一プラグインの panels 内だけで拒む */
  id: string;
  /** 枠・候補に出す名前 */
  title: Localized;
  /** 置き場の名前（1 つ）。一覧は Editor の側。未知の名前はその項目だけ読み飛ばす */
  place: string;
  /** 小文字英字始まりの英数字を単一ハイフンで区切った独自要素名（ハイフン必須）。予約名は Editor が拒む */
  element: string;
  /** 省略時 none。ほかに書けるのは point-count だけ */
  context?: "none" | "point-count";
}

export interface EditorContributions {
  actions?: EditorActionDeclaration[];
  sources?: EditorSourceDeclaration[];
  /** 書き出しの前に呼んでほしい対象 */
  exportHooks?: { targets: Array<"map" | "app"> };
  /** 予約。v1 は中身を読まない */
  storage?: unknown;
  /** v2 の印。印が無い時は panels を読まない。印があって正の整数でない時は invalid-manifest */
  panelVersion?: number;
  /** 予約（v2 の本文）。印が無ければ従来どおり中身を読まない */
  panels?: unknown;
}

/** 検証の後の contributes.editor。絞り込み後だけ panelVersion は 1、panels は空でない配列 */
export interface EditorPanelContributions extends EditorContributions {
  panelVersion: 1;
  panels: [EditorPanelDeclaration, ...EditorPanelDeclaration[]];
}

export interface PluginManifest {
  manifestVersion: 1;
  id: string;
  version: string;
  name: Localized;
  kind: PluginKind;
  license: string;
  entry?: string;
  requires?: { host?: Record<string, string>; supports?: string[] };
  permissions?: string[];
  capabilities?: unknown;
  contributes?: {
    element?: string;
    slots?: PluginSlotName[];
    commands?: PluginCommand[];
    iconSets?: Array<{
      setId: string;
      title?: Localized;
      icons: Array<{ id: string; ext: "png" | "svg" }>;
    }>;
    baseMaps?: Array<Record<string, unknown>>;
    importers?: Array<Record<string, unknown>>;
    editor?: EditorContributions;
  };
  entitlement?: { productId: string; requiredEntitlement: string };
  integrity?: { entry?: string; files?: Record<string, string> };
  [unknownField: string]: unknown;
}

/** Core Plugin に渡すもの（地図の要素だけ） */
export interface CorePluginContext {
  app: MaplatAppElement;
  element: HTMLElement;
  manifest: PluginManifest;
}

/** UI Plugin に渡すもの（Core の分に、層 B の口を足す） */
export interface UiPluginContext extends CorePluginContext {
  host: MaplatUiElement;
  i18n: Pick<MaplatUiElement, "t" | "translateText" | "currentLang">;
  commands: { setState(id: string, state: { disabled?: boolean; pressed?: boolean }): void };
  panel: { open(): void; close(): void; readonly isOpen: boolean };
}

/** 旧名。UI Plugin の context と同じ */
export type PluginContext = UiPluginContext;

export interface MaplatPluginElement extends HTMLElement {
  activate?(context: CorePluginContext | UiPluginContext): void | Promise<void>;
  dispose?(): void;
  runCommand?(id: string): void;
}

// ---------------------------------------------------------------------------
// 型ガード（適合テストの detail の検査に使う）
// ---------------------------------------------------------------------------

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const isLocalized = (v: unknown) =>
  typeof v === "string" || (!!v && typeof v === "object" && Object.values(v as object).every(x => typeof x === "string"));

export function isLngLat(v: unknown): v is LngLat {
  const o = v as LngLat;
  return !!o && typeof o === "object" && isNum(o.longitude) && isNum(o.latitude);
}

export function isViewpoint(v: unknown): v is Viewpoint {
  const o = v as Record<string, unknown>;
  if (!o || typeof o !== "object") return false;
  return ["x", "y", "longitude", "latitude", "mercator_x", "mercator_y", "zoom", "mercZoom", "direction", "rotation"].every(
    k => isNum(o[k])
  );
}

export function isMapMeta(v: unknown): v is MapMeta {
  const o = v as MapMeta;
  return !!o && typeof o === "object" && typeof o.mapID === "string" && (o.label === undefined || isLocalized(o.label));
}

/** IIIF の書誌の写し（iiif.copiedMetadata）の要素の形。 */
export function isIiifMetadataEntry(
  v: unknown
): v is { from: "manifest" | "canvas"; label: Localized; value: Localized } {
  const o = v as Record<string, unknown>;
  if (!o || typeof o !== "object" || Array.isArray(o)) return false;
  // isLocalized は文字列の配列も通すので、ここでは配列を弾く（訳の関数に配列を渡さないため）
  if (Array.isArray(o.label) || Array.isArray(o.value)) return false;
  return (o.from === "manifest" || o.from === "canvas") && isLocalized(o.label) && isLocalized(o.value);
}

export function isMapListItem(v: unknown): v is MapListItem {
  const o = v as MapListItem;
  return (
    !!o &&
    typeof o === "object" &&
    typeof o.mapID === "string" &&
    isLocalized(o.label) &&
    (o.thumbnail === null || typeof o.thumbnail === "string") &&
    ["isBasemap", "isOldMap", "isOverlay", "hasEnvelope", "cacheEnable"].every(
      k => typeof (o as unknown as Record<string, unknown>)[k] === "boolean"
    )
  );
}

const isOptionalLocalized = (v: unknown) => v === undefined || isLocalized(v);
const isPoiMedia = (v: unknown) =>
  typeof v === "string" || (!!v && typeof v === "object" && typeof (v as { src?: unknown }).src === "string");
const isOptionalPoiMedia = (v: unknown) =>
  v === undefined || (Array.isArray(v) ? v.every(isPoiMedia) : isPoiMedia(v));

/** clickMarker の detail・getMarker の戻り値の形（MaplatPoi）。中身の安全さは見ない（描く側が確かめる）。 */
export function isMaplatPoi(v: unknown): v is MaplatPoi {
  const o = v as Record<string, unknown>;
  if (!o || typeof o !== "object" || Array.isArray(o)) return false;
  if (typeof o.namespaceID !== "string" || !(typeof o.id === "string" || typeof o.id === "number")) return false;
  if (o.lnglat !== undefined && !(Array.isArray(o.lnglat) && o.lnglat.length === 2)) return false;
  if (!["name", "desc", "address", "html", "url"].every(k => isOptionalLocalized(o[k]))) return false;
  if (!isOptionalPoiMedia(o.image) || !isOptionalPoiMedia(o.media)) return false;
  if (!["icon", "selectedIcon", "poiStyle"].every(k => o[k] === undefined || typeof o[k] === "string")) return false;
  if (o.iconAnimation !== undefined && !isIconAnimationValue(o.iconAnimation)) return false;
  const go = o.directgo as { href?: unknown } | undefined;
  return go === undefined || typeof go === "string" || (!!go && typeof go === "object" && typeof go.href === "string");
}

/** listPoiLayers の要素の形（PoiLayer）。POI は isMaplatPoi で見る。 */
export function isPoiLayer(v: unknown): v is PoiLayer {
  const o = v as Record<string, unknown>;
  if (!o || typeof o !== "object" || Array.isArray(o)) return false;
  if (typeof o.id !== "string" || typeof o.namespaceID !== "string" || o.namespaceID === "") return false;
  if (o.name !== undefined && !isLocalized(o.name)) return false;
  if (!["icon", "selectedIcon"].every(k => o[k] === undefined || typeof o[k] === "string")) return false;
  if (o.hide !== undefined && typeof o.hide !== "boolean") return false;
  if (o.iconAnimation !== undefined && !isIconAnimationValue(o.iconAnimation)) return false;
  return Array.isArray(o.pois) && o.pois.every(isMaplatPoi);
}

export function isSourceLoadedDetail(v: unknown): v is SourceLoadedItem[] {
  return (
    Array.isArray(v) &&
    v.every(
      item =>
        !!item &&
        typeof item === "object" &&
        (item.mapID === null || typeof item.mapID === "string") &&
        typeof item.usable === "boolean"
    )
  );
}

export function isLifecycleDetail(v: unknown): v is LifecycleDetail {
  const o = v as Record<string, unknown>;
  if (!o || typeof o !== "object") return false;
  const keys = Object.keys(o).sort();
  return (
    (LIFECYCLE_PHASES as readonly string[]).includes(o.phaseId as string) &&
    keys.length === 2 &&
    keys[0] === "appData" &&
    keys[1] === "phaseId"
  );
}

// ---------------------------------------------------------------------------
// アニメーションする POI のピン（機能 icon-animation）
// ---------------------------------------------------------------------------

/** 効果の名前。画像を用意しなくてよい 3 つ。 */
export type IconAnimationType = "pulse" | "ripple" | "bounce";

/** iconAnimation を詳しく書く形。 */
export interface IconAnimationSpec {
  type: IconAnimationType;
  /** いつ動かすか。"always"（既定）・"selected"（選んでいる間だけ） */
  when?: "always" | "selected";
  /** 広がる輪の色（#rgb・#rrggbb。ripple だけが読む。既定は ICON_ANIMATION.ripple.defaultColor） */
  color?: string;
}

/**
 * コマ送りの画像（スプライト）。ピンの画像（`icon`・`selectedIcon`）を、同じ大きさのコマを左上から右へ・上から下へ
 * 並べた 1 枚として読み、コマを順に出す。画像の大きさは、幅 `columns × width`・高さ `行の数 × height` ちょうど
 * （合わない画像は、コマに切らずに 1 枚の画像として出す）。
 */
export interface IconSpriteSpec {
  type: "sprite";
  /** 1 コマの幅（画像の px。そのまま画面の px になる） */
  width: number;
  /** 1 コマの高さ（画像の px） */
  height: number;
  /** コマの数 */
  frames: number;
  /** 横に並べたコマの数（既定は frames。1 列に並べた画像） */
  columns?: number;
  /** 1 秒に送るコマの数（0〜20。既定は ICON_ANIMATION.sprite.defaultFps。0 は 1 コマ目で止める） */
  fps?: number;
  /** いつ動かすか。"always"（既定）・"selected"（選んでいる間だけ。ほかの間は 1 コマ目） */
  when?: "always" | "selected";
}

/** 既定を埋めた値（normalizeIconAnimation の戻り値）。 */
export type NormalizedIconAnimation = Required<IconAnimationSpec> | Required<IconSpriteSpec>;

/**
 * POI・POI のレイヤーに書く値。文字列は `{ type }` の略（sprite は略せない）。`false` は「動かさない」（レイヤーの指定を打ち消す）。
 * 値の決まり方は近い順に 1 つ: POI 自身 → iconTemplate の出力 → POI のレイヤー（resolveIconAnimation）。
 * 知らない type（後の版の効果）の文字列も、値としては通す（実装が読めなければ動かさない）。
 */
export type IconAnimationValue = IconAnimationType | IconAnimationSpec | IconSpriteSpec | false;

/**
 * 動きの取り決め。実装（OpenLayers 版の Core・有償版）が同じ動きに揃えるための定数で、値は版で変わりうる
 * （実装は版ごとにこの表を読む。画素までの一致は求めない）。時刻は stepMs ごとに丸めた「段」で扱う。
 *
 * stepMs: 1 段の長さ ms（1 秒 20 段）。pulse: 大きさが脈打つ（錨を軸に maxScale 倍）。
 * bounce: 上へ跳ねて休む（周期の前半だけ動く）。ripple: 足元から輪が広がる（半径・太さは画面の px。
 * casingColor・casingWidth: 色の線の下に同じ不透明度で描く縁取り。still: 動きを減らす設定のとき残す止まった輪）。
 * sprite: コマ送り（defaultFps: fps を省いたとき。maxFps: 上限で、1 段に 1 コマ。maxFrames・maxSize: コマの数・1 コマの辺の上限）。
 */
export const ICON_ANIMATION = Object.freeze({
  stepMs: 50,
  pulse: Object.freeze({ periodSteps: 24, maxScale: 1.15 }),
  bounce: Object.freeze({ periodSteps: 24, height: 12 }),
  ripple: Object.freeze({
    periodSteps: 32,
    minRadius: 4,
    maxRadius: 24,
    maxOpacity: 0.8,
    strokeWidth: 2,
    casingColor: "#ffffff",
    casingWidth: 4,
    defaultColor: "#003dc5",
    still: Object.freeze({ radius: 14, opacity: 0.6 })
  }),
  sprite: Object.freeze({ defaultFps: 10, maxFps: 20, maxFrames: 1000, maxSize: 1024 })
});

const ICON_ANIMATION_TYPES: readonly string[] = ["pulse", "ripple", "bounce"];
const ICON_ANIMATION_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const warnedIconAnimationTypes = new Set<string>();

/**
 * iconAnimation として「在る」値か。false・空でない文字列・空でない文字列の type を持つ物を通す（知らない type も値）。
 * 数・配列・null・空の文字列・type の無い物は「無い」として、決まり方は次の段を見る。
 */
export function isIconAnimationValue(v: unknown): v is IconAnimationValue {
  if (v === false) return true;
  if (typeof v === "string") return v !== "";
  if (!v || typeof v !== "object" || Array.isArray(v)) return false;
  try {
    const type = (v as { type?: unknown }).type;
    return typeof type === "string" && type !== "";
  } catch {
    return false;
  }
}

/** 知らない type・読めない sprite の警告（同じ文は 1 回だけ。20 種類まで）。 */
function warnIconAnimationOnce(message: string): void {
  if (warnedIconAnimationTypes.size >= 20 || warnedIconAnimationTypes.has(message)) return;
  warnedIconAnimationTypes.add(message);
  console.warn(`[Maplat] ${message}`);
}

const intIn = (v: unknown, max: number): v is number => Number.isInteger(v) && (v as number) >= 1 && (v as number) <= max;

/** sprite の値を読む。コマの大きさ・数が読めなければ undefined。 */
function normalizeIconSprite(spec: Record<string, unknown>, when: "always" | "selected"): Required<IconSpriteSpec> | undefined {
  const limit = ICON_ANIMATION.sprite;
  const { width, height, frames, fps } = spec;
  const columns = spec.columns === undefined ? frames : spec.columns;
  if (
    !intIn(width, limit.maxSize) ||
    !intIn(height, limit.maxSize) ||
    !intIn(frames, limit.maxFrames) ||
    !intIn(columns, limit.maxFrames)
  ) {
    warnIconAnimationOnce('iconAnimation "sprite" needs whole numbers for width, height and frames (and columns, if given)');
    return undefined;
  }
  const rate = typeof fps === "number" && Number.isFinite(fps) && fps >= 0 ? Math.min(fps, limit.maxFps) : limit.defaultFps;
  return { type: "sprite", width, height, frames, columns, fps: rate, when };
}

/** 画像の大きさが、sprite のコマの並べ方とちょうど合うか。合わない画像は、コマに切らずに 1 枚の画像として描く。 */
export function iconSpriteFits(sprite: Required<IconSpriteSpec>, imageWidth: number, imageHeight: number): boolean {
  return (
    imageWidth === sprite.columns * sprite.width && imageHeight === Math.ceil(sprite.frames / sprite.columns) * sprite.height
  );
}

/** frame 番目（0 から）のコマの、画像の中の四角。 */
export function iconSpriteRect(
  sprite: Required<IconSpriteSpec>,
  frame: number
): { x: number; y: number; width: number; height: number } {
  const i = Number.isFinite(frame) ? ((Math.floor(frame) % sprite.frames) + sprite.frames) % sprite.frames : 0;
  return {
    x: (i % sprite.columns) * sprite.width,
    y: Math.floor(i / sprite.columns) * sprite.height,
    width: sprite.width,
    height: sprite.height
  };
}

/**
 * 値を読んで既定を埋める。動かさない（false・形が合わない・知らない type・知らない when）なら undefined。例外は投げない。
 * 知らない type・コマの大きさや数の読めない sprite は、1 種類につき 1 回だけ警告する。
 */
export function normalizeIconAnimation(value: unknown): NormalizedIconAnimation | undefined {
  try {
    if (!isIconAnimationValue(value) || value === false) return undefined;
    const spec = typeof value === "string" ? { type: value } : (value as { type: string; when?: unknown; color?: unknown });
    const type = spec.type;
    if (type !== "sprite" && !ICON_ANIMATION_TYPES.includes(type)) {
      const name = type.slice(0, 40);
      if (name !== "") warnIconAnimationOnce(`unknown iconAnimation type: ${JSON.stringify(name)}`);
      return undefined;
    }
    // 知らない when は動かさない（書き間違いで、選んだときだけのつもりが常に動くことを避ける）
    const whenRaw = (spec as { when?: unknown }).when;
    if (whenRaw !== undefined && whenRaw !== "always" && whenRaw !== "selected") return undefined;
    const when = whenRaw === "selected" ? "selected" : "always";
    if (type === "sprite") return normalizeIconSprite(spec as Record<string, unknown>, when);
    const colorRaw = (spec as { color?: unknown }).color;
    const color =
      typeof colorRaw === "string" && ICON_ANIMATION_COLOR.test(colorRaw) ? colorRaw : ICON_ANIMATION.ripple.defaultColor;
    return { type: type as IconAnimationType, when, color };
  } catch {
    return undefined;
  }
}

/**
 * iconAnimation の決まり方（近い順に 1 つ）。POI 自身（false も値）→ iconTemplate の出力 → POI のレイヤー。
 * 「無い」値（undefined・null・数・空の文字列・type の無い物）は次の段へ進む。知らない type は値（その POI は動かさない）。見つからなければ undefined。
 * false が下の段の sprite を打ち消すときは、コマの並べ方を残して `fps: 0`（1 コマ目で止める）にする
 * （false のままだと、コマを並べた画像の全体がピンとして出てしまう）。
 * 実装（Core の createIconSet・模擬・有償版）は、必ずこの関数で決める。
 */
export function resolveIconAnimation(own: unknown, fromTemplate: unknown, fromLayer: unknown): IconAnimationValue | undefined {
  const values = [own, fromTemplate, fromLayer].filter(isIconAnimationValue);
  if (values[0] !== false) return values[0];
  const below = values.find(v => v !== false);
  const sprite = typeof below === "object" && below.type === "sprite" ? normalizeIconAnimation(below) : undefined;
  return sprite?.type === "sprite" ? { ...sprite, fps: 0 } : false;
}

/** 時刻（ms）から段の番号を返す（1 秒 20 段）。 */
export function iconAnimationStep(nowMs: number): number {
  return Number.isFinite(nowMs) ? Math.floor(nowMs / ICON_ANIMATION.stepMs) : 0;
}

/** iconAnimationPose の戻り値。 */
export interface IconAnimationPose {
  /** ピンの大きさの倍率（錨＝下端の中央を軸に） */
  scale: number;
  /** ピンを上へずらす量（CSS の px） */
  lift: number;
  /** 広がる輪（無ければ undefined）。中心は地点 */
  ring?: { radius: number; opacity: number };
  /** 出すコマ（0 から。sprite だけ）。画像の中の四角は iconSpriteRect */
  frame?: number;
}

/** ある段での姿。動きを減らす設定のときは still に true を渡す（pulse・bounce は止まったピン、ripple は止まった輪、sprite は 1 コマ目）。 */
export function iconAnimationPose(animation: NormalizedIconAnimation, step: number, still = false): IconAnimationPose {
  const s = Number.isFinite(step) ? step : 0;
  if (animation.type === "sprite") {
    const count = Math.floor((s * ICON_ANIMATION.stepMs * animation.fps) / 1000);
    return { scale: 1, lift: 0, frame: still ? 0 : ((count % animation.frames) + animation.frames) % animation.frames };
  }
  const spec = ICON_ANIMATION[animation.type];
  const p = (((s % spec.periodSteps) + spec.periodSteps) % spec.periodSteps) / spec.periodSteps;
  switch (animation.type) {
    case "pulse":
      return {
        scale: still ? 1 : 1 + (ICON_ANIMATION.pulse.maxScale - 1) * ((1 - Math.cos(2 * Math.PI * p)) / 2),
        lift: 0
      };
    case "bounce":
      return { scale: 1, lift: still || p >= 0.5 ? 0 : ICON_ANIMATION.bounce.height * Math.sin(2 * Math.PI * p) };
    default: {
      const r = ICON_ANIMATION.ripple;
      return {
        scale: 1,
        lift: 0,
        ring: still
          ? { radius: r.still.radius, opacity: r.still.opacity }
          : { radius: r.minRadius + (r.maxRadius - r.minRadius) * p, opacity: r.maxOpacity * (1 - p) }
      };
    }
  }
}
