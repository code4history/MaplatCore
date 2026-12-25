// 模擬の層 A（src/conformance/mock-layer-a.ts）に、層 A の適合テスト群（src/conformance/layer-a.ts）を流す。
// 模擬が層 A の公開面を満たすことと、群が公開面だけで書けていることの確認。
// 実物の Core の要素には実ブラウザで同じ群を流す（e2e/wc-conformance.spec.ts）。
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  runLayerAConformance,
  createLayerAConformanceCases,
  defineMockMaplatApp,
  getMockLayerAController,
  getMockExtraAttributions
} from "../src/conformance";
import {
  featuresOf,
  MAPLAT_APP_METHODS,
  ELEMENT_OWN_METHODS,
  LAYER_A_FEATURE_METHODS,
  LAYER_A_FEATURE_NAMES,
  LAYER_A_PRO_METHODS,
  MaplatAppElementBase
} from "../src/common";

const SETTING = {
  appName: "conformance",
  homePosition: [141.15, 39.7],
  defaultZoom: 14,
  startFrom: "old",
  sources: [
    {
      mapID: "old",
      label: "古地図",
      isOldMap: true,
      envelope: [
        [141.1, 39.65],
        [141.2, 39.65],
        [141.2, 39.75],
        [141.1, 39.75]
      ],
      meta: { title: "古地図", license: "CC BY" },
      // タイルキャッシュを持つ地図（total の検査を、模擬の固定データでも通す）
      cacheEnable: true,
      tileCacheTotal: 48
    },
    { mapID: "broken", usable: false },
    "gsi",
    "osm"
  ]
};

const fixture = {
  properties: { setting: SETTING },
  initialMapId: "old",
  otherMapId: "gsi",
  envelopeMapId: "old"
};

// 実装名 "core" の列で（Core と同じ機能表）
runLayerAConformance(
  {
    implementation: "core",
    register: () => defineMockMaplatApp("maplat-app"),
    fixture,
    timeout: 5000
  },
  { describe, it }
);

// display-mode を持つ模擬（有償版の列）。Pro 固有メソッドが「在る」側の分岐を通す
runLayerAConformance(
  {
    implementation: "core-pro",
    tagName: "maplat-app-pro-mock",
    register: () => defineMockMaplatApp("maplat-app-pro-mock", { implementation: "core-pro" }),
    fixture,
    timeout: 5000
  },
  { describe, it }
);

// text-layer（文字のレイヤー）を真にした模擬。jsdom で流せる検査を実際に通す。
// 機能表の Core の列が text-layer を偽にしている間も、口と適合テストは模擬で確かめる。clickText の検査は
// 実ブラウザの寸法が要るので e2e/wc-conformance.spec.ts の模擬で流す
runLayerAConformance(
  {
    implementation: "core",
    tagName: "maplat-app-text-mock",
    register: () => defineMockMaplatApp("maplat-app-text-mock", { features: { "text-layer": true } }),
    fixture,
    expectedFeatures: { ...featuresOf("core"), "text-layer": true },
    timeout: 5000
  },
  { describe, it }
);

// icon-animation（動くピン）を真にした有償版の列の模擬。決まり方・形の検査が、Core の列でなくても通ることを確かめる
runLayerAConformance(
  {
    implementation: "core-pro",
    tagName: "maplat-app-anim-mock",
    register: () => defineMockMaplatApp("maplat-app-anim-mock", { implementation: "core-pro", features: { "icon-animation": true } }),
    fixture,
    expectedFeatures: { ...featuresOf("core-pro"), "icon-animation": true },
    timeout: 5000
  },
  { describe, it }
);

describe("模擬の層 A: 文字のレイヤーの隠した状態の保存", () => {
  it("restoreSession で隠した分を、外している間に見せても、付け直すと保存の値が追いつく", async () => {
    const keys = ["epoch", "hideTextLayer"];
    const saved = keys.map(k => [k, localStorage.getItem(k)] as const);
    try {
      localStorage.setItem("epoch", `${Math.floor(Date.now() / 1000)}`);
      localStorage.setItem("hideTextLayer", "x");
      defineMockMaplatApp("maplat-app-text-session", { features: { "text-layer": true } });
      const el = document.createElement("maplat-app-text-session") as any;
      el.setting = SETTING;
      el.setAttribute("restore-session", "");
      document.body.appendChild(el);
      await el.ready;
      expect(el.state.hideTextLayer).toBe("x");
      el.remove();
      el.showTextLayer("x");
      document.body.appendChild(el);
      await el.ready;
      expect(el.state.hideTextLayer).toBe("");
      expect(localStorage.getItem("hideTextLayer")).toBe("");
      el.remove();
    } finally {
      for (const [k, v] of saved) {
        if (v === null) localStorage.removeItem(k);
        else localStorage.setItem(k, v);
      }
    }
  });
});

describe("模擬の層 A: 公開面以外を持たない", () => {
  it("内部への逃げ道（app・mapObject・from・cacheHash・stateBuffer）を持たず、子の DOM も見えない", async () => {
    defineMockMaplatApp("maplat-app");
    const el = document.createElement("maplat-app") as any;
    el.setting = SETTING;
    document.body.appendChild(el);
    await el.ready;
    for (const name of ["app", "mapObject", "from", "cacheHash", "stateBuffer", "mapDivDocument", "core"]) {
      expect(name in el, name).toBe(false);
    }
    expect(el.shadowRoot).toBeNull();
    expect(el.children.length).toBe(0);
    expect(el.currentMapId).toBe("old");
  });

  it("機能つきのメソッドは、機能が真の模擬にだけ在る（attribution-extras の出し入れ）", () => {
    // 既定（Core の列）: attribution-extras は真、display-mode は偽
    defineMockMaplatApp("maplat-app");
    const core = document.createElement("maplat-app") as any;
    expect(core.supports("attribution-extras")).toBe(true);
    expect(typeof core.setExtraAttributions).toBe("function");
    expect(typeof core.setDisplayMode).toBe("undefined");
    expect(typeof core.getDisplayMode).toBe("undefined");
    // 有償版の列: attribution-extras も display-mode も真なので、どちらのメソッドも在る
    defineMockMaplatApp("maplat-app-pro-mock", { implementation: "core-pro" });
    const pro = document.createElement("maplat-app-pro-mock") as any;
    expect(pro.supports("attribution-extras")).toBe(true);
    expect(typeof pro.setExtraAttributions).toBe("function");
    expect(typeof pro.setDisplayMode).toBe("function");
    // 上書きで出し入れできる
    defineMockMaplatApp("maplat-app-no-extras", { features: { "attribution-extras": false } });
    const off = document.createElement("maplat-app-no-extras") as any;
    expect(off.supports("attribution-extras")).toBe(false);
    expect("setExtraAttributions" in off).toBe(false);
    defineMockMaplatApp("maplat-app-pro-no-extras", { implementation: "core-pro", features: { "attribution-extras": false } });
    const proOff = document.createElement("maplat-app-pro-no-extras") as any;
    expect(proOff.supports("attribution-extras")).toBe(false);
    expect("setExtraAttributions" in proOff).toBe(false);
    expect(typeof proOff.setDisplayMode).toBe("function");
  });

  it("模擬の setExtraAttributions は owner ごとに置き換えた結果を控える（地図を作る前でも）", () => {
    defineMockMaplatApp("maplat-app");
    const el = document.createElement("maplat-app") as any;
    expect(getMockExtraAttributions(el)).toEqual({});
    el.setExtraAttributions("ui", ["A", "B"]);
    el.setExtraAttributions("page", ["C"]);
    el.setExtraAttributions("ui", ["D", 1, null]);
    expect(getMockExtraAttributions(el)).toEqual({ ui: ["D"], page: ["C"] });
    el.setExtraAttributions("page", []);
    el.setExtraAttributions("ui", "not an array");
    expect(getMockExtraAttributions(el)).toEqual({});
  });

  it("文字のレイヤーの 5 つのメソッドは、text-layer が真の模擬にだけ在る（旧クラスの一覧には出ない）", () => {
    defineMockMaplatApp("maplat-app-text-on", { features: { "text-layer": true } });
    const on = document.createElement("maplat-app-text-on") as any;
    expect(on.supports("text-layer")).toBe(true);
    for (const name of ["setTextLayer", "removeTextLayer", "showTextLayer", "hideTextLayer", "listTextLayers"]) {
      expect(typeof on[name], name).toBe("function");
    }
    defineMockMaplatApp("maplat-app-text-off", { features: { "text-layer": false } });
    const off = document.createElement("maplat-app-text-off") as any;
    expect(off.supports("text-layer")).toBe(false);
    for (const name of ["setTextLayer", "removeTextLayer", "showTextLayer", "hideTextLayer", "listTextLayers"]) {
      expect(name in off, name).toBe(false);
    }
    // 旧クラスと同じ 46 のメソッドの表には入れない
    expect(MAPLAT_APP_METHODS).not.toContain("setTextLayer");
    expect(LAYER_A_FEATURE_METHODS.filter(m => m.feature === "text-layer").map(m => m.method)).toEqual([
      "setTextLayer",
      "removeTextLayer",
      "showTextLayer",
      "hideTextLayer",
      "listTextLayers"
    ]);
  });

  it("模擬の文字のクリック: 押せる文字は clickText だけ・ピンが先・押せない文字と隠した文字は clickMap", async () => {
    defineMockMaplatApp("maplat-app-text-click", { features: { "text-layer": true } });
    const el = document.createElement("maplat-app-text-click") as any;
    el.setting = SETTING;
    // jsdom は寸法を持たないので、要素の箱を 480×360 に見せる
    el.getBoundingClientRect = () => ({ left: 0, top: 0, right: 480, bottom: 360, width: 480, height: 360, x: 0, y: 0, toJSON: () => ({}) });
    document.body.appendChild(el);
    await el.ready;
    const ctl = getMockLayerAController(el)!;
    const center = ctl.pixelToLngLat(240, 180)!;
    const log: string[] = [];
    for (const type of ["clickText", "clickMap", "clickMarker"]) {
      el.addEventListener(type, (e: CustomEvent) => log.push(type + (type === "clickText" ? `:${e.detail.layer}/${e.detail.id}` : "")));
    }
    const place = (clickable: boolean) =>
      el.setTextLayer("t", { items: [{ id: "x", text: "押す", lnglat: [center.longitude, center.latitude], clickable }] });
    place(true);
    ctl.tapAt(240, 180 - 22);
    expect(log).toEqual(["clickText:t/x"]);
    // 箱の外（地点の真下・箱の上）は clickMap
    log.length = 0;
    ctl.tapAt(240, 180 + 5);
    ctl.tapAt(240, 180 - 80);
    expect(log).toEqual(["clickMap", "clickMap"]);
    // 押せない文字・隠した文字は無いものとして clickMap
    log.length = 0;
    place(false);
    ctl.tapAt(240, 180 - 22);
    place(true);
    el.hideTextLayer("t");
    ctl.tapAt(240, 180 - 22);
    expect(log).toEqual(["clickMap", "clickMap"]);
    // 見せると clickText。拡大の範囲の外・ほかの地図に結んだレイヤーは当たらない
    log.length = 0;
    el.showTextLayer("t");
    ctl.tapAt(240, 180 - 22);
    el.setTextLayer("t", { items: [{ id: "x", text: "押す", lnglat: [center.longitude, center.latitude], clickable: true, minZoom: 30 }] });
    ctl.tapAt(240, 180 - 22);
    el.setTextLayer("t", { mapID: "gsi", items: [{ id: "x", text: "押す", lnglat: [center.longitude, center.latitude], clickable: true }] });
    ctl.tapAt(240, 180 - 22);
    expect(log).toEqual(["clickText:t/x", "clickMap", "clickMap"]);
    // ピンに当たれば clickMarker だけ（文字より先）
    log.length = 0;
    place(true);
    el.addMarker({ name: "pin", lnglat: [center.longitude, center.latitude] }, "main");
    ctl.tapAt(240, 180 - 12);
    expect(log).toEqual(["clickMarker"]);
  });

  it("supports() の答えを切り替えられ、display-mode を真にすると Pro 固有メソッドと modechange が付く", async () => {
    defineMockMaplatApp("maplat-app-dm", { features: { "display-mode": true } });
    const el = document.createElement("maplat-app-dm") as any;
    expect(el.supports("display-mode")).toBe(true);
    expect(el.supports("mapbox")).toBe(featuresOf("core").mapbox);
    el.setting = SETTING;
    el.setAttribute("display-mode", "map-warp");
    document.body.appendChild(el);
    await el.ready;
    expect(el.getDisplayMode()).toBe("map-warp");
    const modes: string[] = [];
    el.addEventListener("modechange", (e: CustomEvent) => modes.push(e.detail.mode));
    let attrAtEvent: string | null = null;
    el.addEventListener("modechange", () => (attrAtEvent = el.getAttribute("display-mode")), { once: true });
    await el.setDisplayMode("maplat");
    expect(el.getDisplayMode()).toBe("maplat");
    // 内部の操作で変わった表示モードは display-mode へ書き戻す。modechange のリスナから新しい値が読める
    expect(el.getAttribute("display-mode")).toBe("maplat");
    expect(el.displayMode).toBe("maplat");
    expect(attrAtEvent).toBe("maplat");
    await new Promise(r => setTimeout(r, 0));
    expect(modes).toEqual(["maplat"]); // 書き戻しで二重に切り替えない
    el.displayMode = "map-warp"; // 属性・プロパティは (ii)
    await new Promise(r => setTimeout(r, 0));
    expect(modes).toEqual(["maplat", "map-warp"]);
    // 書き戻しの後に元の値を属性へ書くと戻せる
    await el.setDisplayMode("maplat");
    expect(el.getAttribute("display-mode")).toBe("maplat");
    el.setAttribute("display-mode", "map-warp");
    await new Promise(r => setTimeout(r, 0));
    expect(el.getDisplayMode()).toBe("map-warp");
    expect(modes).toEqual(["maplat", "map-warp", "maplat", "map-warp"]);
    // 付け直しても今の表示モードのまま
    await el.setDisplayMode("maplat");
    el.remove();
    await new Promise(r => setTimeout(r, 10));
    document.body.appendChild(el);
    await el.ready;
    await new Promise(r => setTimeout(r, 0));
    expect(el.getDisplayMode()).toBe("maplat");
  });

  it("本物と同じく、main の POI に id・namespaceID を振り、addPoiLayer の icon を保つ（実装確認 5）", async () => {
    defineMockMaplatApp("maplat-app");
    const el = document.createElement("maplat-app") as any;
    el.setting = { ...SETTING, pois: [{ name: "p", lnglat: [141.15, 39.7] }, { id: "given", name: "q", lng: 141.1, lat: 39.6 }] };
    document.body.appendChild(el);
    await el.ready;
    const [main] = el.listPoiLayers();
    expect(main.namespaceID).toBe("main");
    expect(main.name).toBe("conformance"); // Core と同じくアプリの appName
    expect(main.pois.map((p: any) => [p.id, p.namespaceID])).toEqual([
      ["main_0", "main_0"],
      ["given", "given"]
    ]);
    expect(main.pois[1].lnglat).toEqual([141.1, 39.6]);
    expect("lng" in main.pois[1]).toBe(false);
    el.addPoiLayer("spots", { name: "Spots", icon: "img/spot.png", selectedIcon: "img/spot_s.png", pois: [{ name: "s" }] });
    const spots = el.getPoiLayer("spots");
    expect([spots.icon, spots.selectedIcon, spots.pois[0].namespaceID]).toEqual(["img/spot.png", "img/spot_s.png", "spots_0"]);
    expect(el.addMarker({ name: "added", lnglat: [0, 0] }, "spots")).toBe("spots_1");
    expect(el.listPoiLayers(false, true).map((l: any) => l.namespaceID)).toEqual(["main", "spots"]);
    el.hidePoiLayer("spots");
    expect(el.listPoiLayers(true).map((l: any) => l.namespaceID)).toEqual(["spots"]);
    expect(el.getDefaultPinIcon()).toMatch(/^data:image\/svg\+xml/);
    expect(el.getDefaultPinIcon(true)).not.toBe(el.getDefaultPinIcon());
  });

  it("試験から中身のイベントを起こせる（getMockLayerAController）", async () => {
    defineMockMaplatApp("maplat-app");
    const el = document.createElement("maplat-app") as any;
    expect(getMockLayerAController(el)).toBeNull();
    el.setting = SETTING;
    document.body.appendChild(el);
    await el.ready;
    const ctl = getMockLayerAController(el)!;
    const got = vi.fn();
    el.addEventListener("outOfMap", got);
    ctl.fire("outOfMap", {});
    expect(got).toHaveBeenCalledTimes(1);
    const gps: unknown[] = [];
    el.addEventListener("gpsEnabledChanged", (e: CustomEvent) => gps.push(e.detail));
    el.handleGPS(true);
    ctl.setGpsEnabledInternally(false);
    expect(gps).toEqual([{ enabled: true }, { enabled: false }]);
    el.setEnvelopes([{ mapID: "old", stroke: { color: "#f00" } }]);
    expect(ctl.envelopes).toEqual([{ mapID: "old", stroke: { color: "#f00" } }]);
  });
});

describe("模擬の層 A: 線・面の登録簿（#91）", () => {
  // 適合テスト群は要素の公開面（メソッドの戻り値と clear の絞り込み）だけで書くので、一覧の並びと
  // stroke → style の正規化は公開面から読めない。模擬の中身が Core と同じ結果を返すことは、ここで見る。
  it("id・置き換えは末尾・stroke → style の正規化・呼び手の data を変えない（Core と同じ）", async () => {
    defineMockMaplatApp("maplat-app");
    const el = document.createElement("maplat-app") as any;
    el.setting = SETTING;
    document.body.appendChild(el);
    await el.ready;
    const ctl = getMockLayerAController(el)!;
    const stroke = { color: "#ff0000", width: 2 };
    const lineData: any = { lnglats: [[141.15, 39.7], [141.16, 39.71]], stroke };
    const a = el.addLine(lineData);
    const b = el.addVector({ type: "Polygon", lnglats: [[141.14, 39.69], [141.16, 39.69], [141.16, 39.71], [141.14, 39.69]] });
    const c = el.addVector({ lnglats: [[141.15, 39.7], [141.17, 39.72]] }); // type を省くと線
    expect([typeof a, typeof b, typeof c]).toEqual(["string", "string", "string"]);
    expect(new Set([a, b, c]).size).toBe(3);
    // type を省いた addVector は登録簿でも線として数える（data 自体には type を書かない）
    expect(ctl.vectors.map(v => v.type)).toEqual(["Line", "Polygon", undefined]);
    // addLine は写しに stroke を style.stroke へ正規化し、呼び手の data は変えない
    expect(ctl.vectors[0].style).toEqual({ stroke });
    expect(lineData.type).toBeUndefined();
    expect(lineData.style).toBeUndefined();
    // 既にある id で足すと置き換わり、末尾（描画では最前面）へ移る: a・b・c の後に a を置き換えると b・c・a
    expect(el.addLine({ id: a, lnglats: [[141.17, 39.72], [141.18, 39.73]], stroke })).toBe(a);
    expect(ctl.vectors.map(v => v.type)).toEqual(["Polygon", undefined, "Line"]);
    expect(ctl.vectors.map(v => v.lnglats[0])).toEqual([
      [141.14, 39.69],
      [141.15, 39.7],
      [141.17, 39.72]
    ]);
    expect(el.removeVector(a)).toBe(true);
    expect(el.removeVector(a)).toBe(false);
    expect(el.removeLine(b)).toBe(true);
    el.clearVector();
    expect(ctl.vectors).toEqual([]);
  });
});

// 模擬を本物の Core に揃えた 2 件（タイルキャッシュの統計の total・
// restoreSession の hideMarker）の中身を、模擬の設定を直接与えて確かめる。適合テスト群は
// 公開面だけを使うので値までは見られない（total が数であること・initialRestore に載ることだけを見る）。
describe("模擬の層 A: タイルキャッシュの統計の total", () => {
  it("設定の tileCacheTotal を total として返し、総数が分からない地図は total を載せず、キャッシュを持たない地図は {}", async () => {
    defineMockMaplatApp("maplat-app");
    const el = document.createElement("maplat-app") as any;
    el.setting = {
      ...SETTING,
      sources: [
        { mapID: "cached", cacheEnable: true, tileCacheTotal: 48 },
        { mapID: "no-total", cacheEnable: true },
        { mapID: "plain" },
        "gsi"
      ]
    };
    document.body.appendChild(el);
    await el.ready;
    expect(await el.getMapTileCacheStatsAsync("cached")).toEqual({ size: 0, count: 0, total: 48 });
    expect(await el.getMapTileCacheStatsAsync("no-total")).toEqual({ size: 0, count: 0 });
    expect(await el.getMapTileCacheStatsAsync("plain")).toEqual({});
    expect(await el.getMapTileCacheStatsAsync()).toEqual({}); // 表示中の地図（sources の最後の gsi）はキャッシュを持たない
    expect(await el.getMapTileCacheSizeAsync("cached")).toBe(0);
  });
});

describe("模擬の層 A: restoreSession の読み取り", () => {
  const KEYS = ["epoch", "mapID", "sourceID", "x", "y", "zoom", "rotation", "transparency", "hideMarker", "hideLayer", "backgroundID", "backID"];
  let saved: Array<[string, string | null]> = [];
  beforeEach(() => {
    defineMockMaplatApp("maplat-app");
    saved = KEYS.map(k => [k, localStorage.getItem(k)]);
    for (const k of KEYS) localStorage.removeItem(k);
  });
  afterEach(() => {
    for (const [k, v] of saved) {
      if (v === null) localStorage.removeItem(k);
      else localStorage.setItem(k, v);
    }
  });

  it("本物の Core と同じく、hideMarker・hideLayer・backgroundID（sourceID・backID への落とし込みも）を読む", async () => {
    localStorage.setItem("epoch", `${Math.floor(Date.now() / 1000)}`);
    localStorage.setItem("sourceID", "old"); // mapID が無ければ sourceID
    localStorage.setItem("x", "1");
    localStorage.setItem("y", "2");
    localStorage.setItem("zoom", "3");
    localStorage.setItem("rotation", "0");
    localStorage.setItem("transparency", "40");
    localStorage.setItem("hideMarker", "1");
    localStorage.setItem("hideLayer", "main");
    localStorage.setItem("backID", "gsi"); // backgroundID が無ければ backID
    const el = document.createElement("maplat-app") as any;
    el.setting = SETTING;
    el.setAttribute("restore-session", "");
    document.body.appendChild(el);
    await el.ready;
    expect(el.initialRestore.mapID).toBe("old");
    expect(el.initialRestore.backgroundID).toBe("gsi");
    // position・transparency・hideMarker は本物と同じく、無ければ 0 で載る（ここでは全部ある）
    expect(el.initialRestore.position).toEqual({ x: 1, y: 2, zoom: 3, rotation: 0 });
    expect(el.initialRestore.transparency).toBe(40);
    expect(el.initialRestore.hideMarker).toBe(1); // parseInt（文字列ではない）
    expect(el.initialRestore.hideLayer).toBe("main");
    // 読んだ hideMarker・hideLayer が起動時に当たる（本物の Core と同じ）
    expect(el.state.hideMarker).toBe(1);
    expect(el.listPoiLayers(true).map((l: any) => l.namespaceID)).toEqual(["main"]);
  });

  it("hideMarker が保存されていなければ 0（number）で、hideLayer は載らない", async () => {
    localStorage.setItem("epoch", `${Math.floor(Date.now() / 1000)}`);
    localStorage.setItem("mapID", "old");
    const el = document.createElement("maplat-app") as any;
    el.setting = SETTING;
    el.setAttribute("restore-session", "");
    document.body.appendChild(el);
    await el.ready;
    expect(el.initialRestore.mapID).toBe("old");
    expect(el.initialRestore.hideMarker).toBe(0);
    expect(el.initialRestore.hideLayer).toBeUndefined();
    // 保存が無い position・transparency も本物と同じく 0 で載る（メルカトル原点に当たる）
    expect(el.initialRestore.position).toEqual({ x: 0, y: 0, zoom: 0, rotation: 0 });
    expect(el.initialRestore.transparency).toBe(0);
  });
});

describe("適合テスト群の形", () => {
  it("群の名前は決められた一覧のとおりで、名前は重ならない", () => {
    const cases = createLayerAConformanceCases({
      implementation: "core",
      register: () => undefined,
      fixture
    });
    expect(new Set(cases.map(c => c.group))).toEqual(
      new Set(["A-形", "A-同期", "A-優先", "A-起動後", "A-メソッド", "A-互換", "A-ベクター", "A-イベント", "A-機能", "A-破棄", "A-文字"])
    );
    expect(new Set(cases.map(c => c.name)).size).toBe(cases.length);
    // 件数の下限（#91 の A-ベクター 6 件と、模擬の修正 2 件を含む）。
    // layout の 2 件を足すと e2e の下限 53
    expect(cases.length).toBeGreaterThanOrEqual(51);
    // 実ブラウザ（layout）でだけ足す群がある
    const withLayout = createLayerAConformanceCases({
      implementation: "core",
      register: () => undefined,
      fixture,
      capabilities: { layout: true }
    });
    // 既定の箱の寸法と、マーカーのクリック（clickMarker → clickMarkers）と、動くピンの押下（icon-animation）と、文字のクリック（clickText）
    expect(withLayout.length).toBe(cases.length + 4);
    // clickText の検査は、まだ出さない実装のために省ける
    const noTextClick = createLayerAConformanceCases({
      implementation: "core",
      register: () => undefined,
      fixture,
      capabilities: { layout: true, textClick: false }
    });
    expect(noTextClick.length).toBe(cases.length + 3);
  });

  it("light DOM の検査は、text-layer が偽でも真でも流れる（shadowRoot を持つ要素は不合格になる）", async () => {
    for (const [tag, features] of [
      ["maplat-app-open-shadow-off", { "text-layer": false }],
      ["maplat-app-open-shadow-on", { "text-layer": true }]
    ] as const) {
      defineMockMaplatApp(tag, { features });
      // shadowRoot を持つ（light DOM でない）要素にする
      Object.defineProperty(customElements.get(tag)!.prototype, "shadowRoot", {
        configurable: true,
        get() {
          return document.createElement("div");
        }
      });
      const cases = createLayerAConformanceCases({
        implementation: "core",
        tagName: tag,
        register: () => undefined,
        fixture,
        expectedFeatures: { ...featuresOf("core"), ...features },
        timeout: 5000
      });
      const shape = cases.find(c => c.group === "A-形" && c.name.startsWith("light DOM"));
      expect(shape, tag).toBeDefined();
      await expect(shape!.run(), tag).rejects.toThrow(/shadowRoot/);
    }
  });

  it("機能つきのメソッドの表（機能が偽の実装は定義しない）。新設メソッドの表には入れない", () => {
    expect([...LAYER_A_FEATURE_METHODS]).toEqual([
      { method: "setDisplayMode", feature: "display-mode" },
      { method: "getDisplayMode", feature: "display-mode" },
      { method: "setExtraAttributions", feature: "attribution-extras" },
      { method: "setTextLayer", feature: "text-layer" },
      { method: "removeTextLayer", feature: "text-layer" },
      { method: "showTextLayer", feature: "text-layer" },
      { method: "hideTextLayer", feature: "text-layer" },
      { method: "listTextLayers", feature: "text-layer" }
    ]);
    // Pro 固有の分だけの表は変えない（この表を自分のメソッドの一覧と比べる実装を壊さない）
    expect([...LAYER_A_PRO_METHODS]).toEqual([
      { method: "setDisplayMode", feature: "display-mode" },
      { method: "getDisplayMode", feature: "display-mode" }
    ]);
    for (const { method, feature } of LAYER_A_FEATURE_METHODS) {
      expect(LAYER_A_FEATURE_NAMES, feature).toContain(feature);
      expect([...ELEMENT_OWN_METHODS, ...MAPLAT_APP_METHODS] as string[], method).not.toContain(method);
    }
    expect(featuresOf("core")["attribution-extras"]).toBe(true);
    expect(featuresOf("core-pro")["attribution-extras"]).toBe(true);
  });

  it("委譲メソッド 46・新設メソッド 8 の表", () => {
    expect(MAPLAT_APP_METHODS.length).toBe(46);
    expect([...ELEMENT_OWN_METHODS]).toEqual([
      "getViewpoint", "listMaps", "supports", "setEnvelopes", "getMapEnvelope", "getViewExtent", "zoomBy",
      "getDefaultPinIcon"
    ]);
  });
});

describe("MaplatAppElementBase の派生クラス向けの口（markPending・canDisposeDuringStartup）", () => {
  const tick = () => new Promise(r => setTimeout(r, 0));
  class FakeImpl extends EventTarget {
    waitReady: Promise<void>;
    resolveReady!: () => void;
    remove = vi.fn();
    changeMap = vi.fn();
    setTransparency = vi.fn();
    constructor() {
      super();
      this.waitReady = new Promise<void>(r => (this.resolveReady = r));
    }
    getGPSEnabled() {
      return false;
    }
    currentMapInfo() {
      return { mapID: "a" };
    }
  }
  let n = 0;
  function define(early: boolean) {
    const created: FakeImpl[] = [];
    const applied: string[][] = [];
    class HookElement extends MaplatAppElementBase {
      readonly implementation = "core-pro";
      readonly version = "0.0.0";
      listMaps() {
        return [];
      }
      setEnvelopes() {
        // 枠線は描かない（口の検査に要らない）
      }
      getMapEnvelope() {
        return null;
      }
      getViewExtent() {
        return null;
      }
      zoomBy() {
        // 視点は動かさない（口の検査に要らない）
      }
      getDefaultPinIcon() {
        return "data:image/png;base64,";
      }
      protected features() {
        return featuresOf("core-pro");
      }
      protected createImplementation(): any {
        const impl = new FakeImpl();
        created.push(impl);
        return impl;
      }
      protected canDisposeDuringStartup() {
        return early;
      }
      protected onImplementationReady() {
        // 作成時の材料で渡せないキー（例: display-mode）を準備の完了後に当てる
        if (this.readKey("displayMode") !== undefined) this.markPending("displayMode");
      }
      protected applyRuntimeChanges(_impl: unknown, pending: ReadonlySet<string>) {
        applied.push([...pending]);
      }
    }
    const tag = `base-hook-element-${++n}`;
    customElements.define(tag, HookElement);
    return { tag, created, applied };
  }

  it("onImplementationReady で markPending したキーは ready の直後に 1 回だけ applyRuntimeChanges へ渡る", async () => {
    const env = define(false);
    const el = document.createElement(env.tag) as any;
    el.setAttribute("app-id", "x");
    el.setAttribute("display-mode", "map-warp");
    document.body.appendChild(el);
    await tick();
    expect(env.applied).toEqual([]);
    env.created[0].resolveReady();
    await el.ready;
    await tick();
    expect(env.applied).toEqual([["displayMode"]]);
    el.remove();
    await tick();
  });

  it("既定（false）では初期化の途中で外した中身は ready を待ってから破棄する", async () => {
    const env = define(false);
    const el = document.createElement(env.tag) as any;
    el.setAttribute("app-id", "x");
    document.body.appendChild(el);
    await tick();
    el.remove();
    await tick();
    expect(env.created[0].remove).not.toHaveBeenCalled();
    env.created[0].resolveReady();
    await tick();
    expect(env.created[0].remove).toHaveBeenCalledTimes(1);
  });

  it("true なら外した時点で破棄し（ready を待たない）、置き直すと待たずに作り直す", async () => {
    const env = define(true);
    const el = document.createElement(env.tag) as any;
    el.setAttribute("app-id", "x");
    document.body.appendChild(el);
    await tick();
    el.remove();
    await tick();
    expect(env.created[0].remove).toHaveBeenCalledTimes(1);
    document.body.appendChild(el);
    await tick();
    expect(env.created).toHaveLength(2);
    el.remove();
    await tick();
    expect(env.created[1].remove).toHaveBeenCalledTimes(1);
  });
});
