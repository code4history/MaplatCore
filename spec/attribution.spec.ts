// 表示中の現代の地図の出典の表示（src/attribution.ts）の単体試験。
import { afterEach, describe, expect, it } from "vitest";
import OSM from "ol/source/OSM";
import StadiaMaps from "ol/source/StadiaMaps";
import TileJSON from "ol/source/TileJSON";
import XYZ from "ol/source/XYZ";
import {
  AttributionDisplay,
  attributionGroups,
  attributionTexts,
  closestLang,
  displayedAttributionSources,
  normalizeAttributionLang,
  normalizeExtraAttributions,
  GOOGLE_LOGO_MIN_WIDTH,
  GOOGLE_MAPS_TEXT,
  googleAttributionMode,
  googleLogoVariant,
  normalizeOlAttributions,
  pickAttributionText,
  providerAttributionKind,
  resolveAttributionLang,
  sanitizeSourceAttributions,
  ATTRIBUTION_MAX_LINES
} from "../src/attribution";

const OSM_ATTR = "©︎ OpenStreetMap contributors";
const GSI_ATTR = { ja: "国土地理院", en: "The Geospatial Information Authority of Japan" };

function source(attr: unknown, wmts = true) {
  return { get: (key: string) => (key === "attr" ? attr : undefined), isWmts: () => wmts };
}

/** 地図の描画の frameState（TileJSON の出典は表示範囲と重なるときだけ返る）。 */
const FRAME = { extent: [-20037508, -20037508, 20037508, 20037508] };

/** 提供元の TileJSON の attribution を持つ OpenLayers の TileJSON の source（地図の設定の attr も付けられる）。 */
function tileJsonSource(attribution: string, attr?: unknown) {
  const src = new TileJSON({ tileJSON: { tiles: ["https://example.org/{z}/{x}/{y}.png"], attribution } });
  if (attr !== undefined) src.set("attr", attr);
  return src;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute("lang");
});

describe("pickAttributionText", () => {
  it("文字列はそのまま", () => {
    expect(pickAttributionText(OSM_ATTR, "ja")).toBe(OSM_ATTR);
  });
  it("言語が一致する値を選ぶ", () => {
    expect(pickAttributionText(GSI_ATTR, "ja")).toBe("国土地理院");
    expect(pickAttributionText(GSI_ATTR, "en")).toBe(GSI_ATTR.en);
  });
  it("UI の pickLocalized と同じく、地域を外した言語には寄せない（一致しなければ en）", () => {
    expect(pickAttributionText(GSI_ATTR, "ja-JP")).toBe(GSI_ATTR.en);
  });
  it("無い言語は en、en も無ければ最初の空でない値", () => {
    expect(pickAttributionText(GSI_ATTR, "ko")).toBe(GSI_ATTR.en);
    expect(pickAttributionText({ ja: "", fr: "IGN", de: "BKG" }, "ko")).toBe("IGN");
  });
  it("値が無ければ undefined", () => {
    expect(pickAttributionText(undefined, "ja")).toBeUndefined();
    expect(pickAttributionText(null, "ja")).toBeUndefined();
    expect(pickAttributionText({ ja: "" }, "ja")).toBeUndefined();
  });
});

describe("言語の解決", () => {
  it("最も近い lang 属性を使う（空の lang は飛ばす）", () => {
    document.body.innerHTML = `<div lang="en"><section lang=""><div id="map"></div></section></div>`;
    expect(closestLang(document.getElementById("map"))).toBe("en");
  });
  it("影の DOM の境界を越えて host の祖先を見る", () => {
    document.body.innerHTML = `<div id="host" lang="ja"></div>`;
    const host = document.getElementById("host")!;
    const shadow = host.attachShadow({ mode: "open" });
    const inner = document.createElement("div");
    shadow.appendChild(inner);
    expect(closestLang(inner)).toBe("ja");
  });
  it("UI と同じ順: 地図の要素の lang → appOption.lang → 設定ファイルの lang → 祖先の lang → ブラウザ", () => {
    document.body.innerHTML = `<div lang="fr"><div id="map"></div></div>`;
    const map = document.getElementById("map")!;
    expect(resolveAttributionLang(map, "en", "ja")).toBe("en");
    expect(resolveAttributionLang(map, undefined, "ja")).toBe("ja");
    expect(resolveAttributionLang(map, 3, "")).toBe("fr");
    map.setAttribute("lang", "ko");
    expect(resolveAttributionLang(map, "en", "ja")).toBe("ko");
    document.body.innerHTML = `<div id="map2"></div>`;
    expect(resolveAttributionLang(document.getElementById("map2"), 3, "")).toBe(navigator.language || "en");
  });
  it("<html lang=\"en\"> で設定の lang が ja なら ja（その逆も）", () => {
    document.documentElement.setAttribute("lang", "en");
    document.body.innerHTML = `<div id="map"></div>`;
    expect(resolveAttributionLang(document.getElementById("map"), undefined, "ja")).toBe("ja");
    document.documentElement.setAttribute("lang", "ja");
    expect(resolveAttributionLang(document.getElementById("map"), undefined, "en")).toBe("en");
  });
  it("<maplat-ui> の中: currentLang があればそれを使う（地図の要素の lang・<html lang> より先）", () => {
    document.documentElement.setAttribute("lang", "en");
    document.body.innerHTML = `<maplat-ui id="ui"><div id="map" lang="fr"></div></maplat-ui>`;
    const ui = document.getElementById("ui")! as any;
    Object.defineProperty(ui, "currentLang", { get: () => "ja", configurable: true });
    expect(resolveAttributionLang(document.getElementById("map"), "en", "en")).toBe("ja");
  });
  it("<maplat-ui> の currentLang の getter が例外を投げたら、仮の順で選ぶ", () => {
    document.body.innerHTML = `<maplat-ui id="ui" lang="ko"><div id="map"></div></maplat-ui>`;
    Object.defineProperty(document.getElementById("ui")!, "currentLang", {
      get: () => {
        throw new Error("not ready");
      },
      configurable: true
    });
    expect(resolveAttributionLang(document.getElementById("map"), "ja", "ja")).toBe("ko");
  });
  it("<maplat-ui> の currentLang が空の文字列なら、仮の順で選ぶ", () => {
    document.body.innerHTML = `<maplat-ui id="ui"><div id="map"></div></maplat-ui>`;
    Object.defineProperty(document.getElementById("ui")!, "currentLang", { get: () => "", configurable: true });
    expect(resolveAttributionLang(document.getElementById("map"), undefined, "en")).toBe("en");
  });
  it("<maplat-ui> が未定義（currentLang が無い）なら、その lang 属性を appOption・設定より先に見る", () => {
    document.body.innerHTML = `<maplat-ui lang="en"><div id="map"></div></maplat-ui>`;
    expect(resolveAttributionLang(document.getElementById("map"), "ja", "ja")).toBe("en");
  });
  it("UI の normalizeLang と同じく zh-HK・zh-Hant は zh-TW", () => {
    expect(normalizeAttributionLang("zh-HK")).toBe("zh-TW");
    expect(normalizeAttributionLang("zh-Hant")).toBe("zh-TW");
    expect(normalizeAttributionLang("zh-CN")).toBe("zh-CN");
    document.body.innerHTML = `<div id="map"></div>`;
    expect(resolveAttributionLang(document.getElementById("map"), "zh-hk")).toBe("zh-TW");
  });
});

describe("出す source の選び方", () => {
  const osm = source(OSM_ATTR);
  const gsi = source(GSI_ATTR);
  const hist = source("古地図の所蔵者", false);
  const overlay = source({ ja: "重ね地図の出典", en: "Overlay credit" });

  it("前面が basemap: その地図だけ", () => {
    expect(displayedAttributionSources({ front: osm })).toEqual([osm]);
  });
  it("前面が古地図: 古地図は外し、背面の basemap を出す", () => {
    expect(displayedAttributionSources({ front: hist, back: gsi })).toEqual([gsi]);
  });
  it("重ね地図: 下の basemap と重ね地図の両方", () => {
    expect(displayedAttributionSources({ front: gsi, overlay })).toEqual([gsi, overlay]);
  });
  it("同じ source は 1 回だけ", () => {
    expect(displayedAttributionSources({ front: osm, overlay: osm, back: osm })).toEqual([osm]);
  });
  it("文字列は言語を選び、空と重複を除く", () => {
    const sameText = source({ ja: "国土地理院" });
    const empty = source(undefined);
    expect(attributionTexts([gsi, sameText, empty, overlay], "ja")).toEqual([
      "国土地理院",
      "重ね地図の出典"
    ]);
  });
});

describe("AttributionDisplay", () => {
  function setup(lang?: string) {
    document.body.innerHTML = `<div id="wrap"${lang ? ` lang="${lang}"` : ""}><div id="map"></div></div>`;
    const map = document.getElementById("map")!;
    const display = new AttributionDisplay(map, () => resolveAttributionLang(map));
    return { map, display };
  }
  const flush = () => new Promise(resolve => setTimeout(resolve, 0));

  it("地図の箱の最後の子に置き、出典を区切って並べる", () => {
    const { map, display } = setup("ja");
    display.update([source(GSI_ATTR), source(OSM_ATTR)]);
    expect(map.lastElementChild).toBe(display.element);
    expect(display.element.hidden).toBe(false);
    const items = [...display.element.querySelectorAll(".maplat-attribution-item")].map(e => e.textContent);
    expect(items).toEqual(["国土地理院", OSM_ATTR]);
    expect(display.element.textContent).toBe(`国土地理院 | ${OSM_ATTR}`);
    expect(display.element.querySelector(".maplat-attribution-sep")!.getAttribute("aria-hidden")).toBe("true");
  });

  it("出すものが無ければ隠す", () => {
    const { display } = setup("ja");
    display.update([source(undefined)]);
    expect(display.element.hidden).toBe(true);
    expect(display.element.childElementCount).toBe(0);
  });

  it("値は sanitize してから入れる（リンクは残し、スクリプトは落とす）", () => {
    const { display } = setup("ja");
    display.update([
      source('<a href="https://www.openstreetmap.org/copyright" target="_blank">© OSM</a><img src=x onerror="alert(1)"><script>alert(2)</script>')
    ]);
    const html = display.element.innerHTML;
    expect(html).toContain('href="https://www.openstreetmap.org/copyright"');
    expect(html).not.toContain("onerror");
    expect(html).not.toContain("<script");
  });

  it("祖先の lang 属性を変えると、出典の言語を作り直す", async () => {
    const { display } = setup("ja");
    display.update([source(GSI_ATTR)]);
    expect(display.element.textContent).toBe("国土地理院");
    document.getElementById("wrap")!.setAttribute("lang", "en");
    await flush();
    expect(display.element.textContent).toBe(GSI_ATTR.en);
    document.documentElement.setAttribute("lang", "ja");
    document.getElementById("wrap")!.removeAttribute("lang");
    await flush();
    expect(display.element.textContent).toBe("国土地理院");
  });

  it("地図の要素の lang 属性を変えても作り直す", async () => {
    const { map, display } = setup("ja");
    display.update([source(GSI_ATTR)]);
    map.setAttribute("lang", "en");
    await flush();
    expect(display.element.textContent).toBe(GSI_ATTR.en);
  });

  it("Google の地図は提供元の申告（copyright）を読む（Promise も受ける・空では消さない）", async () => {
    const { display } = setup("ja");
    let copyright: unknown = "Map data ©2026 Google";
    const frames: unknown[] = [];
    const google = {
      get: () => undefined,
      isWmts: () => true,
      googleMapType: "roadmap",
      getAttributions: () => (frameState: unknown) => {
        frames.push(frameState);
        return Promise.resolve(copyright);
      }
    };
    display.update([google, source(GSI_ATTR)]);
    expect(display.texts).toEqual(["国土地理院"]);
    display.refreshDynamic([google], { frame: 1 });
    await flush();
    expect(frames).toEqual([{ frame: 1 }]);
    expect(display.texts).toEqual(["Map data ©2026 Google", "国土地理院"]);
    // 動かしている途中など、値が返らないときは前の値のまま
    copyright = undefined;
    display.refreshDynamic([google], { frame: 2 });
    await flush();
    expect(display.texts).toEqual(["Map data ©2026 Google", "国土地理院"]);
    // 範囲が変わって値が変わったら作り直す
    copyright = ["Map data ©2026 Google, ZENRIN"];
    display.refreshDynamic([google], { frame: 3 });
    await flush();
    expect(display.texts).toEqual(["Map data ©2026 Google, ZENRIN", "国土地理院"]);
    expect(
      display.element.querySelector(".maplat-attribution-google .maplat-attribution-text")!.textContent
    ).toBe("Map data ©2026 Google, ZENRIN");
    // 表示から外れたら、遅れて届いた値も出さない
    display.update([source(OSM_ATTR)]);
    display.refreshDynamic([google], { frame: 4 });
    await flush();
    expect(display.element.textContent).toBe(OSM_ATTR);
  });

  it("空白だけの attr は無いものとみなし、提供元の申告（TileJSON の attribution）を読む", async () => {
    const { display } = setup("ja");
    const blank = tileJsonSource("TileJSON の出典", "   ");
    const blankLocalized = tileJsonSource("別の TileJSON の出典", { ja: " ", en: "" });
    display.update([blank, blankLocalized]);
    expect(display.element.hidden).toBe(true);
    display.refreshDynamic([blank, blankLocalized], FRAME);
    await flush();
    expect(display.element.textContent).toBe("TileJSON の出典 | 別の TileJSON の出典");
  });

  it("提供元の申告でない source（型で決める）の出典は読まない。attr も無ければ何も出さない", async () => {
    const { display } = setup("ja");
    let called = false;
    const plain = {
      get: () => undefined,
      isWmts: () => true,
      getAttributions: () => () => {
        called = true;
        return "ライブラリの既定の出典";
      }
    };
    const osm = new OSM();
    display.update([plain, osm]);
    display.refreshDynamic([plain, osm], FRAME);
    await flush();
    expect(called).toBe(false);
    expect(display.texts).toEqual([]);
    expect(display.element.hidden).toBe(true);
  });

  it("地図の設定の attr があれば OpenLayers の出典は読まない", async () => {
    const { display } = setup("ja");
    let called = false;
    const configured = {
      get: (key: string) => (key === "attr" ? "設定の出典" : undefined),
      isWmts: () => true,
      getAttributions: () => () => {
        called = true;
        return "OL の出典";
      }
    };
    display.update([configured]);
    display.refreshDynamic([configured], {});
    await flush();
    expect(called).toBe(false);
    expect(display.element.textContent).toBe("設定の出典");
  });

  it("OpenLayers の出典の値を文字列の配列にする", () => {
    expect(normalizeOlAttributions("a")).toEqual(["a"]);
    expect(normalizeOlAttributions([" a ", "", 3, "b"])).toEqual(["a", "b"]);
    expect(normalizeOlAttributions(undefined)).toEqual([]);
  });

  it("地図の箱の中身が消されても、次の描画で最後の子に戻す", () => {
    const { map, display } = setup("ja");
    display.update([source(OSM_ATTR)]);
    map.replaceChildren(document.createElement("canvas"));
    display.update([source(OSM_ATTR)]);
    expect(map.lastElementChild).toBe(display.element);
  });

  it("dispose で要素を外し、lang の監視もやめる", async () => {
    const { map, display } = setup("ja");
    display.update([source(GSI_ATTR)]);
    display.dispose();
    expect(map.querySelector(".maplat-attribution")).toBeNull();
    document.getElementById("wrap")!.setAttribute("lang", "en");
    await flush();
    expect(map.querySelector(".maplat-attribution")).toBeNull();
    display.update([source(OSM_ATTR)]);
    expect(map.querySelector(".maplat-attribution")).toBeNull();
  });

  it("スタイルは文書に 1 回だけ入れる", () => {
    setup("ja");
    const map2 = document.createElement("div");
    document.body.appendChild(map2);
    new AttributionDisplay(map2, () => "ja");
    expect(document.querySelectorAll("#maplat-attribution-style").length).toBe(1);
  });
});

describe("Google Maps のロゴ", () => {
  const GOOGLE_COPYRIGHT = "Map data ©2026 Google";
  /** Google の地図（GoogleMap）の形: attr は無く、OpenLayers の出典を持ち、googleMapType を持つ。 */
  function googleSource(mapType: string, copyright = GOOGLE_COPYRIGHT) {
    return {
      get: () => undefined,
      isWmts: () => true,
      getAttributions: () => () => copyright,
      googleMapType: mapType
    };
  }
  function setup() {
    document.body.innerHTML = `<div id="map" lang="ja"></div>`;
    const map = document.getElementById("map")!;
    const display = new AttributionDisplay(map, () => resolveAttributionLang(map));
    return { map, display };
  }
  /** 出典の箱の幅の測り方（jsdom はレイアウトしないので、測った値を差し替える）。 */
  function stubWidth(display: AttributionDisplay, width: number) {
    display.element.getBoundingClientRect = () => ({ width }) as DOMRect;
  }
  const flush = () => new Promise(resolve => setTimeout(resolve, 0));

  it("Google の地図があるときだけ、種類を返す（衛星は dark、それ以外は light。並びの最初のもの）", () => {
    expect(googleLogoVariant([source(OSM_ATTR)])).toBeUndefined();
    expect(googleLogoVariant([])).toBeUndefined();
    expect(googleLogoVariant([googleSource("roadmap")])).toBe("light");
    expect(googleLogoVariant([googleSource("terrain")])).toBe("light");
    expect(googleLogoVariant([googleSource("satellite")])).toBe("dark");
    expect(googleLogoVariant([source(OSM_ATTR), googleSource("satellite"), googleSource("roadmap")])).toBe("dark");
    expect(googleLogoVariant([{ ...source(OSM_ATTR), googleMapType: "" }])).toBeUndefined();
  });

  it("使える幅がロゴと左右の余白（125px）より狭いときだけ文字。測れないときはロゴ", () => {
    expect(GOOGLE_LOGO_MIN_WIDTH).toBe(125);
    expect(googleAttributionMode(125)).toBe("logo");
    expect(googleAttributionMode(124.5)).toBe("text");
    expect(googleAttributionMode(0)).toBe("logo");
    expect(googleAttributionMode(Number.NaN)).toBe("logo");
  });

  it("Google の地図ではロゴを出典の文字の左隣に出す（読み上げは Google Maps）", async () => {
    const { display } = setup();
    const google = googleSource("roadmap");
    display.update([google]);
    // copyright を取りに行く前からロゴは出す
    expect(display.googleAttribution).toBe("logo");
    expect(display.element.hidden).toBe(false);
    display.refreshDynamic([google], {});
    await flush();
    // 最下段の行に「ロゴ・Google の出典」の順（ほかの出典が無ければ行だけ）
    expect([...display.element.children].map(e => e.className)).toEqual(["maplat-attribution-google"]);
    const children = [...display.element.firstElementChild!.children];
    expect(children.map(e => e.className)).toEqual(["maplat-attribution-google-logo", "maplat-attribution-text"]);
    const logo = children[0] as HTMLElement;
    expect(logo.getAttribute("role")).toBe("img");
    expect(logo.getAttribute("aria-label")).toBe(GOOGLE_MAPS_TEXT);
    expect(logo.dataset.variant).toBe("light");
    const svg = logo.querySelector("svg")!;
    expect(svg.getAttribute("viewBox")).toBe("0 0 105 22");
    expect(svg.getAttribute("aria-hidden")).toBe("true");
    expect(svg.querySelector("[id]")).toBeNull();
    expect(display.element.dataset.googleMaps).toBe("logo");
    // 出典の文字は copyright だけ（ロゴの代わりの文字は足さない）
    expect([...display.element.querySelectorAll(".maplat-attribution-item")].map(e => e.textContent)).toEqual([
      GOOGLE_COPYRIGHT
    ]);
  });

  it("衛星の地図は白い字・濃い枠のロゴ", () => {
    const { display } = setup();
    display.update([googleSource("satellite")]);
    const logo = display.element.querySelector<HTMLElement>(".maplat-attribution-google-logo")!;
    expect(logo.dataset.variant).toBe("dark");
    expect(logo.querySelector('g[opacity="0.8"] path')!.getAttribute("fill")).toBe("#1E1E1E");
  });

  it("地図の設定に attr がある Google の地図でも、ロゴと表示範囲の copyright を出し、attr は別の箱にして上に出す", async () => {
    const { display } = setup();
    const google = { ...googleSource("roadmap"), get: (key: string) => (key === "attr" ? "Example basemap note" : undefined) };
    display.update([google]);
    expect(display.googleAttribution).toBe("logo");
    // copyright を読む前は attr だけ
    expect(display.texts).toEqual(["Example basemap note"]);
    display.refreshDynamic([google], {});
    await flush();
    expect(display.texts).toEqual([GOOGLE_COPYRIGHT, "Example basemap note"]);
    const items = [...display.element.querySelectorAll(".maplat-attribution-google .maplat-attribution-item")].map(
      e => e.textContent
    );
    // Google の行は copyright だけ。attr（アプリの作者が書く値）は Google の出典と別の箱
    expect(items).toEqual([GOOGLE_COPYRIGHT]);
    const children = [...display.element.children] as HTMLElement[];
    expect(children.map(e => e.className)).toEqual([
      "maplat-attribution-text maplat-attribution-clamp maplat-attribution-base maplat-attribution-stacked",
      "maplat-attribution-google"
    ]);
    expect(children[0].textContent).toBe("Example basemap note");
  });

  it("attr と copyright が同じ文字列なら 1 回だけ", () => {
    const google = { ...googleSource("roadmap"), get: (key: string) => (key === "attr" ? GOOGLE_COPYRIGHT : undefined) };
    const dynamic = new Map([[google, [GOOGLE_COPYRIGHT]]]);
    expect(attributionTexts([google], "ja", dynamic)).toEqual([GOOGLE_COPYRIGHT]);
  });

  it("Google の copyright・背景地図・重ね地図の出典を分ける", () => {
    const google = googleSource("roadmap");
    const overlay = source(OSM_ATTR);
    const dynamic = new Map([[google, [GOOGLE_COPYRIGHT]]]);
    expect(attributionGroups([google, overlay], "ja", dynamic, [overlay])).toEqual({
      google: [GOOGLE_COPYRIGHT],
      base: [],
      overlay: [OSM_ATTR]
    });
    // 重ね地図と言われなければ背景地図
    expect(attributionGroups([google, overlay], "ja", dynamic)).toEqual({
      google: [GOOGLE_COPYRIGHT],
      base: [OSM_ATTR],
      overlay: []
    });
    // 平らな並びは source の順のまま
    expect(attributionTexts([google, overlay], "ja", dynamic)).toEqual([GOOGLE_COPYRIGHT, OSM_ATTR]);
  });

  it("Google の地図の上に重ね地図があると、重ね地図の出典は別の箱にして Google の行の上に置く", async () => {
    const { display } = setup();
    const google = googleSource("roadmap");
    const overlay = source(GSI_ATTR);
    display.update(displayedAttributionSources({ front: google, overlay }), [overlay]);
    display.refreshDynamic([google], {});
    await flush();
    const children = [...display.element.children] as HTMLElement[];
    expect(children.map(e => e.className)).toEqual([
      "maplat-attribution-text maplat-attribution-clamp maplat-attribution-overlay maplat-attribution-stacked",
      "maplat-attribution-google"
    ]);
    expect(children[0].textContent).toBe("国土地理院");
    expect(children[1].querySelector(".maplat-attribution-text")!.textContent).toBe(GOOGLE_COPYRIGHT);
    // 区切りの " | " で Google の出典とつながない
    expect(display.element.textContent).not.toContain(" | ");
  });

  it("重ね地図が無ければ、背景地図の箱が 1 つ（行数の上限付き）", () => {
    const { display } = setup();
    display.update([source(GSI_ATTR), source(OSM_ATTR)]);
    expect([...display.element.children].map(e => e.className)).toEqual([
      "maplat-attribution-text maplat-attribution-clamp maplat-attribution-base"
    ]);
    expect(display.element.textContent).toBe(`国土地理院 | ${OSM_ATTR}`);
  });

  it("Google の地図が無くても、重ね地図の出典は背景地図と別の箱にして上に出す", () => {
    const { display } = setup();
    const overlay = source(GSI_ATTR);
    display.update(displayedAttributionSources({ front: source(OSM_ATTR), overlay }), [overlay]);
    const children = [...display.element.children] as HTMLElement[];
    expect(children.map(e => e.className)).toEqual([
      "maplat-attribution-text maplat-attribution-clamp maplat-attribution-overlay maplat-attribution-stacked",
      "maplat-attribution-text maplat-attribution-clamp maplat-attribution-base"
    ]);
    expect(children.map(e => e.textContent)).toEqual(["国土地理院", OSM_ATTR]);
    expect(display.texts).toEqual([OSM_ATTR, "国土地理院"]);
    // overlays に sources に無いものを渡しても無視する
    display.update([source(OSM_ATTR)], [overlay]);
    expect([...display.element.children].map(e => e.className)).toEqual([
      "maplat-attribution-text maplat-attribution-clamp maplat-attribution-base"
    ]);
  });

  it("狭いときはロゴの代わりに文字 Google Maps を出典の先頭に出す", async () => {
    const { display } = setup();
    stubWidth(display, 100);
    const google = googleSource("roadmap");
    display.update([google]);
    display.refreshDynamic([google], {});
    await flush();
    expect(display.googleAttribution).toBe("text");
    expect(display.element.querySelector(".maplat-attribution-google-logo")).toBeNull();
    expect(display.element.querySelector(".maplat-attribution-google-text")!.closest(".maplat-attribution-google")).not.toBeNull();
    const items = [...display.element.querySelectorAll(".maplat-attribution-item")].map(e => e.textContent);
    expect(items).toEqual([GOOGLE_MAPS_TEXT, GOOGLE_COPYRIGHT]);
    expect(display.element.textContent).toBe(`${GOOGLE_MAPS_TEXT} | ${GOOGLE_COPYRIGHT}`);
    // 測るあいだに当てた一時の style は戻す
    expect(display.element.style.width).toBe("");
    expect(display.element.style.display).toBe("");
  });

  it("Google の地図から外れたら、ロゴも data 属性も消える（言語を変えると描き直し、ロゴは出したまま）", async () => {
    const { map, display } = setup();
    display.update([googleSource("roadmap"), source(GSI_ATTR)]);
    expect(display.googleAttribution).toBe("logo");
    const before = display.element.querySelector(".maplat-attribution-google-logo");
    expect(display.element.querySelector(".maplat-attribution-base")!.textContent).toBe("国土地理院");
    let renders = 0;
    const render = display.render.bind(display);
    display.render = () => {
      renders++;
      render();
    };
    map.setAttribute("lang", "en");
    await flush();
    // 描き直しが起きた（回数・要素の作り直し・重ね地図の出典の言語）
    expect(renders).toBe(1);
    const after = display.element.querySelector(".maplat-attribution-google-logo");
    expect(after).not.toBeNull();
    expect(after).not.toBe(before);
    expect(display.element.querySelector(".maplat-attribution-base")!.textContent).toBe(GSI_ATTR.en);
    expect(display.googleAttribution).toBe("logo");
    display.update([source(OSM_ATTR)]);
    expect(display.googleAttribution).toBeUndefined();
    expect(display.element.dataset.googleMaps).toBeUndefined();
    expect(display.element.querySelector(".maplat-attribution-google-logo")).toBeNull();
    expect(display.element.textContent).toBe(OSM_ATTR);
  });

  it("前面が古地図で背面が Google の地図のときも出す", () => {
    const { display } = setup();
    const hist = { ...source(undefined, false) };
    const google = googleSource("satellite");
    display.update(displayedAttributionSources({ front: hist, back: google }));
    expect(display.googleAttribution).toBe("logo");
  });

  it("地図の箱の大きさが変わると、ロゴと文字を決め直す（変わるときだけ描き直す）。dispose で監視をやめる", () => {
    const original = globalThis.ResizeObserver;
    const observers: { callback: () => void; disconnected: boolean }[] = [];
    globalThis.ResizeObserver = class {
      record: { callback: () => void; disconnected: boolean };
      constructor(callback: () => void) {
        this.record = { callback, disconnected: false };
        observers.push(this.record);
      }
      observe() {
        return undefined;
      }
      unobserve() {
        return undefined;
      }
      disconnect() {
        this.record.disconnected = true;
      }
    } as unknown as typeof ResizeObserver;
    try {
      const { display } = setup();
      display.update([googleSource("roadmap")]);
      expect(display.googleAttribution).toBe("logo");
      let renders = 0;
      const render = display.render.bind(display);
      display.render = () => {
        renders++;
        render();
      };
      observers[0].callback();
      expect(renders).toBe(0);
      stubWidth(display, 90);
      observers[0].callback();
      expect(renders).toBe(1);
      expect(display.googleAttribution).toBe("text");
      stubWidth(display, 300);
      observers[0].callback();
      expect(display.googleAttribution).toBe("logo");
      display.dispose();
      expect(observers[0].disconnected).toBe(true);
    } finally {
      globalThis.ResizeObserver = original;
    }
  });
});
describe("source から読んだ出典は狭い許可表で洗う", () => {
  function setup() {
    document.body.innerHTML = `<div id="map" lang="ja"></div>`;
    const map = document.getElementById("map")!;
    const display = new AttributionDisplay(map, () => resolveAttributionLang(map));
    return { map, display };
  }
  const flush = () => new Promise(resolve => setTimeout(resolve, 0));
  /**
   * attr の無い現代の地図で、提供元の申告を持つもの。googleMapType があれば Google の地図（copyright を返す）、
   * 無ければ OpenLayers の TileJSON（提供元の TileJSON の attribution）。
   */
  function olSource(value: unknown, googleMapType?: string) {
    if (!googleMapType) return tileJsonSource(String(value));
    return { get: () => undefined, isWmts: () => true, getAttributions: () => () => value, googleMapType };
  }
  async function show(value: unknown, googleMapType?: string) {
    const { display } = setup();
    const src = olSource(value, googleMapType);
    display.update([src]);
    display.refreshDynamic([src], FRAME);
    await flush();
    return display;
  }
  const items = (display: AttributionDisplay) => [...display.element.querySelectorAll(".maplat-attribution-item")];

  // Map Tiles API の viewport の copyright の例（文字だけ）
  const GOOGLE_COPYRIGHTS = [
    "Map data ©2026 Google",
    "Imagery ©2026 Airbus, CNES / Airbus, Maxar Technologies Map data ©2026",
    "Map data ©2026 Google, ZENRIN",
    "Imagery ©2026 TerraMetrics, Map data ©2026 Google, INEGI",
    "©︎ OpenStreetMap contributors"
  ];

  it("Google の copyright（文字だけ）は、洗っても文字が変わらない", async () => {
    expect(sanitizeSourceAttributions(GOOGLE_COPYRIGHTS)).toEqual(GOOGLE_COPYRIGHTS);
    for (const copyright of GOOGLE_COPYRIGHTS) {
      for (const mapType of ["roadmap", "satellite"]) {
        const display = await show(copyright, mapType);
        expect(display.texts).toEqual([copyright]);
        expect(items(display).map(e => e.innerHTML)).toEqual([copyright]);
        expect(items(display).map(e => e.textContent)).toEqual([copyright]);
        // ロゴも今までどおり
        expect(display.googleAttribution).toBe("logo");
      }
    }
  });

  it("外の値の img・class・style・javascript: は落ち、リンクには rel が付く", async () => {
    const hostile =
      '<a href="https://example.org/"><img src="https://example.org/x.png" width="4000" height="4000"></a>' +
      '<span class="huge" style="font-size:400px">Example</span>' +
      '<a href="javascript:alert(1)">bad</a>' +
      '<img src=x onerror="alert(2)"><script>alert(3)</script>';
    const display = await show(hostile);
    const html = display.element.innerHTML;
    expect(display.element.querySelector("img")).toBeNull();
    expect(html).not.toContain("class=\"huge\"");
    expect(html).not.toContain("style=");
    expect(html).not.toContain("javascript:");
    expect(html).not.toContain("onerror");
    expect(html).not.toContain("<script");
    const links = [...display.element.querySelectorAll(".maplat-attribution-item a")];
    expect(links.map(a => a.getAttribute("href"))).toEqual(["https://example.org/", null]);
    for (const link of links) {
      if (!link.hasAttribute("href")) continue;
      expect(link.getAttribute("rel")).toBe("noopener noreferrer");
      expect(link.getAttribute("target")).toBe("_blank");
    }
    // 文字は残る
    expect(display.element.textContent).toBe("Examplebad");
  });

  it("Google の copyright に img が入っていても落とし、ロゴは今までどおり出す", async () => {
    const display = await show(
      'Map data ©2026 Google<a href="https://example.org/"><img src="https://example.org/x.png" width="4000" height="4000"></a>',
      "roadmap"
    );
    expect(display.googleAttribution).toBe("logo");
    const google = display.element.querySelector(".maplat-attribution-google .maplat-attribution-text")!;
    expect(google.querySelector("img")).toBeNull();
    expect(google.textContent).toBe("Map data ©2026 Google");
    // ロゴ（埋め込みの SVG）は洗う対象ではない
    expect(display.element.querySelector(".maplat-attribution-google-logo svg")).not.toBeNull();
  });

  it("洗って何も残らない値では、前の値を消さない", async () => {
    const { display } = setup();
    let value: unknown = "Map data ©2026 Google";
    const src = { ...olSource(undefined, "roadmap"), getAttributions: () => () => value };
    display.update([src]);
    display.refreshDynamic([src], FRAME);
    await flush();
    value = '<img src="https://example.org/x.png">';
    display.refreshDynamic([src], FRAME);
    await flush();
    expect(display.texts).toEqual(["Map data ©2026 Google"]);
  });

  it("地図の設定の attr は今までどおり広い許可表（img・width も通る）。ただし箱の中では class を落とす", () => {
    const { display } = setup();
    display.update([
      source(
        '<a href="https://example.org/" target="_blank"><img src="https://example.org/logo.png" class="logo" width="20" height="20" alt="Example"></a> Example'
      )
    ]);
    const img = display.element.querySelector(".maplat-attribution-item img")!;
    expect(img).not.toBeNull();
    expect(img.getAttribute("src")).toBe("https://example.org/logo.png");
    expect(img.hasAttribute("class")).toBe(false);
    expect(img.getAttribute("width")).toBe("20");
    expect(display.element.querySelector(".maplat-attribution-item a")!.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("地図の設定の attr の class は、箱の中のどの要素からも落ちる（ページの class を借りない）", () => {
    const { display } = setup();
    display.update([
      source('<p class="page-wide"><a href="https://example.org/" class="page-wide">Example</a> <span class="x">data</span></p>')
    ]);
    const item = display.element.querySelector(".maplat-attribution-item")!;
    expect(item.querySelectorAll("[class]").length).toBe(0);
    expect(item.querySelector("a")!.getAttribute("href")).toBe("https://example.org/");
    expect(item.textContent).toBe("Example data");
  });

  it("地図の設定の attr のリンクの target は _blank にそろえ、rel を付ける", () => {
    const { display } = setup();
    display.update([source('<a href="https://example.org/" target="_top" rel="opener">Example</a>')]);
    const link = display.element.querySelector(".maplat-attribution-item a")!;
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("target の無い attr のリンクには target を足さない", () => {
    const { display } = setup();
    display.update([source('<a href="https://example.org/">Example</a>')]);
    expect(display.element.querySelector(".maplat-attribution-item a")!.hasAttribute("target")).toBe(false);
  });

  it("提供元の申告だけを出す: OSM・StadiaMaps・XYZ の既定値・作るときの値は出さず、TileJSON の attribution は出す", async () => {
    const tileJson = new TileJSON({
      tileJSON: {
        tiles: ["https://example.org/{z}/{x}/{y}.png"],
        attribution: '<a href="https://example.org/tilejson">Example TileJSON</a> contributors'
      }
    });
    // 作るときに attributions を渡した TileJSON は、TileJSON の attribution ではなくそちらを返す（出さない）
    const tileJsonWithOption = new TileJSON({
      attributions: "作るときの出典",
      tileJSON: { tiles: ["https://example.org/{z}/{x}/{y}.png"], attribution: "提供元の出典" }
    });
    const sources = [
      new OSM(),
      new StadiaMaps({ layer: "stamen_toner" }),
      new XYZ({ url: "https://example.org/{z}/{x}/{y}.png", attributions: "&copy; Example" }),
      tileJson,
      tileJsonWithOption
    ];
    expect(sources.map(src => providerAttributionKind(src as never))).toEqual([
      undefined,
      undefined,
      undefined,
      "tilejson",
      "tilejson"
    ]);
    // 提供元の TileJSON を持つ印（getTileJSON）が無い偽の source も、TileJSON とはみなさない
    expect(providerAttributionKind({ getAttributions: () => () => "x" })).toBeUndefined();
    const { display } = setup();
    display.update(sources as never);
    display.refreshDynamic(sources as never, FRAME);
    await flush();
    expect(display.element.textContent).toBe("Example TileJSON contributors");
    const links = [...display.element.querySelectorAll(".maplat-attribution-item a")];
    expect(links.map(a => a.getAttribute("href"))).toEqual(["https://example.org/tilejson"]);
    expect(links[0].getAttribute("rel")).toBe("noopener noreferrer");
    expect(links[0].getAttribute("target")).toBe("_blank");
  });

  it("OSM の source で地図の設定の attr が無いとき、何も出さない（ライブラリの既定値で埋めない）", async () => {
    const osm = new OSM();
    expect(typeof osm.getAttributions()).toBe("function");
    const { display } = setup();
    display.update([osm as never]);
    display.refreshDynamic([osm as never], FRAME);
    await flush();
    expect(display.texts).toEqual([]);
    expect(display.element.hidden).toBe(true);
    // attr を書けば、それを出す
    osm.set("attr", "©︎ OpenStreetMap contributors");
    display.update([osm as never]);
    expect(display.element.textContent).toBe("©︎ OpenStreetMap contributors");
  });

  it("Bing Maps の利用規約のリンクは、class だけ落ちてリンクは残る", () => {
    const tos =
      '<a class="ol-attribution-bing-tos" href="https://www.microsoft.com/maps/product/terms.html" target="_blank">Terms of Use</a>';
    expect(sanitizeSourceAttributions([tos])).toEqual([
      '<a href="https://www.microsoft.com/maps/product/terms.html" target="_blank" rel="noopener noreferrer">Terms of Use</a>'
    ]);
  });
});


describe("出典の箱の行数の上限（Google の copyright は切らない）", () => {
  function setup() {
    document.body.innerHTML = `<div id="map" lang="ja"></div>`;
    const map = document.getElementById("map")!;
    const display = new AttributionDisplay(map, () => resolveAttributionLang(map));
    return { map, display };
  }
  const flush = () => new Promise(resolve => setTimeout(resolve, 0));
  /** extra に googleMapType があれば Google の地図、無ければ OpenLayers の TileJSON（提供元の申告）。 */
  function olSource(value: unknown, extra: Record<string, unknown> = {}) {
    if (!("googleMapType" in extra)) return tileJsonSource(String(value));
    return { get: () => undefined, isWmts: () => true, getAttributions: () => () => value, ...extra };
  }
  const LONG = "█".repeat(6000);
  const HOSTILE = `<a href="https://example.org/"><p>${LONG}</p></a>`;
  const boxes = (display: AttributionDisplay) => [...display.element.children] as HTMLElement[];

  it("Google の copyright 以外の箱は 2 行まで（超えた分は「…」・高さもその行数まで・はみ出しは隠す）", () => {
    expect(ATTRIBUTION_MAX_LINES).toBe(2);
    setup();
    const css = document.getElementById("maplat-attribution-style")!.textContent!;
    const rule = css.slice(css.indexOf(".maplat-attribution-clamp {"), css.indexOf("}", css.indexOf(".maplat-attribution-clamp {")));
    expect(rule).toContain("display: -webkit-box;");
    expect(rule).toContain("-webkit-box-orient: vertical;");
    expect(rule).toContain("-webkit-line-clamp: 2;");
    expect(rule).toContain("max-height: calc(2 * 1.4em + 2px);");
    expect(rule).toContain("max-width: 100%;");
    expect(rule).toContain("box-sizing: border-box;");
    expect(rule).toContain("overflow: hidden;");
    // ブロック（段落・表・箇条書き・pre など）は行の中の文字として並べ、画像は 1 行の高さまでにする
    // （ブロックや行より高い画像があると、「…」が付かずに切られるだけになるため）
    const inline = css.slice(css.indexOf(".maplat-attribution-clamp :is("), css.indexOf("}", css.indexOf(".maplat-attribution-clamp :is(")));
    expect(inline).toContain("p, div, pre, code, ul, ol, li, table, thead, tbody, tr, th, td");
    expect(inline).toContain("display: inline;");
    expect(inline).toContain("white-space: normal;");
    expect(inline).toContain("font: inherit;");
    const img = css.slice(css.indexOf(".maplat-attribution-clamp img {"), css.indexOf("}", css.indexOf(".maplat-attribution-clamp img {")));
    expect(img).toContain("max-height: 1.4em;");
    expect(img).toContain("max-width: 100%;");
    // Google の行の箱には付かない規則であること（.maplat-attribution-text 全体には付けない）
    expect(css).not.toMatch(/\.maplat-attribution-text \{[^}]*line-clamp/);
  });

  it("行の中に並べた段落・表の升・箇条書きの後ろには空白を入れる（「AB」と続かない）", () => {
    const { display } = setup();
    display.update([source("<p>A</p><p>B</p><table><tr><td>C</td><td>D</td></tr></table><ul><li>E</li><li>F</li></ul>")]);
    // 中身の要素は残す（区切りは CSS の ::after で入れる。jsdom は ::after を描かないので規則を見る）
    const box = display.element.querySelector(".maplat-attribution-clamp")!;
    expect([...box.querySelectorAll("p, td, li")].map(e => e.textContent)).toEqual(["A", "B", "C", "D", "E", "F"]);
    const css = document.getElementById("maplat-attribution-style")!.textContent!;
    const start = css.indexOf(".maplat-attribution-clamp :is(p, div, pre, li, tr, td, th)::after {");
    expect(start).toBeGreaterThanOrEqual(0);
    expect(css.slice(start, css.indexOf("}", start))).toContain('content: " ";');
  });

  it("source から読んだ長い値・設定の長い attr は、背景地図の箱・重ね地図の箱のどちらでも上限付きの箱に入る", async () => {
    const { display } = setup();
    const fetched = olSource(HOSTILE);
    const OVERLAY_LONG = "▒".repeat(6000);
    const overlay = source(`<p>${OVERLAY_LONG}</p>`);
    display.update([fetched, overlay], [overlay]);
    display.refreshDynamic([fetched], FRAME);
    await flush();
    const [overlayBox, baseBox] = boxes(display);
    expect(overlayBox.classList.contains("maplat-attribution-overlay")).toBe(true);
    expect(baseBox.classList.contains("maplat-attribution-base")).toBe(true);
    for (const [box, text] of [
      [overlayBox, OVERLAY_LONG],
      [baseBox, LONG]
    ] as const) {
      expect(box.classList.contains("maplat-attribution-clamp")).toBe(true);
      // 文字は DOM に残す（切るのは表示だけ。全文は UI の地図情報で見る）
      expect(box.textContent).toBe(text);
    }
    // source の値のリンクは狭い許可表のとおり
    expect(baseBox.querySelector("a")!.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("Google の copyright は上限を当てず、全文を出す（衛星の約 70 字・それより長くても）", async () => {
    const satellite = "Imagery ©2026 Airbus, CNES / Airbus, Maxar Technologies Map data ©2026";
    for (const copyright of [satellite, `${satellite} ${"Example ".repeat(40).trim()}`]) {
      const { display } = setup();
      const google = olSource(copyright, { googleMapType: "satellite" });
      display.update([google]);
      display.refreshDynamic([google], FRAME);
      await flush();
      const box = display.element.querySelector<HTMLElement>(".maplat-attribution-google .maplat-attribution-text")!;
      expect(box.classList.contains("maplat-attribution-clamp")).toBe(false);
      expect(box.querySelector(".maplat-attribution-item")!.innerHTML).toBe(copyright);
      expect(display.element.querySelector(".maplat-attribution-clamp")).toBeNull();
    }
  });

  it("Google の copyright も狭い許可表で洗う（画像は落ちる）", async () => {
    const { display } = setup();
    const google = olSource(`Map data ©2026 Google<a href="https://example.org/"><img src="https://example.org/x.png" width="4000"></a>`, {
      googleMapType: "roadmap"
    });
    display.update([google]);
    display.refreshDynamic([google], FRAME);
    await flush();
    expect(display.element.querySelector("img")).toBeNull();
    expect(display.element.querySelector(".maplat-attribution-google a")!.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("重複は表示される文字で比べる（設定の A &amp; B と source の A & B は 1 回だけ）。texts は元の値を返す", async () => {
    const google = olSource("Map data ©2026 A & B", {
      googleMapType: "roadmap",
      get: (key: string) => (key === "attr" ? "Map data ©2026 A &amp; B" : undefined)
    });
    const { display } = setup();
    display.update([google]);
    display.refreshDynamic([google], FRAME);
    await flush();
    expect(display.texts).toEqual(["Map data ©2026 A & B"]);
    expect([...display.element.querySelectorAll(".maplat-attribution-item")].map(e => e.textContent)).toEqual([
      "Map data ©2026 A & B"
    ]);
    // 重ね地図の attr が Google の copyright と同じ文字なら、重ね地図の箱は出さない
    const overlay = source("Map data ©2026 A &amp; B");
    display.update([google, overlay], [overlay]);
    display.refreshDynamic([google], FRAME);
    await flush();
    expect(display.element.querySelector(".maplat-attribution-overlay")).toBeNull();
    // source から読んだ値の texts は洗う前の元の値
    const plain = olSource("Example & Co.");
    display.update([plain]);
    display.refreshDynamic([plain], FRAME);
    await flush();
    expect(display.texts).toEqual(["Example & Co."]);
    expect(display.element.querySelector(".maplat-attribution-item")!.innerHTML).toBe("Example &amp; Co.");
  });
});

// <maplat-ui> を定義すると文書全体に残るので、このファイルの最後に置く
describe("<maplat-ui> の定義を待つ", () => {
  const flush = () => new Promise(resolve => setTimeout(resolve, 0));

  it("定義の前に描いた出典を、定義の後に一度だけ UI の言語で描き直す（破棄した表示は描かない）", async () => {
    expect(customElements.get("maplat-ui")).toBeUndefined();
    document.body.innerHTML =
      `<maplat-ui><div id="map" lang="en"></div></maplat-ui><maplat-ui><div id="map2"></div></maplat-ui>`;
    const map = document.getElementById("map")!;
    const display = new AttributionDisplay(map, () => resolveAttributionLang(map, undefined, "ja"));
    display.update([source(GSI_ATTR)]);
    // 定義の前は仮の順（地図の要素の lang="en"）
    expect(display.element.textContent).toBe(GSI_ATTR.en);

    const map2 = document.getElementById("map2")!;
    const disposed = new AttributionDisplay(map2, () => "ja");
    disposed.update([source(GSI_ATTR)]);
    disposed.dispose();

    let renders = 0;
    const original = display.render.bind(display);
    display.render = () => {
      renders++;
      original();
    };
    customElements.define(
      "maplat-ui",
      class extends HTMLElement {
        get currentLang() {
          return "ja";
        }
      }
    );
    await flush();
    expect(display.element.textContent).toBe("国土地理院");
    expect(renders).toBe(1);
    expect(map2.querySelector(".maplat-attribution")).toBeNull();
  });
});

describe("providerAttributions（地図ごとの提供元の申告）と attributionChanged", () => {
  function setup() {
    document.body.innerHTML = `<div id="map" lang="ja"></div>`;
    const map = document.getElementById("map")!;
    const display = new AttributionDisplay(map, () => resolveAttributionLang(map));
    return { map, display };
  }
  const flush = () => new Promise(resolve => setTimeout(resolve, 0));
  /** source に地図の ID を付ける（Core の source は mapID を持つ）。 */
  function withId<T extends object>(mapID: string, src: T): T {
    (src as { mapID?: string }).mapID = mapID;
    return src;
  }
  /** Google の地図の形（googleMapType を持ち、出典は Map Tiles API の copyright）。 */
  function googleSource(mapID: string, copyright: string, attr?: string) {
    return {
      mapID,
      googleMapType: "roadmap",
      get: (key: string) => (key === "attr" ? attr : undefined),
      isWmts: () => true,
      getAttributions: () => () => copyright
    };
  }

  it("返すのは Google と TileJSON の申告だけ。OSM・StadiaMaps・XYZ のライブラリの既定値・作るときの値は返さない", async () => {
    const { display } = setup();
    const tileJson = withId(
      "tilejson",
      tileJsonSource('<a href="https://example.org/" style="color:red">Provider</a><img src="https://example.org/x.png">')
    );
    // 作るときに attributions を渡した TileJSON は、TileJSON の attribution と同じ値だけを返す（ここでは無し）
    const tileJsonWithOption = withId(
      "tilejson-option",
      new TileJSON({
        attributions: "作るときの出典",
        tileJSON: { tiles: ["https://example.org/{z}/{x}/{y}.png"], attribution: "提供元の出典" }
      })
    );
    const google = googleSource("gmap", "Map data ©2026 Google");
    const osm = withId("osm", new OSM());
    const stadia = withId("stadia", new StadiaMaps({ layer: "stamen_toner" }));
    const xyz = withId("xyz", new XYZ({ url: "https://example.org/{z}/{x}/{y}.png", attributions: "&copy; Example" }));
    // mapID の無い TileJSON は載せない
    const noId = tileJsonSource("No ID");
    const sources = [tileJson, tileJsonWithOption, google, osm, stadia, xyz, noId];
    display.update(sources as never, [google] as never);
    display.refreshDynamic(sources as never, FRAME);
    await flush();
    expect(display.providerAttributions).toEqual([
      {
        mapID: "tilejson",
        attributions: ['<a href="https://example.org/" target="_blank" rel="noopener noreferrer">Provider</a>']
      },
      { mapID: "gmap", attributions: ["Map data ©2026 Google"] }
    ]);
  });

  it("地図の定義の attr は返さない。TileJSON は attr があれば申告を読まず、Google は attr があっても copyright を返す", async () => {
    const { display } = setup();
    const google = googleSource("gmap", "Map data ©2026 Google", "Configured");
    const tileJson = withId("tilejson", tileJsonSource("Provider", "国土地理院"));
    display.update([google, tileJson] as never);
    display.refreshDynamic([google, tileJson] as never, FRAME);
    await flush();
    expect(display.providerAttributions).toEqual([{ mapID: "gmap", attributions: ["Map data ©2026 Google"] }]);
  });

  it("providerAttributions の値が変わったときだけ、地図の入れ物から attributionChanged を出す", async () => {
    const { map, display } = setup();
    const events: Event[] = [];
    map.addEventListener("attributionChanged", event => events.push(event));
    const src = withId("tilejson", tileJsonSource("Provider"));
    // 地図を載せただけでは値は [] のまま（まだ申告を読んでいない）: 出さない
    display.update([src] as never);
    expect(events).toHaveLength(0);
    display.refreshDynamic([src] as never, FRAME);
    await flush();
    expect(display.providerAttributions).toEqual([{ mapID: "tilejson", attributions: ["Provider"] }]);
    expect(events).toHaveLength(1);
    expect(events[0].target).toBe(map);
    expect(events[0].bubbles).toBe(true);
    expect(events[0].composed).toBe(false);
    // 同じ値の再読み取り・同じ地図の載せ直しでは出さない
    display.refreshDynamic([src] as never, FRAME);
    await flush();
    display.update([src] as never);
    expect(events).toHaveLength(1);
    // 表示から外れて値が [] になったら出す
    display.update([]);
    expect(display.providerAttributions).toEqual([]);
    expect(events).toHaveLength(2);
    // 破棄の後は出さない
    display.dispose();
    display.update([src] as never);
    display.refreshDynamic([src] as never, FRAME);
    await flush();
    expect(events).toHaveLength(2);
  });

  it("申告の無い地図どうしを切り替えても attributionChanged を出さない", async () => {
    const { map, display } = setup();
    const events: Event[] = [];
    map.addEventListener("attributionChanged", event => events.push(event));
    const osm = withId("osm", new OSM());
    const xyz = withId("xyz", new XYZ({ url: "https://example.org/{z}/{x}/{y}.png", attributions: "&copy; Example" }));
    const configured = withId("gsi", tileJsonSource("Provider", "国土地理院"));
    for (const sources of [[osm], [xyz], [configured], [osm, xyz], []]) {
      display.update(sources as never);
      display.refreshDynamic(sources as never, FRAME);
      await flush();
    }
    expect(display.providerAttributions).toEqual([]);
    expect(events).toHaveLength(0);
  });
});

describe("足した帰属表記（setExtras。地図のもの以外の、位置検索などの提供元の帰属表記）", () => {
  function setup() {
    document.body.innerHTML = `<div id="map" lang="ja"></div>`;
    const map = document.getElementById("map")!;
    const display = new AttributionDisplay(map, () => resolveAttributionLang(map));
    return { map, display };
  }
  const flush = () => new Promise(resolve => setTimeout(resolve, 0));
  const boxes = (display: AttributionDisplay) => [...display.element.children] as HTMLElement[];
  const EXTRA = "maplat-attribution-text maplat-attribution-clamp maplat-attribution-extra";

  it("地図の出典が無くても、足した帰属表記を 1 つの箱（行数の上限付き）に出す。空の配列で消える", () => {
    const { display } = setup();
    expect(display.element.hidden).toBe(true);
    display.setExtras("search", ["© Example Geocoder", "© Example Places"]);
    expect(display.element.hidden).toBe(false);
    expect(boxes(display).map(e => e.className)).toEqual([EXTRA]);
    expect(display.element.textContent).toBe("© Example Geocoder | © Example Places");
    expect(display.extraAttributions).toEqual(["© Example Geocoder", "© Example Places"]);
    display.setExtras("search", []);
    expect(boxes(display)).toEqual([]);
    expect(display.element.hidden).toBe(true);
    expect(display.extraAttributions).toEqual([]);
  });

  it("地図の出典の箱の上の段に、別の箱として出す（重ね地図・背景地図・Google の行より上）", async () => {
    const { display } = setup();
    const overlay = source(GSI_ATTR);
    const google = {
      googleMapType: "roadmap",
      get: () => undefined,
      isWmts: () => true,
      getAttributions: () => () => "Map data ©2026 Google"
    };
    display.update(displayedAttributionSources({ front: source(OSM_ATTR), overlay, back: google }), [overlay]);
    display.refreshDynamic([google], FRAME);
    await flush();
    display.setExtras("search", ["© Example Geocoder"]);
    const children = boxes(display);
    expect(children.map(e => e.className)).toEqual([
      `${EXTRA} maplat-attribution-stacked`,
      "maplat-attribution-text maplat-attribution-clamp maplat-attribution-overlay maplat-attribution-stacked",
      "maplat-attribution-text maplat-attribution-clamp maplat-attribution-base maplat-attribution-stacked",
      "maplat-attribution-google"
    ]);
    expect(children[0].textContent).toBe("© Example Geocoder");
    // Google の copyright の箱には混ざらない
    expect(children[3].textContent).toBe("Map data ©2026 Google");
    // 地図の出典の読み取り（texts）には載らない
    expect(display.texts).not.toContain("© Example Geocoder");
  });

  it("owner ごとに置き換える（同じ owner は前の分が消え、ほかの owner の分は変わらない。並びは足した順）", () => {
    const { display } = setup();
    display.setExtras("ui", ["A", "B"]);
    display.setExtras("page", ["C"]);
    expect(display.element.textContent).toBe("A | B | C");
    display.setExtras("ui", ["D"]);
    expect(display.element.textContent).toBe("D | C");
    display.setExtras("page", []);
    expect(display.element.textContent).toBe("D");
    // 知らない owner を空で呼んでも何も変わらない
    display.setExtras("nobody", []);
    expect(display.element.textContent).toBe("D");
    display.setExtras("ui", []);
    expect(display.element.hidden).toBe(true);
    // 外した後に足し直すと、後ろに並ぶ
    display.setExtras("page", ["C"]);
    display.setExtras("ui", ["A"]);
    expect(display.element.textContent).toBe("C | A");
  });

  it("狭い許可表で洗う（img・class・style・script・javascript: は落ち、リンクには rel が付く）。洗って何も残らない値は出さない", () => {
    const { display } = setup();
    display.setExtras("search", [
      '<a href="https://example.org/" class="x" style="position:fixed" onclick="alert(1)">Example</a>',
      '<img src="https://example.org/a.png" width="4000" height="4000">',
      '<script>alert(1)</script>',
      '<a href="javascript:alert(1)">bad</a>'
    ]);
    const box = boxes(display)[0];
    expect(box.querySelector("img")).toBeNull();
    expect(box.querySelector("script")).toBeNull();
    expect(box.querySelector("[class]:not(.maplat-attribution-item):not(.maplat-attribution-sep)")).toBeNull();
    expect(box.querySelector("[style]")).toBeNull();
    expect(box.querySelector("[onclick]")).toBeNull();
    const links = [...box.querySelectorAll("a")];
    expect(links.map(a => a.getAttribute("href"))).toEqual(["https://example.org/", null]);
    expect(links[0].getAttribute("target")).toBe("_blank");
    expect(links[0].getAttribute("rel")).toBe("noopener noreferrer");
    expect(box.textContent).toBe("Example | bad");
    // 洗って何も残らない値だけなら、箱ごと出さない
    display.setExtras("search", ['<img src="https://example.org/a.png">', "<script>alert(1)</script>"]);
    expect(boxes(display)).toEqual([]);
    expect(display.element.hidden).toBe(true);
  });

  it("長い値でも、行数の上限の付いた箱に入る（切る）", () => {
    const { display } = setup();
    display.setExtras("search", [`<a href="https://example.org/"><p>${"█".repeat(6000)}</p></a>`]);
    const [box] = boxes(display);
    expect(box.classList.contains("maplat-attribution-clamp")).toBe(true);
    expect(box.querySelector("p")).not.toBeNull();
  });

  it("表示の文字が同じものは 1 回だけ（owner をまたいでも・地図の出典と同じなら地図の箱に任せる）", () => {
    const { display } = setup();
    display.update([source(OSM_ATTR)]);
    display.setExtras("ui", ["A &amp; B", "A & B", OSM_ATTR]);
    display.setExtras("page", ["A & B", "C"]);
    const children = boxes(display);
    expect(children.map(e => e.textContent)).toEqual(["A & B | C", OSM_ATTR]);
    // 地図を切り替えて地図の出典から消えたら、足した側の箱に出る
    display.update([source(GSI_ATTR)]);
    expect(boxes(display).map(e => e.textContent)).toEqual([`A & B | ${OSM_ATTR} | C`, "国土地理院"]);
    // 読み取りは、地図の出典と同じものも除かない
    display.update([source(OSM_ATTR)]);
    expect(display.extraAttributions).toEqual(["A &amp; B", OSM_ATTR, "C"]);
  });

  it("地図を切り替えても（update）残り、dispose で消える", () => {
    const { display } = setup();
    display.setExtras("search", ["© Example Geocoder"]);
    display.update([source(OSM_ATTR)]);
    display.update([]);
    expect(display.element.textContent).toBe("© Example Geocoder");
    display.dispose();
    expect(display.extraAttributions).toEqual([]);
    // 破棄の後は何もしない
    display.setExtras("search", ["© Example Geocoder"]);
    expect(display.extraAttributions).toEqual([]);
  });

  it("providerAttributions は変わらず、attributionChanged も出ない", async () => {
    const { map, display } = setup();
    const events: Event[] = [];
    map.addEventListener("attributionChanged", event => events.push(event));
    const src = tileJsonSource("Provider");
    (src as { mapID?: string }).mapID = "tj";
    display.update([src] as never);
    display.refreshDynamic([src] as never, FRAME);
    await flush();
    expect(events).toHaveLength(1);
    const before = display.providerAttributions;
    display.setExtras("search", ["© Example Geocoder"]);
    display.setExtras("search", ["© Example Places"]);
    display.setExtras("search", []);
    await flush();
    expect(display.providerAttributions).toEqual(before);
    expect(events).toHaveLength(1);
  });

  it("同じ値で呼び直しても描き直さない", () => {
    const { display } = setup();
    display.setExtras("search", ["A"]);
    const box = boxes(display)[0];
    display.setExtras("search", [" A ", "A"]);
    expect(boxes(display)[0]).toBe(box);
  });

  it("normalizeExtraAttributions: 文字列でないもの・空白だけのものは捨て、前後の空白を落とし、同じ値は 1 回だけ。配列でなければ空", () => {
    expect(normalizeExtraAttributions([" A ", "A", "", "  ", 1, null, undefined, { a: 1 }, "B"])).toEqual(["A", "B"]);
    expect(normalizeExtraAttributions("A")).toEqual([]);
    expect(normalizeExtraAttributions(undefined)).toEqual([]);
    expect(normalizeExtraAttributions(null)).toEqual([]);
  });
});
