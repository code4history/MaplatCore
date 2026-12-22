import { MAPLAT_APP_TAG as ne, featuresOf as oe, ELEMENT_ATTRIBUTES as z, ELEMENT_PROPERTIES as de, MAPLAT_APP_METHODS as me, ELEMENT_OWN_METHODS as ue, isMapListItem as he, isMapMeta as G, isPoiLayer as fe, isMaplatPoi as B, isViewpoint as j, isLngLat as O, LIFECYCLE_PHASES as ye, isLifecycleDetail as ge, isSourceLoadedDetail as we, LAYER_A_FEATURE_NAMES as Me, LAYER_A_FEATURE_METHODS as ie, LAYER_A_PRO_ATTRIBUTES as ve, MAPLAT_APP_EVENTS as Y, LAYER_A_PRO_EVENTS as Ie } from "./maplat_core_common.js";
import { defineMaplatAppElementOnce as Q, MaplatAppElementBase as be } from "./maplat_core_common.js";
class _ extends Error {
  constructor(t) {
    super(t), this.name = "ConformanceError";
  }
}
function d(l, t) {
  if (!l) throw new _(t);
}
function s(l, t, a) {
  const i = JSON.stringify(l), p = JSON.stringify(t);
  if (i !== p) throw new _(`${a}: expected ${p}, got ${i}`);
}
const I = (l) => new Promise((t) => setTimeout(t, l)), F = () => new Promise((l) => typeof requestAnimationFrame == "function" ? requestAnimationFrame(() => l()) : setTimeout(l, 16));
function X(l, t) {
  const a = [], i = new MutationObserver((p) => {
    for (const h of p) h.attributeName === t && a.push(h.target.getAttribute(t));
  });
  return i.observe(l, { attributes: !0, attributeFilter: [t] }), {
    values: a,
    stop() {
      for (const p of i.takeRecords()) p.attributeName === t && a.push(l.getAttribute(t));
      i.disconnect();
    }
  };
}
function Ae(l, t) {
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
const U = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
async function b(l, t, a) {
  const i = Date.now();
  for (; ; ) {
    const p = l();
    if (p) return p;
    if (Date.now() - i > t) throw new _(`timeout: ${a}`);
    await I(20);
  }
}
function $(l, t, a) {
  return new Promise((i, p) => {
    const h = setTimeout(() => p(new _(`timeout: ${a}`)), t);
    l.then(
      (y) => {
        clearTimeout(h), i(y);
      },
      (y) => {
        clearTimeout(h), p(y);
      }
    );
  });
}
function D(l, t, a, i) {
  return $(
    new Promise((p) => {
      const h = (y) => {
        i && !i(y) || (l.removeEventListener(t, h), p(y));
      };
      l.addEventListener(t, h);
    }),
    a,
    `event "${t}"`
  );
}
function R() {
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
function J(l, t) {
  return new Promise((a) => {
    const i = new Image(), p = setTimeout(() => a(!1), t);
    i.onload = () => {
      clearTimeout(p), a(i.naturalWidth > 0);
    }, i.onerror = () => {
      clearTimeout(p), a(!1);
    }, i.src = l;
  });
}
const Ee = ["osm", "gsi", "gsi_ortho"], ee = (l) => !!l && typeof l == "object" && l.name === "InvalidStateError";
function re(l) {
  const t = l.tagName ?? ne, a = l.fixture, i = l.timeout ?? 3e4, p = l.capabilities?.layout === !0, h = l.expectedFeatures ?? oe(l.implementation);
  let y = null;
  const g = () => (y || (y = Promise.resolve(l.register()).then(() => {
  })), y.then(() => customElements.whenDefined(t)).then(() => {
  })), u = (r) => async () => {
    await g();
    const e = new Le(t, a, i);
    try {
      await r(e);
    } finally {
      e.cleanup();
    }
  }, w = [], m = (r, e, n) => w.push({ group: r, name: e, run: u(n) });
  m("A-形", "タグが登録され、要素は HTMLElement で implementation・version を持つ", async () => {
    d(customElements.get(t), `<${t}> is not defined`);
    const r = document.createElement(t);
    d(r instanceof HTMLElement, "element is not an HTMLElement"), s(r.implementation, l.implementation, "implementation"), d(typeof r.version == "string" && /^\d+\.\d+\.\d+/.test(r.version), `version is not semver: ${r.version}`);
  }), m("A-形", "登録をもう一度呼んでも上書きせず、例外にしない", async () => {
    const r = customElements.get(t);
    await l.register(), d(customElements.get(t) === r, "the definition was replaced");
  }), m("A-形", "light DOM（shadowRoot が null）で、操作ボタン（押せる要素）を持たない", async (r) => {
    const e = await r.mountReady();
    d(e.shadowRoot === null, "shadowRoot is not null (layer A must use light DOM)");
    const n = e.querySelectorAll('button, input, select, textarea, [role="button"], .ol-control');
    s(n.length, 0, "clickable controls inside the element");
  }), p && m("A-形", "既定の箱は display:block・高さ 400px で、ページの CSS が常に勝つ", async (r) => {
    const e = r.mount({ bare: !0 });
    await I(0);
    const n = getComputedStyle(e);
    s(n.display, "block", "default display"), s(Math.round(e.getBoundingClientRect().height), 400, "default height");
    const o = document.createElement("style");
    o.textContent = ".maplat-conformance-css { height: 123px; }", document.head.appendChild(o), r.onCleanup(() => o.remove()), e.classList.add("maplat-conformance-css"), s(Math.round(e.getBoundingClientRect().height), 123, "height from the page CSS");
  });
  const A = z.filter((r) => r.kind === "boolean"), T = z.filter((r) => r.kind === "number"), S = z.filter((r) => r.kind === "string");
  m("A-同期", '真偽の属性: ""・"true"・属性名＝true、"false"＝false、不正値は警告して未指定', async (r) => {
    const e = r.mount({ bare: !0, connect: !1 }), n = R();
    try {
      for (const o of A) {
        const c = () => e[o.prop];
        s(c(), void 0, `${o.attr}: no attribute`);
        for (const [M, v] of [["", !0], ["true", !0], [o.attr, !0], ["false", !1]])
          e.setAttribute(o.attr, M), s(c(), v, `${o.attr}="${M}"`);
        const f = n.messages.length;
        e.setAttribute(o.attr, "bogus"), s(c(), void 0, `${o.attr}="bogus"`), d(n.messages.length > f, `${o.attr}="bogus" did not warn`), e.removeAttribute(o.attr), s(c(), void 0, `${o.attr} removed`);
      }
    } finally {
      n.restore();
    }
  }), m("A-同期", '数の属性: "" は未指定、数でない値は警告して未指定', async (r) => {
    const e = r.mount({ bare: !0, connect: !1 }), n = R();
    try {
      for (const o of T) {
        e.setAttribute(o.attr, "12"), s(e[o.prop], 12, `${o.attr}="12"`), e.setAttribute(o.attr, "0"), s(e[o.prop], 0, `${o.attr}="0"`), e.setAttribute(o.attr, ""), s(e[o.prop], void 0, `${o.attr}=""`);
        const c = n.messages.length;
        e.setAttribute(o.attr, "abc"), s(e[o.prop], void 0, `${o.attr}="abc"`), d(n.messages.length > c, `${o.attr}="abc" did not warn`), e.removeAttribute(o.attr);
      }
    } finally {
      n.restore();
    }
  }), m("A-同期", '文字列の属性: "" は未指定・そのままの値', async (r) => {
    const e = r.mount({ bare: !0, connect: !1 });
    for (const n of S)
      e.setAttribute(n.attr, ""), s(e[n.prop], void 0, `${n.attr}=""`), e.setAttribute(n.attr, "conformance-value"), s(e[n.prop], "conformance-value", `${n.attr}="conformance-value"`), e.removeAttribute(n.attr);
  }), m("A-同期", 'プロパティ → 属性の書き戻し（true→""・false→"false"・数・文字列、null・undefined→外す）', async (r) => {
    const e = r.mount({ bare: !0, connect: !1 }), n = (o, c, f) => {
      e[o.prop] = c, s(e.getAttribute(o.attr), f, `${o.prop} = ${JSON.stringify(c)} → attribute`);
    };
    for (const o of A)
      n(o, !0, ""), n(o, !1, "false"), n(o, null, null), n(o, !1, "false"), n(o, void 0, null);
    for (const o of T)
      n(o, 5, "5"), n(o, 0, "0"), n(o, null, null);
    for (const o of S)
      n(o, "x", "x"), n(o, void 0, null);
  }), m("A-同期", "プロパティのみのキーは属性へ書き戻さず、null で未指定に戻る", async (r) => {
    const e = r.mount({ bare: !0, connect: !1 }), n = e.getAttributeNames().length;
    for (const o of de) {
      const c = o.prop === "restoreExtensionKeys" ? ["k"] : o.prop === "maplibregl" || o.prop === "mapboxgl" ? {} : o.prop.endsWith("Template") || o.prop === "poiStyle" || o.prop.endsWith("Key") || o.prop.endsWith("Token") ? "v" : {};
      e[o.prop] = c, d(e[o.prop] === c, `${o.prop}: read back`), e[o.prop] = null, s(e[o.prop], void 0, `${o.prop} = null`);
    }
    s(e.getAttributeNames().length, n, "attributes written by property-only keys");
  }), m("A-優先", "起動時の map-id・transparency が restore より強い", async (r) => {
    const e = await r.mountReady({
      attributes: { "map-id": a.otherMapId, transparency: "30" },
      properties: { restore: { mapID: a.initialMapId, transparency: 70 } }
    });
    s(e.currentMapId, a.otherMapId, "currentMapId"), s(e.getTransparency(), 30, "getTransparency()"), s(e.initialRestore.mapID, a.otherMapId, "initialRestore.mapID");
  }), m("A-優先", 'false・0 が与えた値として残る（north-up="false"・home-margin-pixels="0"）', async (r) => {
    const e = await r.mountReady({ attributes: { "north-up": "false", "home-margin-pixels": "0" } });
    s(e.northUp, !1, "northUp"), s(e.homeMarginPixels, 0, "homeMarginPixels");
  }), m("A-起動後", "起動時キーの属性の起動後の変更は警告して無視し、作り直さない", async (r) => {
    const e = await r.mountReady(), n = e.ready, o = e.appId, c = [];
    e.addEventListener("lifecycle:setting-loaded", (M) => c.push(M));
    const f = R();
    try {
      e.setAttribute("app-id", "conformance-other-app"), e.setAttribute("app-id", "conformance-other-app-2"), await I(300), s(f.messages.length, 1, "warnings for app-id");
    } finally {
      f.restore();
    }
    s(e.appId, o, "appId after the change"), d(e.ready === n, "ready was replaced"), s(c.length, 0, "the map was recreated (lifecycle:setting-loaded)"), d(e.currentMapId !== null, "currentMapId is null after the ignored change");
  }), m("A-起動後", "起動時キーのプロパティの起動後の代入は警告して無視し、起動時の値を返す", async (r) => {
    const e = await r.mountReady(), n = e.restore, o = R();
    try {
      e.restore = { mapID: "conformance-no-such-map" }, e.restore = { mapID: "conformance-no-such-map-2" }, s(o.messages.length, 1, "warnings for restore");
    } finally {
      o.restore();
    }
    s(e.restore, n, "restore after the assignment");
  }), m("A-起動後", "起動した地図が map-id へ書き戻され、map-id の変更で地図が切り替わる", async (r) => {
    const e = await r.mountReady();
    await b(() => e.getAttribute("map-id") === a.initialMapId, i, `map-id="${a.initialMapId}" after startup`), s(e.mapId, a.initialMapId, "mapId after startup");
    const n = D(e, "mapChanged", i, (o) => o.detail?.mapID === a.otherMapId);
    e.setAttribute("map-id", a.otherMapId), await n, s(e.currentMapId, a.otherMapId, "currentMapId after map-id"), s(e.mapId, a.otherMapId, "mapId after map-id");
  }), m("A-起動後", "内部の操作（changeMap）で map-id が書き戻され、書き戻しで二重に切り替えない", async (r) => {
    const e = await r.mountReady({ attributes: { "map-id": a.initialMapId } });
    await I(200);
    const n = [];
    let o;
    e.addEventListener("mapChanged", (f) => {
      n.push(f.detail?.mapID), o === void 0 && (o = e.getAttribute("map-id"));
    });
    const c = X(e, "map-id");
    await e.changeMap(a.otherMapId), await b(() => e.currentMapId === a.otherMapId, i, "map switched by changeMap()"), await I(400), c.stop(), s(e.getAttribute("map-id"), a.otherMapId, "map-id attribute after changeMap()"), s(e.mapId, a.otherMapId, "mapId after changeMap()"), s(e.currentMapId, e.mapId, "currentMapId equals mapId"), s(o, a.otherMapId, "map-id seen by the mapChanged listener (written back before the event)"), s(n, [a.otherMapId], "mapChanged events after changeMap()"), s(c.values, [a.otherMapId], "map-id attribute mutations");
  }), m("A-起動後", "書き戻しの後に元の値を setAttribute すると、その地図へ戻せる", async (r) => {
    const e = await r.mountReady({ attributes: { "map-id": a.initialMapId } });
    await e.changeMap(a.otherMapId), await b(() => e.getAttribute("map-id") === a.otherMapId, i, "map-id written back");
    const n = D(e, "mapChanged", i, (o) => o.detail?.mapID === a.initialMapId);
    e.setAttribute("map-id", a.initialMapId), await n, s(e.currentMapId, a.initialMapId, "currentMapId after setAttribute(map-id, the first map)"), s(e.getAttribute("map-id"), a.initialMapId, "map-id attribute");
  }), m("A-起動後", "transparency の変更が state・updateState に載り、setTransparency() の変更も属性へ書き戻される", async (r) => {
    const e = await r.mountReady(), n = D(e, "updateState", i, (o) => o.detail?.transparency === 35);
    e.transparency = 35, await n, s(e.state.transparency, 35, "state.transparency"), s(e.getTransparency(), 35, "getTransparency()"), e.setTransparency(10), await b(() => e.getAttribute("transparency") === "10", i, 'transparency="10" after setTransparency(10)'), s(e.transparency, 10, "transparency property after setTransparency()"), await I(200), s(e.getTransparency(), 10, "getTransparency() after the write-back (not re-applied from the attribute)");
  }), m("A-起動後", "setTransparency() を続けて呼んでも、属性の書き戻しは描画 1 回につき 1 回で最後の値が残る", async (r) => {
    const e = await r.mountReady();
    await b(() => e.getAttribute("transparency") === "0", i, 'transparency="0" after startup'), await I(200);
    const n = X(e, "transparency");
    for (let o = 1; o <= 20; o++) e.setTransparency(o * 3);
    s(e.getAttribute("transparency"), "0", "transparency attribute right after the calls (written on the next frame)"), await F(), await F(), await I(300), await F(), n.stop(), s(n.values, ["60"], "transparency attribute mutations for 20 calls in one frame"), s(e.transparency, 60, "transparency property"), s(e.getTransparency(), 60, "getTransparency()");
  }), m("A-起動後", "地図を切り替えても透過度を保つ", async (r) => {
    const e = await r.mountReady();
    e.setTransparency(40), await e.changeMap(a.otherMapId), await b(() => e.currentMapId === a.otherMapId, i, "map switched"), s(e.getTransparency(), 40, "getTransparency() after changeMap"), await b(() => e.state.transparency === 40, i, "state.transparency stays 40");
  }), m("A-メソッド", "46 の委譲メソッドと新設メソッドが関数として在る", async () => {
    const r = document.createElement(t);
    for (const e of [...me, ...ue])
      s(typeof r[e], "function", `typeof ${e}`);
  }), m("A-メソッド", "地図を作る前の委譲メソッドは例外を投げ、新設の読み取りは空を返す", async (r) => {
    const e = r.mount({ bare: !0, connect: !1 });
    for (const n of ["getTransparency", "changeMap", "goHome", "getMapMeta"]) {
      let o;
      try {
        e[n](a.initialMapId);
      } catch (c) {
        o = c;
      }
      d(ee(o), `${n}() before creation did not throw InvalidStateError`);
    }
    s(e.listMaps(), [], "listMaps() before creation"), s(e.getViewpoint(), null, "getViewpoint() before creation"), s(e.getMapEnvelope(a.initialMapId), null, "getMapEnvelope() before creation"), s(e.getViewExtent(), null, "getViewExtent() before creation"), s(e.currentMapId, null, "currentMapId before creation"), s(e.appData, null, "appData before creation"), s(e.gpsEnabled, !1, "gpsEnabled before creation");
  }), m("A-メソッド", "listMaps・currentMapInfo・getMapMeta・appData の形", async (r) => {
    const e = await r.mountReady(), n = e.listMaps();
    d(Array.isArray(n) && n.length >= 2, "listMaps() has fewer than 2 maps");
    for (const f of n) d(he(f), `listMaps() item has a wrong shape: ${JSON.stringify(f)}`);
    const o = n.map((f) => f.mapID);
    d(o.includes(a.initialMapId) && o.includes(a.otherMapId), `listMaps() lacks the fixture maps: ${o}`), s(new Set(o).size, o.length, "duplicated mapID in listMaps()"), d(G(e.getMapMeta(a.otherMapId)), "getMapMeta(mapID) shape"), s(e.getMapMeta(a.otherMapId).mapID, a.otherMapId, "getMapMeta(mapID).mapID"), s(e.currentMapInfo()?.mapID, a.initialMapId, "currentMapInfo().mapID");
    const c = e.appData;
    d(c && Object.isFrozen(c), "appData is not a frozen object"), d(Object.isFrozen(e.state) && Object.isFrozen(e.initialRestore), "state / initialRestore are not frozen");
  }), m("A-メソッド", "listPoiLayers の要素は PoiLayer の形（main が先頭・addPoiLayer の icon を保つ・POI に namespaceID）", async (r) => {
    const e = await r.mountReady(), n = await b(() => e.getViewpoint(), i, "a viewpoint"), o = "conformance-layer";
    e.addPoiLayer(o, { name: "conformance", icon: U, pois: [] }), e.addMarker({ lnglat: [n.longitude, n.latitude], name: "conformance-poi" }, o);
    const c = e.listPoiLayers();
    d(Array.isArray(c) && c.length >= 2, `listPoiLayers() has fewer than 2 layers: ${JSON.stringify(c?.length)}`);
    for (const v of c)
      d(fe(v), `listPoiLayers() item has a wrong shape: ${JSON.stringify({ ...v, pois: v?.pois?.length })}`);
    s(c[0].namespaceID, "main", "the first layer of listPoiLayers()");
    const f = c.find((v) => v.namespaceID === o);
    d(f, `listPoiLayers() lacks ${o}`), s(f.icon, U, "icon of the layer given to addPoiLayer()"), s(f.name, "conformance", "name of the layer given to addPoiLayer()"), s(f.pois.length, 1, "POIs of the layer after addMarker()"), d(B(f.pois[0]) && f.pois[0].namespaceID !== "", "the POI added by addMarker() has no namespaceID"), s(e.getPoiLayer(o)?.icon, U, "getPoiLayer().icon"), d(
      e.listPoiLayers(!1, !0).every((v) => v.pois.length > 0) && e.listPoiLayers(!1, !0).some((v) => v.namespaceID === o),
      "listPoiLayers(false, true) must list only the layers with POIs"
    ), e.hidePoiLayer(o);
    const M = e.listPoiLayers(!0);
    d(M.every((v) => v.hide === !0) && M.some((v) => v.namespaceID === o), "listPoiLayers(true) must list the hidden layers"), e.showPoiLayer(o), e.removePoiLayer(o), d(!e.listPoiLayers().some((v) => v.namespaceID === o), "removePoiLayer() did not remove the layer");
  }), m("A-メソッド", "getDefaultPinIcon は既定のピンの画像の URL（選択中の画像も。地図を作る前でも答える）", async () => {
    const r = document.createElement(t), e = r.getDefaultPinIcon(), n = r.getDefaultPinIcon(!0);
    d(typeof e == "string" && e !== "", `getDefaultPinIcon(): ${JSON.stringify(e)}`), d(typeof n == "string" && n !== "", `getDefaultPinIcon(true): ${JSON.stringify(n)}`), s(r.getDefaultPinIcon(!1), e, "getDefaultPinIcon(false)"), p && (d(await J(e, i), `getDefaultPinIcon() does not load: ${e.slice(0, 80)}`), d(await J(n, i), `getDefaultPinIcon(true) does not load: ${n.slice(0, 80)}`));
  }), m("A-互換", "同梱ベースマップ（osm・gsi・gsi_ortho）の listMaps の thumbnail は実装が用意した画像の URL", async (r) => {
    const n = (await r.mountReady()).listMaps().filter((o) => Ee.includes(o.mapID));
    for (const o of n)
      d(
        typeof o.thumbnail == "string" && o.thumbnail !== "",
        `listMaps() ${o.mapID}: thumbnail is ${JSON.stringify(o.thumbnail)}`
      ), d(
        !/(^|\/)tmbs\//.test(o.thumbnail),
        `listMaps() ${o.mapID}: thumbnail points to the page's tmbs/ (${o.thumbnail}); a bundled base map must use the implementation's image`
      ), p && d(await J(o.thumbnail, i), `listMaps() ${o.mapID}: thumbnail does not load: ${o.thumbnail.slice(0, 80)}`);
  }), m("A-メソッド", "getViewpoint・viewpoint の形（changeViewpoint の後）", async (r) => {
    const e = await r.mountReady(), n = await b(() => e.getViewpoint(), i, "a viewpoint");
    d(j(n), `getViewpoint() shape: ${JSON.stringify(n)}`), s(e.viewpoint, n, "viewpoint property equals getViewpoint()"), d(e.viewpoint !== e.viewpoint, "viewpoint must return a copy");
  }), m("A-メソッド", "getRotation は数、getDirection は Promise で数が返る", async (r) => {
    const e = await r.mountReady();
    d(typeof e.getRotation() == "number", "getRotation() must return a number");
    const n = e.getDirection();
    d(typeof n?.then == "function", "getDirection() must return a Promise (thenable)");
    const o = await n;
    d(typeof o == "number" && Number.isFinite(o), `getDirection() must resolve to a number: ${o}`);
  }), m("A-メソッド", "clientPointToLngLat・lngLatToClientPoint は Promise でオブジェクトか null", async (r) => {
    const e = await r.mountReady();
    await b(() => e.getViewpoint(), i, "a viewpoint");
    const n = e.getBoundingClientRect(), o = n.left + n.width / 2, c = n.top + n.height / 2, f = e.clientPointToLngLat(o, c);
    d(typeof f?.then == "function", "clientPointToLngLat() does not return a Promise (thenable)");
    const M = await f;
    if (d(M === null || O(M), `clientPointToLngLat() result: ${JSON.stringify(M)}`), p) {
      d(M !== null, "clientPointToLngLat(center) is null");
      const v = await e.lngLatToClientPoint(M.longitude, M.latitude);
      d(v !== null && Math.abs(v.x - o) < 2 && Math.abs(v.y - c) < 2, `round trip: ${JSON.stringify(v)}`);
    } else {
      const v = await e.lngLatToClientPoint(0, 0);
      d(v === null || typeof v.x == "number" && typeof v.y == "number", "lngLatToClientPoint() result");
    }
  }), m("A-メソッド", "getMapEnvelope は範囲の多角形か null、getViewExtent は 4 隅か null", async (r) => {
    const e = await r.mountReady();
    s(e.getMapEnvelope("conformance-no-such-map"), null, "getMapEnvelope(unknown)");
    for (const n of e.listMaps()) {
      const o = e.getMapEnvelope(n.mapID);
      s(o !== null, n.hasEnvelope, `getMapEnvelope(${n.mapID}) vs hasEnvelope`);
    }
    if (a.envelopeMapId) {
      const n = e.getMapEnvelope(a.envelopeMapId);
      d(Array.isArray(n) && n.length >= 3 && n.every(O), `getMapEnvelope(${a.envelopeMapId})`);
    }
    if (p) {
      const n = await b(() => e.getViewExtent(), i, "getViewExtent()");
      d(n.length === 4 && n.every(O), `getViewExtent() shape: ${JSON.stringify(n)}`);
      const o = new Set(n.map((c) => `${c.longitude.toFixed(9)},${c.latitude.toFixed(9)}`));
      s(o.size, 4, "getViewExtent(): distinct corners");
    } else {
      const n = e.getViewExtent();
      d(n === null || n.length === 4 && n.every(O), "getViewExtent() shape");
    }
  }), m("A-メソッド", "setEnvelopes は指定・空配列・未知の地図で例外を投げない", async (r) => {
    const e = await r.mountReady(), n = a.envelopeMapId ?? a.otherMapId;
    e.setEnvelopes([
      { mapID: n, stroke: { color: "#ff0000", width: 2, lineDash: [6, 6] } },
      { mapID: n, fill: "rgba(0, 0, 255, 0.4)" },
      { mapID: "conformance-no-such-map", stroke: { color: "#000" } }
    ]), await I(100), await e.changeMap(a.otherMapId), await I(100), e.setEnvelopes([]), await I(50);
  }), m("A-メソッド", "タイルキャッシュの統計は Promise でオブジェクト（数は number）", async (r) => {
    const e = await r.mountReady(), n = await e.getMapTileCacheStatsAsync();
    d(n && typeof n == "object", "getMapTileCacheStatsAsync() result");
    for (const o of ["size", "count", "total"]) {
      const c = n[o];
      d(c === void 0 || typeof c == "number", `stats.${o} is not a number: ${c}`);
    }
    s(typeof await e.getMapTileCacheSizeAsync(), "number", "getMapTileCacheSizeAsync()"), s(typeof e.getMapCacheEnable(a.initialMapId), "boolean", "getMapCacheEnable()");
  }), m("A-メソッド", "キャッシュを持つ地図の統計には全タイル数 total が数で載る", async (r) => {
    const e = await r.mountReady();
    if (!e.supports("tile-cache")) return;
    const n = e.listMaps().find((f) => f.cacheEnable);
    if (!n) return;
    const o = await e.getMapTileCacheStatsAsync(n.mapID);
    d(o && typeof o == "object", `getMapTileCacheStatsAsync(${n.mapID}) result`), d(
      typeof o.total == "number" && Number.isFinite(o.total) && Number.isInteger(o.total) && o.total >= 0,
      `getMapTileCacheStatsAsync(${n.mapID}).total is not a tile count: ${JSON.stringify(o)}`
    ), s(typeof o.size, "number", "stats.size of a cached map"), s(typeof o.count, "number", "stats.count of a cached map");
    const c = e.listMaps().find((f) => !f.cacheEnable);
    if (c) {
      const f = await e.getMapTileCacheStatsAsync(c.mapID);
      d(
        f && typeof f == "object" && f.total === void 0,
        `getMapTileCacheStatsAsync(${c.mapID}) of a map without cache: ${JSON.stringify(f)}`
      );
    }
  }), m("A-メソッド", "requestUpdateState の拡張キーが state と updateState に載る", async (r) => {
    const e = await r.mountReady(), n = D(e, "updateState", i, (o) => o.detail?.conformanceExt === 1);
    e.requestUpdateState({ conformanceExt: 1 }), await n, s(e.state.conformanceExt, 1, "state.conformanceExt");
  }), m("A-メソッド", "zoomBy で視点の zoom が変わる", async (r) => {
    const e = await r.mountReady(), n = await b(() => e.getViewpoint(), i, "a viewpoint");
    e.zoomBy(1), await b(() => (e.getViewpoint()?.zoom ?? -1 / 0) > n.zoom + 0.5, i, "zoom increased");
  });
  const L = () => ({ lnglats: [[141.15, 39.7], [141.16, 39.71]] }), E = (r = {}) => ({
    type: "Polygon",
    lnglats: [[141.14, 39.69], [141.16, 39.69], [141.16, 39.71], [141.14, 39.69]],
    ...r
  });
  return m("A-ベクター", "addLine・addVector は id（文字列）を返し、与えた id はそのまま・自動の id は重ならない", async (r) => {
    const e = await r.mountReady(), n = e.addLine(L()), o = e.addVector(E());
    d(typeof n == "string" && n !== "", `addLine() returned ${JSON.stringify(n)}`), d(typeof o == "string" && o !== "", `addVector() returned ${JSON.stringify(o)}`), d(n !== o, `two automatic ids collide: ${n}`), s(e.addVector(E({ id: "conformance-vector" })), "conformance-vector", "addVector({ id })"), s(e.addLine({ ...L(), id: 42 }), "42", "addLine({ id: 42 }) (the id is a string)"), e.clearVector();
  }), m("A-ベクター", "addLine・addVector は呼び手の data を変えない（凍結した data でも例外にしない）", async (r) => {
    const e = await r.mountReady(), n = Object.freeze({ lnglats: [[141.15, 39.7], [141.16, 39.71]], stroke: { color: "#ff0000", width: 2 } }), o = Object.freeze(E({ id: "conformance-frozen" })), c = [JSON.stringify(n), JSON.stringify(o)];
    e.addLine(n), e.addVector(o), s([JSON.stringify(n), JSON.stringify(o)], c, "the caller's data after addLine() / addVector()"), e.clearVector();
  }), m("A-ベクター", "既にある id で足すと置き換わり、1 件のまま新しい種類で数える", async (r) => {
    const e = await r.mountReady(), n = e.addLine({ ...L(), id: "conformance-replace" });
    s(n, "conformance-replace", "the id of the first addLine()"), s(e.addVector(E({ id: n })), n, "the id of the replacing addVector()"), e.clearVector({ type: "Polygon" }), s(e.removeVector(n), !1, "the Line replaced by the Polygon is gone (an entry was left behind)");
  }), m("A-ベクター", "type を省いた addVector は線として数え、{ type } の clear がその種類だけを消す", async (r) => {
    const e = await r.mountReady(), n = e.addVector(L());
    e.clearVector({ type: "Line" }), s(e.removeVector(n), !1, "addVector() without type is counted as Line");
    const o = e.addVector(E()), c = e.addLine(L());
    e.clearLine({ type: "Line" }), s(e.removeVector(c), !1, "addLine() is cleared by clearLine({ type: 'Line' })"), s(e.removeVector(o), !0, "a Polygon is not cleared by clearLine({ type: 'Line' })"), e.clearVector();
  }), m("A-ベクター", "removeVector・removeLine はその 1 件だけを消し、消したら true・無ければ false", async (r) => {
    const e = await r.mountReady(), n = e.addLine(L()), o = e.addVector(E());
    s(e.removeVector(n), !0, "removeVector(a line)"), s(e.removeVector(n), !1, "removeVector(the same id again)"), s(e.removeVector("conformance-no-such-vector"), !1, "removeVector(unknown)"), s(e.removeLine(o), !0, "removeLine(a polygon)"), s(e.removeLine(o), !1, "removeLine(the same id again)"), s(e.addVector(E({ id: n })), n, "addVector() with the removed id"), s(e.removeLine(n), !0, "removeLine(the re-added entry)");
  }), m("A-ベクター", "clearLine・clearVector は引数なしで全部、filter.type でその種類だけを消す（どちらも別名）", async (r) => {
    const e = await r.mountReady(), n = e.addLine(L()), o = e.addLine(L()), c = e.addVector(E()), f = e.addVector(E());
    e.clearVector({ type: "Line" }), s(e.removeVector(n), !1, "clearVector({ type: 'Line' }) removed the first line"), s(e.removeVector(o), !1, "clearVector({ type: 'Line' }) removed the second line"), s(e.removeVector(c), !0, "clearVector({ type: 'Line' }) kept the first polygon"), s(e.removeVector(f), !0, "clearVector({ type: 'Line' }) kept the second polygon");
    const M = e.addLine(L()), v = e.addVector(E());
    e.clearVector(), s(e.removeVector(M), !1, "clearVector() removed the line"), s(e.removeVector(v), !1, "clearVector() removed the polygon");
    const k = e.addLine(L()), x = e.addVector(E());
    e.clearLine(), s(e.removeVector(k), !1, "clearLine() removed the line"), s(e.removeVector(x), !1, "clearLine() removed the polygon"), e.clearLine({ type: "Polygon" });
  }), m("A-イベント", "lifecycle の 7 段階が旧と同順で出て、detail は phaseId と appData だけ", async (r) => {
    const e = ye.map((c) => `lifecycle:${c}`), n = await r.mountReady({ record: e }), o = r.recorded(n).filter((c) => c.type.startsWith("lifecycle:") && c.type !== "lifecycle:error");
    s(
      o.map((c) => c.type),
      e,
      "lifecycle order"
    );
    for (const c of o)
      d(ge(c.detail), `${c.type} detail keys: ${Object.keys(c.detail || {})}`);
  }), m("A-イベント", "sourceLoaded の detail は {mapID, usable}[]", async (r) => {
    const e = await r.mountReady({ record: ["sourceLoaded"] }), n = r.recorded(e).filter((c) => c.type === "sourceLoaded");
    d(n.length >= 1, "sourceLoaded was not dispatched");
    const o = n[0].detail;
    d(we(o), `sourceLoaded detail: ${JSON.stringify(o)}`), d(
      o.some((c) => c.mapID === a.initialMapId && c.usable),
      `sourceLoaded lacks ${a.initialMapId} as usable`
    );
  }), m("A-イベント", "イベントは CustomEvent で bubbles・composed なし・cancelable なし（mapChanged）", async (r) => {
    const e = await r.mountReady(), n = e.parentElement, o = D(n, "mapChanged", i, (f) => f.detail?.mapID === a.otherMapId);
    await e.changeMap(a.otherMapId);
    const c = await o;
    d(c instanceof CustomEvent, "not a CustomEvent"), d(c.target === e, "target is not the element"), s([c.bubbles, c.composed, c.cancelable], [!0, !1, !1], "bubbles / composed / cancelable"), d(G(c.detail), "mapChanged detail shape");
  }), m("A-イベント", "視点の変化で changeViewpoint・moveStart・moveEnd が出る", async (r) => {
    const e = await r.mountReady();
    await b(() => e.getViewpoint(), i, "a viewpoint"), await I(400);
    const n = D(e, "changeViewpoint", i), o = D(e, "moveStart", i), c = D(e, "moveEnd", i);
    e.zoomBy(-1), d(j((await n).detail), "changeViewpoint detail shape"), await o;
    const f = await c;
    d(f.detail === null || j(f.detail), "moveEnd detail shape");
  }), p && m("A-イベント", "マーカーのクリックで clickMarker の直後に同期で clickMarkers が出る（1 件でも出す）", async (r) => {
    const e = await r.mountReady();
    await b(() => e.getViewpoint(), i, "a viewpoint"), await I(400);
    const n = e.getBoundingClientRect(), o = n.left + n.width / 2, c = n.top + n.height / 2, f = await e.clientPointToLngLat(o, c);
    d(f, "clientPointToLngLat(center) is null"), e.addMarker({ lnglat: [f.longitude, f.latitude], name: "conformance-click" }, "main");
    const M = [];
    let v, k, x, N = !1;
    const W = (P) => {
      M.push("clickMarker"), v = P.detail, N = !0, queueMicrotask(() => {
        N = !1;
      });
    }, Z = (P) => {
      M.push("clickMarkers"), k = P.detail, x === void 0 && (x = N);
    };
    e.addEventListener("clickMarker", W), e.addEventListener("clickMarkers", Z), r.onCleanup(() => {
      e.removeEventListener("clickMarker", W), e.removeEventListener("clickMarkers", Z);
    });
    for (let P = 0; P < 15 && M.length === 0; P++)
      Ae(o, c - 12), await I(400);
    await I(100), s(M.slice(0, 2), ["clickMarker", "clickMarkers"], "event order of a marker click"), s(x, !0, "clickMarkers was dispatched in the same task as clickMarker (synchronously right after it)"), d(B(v), `clickMarker detail: ${JSON.stringify(v)}`), d(Array.isArray(k) && k.length >= 1 && k.every(B), `clickMarkers detail: ${JSON.stringify(k)}`), s(k[0].namespaceID, v.namespaceID, "clickMarkers[0] equals clickMarker"), d(
      k.some((P) => P.name === "conformance-click"),
      "clickMarkers lacks the clicked marker"
    );
  }), m("A-機能", "supports() は機能表どおりで、未知の名前は false、作る前でも答える", async () => {
    const r = document.createElement(t);
    for (const e of Me)
      s(r.supports(e), !!h[e], `supports("${e}")`);
    s(r.supports("conformance-no-such-feature"), !1, "supports(unknown)");
  }), m("A-機能", "supports() が偽の機能つきのメソッドは要素に無い（真なら関数）", async () => {
    const r = document.createElement(t);
    for (const { method: e, feature: n } of ie)
      s(typeof r[e], r.supports(n) ? "function" : "undefined", `typeof ${e}`);
  }), m("A-機能", "setExtraAttributions() は（持つ実装なら）地図を作る前でも後でも例外を出さない", async (r) => {
    const e = document.createElement(t);
    if (!e.supports("attribution-extras")) return;
    e.setExtraAttributions("conformance", ["© Conformance"]), e.setExtraAttributions("conformance", []);
    const n = r.mount();
    await n.ready, s(n.setExtraAttributions("conformance", ["© Conformance", '<a href="https://example.org/">example</a>']), void 0, "return value"), n.setExtraAttributions("conformance-2", ["© Conformance 2"]), n.setExtraAttributions("conformance", []), n.setExtraAttributions("conformance-2", []), n.setExtraAttributions("conformance-none", []);
  }), m("A-機能", "未対応の Pro 固有の属性・プロパティはキーごとに 1 回警告して無視する", async (r) => {
    const e = ve.filter((n) => n.feature && !document.createElement(t).supports(n.feature));
    for (const n of e) {
      const o = r.mount({ bare: !0, connect: !1 }), c = R();
      try {
        o.setAttribute(n.attr, "map-warp"), o.setAttribute(n.attr, "maplat"), o[n.prop] = "map-warp";
        const f = c.messages.filter((M) => M.includes(n.attr) || M.includes(n.prop));
        s(f.length, 1, `warnings for ${n.attr}`), d(!/pro\b/i.test(f[0]), `the warning names the other implementation: ${f[0]}`);
      } finally {
        c.restore();
      }
      s(o[n.prop], void 0, `${n.prop} on an implementation without "${n.feature}"`);
    }
  }), m("A-破棄", "同じタスク内の付け替えでは作り直さない", async (r) => {
    const e = await r.mountReady(), n = e.ready;
    let o = 0;
    e.addEventListener("lifecycle:setting-loaded", () => o++);
    const c = e.parentElement;
    c.removeChild(e), c.appendChild(e), await I(300), d(e.ready === n, "ready was replaced"), s(o, 0, "recreated"), s(typeof e.getTransparency(), "number", "the map is still usable");
  }), m("A-破棄", "DOM から外すと破棄し、置き直すと新しい ready で作り直す", async (r) => {
    const e = await r.mountReady(), n = e.ready, o = e.parentElement;
    e.remove(), await I(50);
    let c;
    try {
      e.getTransparency();
    } catch (f) {
      c = f;
    }
    d(ee(c), "methods still work after removal"), s(e.currentMapId, null, "currentMapId after removal"), o.appendChild(e), await I(0), d(e.ready !== n, "ready was not replaced"), await $(e.ready, i, "ready after re-append"), d(e.currentMapId !== null, "currentMapId after re-append");
  }), m("A-破棄", "付け直しても今の地図のまま（古い map-id から作り直さない）", async (r) => {
    const e = await r.mountReady({ attributes: { "map-id": a.initialMapId } });
    await e.changeMap(a.otherMapId), await b(() => e.currentMapId === a.otherMapId, i, "map switched by changeMap()");
    const n = e.parentElement;
    e.remove(), await I(50), n.appendChild(e), await $(e.ready, i, "ready after re-append"), s(e.currentMapId, a.otherMapId, "currentMapId after re-append"), s(e.getAttribute("map-id"), a.otherMapId, "map-id attribute after re-append");
  }), m("A-破棄", "破棄が決まった時点で ready が新しい Promise に替わり、付け直した直後も前の Promise を返さない", async (r) => {
    const e = await r.mountReady(), n = e.ready, o = e.parentElement;
    e.remove(), await I(0);
    const c = e.ready;
    d(c !== n, "ready was not replaced when the element was disposed");
    const f = /* @__PURE__ */ Symbol("pending"), M = await Promise.race([c.then(() => "resolved", () => "rejected"), I(20).then(() => f)]);
    s(M === f ? "pending" : M, "pending", "the new ready before re-append"), o.appendChild(e), d(e.ready === c, "ready was replaced again on re-append"), await $(e.ready, i, "ready after re-append"), d(e.appData !== null, "appData is null after the new ready resolved"), d(e.currentMapId !== null, "currentMapId is null after the new ready resolved");
  }), m("A-優先", "restoreSession の localStorage から restoreExtensionKeys も読む（期限内のみ）", async (r) => {
    let e = await r.mountReady();
    const n = await b(() => e.getViewpoint(), i, "a viewpoint");
    e.remove(), e = null, await I(50);
    const c = ["epoch", "mapID", "x", "y", "zoom", "rotation", "transparency", "hideMarker", "hideLayer", "backgroundID", "conformanceExt"].map((M) => [M, localStorage.getItem(M)]);
    r.onCleanup(() => {
      for (const [M, v] of c)
        v === null ? localStorage.removeItem(M) : localStorage.setItem(M, v);
    }), localStorage.setItem("epoch", `${Math.floor(Date.now() / 1e3)}`), localStorage.setItem("mapID", a.initialMapId), localStorage.setItem("x", `${n.x}`), localStorage.setItem("y", `${n.y}`), localStorage.setItem("zoom", `${n.zoom}`), localStorage.setItem("rotation", "0"), localStorage.setItem("transparency", "20"), localStorage.setItem("conformanceExt", "1");
    const f = await r.mountReady({
      attributes: { "restore-session": "" },
      properties: { restoreExtensionKeys: ["conformanceExt", "conformanceMissing"] }
    });
    s(f.initialRestore.conformanceExt, "1", "initialRestore.conformanceExt"), d(!("conformanceMissing" in f.initialRestore), "a missing extension key was added"), s(f.initialRestore.mapID, a.initialMapId, "initialRestore.mapID"), s(f.getTransparency(), 20, "transparency from localStorage");
  }), m("A-優先", "restoreSession で保存した hideMarker が、作り直した要素の initialRestore に入る", async (r) => {
    const e = ["epoch", "mapID", "sourceID", "x", "y", "zoom", "rotation", "transparency", "hideMarker", "hideLayer", "backgroundID", "backID"], n = e.map((M) => [M, localStorage.getItem(M)]);
    r.onCleanup(() => {
      for (const [M, v] of n)
        v === null ? localStorage.removeItem(M) : localStorage.setItem(M, v);
    });
    for (const M of e) localStorage.removeItem(M);
    let o = await r.mountReady({ attributes: { "restore-session": "" } });
    await b(() => o.getViewpoint(), i, "a viewpoint");
    const c = D(o, "updateState", i, (M) => M.detail?.hideMarker === 1);
    o.hideAllMarkers(), await c, s(localStorage.getItem("hideMarker"), "1", "localStorage.hideMarker after hideAllMarkers()"), o.remove(), o = null, await I(50);
    const f = await r.mountReady({ attributes: { "restore-session": "" } });
    s(f.initialRestore.hideMarker, 1, "initialRestore.hideMarker"), await b(() => f.state.hideMarker === 1, i, "state.hideMarker from the session");
  }), w;
}
class Le {
  constructor(t, a, i) {
    this.tag = t, this.fx = a, this.timeout = i;
    const p = document.createElement("div");
    p.className = "maplat-conformance-container", p.style.cssText = "position:relative;width:480px;height:360px;", document.body.appendChild(p), this.#e = p, this.#i.push(() => p.remove());
  }
  tag;
  fx;
  timeout;
  #i = [];
  #t = /* @__PURE__ */ new WeakMap();
  #e;
  onCleanup(t) {
    this.#i.push(t);
  }
  mount(t = {}) {
    const a = document.createElement(this.tag), i = { ...t.bare ? {} : this.fx.attributes || {}, ...t.attributes || {} }, p = { ...t.bare ? {} : this.fx.properties || {}, ...t.properties || {} };
    for (const [h, y] of Object.entries(p)) a[h] = y;
    for (const [h, y] of Object.entries(i)) a.setAttribute(h, y);
    if (t.record) {
      const h = [];
      this.#t.set(a, h);
      for (const y of t.record) a.addEventListener(y, (g) => h.push(g));
    }
    return t.connect !== !1 && this.#e.appendChild(a), a;
  }
  async mountReady(t = {}) {
    const a = this.mount(t);
    return await $(a.ready, this.timeout, "ready"), a;
  }
  recorded(t) {
    return this.#t.get(t) || [];
  }
  cleanup() {
    for (const t of this.#i.reverse())
      try {
        t();
      } catch {
      }
    this.#i = [];
  }
}
function Ve(l, t) {
  const a = re(l), i = [...new Set(a.map((p) => p.group))];
  t.describe(`layer A conformance (${l.implementation})`, () => {
    for (const p of i)
      t.describe(p, () => {
        for (const h of a.filter((y) => y.group === p))
          t.it(h.name, () => h.run(), (l.timeout ?? 3e4) * 3);
      });
  });
}
async function Oe(l, t) {
  const a = [];
  for (const i of re(l)) {
    const p = Date.now();
    let h;
    try {
      await i.run(), h = { group: i.group, name: i.name, ok: !0, ms: Date.now() - p };
    } catch (y) {
      h = {
        group: i.group,
        name: i.name,
        ok: !1,
        error: y instanceof Error ? `${y.name}: ${y.message}` : String(y),
        ms: Date.now() - p
      };
    }
    a.push(h), t?.(h);
  }
  return a;
}
const V = 20037508342789244e-9, C = (l, t) => [
  l * V / 180,
  Math.log(Math.tan((90 + t) * Math.PI / 360)) / (Math.PI / 180) * (V / 180)
], q = (l, t) => [
  l / V * 180,
  180 / Math.PI * (2 * Math.atan(Math.exp(t / V * 180 * Math.PI / 180)) - Math.PI / 2)
], H = (l) => 2 * V / (256 * Math.pow(2, l)), ke = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#cfd8e3"/></svg>'
)}`, De = [24, 36], se = (l) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="36" viewBox="0 0 24 36"><path d="M12 35C12 35 1 20 1 12A11 11 0 0 1 23 12C23 20 12 35 12 35Z" fill="${l ? "#d32f2f" : "#2e7d32"}" stroke="#fff" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="#fff"/></svg>`
)}`, Se = se(!1), Pe = se(!0);
function ce(l) {
  const t = { ...l };
  return t.lnglat || (t.lnglat = [t.lng ?? t.longitude, t.lat ?? t.latitude]), delete t.lng, delete t.lat, delete t.longitude, delete t.latitude, t;
}
function le(l) {
  for (const t of l.pois)
    t.id || (t.id = `${l.id}_${l.__nextId++}`), t.namespaceID || (t.namespaceID = `${t.id}`);
}
function te(l, t, a) {
  const i = Array.isArray(t) ? { pois: t } : t && typeof t == "object" ? { ...t } : {}, p = Array.isArray(i.pois) ? i.pois : [], h = {
    ...i,
    id: l,
    namespaceID: l,
    name: i.name ?? a,
    pois: p.filter((y) => y && typeof y == "object").map((y) => ce(y)),
    __nextId: 0
  };
  return le(h), h;
}
function Te(l) {
  return typeof l == "string" ? { mapID: l, label: l, isBasemap: !0, thumbnail: ke } : l && typeof l == "object" && typeof l.mapID == "string" ? { ...l } : null;
}
class xe extends EventTarget {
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
  #i;
  #t = null;
  #e = [0, 0];
  // merc
  #a = 2;
  #r = 0;
  // 度
  #m = 0;
  // 度
  #M;
  #f = !1;
  #p;
  #n = /* @__PURE__ */ new Map();
  #y;
  /** addLine／addVector で登録した線・面の登録簿（Map の挿入順が一覧の順。置き換えは末尾へ移る）。 */
  #s = /* @__PURE__ */ new Map();
  /** 自動の id の連番（clear では戻さない。Core の __vectorSeq と同じ）。 */
  #I = 0;
  #g = !1;
  /** 視点の連続変化の始まり・止まり（要素が moveStart / moveEnd に変える） */
  onMove = null;
  constructor(t) {
    super(), this.#i = t.element;
    const a = t.values, i = t.appOption;
    this.appid = a.appId ?? i.appid, this.restoreSession = !!(a.restoreSession ?? i.restoreSession);
    const p = a.restore ?? i.restore;
    p ? this.initialRestore = { ...p } : this.restoreSession && (this.initialRestore = this.#b(a.restoreExtensionKeys ?? i.restoreExtensionKeys)), a.mapId !== void 0 && (a.mapId !== this.initialRestore.mapID && delete this.initialRestore.position, this.initialRestore.mapID = a.mapId), a.transparency !== void 0 && (this.initialRestore.transparency = a.transparency), this.waitReady = this.#A(t);
  }
  // ---- 初期化 ----
  #b(t) {
    const a = {};
    try {
      const i = parseInt(localStorage.getItem("epoch") || "0", 10), p = Math.floor(Date.now() / 1e3);
      if (!i || p - i >= 3600) return a;
      if (a.mapID = localStorage.getItem("mapID") || localStorage.getItem("sourceID") || void 0, a.backgroundID = localStorage.getItem("backgroundID") || localStorage.getItem("backID") || void 0, a.position = {
        x: parseFloat(localStorage.getItem("x") || "0"),
        y: parseFloat(localStorage.getItem("y") || "0"),
        zoom: parseFloat(localStorage.getItem("zoom") || "0"),
        rotation: parseFloat(localStorage.getItem("rotation") || "0")
      }, a.transparency = parseFloat(localStorage.getItem("transparency") || "0"), a.hideMarker = parseInt(localStorage.getItem("hideMarker") || "0", 10), a.hideLayer = localStorage.getItem("hideLayer") || void 0, Array.isArray(t))
        for (const h of t) {
          if (typeof h != "string" || h in a) continue;
          const y = localStorage.getItem(h);
          y !== null && (a[h] = y);
        }
    } catch {
    }
    return a;
  }
  async #c(t, a) {
    const i = `on${t.split("-").map((h) => h[0].toUpperCase() + h.slice(1)).join("")}`, p = { phaseId: t, appData: this.appData, mapDivDocument: this.#i, core: this.#i };
    try {
      typeof a?.[i] == "function" && await a[i](p);
    } catch (h) {
      this.#o("lifecycle:error", { phaseId: t, error: h });
    }
    this.#o(`lifecycle:${t}`, p);
  }
  async #A(t) {
    const a = t.values.uiHooks ?? t.appOption.uiHooks;
    let i = t.setting;
    if (i === void 0 && this.appid) {
      const g = await fetch(`apps/${this.appid}.json`);
      if (!g.ok) throw new Error(`mock <maplat-app>: failed to load apps/${this.appid}.json (${g.status})`);
      i = await g.json();
    }
    this.appData = { ...await i }, await this.#c("setting-loaded", a), await this.#c("appdata-ready", a), await this.#c("ui-configure", a), await this.#c("core-dom-ready", a), await this.#c("ui-dom-ready", a);
    const h = (Array.isArray(this.appData.sources) ? this.appData.sources : []).map(Te);
    this.sources = h.filter((g) => !!g && g.usable !== !1), this.#o(
      "sourceLoaded",
      h.map((g) => ({ mapID: g?.mapID ?? null, usable: !!g && g.usable !== !1 }))
    );
    const y = Array.isArray(this.appData.pois) ? this.appData.pois : [];
    if (this.#n.set("main", te("main", { pois: y, hide: !1 }, this.appData.appName ?? "main")), this.sources.length > 0) {
      const g = this.initialRestore, u = (g.mapID && this.#d(g.mapID) ? g.mapID : void 0) ?? (this.appData.startFrom && this.#d(this.appData.startFrom) ? this.appData.startFrom : void 0) ?? this.sources[this.sources.length - 1].mapID;
      await this.changeMap(u, g);
    }
    await this.#c("core-ready", a), await this.#c("ui-ready", a);
  }
  // ---- 道具 ----
  #o(t, a) {
    this.#g || this.dispatchEvent(new CustomEvent(t, { detail: a }));
  }
  #d(t) {
    return t ? this.sources.find((a) => a.mapID === t) : void 0;
  }
  #E() {
    const [t, a] = q(this.#e[0], this.#e[1]);
    return {
      x: this.#e[0],
      y: this.#e[1],
      longitude: t,
      latitude: a,
      mercator_x: this.#e[0],
      mercator_y: this.#e[1],
      zoom: this.#a,
      mercZoom: this.#a,
      direction: this.#m,
      rotation: this.#r
    };
  }
  #l() {
    this.onMove?.("start"), this.#o("changeViewpoint", this.#E()), setTimeout(() => this.onMove?.("end"), 30);
  }
  /** 要素の矩形（大きさが無ければ null） */
  #u() {
    const t = this.#i.getBoundingClientRect();
    return t.width > 0 && t.height > 0 ? t : null;
  }
  pixelToLngLat(t, a) {
    const i = this.#u();
    if (!i) return null;
    const p = H(this.#a), h = this.#e[0] + (t - i.width / 2) * p, y = this.#e[1] - (a - i.height / 2) * p, [g, u] = q(h, y);
    return { longitude: g, latitude: u };
  }
  // ---- 旧クラスと同じ 46 のメソッド ----
  handleGPS(t, a) {
    this.#f = !!t, t ? this.#o("gps_request", void 0) : a || this.#o("gps_result", { error: "gps_off" });
  }
  getGPSEnabled() {
    return this.#f;
  }
  getRotation() {
    return this.#r;
  }
  // 本物（Core・Pro）と同じく async（契約の型 Promise<number> に揃える）
  async getDirection() {
    return this.#m;
  }
  currentMapInfo() {
    return this.#t ? this.getMapMeta(this.#t.mapID) : void 0;
  }
  mapInfo(t) {
    return this.getMapMeta(t);
  }
  async clientPointToLngLat(t, a) {
    const i = this.#u();
    if (!(!i || !this.#t))
      return this.pixelToLngLat(t - i.left, a - i.top) ?? void 0;
  }
  async lngLatToClientPoint(t, a) {
    const i = this.#u();
    if (!i || !this.#t) return;
    const [p, h] = C(t, a), y = H(this.#a);
    return {
      x: i.left + i.width / 2 + (p - this.#e[0]) / y,
      y: i.top + i.height / 2 - (h - this.#e[1]) / y
    };
  }
  selectMarker(t) {
    this.#y = t;
  }
  unselectMarker() {
    this.#y = void 0;
  }
  getMarker(t) {
    for (const a of this.#n.values()) {
      const i = a.pois.find((p) => p.namespaceID === t || p.id === t);
      if (i) return i;
    }
  }
  updateMarker(t, a, i) {
    const p = this.getMarker(t);
    if (p) {
      if (i)
        for (const h of Object.keys(p)) h !== "id" && h !== "namespaceID" && delete p[h];
      return Object.assign(p, a), t;
    }
  }
  addMarker(t, a = "main") {
    const i = this.#n.get(a);
    if (!i) return;
    const p = ce(t);
    return i.pois.push(p), le(i), this.#h(), p.namespaceID;
  }
  removeMarker(t) {
    for (const a of this.#n.values()) {
      const i = a.pois.findIndex((p) => p.namespaceID === t || p.id === t);
      if (i >= 0) {
        a.pois.splice(i, 1), this.#h();
        return;
      }
    }
  }
  clearMarker(t) {
    for (const a of this.#n.values()) (!t || a.id === t) && (a.pois = []);
    this.#h();
  }
  showAllMarkers() {
    this.requestUpdateState({ hideMarker: 0 });
  }
  hideAllMarkers() {
    this.requestUpdateState({ hideMarker: 1 });
  }
  listPoiLayers(t = !1, a = !1) {
    return [...this.#n.values()].filter(
      (i) => a ? i.pois.length > 0 && (!t || !!i.hide) : !t || !!i.hide
    );
  }
  showPoiLayer(t) {
    const a = this.#n.get(t);
    a && (a.hide = !1), this.#w();
  }
  hidePoiLayer(t) {
    const a = this.#n.get(t);
    a && (a.hide = !0), this.#w();
  }
  getPoiLayer(t) {
    return this.#n.get(t);
  }
  addPoiLayer(t, a) {
    this.#n.has(t) || t === "main" || this.#n.set(t, te(t, a, t));
  }
  removePoiLayer(t) {
    t !== "main" && this.#n.delete(t);
  }
  // #91: 線を足して id を返す。data.id があればその id、無ければ自動の id。
  // 呼び手の data は変えず、写しに setLine と同じ正規化（type・stroke → style）をする（Core と同じ）。
  addLine(t) {
    const a = { ...t, type: "Line" };
    return !a.style && a.stroke && (a.style = {
      stroke: a.stroke
    }), delete a.id, this.#v(t.id, a);
  }
  // 線・面を足して id を返す（data.type が "Line" または未指定なら線、それ以外は面）
  addVector(t) {
    const a = { ...t };
    return delete a.id, this.#v(t.id, a);
  }
  // id の 1 件だけを消す。消したら true、無ければ false
  removeVector(t) {
    return this.#s.delete(t);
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
      this.#s.clear();
      return;
    }
    for (const i of Array.from(this.#s.values()))
      i.kind === a && this.#s.delete(i.id);
  }
  // addLine／addVector で登録した線・面の data（写し）の配列。読み取り専用（Core の getter と同じ）
  get vectors() {
    return Array.from(this.#s.values()).map((t) => t.data);
  }
  /** 登録簿に 1 件足す（既にある id なら置き換え、末尾＝描画では最前面へ移る）。 */
  #v(t, a) {
    let i;
    if (t != null)
      i = String(t);
    else
      do
        i = `vector_${++this.#I}`;
      while (this.#s.has(i));
    return this.#s.delete(i), this.#s.set(i, {
      id: i,
      data: a,
      kind: a.type === void 0 || a.type === "Line" ? "Line" : "Polygon"
    }), i;
  }
  setGPSMarker(t) {
  }
  changeMap(t, a = {}) {
    const i = this.#d(t);
    if (!i) return Promise.resolve();
    const p = !this.#t;
    this.#t = i;
    const h = i.homePosition ?? this.appData?.homePosition ?? [139.7, 35.7];
    if (p && (this.#e = C(h[0], h[1]), this.#a = i.defaultZoom ?? this.appData?.defaultZoom ?? 14), a.position && typeof a.position.x == "number" && typeof a.position.y == "number" && (this.#e = [a.position.x, a.position.y], typeof a.position.zoom == "number" && a.position.zoom > 0 && (this.#a = a.position.zoom)), this.requestUpdateState({ mapID: i.mapID }), this.#o("mapChanged", this.getMapMeta(i.mapID)), this.setTransparency(a.transparency ?? this.getTransparency()), a.hideLayer) {
      for (const y of a.hideLayer.split(",")) {
        const g = this.#n.get(y);
        g && (g.hide = !0);
      }
      this.#w();
    }
    return a.hideMarker && this.hideAllMarkers(), this.#h(), this.#l(), Promise.resolve();
  }
  requestUpdateState(t) {
    if (this.stateBuffer = Object.assign(this.stateBuffer, t), this.restoreSession)
      try {
        localStorage.setItem("epoch", `${Math.floor(Date.now() / 1e3)}`);
        for (const [a, i] of Object.entries(t))
          if (a === "position" && i && typeof i == "object")
            for (const [p, h] of Object.entries(i)) localStorage.setItem(p, String(h));
          else
            localStorage.setItem(a, String(i));
      } catch {
      }
    this.#p && clearTimeout(this.#p), this.#p = setTimeout(() => {
      this.#p = void 0, this.#o("updateState", { ...this.stateBuffer });
    }, 50);
  }
  setTransparency(t) {
    this.#M = t, this.requestUpdateState({ transparency: t });
  }
  getTransparency() {
    return this.#M ?? 0;
  }
  setViewpoint(t) {
    typeof t.longitude == "number" && typeof t.latitude == "number" && (this.#e = C(t.longitude, t.latitude));
    const a = t.mercZoom ?? t.zoom;
    typeof a == "number" && (this.#a = a), typeof t.rotation == "number" && (this.#r = t.rotation), typeof t.direction == "number" && (this.#m = t.direction), this.#l();
  }
  goHome() {
    const t = this.#t?.homePosition ?? this.appData?.homePosition;
    t && (this.#e = C(t[0], t[1])), this.#a = this.#t?.defaultZoom ?? this.appData?.defaultZoom ?? this.#a, this.#l();
  }
  resetRotation() {
    this.#r = 0, this.#l();
  }
  resetDirection() {
    this.#m = 0, this.#l();
  }
  resetCirculation() {
    this.#r = 0, this.#m = 0, this.#l();
  }
  getMapMeta(t) {
    const a = t ? this.#d(t) : this.#t;
    if (a)
      return { ...a.meta || {}, mapID: a.mapID, label: a.label ?? a.mapID };
  }
  getMapCacheEnable(t) {
    return !!(t ? this.#d(t) : this.#t)?.cacheEnable;
  }
  async getMapTileCacheStatsAsync(t) {
    if (!this.getMapCacheEnable(t)) return {};
    const i = (t ? this.#d(t) : this.#t)?.tileCacheTotal;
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
    const i = this.#u();
    if (!i || !this.#t || this.#g) return;
    const p = H(this.#a), h = !!this.stateBuffer.hideMarker, y = [];
    if (!h) {
      for (const A of this.#n.values())
        if (!A.hide)
          for (const T of A.pois) {
            const S = T.lnglat;
            if (!Array.isArray(S) || !Number.isFinite(S[0]) || !Number.isFinite(S[1])) continue;
            const [L, E] = C(S[0], S[1]), r = i.left + i.width / 2 + (L - this.#e[0]) / p, e = i.top + i.height / 2 - (E - this.#e[1]) / p, n = t - r, o = a - e;
            Math.abs(n) <= De[0] / 2 && o <= 0 && o >= -36 && y.push(T);
          }
    }
    if (y.length > 0) {
      this.#o("clickMarker", y[0]), this.#o("clickMarkers", y);
      return;
    }
    const g = this.#e[0] + (t - i.left - i.width / 2) * p, u = this.#e[1] - (a - i.top - i.height / 2) * p;
    this.#o("clickMapXy", [g, u]), this.#o("clickMapMerc", [g, u]);
    const [w, m] = q(g, u);
    this.#o("clickMap", { longitude: w, latitude: m });
  }
  zoomBy(t) {
    this.#a += t, this.#l();
  }
  viewExtent() {
    const t = this.#u();
    if (!t || !this.#t) return null;
    const i = [
      [0, 0],
      [t.width, 0],
      [t.width, t.height],
      [0, t.height]
    ].map(([p, h]) => this.pixelToLngLat(p, h));
    return i.every(Boolean) ? i : null;
  }
  remove() {
    this.#g = !0, this.#p && clearTimeout(this.#p);
  }
  // ---- 試験から読む・起こすもの（getMockLayerAController 経由）----
  /** 選択中のマーカー（selectMarker の引数）。 */
  get selectedMarker() {
    return this.#y;
  }
  /** 中身からイベントを出す（例: outOfMap・clickMarkers・gps_result・gps_error）。 */
  fire(t, a) {
    this.#o(t, a);
  }
  /** GPS の状態を中身の都合で変える（handleGPS(false, true) 相当の内部の切替）。 */
  setGpsEnabledInternally(t) {
    this.#f = t, this.#o("gps_result", t ? { lnglat: [0, 0], acc: 10 } : { error: "gps_out_hide" });
  }
  #h() {
    let t = 0;
    for (const a of this.#n.values()) a.hide || (t += a.pois.length);
    this.#o("poi_number", t);
  }
  #w() {
    const t = [...this.#n.values()].filter((a) => a.hide).map((a) => a.id);
    this.requestUpdateState({ hideLayer: t.join(",") });
  }
}
const pe = /* @__PURE__ */ new WeakMap(), K = /* @__PURE__ */ new WeakMap();
function _e(l) {
  return Object.fromEntries([...K.get(l) ?? []].map(([t, a]) => [t, [...a]]));
}
function ae(l) {
  return pe.get(l)?.() ?? null;
}
function Re(l = {}) {
  const t = l.implementation ?? "core", a = l.version ?? "0.0.0-mock", i = Object.freeze({
    ...oe(t),
    ...Object.fromEntries(
      Object.entries(l.features ?? {}).filter(([, g]) => typeof g == "boolean")
    )
  }), p = i["display-mode"] === !0;
  class h extends be {
    implementation = t;
    version = a;
    #i = [];
    #t = null;
    #e;
    #a = !1;
    #r = null;
    constructor() {
      if (super(), this.addEventListener("pointerdown", (u) => {
        u.pointerType === "mouse" && u.button !== 0 || (this.#r = { pointerId: u.pointerId, x: u.clientX, y: u.clientY, t: u.timeStamp });
      }), this.addEventListener("pointerup", (u) => {
        const w = this.#r;
        if (this.#r = null, !w || w.pointerId !== u.pointerId || Math.hypot(u.clientX - w.x, u.clientY - w.y) >= 9 || u.timeStamp - w.t > 250) return;
        const m = this.currentImplementation();
        m && this.isImplementationReady() && m.tapAt(u.clientX, u.clientY);
      }), typeof this.attachShadow == "function") {
        const u = this.attachShadow({ mode: "closed" }), w = document.createElement("div");
        w.style.cssText = "font:12px system-ui;color:#555;padding:4px;", w.textContent = "maplat-app (mock)", u.appendChild(w), this.#t = w;
      }
      pe.set(this, () => this.currentImplementation());
    }
    features() {
      return i;
    }
    forwardedEvents() {
      return p ? [...Y, ...Ie.map((u) => u.event)] : Y;
    }
    createImplementation(u) {
      const w = new xe(u);
      return w.envelopes = this.#i, p && typeof u.values.displayMode == "string" && (w.displayMode = u.values.displayMode), w.onMove = (m) => {
        if (m === "start") {
          this.#e && clearTimeout(this.#e), this.#a || (this.#a = !0, this.dispatchLayerAEvent("moveStart", {}));
          return;
        }
        this.#e && clearTimeout(this.#e), this.#e = setTimeout(() => {
          this.#e = void 0, this.#a && (this.#a = !1, this.dispatchLayerAEvent("moveEnd", this.viewpoint));
        }, 150);
      }, w;
    }
    onImplementationEvent(u, w) {
      u === "mapChanged" && this.#t && (this.#t.textContent = `maplat-app (mock): ${w?.mapID ?? "-"}`);
    }
    onImplementationDetached(u) {
      this.#e && clearTimeout(this.#e), this.#a = !1;
    }
    applyRuntimeChanges(u, w, m) {
      if (p && w.has("displayMode")) {
        const A = m("displayMode", void 0, "maplat");
        A !== u.displayMode && (u.displayMode = A, u.fire("modechange", { mode: A }));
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
      this.#i = Array.isArray(u) ? u.map((m) => ({ ...m })) : [];
      const w = this.currentImplementation();
      w && (w.envelopes = this.#i);
    }
    getMapEnvelope(u) {
      const m = this.currentImplementation()?.sources.find((A) => A.mapID === u);
      return !m || !Array.isArray(m.envelope) || m.envelope.length < 3 ? null : m.envelope.map(([A, T]) => ({ longitude: A, latitude: T }));
    }
    getViewExtent() {
      const u = this.currentImplementation();
      return u && this.isImplementationReady() ? u.viewExtent() : null;
    }
    zoomBy(u) {
      this.requireImplementation("zoomBy").zoomBy(u);
    }
    getDefaultPinIcon(u = !1) {
      return u ? Pe : Se;
    }
  }
  const y = {
    setDisplayMode(g) {
      const u = ae(this);
      if (!u)
        throw new DOMException("<maplat-app>.setDisplayMode(): the map is not created yet.", "InvalidStateError");
      return u.displayMode !== g && (u.displayMode = g, u.fire("modechange", { mode: g })), Promise.resolve();
    },
    getDisplayMode() {
      const g = ae(this);
      return g ? g.displayMode : null;
    },
    setExtraAttributions(g, u) {
      const w = K.get(this) ?? /* @__PURE__ */ new Map();
      K.set(this, w);
      const m = Array.isArray(u) ? u.filter((A) => typeof A == "string") : [];
      m.length > 0 ? w.set(String(g), m) : w.delete(String(g));
    }
  };
  for (const { method: g, feature: u } of ie)
    i[u] === !0 && Object.defineProperty(h.prototype, g, {
      configurable: !0,
      writable: !0,
      value: y[g]
    });
  return h;
}
function Ne(l = ne, t = {}) {
  const a = typeof customElements < "u" ? customElements.get(l) : void 0;
  if (a)
    return Q(a, l, "the mock layer A"), a;
  const i = Re(t);
  return Q(i, l, "the mock layer A"), i;
}
export {
  _ as ConformanceError,
  xe as MockLayerAApp,
  re as createLayerAConformanceCases,
  Re as createMockMaplatAppClass,
  Ne as defineMockMaplatApp,
  _e as getMockExtraAttributions,
  ae as getMockLayerAController,
  Ve as runLayerAConformance,
  Oe as runLayerAConformanceInPage
};
//# sourceMappingURL=maplat_core_conformance.js.map
