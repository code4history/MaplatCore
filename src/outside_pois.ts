// 範囲外の POI の扱い（判定・描く層・押せる条件・選んでいる間の引き戻し）。
//
// 前面の地図の範囲に無い POI は、背面の地図（古地図の下の基本地図）にメルカトルの
// 座標で立てる。MaplatApp.prototype にメソッドを足さない（旧 API の一覧を変えない）
// ため、処理はこのモジュールの関数と、インスタンスのフィールドに置く。
import { Feature } from "ol";
import { Point } from "ol/geom";
import { transform } from "ol/proj";
import { markerStyleFrom } from "./map_ex";
import { animatedPointOf, type AnimatedPoint, type IconAnimationDisplay, type MarkerAnimation } from "./icon_animation";
import { measureViewportOffset } from "./viewport_offset";

/** 地図の marker 層の名前（MaplatMap のコンストラクタが作る層）。 */
const MARKER_LAYER = "marker";

/**
 * 背面のピンを紙の上でも押せるようにする透過度の下限（0〜100）。
 * `null`（既定）は「紙が覆っている所では押せない」。数を入れると、背面の地図の透過度が
 * その数以上なら紙の上でも押せる。実行中に切り替える口は setBackPinHitMinTransparency。
 */
export let BACK_PIN_HIT_MIN_TRANSPARENCY: number | null = null;

/** 上の下限を切り替える（既定は null）。 */
export function setBackPinHitMinTransparency(value: number | null): void {
  BACK_PIN_HIT_MIN_TRANSPARENCY = value;
}

/** 範囲外を選んでいる間の状態。`pending` は判定の結果待ち。 */
export interface OutsideSelection {
  id: string;
  merc?: number[];
  pending?: boolean;
}

/**
 * このモジュールが読む `app` の面（MaplatApp のインスタンス、または同じ形の stub）。
 * ここに載っているもの以外は読まない。
 */
export interface OutsidePoisApp {
  from?: any;
  backMap?: any;
  mapObject?: any;
  logger?: any;
  overlay?: boolean;
  __selectedMarker?: any;
  /** 動くピン（機能 icon-animation）の描画と時計。動くピンの無いアプリでも持つが、何もしない */
  __iconAnimation?: IconAnimationDisplay;
  __outsideSelection?: OutsideSelection;
  __hideOutsidePois?: boolean;
  getTransparency?(): any;
  getMarker?(id: any): any;
  setViewpoint?(viewpoint: any): void;
}

/** 判定の結果。 */
export type MarkerClass =
  | { kind: "inside"; xy: number[] }
  | { kind: "outside"; merc: number[] }
  | { kind: "skip" };

/** 層へ置く 1 件。`data` は地物の `datum`（クリックで返る値）。 */
export interface MarkerItem {
  data: any;
  icon?: any;
  /** ピンの動き（機能 icon-animation。無ければ止まったピン。paused はいま動かさないコマ送りの画像） */
  animation?: MarkerAnimation;
  /** 前面の座標（範囲内の POI） */
  xy?: number[];
  /** メルカトル（範囲外の POI） */
  merc?: number[];
}

/** 前面と背面へ置く 1 回分。 */
export interface MarkerLayers {
  front: MarkerItem[];
  back: MarkerItem[];
}

/** POI の経緯度。0（赤道・本初子午線）も座標として扱う */
export const lnglatOf = (data: any): number[] =>
  data.lnglat || [data.lng ?? data.longitude, data.lat ?? data.latitude];

/** 画像の座標の値。0 も座標として扱う。設定ファイルで文字列で書かれた数も、今までどおり受ける */
const pixelOf = (value: any): number | undefined => {
  if (typeof value === "string" && value.trim() === "") return undefined;
  if (typeof value !== "number" && typeof value !== "string") return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
};

/**
 * POI が今の地図（前面）の範囲にあるかを判定する。
 * 座標の与え方が `coordinates`（メルカトル）・経緯度なら、範囲外をメルカトルで返す。
 * `x`・`y`（画素）は地図の座標が分かってもメルカトルが分からないので、範囲外なら描かない。
 */
export async function classifyMarker(
  app: OutsidePoisApp,
  data: any
): Promise<MarkerClass> {
  const src = app.from;
  if (!src) return { kind: "skip" };
  const inside = (xy: any): boolean =>
    !!xy && !!src.insideCheckSysCoord(xy);
  if (data.coordinates) {
    const xy = await src.merc2SysCoordAsync_ignoreBackground(data.coordinates);
    if (inside(xy)) return { kind: "inside", xy: xy as number[] };
    return { kind: "outside", merc: data.coordinates };
  }
  const x = pixelOf(data.x);
  const y = pixelOf(data.y);
  if (x !== undefined && y !== undefined) {
    const xy = src.xy2SysCoord([x, y]);
    if (inside(xy)) return { kind: "inside", xy };
    return { kind: "skip" };
  }
  const merc = transform(lnglatOf(data), "EPSG:4326", "EPSG:3857");
  const xy = await src.merc2SysCoordAsync_ignoreBackground(merc);
  if (inside(xy)) return { kind: "inside", xy: xy as number[] };
  return { kind: "outside", merc };
}

/**
 * メルカトルの点が画面のどの地図のどの座標に描かれるか（lngLatToClientPoint が使う）。
 * ピンを置く規則と同じ判定で、範囲内は前面の座標、範囲外は前面がメルカトルの地図なら
 * 前面のメルカトル、前面が古地図で背面があれば背面のメルカトル。範囲外のピンを隠す
 * 指定によらず背面を返す（地点そのものは背面の地図に見えている）。
 * 背面の無い古地図の紙の外は undefined（呼び出し元が従来の前面の外挿で補う）。前面の変換で
 * 写せない点は、ピンと同じく範囲外として扱うので背面（前面がメルカトルの地図なら前面）を返す。
 */
export async function locateMerc(
  app: OutsidePoisApp,
  merc: number[]
): Promise<{ map: any; coord: number[] } | undefined> {
  const classified = await classifyMarker(app, { coordinates: merc });
  if (classified.kind === "inside") return { map: app.mapObject, coord: classified.xy };
  if (classified.kind !== "outside") return undefined;
  if (isMercatorFront(app.from)) return { map: app.mapObject, coord: merc };
  if (app.backMap) return { map: app.backMap, coord: merc };
  return undefined;
}

/**
 * 前面の地図の画素に背面の地図が見えていれば、背面のその点のメルカトルを返す
 * （clientPointToLngLat と clickMap・clickMapMerc が使う。locateMerc の逆向き）。前面が古地図で、
 * その画素の前面の座標が紙の外（insideCheckSysCoord が偽）で、背面があるときだけ `{ merc }`。
 * 背面の画素が座標にならなければ `{ merc: undefined }`（前面の外挿で補わない）。それ以外（紙の内・
 * 前面がメルカトルの地図・背面の無い古地図）は undefined で、呼び出し元が前面の変換で求める。
 * `offset` は前面と背面の viewport のずれを返す関数（ポインタの移動は取っておいた値を渡す）。
 */
export function backMercAtPixel(
  app: OutsidePoisApp,
  pixel: readonly [number, number],
  offset?: () => readonly [number, number]
): { merc: number[] | undefined } | undefined {
  const src = app.from;
  const front = app.mapObject;
  const back = app.backMap;
  if (!src || !front || !back || isMercatorFront(src)) return undefined;
  const xy = front.getCoordinateFromPixel(pixel);
  if (!xy || src.insideCheckSysCoord(xy)) return undefined;
  // 前面と背面の viewport は同じ位置に重なっているはずだが、client 座標を介して写す。
  // ずれは紙の外と分かってから求める。offset を渡されなければ、いま測る
  const [dx, dy] = offset ? offset() : measureViewportOffset(front, back);
  const merc = back.getCoordinateFromPixel([pixel[0] + dx, pixel[1] + dy]);
  return { merc: merc ? [merc[0], merc[1]] : undefined };
}

/** 前面の地図がメルカトルをそのまま座標に使う地図（TMS・envelope を持つ基本地図）か。 */
export function isMercatorFront(src: any): boolean {
  return typeof src?.isWmts === "function" ? src.isWmts() === true : false;
}

/**
 * 範囲外の POI をどの層へ置くか。`none` なら描かない。
 * 前面が古地図で背面があれば背面、前面がメルカトルの地図なら前面、
 * 背面を持たない古地図（overlay 偽）と非表示の指定では描かない。
 */
export function outsideMarkerLayer(app: OutsidePoisApp): "front" | "back" | "none" {
  if (app.__hideOutsidePois) return "none";
  if (!app.from) return "none";
  if (isMercatorFront(app.from)) return "front";
  return app.backMap ? "back" : "none";
}

/**
 * 判定の結果を層ごとの配列に振り分ける（選択中は渡された並びの最後にある）。
 * 範囲内は前面の座標で前面へ、範囲外は置く層の規則（outsideMarkerLayer）に従う。
 */
export function placeMarkerLayers(
  app: OutsidePoisApp,
  items: MarkerItem[],
  classes: MarkerClass[]
): MarkerLayers {
  const layer = outsideMarkerLayer(app);
  const front: MarkerItem[] = [];
  const back: MarkerItem[] = [];
  items.forEach((item, index) => {
    const classified = classes[index];
    if (classified.kind === "inside") {
      front.push({ ...item, xy: classified.xy });
    } else if (classified.kind === "outside" && layer === "back") {
      back.push({ ...item, merc: classified.merc });
    } else if (classified.kind === "outside" && layer === "front") {
      // 前面がメルカトルの地図（TMS・基本地図）は前面の座標がメルカトル
      front.push({ ...item, xy: classified.merc });
    }
  });
  return { front, back };
}

/** 地図の marker 層の source（無ければ undefined）。 */
export function markerSourceOf(map: any): any {
  return map?.getSource ? map.getSource(MARKER_LAYER) : undefined;
}

const featureOf = (item: MarkerItem, app: OutsidePoisApp): Feature => {
  const xy = (item.xy || item.merc) as number[];
  const feature = new Feature({
    geometry: new Point(xy),
    datum: item.data
  });
  const style = markerStyleFrom(item.icon, item.animation, app.__iconAnimation?.state);
  if (style) feature.setStyle(style);
  return feature;
};

/**
 * 前面と（あれば）背面の marker 層を 1 回で入れ替える。
 * 消すのは呼ばれた時点の 1 区間だけで、この関数の中では await しない（ちらつかない）。
 * 前面の地図の種類によらず、背面があれば必ず背面の marker 層も消す（前の地図の
 * 範囲外のピンを残さないため）。
 */
export function replaceMarkers(app: OutsidePoisApp, layers: MarkerLayers): void {
  const front = markerSourceOf(app.mapObject);
  if (!front) return;
  const back = app.backMap ? markerSourceOf(app.backMap) : undefined;
  front.clear();
  if (back) back.clear();
  if (layers.front.length > 0) {
    front.addFeatures(layers.front.map(item => featureOf(item, app)));
  }
  if (back && layers.back.length > 0) {
    back.addFeatures(layers.back.map(item => featureOf(item, app)));
  }
  // 動くピンの座標を時計へ知らせる（動くピンが無ければ何もしない）
  app.__iconAnimation?.markersReplaced({
    front: animatedPoints(layers.front),
    back: animatedPoints(layers.back)
  });
}

const animatedPoints = (items: MarkerItem[]): AnimatedPoint[] =>
  items.flatMap(item => animatedPointOf((item.xy || item.merc) as number[], item.icon, item.animation) ?? []);

/**
 * 1 件を前面か背面へ足す（公開の setMarker の経路。層は消さない）。
 * 置く層は classifyMarker の結果と outsideMarkerLayer で決める。
 */
export function addMarkerItem(
  app: OutsidePoisApp,
  data: any,
  icon: any,
  classified: MarkerClass,
  animation?: MarkerAnimation
): void {
  if (classified.kind === "skip") return;
  const toBack =
    classified.kind === "outside" && outsideMarkerLayer(app) === "back";
  const map = toBack ? app.backMap : app.mapObject;
  if (!map?.setMarker) return;
  const xy = classified.kind === "inside" ? classified.xy : classified.merc;
  // 動くピンだけ、段ごとの Style の関数を渡す（止まったピンは今までどおり icon をそのまま渡す）
  map.setMarker(xy, { datum: data }, animation ? markerStyleFrom(icon, animation, app.__iconAnimation?.state) : icon);
  const point = animatedPointOf(xy as number[], icon, animation);
  if (point) app.__iconAnimation?.markerAdded(toBack ? "back" : "front", point);
}

/** 背面の地図の透過度（0〜100）。分からなければ 0。 */
function transparencyOf(app: OutsidePoisApp): number {
  try {
    const value = Number(app.getTransparency ? app.getTransparency() : 0);
    return Number.isFinite(value) ? value : 0;
  } catch {
    return 0;
  }
}

/**
 * その画面の点で背面のピンが押せるか。
 * 古地図の紙が覆っている所では押せない（`BACK_PIN_HIT_MIN_TRANSPARENCY` が null のとき）。
 */
export function backPinHittable(
  app: OutsidePoisApp,
  coordinate: number[]
): boolean {
  const src = app.from;
  if (!src?.insideCheckSysCoord) return false;
  if (!src.insideCheckSysCoord(coordinate)) return true;
  const min = BACK_PIN_HIT_MIN_TRANSPARENCY;
  if (min === null || min === undefined) return false;
  return transparencyOf(app) >= min;
}

/**
 * クリック・カーソルの点で背面の marker 層のピンに当たる POI の datum を返す。
 * 前面で当たらなかったときにだけ使う。紙が覆っている所では何も返さない。
 */
export function backMarkerDataAt(
  app: OutsidePoisApp,
  evt: { pixel: number[]; coordinate: number[] }
): any[] {
  const backMap = app.backMap;
  if (!backMap?.forEachFeatureAtPixel) return [];
  if (!backPinHittable(app, evt.coordinate)) return [];
  const markerLayer = backMap.getLayer ? backMap.getLayer(MARKER_LAYER) : undefined;
  const data: any[] = [];
  backMap.forEachFeatureAtPixel(
    evt.pixel,
    (feature: any) => {
      const datum = feature?.get ? feature.get("datum") : undefined;
      if (datum) data.push(datum);
    },
    markerLayer ? { layerFilter: (layer: any) => layer === markerLayer } : undefined
  );
  return data;
}

/** 引き戻しに使う view の面（OL の View、または同じ形の stub）。 */
export interface PullBackView {
  getCenter(): number[] | undefined;
  setCenter(center: number[]): void;
}

/**
 * 中心が地図の縁の外へ出たら、範囲内の点へ戻す。
 * 範囲外の POI を選んでいる間（`__outsideSelection` がある間）と、視点の確定を
 * 保留している間は何もしない。
 */
export function pullBackInside(app: OutsidePoisApp, view: PullBackView): void {
  if (!app.from || !view) return;
  if (app.__outsideSelection) return;
  // 視点の確定の保留中は、中心が切替前の地図の座標系の値のままなので触らない。
  if ((app as any).__pendingView) return;
  const src = app.from;
  const center = view.getCenter();
  if (!center) return;
  if (!src.insideCheckSysCoord(center)) {
    const next = src.modulateSysCoordInside(center);
    if (next) view.setCenter(next);
  }
}

const latlngOfMerc = (merc: number[]) => {
  const lnglat = transform(merc, "EPSG:3857", "EPSG:4326");
  return { longitude: lnglat[0], latitude: lnglat[1] };
};

/**
 * 古地図（前面）の中心を、背面の地図の中心がちょうど `merc` になる位置へ決める。
 *
 * 紙の外では、メルカトル → 前面の座標の写像と、前面の座標 → メルカトルの写像（背面の地図の
 * 中心はこちらで決まる）が厳密な逆にならない。POI の地点をそのまま前面の座標へ写して中心に
 * すると、背面の中心が POI から離れることがある（紙の縁の外で数百 m）。しかも、その食い違いは
 * 場所によって傾きが違い、差を目標へ足し戻すだけでは行ったり来たりして収まらない。
 * そこで、写して戻した地点と `merc` の差が 0.1 px 以内になるまで、差の勾配（数値微分）を使って
 * 目標を求め直す。収まらなかったときは、いちばん差の小さかった中心を返す。
 * 前面の座標系が変換に使えない（変換が無い・背面が無い）ときは undefined。
 */
export async function frontCenterForMerc(
  app: OutsidePoisApp,
  merc: number[]
): Promise<number[] | undefined> {
  const src = app.from;
  const view = app.mapObject?.getView?.();
  const backView = app.backMap?.getView?.();
  if (
    !src?.viewpoint2MercsAsync ||
    !src.mercs2ViewpointAsync ||
    !src.mercs2MercViewpoint ||
    !src.mercViewpoint2Mercs ||
    !view ||
    !backView
  ) {
    return undefined;
  }
  const zoom = view.getZoom();
  const rotation = view.getRotation();
  const current = src.mercs2MercViewpoint(await src.viewpoint2MercsAsync());
  const resolution = backView.getResolution?.() || 1;
  const tolerance = 0.1 * resolution;
  // 目標のメルカトルから前面の中心を決め、背面の地図が追従して置く中心との差（置く − 欲しい）を返す
  const evaluate = async (target: number[]) => {
    const mercs = src.mercViewpoint2Mercs([target, current[1], current[2]]);
    const center = (await src.mercs2ViewpointAsync(mercs))[0] as number[];
    const back = (await src.viewpoint2MercsAsync([center, zoom, rotation]))[0][0] as number[];
    const error = [back[0] - merc[0], back[1] - merc[1]];
    return { target, center, error, size: Math.hypot(error[0], error[1]) };
  };
  let best = await evaluate(merc);
  const step = 3 * resolution;
  for (let i = 0; i < 12 && best.size > tolerance; i++) {
    const [ex, ey] = await Promise.all([
      evaluate([best.target[0] + step, best.target[1]]),
      evaluate([best.target[0], best.target[1] + step])
    ]);
    // 差の勾配 J（差の変化 / 目標の変化）から、J d = -差 を解く
    const j00 = (ex.error[0] - best.error[0]) / step;
    const j10 = (ex.error[1] - best.error[1]) / step;
    const j01 = (ey.error[0] - best.error[0]) / step;
    const j11 = (ey.error[1] - best.error[1]) / step;
    const det = j00 * j11 - j01 * j10;
    if (!Number.isFinite(det) || Math.abs(det) < 1e-9) break;
    const dx = (-best.error[0] * j11 + best.error[1] * j01) / det;
    const dy = (-best.error[1] * j00 + best.error[0] * j10) / det;
    let improved = false;
    for (const scale of [1, 0.5, 0.25]) {
      const next = await evaluate([best.target[0] + scale * dx, best.target[1] + scale * dy]);
      if (next.size < best.size) {
        best = next;
        improved = true;
        break;
      }
    }
    if (!improved) break;
  }
  return best.center;
}

/**
 * 範囲外の POI を中心に据える。
 * 前面が古地図なら、背面の地図の中心が POI の地点にぴったり来るよう前面の中心を決め
 * （frontCenterForMerc。決められない地図は経緯度で視点を決める従来の道）、
 * 前面がメルカトルの地図（TMS・基本地図）なら前面のメルカトルをそのまま中心にする。
 */
export function centerOnOutsidePoi(app: OutsidePoisApp, merc: number[]): void {
  if (!app.from || !app.mapObject) return;
  if (isMercatorFront(app.from)) {
    app.mapObject.getView().setCenter(merc);
    return;
  }
  const fallback = () => {
    if (app.setViewpoint) app.setViewpoint(latlngOfMerc(merc));
  };
  if (!app.backMap) {
    fallback();
    return;
  }
  const src = app.from;
  const selectedID = app.__outsideSelection?.id;
  frontCenterForMerc(app, merc).then(
    center => {
      if (!center) return fallback();
      // 待っている間に、選び直し・解除・地図の切り替えがあったときは触らない
      if (app.from !== src || app.__outsideSelection?.id !== selectedID) return;
      app.mapObject?.getView?.().setCenter(center);
    },
    () => fallback()
  );
}

/**
 * 描き直しの判定が済んだ後に、範囲外を選んでいる状態を切り替え先の地図に合わせる。
 *   (1) その POI が無い      → 選択を外して縁の内側へ引き戻す
 *   (2) 範囲内になった        → 選択は続け、中心をその POI に合わせる
 *   (3) まだ範囲外            → 中心をその POI に合わせる（outOfMap は出さない）
 * `classified` は描き直しで判定した結果（POI が無ければ undefined）。
 * `options.recenter` は中心をその POI に合わせるか。省くと「判定待ちのときだけ」に
 * なる（描き直しからの決め直しで、利用者が動かした視点を引き戻さない）。
 */
export function settleOutsideSelection(
  app: OutsidePoisApp,
  classified: MarkerClass | undefined,
  options?: { recenter?: boolean }
): void {
  const selection = app.__outsideSelection;
  if (!selection) return;
  const recenter = options?.recenter ?? !!selection.pending;
  if (!classified || classified.kind === "skip") {
    delete app.__outsideSelection;
    delete app.__selectedMarker;
    const view = app.mapObject?.getView?.();
    // 直前に __outsideSelection を消しているので、同じインスタンスのまま引き戻す。
    // インスタンスを展開すると prototype の getter が落ちるため、展開しない。
    if (view) pullBackInside(app, view);
    return;
  }
  if (classified.kind === "inside") {
    // 範囲内になったら状態は必ず解く（中心を寄せるかは recenter で決める）
    delete app.__outsideSelection;
    const data = app.getMarker ? app.getMarker(selection.id) : undefined;
    if (recenter && data && app.setViewpoint) {
      const [longitude, latitude] = lnglatOf(data);
      app.setViewpoint({ latitude, longitude });
    }
    return;
  }
  app.__outsideSelection = { id: selection.id, merc: classified.merc };
  if (recenter) centerOnOutsidePoi(app, classified.merc);
}
