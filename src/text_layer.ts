// 文字のレイヤー（機能 text-layer）の描画: 今の地図・拡大の範囲・隠した状態から、前面と背面の「text」層の
// 地物を組む。
//
// 要素（src/element.ts）が持つ登録簿のレイヤーの写し（NormalizedTextLayer）と隠した id の集まりを受け、
//   - 位置は POI と同じ判定（classifyMarker・outsideMarkerLayer）。紙の内は前面、外は背面（hide-outside-pois に従う）。
//     x・y は紙の外なら描かない
//   - mapID を持つレイヤーは、その地図のときだけ描く。地図の切り替えでは、同期の区間で全部消し（前の地図の座標の
//     文字を 1 コマも描かない）、新しい地図の位置が出たら入れる。非同期の判定には連番を付け、古い結果を捨てる
//   - 拡大の範囲は mercZoom で比べる。レイヤーと文字の両方の範囲に入るときだけ描く。mercZoom が分かるまでは、
//     範囲を持つ文字は描かない
//   - 重なりの間引きは OpenLayers の declutter（層の renderOrder が「足した順が先のレイヤー、その中で並びが先の文字」）
// を行う。MaplatApp.prototype にメソッドを足さない（旧 API の一覧を変えない）ため、MaplatApp のフィールドに
// このクラスのインスタンスを 1 つ持たせる（src/index.ts）。
import { Feature } from "ol";
import { Point } from "ol/geom";
import type { NormalizedTextItem, NormalizedTextLayer } from "./element_contract";
import { classifyMarker, outsideMarkerLayer, type MarkerClass, type OutsidePoisApp } from "./outside_pois";
import { TEXT_KEY, TEXT_LAYER_NAME, createTextStyleEntry, type TextStyleEntry } from "./text_layer_style";

/** このクラスが読む MaplatApp の面（OutsidePoisApp と同じ）。 */
export type TextLayerApp = OutsidePoisApp;

/** 拡大の範囲の境界を両端を含めて比べるための許し（mercZoom は計算の丸めで 1e-9 ほどずれる）。 */
const ZOOM_EPSILON = 1e-6;

const SKIP: MarkerClass = { kind: "skip" };

/** 判定の済んだ文字 1 件（地物は置く層が決まったときに作り、作り直さない）。 */
interface PlacedItem {
  item: NormalizedTextItem;
  klass: MarkerClass;
  feature?: Feature;
  target?: "front" | "back";
}

/** 判定の済んだレイヤー 1 つ。 */
interface PlacedLayer {
  layer: NormalizedTextLayer;
  style: TextStyleEntry;
  items: PlacedItem[];
}

/** レイヤー 1 つの判定の結果（待っている間は promise だけ）。地図が替わるたびに作り直す。 */
interface LayerResult {
  done?: PlacedLayer;
  promise: Promise<PlacedLayer>;
}

/** 範囲（最小・最大のどちらか）を持つか。 */
const hasRange = (v: { minZoom?: number; maxZoom?: number }): boolean => v.minZoom !== undefined || v.maxZoom !== undefined;

function inRange(v: { minZoom?: number; maxZoom?: number }, zoom: number): boolean {
  return (v.minZoom === undefined || zoom >= v.minZoom - ZOOM_EPSILON) && (v.maxZoom === undefined || zoom <= v.maxZoom + ZOOM_EPSILON);
}

const finitePoint = (xy: readonly number[] | undefined): xy is number[] =>
  Array.isArray(xy) && xy.length >= 2 && Number.isFinite(xy[0]) && Number.isFinite(xy[1]);

export class TextLayerDisplay {
  readonly #app: TextLayerApp;
  #layers: readonly NormalizedTextLayer[] = [];
  #hidden: ReadonlySet<string> = new Set();
  #mercZoom: number | undefined;
  /** 更新のたびに進める連番。古い非同期の結果（判定の完了）を捨てる */
  #seq = 0;
  /** 地図が替わるたびに進める世代。古い地図の判定の結果をキャッシュに入れない */
  #cache = new Map<NormalizedTextLayer, LayerResult>();
  /** いま層に載せている地物（前面・背面）。同じ並びなら層を触らない */
  #shown: { front: Feature[]; back: Feature[] } = { front: [], back: [] };
  /** 範囲を持つレイヤー・文字を含むか（レイヤーごとに 1 回数える） */
  #ranged = new WeakMap<NormalizedTextLayer, boolean>();
  #disposed = false;

  constructor(app: TextLayerApp) {
    this.#app = app;
  }

  /** レイヤー（足した順）と隠している id の集まりを渡す。変わったときだけ描き直す。 */
  setLayers(layers: readonly NormalizedTextLayer[], hidden: ReadonlySet<string>): void {
    this.#layers = layers;
    this.#hidden = hidden;
    this.#update();
  }

  /** 今の拡大（mercZoom）。範囲を持つ文字が在るときだけ描き直す。 */
  setMercZoom(zoom: number): void {
    if (!Number.isFinite(zoom) || zoom === this.#mercZoom) return;
    this.#mercZoom = zoom;
    if (this.#hasAnyRange()) this.#update();
  }

  /**
   * 地図の切り替え（from が替わった瞬間。同期の区間の中で呼ぶ）。判定の結果と層の中身を全部捨てる。
   * 前の地図の座標の文字を 1 コマも描かないため、描き直し（refresh）より先に呼ぶ。
   */
  mapSwitched(): void {
    this.#seq++;
    this.#cache = new Map();
    this.#clearSources();
  }

  /** 今の地図で位置を判定して描き直す（地図の切り替えの後・範囲外を描くかの変更の後）。 */
  refresh(): void {
    this.#update();
  }

  /** 後片付け（要素が中身を外すとき）。 */
  dispose(): void {
    this.#disposed = true;
    this.#seq++;
    this.#cache = new Map();
    this.#clearSources();
    this.#layers = [];
  }

  #hasAnyRange(): boolean {
    for (const layer of this.#layers) {
      let flag = this.#ranged.get(layer);
      if (flag === undefined) {
        flag = hasRange(layer) || layer.items.some(hasRange);
        this.#ranged.set(layer, flag);
      }
      if (flag) return true;
    }
    return false;
  }

  #sources(): { front: any; back: any } {
    const app = this.#app;
    return {
      front: app.mapObject?.getSource?.(TEXT_LAYER_NAME),
      back: app.backMap?.getSource?.(TEXT_LAYER_NAME)
    };
  }

  #clearSources(): void {
    const { front, back } = this.#sources();
    // 地図の切り替えの同期の区間で呼ぶので、await しない
    if (this.#shown.front.length > 0) front?.clear(true);
    if (this.#shown.back.length > 0) back?.clear(true);
    this.#shown = { front: [], back: [] };
    // clear(true) は変更を通知しないので、層の再描画を頼む
    this.#app.mapObject?.render?.();
    this.#app.backMap?.render?.();
  }

  #update(): void {
    if (this.#disposed) return;
    const app = this.#app;
    const from = app.from as { mapID?: string } | undefined;
    if (!from || !app.mapObject) return;
    const seq = ++this.#seq;
    // 外れたレイヤーの判定の結果を捨てる（置き換えられたレイヤーは別の写し）
    if (this.#cache.size > 0) {
      const live = new Set(this.#layers);
      for (const layer of this.#cache.keys()) if (!live.has(layer)) this.#cache.delete(layer);
    }
    const active = this.#layers.filter(
      layer => !this.#hidden.has(layer.id) && (layer.mapID === undefined || layer.mapID === from.mapID)
    );
    const results = active.map(layer => {
      let result = this.#cache.get(layer);
      if (!result) {
        result = this.#classifyLayer(layer);
        this.#cache.set(layer, result);
      }
      return result;
    });
    if (results.every(r => r.done)) {
      this.#compose(results.map(r => r.done as PlacedLayer));
      return;
    }
    // 判定の完了を待つ。この間は今の層を触らない（同じ地図の中では位置は正しい）
    Promise.all(results.map(r => r.promise)).then(
      placed => {
        if (seq !== this.#seq || this.#disposed) return;
        this.#compose(placed);
      },
      () => undefined
    );
  }

  #classifyLayer(layer: NormalizedTextLayer): LayerResult {
    const style = createTextStyleEntry(layer);
    const result: LayerResult = {
      promise: Promise.all(layer.items.map(item => this.#classifyItem(item))).then(classes => {
        const placed: PlacedLayer = {
          layer,
          style,
          items: classes.map((klass, i) => ({ item: layer.items[i], klass }))
        };
        result.done = placed;
        return placed;
      })
    };
    return result;
  }

  #classifyItem(item: NormalizedTextItem): Promise<MarkerClass> {
    // x・y は両方があれば lnglat より強い（classifyMarker が同じ順で読む）。x・y は今の地図（古地図）の画像の座標
    const data: Record<string, unknown> = {};
    if (item.x !== undefined) {
      data.x = item.x;
      data.y = item.y;
    }
    if (item.lnglat) data.lnglat = item.lnglat;
    try {
      return classifyMarker(this.#app, data).catch(() => SKIP);
    } catch (_e) {
      return Promise.resolve(SKIP);
    }
  }

  /** 位置の判定の結果から、置く層と座標を決める。置かないなら null。 */
  #placement(klass: MarkerClass, where: "front" | "back" | "none"): { target: "front" | "back"; coord: number[] } | null {
    if (klass.kind === "inside") return finitePoint(klass.xy) ? { target: "front", coord: klass.xy } : null;
    if (klass.kind !== "outside" || !finitePoint(klass.merc)) return null;
    if (where === "back") return { target: "back", coord: klass.merc };
    // 前面がメルカトルの地図は、前面の座標がメルカトル
    if (where === "front") return { target: "front", coord: klass.merc };
    return null;
  }

  /** 判定の済んだレイヤー（足した順）から、層に載せる地物を組んで入れ替える。 */
  #compose(placed: readonly PlacedLayer[]): void {
    const where = outsideMarkerLayer(this.#app);
    const zoom = this.#mercZoom;
    const front: Feature[] = [];
    const back: Feature[] = [];
    let order = 0;
    for (const layer of placed) {
      const layerRanged = hasRange(layer.layer);
      if (layerRanged && (zoom === undefined || !inRange(layer.layer, zoom))) {
        order += layer.items.length;
        continue;
      }
      for (const entry of layer.items) {
        order++;
        const item = entry.item;
        if (hasRange(item) && (zoom === undefined || !inRange(item, zoom))) continue;
        const place = this.#placement(entry.klass, where);
        if (!place) continue;
        let feature = entry.feature;
        if (!feature || entry.target !== place.target) {
          feature = new Feature({
            geometry: new Point(place.coord),
            [TEXT_KEY.text]: item.text,
            [TEXT_KEY.entry]: layer.style,
            [TEXT_KEY.layer]: layer.layer.id,
            [TEXT_KEY.id]: item.id,
            [TEXT_KEY.clickable]: item.clickable
          });
          entry.feature = feature;
          entry.target = place.target;
        }
        // 描く順（先のレイヤー・先の文字が小さい）。層に載っていない地物なので、変更を通知しない
        feature.set(TEXT_KEY.order, order, true);
        (place.target === "front" ? front : back).push(feature);
      }
    }
    this.#replace(front, back);
  }

  /** 前面と背面の層を入れ替える。並びが同じなら触らない。 */
  #replace(front: Feature[], back: Feature[]): void {
    const { front: frontSource, back: backSource } = this.#sources();
    const same = (a: Feature[], b: Feature[]) => a.length === b.length && a.every((f, i) => f === b[i]);
    if (frontSource && !same(front, this.#shown.front)) {
      frontSource.clear(true);
      if (front.length > 0) frontSource.addFeatures(front);
      else frontSource.changed();
    }
    if (backSource && !same(back, this.#shown.back)) {
      backSource.clear(true);
      if (back.length > 0) backSource.addFeatures(back);
      else backSource.changed();
    }
    this.#shown = { front, back };
  }
}
