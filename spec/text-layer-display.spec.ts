// 文字のレイヤー（機能 text-layer）の描画の組み立て（src/text_layer.ts・src/text_layer_style.ts）。
// OpenLayers の地図は作らず、前面・背面の「text」層の source と、位置の判定に使う面だけの見せかけの地図で、
// 置く層・地図の切り替え・古い結果を捨てる連番・拡大の範囲・並び・隠した状態を確かめる。画素は e2e/text-layer.spec.ts。
import { describe, it, expect, vi } from "vitest";
import VectorSource from "ol/source/Vector";
import { normalizeTextLayerSpec, TEXT_LAYER_STYLE, type NormalizedTextLayer } from "../src/element_contract";
import { TextLayerDisplay } from "../src/text_layer";
import { TEXT_KEY, createTextStyleEntry, textFeatureStyle, textRenderOrder } from "../src/text_layer_style";

type Deferred = { merc: number[]; resolve: (v: number[] | void) => void };

/** 位置の判定（merc → 地図の座標）を、解決の時を試験が決められる見せかけの地図。 */
function makeApp(options: { manual?: boolean; mapID?: string; wmts?: boolean; withBack?: boolean } = {}) {
  const front = new VectorSource();
  const back = new VectorSource();
  const pending: Deferred[] = [];
  const calls = { merc: 0 };
  const from = {
    mapID: options.mapID ?? "old",
    isWmts: () => options.wmts === true,
    // 地図の座標は 0〜100 の正方形の内側が紙
    insideCheckSysCoord: (xy: number[]) => xy[0] >= 0 && xy[0] <= 100 && xy[1] >= 0 && xy[1] <= 100,
    xy2SysCoord: ([x, y]: number[]) => [x, y],
    merc2SysCoordAsync_ignoreBackground: (merc: number[]) => {
      calls.merc++;
      const sys = [merc[0] / 100000, merc[1] / 100000];
      if (!options.manual) return Promise.resolve(sys);
      return new Promise<number[] | void>(resolve => pending.push({ merc, resolve: () => resolve(sys) }));
    }
  };
  const renders = { front: 0, back: 0 };
  // 当たり判定（OpenLayers の forEachFeatureAtPixel の見せかけ）: 試験が hits に入れた地物を、layerFilter を通してコールバックへ渡す
  const hits = { front: [] as any[], back: [] as any[], calls: 0 };
  const textLayerStub = { get: (key: string) => (key === "name" ? "text" : undefined) };
  const otherLayerStub = { get: (key: string) => (key === "name" ? "marker" : undefined) };
  const forEachAt = (list: () => any[]) => (_pixel: number[], cb: (f: any) => unknown, opts?: any) => {
    hits.calls++;
    if (opts?.layerFilter && !opts.layerFilter(textLayerStub)) return undefined;
    if (opts?.layerFilter?.(otherLayerStub)) return undefined; // 文字の層だけを見る指定であること
    for (const f of list()) {
      const r = cb(f);
      if (r) return r;
    }
    return undefined;
  };
  const app: any = {
    from,
    mapObject: {
      getSource: (name: string) => (name === "text" ? front : undefined),
      render: () => renders.front++,
      forEachFeatureAtPixel: forEachAt(() => hits.front)
    },
    backMap:
      options.withBack === false
        ? undefined
        : {
            getSource: (name: string) => (name === "text" ? back : undefined),
            render: () => renders.back++,
            forEachFeatureAtPixel: forEachAt(() => hits.back)
          },
    __hideOutsidePois: false
  };
  return { app, front, back, pending, calls, from, hits };
}

const layerOf = (id: string, items: Array<Record<string, unknown>>, extra: Record<string, unknown> = {}): NormalizedTextLayer =>
  normalizeTextLayerSpec(id, { items, ...extra })!.layer;

/** 試験の中の位置: 経緯度 (lng, lat) は merc ÷ 100000 の座標に写る。lng 1° ≒ 1.11（紙の内）・lng 100° ≒ 111（紙の外）。 */
const inside = (text: string, lng = 10, lat = 10, extra: Record<string, unknown> = {}) => ({ text, lnglat: [lng, lat], ...extra });
const outside = (text: string) => ({ text, lnglat: [100, 0] });

const ids = (source: VectorSource) => source.getFeatures().map(f => f.get(TEXT_KEY.id) as string).sort();
const flush = async () => {
  for (let i = 0; i < 5; i++) await Promise.resolve();
  await new Promise(r => setTimeout(r, 0));
};

describe("TextLayerDisplay: 置く層", () => {
  it("紙の内は前面、紙の外は背面（メルカトルの座標）。前面がメルカトルの地図は前面に置く", async () => {
    const { app, front, back } = makeApp();
    const display = new TextLayerDisplay(app);
    display.setLayers([layerOf("L", [inside("a"), outside("b")])], new Set());
    await flush();
    expect(ids(front)).toEqual(["0"]);
    expect(ids(back)).toEqual(["1"]);
    const inFeature = front.getFeatures()[0];
    // 紙の内の座標は、位置の判定が返した地図の座標（経度 10° のメルカトル ÷ 100000）
    expect((inFeature.getGeometry() as any).getCoordinates()[0]).toBeCloseTo(11.1319, 3);
    const outFeature = back.getFeatures()[0];
    expect((outFeature.getGeometry() as any).getCoordinates()[0]).toBeGreaterThan(1e7); // メルカトルの値
    // 前面が TMS・基本地図（メルカトルの座標）なら、紙の外にあたるものも前面
    const mercator = makeApp({ wmts: true });
    const d2 = new TextLayerDisplay(mercator.app);
    d2.setLayers([layerOf("L", [outside("c")])], new Set());
    await flush();
    expect(ids(mercator.front)).toEqual(["0"]);
    expect(ids(mercator.back)).toEqual([]);
  });

  it("範囲外を描かない指定（__hideOutsidePois）では背面に置かず、refresh で切り替わる。紙の内は変わらない", async () => {
    const { app, front, back, calls } = makeApp();
    const display = new TextLayerDisplay(app);
    display.setLayers([layerOf("L", [inside("a"), outside("b")])], new Set());
    await flush();
    const judged = calls.merc;
    app.__hideOutsidePois = true;
    display.refresh();
    expect(ids(front)).toEqual(["0"]);
    expect(ids(back)).toEqual([]);
    app.__hideOutsidePois = false;
    display.refresh();
    expect(ids(back)).toEqual(["1"]);
    expect(calls.merc).toBe(judged); // 位置の判定はやり直さない
  });

  it("x・y は紙の内だけ（紙の外は描かない・背面にも置かない）。座標が有限でないものも置かない", async () => {
    const { app, front, back } = makeApp();
    const display = new TextLayerDisplay(app);
    display.setLayers(
      [
        layerOf(
          "L",
          [{ text: "in", x: 50, y: 50 }, { text: "out", x: 500, y: 50 }, { text: "zero", x: 0, y: 0 }, inside("nan", 10, 95)],
          { mapID: "old" }
        )
      ],
      new Set()
    );
    await flush();
    expect(ids(front)).toEqual(["0", "2"]);
    expect(ids(back)).toEqual([]);
    expect(front.getFeatures().find(f => f.get(TEXT_KEY.id) === "2")).toBeDefined();
  });

  it("位置の判定が投げても、その文字だけ置かない（ほかは描く）", async () => {
    const { app, front } = makeApp();
    app.from.xy2SysCoord = () => {
      throw new Error("no xy");
    };
    const display = new TextLayerDisplay(app);
    display.setLayers([layerOf("L", [{ text: "xy", x: 1, y: 1 }, inside("ok")], { mapID: "old" })], new Set());
    await flush();
    expect(ids(front)).toEqual(["1"]);
  });

  it("地物は文字・レイヤーの id・文字の id・押せるかを持ち、Style は同じレイヤーで使い回す", async () => {
    const { app, front } = makeApp();
    const display = new TextLayerDisplay(app);
    display.setLayers([layerOf("L", [inside("甲", 10, 10, { id: "k", clickable: true }), inside("乙", 20, 20)], { color: "#336699", size: 20 })], new Set());
    await flush();
    const byId = (id: string) => front.getFeatures().find(f => f.get(TEXT_KEY.id) === id)!;
    const a = byId("k");
    const b = byId("1");
    expect([a.get(TEXT_KEY.text), a.get(TEXT_KEY.layer), a.get(TEXT_KEY.id), a.get(TEXT_KEY.clickable)]).toEqual(["甲", "L", "k", true]);
    expect([b.get(TEXT_KEY.text), b.get(TEXT_KEY.id), b.get(TEXT_KEY.clickable)]).toEqual(["乙", "1", false]);
    expect(a.get(TEXT_KEY.entry)).toBe(b.get(TEXT_KEY.entry));
    // style 関数は、描く直前に text を差し替えた同じ Style を返す
    const styleA = textFeatureStyle(a) as any;
    expect(styleA.getText().getText()).toBe("甲");
    const styleB = textFeatureStyle(b) as any;
    expect(styleB).toBe(styleA);
    expect(styleB.getText().getText()).toBe("乙");
  });
});

describe("TextLayerDisplay: 地図の切り替えと古い結果", () => {
  it("mapSwitched は同期で前面・背面を空にする。refresh で新しい地図の位置を入れる", async () => {
    const { app, front, back } = makeApp();
    const display = new TextLayerDisplay(app);
    display.setLayers([layerOf("L", [inside("a"), outside("b")])], new Set());
    await flush();
    expect([front.getFeatures().length, back.getFeatures().length]).toEqual([1, 1]);
    display.mapSwitched();
    expect([front.getFeatures().length, back.getFeatures().length]).toEqual([0, 0]);
    display.refresh();
    await flush();
    expect([ids(front), ids(back)]).toEqual([["0"], ["1"]]);
  });

  it("切り替えの前に始めた位置の判定の結果は、切り替えの後に届いても捨てる（連番）", async () => {
    const { app, front, pending } = makeApp({ manual: true });
    const display = new TextLayerDisplay(app);
    display.setLayers([layerOf("L", [inside("a")])], new Set());
    expect(pending).toHaveLength(1);
    // 判定の途中で地図が替わる（新しい地図の判定は別に始まる）
    app.from.mapID = "other";
    display.mapSwitched();
    display.refresh();
    expect(pending).toHaveLength(2);
    // 古い判定が先に届く: 古い地図の位置は載せない
    pending[0].resolve();
    await flush();
    expect(front.getFeatures()).toHaveLength(0);
    pending[1].resolve();
    await flush();
    expect(ids(front)).toEqual(["0"]);
  });

  it("判定を待っている間に別の更新が来ても、最後の更新の結果だけが載る（古い更新は捨てる）", async () => {
    const { app, front, pending } = makeApp({ manual: true });
    const display = new TextLayerDisplay(app);
    const first = layerOf("L", [inside("old")]);
    display.setLayers([first], new Set());
    const second = layerOf("L", [inside("new1"), inside("new2")]);
    display.setLayers([second], new Set());
    expect(pending).toHaveLength(3); // 置き換えられた 1 件目の判定は別（古い写し）
    pending.forEach(p => p.resolve());
    await flush();
    expect(front.getFeatures().map(f => f.get(TEXT_KEY.text)).sort()).toEqual(["new1", "new2"]);
  });

  it("mapID を持つレイヤーは、その地図のときだけ描く。切り替えのたびに判定し直す", async () => {
    const { app, front, from } = makeApp({ mapID: "old" });
    const display = new TextLayerDisplay(app);
    display.setLayers([layerOf("tied", [inside("t")], { mapID: "old" }), layerOf("free", [inside("f")])], new Set());
    await flush();
    expect(front.getFeatures().map(f => f.get(TEXT_KEY.layer)).sort()).toEqual(["free", "tied"]);
    from.mapID = "other";
    display.mapSwitched();
    display.refresh();
    await flush();
    expect(front.getFeatures().map(f => f.get(TEXT_KEY.layer))).toEqual(["free"]);
    from.mapID = "old";
    display.mapSwitched();
    display.refresh();
    await flush();
    expect(front.getFeatures().map(f => f.get(TEXT_KEY.layer)).sort()).toEqual(["free", "tied"]);
  });

  it("最初の地図の前（from が無い）は何もしない。dispose の後は描かない", async () => {
    const { app, front } = makeApp();
    const display = new TextLayerDisplay({ ...app, from: undefined });
    display.setLayers([layerOf("L", [inside("a")])], new Set());
    await flush();
    expect(front.getFeatures()).toHaveLength(0);
    const live = new TextLayerDisplay(app);
    live.setLayers([layerOf("L", [inside("a")])], new Set());
    await flush();
    expect(front.getFeatures()).toHaveLength(1);
    live.dispose();
    expect(front.getFeatures()).toHaveLength(0);
    live.setLayers([layerOf("L", [inside("a")])], new Set());
    live.setMercZoom(10);
    await flush();
    expect(front.getFeatures()).toHaveLength(0);
  });
});

describe("TextLayerDisplay: 隠した状態・並び・拡大の範囲", () => {
  it("隠したレイヤーは載せず、見せると載る（位置の判定はやり直さない）。置き換えは、そのレイヤーだけ判定し直す", async () => {
    const { app, front, calls } = makeApp();
    const display = new TextLayerDisplay(app);
    const a = layerOf("a", [inside("a1"), inside("a2")]);
    const b = layerOf("b", [inside("b1")]);
    display.setLayers([a, b], new Set(["a"]));
    await flush();
    expect(front.getFeatures().map(f => f.get(TEXT_KEY.layer))).toEqual(["b"]);
    expect(calls.merc).toBe(1); // 隠している a は判定しない
    display.setLayers([a, b], new Set());
    await flush();
    expect(front.getFeatures()).toHaveLength(3);
    expect(calls.merc).toBe(3);
    display.setLayers([a, b], new Set(["b"]));
    display.setLayers([a, b], new Set());
    await flush();
    expect(calls.merc).toBe(3);
    const b2 = layerOf("b", [inside("b1"), inside("b2")]);
    display.setLayers([a, b2], new Set());
    await flush();
    expect(calls.merc).toBe(5);
    expect(front.getFeatures()).toHaveLength(4);
  });

  it("描く順は、足した順が先のレイヤー・その中で並びが先の文字（隠したレイヤーを挟んでも相対の順は保つ）", async () => {
    const { app, front } = makeApp();
    const display = new TextLayerDisplay(app);
    const layers = [layerOf("a", [inside("a0"), inside("a1")]), layerOf("b", [inside("b0")]), layerOf("c", [inside("c0"), inside("c1")])];
    display.setLayers(layers, new Set(["b"]));
    await flush();
    const sorted = [...front.getFeatures()].sort(textRenderOrder).map(f => `${f.get(TEXT_KEY.layer)}${f.get(TEXT_KEY.id)}`);
    expect(sorted).toEqual(["a0", "a1", "c0", "c1"]);
  });

  it("拡大の範囲は mercZoom で比べる（両端を含む・レイヤーと文字の両方）。分かるまで範囲を持つ文字は描かない", async () => {
    const { app, front } = makeApp();
    const display = new TextLayerDisplay(app);
    display.setLayers(
      [
        layerOf("r", [inside("plain"), inside("ranged", 10, 10, { minZoom: 15, maxZoom: 16 }), inside("min-only", 10, 10, { minZoom: 15 })], {
          minZoom: 14,
          maxZoom: 17
        }),
        layerOf("free", [inside("always")])
      ],
      new Set()
    );
    await flush();
    // mercZoom が分かるまで: 範囲のあるレイヤーの文字は全部描かない。範囲の無いレイヤーは描く
    expect(front.getFeatures().map(f => f.get(TEXT_KEY.text))).toEqual(["always"]);
    const at = (z: number) => {
      display.setMercZoom(z);
      return front.getFeatures().map(f => f.get(TEXT_KEY.text)).sort();
    };
    expect(at(13.9)).toEqual(["always"]);
    expect(at(14)).toEqual(["always", "plain"]);
    expect(at(14.99)).toEqual(["always", "plain"]);
    expect(at(15)).toEqual(["always", "min-only", "plain", "ranged"].sort());
    expect(at(16)).toEqual(["always", "min-only", "plain", "ranged"].sort());
    expect(at(16.5)).toEqual(["always", "min-only", "plain"]);
    expect(at(17)).toEqual(["always", "min-only", "plain"]);
    expect(at(17.0001)).toEqual(["always"]);
    // 計算の丸めの分は許す
    expect(at(14 - 1e-9)).toEqual(["always", "plain"]);
  });

  it("範囲を持つ文字が無いときは、mercZoom が変わっても層を触らない。同じ並びの描き直しも層を触らない", async () => {
    const { app, front } = makeApp();
    const clear = vi.spyOn(front, "clear");
    const display = new TextLayerDisplay(app);
    const layer = layerOf("L", [inside("a"), inside("b")]);
    display.setLayers([layer], new Set());
    await flush();
    const afterFirst = clear.mock.calls.length;
    display.setMercZoom(10);
    display.setMercZoom(11);
    display.refresh();
    display.setLayers([layer], new Set());
    expect(clear.mock.calls.length).toBe(afterFirst);
    // 範囲を持つレイヤーが入ると、範囲の外へ出入りするときだけ触る
    display.setLayers([layer, layerOf("r", [inside("r")], { minZoom: 12, maxZoom: 13 })], new Set());
    await flush();
    const afterRanged = clear.mock.calls.length;
    display.setMercZoom(12.5);
    expect(clear.mock.calls.length).toBe(afterRanged + 1);
    display.setMercZoom(12.6);
    expect(clear.mock.calls.length).toBe(afterRanged + 1);
    display.setMercZoom(14);
    expect(clear.mock.calls.length).toBe(afterRanged + 2);
  });
});

describe("文字の Style（契約の定数から作る）", () => {
  it("文字の色・大きさ・言語の書体・縁・下地・余白・錨・地点の点", () => {
    const S = TEXT_LAYER_STYLE;
    const { style, text } = createTextStyleEntry({ color: "#336699", size: 20, lang: "ko" });
    expect(text.getFont()).toBe(`600 20px ${"'Apple SD Gothic Neo','Noto Sans CJK KR','Source Han Sans K','Malgun Gothic',sans-serif"}`);
    expect(text.getFill()!.getColor()).toBe("#336699");
    expect(text.getStroke()!.getColor()).toBe(S.strokeColor);
    expect(text.getStroke()!.getWidth()).toBe(S.strokeWidth);
    expect(text.getStroke()!.getLineJoin()).toBe("round");
    expect(text.getBackgroundFill()!.getColor()).toBe(`rgba(255,255,255,${S.plateOpacity})`);
    expect(text.getPadding()).toEqual([S.paddingY, S.paddingX, S.paddingY, S.paddingX]);
    expect(text.getTextAlign()).toBe("center");
    expect(text.getRotateWithView()).toBeFalsy(); // 地図を回しても文字は水平のまま
    // OpenLayers の文字の画像の錨は、下端から縁の太さだけ上。下地の下端が地点の anchorGap 上になるよう、その分を足す
    expect(text.getOffsetY()).toBe(-(S.anchorGap + S.paddingY + S.strokeWidth));
    const dot = style.getImage() as any;
    expect(dot.getRadius()).toBe(S.dotRadius);
    expect(dot.getFill().getColor()).toBe("#336699");
    expect(dot.getStroke().getWidth()).toBe(S.dotStrokeWidth);
    expect(dot.getDisplacement()).toEqual([0, S.dotCenterOffset]);
  });
  it("書体を取りに行く指定（url・@font-face）を持たない", () => {
    const { text } = createTextStyleEntry({ color: "#000000", size: 14, lang: undefined });
    expect(text.getFont()).not.toMatch(/url\(|https?:/);
    expect(text.getFont()).toMatch(/^600 14px 'Hiragino Sans'/);
  });
});

describe("TextLayerDisplay: クリックの当たり", () => {
  const evtIn = { pixel: [10, 10], coordinate: [50, 50] }; // 紙の内
  const evtOut = { pixel: [10, 10], coordinate: [500, 50] }; // 紙の外

  it("押せる文字だけ当たる。押せない文字は無いものとして undefined。当たりは { layer, id }", async () => {
    const { app, front, hits } = makeApp();
    const display = new TextLayerDisplay(app);
    display.setLayers([layerOf("L", [inside("a", 10, 10, { id: "yes", clickable: true }), inside("b", 20, 10, { id: "no" })])], new Set());
    await flush();
    const byId = (id: string) => front.getFeatures().find(f => f.get(TEXT_KEY.id) === id)!;
    hits.front = [byId("no")];
    expect(display.hitAt(evtIn)).toBeUndefined();
    hits.front = [byId("no"), byId("yes")];
    expect(display.hitAt(evtIn)).toEqual({ layer: "L", id: "yes" });
  });

  it("層が空・押せる文字が無いときは、当たり判定を呼ばない（pointermove のたびの費用が増えない）", async () => {
    const { app, hits } = makeApp();
    const display = new TextLayerDisplay(app);
    expect(display.hitAt(evtIn)).toBeUndefined();
    display.setLayers([layerOf("L", [inside("a"), inside("b", 20, 10)])], new Set());
    await flush();
    expect(display.hasClickable()).toBe(false);
    expect(display.hitAt(evtIn)).toBeUndefined();
    expect(hits.calls).toBe(0);
    display.setLayers([layerOf("L", [inside("a", 10, 10, { clickable: true })])], new Set());
    await flush();
    expect(display.hasClickable()).toBe(true);
    display.setLayers([layerOf("L", [inside("a", 10, 10, { clickable: true })])], new Set(["L"]));
    await flush();
    expect(display.hasClickable()).toBe(false); // 隠した層は押せる文字に数えない
  });

  it("隠した・範囲外・間引きなどで層に載っていない地物は、OpenLayers の前のコマの当たりが返しても当たらない", async () => {
    const { app, front, hits } = makeApp();
    const display = new TextLayerDisplay(app);
    display.setLayers([layerOf("L", [inside("a", 10, 10, { id: "x", clickable: true })])], new Set());
    await flush();
    const feature = front.getFeatures()[0];
    hits.front = [feature];
    expect(display.hitAt(evtIn)).toEqual({ layer: "L", id: "x" });
    // 地図の切り替え（同期の区間）: 層は空。描き直しの前に前のコマの当たりが来ても返さない
    display.mapSwitched();
    expect(display.hitAt(evtIn)).toBeUndefined();
    // 隠す
    display.refresh();
    await flush();
    display.setLayers([layerOf("L", [inside("a", 10, 10, { id: "x", clickable: true })])], new Set(["L"]));
    await flush();
    expect(display.hitAt(evtIn)).toBeUndefined();
  });

  it("置き換え・隠す・外すの直後は、描き直し（位置の判定の完了）の前でも、前のレイヤーの文字に当たらない", async () => {
    const { app, front, hits, pending } = makeApp({ manual: true });
    const display = new TextLayerDisplay(app);
    const first = layerOf("L", [inside("a", 10, 10, { id: "x", clickable: true })]);
    display.setLayers([first], new Set());
    pending.splice(0).forEach(p => p.resolve());
    await flush();
    hits.front = [front.getFeatures()[0]];
    expect(display.hitAt(evtIn)).toEqual({ layer: "L", id: "x" });
    // 置き換え: 新しい写しの位置の判定が終わるまで、層には前の地物が残る（見た目もそのまま）が、当たらない
    display.setLayers([layerOf("L", [inside("a", 10, 10, { id: "x" })])], new Set());
    expect(front.getFeatures().length).toBe(1);
    expect(display.hitAt(evtIn)).toBeUndefined();
    pending.splice(0).forEach(p => p.resolve());
    await flush();
    // 外した直後
    display.setLayers([first], new Set());
    pending.splice(0).forEach(p => p.resolve());
    await flush();
    hits.front = [front.getFeatures()[0]];
    expect(display.hitAt(evtIn)).toEqual({ layer: "L", id: "x" });
    display.setLayers([], new Set());
    expect(display.hitAt(evtIn)).toBeUndefined();
  });

  it("紙の外の文字（背面）は、紙の外の点でだけ当たる。前面に当たりがあれば前面が先", async () => {
    const { app, back, front, hits } = makeApp();
    const display = new TextLayerDisplay(app);
    display.setLayers(
      [layerOf("L", [{ ...outside("far"), id: "far", clickable: true }, inside("near", 10, 10, { id: "near", clickable: true })])],
      new Set()
    );
    await flush();
    hits.back = [back.getFeatures()[0]];
    expect(display.hitAt(evtOut)).toEqual({ layer: "L", id: "far" });
    // 紙が覆う点では、背面の文字は見えない（POI の背面のピンと同じ規則）
    expect(display.hitAt(evtIn)).toBeUndefined();
    hits.front = [front.getFeatures()[0]];
    expect(display.hitAt(evtOut)).toEqual({ layer: "L", id: "near" });
  });

  it("emitClick は登録した受け手へ { layer, id } の写しを渡す。投げる受け手も他を止めない。dispose の後は渡さない", async () => {
    const { app } = makeApp();
    const display = new TextLayerDisplay(app);
    const got: unknown[] = [];
    display.setClickHandler(hit => got.push(hit));
    const hit = { layer: "L", id: "x" };
    display.emitClick(hit);
    expect(got).toEqual([hit]);
    expect(got[0]).not.toBe(hit);
    display.setClickHandler(() => {
      throw new Error("handler");
    });
    expect(() => display.emitClick(hit)).not.toThrow();
    display.setClickHandler(hit2 => got.push(hit2));
    display.dispose();
    display.emitClick(hit);
    expect(got.length).toBe(1);
  });
});
