import { MAPLAT_APP_TAG as ye, featuresOf as fe, ELEMENT_ATTRIBUTES as Y, ELEMENT_PROPERTIES as Ie, MAPLAT_APP_METHODS as Te, ELEMENT_OWN_METHODS as Ae, isMapListItem as ke, isMapMeta as oe, isPoiLayer as Ee, isMaplatPoi as G, isViewpoint as X, isLngLat as Z, LIFECYCLE_PHASES as De, isLifecycleDetail as Se, isSourceLoadedDetail as Pe, isTextClickDetail as Re, LAYER_A_FEATURE_NAMES as $e, LAYER_A_FEATURE_METHODS as ge, TEXT_LAYER_LIMITS as S, LAYER_A_PRO_ATTRIBUTES as Ce, formatHiddenTextLayers as Ve, normalizeTextLayerSpec as Oe, parseHiddenTextLayers as Ne, isTextLayerId as _e, TEXT_LAYER_ID_PATTERN as ze, LAYER_A_FEATURE_EVENTS as je, MAPLAT_APP_EVENTS as ce } from "./maplat_core_common.js";
import { defineMaplatAppElementOnce as le, MaplatAppElementBase as Be } from "./maplat_core_common.js";
class K extends Error {
  constructor(t) {
    super(t), this.name = "ConformanceError";
  }
}
function m(l, t) {
  if (!l) throw new K(t);
}
function o(l, t, a) {
  const i = JSON.stringify(l), d = JSON.stringify(t);
  if (i !== d) throw new K(`${a}: expected ${d}, got ${i}`);
}
const b = (l) => new Promise((t) => setTimeout(t, l)), Q = () => new Promise((l) => typeof requestAnimationFrame == "function" ? requestAnimationFrame(() => l()) : setTimeout(l, 16));
function de(l, t) {
  const a = [], i = new MutationObserver((d) => {
    for (const f of d) f.attributeName === t && a.push(f.target.getAttribute(t));
  });
  return i.observe(l, { attributes: !0, attributeFilter: [t] }), {
    values: a,
    stop() {
      for (const d of i.takeRecords()) d.attributeName === t && a.push(l.getAttribute(t));
      i.disconnect();
    }
  };
}
function pe(l, t) {
  const a = document.elementFromPoint(l, t) ?? document.body, i = {
    bubbles: !0,
    cancelable: !0,
    composed: !0,
    clientX: l,
    clientY: t,
    pointerId: 1,
    pointerType: "mouse",
    isPrimary: !0,
    button: 0
  };
  a.dispatchEvent(new PointerEvent("pointerdown", { ...i, buttons: 1 })), a.dispatchEvent(new PointerEvent("pointerup", { ...i, buttons: 0 }));
}
const ee = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
async function I(l, t, a) {
  const i = Date.now();
  for (; ; ) {
    const d = l();
    if (d) return d;
    if (Date.now() - i > t) throw new K(`timeout: ${a}`);
    await b(20);
  }
}
function U(l, t, a) {
  return new Promise((i, d) => {
    const f = setTimeout(() => d(new K(`timeout: ${a}`)), t);
    l.then(
      (v) => {
        clearTimeout(f), i(v);
      },
      (v) => {
        clearTimeout(f), d(v);
      }
    );
  });
}
function P(l, t, a, i) {
  return U(
    new Promise((d) => {
      const f = (v) => {
        i && !i(v) || (l.removeEventListener(t, f), d(v));
      };
      l.addEventListener(t, f);
    }),
    a,
    `event "${t}"`
  );
}
function O() {
  const l = console.warn, t = [];
  return console.warn = (...a) => {
    t.push(a.map((i) => String(i)).join(" "));
  }, {
    messages: t,
    restore() {
      console.warn = l;
    }
  };
}
function te(l, t) {
  return new Promise((a) => {
    const i = new Image(), d = setTimeout(() => a(!1), t);
    i.onload = () => {
      clearTimeout(d), a(i.naturalWidth > 0);
    }, i.onerror = () => {
      clearTimeout(d), a(!1);
    }, i.src = l;
  });
}
const Fe = ["osm", "gsi", "gsi_ortho"], he = (l) => !!l && typeof l == "object" && l.name === "InvalidStateError";
function we(l) {
  const t = l.tagName ?? ye, a = l.fixture, i = l.timeout ?? 3e4, d = l.capabilities?.layout === !0, f = l.capabilities?.textClick !== !1, v = l.expectedFeatures ?? fe(l.implementation);
  let L = null;
  const M = () => (L || (L = Promise.resolve(l.register()).then(() => {
  })), L.then(() => customElements.whenDefined(t)).then(() => {
  })), u = (s) => async () => {
    await M();
    const e = new Ue(t, a, i);
    try {
      await s(e);
    } finally {
      e.cleanup();
    }
  }, w = [], p = (s, e, n) => w.push({ group: s, name: e, run: u(n) });
  p("A-形", "タグが登録され、要素は HTMLElement で implementation・version を持つ", async () => {
    m(customElements.get(t), `<${t}> is not defined`);
    const s = document.createElement(t);
    m(s instanceof HTMLElement, "element is not an HTMLElement"), o(s.implementation, l.implementation, "implementation"), m(typeof s.version == "string" && /^\d+\.\d+\.\d+/.test(s.version), `version is not semver: ${s.version}`);
  }), p("A-形", "登録をもう一度呼んでも上書きせず、例外にしない", async () => {
    const s = customElements.get(t);
    await l.register(), m(customElements.get(t) === s, "the definition was replaced");
  }), p("A-形", "light DOM（shadowRoot が null）で、操作ボタン（押せる要素）を持たない", async (s) => {
    if (!N()) return;
    const e = await s.mountReady();
    m(e.shadowRoot === null, "shadowRoot is not null (layer A must use light DOM)");
    const n = e.querySelectorAll('button, input, select, textarea, [role="button"], .ol-control');
    o(n.length, 0, "clickable controls inside the element");
  }), d && p("A-形", "既定の箱は display:block・高さ 400px で、ページの CSS が常に勝つ", async (s) => {
    const e = s.mount({ bare: !0 });
    await b(0);
    const n = getComputedStyle(e);
    o(n.display, "block", "default display"), o(Math.round(e.getBoundingClientRect().height), 400, "default height");
    const r = document.createElement("style");
    r.textContent = ".maplat-conformance-css { height: 123px; }", document.head.appendChild(r), s.onCleanup(() => r.remove()), e.classList.add("maplat-conformance-css"), o(Math.round(e.getBoundingClientRect().height), 123, "height from the page CSS");
  });
  const k = Y.filter((s) => s.kind === "boolean"), V = Y.filter((s) => s.kind === "number"), C = Y.filter((s) => s.kind === "string");
  p("A-同期", '真偽の属性: ""・"true"・属性名＝true、"false"＝false、不正値は警告して未指定', async (s) => {
    const e = s.mount({ bare: !0, connect: !1 }), n = O();
    try {
      for (const r of k) {
        const c = () => e[r.prop];
        o(c(), void 0, `${r.attr}: no attribute`);
        for (const [y, g] of [["", !0], ["true", !0], [r.attr, !0], ["false", !1]])
          e.setAttribute(r.attr, y), o(c(), g, `${r.attr}="${y}"`);
        const h = n.messages.length;
        e.setAttribute(r.attr, "bogus"), o(c(), void 0, `${r.attr}="bogus"`), m(n.messages.length > h, `${r.attr}="bogus" did not warn`), e.removeAttribute(r.attr), o(c(), void 0, `${r.attr} removed`);
      }
    } finally {
      n.restore();
    }
  }), p("A-同期", '数の属性: "" は未指定、数でない値は警告して未指定', async (s) => {
    const e = s.mount({ bare: !0, connect: !1 }), n = O();
    try {
      for (const r of V) {
        e.setAttribute(r.attr, "12"), o(e[r.prop], 12, `${r.attr}="12"`), e.setAttribute(r.attr, "0"), o(e[r.prop], 0, `${r.attr}="0"`), e.setAttribute(r.attr, ""), o(e[r.prop], void 0, `${r.attr}=""`);
        const c = n.messages.length;
        e.setAttribute(r.attr, "abc"), o(e[r.prop], void 0, `${r.attr}="abc"`), m(n.messages.length > c, `${r.attr}="abc" did not warn`), e.removeAttribute(r.attr);
      }
    } finally {
      n.restore();
    }
  }), p("A-同期", '文字列の属性: "" は未指定・そのままの値', async (s) => {
    const e = s.mount({ bare: !0, connect: !1 });
    for (const n of C)
      e.setAttribute(n.attr, ""), o(e[n.prop], void 0, `${n.attr}=""`), e.setAttribute(n.attr, "conformance-value"), o(e[n.prop], "conformance-value", `${n.attr}="conformance-value"`), e.removeAttribute(n.attr);
  }), p("A-同期", 'プロパティ → 属性の書き戻し（true→""・false→"false"・数・文字列、null・undefined→外す）', async (s) => {
    const e = s.mount({ bare: !0, connect: !1 }), n = (r, c, h) => {
      e[r.prop] = c, o(e.getAttribute(r.attr), h, `${r.prop} = ${JSON.stringify(c)} → attribute`);
    };
    for (const r of k)
      n(r, !0, ""), n(r, !1, "false"), n(r, null, null), n(r, !1, "false"), n(r, void 0, null);
    for (const r of V)
      n(r, 5, "5"), n(r, 0, "0"), n(r, null, null);
    for (const r of C)
      n(r, "x", "x"), n(r, void 0, null);
  }), p("A-同期", "プロパティのみのキーは属性へ書き戻さず、null で未指定に戻る", async (s) => {
    const e = s.mount({ bare: !0, connect: !1 }), n = e.getAttributeNames().length;
    for (const r of Ie) {
      const c = r.prop === "restoreExtensionKeys" ? ["k"] : r.prop === "maplibregl" || r.prop === "mapboxgl" ? {} : r.prop.endsWith("Template") || r.prop === "poiStyle" || r.prop.endsWith("Key") || r.prop.endsWith("Token") ? "v" : {};
      e[r.prop] = c, m(e[r.prop] === c, `${r.prop}: read back`), e[r.prop] = null, o(e[r.prop], void 0, `${r.prop} = null`);
    }
    o(e.getAttributeNames().length, n, "attributes written by property-only keys");
  }), p("A-優先", "起動時の map-id・transparency が restore より強い", async (s) => {
    const e = await s.mountReady({
      attributes: { "map-id": a.otherMapId, transparency: "30" },
      properties: { restore: { mapID: a.initialMapId, transparency: 70 } }
    });
    o(e.currentMapId, a.otherMapId, "currentMapId"), o(e.getTransparency(), 30, "getTransparency()"), o(e.initialRestore.mapID, a.otherMapId, "initialRestore.mapID");
  }), p("A-優先", 'false・0 が与えた値として残る（north-up="false"・home-margin-pixels="0"）', async (s) => {
    const e = await s.mountReady({ attributes: { "north-up": "false", "home-margin-pixels": "0" } });
    o(e.northUp, !1, "northUp"), o(e.homeMarginPixels, 0, "homeMarginPixels");
  }), p("A-起動後", "起動時キーの属性の起動後の変更は警告して無視し、作り直さない", async (s) => {
    const e = await s.mountReady(), n = e.ready, r = e.appId, c = [];
    e.addEventListener("lifecycle:setting-loaded", (y) => c.push(y));
    const h = O();
    try {
      e.setAttribute("app-id", "conformance-other-app"), e.setAttribute("app-id", "conformance-other-app-2"), await b(300), o(h.messages.length, 1, "warnings for app-id");
    } finally {
      h.restore();
    }
    o(e.appId, r, "appId after the change"), m(e.ready === n, "ready was replaced"), o(c.length, 0, "the map was recreated (lifecycle:setting-loaded)"), m(e.currentMapId !== null, "currentMapId is null after the ignored change");
  }), p("A-起動後", "起動時キーのプロパティの起動後の代入は警告して無視し、起動時の値を返す", async (s) => {
    const e = await s.mountReady(), n = e.restore, r = O();
    try {
      e.restore = { mapID: "conformance-no-such-map" }, e.restore = { mapID: "conformance-no-such-map-2" }, o(r.messages.length, 1, "warnings for restore");
    } finally {
      r.restore();
    }
    o(e.restore, n, "restore after the assignment");
  }), p("A-起動後", "起動した地図が map-id へ書き戻され、map-id の変更で地図が切り替わる", async (s) => {
    const e = await s.mountReady();
    await I(() => e.getAttribute("map-id") === a.initialMapId, i, `map-id="${a.initialMapId}" after startup`), o(e.mapId, a.initialMapId, "mapId after startup");
    const n = P(e, "mapChanged", i, (r) => r.detail?.mapID === a.otherMapId);
    e.setAttribute("map-id", a.otherMapId), await n, o(e.currentMapId, a.otherMapId, "currentMapId after map-id"), o(e.mapId, a.otherMapId, "mapId after map-id");
  }), p("A-起動後", "内部の操作（changeMap）で map-id が書き戻され、書き戻しで二重に切り替えない", async (s) => {
    const e = await s.mountReady({ attributes: { "map-id": a.initialMapId } });
    await b(200);
    const n = [];
    let r;
    e.addEventListener("mapChanged", (h) => {
      n.push(h.detail?.mapID), r === void 0 && (r = e.getAttribute("map-id"));
    });
    const c = de(e, "map-id");
    await e.changeMap(a.otherMapId), await I(() => e.currentMapId === a.otherMapId, i, "map switched by changeMap()"), await b(400), c.stop(), o(e.getAttribute("map-id"), a.otherMapId, "map-id attribute after changeMap()"), o(e.mapId, a.otherMapId, "mapId after changeMap()"), o(e.currentMapId, e.mapId, "currentMapId equals mapId"), o(r, a.otherMapId, "map-id seen by the mapChanged listener (written back before the event)"), o(n, [a.otherMapId], "mapChanged events after changeMap()"), o(c.values, [a.otherMapId], "map-id attribute mutations");
  }), p("A-起動後", "書き戻しの後に元の値を setAttribute すると、その地図へ戻せる", async (s) => {
    const e = await s.mountReady({ attributes: { "map-id": a.initialMapId } });
    await e.changeMap(a.otherMapId), await I(() => e.getAttribute("map-id") === a.otherMapId, i, "map-id written back");
    const n = P(e, "mapChanged", i, (r) => r.detail?.mapID === a.initialMapId);
    e.setAttribute("map-id", a.initialMapId), await n, o(e.currentMapId, a.initialMapId, "currentMapId after setAttribute(map-id, the first map)"), o(e.getAttribute("map-id"), a.initialMapId, "map-id attribute");
  }), p("A-起動後", "transparency の変更が state・updateState に載り、setTransparency() の変更も属性へ書き戻される", async (s) => {
    const e = await s.mountReady(), n = P(e, "updateState", i, (r) => r.detail?.transparency === 35);
    e.transparency = 35, await n, o(e.state.transparency, 35, "state.transparency"), o(e.getTransparency(), 35, "getTransparency()"), e.setTransparency(10), await I(() => e.getAttribute("transparency") === "10", i, 'transparency="10" after setTransparency(10)'), o(e.transparency, 10, "transparency property after setTransparency()"), await b(200), o(e.getTransparency(), 10, "getTransparency() after the write-back (not re-applied from the attribute)");
  }), p("A-起動後", "setTransparency() を続けて呼んでも、属性の書き戻しは描画 1 回につき 1 回で最後の値が残る", async (s) => {
    const e = await s.mountReady();
    await I(() => e.getAttribute("transparency") === "0", i, 'transparency="0" after startup'), await b(200);
    const n = de(e, "transparency");
    for (let r = 1; r <= 20; r++) e.setTransparency(r * 3);
    o(e.getAttribute("transparency"), "0", "transparency attribute right after the calls (written on the next frame)"), await Q(), await Q(), await b(300), await Q(), n.stop(), o(n.values, ["60"], "transparency attribute mutations for 20 calls in one frame"), o(e.transparency, 60, "transparency property"), o(e.getTransparency(), 60, "getTransparency()");
  }), p("A-起動後", "地図を切り替えても透過度を保つ", async (s) => {
    const e = await s.mountReady();
    e.setTransparency(40), await e.changeMap(a.otherMapId), await I(() => e.currentMapId === a.otherMapId, i, "map switched"), o(e.getTransparency(), 40, "getTransparency() after changeMap"), await I(() => e.state.transparency === 40, i, "state.transparency stays 40");
  }), p("A-メソッド", "46 の委譲メソッドと新設メソッドが関数として在る", async () => {
    const s = document.createElement(t);
    for (const e of [...Te, ...Ae])
      o(typeof s[e], "function", `typeof ${e}`);
  }), p("A-メソッド", "地図を作る前の委譲メソッドは例外を投げ、新設の読み取りは空を返す", async (s) => {
    const e = s.mount({ bare: !0, connect: !1 });
    for (const n of ["getTransparency", "changeMap", "goHome", "getMapMeta"]) {
      let r;
      try {
        e[n](a.initialMapId);
      } catch (c) {
        r = c;
      }
      m(he(r), `${n}() before creation did not throw InvalidStateError`);
    }
    o(e.listMaps(), [], "listMaps() before creation"), o(e.getViewpoint(), null, "getViewpoint() before creation"), o(e.getMapEnvelope(a.initialMapId), null, "getMapEnvelope() before creation"), o(e.getViewExtent(), null, "getViewExtent() before creation"), o(e.currentMapId, null, "currentMapId before creation"), o(e.appData, null, "appData before creation"), o(e.gpsEnabled, !1, "gpsEnabled before creation");
  }), p("A-メソッド", "listMaps・currentMapInfo・getMapMeta・appData の形", async (s) => {
    const e = await s.mountReady(), n = e.listMaps();
    m(Array.isArray(n) && n.length >= 2, "listMaps() has fewer than 2 maps");
    for (const h of n) m(ke(h), `listMaps() item has a wrong shape: ${JSON.stringify(h)}`);
    const r = n.map((h) => h.mapID);
    m(r.includes(a.initialMapId) && r.includes(a.otherMapId), `listMaps() lacks the fixture maps: ${r}`), o(new Set(r).size, r.length, "duplicated mapID in listMaps()"), m(oe(e.getMapMeta(a.otherMapId)), "getMapMeta(mapID) shape"), o(e.getMapMeta(a.otherMapId).mapID, a.otherMapId, "getMapMeta(mapID).mapID"), o(e.currentMapInfo()?.mapID, a.initialMapId, "currentMapInfo().mapID");
    const c = e.appData;
    m(c && Object.isFrozen(c), "appData is not a frozen object"), m(Object.isFrozen(e.state) && Object.isFrozen(e.initialRestore), "state / initialRestore are not frozen");
  }), p("A-メソッド", "listPoiLayers の要素は PoiLayer の形（main が先頭・addPoiLayer の icon を保つ・POI に namespaceID）", async (s) => {
    const e = await s.mountReady(), n = await I(() => e.getViewpoint(), i, "a viewpoint"), r = "conformance-layer";
    e.addPoiLayer(r, { name: "conformance", icon: ee, pois: [] }), e.addMarker({ lnglat: [n.longitude, n.latitude], name: "conformance-poi" }, r);
    const c = e.listPoiLayers();
    m(Array.isArray(c) && c.length >= 2, `listPoiLayers() has fewer than 2 layers: ${JSON.stringify(c?.length)}`);
    for (const g of c)
      m(Ee(g), `listPoiLayers() item has a wrong shape: ${JSON.stringify({ ...g, pois: g?.pois?.length })}`);
    o(c[0].namespaceID, "main", "the first layer of listPoiLayers()");
    const h = c.find((g) => g.namespaceID === r);
    m(h, `listPoiLayers() lacks ${r}`), o(h.icon, ee, "icon of the layer given to addPoiLayer()"), o(h.name, "conformance", "name of the layer given to addPoiLayer()"), o(h.pois.length, 1, "POIs of the layer after addMarker()"), m(G(h.pois[0]) && h.pois[0].namespaceID !== "", "the POI added by addMarker() has no namespaceID"), o(e.getPoiLayer(r)?.icon, ee, "getPoiLayer().icon"), m(
      e.listPoiLayers(!1, !0).every((g) => g.pois.length > 0) && e.listPoiLayers(!1, !0).some((g) => g.namespaceID === r),
      "listPoiLayers(false, true) must list only the layers with POIs"
    ), e.hidePoiLayer(r);
    const y = e.listPoiLayers(!0);
    m(y.every((g) => g.hide === !0) && y.some((g) => g.namespaceID === r), "listPoiLayers(true) must list the hidden layers"), e.showPoiLayer(r), e.removePoiLayer(r), m(!e.listPoiLayers().some((g) => g.namespaceID === r), "removePoiLayer() did not remove the layer");
  }), p("A-メソッド", "getDefaultPinIcon は既定のピンの画像の URL（選択中の画像も。地図を作る前でも答える）", async () => {
    const s = document.createElement(t), e = s.getDefaultPinIcon(), n = s.getDefaultPinIcon(!0);
    m(typeof e == "string" && e !== "", `getDefaultPinIcon(): ${JSON.stringify(e)}`), m(typeof n == "string" && n !== "", `getDefaultPinIcon(true): ${JSON.stringify(n)}`), o(s.getDefaultPinIcon(!1), e, "getDefaultPinIcon(false)"), d && (m(await te(e, i), `getDefaultPinIcon() does not load: ${e.slice(0, 80)}`), m(await te(n, i), `getDefaultPinIcon(true) does not load: ${n.slice(0, 80)}`));
  }), p("A-互換", "同梱ベースマップ（osm・gsi・gsi_ortho）の listMaps の thumbnail は実装が用意した画像の URL", async (s) => {
    const n = (await s.mountReady()).listMaps().filter((r) => Fe.includes(r.mapID));
    for (const r of n)
      m(
        typeof r.thumbnail == "string" && r.thumbnail !== "",
        `listMaps() ${r.mapID}: thumbnail is ${JSON.stringify(r.thumbnail)}`
      ), m(
        !/(^|\/)tmbs\//.test(r.thumbnail),
        `listMaps() ${r.mapID}: thumbnail points to the page's tmbs/ (${r.thumbnail}); a bundled base map must use the implementation's image`
      ), d && m(await te(r.thumbnail, i), `listMaps() ${r.mapID}: thumbnail does not load: ${r.thumbnail.slice(0, 80)}`);
  }), p("A-メソッド", "getViewpoint・viewpoint の形（changeViewpoint の後）", async (s) => {
    const e = await s.mountReady(), n = await I(() => e.getViewpoint(), i, "a viewpoint");
    m(X(n), `getViewpoint() shape: ${JSON.stringify(n)}`), o(e.viewpoint, n, "viewpoint property equals getViewpoint()"), m(e.viewpoint !== e.viewpoint, "viewpoint must return a copy");
  }), p("A-メソッド", "getRotation は数、getDirection は Promise で数が返る", async (s) => {
    const e = await s.mountReady();
    m(typeof e.getRotation() == "number", "getRotation() must return a number");
    const n = e.getDirection();
    m(typeof n?.then == "function", "getDirection() must return a Promise (thenable)");
    const r = await n;
    m(typeof r == "number" && Number.isFinite(r), `getDirection() must resolve to a number: ${r}`);
  }), p("A-メソッド", "clientPointToLngLat・lngLatToClientPoint は Promise でオブジェクトか null", async (s) => {
    const e = await s.mountReady();
    await I(() => e.getViewpoint(), i, "a viewpoint");
    const n = e.getBoundingClientRect(), r = n.left + n.width / 2, c = n.top + n.height / 2, h = e.clientPointToLngLat(r, c);
    m(typeof h?.then == "function", "clientPointToLngLat() does not return a Promise (thenable)");
    const y = await h;
    if (m(y === null || Z(y), `clientPointToLngLat() result: ${JSON.stringify(y)}`), d) {
      m(y !== null, "clientPointToLngLat(center) is null");
      const g = await e.lngLatToClientPoint(y.longitude, y.latitude);
      m(g !== null && Math.abs(g.x - r) < 2 && Math.abs(g.y - c) < 2, `round trip: ${JSON.stringify(g)}`);
    } else {
      const g = await e.lngLatToClientPoint(0, 0);
      m(g === null || typeof g.x == "number" && typeof g.y == "number", "lngLatToClientPoint() result");
    }
  }), p("A-メソッド", "getMapEnvelope は範囲の多角形か null、getViewExtent は 4 隅か null", async (s) => {
    const e = await s.mountReady();
    o(e.getMapEnvelope("conformance-no-such-map"), null, "getMapEnvelope(unknown)");
    for (const n of e.listMaps()) {
      const r = e.getMapEnvelope(n.mapID);
      o(r !== null, n.hasEnvelope, `getMapEnvelope(${n.mapID}) vs hasEnvelope`);
    }
    if (a.envelopeMapId) {
      const n = e.getMapEnvelope(a.envelopeMapId);
      m(Array.isArray(n) && n.length >= 3 && n.every(Z), `getMapEnvelope(${a.envelopeMapId})`);
    }
    if (d) {
      const n = await I(() => e.getViewExtent(), i, "getViewExtent()");
      m(n.length === 4 && n.every(Z), `getViewExtent() shape: ${JSON.stringify(n)}`);
      const r = new Set(n.map((c) => `${c.longitude.toFixed(9)},${c.latitude.toFixed(9)}`));
      o(r.size, 4, "getViewExtent(): distinct corners");
    } else {
      const n = e.getViewExtent();
      m(n === null || n.length === 4 && n.every(Z), "getViewExtent() shape");
    }
  }), p("A-メソッド", "setEnvelopes は指定・空配列・未知の地図で例外を投げない", async (s) => {
    const e = await s.mountReady(), n = a.envelopeMapId ?? a.otherMapId;
    e.setEnvelopes([
      { mapID: n, stroke: { color: "#ff0000", width: 2, lineDash: [6, 6] } },
      { mapID: n, fill: "rgba(0, 0, 255, 0.4)" },
      { mapID: "conformance-no-such-map", stroke: { color: "#000" } }
    ]), await b(100), await e.changeMap(a.otherMapId), await b(100), e.setEnvelopes([]), await b(50);
  }), p("A-メソッド", "タイルキャッシュの統計は Promise でオブジェクト（数は number）", async (s) => {
    const e = await s.mountReady(), n = await e.getMapTileCacheStatsAsync();
    m(n && typeof n == "object", "getMapTileCacheStatsAsync() result");
    for (const r of ["size", "count", "total"]) {
      const c = n[r];
      m(c === void 0 || typeof c == "number", `stats.${r} is not a number: ${c}`);
    }
    o(typeof await e.getMapTileCacheSizeAsync(), "number", "getMapTileCacheSizeAsync()"), o(typeof e.getMapCacheEnable(a.initialMapId), "boolean", "getMapCacheEnable()");
  }), p("A-メソッド", "キャッシュを持つ地図の統計には全タイル数 total が数で載る", async (s) => {
    const e = await s.mountReady();
    if (!e.supports("tile-cache")) return;
    const n = e.listMaps().find((h) => h.cacheEnable);
    if (!n) return;
    const r = await e.getMapTileCacheStatsAsync(n.mapID);
    m(r && typeof r == "object", `getMapTileCacheStatsAsync(${n.mapID}) result`), m(
      typeof r.total == "number" && Number.isFinite(r.total) && Number.isInteger(r.total) && r.total >= 0,
      `getMapTileCacheStatsAsync(${n.mapID}).total is not a tile count: ${JSON.stringify(r)}`
    ), o(typeof r.size, "number", "stats.size of a cached map"), o(typeof r.count, "number", "stats.count of a cached map");
    const c = e.listMaps().find((h) => !h.cacheEnable);
    if (c) {
      const h = await e.getMapTileCacheStatsAsync(c.mapID);
      m(
        h && typeof h == "object" && h.total === void 0,
        `getMapTileCacheStatsAsync(${c.mapID}) of a map without cache: ${JSON.stringify(h)}`
      );
    }
  }), p("A-メソッド", "requestUpdateState の拡張キーが state と updateState に載る", async (s) => {
    const e = await s.mountReady(), n = P(e, "updateState", i, (r) => r.detail?.conformanceExt === 1);
    e.requestUpdateState({ conformanceExt: 1 }), await n, o(e.state.conformanceExt, 1, "state.conformanceExt");
  }), p("A-メソッド", "zoomBy で視点の zoom が変わる", async (s) => {
    const e = await s.mountReady(), n = await I(() => e.getViewpoint(), i, "a viewpoint");
    e.zoomBy(1), await I(() => (e.getViewpoint()?.zoom ?? -1 / 0) > n.zoom + 0.5, i, "zoom increased");
  });
  const D = () => ({ lnglats: [[141.15, 39.7], [141.16, 39.71]] }), E = (s = {}) => ({
    type: "Polygon",
    lnglats: [[141.14, 39.69], [141.16, 39.69], [141.16, 39.71], [141.14, 39.69]],
    ...s
  });
  p("A-ベクター", "addLine・addVector は id（文字列）を返し、与えた id はそのまま・自動の id は重ならない", async (s) => {
    const e = await s.mountReady(), n = e.addLine(D()), r = e.addVector(E());
    m(typeof n == "string" && n !== "", `addLine() returned ${JSON.stringify(n)}`), m(typeof r == "string" && r !== "", `addVector() returned ${JSON.stringify(r)}`), m(n !== r, `two automatic ids collide: ${n}`), o(e.addVector(E({ id: "conformance-vector" })), "conformance-vector", "addVector({ id })"), o(e.addLine({ ...D(), id: 42 }), "42", "addLine({ id: 42 }) (the id is a string)"), e.clearVector();
  }), p("A-ベクター", "addLine・addVector は呼び手の data を変えない（凍結した data でも例外にしない）", async (s) => {
    const e = await s.mountReady(), n = Object.freeze({ lnglats: [[141.15, 39.7], [141.16, 39.71]], stroke: { color: "#ff0000", width: 2 } }), r = Object.freeze(E({ id: "conformance-frozen" })), c = [JSON.stringify(n), JSON.stringify(r)];
    e.addLine(n), e.addVector(r), o([JSON.stringify(n), JSON.stringify(r)], c, "the caller's data after addLine() / addVector()"), e.clearVector();
  }), p("A-ベクター", "既にある id で足すと置き換わり、1 件のまま新しい種類で数える", async (s) => {
    const e = await s.mountReady(), n = e.addLine({ ...D(), id: "conformance-replace" });
    o(n, "conformance-replace", "the id of the first addLine()"), o(e.addVector(E({ id: n })), n, "the id of the replacing addVector()"), e.clearVector({ type: "Polygon" }), o(e.removeVector(n), !1, "the Line replaced by the Polygon is gone (an entry was left behind)");
  }), p("A-ベクター", "type を省いた addVector は線として数え、{ type } の clear がその種類だけを消す", async (s) => {
    const e = await s.mountReady(), n = e.addVector(D());
    e.clearVector({ type: "Line" }), o(e.removeVector(n), !1, "addVector() without type is counted as Line");
    const r = e.addVector(E()), c = e.addLine(D());
    e.clearLine({ type: "Line" }), o(e.removeVector(c), !1, "addLine() is cleared by clearLine({ type: 'Line' })"), o(e.removeVector(r), !0, "a Polygon is not cleared by clearLine({ type: 'Line' })"), e.clearVector();
  }), p("A-ベクター", "removeVector・removeLine はその 1 件だけを消し、消したら true・無ければ false", async (s) => {
    const e = await s.mountReady(), n = e.addLine(D()), r = e.addVector(E());
    o(e.removeVector(n), !0, "removeVector(a line)"), o(e.removeVector(n), !1, "removeVector(the same id again)"), o(e.removeVector("conformance-no-such-vector"), !1, "removeVector(unknown)"), o(e.removeLine(r), !0, "removeLine(a polygon)"), o(e.removeLine(r), !1, "removeLine(the same id again)"), o(e.addVector(E({ id: n })), n, "addVector() with the removed id"), o(e.removeLine(n), !0, "removeLine(the re-added entry)");
  }), p("A-ベクター", "clearLine・clearVector は引数なしで全部、filter.type でその種類だけを消す（どちらも別名）", async (s) => {
    const e = await s.mountReady(), n = e.addLine(D()), r = e.addLine(D()), c = e.addVector(E()), h = e.addVector(E());
    e.clearVector({ type: "Line" }), o(e.removeVector(n), !1, "clearVector({ type: 'Line' }) removed the first line"), o(e.removeVector(r), !1, "clearVector({ type: 'Line' }) removed the second line"), o(e.removeVector(c), !0, "clearVector({ type: 'Line' }) kept the first polygon"), o(e.removeVector(h), !0, "clearVector({ type: 'Line' }) kept the second polygon");
    const y = e.addLine(D()), g = e.addVector(E());
    e.clearVector(), o(e.removeVector(y), !1, "clearVector() removed the line"), o(e.removeVector(g), !1, "clearVector() removed the polygon");
    const A = e.addLine(D()), _ = e.addVector(E());
    e.clearLine(), o(e.removeVector(A), !1, "clearLine() removed the line"), o(e.removeVector(_), !1, "clearLine() removed the polygon"), e.clearLine({ type: "Polygon" });
  }), p("A-イベント", "lifecycle の 7 段階が旧と同順で出て、detail は phaseId と appData だけ", async (s) => {
    const e = De.map((c) => `lifecycle:${c}`), n = await s.mountReady({ record: e }), r = s.recorded(n).filter((c) => c.type.startsWith("lifecycle:") && c.type !== "lifecycle:error");
    o(
      r.map((c) => c.type),
      e,
      "lifecycle order"
    );
    for (const c of r)
      m(Se(c.detail), `${c.type} detail keys: ${Object.keys(c.detail || {})}`);
  }), p("A-イベント", "sourceLoaded の detail は {mapID, usable}[]", async (s) => {
    const e = await s.mountReady({ record: ["sourceLoaded"] }), n = s.recorded(e).filter((c) => c.type === "sourceLoaded");
    m(n.length >= 1, "sourceLoaded was not dispatched");
    const r = n[0].detail;
    m(Pe(r), `sourceLoaded detail: ${JSON.stringify(r)}`), m(
      r.some((c) => c.mapID === a.initialMapId && c.usable),
      `sourceLoaded lacks ${a.initialMapId} as usable`
    );
  }), p("A-イベント", "イベントは CustomEvent で bubbles・composed なし・cancelable なし（mapChanged）", async (s) => {
    const e = await s.mountReady(), n = e.parentElement, r = P(n, "mapChanged", i, (h) => h.detail?.mapID === a.otherMapId);
    await e.changeMap(a.otherMapId);
    const c = await r;
    m(c instanceof CustomEvent, "not a CustomEvent"), m(c.target === e, "target is not the element"), o([c.bubbles, c.composed, c.cancelable], [!0, !1, !1], "bubbles / composed / cancelable"), m(oe(c.detail), "mapChanged detail shape");
  }), p("A-イベント", "視点の変化で changeViewpoint・moveStart・moveEnd が出る", async (s) => {
    const e = await s.mountReady();
    await I(() => e.getViewpoint(), i, "a viewpoint"), await b(400);
    const n = P(e, "changeViewpoint", i), r = P(e, "moveStart", i), c = P(e, "moveEnd", i);
    e.zoomBy(-1), m(X((await n).detail), "changeViewpoint detail shape"), await r;
    const h = await c;
    m(h.detail === null || X(h.detail), "moveEnd detail shape");
  }), d && p("A-イベント", "マーカーのクリックで clickMarker の直後に同期で clickMarkers が出る（1 件でも出す）", async (s) => {
    const e = await s.mountReady();
    await I(() => e.getViewpoint(), i, "a viewpoint"), await b(400);
    const n = e.getBoundingClientRect(), r = n.left + n.width / 2, c = n.top + n.height / 2, h = await e.clientPointToLngLat(r, c);
    m(h, "clientPointToLngLat(center) is null"), e.addMarker({ lnglat: [h.longitude, h.latitude], name: "conformance-click" }, "main");
    const y = [];
    let g, A, _, z = !1;
    const B = (R) => {
      y.push("clickMarker"), g = R.detail, z = !0, queueMicrotask(() => {
        z = !1;
      });
    }, J = (R) => {
      y.push("clickMarkers"), A = R.detail, _ === void 0 && (_ = z);
    };
    e.addEventListener("clickMarker", B), e.addEventListener("clickMarkers", J), s.onCleanup(() => {
      e.removeEventListener("clickMarker", B), e.removeEventListener("clickMarkers", J);
    });
    for (let R = 0; R < 15 && y.length === 0; R++)
      pe(r, c - 12), await b(400);
    await b(100), o(y.slice(0, 2), ["clickMarker", "clickMarkers"], "event order of a marker click"), o(_, !0, "clickMarkers was dispatched in the same task as clickMarker (synchronously right after it)"), m(G(g), `clickMarker detail: ${JSON.stringify(g)}`), m(Array.isArray(A) && A.length >= 1 && A.every(G), `clickMarkers detail: ${JSON.stringify(A)}`), o(A[0].namespaceID, g.namespaceID, "clickMarkers[0] equals clickMarker"), m(
      A.some((R) => R.name === "conformance-click"),
      "clickMarkers lacks the clicked marker"
    );
  }), d && f && p("A-イベント", "押せる文字（clickable）を押すと clickText だけが出る（clickMap は出ない）。押せない文字・隠した文字は出ない", async (s) => {
    if (!document.createElement(t).supports("text-layer")) return;
    const e = await s.mountReady();
    await I(() => e.getViewpoint(), i, "a viewpoint"), await b(400);
    const n = e.getBoundingClientRect(), r = n.left + n.width / 2, c = n.top + n.height / 2, h = await e.clientPointToLngLat(r, c);
    m(h, "clientPointToLngLat(center) is null");
    const y = [];
    let g = 0;
    const A = ($) => y.push($.detail), _ = () => g++;
    e.addEventListener("clickText", A), e.addEventListener("clickMap", _), s.onCleanup(() => {
      e.removeEventListener("clickText", A), e.removeEventListener("clickMap", _);
    });
    const z = ($) => e.setTextLayer("conformance-click", {
      items: [{ id: "target", text: "押す文字", lnglat: [h.longitude, h.latitude], clickable: $ }]
    }), B = () => pe(r, c - 22), J = async () => {
      for (let $ = 0; $ < 15; $++) {
        const q = y.length, xe = g;
        if (B(), await b(400), y.length > q) return { texts: y.length - q, maps: g - xe };
      }
      return null;
    };
    z(!0);
    const R = await J();
    m(R, "clickText was not dispatched for a clickable text"), o(R.texts, 1, "clickText count for one tap"), o(R.maps, 0, "clickMap count for a tap on a clickable text"), m(Re(y[y.length - 1]), `clickText detail: ${JSON.stringify(y[y.length - 1])}`), o(y[y.length - 1], { layer: "conformance-click", id: "target" }, "clickText detail"), z(!1);
    const se = y.length;
    let W = !1;
    for (let $ = 0; $ < 15 && !W; $++) {
      const q = g;
      B(), await b(400), W = g > q;
    }
    m(W, "clickMap was not dispatched for a text that is not clickable"), o(y.length, se, "clickText count for a text that is not clickable"), z(!0), e.hideTextLayer("conformance-click"), await b(400);
    for (let $ = 0; $ < 3; $++)
      B(), await b(300);
    o(y.length, se, "clickText count for a hidden text layer"), e.showTextLayer("conformance-click"), m(await J(), "clickText was not dispatched after the layer was shown again");
  }), p("A-機能", "supports() は機能表どおりで、未知の名前は false、作る前でも答える", async () => {
    const s = document.createElement(t);
    for (const e of $e)
      o(s.supports(e), !!v[e], `supports("${e}")`);
    o(s.supports("conformance-no-such-feature"), !1, "supports(unknown)");
  }), p("A-機能", "supports() が偽の機能つきのメソッドは要素に無い（真なら関数）", async () => {
    const s = document.createElement(t);
    for (const { method: e, feature: n } of ge)
      o(typeof s[e], s.supports(n) ? "function" : "undefined", `typeof ${e}`);
  }), p("A-機能", "setExtraAttributions() は（持つ実装なら）地図を作る前でも後でも例外を出さない", async (s) => {
    const e = document.createElement(t);
    if (!e.supports("attribution-extras")) return;
    e.setExtraAttributions("conformance", ["© Conformance"]), e.setExtraAttributions("conformance", []);
    const n = s.mount();
    await n.ready, o(n.setExtraAttributions("conformance", ["© Conformance", '<a href="https://example.org/">example</a>']), void 0, "return value"), n.setExtraAttributions("conformance-2", ["© Conformance 2"]), n.setExtraAttributions("conformance", []), n.setExtraAttributions("conformance-2", []), n.setExtraAttributions("conformance-none", []);
  });
  const x = (s, e = "t") => Array.from({ length: s }, (n, r) => ({ id: `${e}${r}`, text: `文字${r}`, lnglat: [139.7 + r % 100 * 1e-3, 35.7 + Math.floor(r / 100) * 1e-3] })), N = () => document.createElement(t).supports("text-layer"), T = (s) => s.listTextLayers().map((e) => [e.id, e.hide, e.count]);
  return p("A-文字", "setTextLayer() は地図を作る前でも例外にならず listTextLayers() に出る。作った後も残る", async (s) => {
    const e = document.createElement(t);
    if (!e.supports("text-layer")) return;
    o(e.setTextLayer("conformance", { items: x(2) }), void 0, "return value"), o(T(e), [["conformance", !1, 2]], "listTextLayers() before the map is created");
    const n = s.mount();
    n.setTextLayer("early", { items: x(3) }), await n.ready, o(T(n), [["early", !1, 3]], "listTextLayers() after the map is created"), n.setTextLayer("late", { items: x(1) }), o(T(n), [["early", !1, 3], ["late", !1, 1]], "listTextLayers() with a layer added after");
  }), p("A-文字", "listTextLayers() の形。置き換えは件数だけが替わり、順と隠した状態を保つ。形の合わない文字は数えない", async () => {
    const s = document.createElement(t);
    if (!s.supports("text-layer")) return;
    s.setTextLayer("a", { items: x(3), mapID: a.initialMapId }), s.setTextLayer("b", { items: x(1) });
    const e = s.listTextLayers();
    o(e, [
      { id: "a", hide: !1, mapID: a.initialMapId, count: 3 },
      { id: "b", hide: !1, count: 1 }
    ], "listTextLayers()"), s.hideTextLayer("a");
    const n = O();
    try {
      s.setTextLayer("a", {
        items: [
          { text: "ok1", lnglat: [139.7, 35.7] },
          { text: "", lnglat: [139.7, 35.7] },
          { text: "no position" },
          { text: "nan", lnglat: [Number.NaN, 35.7] },
          { text: "inf", lnglat: [139.7, Number.POSITIVE_INFINITY] },
          null,
          5,
          "str",
          { lnglat: [139.7, 35.7] },
          { text: "ok2", lnglat: [139.7, 35.7], clickable: !0 }
        ]
      }), o(n.messages.length, 1, "warnings for one call with malformed items"), s.setTextLayer("b", { items: x(1), mapID: void 0, hide: !0 }), s.setTextLayer("mapless", { items: [{ text: "x", x: 10, y: 20 }, { text: "y", lnglat: [139.7, 35.7] }] });
    } finally {
      n.restore();
    }
    o(T(s), [["a", !0, 2], ["b", !1, 1], ["mapless", !1, 1]], "after replacing (order and hidden state are kept; hide in the spec is not read on replace)"), o(s.listTextLayers()[0].mapID, void 0, "the replaced layer has no mapID (the new spec has none)");
    const r = Object.freeze({
      items: Object.freeze([Object.freeze({ text: "f", lnglat: Object.freeze([139.7, 35.7]), clickable: !0 })])
    });
    s.setTextLayer("frozen", r), o(T(s)[3], ["frozen", !1, 1], "frozen input"), o(r.items[0].text, "f", "the caller's value is untouched");
    const c = JSON.stringify(s.listTextLayers());
    for (const h of [void 0, null, 1, "x", []]) {
      const y = O();
      try {
        s.setTextLayer("bad-spec", h), o(y.messages.length, 1, "warnings for a non-object spec");
      } finally {
        y.restore();
      }
    }
    for (const h of ["", "has space", "a/b", "日本語", "x".repeat(65), void 0, null, 1]) {
      const y = O();
      try {
        s.setTextLayer(h, { items: x(1) }), o(y.messages.length, 1, `warnings for the id ${JSON.stringify(h)}`);
      } finally {
        y.restore();
      }
    }
    o(JSON.stringify(s.listTextLayers()), c, "the list after ignored calls"), s.setTextLayer("weird", {
      items: [{ text: "w", lnglat: [139.7, 35.7], id: 5, minZoom: "z", maxZoom: Number.NaN, clickable: "yes" }],
      color: "red",
      size: 1e3,
      lang: "not a lang!",
      minZoom: Number.NEGATIVE_INFINITY,
      mapID: 7,
      hide: "no"
    }), o(s.listTextLayers().find((h) => h.id === "weird"), { id: "weird", hide: !1, count: 1 }, "weird values");
  }), p("A-文字", "hideTextLayer・showTextLayer は state.hideTextLayer と updateState に載る。removeTextLayer は在れば true", async (s) => {
    if (!N()) return;
    const e = await s.mountReady();
    e.setTextLayer("a", { items: x(2) }), e.setTextLayer("b", { items: x(2) });
    const n = async (r, c) => {
      const h = P(e, "updateState", i, (y) => y.detail?.hideTextLayer === c);
      r(), await h, o(e.state.hideTextLayer, c, "state.hideTextLayer");
    };
    await n(() => e.hideTextLayer("a"), "a"), o(T(e), [["a", !0, 2], ["b", !1, 2]], "after hide a"), await n(() => e.hideTextLayer("b"), "a,b"), await n(() => e.showTextLayer("a"), "b"), o(T(e), [["a", !1, 2], ["b", !0, 2]], "after show a"), e.hideTextLayer("b"), e.showTextLayer("a"), await b(120), o(e.state.hideTextLayer, "b", "state after redundant calls"), await n(() => o(e.removeTextLayer("b"), !0, "removeTextLayer(existing)"), ""), o(T(e), [["a", !1, 2]], "after removing b"), o(e.removeTextLayer("b"), !1, "removeTextLayer(missing)"), o(e.removeTextLayer("never-added"), !1, "removeTextLayer(never added)"), await n(() => e.hideTextLayer("later"), "later"), e.setTextLayer("later", { items: x(1) }), o(T(e), [["a", !1, 2], ["later", !0, 1]], "a layer added after its id was hidden starts hidden"), await n(() => e.removeTextLayer("later"), ""), e.setTextLayer("later", { items: x(1) }), o(T(e)[1], ["later", !1, 1], "a re-added layer is not hidden"), await n(() => e.setTextLayer("starts-hidden", { items: x(1), hide: !0 }), "starts-hidden"), o(T(e)[2], ["starts-hidden", !0, 1], "hide: true on first add");
  }), p("A-文字", "文字のレイヤーは listPoiLayers()・state.hideLayer・poi_number を変えない。hideAllMarkers() は state.hideTextLayer を変えない", async (s) => {
    if (!N()) return;
    const e = await s.mountReady();
    await I(() => e.getViewpoint(), i, "a viewpoint"), await b(400);
    const n = () => JSON.stringify(e.listPoiLayers().map((A) => [A.namespaceID, !!A.hide, A.pois.length])), r = n(), c = e.state.hideLayer;
    let h = 0;
    const y = () => h++;
    e.addEventListener("poi_number", y), s.onCleanup(() => e.removeEventListener("poi_number", y)), e.setTextLayer("t", { items: x(5) }), e.hideTextLayer("t"), e.showTextLayer("t"), e.hideTextLayer("t"), await I(() => e.state.hideTextLayer === "t", i, "state.hideTextLayer"), await b(200), o(n(), r, "listPoiLayers() after text layer operations"), o(e.state.hideLayer, c, "state.hideLayer after text layer operations"), o(h, 0, "poi_number events during text layer operations");
    const g = P(e, "updateState", i, (A) => A.detail?.hideMarker === 1);
    e.hideAllMarkers(), await g, o(e.state.hideTextLayer, "t", "state.hideTextLayer after hideAllMarkers()"), o(T(e), [["t", !0, 5]], "text layers after hideAllMarkers()"), e.showTextLayer("t"), await I(() => e.state.hideTextLayer === "", i, "state.hideTextLayer after show"), o(e.state.hideMarker, 1, "hideMarker is not changed by showTextLayer()"), e.showAllMarkers();
  }), p("A-優先", "restore.hideTextLayer で起動すると state.hideTextLayer が残り、後から足した id は隠れて始まる", async (s) => {
    if (!N()) return;
    const e = await s.mountReady({ properties: { restore: { hideTextLayer: "a" } } });
    o(e.initialRestore.hideTextLayer, "a", "initialRestore.hideTextLayer"), o(e.state.hideTextLayer, "a", "state.hideTextLayer at startup"), e.setTextLayer("a", { items: x(1) }), e.setTextLayer("b", { items: x(1) }), o(T(e), [["a", !0, 1], ["b", !1, 1]], "a restored hidden id starts hidden; the others are shown"), o(e.state.hideTextLayer, "a", "state.hideTextLayer after adding layers");
    const n = s.mount({ properties: { restore: { hideTextLayer: "x,y" } } });
    n.setTextLayer("x", { items: x(1) }), n.showTextLayer("y"), await n.ready, o(n.state.hideTextLayer, "x", "restored hidden ids minus the ones the caller touched first"), o(T(n), [["x", !0, 1]], "layer x is hidden by the restored value");
  }), p("A-優先", "restoreSession の localStorage から hideTextLayer も読む", async (s) => {
    if (!N()) return;
    const e = await s.mountReady({ attributes: { "restore-session": "" } }), n = ["epoch", "mapID", "sourceID", "x", "y", "zoom", "rotation", "transparency", "hideMarker", "hideLayer", "hideTextLayer", "backgroundID", "backID"], r = n.map((g) => [g, localStorage.getItem(g)]);
    s.onCleanup(() => {
      for (const [g, A] of r)
        A === null ? localStorage.removeItem(g) : localStorage.setItem(g, A);
    });
    for (const g of n) localStorage.removeItem(g);
    e.remove(), await b(50);
    let c = await s.mountReady({ attributes: { "restore-session": "" } });
    await I(() => c.getViewpoint(), i, "a viewpoint"), c.setTextLayer("saved", { items: x(1) });
    const h = P(c, "updateState", i, (g) => g.detail?.hideTextLayer === "saved");
    if (c.hideTextLayer("saved"), await h, o(localStorage.getItem("hideTextLayer"), "saved", "localStorage.hideTextLayer"), c.remove(), c = null, await b(50), !N()) return;
    const y = await s.mountReady({ attributes: { "restore-session": "" } });
    o(y.initialRestore.hideTextLayer, "saved", "initialRestore.hideTextLayer"), o(y.state.hideTextLayer, "saved", "state.hideTextLayer"), y.setTextLayer("saved", { items: x(1) }), o(T(y), [["saved", !0, 1]], "the saved id starts hidden");
  }), p("A-文字", "地図を切り替えても、要素を外して付け直しても、listTextLayers() と隠した状態が保たれる", async (s) => {
    if (!N()) return;
    const e = await s.mountReady({ attributes: { "map-id": a.initialMapId } });
    e.setTextLayer("a", { items: x(2), mapID: a.initialMapId }), e.setTextLayer("b", { items: x(1) });
    const n = P(e, "updateState", i, (h) => h.detail?.hideTextLayer === "a");
    e.hideTextLayer("a"), await n;
    const r = [["a", !0, 2], ["b", !1, 1]];
    await e.changeMap(a.otherMapId), await I(() => e.currentMapId === a.otherMapId, i, "map switched by changeMap()"), o(T(e), r, "after changeMap"), o(e.state.hideTextLayer, "a", "state.hideTextLayer after changeMap"), await e.changeMap(a.initialMapId), await I(() => e.currentMapId === a.initialMapId, i, "map switched back"), o(T(e), r, "after changing the map back");
    const c = e.parentElement;
    e.remove(), await b(50), o(T(e), r, "while the element is detached"), c.appendChild(e), await U(e.ready, i, "ready after re-append"), o(T(e), r, "after re-append"), await I(() => e.state.hideTextLayer === "a", i, "state.hideTextLayer after re-append"), e.showTextLayer("a"), await I(() => e.state.hideTextLayer === "", i, "state.hideTextLayer after show"), o(T(e), [["a", !1, 2], ["b", !1, 1]], "after show on the re-created map");
  }), p("A-文字", "3,000 件を渡して例外にならず count が 3,000。上限（1 レイヤー・全体・レイヤー数・文字数・行数）を超えた分は数えない", async () => {
    const s = document.createElement(t);
    if (!s.supports("text-layer")) return;
    s.setTextLayer("many", { items: x(3e3) }), o(s.listTextLayers()[0].count, 3e3, "3,000 items");
    const e = O();
    try {
      s.setTextLayer("many", { items: x(S.itemsPerLayer + 1) }), o(s.listTextLayers()[0].count, S.itemsPerLayer, "per-layer limit"), o(e.messages.length, 1, "warnings for one call over the per-layer limit"), s.setTextLayer("more", { items: x(S.itemsPerLayer) }), s.setTextLayer("over", { items: x(10) });
      const c = Object.fromEntries(s.listTextLayers().map((h) => [h.id, h.count]));
      o(c, { many: 5e3, more: 5e3, over: 0 }, "total limit"), s.setTextLayer("many", { items: x(100) }), s.setTextLayer("over", { items: x(10) }), o(s.listTextLayers().map((h) => h.count), [100, 5e3, 10], "replacing frees the budget"), s.setTextLayer("long", {
        items: [
          { text: "あ".repeat(S.textLength + 50), lnglat: [139.7, 35.7] },
          { text: Array.from({ length: S.textLines + 4 }, (h, y) => `l${y}`).join(`
`), lnglat: [139.7, 35.7] }
        ]
      }), o(s.listTextLayers().find((h) => h.id === "long")?.count, 2, "texts over the length limits are kept (cut)");
    } finally {
      e.restore();
    }
    const n = document.createElement(t), r = O();
    try {
      for (let c = 0; c < S.layers + 1; c++) n.setTextLayer(`layer-${c}`, { items: x(1) });
      o(r.messages.length, 1, "warnings for the layer over the limit");
    } finally {
      r.restore();
    }
    o(n.listTextLayers().length, S.layers, "layer count limit");
  }), p("A-機能", "未対応の Pro 固有の属性・プロパティはキーごとに 1 回警告して無視する", async (s) => {
    const e = Ce.filter((n) => n.feature && !document.createElement(t).supports(n.feature));
    for (const n of e) {
      const r = s.mount({ bare: !0, connect: !1 }), c = O();
      try {
        r.setAttribute(n.attr, "map-warp"), r.setAttribute(n.attr, "maplat"), r[n.prop] = "map-warp";
        const h = c.messages.filter((y) => y.includes(n.attr) || y.includes(n.prop));
        o(h.length, 1, `warnings for ${n.attr}`), m(!/pro\b/i.test(h[0]), `the warning names the other implementation: ${h[0]}`);
      } finally {
        c.restore();
      }
      o(r[n.prop], void 0, `${n.prop} on an implementation without "${n.feature}"`);
    }
  }), p("A-破棄", "同じタスク内の付け替えでは作り直さない", async (s) => {
    const e = await s.mountReady(), n = e.ready;
    let r = 0;
    e.addEventListener("lifecycle:setting-loaded", () => r++);
    const c = e.parentElement;
    c.removeChild(e), c.appendChild(e), await b(300), m(e.ready === n, "ready was replaced"), o(r, 0, "recreated"), o(typeof e.getTransparency(), "number", "the map is still usable");
  }), p("A-破棄", "DOM から外すと破棄し、置き直すと新しい ready で作り直す", async (s) => {
    const e = await s.mountReady(), n = e.ready, r = e.parentElement;
    e.remove(), await b(50);
    let c;
    try {
      e.getTransparency();
    } catch (h) {
      c = h;
    }
    m(he(c), "methods still work after removal"), o(e.currentMapId, null, "currentMapId after removal"), r.appendChild(e), await b(0), m(e.ready !== n, "ready was not replaced"), await U(e.ready, i, "ready after re-append"), m(e.currentMapId !== null, "currentMapId after re-append");
  }), p("A-破棄", "付け直しても今の地図のまま（古い map-id から作り直さない）", async (s) => {
    const e = await s.mountReady({ attributes: { "map-id": a.initialMapId } });
    await e.changeMap(a.otherMapId), await I(() => e.currentMapId === a.otherMapId, i, "map switched by changeMap()");
    const n = e.parentElement;
    e.remove(), await b(50), n.appendChild(e), await U(e.ready, i, "ready after re-append"), o(e.currentMapId, a.otherMapId, "currentMapId after re-append"), o(e.getAttribute("map-id"), a.otherMapId, "map-id attribute after re-append");
  }), p("A-破棄", "破棄が決まった時点で ready が新しい Promise に替わり、付け直した直後も前の Promise を返さない", async (s) => {
    const e = await s.mountReady(), n = e.ready, r = e.parentElement;
    e.remove(), await b(0);
    const c = e.ready;
    m(c !== n, "ready was not replaced when the element was disposed");
    const h = /* @__PURE__ */ Symbol("pending"), y = await Promise.race([c.then(() => "resolved", () => "rejected"), b(20).then(() => h)]);
    o(y === h ? "pending" : y, "pending", "the new ready before re-append"), r.appendChild(e), m(e.ready === c, "ready was replaced again on re-append"), await U(e.ready, i, "ready after re-append"), m(e.appData !== null, "appData is null after the new ready resolved"), m(e.currentMapId !== null, "currentMapId is null after the new ready resolved");
  }), p("A-優先", "restoreSession の localStorage から restoreExtensionKeys も読む（期限内のみ）", async (s) => {
    let e = await s.mountReady();
    const n = await I(() => e.getViewpoint(), i, "a viewpoint");
    e.remove(), e = null, await b(50);
    const c = ["epoch", "mapID", "x", "y", "zoom", "rotation", "transparency", "hideMarker", "hideLayer", "backgroundID", "conformanceExt"].map((y) => [y, localStorage.getItem(y)]);
    s.onCleanup(() => {
      for (const [y, g] of c)
        g === null ? localStorage.removeItem(y) : localStorage.setItem(y, g);
    }), localStorage.setItem("epoch", `${Math.floor(Date.now() / 1e3)}`), localStorage.setItem("mapID", a.initialMapId), localStorage.setItem("x", `${n.x}`), localStorage.setItem("y", `${n.y}`), localStorage.setItem("zoom", `${n.zoom}`), localStorage.setItem("rotation", "0"), localStorage.setItem("transparency", "20"), localStorage.setItem("conformanceExt", "1");
    const h = await s.mountReady({
      attributes: { "restore-session": "" },
      properties: { restoreExtensionKeys: ["conformanceExt", "conformanceMissing"] }
    });
    o(h.initialRestore.conformanceExt, "1", "initialRestore.conformanceExt"), m(!("conformanceMissing" in h.initialRestore), "a missing extension key was added"), o(h.initialRestore.mapID, a.initialMapId, "initialRestore.mapID"), o(h.getTransparency(), 20, "transparency from localStorage");
  }), p("A-優先", "restoreSession で保存した hideMarker が、作り直した要素の initialRestore に入る", async (s) => {
    const e = ["epoch", "mapID", "sourceID", "x", "y", "zoom", "rotation", "transparency", "hideMarker", "hideLayer", "backgroundID", "backID"], n = e.map((y) => [y, localStorage.getItem(y)]);
    s.onCleanup(() => {
      for (const [y, g] of n)
        g === null ? localStorage.removeItem(y) : localStorage.setItem(y, g);
    });
    for (const y of e) localStorage.removeItem(y);
    let r = await s.mountReady({ attributes: { "restore-session": "" } });
    await I(() => r.getViewpoint(), i, "a viewpoint");
    const c = P(r, "updateState", i, (y) => y.detail?.hideMarker === 1);
    r.hideAllMarkers(), await c, o(localStorage.getItem("hideMarker"), "1", "localStorage.hideMarker after hideAllMarkers()"), r.remove(), r = null, await b(50);
    const h = await s.mountReady({ attributes: { "restore-session": "" } });
    o(h.initialRestore.hideMarker, 1, "initialRestore.hideMarker"), await I(() => h.state.hideMarker === 1, i, "state.hideMarker from the session");
  }), w;
}
class Ue {
  constructor(t, a, i) {
    this.tag = t, this.fx = a, this.timeout = i;
    const d = document.createElement("div");
    d.className = "maplat-conformance-container", d.style.cssText = "position:relative;width:480px;height:360px;", document.body.appendChild(d), this.#e = d, this.#n.push(() => d.remove());
  }
  tag;
  fx;
  timeout;
  #n = [];
  #t = /* @__PURE__ */ new WeakMap();
  #e;
  onCleanup(t) {
    this.#n.push(t);
  }
  mount(t = {}) {
    const a = document.createElement(this.tag), i = { ...t.bare ? {} : this.fx.attributes || {}, ...t.attributes || {} }, d = { ...t.bare ? {} : this.fx.properties || {}, ...t.properties || {} };
    for (const [f, v] of Object.entries(d)) a[f] = v;
    for (const [f, v] of Object.entries(i)) a.setAttribute(f, v);
    if (t.record) {
      const f = [];
      this.#t.set(a, f);
      for (const v of t.record) a.addEventListener(v, (L) => f.push(L));
    }
    return t.connect !== !1 && this.#e.appendChild(a), a;
  }
  async mountReady(t = {}) {
    const a = this.mount(t);
    return await U(a.ready, this.timeout, "ready"), a;
  }
  recorded(t) {
    return this.#t.get(t) || [];
  }
  cleanup() {
    for (const t of this.#n.reverse())
      try {
        t();
      } catch {
      }
    this.#n = [];
  }
}
function et(l, t) {
  const a = we(l), i = [...new Set(a.map((d) => d.group))];
  t.describe(`layer A conformance (${l.implementation})`, () => {
    for (const d of i)
      t.describe(d, () => {
        for (const f of a.filter((v) => v.group === d))
          t.it(f.name, () => f.run(), (l.timeout ?? 3e4) * 3);
      });
  });
}
async function tt(l, t) {
  const a = [];
  for (const i of we(l)) {
    const d = Date.now();
    let f;
    try {
      await i.run(), f = { group: i.group, name: i.name, ok: !0, ms: Date.now() - d };
    } catch (v) {
      f = {
        group: i.group,
        name: i.name,
        ok: !1,
        error: v instanceof Error ? `${v.name}: ${v.message}` : String(v),
        ms: Date.now() - d
      };
    }
    a.push(f), t?.(f);
  }
  return a;
}
class Je {
  // Map の挿入順が「足した順」。同じ id の置き換えは位置を変えない
  #n = /* @__PURE__ */ new Map();
  // 隠している id の集まり（レイヤーが在るかどうかと別に持つ）
  #t = /* @__PURE__ */ new Set();
  // 呼び手が直接触れた id（起動時の復元の値より、呼び手の指定を強くする）
  #e = /* @__PURE__ */ new Set();
  #a = !1;
  #s;
  #o;
  #c;
  constructor(t = {}) {
    this.#s = t.label ?? "<maplat-app>", this.#o = t.warn ?? ((a) => console.warn(a)), this.#c = t.onChange ?? (() => {
    });
  }
  /** 変化の通知の出し先を差し替える。 */
  setChangeListener(t) {
    this.#c = t;
  }
  /** 足した順のレイヤー（形を確かめて写した値）。 */
  get layers() {
    return [...this.#n.values()];
  }
  /** 隠している id の写し。 */
  hiddenIds() {
    return new Set(this.#t);
  }
  /** state.hideTextLayer の値（「,」でつないだ文字列。空なら ""）。 */
  hiddenValue() {
    return Ve(this.#t);
  }
  /** 隠している id が 1 つでも在るか。 */
  get hasHidden() {
    return this.#t.size > 0;
  }
  list() {
    return [...this.#n.values()].map((t) => ({
      id: t.id,
      hide: this.#t.has(t.id),
      ...t.mapID !== void 0 ? { mapID: t.mapID } : {},
      count: t.items.length
    }));
  }
  /** setTextLayer。合わない id・形の合わない引数は警告して無視する（例外にしない）。 */
  set(t, a) {
    if (!this.#l("setTextLayer", t)) return;
    const i = this.#n.get(t);
    if (!i && this.#n.size >= S.layers) {
      this.#o(
        `${this.#s}: setTextLayer("${t}") ignored: at most ${S.layers} text layers can be added.`
      );
      return;
    }
    let d = 0;
    for (const L of this.#n.values()) L.id !== t && (d += L.items.length);
    const f = Oe(t, a, S.items - d);
    if (!f) {
      this.#o(`${this.#s}: setTextLayer("${t}") ignored: the second argument must be an object.`);
      return;
    }
    this.#d(t, f.report), this.#n.set(t, f.layer);
    let v = !1;
    !i && f.hide && (this.#e.add(t), this.#t.has(t) || (this.#t.add(t), v = !0)), this.#c({ layers: !0, hidden: v });
  }
  /** removeTextLayer。在れば true。隠した状態の覚えも消す。 */
  remove(t) {
    if (!this.#l("removeTextLayer", t)) return !1;
    const a = this.#n.delete(t), i = this.#t.delete(t);
    return this.#e.add(t), (a || i) && this.#c({ layers: a, hidden: i }), a;
  }
  hide(t) {
    this.#l("hideTextLayer", t) && (this.#e.add(t), !this.#t.has(t) && (this.#t.add(t), this.#c({ layers: !1, hidden: !0 })));
  }
  show(t) {
    this.#l("showTextLayer", t) && (this.#e.add(t), this.#t.delete(t) && this.#c({ layers: !1, hidden: !0 }));
  }
  /**
   * 起動時の復元の値（restore.hideTextLayer・restoreSession の localStorage）を、隠している id の集まりの
   * 初めの値にする。最初の 1 回だけ（地図を作り直した後は、集まりが今の状態なので読み直さない）。
   * 呼び手が先に触れた id は、呼び手の指定を保つ。
   */
  seed(t) {
    if (this.#a) return;
    this.#a = !0;
    let a = !1;
    for (const i of Ne(t))
      this.#e.has(i) || this.#t.has(i) || (this.#t.add(i), a = !0);
    a && this.#c({ layers: !1, hidden: !0 });
  }
  #l(t, a) {
    return _e(a) ? !0 : (this.#o(
      `${this.#s}: ${t}() ignored: the layer id must match ${String(ze)}.`
    ), !1);
  }
  #d(t, a) {
    const i = [];
    a.malformed > 0 && i.push(`${a.malformed} malformed item(s) dropped`), a.overLimit > 0 && i.push(
      `${a.overLimit} item(s) over the limit dropped (${S.itemsPerLayer} per layer, ${S.items} in all)`
    ), a.truncated > 0 && i.push(
      `${a.truncated} text(s) cut to ${S.textLength} characters / ${S.textLines} lines`
    ), i.length > 0 && this.#o(`${this.#s}: setTextLayer("${t}"): ${i.join("; ")}.`);
  }
}
const H = 20037508342789244e-9, F = (l, t) => [
  l * H / 180,
  Math.log(Math.tan((90 + t) * Math.PI / 360)) / (Math.PI / 180) * (H / 180)
], ae = (l, t) => [
  l / H * 180,
  180 / Math.PI * (2 * Math.atan(Math.exp(t / H * 180 * Math.PI / 180)) - Math.PI / 2)
], ne = (l) => 2 * H / (256 * Math.pow(2, l)), He = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#cfd8e3"/></svg>'
)}`, qe = [24, 36], ve = (l) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="36" viewBox="0 0 24 36"><path d="M12 35C12 35 1 20 1 12A11 11 0 0 1 23 12C23 20 12 35 12 35Z" fill="${l ? "#d32f2f" : "#2e7d32"}" stroke="#fff" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="#fff"/></svg>`
)}`, Ze = ve(!1), Ke = ve(!0);
function Me(l) {
  const t = { ...l };
  return t.lnglat || (t.lnglat = [t.lng ?? t.longitude, t.lat ?? t.latitude]), delete t.lng, delete t.lat, delete t.longitude, delete t.latitude, t;
}
function Le(l) {
  for (const t of l.pois)
    t.id || (t.id = `${l.id}_${l.__nextId++}`), t.namespaceID || (t.namespaceID = `${t.id}`);
}
function me(l, t, a) {
  const i = Array.isArray(t) ? { pois: t } : t && typeof t == "object" ? { ...t } : {}, d = Array.isArray(i.pois) ? i.pois : [], f = {
    ...i,
    id: l,
    namespaceID: l,
    name: i.name ?? a,
    pois: d.filter((v) => v && typeof v == "object").map((v) => Me(v)),
    __nextId: 0
  };
  return Le(f), f;
}
function We(l) {
  return typeof l == "string" ? { mapID: l, label: l, isBasemap: !0, thumbnail: He } : l && typeof l == "object" && typeof l.mapID == "string" ? { ...l } : null;
}
class Ye extends EventTarget {
  waitReady;
  appid;
  appData = null;
  initialRestore = {};
  stateBuffer = {};
  restoreSession = !1;
  sources = [];
  displayMode = "maplat";
  /** 要素の setEnvelopes で最後に指定された枠線（試験から読む） */
  envelopes = [];
  #n;
  #t = null;
  #e = [0, 0];
  // merc
  #a = 2;
  #s = 0;
  // 度
  #o = 0;
  // 度
  #c;
  #l = !1;
  #d;
  #i = /* @__PURE__ */ new Map();
  #g;
  /** addLine／addVector で登録した線・面の登録簿（Map の挿入順が一覧の順。置き換えは末尾へ移る）。 */
  #p = /* @__PURE__ */ new Map();
  /** 自動の id の連番（clear では戻さない。Core の __vectorSeq と同じ）。 */
  #L = 0;
  #w = !1;
  /** 文字のレイヤーの登録簿の読み口（要素が渡す。クリックの当たりに使う）。無ければ文字は無い */
  textHost = null;
  /** 視点の連続変化の始まり・止まり（要素が moveStart / moveEnd に変える） */
  onMove = null;
  constructor(t) {
    super(), this.#n = t.element;
    const a = t.values, i = t.appOption;
    this.appid = a.appId ?? i.appid, this.restoreSession = !!(a.restoreSession ?? i.restoreSession);
    const d = a.restore ?? i.restore;
    d ? this.initialRestore = { ...d } : this.restoreSession && (this.initialRestore = this.#b(a.restoreExtensionKeys ?? i.restoreExtensionKeys)), a.mapId !== void 0 && (a.mapId !== this.initialRestore.mapID && delete this.initialRestore.position, this.initialRestore.mapID = a.mapId), a.transparency !== void 0 && (this.initialRestore.transparency = a.transparency), this.waitReady = this.#x(t);
  }
  // ---- 初期化 ----
  #b(t) {
    const a = {};
    try {
      const i = parseInt(localStorage.getItem("epoch") || "0", 10), d = Math.floor(Date.now() / 1e3);
      if (!i || d - i >= 3600) return a;
      if (a.mapID = localStorage.getItem("mapID") || localStorage.getItem("sourceID") || void 0, a.backgroundID = localStorage.getItem("backgroundID") || localStorage.getItem("backID") || void 0, a.position = {
        x: parseFloat(localStorage.getItem("x") || "0"),
        y: parseFloat(localStorage.getItem("y") || "0"),
        zoom: parseFloat(localStorage.getItem("zoom") || "0"),
        rotation: parseFloat(localStorage.getItem("rotation") || "0")
      }, a.transparency = parseFloat(localStorage.getItem("transparency") || "0"), a.hideMarker = parseInt(localStorage.getItem("hideMarker") || "0", 10), a.hideLayer = localStorage.getItem("hideLayer") || void 0, a.hideTextLayer = localStorage.getItem("hideTextLayer") || void 0, Array.isArray(t))
        for (const f of t) {
          if (typeof f != "string" || f in a) continue;
          const v = localStorage.getItem(f);
          v !== null && (a[f] = v);
        }
    } catch {
    }
    return a;
  }
  async #h(t, a) {
    const i = `on${t.split("-").map((f) => f[0].toUpperCase() + f.slice(1)).join("")}`, d = { phaseId: t, appData: this.appData, mapDivDocument: this.#n, core: this.#n };
    try {
      typeof a?.[i] == "function" && await a[i](d);
    } catch (f) {
      this.#r("lifecycle:error", { phaseId: t, error: f });
    }
    this.#r(`lifecycle:${t}`, d);
  }
  async #x(t) {
    const a = t.values.uiHooks ?? t.appOption.uiHooks;
    let i = t.setting;
    if (i === void 0 && this.appid) {
      const L = await fetch(`apps/${this.appid}.json`);
      if (!L.ok) throw new Error(`mock <maplat-app>: failed to load apps/${this.appid}.json (${L.status})`);
      i = await L.json();
    }
    this.appData = { ...await i }, await this.#h("setting-loaded", a), await this.#h("appdata-ready", a), await this.#h("ui-configure", a), await this.#h("core-dom-ready", a), await this.#h("ui-dom-ready", a);
    const f = (Array.isArray(this.appData.sources) ? this.appData.sources : []).map(We);
    this.sources = f.filter((L) => !!L && L.usable !== !1), this.#r(
      "sourceLoaded",
      f.map((L) => ({ mapID: L?.mapID ?? null, usable: !!L && L.usable !== !1 }))
    );
    const v = Array.isArray(this.appData.pois) ? this.appData.pois : [];
    if (this.#i.set("main", me("main", { pois: v, hide: !1 }, this.appData.appName ?? "main")), this.sources.length > 0) {
      const L = this.initialRestore, M = (L.mapID && this.#u(L.mapID) ? L.mapID : void 0) ?? (this.appData.startFrom && this.#u(this.appData.startFrom) ? this.appData.startFrom : void 0) ?? this.sources[this.sources.length - 1].mapID;
      await this.changeMap(M, L);
    }
    await this.#h("core-ready", a), await this.#h("ui-ready", a);
  }
  // ---- 道具 ----
  #r(t, a) {
    this.#w || this.dispatchEvent(new CustomEvent(t, { detail: a }));
  }
  #u(t) {
    return t ? this.sources.find((a) => a.mapID === t) : void 0;
  }
  #I() {
    const [t, a] = ae(this.#e[0], this.#e[1]);
    return {
      x: this.#e[0],
      y: this.#e[1],
      longitude: t,
      latitude: a,
      mercator_x: this.#e[0],
      mercator_y: this.#e[1],
      zoom: this.#a,
      mercZoom: this.#a,
      direction: this.#o,
      rotation: this.#s
    };
  }
  #m() {
    this.onMove?.("start"), this.#r("changeViewpoint", this.#I()), setTimeout(() => this.onMove?.("end"), 30);
  }
  /** 要素の矩形（大きさが無ければ null） */
  #y() {
    const t = this.#n.getBoundingClientRect();
    return t.width > 0 && t.height > 0 ? t : null;
  }
  pixelToLngLat(t, a) {
    const i = this.#y();
    if (!i) return null;
    const d = ne(this.#a), f = this.#e[0] + (t - i.width / 2) * d, v = this.#e[1] - (a - i.height / 2) * d, [L, M] = ae(f, v);
    return { longitude: L, latitude: M };
  }
  // ---- 旧クラスと同じ 46 のメソッド ----
  handleGPS(t, a) {
    this.#l = !!t, t ? this.#r("gps_request", void 0) : a || this.#r("gps_result", { error: "gps_off" });
  }
  getGPSEnabled() {
    return this.#l;
  }
  getRotation() {
    return this.#s;
  }
  // 本物（Core・Pro）と同じく async（契約の型 Promise<number> に揃える）
  async getDirection() {
    return this.#o;
  }
  currentMapInfo() {
    return this.#t ? this.getMapMeta(this.#t.mapID) : void 0;
  }
  mapInfo(t) {
    return this.getMapMeta(t);
  }
  async clientPointToLngLat(t, a) {
    const i = this.#y();
    if (!(!i || !this.#t))
      return this.pixelToLngLat(t - i.left, a - i.top) ?? void 0;
  }
  async lngLatToClientPoint(t, a) {
    const i = this.#y();
    if (!i || !this.#t) return;
    const [d, f] = F(t, a), v = ne(this.#a);
    return {
      x: i.left + i.width / 2 + (d - this.#e[0]) / v,
      y: i.top + i.height / 2 - (f - this.#e[1]) / v
    };
  }
  selectMarker(t) {
    this.#g = t;
  }
  unselectMarker() {
    this.#g = void 0;
  }
  getMarker(t) {
    for (const a of this.#i.values()) {
      const i = a.pois.find((d) => d.namespaceID === t || d.id === t);
      if (i) return i;
    }
  }
  updateMarker(t, a, i) {
    const d = this.getMarker(t);
    if (d) {
      if (i)
        for (const f of Object.keys(d)) f !== "id" && f !== "namespaceID" && delete d[f];
      return Object.assign(d, a), t;
    }
  }
  addMarker(t, a = "main") {
    const i = this.#i.get(a);
    if (!i) return;
    const d = Me(t);
    return i.pois.push(d), Le(i), this.#f(), d.namespaceID;
  }
  removeMarker(t) {
    for (const a of this.#i.values()) {
      const i = a.pois.findIndex((d) => d.namespaceID === t || d.id === t);
      if (i >= 0) {
        a.pois.splice(i, 1), this.#f();
        return;
      }
    }
  }
  clearMarker(t) {
    for (const a of this.#i.values()) (!t || a.id === t) && (a.pois = []);
    this.#f();
  }
  showAllMarkers() {
    this.requestUpdateState({ hideMarker: 0 });
  }
  hideAllMarkers() {
    this.requestUpdateState({ hideMarker: 1 });
  }
  listPoiLayers(t = !1, a = !1) {
    return [...this.#i.values()].filter(
      (i) => a ? i.pois.length > 0 && (!t || !!i.hide) : !t || !!i.hide
    );
  }
  showPoiLayer(t) {
    const a = this.#i.get(t);
    a && (a.hide = !1), this.#v();
  }
  hidePoiLayer(t) {
    const a = this.#i.get(t);
    a && (a.hide = !0), this.#v();
  }
  getPoiLayer(t) {
    return this.#i.get(t);
  }
  addPoiLayer(t, a) {
    this.#i.has(t) || t === "main" || this.#i.set(t, me(t, a, t));
  }
  removePoiLayer(t) {
    t !== "main" && this.#i.delete(t);
  }
  // #91: 線を足して id を返す。data.id があればその id、無ければ自動の id。
  // 呼び手の data は変えず、写しに setLine と同じ正規化（type・stroke → style）をする（Core と同じ）。
  addLine(t) {
    const a = { ...t, type: "Line" };
    return !a.style && a.stroke && (a.style = {
      stroke: a.stroke
    }), delete a.id, this.#M(t.id, a);
  }
  // 線・面を足して id を返す（data.type が "Line" または未指定なら線、それ以外は面）
  addVector(t) {
    const a = { ...t };
    return delete a.id, this.#M(t.id, a);
  }
  // id の 1 件だけを消す。消したら true、無ければ false
  removeVector(t) {
    return this.#p.delete(t);
  }
  // removeVector の別名（種類で絞らない）
  removeLine(t) {
    return this.removeVector(t);
  }
  // 引数なしは線も面も全部消す。filter.type で線だけ・面だけを消す
  clearLine(t) {
    this.clearVector(t);
  }
  clearVector(t) {
    const a = t?.type;
    if (!a) {
      this.#p.clear();
      return;
    }
    for (const i of Array.from(this.#p.values()))
      i.kind === a && this.#p.delete(i.id);
  }
  // addLine／addVector で登録した線・面の data（写し）の配列。読み取り専用（Core の getter と同じ）
  get vectors() {
    return Array.from(this.#p.values()).map((t) => t.data);
  }
  /** 登録簿に 1 件足す（既にある id なら置き換え、末尾＝描画では最前面へ移る）。 */
  #M(t, a) {
    let i;
    if (t != null)
      i = String(t);
    else
      do
        i = `vector_${++this.#L}`;
      while (this.#p.has(i));
    return this.#p.delete(i), this.#p.set(i, {
      id: i,
      data: a,
      kind: a.type === void 0 || a.type === "Line" ? "Line" : "Polygon"
    }), i;
  }
  setGPSMarker(t) {
  }
  changeMap(t, a = {}) {
    const i = this.#u(t);
    if (!i) return Promise.resolve();
    const d = !this.#t;
    this.#t = i;
    const f = i.homePosition ?? this.appData?.homePosition ?? [139.7, 35.7];
    if (d && (this.#e = F(f[0], f[1]), this.#a = i.defaultZoom ?? this.appData?.defaultZoom ?? 14), a.position && typeof a.position.x == "number" && typeof a.position.y == "number" && (this.#e = [a.position.x, a.position.y], typeof a.position.zoom == "number" && a.position.zoom > 0 && (this.#a = a.position.zoom)), this.requestUpdateState({ mapID: i.mapID }), this.#r("mapChanged", this.getMapMeta(i.mapID)), this.setTransparency(a.transparency ?? this.getTransparency()), a.hideLayer) {
      for (const v of a.hideLayer.split(",")) {
        const L = this.#i.get(v);
        L && (L.hide = !0);
      }
      this.#v();
    }
    return a.hideMarker && this.hideAllMarkers(), this.#f(), this.#m(), Promise.resolve();
  }
  requestUpdateState(t) {
    if (this.stateBuffer = Object.assign(this.stateBuffer, t), this.restoreSession)
      try {
        localStorage.setItem("epoch", `${Math.floor(Date.now() / 1e3)}`);
        for (const [a, i] of Object.entries(t))
          if (a === "position" && i && typeof i == "object")
            for (const [d, f] of Object.entries(i)) localStorage.setItem(d, String(f));
          else
            localStorage.setItem(a, String(i));
      } catch {
      }
    this.#d && clearTimeout(this.#d), this.#d = setTimeout(() => {
      this.#d = void 0, this.#r("updateState", { ...this.stateBuffer });
    }, 50);
  }
  setTransparency(t) {
    this.#c = t, this.requestUpdateState({ transparency: t });
  }
  getTransparency() {
    return this.#c ?? 0;
  }
  setViewpoint(t) {
    typeof t.longitude == "number" && typeof t.latitude == "number" && (this.#e = F(t.longitude, t.latitude));
    const a = t.mercZoom ?? t.zoom;
    typeof a == "number" && (this.#a = a), typeof t.rotation == "number" && (this.#s = t.rotation), typeof t.direction == "number" && (this.#o = t.direction), this.#m();
  }
  goHome() {
    const t = this.#t?.homePosition ?? this.appData?.homePosition;
    t && (this.#e = F(t[0], t[1])), this.#a = this.#t?.defaultZoom ?? this.appData?.defaultZoom ?? this.#a, this.#m();
  }
  resetRotation() {
    this.#s = 0, this.#m();
  }
  resetDirection() {
    this.#o = 0, this.#m();
  }
  resetCirculation() {
    this.#s = 0, this.#o = 0, this.#m();
  }
  getMapMeta(t) {
    const a = t ? this.#u(t) : this.#t;
    if (a)
      return { ...a.meta || {}, mapID: a.mapID, label: a.label ?? a.mapID };
  }
  getMapCacheEnable(t) {
    return !!(t ? this.#u(t) : this.#t)?.cacheEnable;
  }
  async getMapTileCacheStatsAsync(t) {
    if (!this.getMapCacheEnable(t)) return {};
    const i = (t ? this.#u(t) : this.#t)?.tileCacheTotal;
    return typeof i == "number" ? { size: 0, count: 0, total: i } : { size: 0, count: 0 };
  }
  async getMapTileCacheSizeAsync(t) {
    return (await this.getMapTileCacheStatsAsync(t)).size || 0;
  }
  async clearMapTileCacheAsync(t) {
  }
  async fetchAllMapTileCacheAsync(t, a) {
    if (!this.getMapCacheEnable(t)) {
      a("stop", {});
      return;
    }
    a("proceed", { processed: 0, total: 0 }), a("finish", { processed: 0, total: 0, size: 0, count: 0 });
  }
  async cancelMapTileCacheAsync(t) {
  }
  // ---- 要素から呼ぶもの ----
  /**
   * 要素の上のクリック（タップ）。マーカー（既定のピンの大きさ・下端の中央が POI の位置）に当たれば
   * clickMarker と、その直後に同期で clickMarkers（重なる全部。1 件でも出す）を出す。当たらなければ clickMap*。
   */
  tapAt(t, a) {
    const i = this.#y();
    if (!i || !this.#t || this.#w) return;
    const d = ne(this.#a), f = !!this.stateBuffer.hideMarker, v = [];
    if (!f) {
      for (const k of this.#i.values())
        if (!k.hide)
          for (const V of k.pois) {
            const C = V.lnglat;
            if (!Array.isArray(C) || !Number.isFinite(C[0]) || !Number.isFinite(C[1])) continue;
            const [D, E] = F(C[0], C[1]), x = i.left + i.width / 2 + (D - this.#e[0]) / d, N = i.top + i.height / 2 - (E - this.#e[1]) / d, T = t - x, s = a - N;
            Math.abs(T) <= qe[0] / 2 && s <= 0 && s >= -36 && v.push(V);
          }
    }
    if (v.length > 0) {
      this.#r("clickMarker", v[0]), this.#r("clickMarkers", v);
      return;
    }
    const L = this.#T(t, a, i, d);
    if (L) {
      this.#r("clickText", L);
      return;
    }
    const M = this.#e[0] + (t - i.left - i.width / 2) * d, u = this.#e[1] - (a - i.top - i.height / 2) * d;
    this.#r("clickMapXy", [M, u]), this.#r("clickMapMerc", [M, u]);
    const [w, p] = ae(M, u);
    this.#r("clickMap", { longitude: w, latitude: p });
  }
  /**
   * 押した点にある、押せる文字（clickable）の { layer, id }。模擬は文字を描かないので、箱は大きさの見積もり
   * （下端の中央が地点の 10px 上・字の幅は 1 字 = 大きさ・上下 7px・左右 5px の余白）で当てる。隠している
   * レイヤー・ほかの地図に結んだレイヤー・拡大の範囲の外・x・y の文字（模擬は紙の座標を知らない）は当たらない。
   * 間引きは模擬では行わない（並びが先の文字が先に当たる）。
   */
  #T(t, a, i, d) {
    const f = this.textHost;
    if (!f || !this.#t) return null;
    const v = f.hidden(), L = (M, u) => (M === void 0 || this.#a >= M) && (u === void 0 || this.#a <= u);
    for (const M of f.layers())
      if (!v.has(M.id) && !(M.mapID !== void 0 && M.mapID !== this.#t.mapID) && L(M.minZoom, M.maxZoom))
        for (const u of M.items) {
          if (!u.clickable || !u.lnglat || u.x !== void 0 || !L(u.minZoom, u.maxZoom)) continue;
          const [w, p] = F(u.lnglat[0], u.lnglat[1]), k = t - (i.left + i.width / 2 + (w - this.#e[0]) / d), V = a - (i.top + i.height / 2 - (p - this.#e[1]) / d), C = u.text.split(`
`), D = Math.max(...C.map((x) => Array.from(x).length)) * M.size + 10, E = C.length * Math.round(M.size * 1.3) + 14;
          if (Math.abs(k) <= D / 2 && V <= -10 && V >= -10 - E) return { layer: M.id, id: u.id };
        }
    return null;
  }
  zoomBy(t) {
    this.#a += t, this.#m();
  }
  viewExtent() {
    const t = this.#y();
    if (!t || !this.#t) return null;
    const i = [
      [0, 0],
      [t.width, 0],
      [t.width, t.height],
      [0, t.height]
    ].map(([d, f]) => this.pixelToLngLat(d, f));
    return i.every(Boolean) ? i : null;
  }
  remove() {
    this.#w = !0, this.#d && clearTimeout(this.#d);
  }
  // ---- 試験から読む・起こすもの（getMockLayerAController 経由）----
  /** 選択中のマーカー（selectMarker の引数）。 */
  get selectedMarker() {
    return this.#g;
  }
  /** 中身からイベントを出す（例: outOfMap・clickMarkers・gps_result・gps_error）。 */
  fire(t, a) {
    this.#r(t, a);
  }
  /** GPS の状態を中身の都合で変える（handleGPS(false, true) 相当の内部の切替）。 */
  setGpsEnabledInternally(t) {
    this.#l = t, this.#r("gps_result", t ? { lnglat: [0, 0], acc: 10 } : { error: "gps_out_hide" });
  }
  #f() {
    let t = 0;
    for (const a of this.#i.values()) a.hide || (t += a.pois.length);
    this.#r("poi_number", t);
  }
  #v() {
    const t = [...this.#i.values()].filter((a) => a.hide).map((a) => a.id);
    this.requestUpdateState({ hideLayer: t.join(",") });
  }
}
const be = /* @__PURE__ */ new WeakMap(), ue = /* @__PURE__ */ new WeakMap();
function j(l) {
  let t = ue.get(l);
  if (!t) {
    const a = new Je({
      label: `<${l.localName}>`,
      onChange: (i) => {
        i.hidden && ie(l)?.requestUpdateState({ hideTextLayer: a.hiddenValue() });
      }
    });
    t = a, ue.set(l, t);
  }
  return t;
}
const re = /* @__PURE__ */ new WeakMap();
function at(l) {
  return Object.fromEntries([...re.get(l) ?? []].map(([t, a]) => [t, [...a]]));
}
function ie(l) {
  return be.get(l)?.() ?? null;
}
function Ge(l = {}) {
  const t = l.implementation ?? "core", a = l.version ?? "0.0.0-mock", i = Object.freeze({
    ...fe(t),
    ...Object.fromEntries(
      Object.entries(l.features ?? {}).filter(([, M]) => typeof M == "boolean")
    )
  }), d = i["display-mode"] === !0, f = i["text-layer"] === !0;
  class v extends Be {
    implementation = t;
    version = a;
    #n = [];
    #t = null;
    #e;
    #a = !1;
    #s = null;
    constructor() {
      if (super(), this.addEventListener("pointerdown", (u) => {
        u.pointerType === "mouse" && u.button !== 0 || (this.#s = { pointerId: u.pointerId, x: u.clientX, y: u.clientY, t: u.timeStamp });
      }), this.addEventListener("pointerup", (u) => {
        const w = this.#s;
        if (this.#s = null, !w || w.pointerId !== u.pointerId || Math.hypot(u.clientX - w.x, u.clientY - w.y) >= 9 || u.timeStamp - w.t > 250) return;
        const p = this.currentImplementation();
        p && this.isImplementationReady() && p.tapAt(u.clientX, u.clientY);
      }), typeof this.attachShadow == "function") {
        const u = this.attachShadow({ mode: "closed" }), w = document.createElement("div");
        w.style.cssText = "font:12px system-ui;color:#555;padding:4px;", w.textContent = "maplat-app (mock)", u.appendChild(w), this.#t = w;
      }
      be.set(this, () => this.currentImplementation());
    }
    features() {
      return i;
    }
    forwardedEvents() {
      const u = je.filter((w) => i[w.feature] === !0).map((w) => w.event);
      return u.length > 0 ? [...ce, ...u] : ce;
    }
    createImplementation(u) {
      const w = new Ye(u);
      if (w.envelopes = this.#n, f) {
        const p = j(this);
        w.textHost = { layers: () => p.layers, hidden: () => p.hiddenIds() };
      }
      return d && typeof u.values.displayMode == "string" && (w.displayMode = u.values.displayMode), w.onMove = (p) => {
        if (p === "start") {
          this.#e && clearTimeout(this.#e), this.#a || (this.#a = !0, this.dispatchLayerAEvent("moveStart", {}));
          return;
        }
        this.#e && clearTimeout(this.#e), this.#e = setTimeout(() => {
          this.#e = void 0, this.#a && (this.#a = !1, this.dispatchLayerAEvent("moveEnd", this.viewpoint));
        }, 150);
      }, w;
    }
    onImplementationReady(u) {
      if (!f) return;
      const w = j(this);
      w.seed(u.initialRestore.hideTextLayer), w.hasHidden && u.requestUpdateState({ hideTextLayer: w.hiddenValue() });
    }
    onImplementationEvent(u, w) {
      u === "mapChanged" && this.#t && (this.#t.textContent = `maplat-app (mock): ${w?.mapID ?? "-"}`);
    }
    onImplementationDetached(u) {
      this.#e && clearTimeout(this.#e), this.#a = !1;
    }
    applyRuntimeChanges(u, w, p) {
      if (d && w.has("displayMode")) {
        const k = p("displayMode", void 0, "maplat");
        k !== u.displayMode && (u.displayMode = k, u.fire("modechange", { mode: k }));
      }
    }
    listMaps() {
      const u = this.currentImplementation();
      return u ? u.sources.map((w) => ({
        mapID: w.mapID,
        label: w.label ?? w.mapID,
        thumbnail: w.thumbnail ?? null,
        isBasemap: !!w.isBasemap,
        isOldMap: !!w.isOldMap,
        isOverlay: !!w.isOverlay,
        hasEnvelope: Array.isArray(w.envelope) && w.envelope.length >= 3,
        cacheEnable: !!w.cacheEnable
      })) : [];
    }
    setEnvelopes(u) {
      this.#n = Array.isArray(u) ? u.map((p) => ({ ...p })) : [];
      const w = this.currentImplementation();
      w && (w.envelopes = this.#n);
    }
    getMapEnvelope(u) {
      const p = this.currentImplementation()?.sources.find((k) => k.mapID === u);
      return !p || !Array.isArray(p.envelope) || p.envelope.length < 3 ? null : p.envelope.map(([k, V]) => ({ longitude: k, latitude: V }));
    }
    getViewExtent() {
      const u = this.currentImplementation();
      return u && this.isImplementationReady() ? u.viewExtent() : null;
    }
    zoomBy(u) {
      this.requireImplementation("zoomBy").zoomBy(u);
    }
    getDefaultPinIcon(u = !1) {
      return u ? Ke : Ze;
    }
  }
  const L = {
    setDisplayMode(M) {
      const u = ie(this);
      if (!u)
        throw new DOMException("<maplat-app>.setDisplayMode(): the map is not created yet.", "InvalidStateError");
      return u.displayMode !== M && (u.displayMode = M, u.fire("modechange", { mode: M })), Promise.resolve();
    },
    getDisplayMode() {
      const M = ie(this);
      return M ? M.displayMode : null;
    },
    setExtraAttributions(M, u) {
      const w = re.get(this) ?? /* @__PURE__ */ new Map();
      re.set(this, w);
      const p = Array.isArray(u) ? u.filter((k) => typeof k == "string") : [];
      p.length > 0 ? w.set(String(M), p) : w.delete(String(M));
    },
    // 文字のレイヤー: 模擬は描かない。登録簿（作り直しても残る）と状態・クリックの当たりだけを真似る
    setTextLayer(M, u) {
      j(this).set(M, u);
    },
    removeTextLayer(M) {
      return j(this).remove(M);
    },
    showTextLayer(M) {
      j(this).show(M);
    },
    hideTextLayer(M) {
      j(this).hide(M);
    },
    listTextLayers() {
      return j(this).list();
    }
  };
  for (const { method: M, feature: u } of ge)
    i[u] === !0 && Object.defineProperty(v.prototype, M, {
      configurable: !0,
      writable: !0,
      value: L[M]
    });
  return v;
}
function nt(l = ye, t = {}) {
  const a = typeof customElements < "u" ? customElements.get(l) : void 0;
  if (a)
    return le(a, l, "the mock layer A"), a;
  const i = Ge(t);
  return le(i, l, "the mock layer A"), i;
}
export {
  K as ConformanceError,
  Ye as MockLayerAApp,
  we as createLayerAConformanceCases,
  Ge as createMockMaplatAppClass,
  nt as defineMockMaplatApp,
  at as getMockExtraAttributions,
  ie as getMockLayerAController,
  et as runLayerAConformance,
  tt as runLayerAConformanceInPage
};
//# sourceMappingURL=maplat_core_conformance.js.map
