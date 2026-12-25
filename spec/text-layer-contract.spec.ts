// 文字のレイヤー（機能 text-layer）の契約: 型・表・定数・正規化の関数（src/element_contract.ts）と、
// 要素が持つ登録簿（src/text_layer_registry.ts）。描画は見ない（描画は spec/text-layer-core.spec.ts と e2e）。
import { describe, it, expect, vi } from "vitest";
import {
  LAYER_A_FEATURES,
  LAYER_A_FEATURE_EVENTS,
  LAYER_A_FEATURE_METHODS,
  LAYER_A_PRO_EVENTS,
  LAYER_A_PRO_METHODS,
  MAPLAT_APP_EVENTS,
  TEXT_LAYER_DEFAULTS,
  TEXT_LAYER_FONT_STACKS,
  TEXT_LAYER_LIMITS,
  TEXT_LAYER_STYLE,
  featuresOf,
  formatHiddenTextLayers,
  isTextClickDetail,
  isTextLayerId,
  normalizeTextLayerSpec,
  parseHiddenTextLayers,
  textLayerFont,
  textLayerFontStack,
  textLayerZoomInRange,
  TEXT_LAYER_ZOOM_EPSILON,
  readHiddenTextLayers
} from "../src/common";
import { TextLayerRegistry, type TextLayerChange } from "../src/text_layer_registry";

const item = (text: string, extra: Record<string, unknown> = {}) => ({ text, lnglat: [139.7, 35.7], ...extra });

describe("文字のレイヤー: 機能の表・メソッド・イベントの表", () => {
  it("機能名は text-layer。Core の列は真（Core が描く）、有償版の列は追随するまで偽", () => {
    expect(LAYER_A_FEATURES["text-layer"]).toEqual({ core: true, "core-pro": false });
  });
  it("機能つきのメソッドの表に 5 行足す。Pro 固有の表は中身を変えない", () => {
    expect(LAYER_A_FEATURE_METHODS.filter(m => m.feature === "text-layer").map(m => m.method)).toEqual([
      "setTextLayer",
      "removeTextLayer",
      "showTextLayer",
      "hideTextLayer",
      "listTextLayers"
    ]);
    expect(LAYER_A_PRO_METHODS.map(m => m.method)).toEqual(["setDisplayMode", "getDisplayMode"]);
  });
  it("機能つきのイベントの表は Pro 固有の表に clickText を足したもの。Pro 固有の表は中身を変えない", () => {
    expect(LAYER_A_PRO_EVENTS.map(e => e.event)).toEqual(["modechange", "viewchange"]);
    expect(LAYER_A_FEATURE_EVENTS.map(e => [e.event, e.feature])).toEqual([
      ["modechange", "display-mode"],
      ["viewchange", "display-mode"],
      ["clickText", "text-layer"]
    ]);
    // 旧クラスのイベントの表には足さない
    expect(MAPLAT_APP_EVENTS as readonly string[]).not.toContain("clickText");
  });
  it("featuresOf は text-layer の列を返す", () => {
    expect(featuresOf("core")["text-layer"]).toBe(LAYER_A_FEATURES["text-layer"].core);
  });
});

describe("文字のレイヤー: 定数（見た目・上限）", () => {
  it("上限・既定は契約の値", () => {
    expect(TEXT_LAYER_LIMITS).toEqual({ layers: 64, itemsPerLayer: 5000, items: 10000, textLength: 200, textLines: 8, hiddenIds: 256 });
    expect(TEXT_LAYER_DEFAULTS).toEqual({ color: "#2a2a2a", size: 14, sizeMin: 10, sizeMax: 32 });
    expect(Object.isFrozen(TEXT_LAYER_LIMITS)).toBe(true);
  });
  it("見た目の定数は契約の表のとおり", () => {
    expect(TEXT_LAYER_STYLE).toMatchObject({
      fontWeight: 600,
      strokeColor: "#ffffff",
      strokeWidth: 3.5,
      strokeLineJoin: "round",
      plateColor: "#ffffff",
      plateOpacity: 0.8,
      paddingX: 5,
      paddingY: 7,
      anchorGap: 10,
      dotRadius: 3,
      dotStrokeColor: "#ffffff",
      dotStrokeWidth: 1.5,
      textAlign: "center"
    });
  });
  it("書体の並びは言語で選ぶ（日・簡体・繁体・韓・その他）。lang が無ければ日本語。書体を取りに行く指定は無い", () => {
    expect(textLayerFontStack()).toBe(TEXT_LAYER_FONT_STACKS.ja);
    expect(textLayerFontStack("ja-JP")).toBe(TEXT_LAYER_FONT_STACKS.ja);
    expect(textLayerFontStack("zh-CN")).toBe(TEXT_LAYER_FONT_STACKS["zh-hans"]);
    expect(textLayerFontStack("zh")).toBe(TEXT_LAYER_FONT_STACKS["zh-hans"]);
    expect(textLayerFontStack("zh-Hant")).toBe(TEXT_LAYER_FONT_STACKS["zh-hant"]);
    expect(textLayerFontStack("zh-TW")).toBe(TEXT_LAYER_FONT_STACKS["zh-hant"]);
    expect(textLayerFontStack("ko")).toBe(TEXT_LAYER_FONT_STACKS.ko);
    expect(textLayerFontStack("en")).toBe(TEXT_LAYER_FONT_STACKS.other);
    // 形の合わない lang は、読める先頭の部分で選ぶ。読めなければ「その他」（日本語へ落とさない）
    expect(textLayerFontStack("zh-Hans_CN")).toBe(TEXT_LAYER_FONT_STACKS["zh-hans"]);
    expect(textLayerFontStack("zh-Hant!!")).toBe(TEXT_LAYER_FONT_STACKS["zh-hant"]);
    expect(textLayerFontStack("ko_KR")).toBe(TEXT_LAYER_FONT_STACKS.ko);
    expect(textLayerFontStack("en us")).toBe(TEXT_LAYER_FONT_STACKS.other);
    for (const bad of ["", "x", "english", "!!", "日本語"]) expect(textLayerFontStack(bad), bad).toBe(TEXT_LAYER_FONT_STACKS.other);
    expect(textLayerFontStack("ja_JP")).toBe(TEXT_LAYER_FONT_STACKS.ja);
    for (const stack of Object.values(TEXT_LAYER_FONT_STACKS)) expect(stack).not.toMatch(/https?:|url\(|@font-face/);
    expect(textLayerFont(14, "ko")).toBe(`600 14px ${TEXT_LAYER_FONT_STACKS.ko}`);
  });
});

describe("文字のレイヤー: id と隠す集まりの値", () => {
  it("レイヤーの id は ^[A-Za-z0-9_:.-]{1,64}$", () => {
    for (const ok of ["a", "A_1", "maplat-ui-annotation:x.y", "x".repeat(64)]) expect(isTextLayerId(ok), ok).toBe(true);
    for (const bad of ["", "a b", "a/b", "日本語", "x".repeat(65), "a,b", undefined, null, 1, {}]) {
      expect(isTextLayerId(bad), String(bad)).toBe(false);
    }
  });
  it("隠す集まりは「,」でつないだ文字列。合わない id と重複は除く", () => {
    expect(parseHiddenTextLayers("a,b, c ,a,,bad id,x/y")).toEqual(["a", "b", "c"]);
    expect(parseHiddenTextLayers("")).toEqual([]);
    expect(parseHiddenTextLayers(undefined)).toEqual([]);
    expect(parseHiddenTextLayers(5)).toEqual([]);
    expect(TEXT_LAYER_LIMITS.hiddenIds).toBe(256);
    expect(formatHiddenTextLayers(new Set(["a", "b"]))).toBe("a,b");
    expect(formatHiddenTextLayers([])).toBe("");
  });
  it("隠す集まりの読み取りは上限（256）で打ち切り、長い文字列は読む前に切る（件数に比例する）", () => {
    const many = Array.from({ length: 60000 }, (_, i) => `id${i}`).join(",");
    const read = readHiddenTextLayers(many);
    expect(read.ids).toHaveLength(256);
    expect(read.ids[0]).toBe("id0");
    expect(read.ids[255]).toBe("id255");
    expect(read.dropped).toBe(true);
    // 重複だらけの長い文字列も、読む長さで切られる（2 乗にならない: 60,000 件が上限の件数分の仕事で済む）
    const dup = readHiddenTextLayers(Array.from({ length: 60000 }, (_, i) => `d${i % 50}`).join(","));
    expect(dup.ids).toHaveLength(50);
    // 上限ちょうどは捨てた扱いにしない
    expect(readHiddenTextLayers(Array.from({ length: 256 }, (_, i) => `k${i}`).join(",")).dropped).toBe(false);
    expect(parseHiddenTextLayers(many)).toHaveLength(256);
    // 途中で切れた最後の id は読まない
    const cut = readHiddenTextLayers(`${"a".repeat(64)},${"b".repeat(40000)}`);
    expect(cut.ids).toEqual(["a".repeat(64)]);
  });
  it("拡大の範囲の比べは両端を含み、許し（TEXT_LAYER_ZOOM_EPSILON）を持つ", () => {
    expect(textLayerZoomInRange({}, 5)).toBe(true);
    expect(textLayerZoomInRange({ minZoom: 5 }, 5)).toBe(true);
    expect(textLayerZoomInRange({ minZoom: 5 }, 5 - TEXT_LAYER_ZOOM_EPSILON / 2)).toBe(true);
    expect(textLayerZoomInRange({ minZoom: 5 }, 4.99)).toBe(false);
    expect(textLayerZoomInRange({ maxZoom: 9 }, 9 + TEXT_LAYER_ZOOM_EPSILON / 2)).toBe(true);
    expect(textLayerZoomInRange({ maxZoom: 9 }, 9.01)).toBe(false);
  });
  it("clickText の detail は { layer, id }", () => {
    expect(isTextClickDetail({ layer: "a", id: "b" })).toBe(true);
    for (const bad of [null, undefined, "a", { layer: "a" }, { layer: 1, id: "b" }]) expect(isTextClickDetail(bad)).toBe(false);
  });
});

describe("文字のレイヤー: normalizeTextLayerSpec（信頼できない入力の写し）", () => {
  it("正しい形は写しになり、既定の色・大きさが入る。写しは凍結され、呼び手の値は変えない", () => {
    const input = { items: [item("あ", { id: "k", minZoom: 3, maxZoom: 9, clickable: true }), item("い")], minZoom: 1, maxZoom: 20 };
    const before = JSON.stringify(input);
    const out = normalizeTextLayerSpec("L", input)!;
    expect(JSON.stringify(input)).toBe(before);
    expect(out.report).toEqual({ malformed: 0, duplicated: 0, overLimit: 0, truncated: 0 });
    expect(out.hide).toBe(false);
    const layer = out.layer;
    expect(layer).toMatchObject({ id: "L", color: "#2a2a2a", size: 14, minZoom: 1, maxZoom: 20 });
    expect(layer.mapID).toBeUndefined();
    expect(layer.lang).toBeUndefined();
    expect(layer.items[0]).toEqual({ id: "k", text: "あ", lnglat: [139.7, 35.7], minZoom: 3, maxZoom: 9, clickable: true });
    expect(layer.items[1]).toEqual({ id: "1", text: "い", lnglat: [139.7, 35.7], clickable: false });
    expect(Object.isFrozen(layer)).toBe(true);
    expect(Object.isFrozen(layer.items)).toBe(true);
    expect(Object.isFrozen(layer.items[0])).toBe(true);
    // 写しは呼び手の配列と別（後から呼び手が書き換えても写しは変わらない）
    (input.items[0] as { text: string }).text = "changed";
    expect(layer.items[0].text).toBe("あ");
  });
  it("色は #rgb・#rrggbb だけ・大きさは 10〜32 に収める・言語は BCP 47 の形だけ・mapID は空でない文字列だけ", () => {
    const n = (extra: Record<string, unknown>) => normalizeTextLayerSpec("L", { items: [], ...extra })!.layer;
    expect(n({ color: "#abc" }).color).toBe("#abc");
    expect(n({ color: "#AABBCC" }).color).toBe("#AABBCC");
    for (const bad of ["red", "#abcd", "#12", "rgb(0,0,0)", "url(x)", 5, null]) expect(n({ color: bad }).color).toBe("#2a2a2a");
    expect(n({ size: 20 }).size).toBe(20);
    expect(n({ size: 2 }).size).toBe(10);
    expect(n({ size: 1000 }).size).toBe(32);
    for (const bad of ["big", Number.NaN, Number.POSITIVE_INFINITY, null]) expect(n({ size: bad }).size).toBe(14);
    expect(n({ lang: "ja" }).lang).toBe("ja");
    expect(n({ lang: "zh-Hant-TW" }).lang).toBe("zh-Hant-TW");
    expect(n({}).lang).toBeUndefined(); // 省いたときだけ undefined（日本語の並び）
    // 形の合わない lang は、読める先頭の部分だけを残す。読めなければ "und"（その他の並び）
    expect(n({ lang: "zh-Hans_CN" }).lang).toBe("zh-Hans");
    expect(n({ lang: "en us" }).lang).toBe("en");
    for (const bad of ["x", "", 5, null, "english", "!!"]) expect(n({ lang: bad }).lang, String(bad)).toBe("und");
    expect(n({ lang: "x".repeat(100000) }).lang).toBe("und");
    expect(n({ mapID: "m" }).mapID).toBe("m");
    for (const bad of ["", 7, null, "x".repeat(300)]) expect(n({ mapID: bad }).mapID).toBeUndefined();
    expect(n({ minZoom: Number.NaN, maxZoom: "9" }).minZoom).toBeUndefined();
    expect(n({ minZoom: Number.NaN, maxZoom: "9" }).maxZoom).toBeUndefined();
  });
  it("hide は新しく足すときの値として返す（真偽の true だけ）", () => {
    expect(normalizeTextLayerSpec("L", { items: [], hide: true })!.hide).toBe(true);
    expect(normalizeTextLayerSpec("L", { items: [], hide: "true" })!.hide).toBe(false);
  });
  it("形の合わない文字は捨てて数える（文字が空・座標が有限の数でない・x・y なのに mapID が無い・オブジェクトでない）", () => {
    const out = normalizeTextLayerSpec("L", {
      items: [
        item("ok"),
        item(""),
        item("   "),
        { text: "no position" },
        { text: "nan", lnglat: [Number.NaN, 1] },
        { text: "inf", lnglat: [1, Number.POSITIVE_INFINITY] },
        { text: "short", lnglat: [1] },
        { text: "str", lnglat: ["1", "2"] },
        { text: 5, lnglat: [1, 2] },
        { text: "xy without mapID", x: 1, y: 2 },
        { text: "xy with lnglat, without mapID", x: 1, y: 2, lnglat: [1, 2] },
        null,
        undefined,
        5,
        "s",
        [1, 2]
      ]
    })!;
    expect(out.layer.items.map(i => i.text)).toEqual(["ok"]);
    expect(out.report.malformed).toBe(15);
  });
  it("x・y は mapID のあるレイヤーで、両方が有限の数のときだけ（片方だけなら lnglat に頼る）", () => {
    const out = normalizeTextLayerSpec("L", {
      mapID: "old",
      items: [
        { text: "xy", x: 10, y: 20 },
        { text: "zero", x: 0, y: 0 },
        { text: "xy+lnglat", x: 10, y: 20, lnglat: [1, 2] },
        { text: "x only", x: 10, lnglat: [1, 2] },
        { text: "x only, no lnglat", x: 10 },
        { text: "nan y", x: 10, y: Number.NaN },
        { text: "string xy", x: "10", y: "20" }
      ]
    })!;
    expect(out.layer.items.map(i => [i.text, i.x, i.y, i.lnglat])).toEqual([
      ["xy", 10, 20, undefined],
      ["zero", 0, 0, undefined],
      ["xy+lnglat", 10, 20, [1, 2]],
      ["x only", undefined, undefined, [1, 2]]
    ]);
    expect(out.report.malformed).toBe(3);
  });
  it("経度 0・緯度 0・座標 0 も座標として扱う", () => {
    const out = normalizeTextLayerSpec("L", { items: [{ text: "origin", lnglat: [0, 0] }] })!;
    expect(out.layer.items[0].lnglat).toEqual([0, 0]);
  });
  it("文字の id: 文字列はそのまま・有限の数は文字列に・省いたら並びの番号（捨てた分も数える）・形の合わない id の文字は捨てる", () => {
    const out = normalizeTextLayerSpec("L", {
      items: [
        item("a", { id: "x" }),
        item(""),
        item("b"),
        item("c", { id: 7 }),
        item("d", { id: "" }),
        item("e", { id: {} }),
        item("f", { id: "y".repeat(201) }),
        item("g", { id: Number.NaN }),
        item("h", { id: null }),
        item("i", { id: "y".repeat(200) })
      ]
    })!;
    expect(out.layer.items.map(i => i.id)).toEqual(["x", "2", "7", "y".repeat(200)]);
    expect(out.report.malformed).toBe(1 + 5); // 文字が空 1・id の形が合わない 5
    expect(out.report.duplicated).toBe(0);
  });
  it("文字の id: レイヤーの中で先のものと重なる id の文字は捨てて数える（黙って番号に替えない）。別のレイヤーとは重ならない", () => {
    const out = normalizeTextLayerSpec("L", {
      items: [item("a", { id: "k" }), item("b", { id: "k" }), item("c", { id: 2 }), item("d", { id: "2" }), item("e"), item("f", { id: "4" })]
    })!;
    // 並びの番号 4 の "e" が先に居るので、後の id "4" の f が捨てられる
    expect(out.layer.items.map(i => [i.id, i.text])).toEqual([["k", "a"], ["2", "c"], ["4", "e"]]);
    expect(out.report.duplicated).toBe(3);
    const again = normalizeTextLayerSpec("M", { items: [item("a", { id: "k" })] })!;
    expect(again.layer.items[0].id).toBe("k");
  });
  it("改行の表記を \\n にそろえ、文字数（200）・行数（8）の上限で切る（件数は変わらない）", () => {
    const long = "あ".repeat(250);
    const many = Array.from({ length: 12 }, (_, i) => `l${i}`).join("\r\n");
    const out = normalizeTextLayerSpec("L", { items: [item("a\r\nb\rc"), item(long), item(many), item("😀".repeat(201))] })!;
    expect(out.layer.items[0].text).toBe("a\nb\nc");
    expect(Array.from(out.layer.items[1].text)).toHaveLength(200);
    expect(out.layer.items[2].text.split("\n")).toHaveLength(8);
    expect(Array.from(out.layer.items[3].text)).toHaveLength(200); // サロゲートペアを割らない
    expect(out.report.truncated).toBe(3);
    expect(out.report.malformed).toBe(0);
  });
  it("上限: 1 レイヤー 5,000・全体（呼び手が残りを渡す）。超えた分は数えて捨てる", () => {
    const items = Array.from({ length: 5001 }, (_, i) => item(`t${i}`));
    const a = normalizeTextLayerSpec("L", { items })!;
    expect(a.layer.items).toHaveLength(5000);
    expect(a.report.overLimit).toBe(1);
    const b = normalizeTextLayerSpec("L", { items: items.slice(0, 100) }, 30)!;
    expect(b.layer.items).toHaveLength(30);
    expect(b.report.overLimit).toBe(70);
    const c = normalizeTextLayerSpec("L", { items: items.slice(0, 100) }, 0)!;
    expect(c.layer.items).toHaveLength(0);
    expect(c.report.overLimit).toBe(100);
    // 捨てた文字は上限に数えない
    const mixed = normalizeTextLayerSpec("L", { items: [item(""), item("a"), item(""), item("b")] }, 2)!;
    expect(mixed.layer.items.map(i => i.text)).toEqual(["a", "b"]);
  });
  it("items が配列でなければ空のレイヤー。引数がオブジェクトでなければ null", () => {
    expect(normalizeTextLayerSpec("L", { items: "x" })!.layer.items).toHaveLength(0);
    expect(normalizeTextLayerSpec("L", {})!.layer.items).toHaveLength(0);
    for (const bad of [null, undefined, 1, "s", [], true]) expect(normalizeTextLayerSpec("L", bad)).toBeNull();
  });
  it("凍結した入力・読むと投げる getter でも例外にしない", () => {
    const frozen = Object.freeze({ items: Object.freeze([Object.freeze({ text: "f", lnglat: Object.freeze([1, 2]) })]) });
    expect(normalizeTextLayerSpec("L", frozen)!.layer.items).toHaveLength(1);
    const hostile = {
      get items(): never {
        throw new Error("boom");
      },
      get color(): never {
        throw new Error("boom");
      }
    };
    expect(normalizeTextLayerSpec("L", hostile)!.layer.items).toHaveLength(0);
    const hostileItem = {
      items: [
        {
          get text(): never {
            throw new Error("boom");
          }
        },
        item("ok")
      ]
    };
    const out = normalizeTextLayerSpec("L", hostileItem)!;
    expect(out.layer.items.map(i => i.text)).toEqual(["ok"]);
    expect(out.report.malformed).toBe(1);
  });
  it("プロトタイプ汚染の鍵を持つ入力でも、写しの形は変わらない", () => {
    const polluted = JSON.parse('{"items":[{"text":"p","lnglat":[1,2],"__proto__":{"clickable":true}}],"__proto__":{"color":"#000"}}');
    const out = normalizeTextLayerSpec("L", polluted)!;
    expect(out.layer.color).toBe("#2a2a2a");
    expect(out.layer.items[0].clickable).toBe(false);
    expect(({} as Record<string, unknown>).clickable).toBeUndefined();
  });
});

describe("文字のレイヤー: 要素が持つ登録簿", () => {
  const make = (changes: TextLayerChange[] = []) => {
    const warn = vi.fn();
    const registry = new TextLayerRegistry({ warn, onChange: c => changes.push(c) });
    return { registry, warn, changes };
  };
  const spec = (n: number, extra: Record<string, unknown> = {}) => ({
    items: Array.from({ length: n }, (_, i) => item(`t${i}`)),
    ...extra
  });

  it("足した順に並び、同じ id の置き換えは位置と隠した状態を保つ", () => {
    const { registry } = make();
    registry.set("a", spec(2));
    registry.set("b", spec(1));
    registry.hide("a");
    registry.set("a", spec(5, { hide: false }));
    expect(registry.list()).toEqual([
      { id: "a", hide: true, count: 5 },
      { id: "b", hide: false, count: 1 }
    ]);
    expect(registry.layers.map(l => l.id)).toEqual(["a", "b"]);
  });
  it("hide: true は新しく足すときだけ効く。隠した集まりは state の値になる", () => {
    const { registry, changes } = make();
    registry.set("a", spec(1, { hide: true }));
    registry.set("b", spec(1));
    expect(registry.hiddenValue()).toBe("a");
    expect(changes).toEqual([
      { layers: true, hidden: true },
      { layers: true, hidden: false }
    ]);
    registry.set("b", spec(1, { hide: true })); // 置き換え: 読まない
    expect(registry.list().map(l => l.hide)).toEqual([true, false]);
  });
  it("レイヤーが無い id も隠す集まりに持ち、足した後は隠れて始まる。外すと覚えも消える", () => {
    const { registry } = make();
    registry.hide("later");
    expect(registry.hiddenValue()).toBe("later");
    registry.set("later", spec(1));
    expect(registry.list()).toEqual([{ id: "later", hide: true, count: 1 }]);
    expect(registry.remove("later")).toBe(true);
    expect(registry.hiddenValue()).toBe("");
    registry.set("later", spec(1));
    expect(registry.list()[0].hide).toBe(false);
    expect(registry.remove("nope")).toBe(false);
    registry.hide("ghost");
    expect(registry.remove("ghost")).toBe(false);
    expect(registry.hiddenValue()).toBe("");
  });
  it("同じ値への hide・show は通知しない", () => {
    const { registry, changes } = make();
    registry.show("a");
    registry.hide("a");
    registry.hide("a");
    registry.show("a");
    registry.show("a");
    expect(changes).toEqual([
      { layers: false, hidden: true },
      { layers: false, hidden: true }
    ]);
  });
  it("初めの値（復元）は最初の 1 回だけ。呼び手が先に触れた id は呼び手の指定を保つ", () => {
    const { registry, changes } = make();
    registry.set("x", spec(1));
    registry.show("y");
    registry.seed("x,y,z,bad id");
    expect(registry.hiddenValue()).toBe("x,z");
    expect(registry.list()).toEqual([{ id: "x", hide: true, count: 1 }]);
    const n = changes.length;
    registry.show("x");
    registry.seed("x"); // 2 回目は読まない
    expect(registry.hiddenValue()).toBe("z");
    expect(changes.length).toBe(n + 1);
  });
  it("合わない id・形の合わない第 2 引数は、呼び出し 1 回につき 1 回警告して無視する（例外にしない）", () => {
    const { registry, warn } = make();
    registry.set("bad id", spec(1));
    expect(warn).toHaveBeenCalledTimes(1);
    registry.hide("bad id");
    registry.show("bad id");
    expect(registry.remove("bad id")).toBe(false);
    expect(warn).toHaveBeenCalledTimes(4);
    registry.set("a", null);
    expect(warn).toHaveBeenCalledTimes(5);
    expect(registry.list()).toEqual([]);
    expect(registry.hiddenValue()).toBe("");
  });
  it("形の合わない文字・上限超えは、呼び出し 1 回につき 1 回だけ件数を警告する", () => {
    const { registry, warn } = make();
    registry.set("a", { items: [item("ok"), item(""), { text: "x" }, item("y".repeat(300))] });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toMatch(/2 malformed/);
    expect(warn.mock.calls[0][0]).toMatch(/1 text\(s\) cut/);
    registry.set("b", spec(5000));
    registry.set("c", spec(6000));
    expect(registry.list().map(l => l.count)).toEqual([2, 5000, 4998]); // 全体 10,000 から、ほかのレイヤーの分を引いた残り
    registry.set("d", spec(10));
    expect(registry.list()[3]).toEqual({ id: "d", hide: false, count: 0 });
    registry.set("c", spec(10)); // 自分の分は数えない
    expect(registry.list()[2].count).toBe(10);
  });
  it("レイヤーは 64 まで", () => {
    const { registry, warn } = make();
    for (let i = 0; i < 65; i++) registry.set(`l${i}`, spec(1));
    expect(registry.list()).toHaveLength(64);
    expect(warn).toHaveBeenCalledTimes(1);
    registry.set("l0", spec(2)); // 置き換えは数に入れない
    expect(registry.list()[0].count).toBe(2);
  });
  it("読み取りで例外が出る入力（添字の getter・取り消した Proxy・length が投げる Proxy）は、警告して無視し、前の中身を残す", () => {
    const { registry, warn } = make();
    registry.set("keep", spec(2));
    const boom = () => {
      throw new Error("boom");
    };
    const itemsGetter = [item("ok")];
    Object.defineProperty(itemsGetter, 0, { get: boom });
    const lnglatGetter = [0, 0];
    Object.defineProperty(lnglatGetter, 0, { get: boom });
    const revoked = Proxy.revocable({}, {});
    revoked.revoke();
    const lengthThrows = new Proxy([1, 2], { get: (t, k, r) => (k === "length" ? boom() : Reflect.get(t, k, r)) });
    const bad: unknown[] = [
      { items: itemsGetter },
      { items: [{ text: "x", lnglat: lnglatGetter }] },
      { items: [revoked.proxy] },
      revoked.proxy,
      { items: [{ text: "x", lnglat: lengthThrows }] },
      { items: lengthThrows }
    ];
    for (const input of bad) {
      warn.mockClear();
      expect(() => registry.set("keep", input)).not.toThrow();
      expect(warn).toHaveBeenCalledTimes(1);
    }
    expect(registry.list()).toEqual([{ id: "keep", hide: false, count: 2 }]);
    // 新しい id でも、足されない
    registry.set("fresh", { items: itemsGetter });
    expect(registry.list().map(l => l.id)).toEqual(["keep"]);
  });
  it("極端に長い文字（1 千万字・行も多い）も、上限の数倍で切ってから分ける", () => {
    const huge = "あ".repeat(10_000_000);
    const lines = "x\n".repeat(2_000_000);
    const out = normalizeTextLayerSpec("L", { items: [item(huge), item(lines)] })!;
    expect(Array.from(out.layer.items[0].text)).toHaveLength(200);
    expect(out.layer.items[1].text.split("\n")).toHaveLength(8);
    expect(out.report.truncated).toBe(2);
  });
  it("隠せる id は 256 件まで。先に隠したものを残し、超えた分は 1 回だけ警告する（hide・hide: true・復元の値のどれでも）", () => {
    const { registry, warn } = make();
    for (let i = 0; i < 300; i++) registry.hide(`h${i}`);
    expect(registry.hiddenIds().size).toBe(256);
    expect(registry.hiddenIds().has("h0")).toBe(true);
    expect(registry.hiddenIds().has("h255")).toBe(true);
    expect(registry.hiddenIds().has("h256")).toBe(false);
    expect(warn).toHaveBeenCalledTimes(1);
    // 満杯のとき hide: true で足すと、足されるが隠れない
    registry.set("late", spec(1, { hide: true }));
    expect(registry.list()[0]).toEqual({ id: "late", hide: false, count: 1 });
    expect(warn).toHaveBeenCalledTimes(1); // 2 回目以降は黙って捨てる
    // 1 つ見せれば、また隠せる
    registry.show("h0");
    registry.hide("late");
    expect(registry.hiddenIds().has("late")).toBe(true);
  });
  it("復元の値（60,000 件）は上限で打ち切って読み、1 回だけ警告する", () => {
    const { registry, warn } = make();
    registry.seed(Array.from({ length: 60000 }, (_, i) => `s${i}`).join(","));
    expect(registry.hiddenIds().size).toBe(256);
    expect(registry.hiddenIds().has("s0")).toBe(true);
    expect(warn).toHaveBeenCalledTimes(1);
  });
  it("隠した状態を出す必要（hasHiddenState）: 一度も隠していなければ偽、一度でも隠したら（全部戻した後も）真", () => {
    const { registry } = make();
    expect(registry.hasHiddenState).toBe(false);
    registry.set("a", spec(1));
    registry.show("a");
    expect(registry.hasHiddenState).toBe(false);
    registry.hide("a");
    expect(registry.hasHiddenState).toBe(true);
    registry.show("a");
    expect(registry.hasHidden).toBe(false);
    expect(registry.hasHiddenState).toBe(true);
    expect(registry.hiddenValue()).toBe("");
    // 復元の値で隠した場合も真
    const other = make().registry;
    other.seed("x");
    expect(other.hasHiddenState).toBe(true);
  });
  it("list の結果を書き換えても登録簿は変わらない", () => {
    const { registry } = make();
    registry.set("a", spec(1));
    const list = registry.list();
    list[0].hide = true;
    list.pop();
    expect(registry.list()).toEqual([{ id: "a", hide: false, count: 1 }]);
    registry.hiddenIds().add("a");
    expect(registry.hiddenValue()).toBe("");
  });
});
