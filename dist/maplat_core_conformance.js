import { MAPLAT_APP_TAG as Ie, featuresOf as Te, ELEMENT_ATTRIBUTES as te, ELEMENT_PROPERTIES as Re, MAPLAT_APP_METHODS as Oe, ELEMENT_OWN_METHODS as Ce, isMapListItem as Ve, isMapMeta as ue, isPoiLayer as ye, isMaplatPoi as U, isViewpoint as ae, isLngLat as K, LIFECYCLE_PHASES as Ne, isLifecycleDetail as _e, isSourceLoadedDetail as ze, TEXT_LAYER_STYLE as de, TEXT_LAYER_DEFAULTS as je, isTextClickDetail as Je, LAYER_A_FEATURE_NAMES as Be, LAYER_A_FEATURE_METHODS as Ae, normalizeIconAnimation as ne, iconAnimationStep as fe, ICON_ANIMATION as Fe, iconAnimationPose as ie, TEXT_LAYER_LIMITS as P, LAYER_A_PRO_ATTRIBUTES as Ue, formatHiddenTextLayers as He, normalizeTextLayerSpec as qe, readHiddenTextLayers as Ye, isTextLayerId as Ge, TEXT_LAYER_ID_PATTERN as We, resolveIconAnimation as Ze, textLayerZoomInRange as ge, LAYER_A_FEATURE_EVENTS as Ke, MAPLAT_APP_EVENTS as we } from "./maplat_core_common.js";
import { defineMaplatAppElementOnce as ve, MaplatAppElementBase as Xe } from "./maplat_core_common.js";
class X extends Error {
  constructor(t) {
    super(t), this.name = "ConformanceError";
  }
}
function m(h, t) {
  if (!h) throw new X(t);
}
function o(h, t, a) {
  const s = JSON.stringify(h), p = JSON.stringify(t);
  if (s !== p) throw new X(`${a}: expected ${p}, got ${s}`);
}
const x = (h) => new Promise((t) => setTimeout(t, h)), re = () => new Promise((h) => typeof requestAnimationFrame == "function" ? requestAnimationFrame(() => h()) : setTimeout(h, 16));
function Le(h, t) {
  const a = [], s = new MutationObserver((p) => {
    for (const f of p) f.attributeName === t && a.push(f.target.getAttribute(t));
  });
  return s.observe(h, { attributes: !0, attributeFilter: [t] }), {
    values: a,
    stop() {
      for (const p of s.takeRecords()) p.attributeName === t && a.push(h.getAttribute(t));
      s.disconnect();
    }
  };
}
function se(h, t) {
  const a = document.elementFromPoint(h, t) ?? document.body, s = {
    bubbles: !0,
    cancelable: !0,
    composed: !0,
    clientX: h,
    clientY: t,
    pointerId: 1,
    pointerType: "mouse",
    isPrimary: !0,
    button: 0
  };
  a.dispatchEvent(new PointerEvent("pointerdown", { ...s, buttons: 1 })), a.dispatchEvent(new PointerEvent("pointerup", { ...s, buttons: 0 }));
}
const Y = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
async function M(h, t, a) {
  const s = Date.now();
  for (; ; ) {
    const p = h();
    if (p) return p;
    if (Date.now() - s > t) throw new X(`timeout: ${a}`);
    await x(20);
  }
}
function q(h, t, a) {
  return new Promise((s, p) => {
    const f = setTimeout(() => p(new X(`timeout: ${a}`)), t);
    h.then(
      (g) => {
        clearTimeout(f), s(g);
      },
      (g) => {
        clearTimeout(f), p(g);
      }
    );
  });
}
function N(h, t, a, s) {
  return q(
    new Promise((p) => {
      const f = (g) => {
        s && !s(g) || (h.removeEventListener(t, f), p(g));
      };
      h.addEventListener(t, f);
    }),
    a,
    `event "${t}"`
  );
}
async function G(h, t, a = 400) {
  const s = ["changeViewpoint", "moveStart", "moveEnd"];
  let p = Date.now();
  const f = () => {
    p = Date.now();
  };
  for (const g of s) h.addEventListener(g, f);
  try {
    await M(() => Date.now() - p >= a, t, "the view to settle");
  } finally {
    for (const g of s) h.removeEventListener(g, f);
  }
}
function O() {
  const h = console.warn, t = [];
  return console.warn = (...a) => {
    t.push(a.map((s) => String(s)).join(" "));
  }, {
    messages: t,
    restore() {
      console.warn = h;
    }
  };
}
function oe(h, t) {
  return new Promise((a) => {
    const s = new Image(), p = setTimeout(() => a(!1), t);
    s.onload = () => {
      clearTimeout(p), a(s.naturalWidth > 0);
    }, s.onerror = () => {
      clearTimeout(p), a(!1);
    }, s.src = h;
  });
}
const Qe = ["osm", "gsi", "gsi_ortho"], xe = (h) => !!h && typeof h == "object" && h.name === "InvalidStateError";
function ke(h) {
  const t = h.tagName ?? Ie, a = h.fixture, s = h.timeout ?? 3e4, p = h.capabilities?.layout === !0, f = h.expectedFeatures ?? Te(h.implementation);
  let g = null;
  const v = () => (g || (g = Promise.resolve(h.register()).then(() => {
  })), g.then(() => customElements.whenDefined(t)).then(() => {
  })), E = (r) => async () => {
    await v();
    const e = new et(t, a, s);
    try {
      await r(e);
    } finally {
      e.cleanup();
    }
  }, b = [], l = (r, e, n) => b.push({ group: r, name: e, run: E(n) });
  l("A-形", "タグが登録され、要素は HTMLElement で implementation・version を持つ", async () => {
    m(customElements.get(t), `<${t}> is not defined`);
    const r = document.createElement(t);
    m(r instanceof HTMLElement, "element is not an HTMLElement"), o(r.implementation, h.implementation, "implementation"), m(typeof r.version == "string" && /^\d+\.\d+\.\d+/.test(r.version), `version is not semver: ${r.version}`);
  }), l("A-形", "登録をもう一度呼んでも上書きせず、例外にしない", async () => {
    const r = customElements.get(t);
    await h.register(), m(customElements.get(t) === r, "the definition was replaced");
  }), l("A-形", "light DOM（shadowRoot が null）で、操作ボタン（押せる要素）を持たない", async (r) => {
    const e = await r.mountReady();
    m(e.shadowRoot === null, "shadowRoot is not null (layer A must use light DOM)");
    const n = e.querySelectorAll('button, input, select, textarea, [role="button"], .ol-control');
    o(n.length, 0, "clickable controls inside the element");
  }), p && l("A-形", "既定の箱は display:block・高さ 400px で、ページの CSS が常に勝つ", async (r) => {
    const e = r.mount({ bare: !0 });
    await x(0);
    const n = getComputedStyle(e);
    o(n.display, "block", "default display"), o(Math.round(e.getBoundingClientRect().height), 400, "default height");
    const i = document.createElement("style");
    i.textContent = ".maplat-conformance-css { height: 123px; }", document.head.appendChild(i), r.onCleanup(() => i.remove()), e.classList.add("maplat-conformance-css"), o(Math.round(e.getBoundingClientRect().height), 123, "height from the page CSS");
  });
  const w = te.filter((r) => r.kind === "boolean"), T = te.filter((r) => r.kind === "number"), D = te.filter((r) => r.kind === "string");
  l("A-同期", '真偽の属性: ""・"true"・属性名＝true、"false"＝false、不正値は警告して未指定', async (r) => {
    const e = r.mount({ bare: !0, connect: !1 }), n = O();
    try {
      for (const i of w) {
        const c = () => e[i.prop];
        o(c(), void 0, `${i.attr}: no attribute`);
        for (const [u, y] of [["", !0], ["true", !0], [i.attr, !0], ["false", !1]])
          e.setAttribute(i.attr, u), o(c(), y, `${i.attr}="${u}"`);
        const d = n.messages.length;
        e.setAttribute(i.attr, "bogus"), o(c(), void 0, `${i.attr}="bogus"`), m(n.messages.length > d, `${i.attr}="bogus" did not warn`), e.removeAttribute(i.attr), o(c(), void 0, `${i.attr} removed`);
      }
    } finally {
      n.restore();
    }
  }), l("A-同期", '数の属性: "" は未指定、数でない値は警告して未指定', async (r) => {
    const e = r.mount({ bare: !0, connect: !1 }), n = O();
    try {
      for (const i of T) {
        e.setAttribute(i.attr, "12"), o(e[i.prop], 12, `${i.attr}="12"`), e.setAttribute(i.attr, "0"), o(e[i.prop], 0, `${i.attr}="0"`), e.setAttribute(i.attr, ""), o(e[i.prop], void 0, `${i.attr}=""`);
        const c = n.messages.length;
        e.setAttribute(i.attr, "abc"), o(e[i.prop], void 0, `${i.attr}="abc"`), m(n.messages.length > c, `${i.attr}="abc" did not warn`), e.removeAttribute(i.attr);
      }
    } finally {
      n.restore();
    }
  }), l("A-同期", '文字列の属性: "" は未指定・そのままの値', async (r) => {
    const e = r.mount({ bare: !0, connect: !1 });
    for (const n of D)
      e.setAttribute(n.attr, ""), o(e[n.prop], void 0, `${n.attr}=""`), e.setAttribute(n.attr, "conformance-value"), o(e[n.prop], "conformance-value", `${n.attr}="conformance-value"`), e.removeAttribute(n.attr);
  }), l("A-同期", 'プロパティ → 属性の書き戻し（true→""・false→"false"・数・文字列、null・undefined→外す）', async (r) => {
    const e = r.mount({ bare: !0, connect: !1 }), n = (i, c, d) => {
      e[i.prop] = c, o(e.getAttribute(i.attr), d, `${i.prop} = ${JSON.stringify(c)} → attribute`);
    };
    for (const i of w)
      n(i, !0, ""), n(i, !1, "false"), n(i, null, null), n(i, !1, "false"), n(i, void 0, null);
    for (const i of T)
      n(i, 5, "5"), n(i, 0, "0"), n(i, null, null);
    for (const i of D)
      n(i, "x", "x"), n(i, void 0, null);
  }), l("A-同期", "プロパティのみのキーは属性へ書き戻さず、null で未指定に戻る", async (r) => {
    const e = r.mount({ bare: !0, connect: !1 }), n = e.getAttributeNames().length;
    for (const i of Re) {
      const c = i.prop === "restoreExtensionKeys" ? ["k"] : i.prop === "maplibregl" || i.prop === "mapboxgl" ? {} : i.prop.endsWith("Template") || i.prop === "poiStyle" || i.prop.endsWith("Key") || i.prop.endsWith("Token") ? "v" : {};
      e[i.prop] = c, m(e[i.prop] === c, `${i.prop}: read back`), e[i.prop] = null, o(e[i.prop], void 0, `${i.prop} = null`);
    }
    o(e.getAttributeNames().length, n, "attributes written by property-only keys");
  }), l("A-優先", "起動時の map-id・transparency が restore より強い", async (r) => {
    const e = await r.mountReady({
      attributes: { "map-id": a.otherMapId, transparency: "30" },
      properties: { restore: { mapID: a.initialMapId, transparency: 70 } }
    });
    o(e.currentMapId, a.otherMapId, "currentMapId"), o(e.getTransparency(), 30, "getTransparency()"), o(e.initialRestore.mapID, a.otherMapId, "initialRestore.mapID");
  }), l("A-優先", 'false・0 が与えた値として残る（north-up="false"・home-margin-pixels="0"）', async (r) => {
    const e = await r.mountReady({ attributes: { "north-up": "false", "home-margin-pixels": "0" } });
    o(e.northUp, !1, "northUp"), o(e.homeMarginPixels, 0, "homeMarginPixels");
  }), l("A-起動後", "起動時キーの属性の起動後の変更は警告して無視し、作り直さない", async (r) => {
    const e = await r.mountReady(), n = e.ready, i = e.appId, c = [];
    e.addEventListener("lifecycle:setting-loaded", (u) => c.push(u));
    const d = O();
    try {
      e.setAttribute("app-id", "conformance-other-app"), e.setAttribute("app-id", "conformance-other-app-2"), await x(300), o(d.messages.length, 1, "warnings for app-id");
    } finally {
      d.restore();
    }
    o(e.appId, i, "appId after the change"), m(e.ready === n, "ready was replaced"), o(c.length, 0, "the map was recreated (lifecycle:setting-loaded)"), m(e.currentMapId !== null, "currentMapId is null after the ignored change");
  }), l("A-起動後", "起動時キーのプロパティの起動後の代入は警告して無視し、起動時の値を返す", async (r) => {
    const e = await r.mountReady(), n = e.restore, i = O();
    try {
      e.restore = { mapID: "conformance-no-such-map" }, e.restore = { mapID: "conformance-no-such-map-2" }, o(i.messages.length, 1, "warnings for restore");
    } finally {
      i.restore();
    }
    o(e.restore, n, "restore after the assignment");
  }), l("A-起動後", "起動した地図が map-id へ書き戻され、map-id の変更で地図が切り替わる", async (r) => {
    const e = await r.mountReady();
    await M(() => e.getAttribute("map-id") === a.initialMapId, s, `map-id="${a.initialMapId}" after startup`), o(e.mapId, a.initialMapId, "mapId after startup");
    const n = N(e, "mapChanged", s, (i) => i.detail?.mapID === a.otherMapId);
    e.setAttribute("map-id", a.otherMapId), await n, o(e.currentMapId, a.otherMapId, "currentMapId after map-id"), o(e.mapId, a.otherMapId, "mapId after map-id");
  }), l("A-起動後", "内部の操作（changeMap）で map-id が書き戻され、書き戻しで二重に切り替えない", async (r) => {
    const e = await r.mountReady({ attributes: { "map-id": a.initialMapId } });
    await x(200);
    const n = [];
    let i;
    e.addEventListener("mapChanged", (d) => {
      n.push(d.detail?.mapID), i === void 0 && (i = e.getAttribute("map-id"));
    });
    const c = Le(e, "map-id");
    await e.changeMap(a.otherMapId), await M(() => e.currentMapId === a.otherMapId, s, "map switched by changeMap()"), await x(400), c.stop(), o(e.getAttribute("map-id"), a.otherMapId, "map-id attribute after changeMap()"), o(e.mapId, a.otherMapId, "mapId after changeMap()"), o(e.currentMapId, e.mapId, "currentMapId equals mapId"), o(i, a.otherMapId, "map-id seen by the mapChanged listener (written back before the event)"), o(n, [a.otherMapId], "mapChanged events after changeMap()"), o(c.values, [a.otherMapId], "map-id attribute mutations");
  }), l("A-起動後", "書き戻しの後に元の値を setAttribute すると、その地図へ戻せる", async (r) => {
    const e = await r.mountReady({ attributes: { "map-id": a.initialMapId } });
    await e.changeMap(a.otherMapId), await M(() => e.getAttribute("map-id") === a.otherMapId, s, "map-id written back");
    const n = N(e, "mapChanged", s, (i) => i.detail?.mapID === a.initialMapId);
    e.setAttribute("map-id", a.initialMapId), await n, o(e.currentMapId, a.initialMapId, "currentMapId after setAttribute(map-id, the first map)"), o(e.getAttribute("map-id"), a.initialMapId, "map-id attribute");
  }), l("A-起動後", "transparency の変更が state・updateState に載り、setTransparency() の変更も属性へ書き戻される", async (r) => {
    const e = await r.mountReady(), n = N(e, "updateState", s, (i) => i.detail?.transparency === 35);
    e.transparency = 35, await n, o(e.state.transparency, 35, "state.transparency"), o(e.getTransparency(), 35, "getTransparency()"), e.setTransparency(10), await M(() => e.getAttribute("transparency") === "10", s, 'transparency="10" after setTransparency(10)'), o(e.transparency, 10, "transparency property after setTransparency()"), await x(200), o(e.getTransparency(), 10, "getTransparency() after the write-back (not re-applied from the attribute)");
  }), l("A-起動後", "setTransparency() を続けて呼んでも、属性の書き戻しは描画 1 回につき 1 回で最後の値が残る", async (r) => {
    const e = await r.mountReady();
    await M(() => e.getAttribute("transparency") === "0", s, 'transparency="0" after startup'), await x(200);
    const n = Le(e, "transparency");
    for (let i = 1; i <= 20; i++) e.setTransparency(i * 3);
    o(e.getAttribute("transparency"), "0", "transparency attribute right after the calls (written on the next frame)"), await re(), await re(), await x(300), await re(), n.stop(), o(n.values, ["60"], "transparency attribute mutations for 20 calls in one frame"), o(e.transparency, 60, "transparency property"), o(e.getTransparency(), 60, "getTransparency()");
  }), l("A-起動後", "地図を切り替えても透過度を保つ", async (r) => {
    const e = await r.mountReady();
    e.setTransparency(40), await e.changeMap(a.otherMapId), await M(() => e.currentMapId === a.otherMapId, s, "map switched"), o(e.getTransparency(), 40, "getTransparency() after changeMap"), await M(() => e.state.transparency === 40, s, "state.transparency stays 40");
  }), l("A-メソッド", "46 の委譲メソッドと新設メソッドが関数として在る", async () => {
    const r = document.createElement(t);
    for (const e of [...Oe, ...Ce])
      o(typeof r[e], "function", `typeof ${e}`);
  }), l("A-メソッド", "地図を作る前の委譲メソッドは例外を投げ、新設の読み取りは空を返す", async (r) => {
    const e = r.mount({ bare: !0, connect: !1 });
    for (const n of ["getTransparency", "changeMap", "goHome", "getMapMeta"]) {
      let i;
      try {
        e[n](a.initialMapId);
      } catch (c) {
        i = c;
      }
      m(xe(i), `${n}() before creation did not throw InvalidStateError`);
    }
    o(e.listMaps(), [], "listMaps() before creation"), o(e.getViewpoint(), null, "getViewpoint() before creation"), o(e.getMapEnvelope(a.initialMapId), null, "getMapEnvelope() before creation"), o(e.getViewExtent(), null, "getViewExtent() before creation"), o(e.currentMapId, null, "currentMapId before creation"), o(e.appData, null, "appData before creation"), o(e.gpsEnabled, !1, "gpsEnabled before creation");
  }), l("A-メソッド", "listMaps・currentMapInfo・getMapMeta・appData の形", async (r) => {
    const e = await r.mountReady(), n = e.listMaps();
    m(Array.isArray(n) && n.length >= 2, "listMaps() has fewer than 2 maps");
    for (const d of n) m(Ve(d), `listMaps() item has a wrong shape: ${JSON.stringify(d)}`);
    const i = n.map((d) => d.mapID);
    m(i.includes(a.initialMapId) && i.includes(a.otherMapId), `listMaps() lacks the fixture maps: ${i}`), o(new Set(i).size, i.length, "duplicated mapID in listMaps()"), m(ue(e.getMapMeta(a.otherMapId)), "getMapMeta(mapID) shape"), o(e.getMapMeta(a.otherMapId).mapID, a.otherMapId, "getMapMeta(mapID).mapID"), o(e.currentMapInfo()?.mapID, a.initialMapId, "currentMapInfo().mapID");
    const c = e.appData;
    m(c && Object.isFrozen(c), "appData is not a frozen object"), m(Object.isFrozen(e.state) && Object.isFrozen(e.initialRestore), "state / initialRestore are not frozen");
  }), l("A-メソッド", "listPoiLayers の要素は PoiLayer の形（main が先頭・addPoiLayer の icon を保つ・POI に namespaceID）", async (r) => {
    const e = await r.mountReady(), n = await M(() => e.getViewpoint(), s, "a viewpoint"), i = "conformance-layer";
    e.addPoiLayer(i, { name: "conformance", icon: Y, pois: [] }), e.addMarker({ lnglat: [n.longitude, n.latitude], name: "conformance-poi" }, i);
    const c = e.listPoiLayers();
    m(Array.isArray(c) && c.length >= 2, `listPoiLayers() has fewer than 2 layers: ${JSON.stringify(c?.length)}`);
    for (const y of c)
      m(ye(y), `listPoiLayers() item has a wrong shape: ${JSON.stringify({ ...y, pois: y?.pois?.length })}`);
    o(c[0].namespaceID, "main", "the first layer of listPoiLayers()");
    const d = c.find((y) => y.namespaceID === i);
    m(d, `listPoiLayers() lacks ${i}`), o(d.icon, Y, "icon of the layer given to addPoiLayer()"), o(d.name, "conformance", "name of the layer given to addPoiLayer()"), o(d.pois.length, 1, "POIs of the layer after addMarker()"), m(U(d.pois[0]) && d.pois[0].namespaceID !== "", "the POI added by addMarker() has no namespaceID"), o(e.getPoiLayer(i)?.icon, Y, "getPoiLayer().icon"), m(
      e.listPoiLayers(!1, !0).every((y) => y.pois.length > 0) && e.listPoiLayers(!1, !0).some((y) => y.namespaceID === i),
      "listPoiLayers(false, true) must list only the layers with POIs"
    ), e.hidePoiLayer(i);
    const u = e.listPoiLayers(!0);
    m(u.every((y) => y.hide === !0) && u.some((y) => y.namespaceID === i), "listPoiLayers(true) must list the hidden layers"), e.showPoiLayer(i), e.removePoiLayer(i), m(!e.listPoiLayers().some((y) => y.namespaceID === i), "removePoiLayer() did not remove the layer");
  }), l("A-メソッド", "getDefaultPinIcon は既定のピンの画像の URL（選択中の画像も。地図を作る前でも答える）", async () => {
    const r = document.createElement(t), e = r.getDefaultPinIcon(), n = r.getDefaultPinIcon(!0);
    m(typeof e == "string" && e !== "", `getDefaultPinIcon(): ${JSON.stringify(e)}`), m(typeof n == "string" && n !== "", `getDefaultPinIcon(true): ${JSON.stringify(n)}`), o(r.getDefaultPinIcon(!1), e, "getDefaultPinIcon(false)"), p && (m(await oe(e, s), `getDefaultPinIcon() does not load: ${e.slice(0, 80)}`), m(await oe(n, s), `getDefaultPinIcon(true) does not load: ${n.slice(0, 80)}`));
  }), l("A-互換", "同梱ベースマップ（osm・gsi・gsi_ortho）の listMaps の thumbnail は実装が用意した画像の URL", async (r) => {
    const n = (await r.mountReady()).listMaps().filter((i) => Qe.includes(i.mapID));
    for (const i of n)
      m(
        typeof i.thumbnail == "string" && i.thumbnail !== "",
        `listMaps() ${i.mapID}: thumbnail is ${JSON.stringify(i.thumbnail)}`
      ), m(
        !/(^|\/)tmbs\//.test(i.thumbnail),
        `listMaps() ${i.mapID}: thumbnail points to the page's tmbs/ (${i.thumbnail}); a bundled base map must use the implementation's image`
      ), p && m(await oe(i.thumbnail, s), `listMaps() ${i.mapID}: thumbnail does not load: ${i.thumbnail.slice(0, 80)}`);
  }), l("A-メソッド", "getViewpoint・viewpoint の形（changeViewpoint の後）", async (r) => {
    const e = await r.mountReady(), n = await M(() => e.getViewpoint(), s, "a viewpoint");
    m(ae(n), `getViewpoint() shape: ${JSON.stringify(n)}`), o(e.viewpoint, n, "viewpoint property equals getViewpoint()"), m(e.viewpoint !== e.viewpoint, "viewpoint must return a copy");
  }), l("A-メソッド", "getRotation は数、getDirection は Promise で数が返る", async (r) => {
    const e = await r.mountReady();
    m(typeof e.getRotation() == "number", "getRotation() must return a number");
    const n = e.getDirection();
    m(typeof n?.then == "function", "getDirection() must return a Promise (thenable)");
    const i = await n;
    m(typeof i == "number" && Number.isFinite(i), `getDirection() must resolve to a number: ${i}`);
  }), l("A-メソッド", "clientPointToLngLat・lngLatToClientPoint は Promise でオブジェクトか null", async (r) => {
    const e = await r.mountReady();
    await M(() => e.getViewpoint(), s, "a viewpoint");
    const n = e.getBoundingClientRect(), i = n.left + n.width / 2, c = n.top + n.height / 2, d = e.clientPointToLngLat(i, c);
    m(typeof d?.then == "function", "clientPointToLngLat() does not return a Promise (thenable)");
    const u = await d;
    if (m(u === null || K(u), `clientPointToLngLat() result: ${JSON.stringify(u)}`), p) {
      m(u !== null, "clientPointToLngLat(center) is null");
      const y = await e.lngLatToClientPoint(u.longitude, u.latitude);
      m(y !== null && Math.abs(y.x - i) < 2 && Math.abs(y.y - c) < 2, `round trip: ${JSON.stringify(y)}`);
    } else {
      const y = await e.lngLatToClientPoint(0, 0);
      m(y === null || typeof y.x == "number" && typeof y.y == "number", "lngLatToClientPoint() result");
    }
  }), l("A-メソッド", "getMapEnvelope は範囲の多角形か null、getViewExtent は 4 隅か null", async (r) => {
    const e = await r.mountReady();
    o(e.getMapEnvelope("conformance-no-such-map"), null, "getMapEnvelope(unknown)");
    for (const n of e.listMaps()) {
      const i = e.getMapEnvelope(n.mapID);
      o(i !== null, n.hasEnvelope, `getMapEnvelope(${n.mapID}) vs hasEnvelope`);
    }
    if (a.envelopeMapId) {
      const n = e.getMapEnvelope(a.envelopeMapId);
      m(Array.isArray(n) && n.length >= 3 && n.every(K), `getMapEnvelope(${a.envelopeMapId})`);
    }
    if (p) {
      const n = await M(() => e.getViewExtent(), s, "getViewExtent()");
      m(n.length === 4 && n.every(K), `getViewExtent() shape: ${JSON.stringify(n)}`);
      const i = new Set(n.map((c) => `${c.longitude.toFixed(9)},${c.latitude.toFixed(9)}`));
      o(i.size, 4, "getViewExtent(): distinct corners");
    } else {
      const n = e.getViewExtent();
      m(n === null || n.length === 4 && n.every(K), "getViewExtent() shape");
    }
  }), l("A-メソッド", "setEnvelopes は指定・空配列・未知の地図で例外を投げない", async (r) => {
    const e = await r.mountReady(), n = a.envelopeMapId ?? a.otherMapId;
    e.setEnvelopes([
      { mapID: n, stroke: { color: "#ff0000", width: 2, lineDash: [6, 6] } },
      { mapID: n, fill: "rgba(0, 0, 255, 0.4)" },
      { mapID: "conformance-no-such-map", stroke: { color: "#000" } }
    ]), await x(100), await e.changeMap(a.otherMapId), await x(100), e.setEnvelopes([]), await x(50);
  }), l("A-メソッド", "タイルキャッシュの統計は Promise でオブジェクト（数は number）", async (r) => {
    const e = await r.mountReady(), n = await e.getMapTileCacheStatsAsync();
    m(n && typeof n == "object", "getMapTileCacheStatsAsync() result");
    for (const i of ["size", "count", "total"]) {
      const c = n[i];
      m(c === void 0 || typeof c == "number", `stats.${i} is not a number: ${c}`);
    }
    o(typeof await e.getMapTileCacheSizeAsync(), "number", "getMapTileCacheSizeAsync()"), o(typeof e.getMapCacheEnable(a.initialMapId), "boolean", "getMapCacheEnable()");
  }), l("A-メソッド", "キャッシュを持つ地図の統計には全タイル数 total が数で載る", async (r) => {
    const e = await r.mountReady();
    if (!e.supports("tile-cache")) return;
    const n = e.listMaps().find((d) => d.cacheEnable);
    if (!n) return;
    const i = await e.getMapTileCacheStatsAsync(n.mapID);
    m(i && typeof i == "object", `getMapTileCacheStatsAsync(${n.mapID}) result`), m(
      typeof i.total == "number" && Number.isFinite(i.total) && Number.isInteger(i.total) && i.total >= 0,
      `getMapTileCacheStatsAsync(${n.mapID}).total is not a tile count: ${JSON.stringify(i)}`
    ), o(typeof i.size, "number", "stats.size of a cached map"), o(typeof i.count, "number", "stats.count of a cached map");
    const c = e.listMaps().find((d) => !d.cacheEnable);
    if (c) {
      const d = await e.getMapTileCacheStatsAsync(c.mapID);
      m(
        d && typeof d == "object" && d.total === void 0,
        `getMapTileCacheStatsAsync(${c.mapID}) of a map without cache: ${JSON.stringify(d)}`
      );
    }
  }), l("A-メソッド", "requestUpdateState の拡張キーが state と updateState に載る", async (r) => {
    const e = await r.mountReady(), n = N(e, "updateState", s, (i) => i.detail?.conformanceExt === 1);
    e.requestUpdateState({ conformanceExt: 1 }), await n, o(e.state.conformanceExt, 1, "state.conformanceExt");
  }), l("A-メソッド", "zoomBy で視点の zoom が変わる", async (r) => {
    const e = await r.mountReady(), n = await M(() => e.getViewpoint(), s, "a viewpoint");
    e.zoomBy(1), await M(() => (e.getViewpoint()?.zoom ?? -1 / 0) > n.zoom + 0.5, s, "zoom increased");
  });
  const k = () => ({ lnglats: [[141.15, 39.7], [141.16, 39.71]] }), R = (r = {}) => ({
    type: "Polygon",
    lnglats: [[141.14, 39.69], [141.16, 39.69], [141.16, 39.71], [141.14, 39.69]],
    ...r
  });
  l("A-ベクター", "addLine・addVector は id（文字列）を返し、与えた id はそのまま・自動の id は重ならない", async (r) => {
    const e = await r.mountReady(), n = e.addLine(k()), i = e.addVector(R());
    m(typeof n == "string" && n !== "", `addLine() returned ${JSON.stringify(n)}`), m(typeof i == "string" && i !== "", `addVector() returned ${JSON.stringify(i)}`), m(n !== i, `two automatic ids collide: ${n}`), o(e.addVector(R({ id: "conformance-vector" })), "conformance-vector", "addVector({ id })"), o(e.addLine({ ...k(), id: 42 }), "42", "addLine({ id: 42 }) (the id is a string)"), e.clearVector();
  }), l("A-ベクター", "addLine・addVector は呼び手の data を変えない（凍結した data でも例外にしない）", async (r) => {
    const e = await r.mountReady(), n = Object.freeze({ lnglats: [[141.15, 39.7], [141.16, 39.71]], stroke: { color: "#ff0000", width: 2 } }), i = Object.freeze(R({ id: "conformance-frozen" })), c = [JSON.stringify(n), JSON.stringify(i)];
    e.addLine(n), e.addVector(i), o([JSON.stringify(n), JSON.stringify(i)], c, "the caller's data after addLine() / addVector()"), e.clearVector();
  }), l("A-ベクター", "既にある id で足すと置き換わり、1 件のまま新しい種類で数える", async (r) => {
    const e = await r.mountReady(), n = e.addLine({ ...k(), id: "conformance-replace" });
    o(n, "conformance-replace", "the id of the first addLine()"), o(e.addVector(R({ id: n })), n, "the id of the replacing addVector()"), e.clearVector({ type: "Polygon" }), o(e.removeVector(n), !1, "the Line replaced by the Polygon is gone (an entry was left behind)");
  }), l("A-ベクター", "type を省いた addVector は線として数え、{ type } の clear がその種類だけを消す", async (r) => {
    const e = await r.mountReady(), n = e.addVector(k());
    e.clearVector({ type: "Line" }), o(e.removeVector(n), !1, "addVector() without type is counted as Line");
    const i = e.addVector(R()), c = e.addLine(k());
    e.clearLine({ type: "Line" }), o(e.removeVector(c), !1, "addLine() is cleared by clearLine({ type: 'Line' })"), o(e.removeVector(i), !0, "a Polygon is not cleared by clearLine({ type: 'Line' })"), e.clearVector();
  }), l("A-ベクター", "removeVector・removeLine はその 1 件だけを消し、消したら true・無ければ false", async (r) => {
    const e = await r.mountReady(), n = e.addLine(k()), i = e.addVector(R());
    o(e.removeVector(n), !0, "removeVector(a line)"), o(e.removeVector(n), !1, "removeVector(the same id again)"), o(e.removeVector("conformance-no-such-vector"), !1, "removeVector(unknown)"), o(e.removeLine(i), !0, "removeLine(a polygon)"), o(e.removeLine(i), !1, "removeLine(the same id again)"), o(e.addVector(R({ id: n })), n, "addVector() with the removed id"), o(e.removeLine(n), !0, "removeLine(the re-added entry)");
  }), l("A-ベクター", "clearLine・clearVector は引数なしで全部、filter.type でその種類だけを消す（どちらも別名）", async (r) => {
    const e = await r.mountReady(), n = e.addLine(k()), i = e.addLine(k()), c = e.addVector(R()), d = e.addVector(R());
    e.clearVector({ type: "Line" }), o(e.removeVector(n), !1, "clearVector({ type: 'Line' }) removed the first line"), o(e.removeVector(i), !1, "clearVector({ type: 'Line' }) removed the second line"), o(e.removeVector(c), !0, "clearVector({ type: 'Line' }) kept the first polygon"), o(e.removeVector(d), !0, "clearVector({ type: 'Line' }) kept the second polygon");
    const u = e.addLine(k()), y = e.addVector(R());
    e.clearVector(), o(e.removeVector(u), !1, "clearVector() removed the line"), o(e.removeVector(y), !1, "clearVector() removed the polygon");
    const L = e.addLine(k()), C = e.addVector(R());
    e.clearLine(), o(e.removeVector(L), !1, "clearLine() removed the line"), o(e.removeVector(C), !1, "clearLine() removed the polygon"), e.clearLine({ type: "Polygon" });
  }), l("A-イベント", "lifecycle の 7 段階が旧と同順で出て、detail は phaseId と appData だけ", async (r) => {
    const e = Ne.map((c) => `lifecycle:${c}`), n = await r.mountReady({ record: e }), i = r.recorded(n).filter((c) => c.type.startsWith("lifecycle:") && c.type !== "lifecycle:error");
    o(
      i.map((c) => c.type),
      e,
      "lifecycle order"
    );
    for (const c of i)
      m(_e(c.detail), `${c.type} detail keys: ${Object.keys(c.detail || {})}`);
  }), l("A-イベント", "sourceLoaded の detail は {mapID, usable}[]", async (r) => {
    const e = await r.mountReady({ record: ["sourceLoaded"] }), n = r.recorded(e).filter((c) => c.type === "sourceLoaded");
    m(n.length >= 1, "sourceLoaded was not dispatched");
    const i = n[0].detail;
    m(ze(i), `sourceLoaded detail: ${JSON.stringify(i)}`), m(
      i.some((c) => c.mapID === a.initialMapId && c.usable),
      `sourceLoaded lacks ${a.initialMapId} as usable`
    );
  }), l("A-イベント", "イベントは CustomEvent で bubbles・composed なし・cancelable なし（mapChanged）", async (r) => {
    const e = await r.mountReady(), n = e.parentElement, i = N(n, "mapChanged", s, (d) => d.detail?.mapID === a.otherMapId);
    await e.changeMap(a.otherMapId);
    const c = await i;
    m(c instanceof CustomEvent, "not a CustomEvent"), m(c.target === e, "target is not the element"), o([c.bubbles, c.composed, c.cancelable], [!0, !1, !1], "bubbles / composed / cancelable"), m(ue(c.detail), "mapChanged detail shape");
  }), l("A-イベント", "視点の変化で changeViewpoint・moveStart・moveEnd が出る", async (r) => {
    const e = await r.mountReady();
    await M(() => e.getViewpoint(), s, "a viewpoint"), await G(e, s);
    const n = N(e, "changeViewpoint", s), i = N(e, "moveStart", s), c = N(e, "moveEnd", s);
    e.zoomBy(-1), m(ae((await n).detail), "changeViewpoint detail shape"), await i;
    const d = await c;
    m(d.detail === null || ae(d.detail), "moveEnd detail shape");
  }), p && l("A-イベント", "マーカーのクリックで clickMarker の直後に同期で clickMarkers が出る（1 件でも出す）", async (r) => {
    const e = await r.mountReady();
    await M(() => e.getViewpoint(), s, "a viewpoint"), await G(e, s);
    const n = e.getBoundingClientRect(), i = n.left + n.width / 2, c = n.top + n.height / 2, d = await e.clientPointToLngLat(i, c);
    m(d, "clientPointToLngLat(center) is null"), e.addMarker({ lnglat: [d.longitude, d.latitude], name: "conformance-click" }, "main");
    const u = [];
    let y, L, C, S = !1;
    const V = ($) => {
      u.push("clickMarker"), y = $.detail, S = !0, queueMicrotask(() => {
        S = !1;
      });
    }, z = ($) => {
      u.push("clickMarkers"), L = $.detail, C === void 0 && (C = S);
    };
    e.addEventListener("clickMarker", V), e.addEventListener("clickMarkers", z), r.onCleanup(() => {
      e.removeEventListener("clickMarker", V), e.removeEventListener("clickMarkers", z);
    });
    for (let $ = 0; $ < 15 && u.length === 0; $++)
      se(i, c - 12), await x(400);
    await x(100), o(u.slice(0, 2), ["clickMarker", "clickMarkers"], "event order of a marker click"), o(C, !0, "clickMarkers was dispatched in the same task as clickMarker (synchronously right after it)"), m(U(y), `clickMarker detail: ${JSON.stringify(y)}`), m(Array.isArray(L) && L.length >= 1 && L.every(U), `clickMarkers detail: ${JSON.stringify(L)}`), o(L[0].namespaceID, y.namespaceID, "clickMarkers[0] equals clickMarker"), m(
      L.some(($) => $.name === "conformance-click"),
      "clickMarkers lacks the clicked marker"
    );
  }), p && l("A-イベント", "押せる文字（clickable）を押すと clickText だけが出る（clickMap は出ない）。押せない文字・隠した文字は出ない", async (r) => {
    if (!document.createElement(t).supports("text-layer")) return;
    const e = await r.mountReady();
    await M(() => e.getViewpoint(), s, "a viewpoint"), await G(e, s);
    const n = e.getBoundingClientRect(), i = n.left + n.width / 2, c = n.top + n.height / 2, d = await e.clientPointToLngLat(i, c);
    m(d, "clientPointToLngLat(center) is null");
    const u = [];
    let y = 0;
    const L = (_) => u.push(_.detail), C = () => y++;
    e.addEventListener("clickText", L), e.addEventListener("clickMap", C), r.onCleanup(() => {
      e.removeEventListener("clickText", L), e.removeEventListener("clickMap", C);
    });
    const S = (_) => e.setTextLayer("conformance-click", {
      items: [{ id: "target", text: "押す文字", lnglat: [d.longitude, d.latitude], clickable: _ }]
    }), V = Math.round(de.anchorGap + de.paddingY + je.size / 2), z = () => se(i, c - V), $ = async () => {
      for (let _ = 0; _ < 15; _++) {
        const Z = u.length, $e = y;
        if (z(), await x(400), u.length > Z) return { texts: u.length - Z, maps: y - $e };
      }
      return null;
    };
    S(!0);
    const Q = await $();
    m(Q, "clickText was not dispatched for a clickable text"), o(Q.texts, 1, "clickText count for one tap"), o(Q.maps, 0, "clickMap count for a tap on a clickable text"), m(Je(u[u.length - 1]), `clickText detail: ${JSON.stringify(u[u.length - 1])}`), o(u[u.length - 1], { layer: "conformance-click", id: "target" }, "clickText detail"), S(!1);
    const me = u.length;
    let ee = !1;
    for (let _ = 0; _ < 15 && !ee; _++) {
      const Z = y;
      z(), await x(400), ee = y > Z;
    }
    m(ee, "clickMap was not dispatched for a text that is not clickable"), o(u.length, me, "clickText count for a text that is not clickable"), S(!0), e.hideTextLayer("conformance-click"), await x(400);
    for (let _ = 0; _ < 3; _++)
      z(), await x(300);
    o(u.length, me, "clickText count for a hidden text layer"), e.showTextLayer("conformance-click"), m(await $(), "clickText was not dispatched after the layer was shown again");
  }), l("A-機能", "supports() は機能表どおりで、未知の名前は false、作る前でも答える", async () => {
    const r = document.createElement(t);
    for (const e of Be)
      o(r.supports(e), !!f[e], `supports("${e}")`);
    o(r.supports("conformance-no-such-feature"), !1, "supports(unknown)");
  }), l("A-機能", "supports() が偽の機能つきのメソッドは要素に無い（真なら関数）", async () => {
    const r = document.createElement(t);
    for (const { method: e, feature: n } of Ae)
      o(typeof r[e], r.supports(n) ? "function" : "undefined", `typeof ${e}`);
  }), l("A-機能", "setExtraAttributions() は（持つ実装なら）地図を作る前でも後でも例外を出さない", async (r) => {
    const e = document.createElement(t);
    if (!e.supports("attribution-extras")) return;
    e.setExtraAttributions("conformance", ["© Conformance"]), e.setExtraAttributions("conformance", []);
    const n = r.mount();
    await n.ready, o(n.setExtraAttributions("conformance", ["© Conformance", '<a href="https://example.org/">example</a>']), void 0, "return value"), n.setExtraAttributions("conformance-2", ["© Conformance 2"]), n.setExtraAttributions("conformance", []), n.setExtraAttributions("conformance-2", []), n.setExtraAttributions("conformance-none", []);
  });
  const J = () => document.createElement(t).supports("icon-animation"), j = (r, e, n) => {
    const i = r.getPoiLayer(e)?.pois.find((c) => c.name === n);
    return m(i, `the POI ${n} is not in ${e}`), i;
  };
  l("A-メソッド", "iconAnimation: addPoiLayer の値をレイヤーが保ち、その POI の getMarker() に載る", async (r) => {
    if (!J()) return;
    const e = await r.mountReady(), n = await M(() => e.getViewpoint(), s, "a viewpoint"), i = [n.longitude, n.latitude];
    e.addPoiLayer("anim-a", { name: "anim-a", icon: Y, iconAnimation: "pulse", pois: [] }), e.addMarker({ lnglat: i, name: "a1" }, "anim-a");
    const c = e.listPoiLayers().find((u) => u.namespaceID === "anim-a");
    m(c && ye(c), `the layer is not a PoiLayer: ${JSON.stringify(c && { ...c, pois: c.pois.length })}`), o(c.iconAnimation, "pulse", "iconAnimation of the layer");
    const d = e.getMarker(j(e, "anim-a", "a1").namespaceID);
    m(U(d), `getMarker() has a wrong shape: ${JSON.stringify(d)}`), o(d.iconAnimation, "pulse", "getMarker().iconAnimation (from the layer)"), e.addPoiLayer("anim-b", { name: "anim-b", iconAnimation: { type: "ripple", when: "selected", color: "#336699" }, pois: [] }), e.addMarker({ lnglat: i, name: "b1" }, "anim-b"), o(
      e.getMarker(j(e, "anim-b", "b1").namespaceID)?.iconAnimation,
      { type: "ripple", when: "selected", color: "#336699" },
      "an object value is carried as written"
    ), e.addMarker({ lnglat: i, name: "plain" }, "main"), m(!("iconAnimation" in (e.getMarker(j(e, "main", "plain").namespaceID) ?? {})), "an iconAnimation key appeared without any setting");
  }), l("A-メソッド", "iconAnimation の決まり方: POI 自身（false も値）が POI のレイヤーより強い。icon を持つ POI にもレイヤーの値が届く", async (r) => {
    if (!J()) return;
    const e = await r.mountReady(), n = await M(() => e.getViewpoint(), s, "a viewpoint"), i = [n.longitude, n.latitude];
    e.addPoiLayer("anim-c", { name: "anim-c", iconAnimation: "pulse", pois: [] }), e.addMarker({ lnglat: i, name: "inherit" }, "anim-c"), e.addMarker({ lnglat: i, name: "own", iconAnimation: "ripple" }, "anim-c"), e.addMarker({ lnglat: i, name: "off", iconAnimation: !1 }, "anim-c"), e.addMarker({ lnglat: i, name: "own-icon", icon: Y }, "anim-c"), e.addMarker({ lnglat: i, name: "detail", iconAnimation: { type: "bounce", when: "selected" } }, "anim-c");
    const c = (d) => e.getMarker(j(e, "anim-c", d).namespaceID)?.iconAnimation;
    o(c("inherit"), "pulse", "a POI without its own value"), o(c("own"), "ripple", "a POI with its own value"), o(c("off"), !1, "false cancels the layer's value"), o(c("own-icon"), "pulse", "a POI that has its own icon"), o(c("detail"), { type: "bounce", when: "selected" }, "an object value of a POI");
  }), l("A-メソッド", "iconAnimation: 形の合わない値は例外にならず（getMarker() は返り、PoiLayer・MaplatPoi の形を保つ）、normalizeIconAnimation() は undefined", async (r) => {
    if (!J()) return;
    const e = await r.mountReady(), n = await M(() => e.getViewpoint(), s, "a viewpoint"), i = [n.longitude, n.latitude], d = [5, null, "", { type: 5 }, { when: "selected" }, [], { get type() {
      throw new Error("conformance getter");
    } }], u = ["sprite", "Pulse", { type: "nope" }, { type: "pulse", when: "sometimes" }];
    for (const y of [...d, ...u])
      m(ne(y) === void 0, `normalizeIconAnimation(${JSON.stringify(typeof y)}) is not undefined`);
    e.addPoiLayer("anim-d", { name: "anim-d", iconAnimation: "pulse", pois: [] }), [...d, ...u].forEach((y, L) => e.addMarker({ lnglat: i, name: `bad${L}`, iconAnimation: y }, "anim-d"));
    for (let y = 0; y < d.length + u.length; y++) {
      const L = e.getMarker(j(e, "anim-d", `bad${y}`).namespaceID);
      m(L && U(L), `getMarker() for the bad value #${y}: ${JSON.stringify(L)}`), y < d.length ? o(L.iconAnimation, "pulse", `an absent value #${y} falls through to the layer's value`) : o(L.iconAnimation, JSON.parse(JSON.stringify(u[y - d.length])), `an unknown value #${y} is kept as written (the POI does not move)`);
    }
    m(ne("pulse")?.type === "pulse", "normalizeIconAnimation(pulse)");
  }), l("A-メソッド", "iconAnimation: 契約の式は、どの効果・どの段でも有限の数で、still のときは段によらず同じ", async () => {
    if (J()) {
      o(fe(0), 0, "step at 0 ms"), o(fe(Fe.stepMs * 7 + 1), 7, "step at 7 steps");
      for (const r of ["pulse", "ripple", "bounce"]) {
        const e = ne(r), n = JSON.stringify(ie(e, 0, !0));
        for (let i = 0; i < 100; i++) {
          const c = ie(e, i), d = [c.scale, c.lift, c.ring?.radius ?? 0, c.ring?.opacity ?? 0];
          m(d.every(Number.isFinite), `${r} step ${i}: not finite: ${JSON.stringify(c)}`), o(JSON.stringify(ie(e, i, !0)), n, `${r} still pose at step ${i}`), r === "pulse" && m(c.scale >= 1 && c.scale <= 1.15 + 1e-9, `pulse scale ${c.scale}`), r === "bounce" && m(c.lift >= 0 && c.lift <= 12 + 1e-9, `bounce lift ${c.lift}`), r === "ripple" && m(c.ring && c.ring.radius >= 4 && c.ring.radius <= 24, `ripple radius ${c.ring?.radius}`);
        }
      }
    }
  }), p && l("A-イベント", "動くピン（bounce）を押すと clickMarker が 1 回出て、clickMap は出ない。選択・選択解除は例外にならない", async (r) => {
    if (!document.createElement(t).supports("icon-animation")) return;
    const e = await r.mountReady();
    await M(() => e.getViewpoint(), s, "a viewpoint"), await G(e, s);
    const n = e.getBoundingClientRect(), i = n.left + n.width / 2, c = n.top + n.height / 2, d = await e.clientPointToLngLat(i, c);
    m(d, "clientPointToLngLat(center) is null"), e.addMarker({ lnglat: [d.longitude, d.latitude], name: "conformance-bounce", iconAnimation: "bounce" }, "main");
    let u = 0, y = 0, L;
    const C = ($) => {
      u++, L = $.detail;
    }, S = () => y++;
    e.addEventListener("clickMarker", C), e.addEventListener("clickMap", S), r.onCleanup(() => {
      e.removeEventListener("clickMarker", C), e.removeEventListener("clickMap", S);
    });
    let V = 0;
    for (let $ = 0; $ < 15 && u === 0; $++)
      V = y, se(i, c - 24), await x(400);
    await x(300), o(u, 1, "clickMarker count"), o(y - V, 0, "clickMap count during the tap that pressed the pin"), m(U(L), `clickMarker detail: ${JSON.stringify(L)}`), o(L.iconAnimation, "bounce", "detail.iconAnimation");
    const z = L.namespaceID;
    e.selectMarker(z), await x(300), e.unselectMarker(), await x(300);
  });
  const I = (r, e = "t") => Array.from({ length: r }, (n, i) => ({ id: `${e}${i}`, text: `文字${i}`, lnglat: [139.7 + i % 100 * 1e-3, 35.7 + Math.floor(i / 100) * 1e-3] })), B = () => document.createElement(t).supports("text-layer"), A = (r) => r.listTextLayers().map((e) => [e.id, e.hide, e.count]);
  return l("A-文字", "setTextLayer() は地図を作る前でも例外にならず listTextLayers() に出る。作った後も残る", async (r) => {
    const e = document.createElement(t);
    if (!e.supports("text-layer")) return;
    o(e.setTextLayer("conformance", { items: I(2) }), void 0, "return value"), o(A(e), [["conformance", !1, 2]], "listTextLayers() before the map is created");
    const n = r.mount();
    n.setTextLayer("early", { items: I(3) }), await n.ready, o(A(n), [["early", !1, 3]], "listTextLayers() after the map is created"), n.setTextLayer("late", { items: I(1) }), o(A(n), [["early", !1, 3], ["late", !1, 1]], "listTextLayers() with a layer added after");
  }), l("A-文字", "listTextLayers() の形。置き換えは件数だけが替わり、順と隠した状態を保つ。形の合わない文字は数えない", async () => {
    const r = document.createElement(t);
    if (!r.supports("text-layer")) return;
    r.setTextLayer("a", { items: I(3), mapID: a.initialMapId }), r.setTextLayer("b", { items: I(1) });
    const e = r.listTextLayers();
    o(e, [
      { id: "a", hide: !1, mapID: a.initialMapId, count: 3 },
      { id: "b", hide: !1, count: 1 }
    ], "listTextLayers()"), r.hideTextLayer("a");
    const n = O();
    try {
      r.setTextLayer("a", {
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
      }), o(n.messages.length, 1, "warnings for one call with malformed items"), r.setTextLayer("b", { items: I(1), mapID: void 0, hide: !0 }), r.setTextLayer("mapless", { items: [{ text: "x", x: 10, y: 20 }, { text: "y", lnglat: [139.7, 35.7] }] });
    } finally {
      n.restore();
    }
    o(A(r), [["a", !0, 2], ["b", !1, 1], ["mapless", !1, 1]], "after replacing (order and hidden state are kept; hide in the spec is not read on replace)"), o(r.listTextLayers()[0].mapID, void 0, "the replaced layer has no mapID (the new spec has none)");
    const i = Object.freeze({
      items: Object.freeze([Object.freeze({ text: "f", lnglat: Object.freeze([139.7, 35.7]), clickable: !0 })])
    });
    r.setTextLayer("frozen", i), o(A(r)[3], ["frozen", !1, 1], "frozen input"), o(i.items[0].text, "f", "the caller's value is untouched");
    const c = JSON.stringify(r.listTextLayers());
    for (const d of [void 0, null, 1, "x", []]) {
      const u = O();
      try {
        r.setTextLayer("bad-spec", d), o(u.messages.length, 1, "warnings for a non-object spec");
      } finally {
        u.restore();
      }
    }
    for (const d of ["", "has space", "a/b", "日本語", "x".repeat(65), void 0, null, 1]) {
      const u = O();
      try {
        r.setTextLayer(d, { items: I(1) }), o(u.messages.length, 1, `warnings for the id ${JSON.stringify(d)}`);
      } finally {
        u.restore();
      }
    }
    o(JSON.stringify(r.listTextLayers()), c, "the list after ignored calls"), r.setTextLayer("weird", {
      items: [{ text: "w", lnglat: [139.7, 35.7], id: 5, minZoom: "z", maxZoom: Number.NaN, clickable: "yes" }],
      color: "red",
      size: 1e3,
      lang: "not a lang!",
      minZoom: Number.NEGATIVE_INFINITY,
      mapID: 7,
      hide: "no"
    }), o(r.listTextLayers().find((d) => d.id === "weird"), { id: "weird", hide: !1, count: 1 }, "weird values");
  }), l("A-文字", "hideTextLayer・showTextLayer は state.hideTextLayer と updateState に載る。removeTextLayer は在れば true", async (r) => {
    if (!B()) return;
    const e = await r.mountReady();
    o(e.state.hideTextLayer, void 0, "state.hideTextLayer at startup (never hidden)"), e.setTextLayer("a", { items: I(2) }), e.setTextLayer("b", { items: I(2) }), o(e.state.hideTextLayer, void 0, "state.hideTextLayer after adding layers (still never hidden)");
    const n = async (i, c) => {
      const d = N(e, "updateState", s, (u) => u.detail?.hideTextLayer === c);
      i(), await d, o(e.state.hideTextLayer, c, "state.hideTextLayer");
    };
    await n(() => e.hideTextLayer("a"), "a"), o(A(e), [["a", !0, 2], ["b", !1, 2]], "after hide a"), await n(() => e.hideTextLayer("b"), "a,b"), await n(() => e.showTextLayer("a"), "b"), o(A(e), [["a", !1, 2], ["b", !0, 2]], "after show a"), e.hideTextLayer("b"), e.showTextLayer("a"), await x(120), o(e.state.hideTextLayer, "b", "state after redundant calls"), await n(() => o(e.removeTextLayer("b"), !0, "removeTextLayer(existing)"), ""), o(A(e), [["a", !1, 2]], "after removing b"), o(e.removeTextLayer("b"), !1, "removeTextLayer(missing)"), o(e.removeTextLayer("never-added"), !1, "removeTextLayer(never added)"), await n(() => e.hideTextLayer("later"), "later"), e.setTextLayer("later", { items: I(1) }), o(A(e), [["a", !1, 2], ["later", !0, 1]], "a layer added after its id was hidden starts hidden"), await n(() => e.removeTextLayer("later"), ""), e.setTextLayer("later", { items: I(1) }), o(A(e)[1], ["later", !1, 1], "a re-added layer is not hidden"), await n(() => e.setTextLayer("starts-hidden", { items: I(1), hide: !0 }), "starts-hidden"), o(A(e)[2], ["starts-hidden", !0, 1], "hide: true on first add"), await n(() => e.showTextLayer("starts-hidden"), ""), o(e.state.hideTextLayer, "", "state.hideTextLayer after everything hidden was shown again");
  }), l("A-文字", "文字の id は、レイヤーの中で一意の 1〜200 字の文字列。形の合わない id・重なる id の文字は捨てて 1 回警告する", async () => {
    const r = document.createElement(t);
    if (!r.supports("text-layer")) return;
    const e = [139.7, 35.7], n = O();
    try {
      r.setTextLayer("ids", {
        items: [
          { id: "a", text: "1", lnglat: e },
          { id: "a", text: "2", lnglat: e },
          // 先の "a" と重なる
          { id: 7, text: "3", lnglat: e },
          // 有限の数は文字列 "7"
          { text: "4", lnglat: e },
          // 並びの番号 "3"
          { id: "3", text: "5", lnglat: e },
          // 並びの番号の "3" と重なる
          { id: "", text: "6", lnglat: e },
          // 空
          { id: "x".repeat(201), text: "7", lnglat: e },
          // 長すぎる
          { id: !0, text: "8", lnglat: e },
          { id: Number.NaN, text: "9", lnglat: e },
          { id: "y".repeat(200), text: "10", lnglat: e }
        ]
      });
    } finally {
      n.restore();
    }
    o(n.messages.length, 1, "one warning for the dropped items"), o(A(r), [["ids", !1, 4]], "kept: a, 7, (index 3), a 200-character id"), r.setTextLayer("ids2", { items: [{ id: "k", text: "x", lnglat: e }, { id: "k", text: "y", lnglat: e }] }), o(A(r)[1], ["ids2", !1, 1], "duplicate id within a layer"), r.setTextLayer("ids3", { items: [{ id: "k", text: "x", lnglat: e }] }), o(A(r)[2], ["ids3", !1, 1], "the same id in another layer");
  }), l("A-文字", "setTextLayer ほか 5 つのメソッドは、どんな入力でも例外を投げない（投げる getter・取り消した Proxy でも警告して無視し、前の中身は残す）", async () => {
    const r = document.createElement(t);
    if (!r.supports("text-layer")) return;
    const e = [139.7, 35.7];
    r.setTextLayer("keep", { items: [{ id: "k", text: "k", lnglat: e }] });
    const n = JSON.stringify(r.listTextLayers()), i = () => {
      throw new Error("boom");
    }, c = [{ text: "ok", lnglat: e }];
    Object.defineProperty(c, 0, { get: i });
    const d = [0, 0];
    Object.defineProperty(d, 0, { get: i });
    const u = Proxy.revocable({}, {});
    u.revoke();
    const y = new Proxy([e], { get: (S, V, z) => V === "length" ? i() : Reflect.get(S, V, z) }), L = [
      { items: c },
      { items: [{ text: "x", lnglat: d }] },
      u.proxy,
      { items: [u.proxy] },
      { items: [{ text: "x", lnglat: y }] },
      { items: y }
    ];
    for (const S of L) {
      const V = O();
      try {
        r.setTextLayer("keep", S), o(V.messages.length >= 1, !0, "a warning for an unreadable input");
      } finally {
        V.restore();
      }
    }
    o(JSON.stringify(r.listTextLayers()), n, "the previous layer is kept");
    const C = O();
    try {
      for (const S of [u.proxy, /* @__PURE__ */ Symbol("s"), () => 1, { toString: i }, 10n, new Proxy({}, { get: i })])
        r.removeTextLayer(S), r.showTextLayer(S), r.hideTextLayer(S), r.setTextLayer(S, { items: [] });
      r.listTextLayers();
    } finally {
      C.restore();
    }
    o(JSON.stringify(r.listTextLayers()), n, "the list after the calls");
  }), l("A-文字", "隠せる id の集まりには上限（256）がある。超えた分は捨てて 1 回だけ警告し、先に隠したものを残す", async () => {
    const r = document.createElement(t);
    if (!r.supports("text-layer")) return;
    const e = P.hiddenIds, n = O();
    try {
      for (let c = 0; c < e + 30; c++) r.hideTextLayer(`h${c}`);
    } finally {
      n.restore();
    }
    o(n.messages.length, 1, "one warning for the ids over the limit"), r.setTextLayer("h0", { items: I(1) }), r.setTextLayer(`h${e + 1}`, { items: I(1) });
    const i = r.listTextLayers();
    o(i.find((c) => c.id === "h0")?.hide, !0, "an id hidden first is kept"), o(i.find((c) => c.id === `h${e + 1}`)?.hide, !1, "an id over the limit is not hidden");
  }), l("A-文字", "文字のレイヤーは listPoiLayers()・state.hideLayer・poi_number を変えない。hideAllMarkers() は state.hideTextLayer を変えない", async (r) => {
    if (!B()) return;
    const e = await r.mountReady();
    await M(() => e.getViewpoint(), s, "a viewpoint"), await G(e, s);
    const n = () => JSON.stringify(e.listPoiLayers().map((L) => [L.namespaceID, !!L.hide, L.pois.length])), i = n(), c = e.state.hideLayer;
    let d = 0;
    const u = () => d++;
    e.addEventListener("poi_number", u), r.onCleanup(() => e.removeEventListener("poi_number", u)), e.setTextLayer("t", { items: I(5) }), e.hideTextLayer("t"), e.showTextLayer("t"), e.hideTextLayer("t"), await M(() => e.state.hideTextLayer === "t", s, "state.hideTextLayer"), await x(200), o(n(), i, "listPoiLayers() after text layer operations"), o(e.state.hideLayer, c, "state.hideLayer after text layer operations"), o(d, 0, "poi_number events during text layer operations");
    const y = N(e, "updateState", s, (L) => L.detail?.hideMarker === 1);
    e.hideAllMarkers(), await y, o(e.state.hideTextLayer, "t", "state.hideTextLayer after hideAllMarkers()"), o(A(e), [["t", !0, 5]], "text layers after hideAllMarkers()"), e.showTextLayer("t"), await M(() => e.state.hideTextLayer === "", s, "state.hideTextLayer after show"), o(e.state.hideMarker, 1, "hideMarker is not changed by showTextLayer()"), e.showAllMarkers();
  }), l("A-優先", "restore.hideTextLayer で起動すると state.hideTextLayer が残り、後から足した id は隠れて始まる", async (r) => {
    if (!B()) return;
    const e = await r.mountReady({ properties: { restore: { hideTextLayer: "a" } } });
    o(e.initialRestore.hideTextLayer, "a", "initialRestore.hideTextLayer"), o(e.state.hideTextLayer, "a", "state.hideTextLayer at startup"), e.setTextLayer("a", { items: I(1) }), e.setTextLayer("b", { items: I(1) }), o(A(e), [["a", !0, 1], ["b", !1, 1]], "a restored hidden id starts hidden; the others are shown"), o(e.state.hideTextLayer, "a", "state.hideTextLayer after adding layers");
    const n = r.mount({ properties: { restore: { hideTextLayer: "x,y" } } });
    n.setTextLayer("x", { items: I(1) }), n.showTextLayer("y"), await n.ready, o(n.state.hideTextLayer, "x", "restored hidden ids minus the ones the caller touched first"), o(A(n), [["x", !0, 1]], "layer x is hidden by the restored value");
  }), l("A-優先", "restoreSession の localStorage から hideTextLayer も読む", async (r) => {
    if (!B()) return;
    const e = await r.mountReady({ attributes: { "restore-session": "" } }), n = ["epoch", "mapID", "sourceID", "x", "y", "zoom", "rotation", "transparency", "hideMarker", "hideLayer", "hideTextLayer", "backgroundID", "backID"], i = n.map((y) => [y, localStorage.getItem(y)]);
    r.onCleanup(() => {
      for (const [y, L] of i)
        L === null ? localStorage.removeItem(y) : localStorage.setItem(y, L);
    });
    for (const y of n) localStorage.removeItem(y);
    e.remove(), await x(50);
    let c = await r.mountReady({ attributes: { "restore-session": "" } });
    await M(() => c.getViewpoint(), s, "a viewpoint"), c.setTextLayer("saved", { items: I(1) });
    const d = N(c, "updateState", s, (y) => y.detail?.hideTextLayer === "saved");
    if (c.hideTextLayer("saved"), await d, o(localStorage.getItem("hideTextLayer"), "saved", "localStorage.hideTextLayer"), c.remove(), c = null, await x(50), !B()) return;
    const u = await r.mountReady({ attributes: { "restore-session": "" } });
    o(u.initialRestore.hideTextLayer, "saved", "initialRestore.hideTextLayer"), o(u.state.hideTextLayer, "saved", "state.hideTextLayer"), u.setTextLayer("saved", { items: I(1) }), o(A(u), [["saved", !0, 1]], "the saved id starts hidden");
  }), l("A-文字", "地図を切り替えても、要素を外して付け直しても、listTextLayers() と隠した状態が保たれる", async (r) => {
    if (!B()) return;
    const e = await r.mountReady({ attributes: { "map-id": a.initialMapId } });
    e.setTextLayer("a", { items: I(2), mapID: a.initialMapId }), e.setTextLayer("b", { items: I(1) });
    const n = N(e, "updateState", s, (d) => d.detail?.hideTextLayer === "a");
    e.hideTextLayer("a"), await n;
    const i = [["a", !0, 2], ["b", !1, 1]];
    await e.changeMap(a.otherMapId), await M(() => e.currentMapId === a.otherMapId, s, "map switched by changeMap()"), o(A(e), i, "after changeMap"), o(e.state.hideTextLayer, "a", "state.hideTextLayer after changeMap"), await e.changeMap(a.initialMapId), await M(() => e.currentMapId === a.initialMapId, s, "map switched back"), o(A(e), i, "after changing the map back");
    const c = e.parentElement;
    e.remove(), await x(50), o(A(e), i, "while the element is detached"), c.appendChild(e), await q(e.ready, s, "ready after re-append"), o(A(e), i, "after re-append"), await M(() => e.state.hideTextLayer === "a", s, "state.hideTextLayer after re-append"), e.showTextLayer("a"), await M(() => e.state.hideTextLayer === "", s, "state.hideTextLayer after show"), o(A(e), [["a", !1, 2], ["b", !1, 1]], "after show on the re-created map");
  }), l("A-文字", "3,000 件を渡して例外にならず count が 3,000。上限（1 レイヤー・全体・レイヤー数・文字数・行数）を超えた分は数えない", async () => {
    const r = document.createElement(t);
    if (!r.supports("text-layer")) return;
    r.setTextLayer("many", { items: I(3e3) }), o(r.listTextLayers()[0].count, 3e3, "3,000 items");
    const e = O();
    try {
      r.setTextLayer("many", { items: I(P.itemsPerLayer + 1) }), o(r.listTextLayers()[0].count, P.itemsPerLayer, "per-layer limit"), o(e.messages.length, 1, "warnings for one call over the per-layer limit"), r.setTextLayer("more", { items: I(P.itemsPerLayer) }), r.setTextLayer("over", { items: I(10) });
      const c = Object.fromEntries(r.listTextLayers().map((d) => [d.id, d.count]));
      o(c, { many: 5e3, more: 5e3, over: 0 }, "total limit"), r.setTextLayer("many", { items: I(100) }), r.setTextLayer("over", { items: I(10) }), o(r.listTextLayers().map((d) => d.count), [100, 5e3, 10], "replacing frees the budget"), r.setTextLayer("long", {
        items: [
          { text: "あ".repeat(P.textLength + 50), lnglat: [139.7, 35.7] },
          { text: Array.from({ length: P.textLines + 4 }, (d, u) => `l${u}`).join(`
`), lnglat: [139.7, 35.7] }
        ]
      }), o(r.listTextLayers().find((d) => d.id === "long")?.count, 2, "texts over the length limits are kept (cut)");
    } finally {
      e.restore();
    }
    const n = document.createElement(t), i = O();
    try {
      for (let c = 0; c < P.layers + 1; c++) n.setTextLayer(`layer-${c}`, { items: I(1) });
      o(i.messages.length, 1, "warnings for the layer over the limit");
    } finally {
      i.restore();
    }
    o(n.listTextLayers().length, P.layers, "layer count limit");
  }), l("A-機能", "未対応の Pro 固有の属性・プロパティはキーごとに 1 回警告して無視する", async (r) => {
    const e = Ue.filter((n) => n.feature && !document.createElement(t).supports(n.feature));
    for (const n of e) {
      const i = r.mount({ bare: !0, connect: !1 }), c = O();
      try {
        i.setAttribute(n.attr, "map-warp"), i.setAttribute(n.attr, "maplat"), i[n.prop] = "map-warp";
        const d = c.messages.filter((u) => u.includes(n.attr) || u.includes(n.prop));
        o(d.length, 1, `warnings for ${n.attr}`), m(!/pro\b/i.test(d[0]), `the warning names the other implementation: ${d[0]}`);
      } finally {
        c.restore();
      }
      o(i[n.prop], void 0, `${n.prop} on an implementation without "${n.feature}"`);
    }
  }), l("A-破棄", "同じタスク内の付け替えでは作り直さない", async (r) => {
    const e = await r.mountReady(), n = e.ready;
    let i = 0;
    e.addEventListener("lifecycle:setting-loaded", () => i++);
    const c = e.parentElement;
    c.removeChild(e), c.appendChild(e), await x(300), m(e.ready === n, "ready was replaced"), o(i, 0, "recreated"), o(typeof e.getTransparency(), "number", "the map is still usable");
  }), l("A-破棄", "DOM から外すと破棄し、置き直すと新しい ready で作り直す", async (r) => {
    const e = await r.mountReady(), n = e.ready, i = e.parentElement;
    e.remove(), await x(50);
    let c;
    try {
      e.getTransparency();
    } catch (d) {
      c = d;
    }
    m(xe(c), "methods still work after removal"), o(e.currentMapId, null, "currentMapId after removal"), i.appendChild(e), await x(0), m(e.ready !== n, "ready was not replaced"), await q(e.ready, s, "ready after re-append"), m(e.currentMapId !== null, "currentMapId after re-append");
  }), l("A-破棄", "付け直しても今の地図のまま（古い map-id から作り直さない）", async (r) => {
    const e = await r.mountReady({ attributes: { "map-id": a.initialMapId } });
    await e.changeMap(a.otherMapId), await M(() => e.currentMapId === a.otherMapId, s, "map switched by changeMap()");
    const n = e.parentElement;
    e.remove(), await x(50), n.appendChild(e), await q(e.ready, s, "ready after re-append"), o(e.currentMapId, a.otherMapId, "currentMapId after re-append"), o(e.getAttribute("map-id"), a.otherMapId, "map-id attribute after re-append");
  }), l("A-破棄", "破棄が決まった時点で ready が新しい Promise に替わり、付け直した直後も前の Promise を返さない", async (r) => {
    const e = await r.mountReady(), n = e.ready, i = e.parentElement;
    e.remove(), await x(0);
    const c = e.ready;
    m(c !== n, "ready was not replaced when the element was disposed");
    const d = /* @__PURE__ */ Symbol("pending"), u = await Promise.race([c.then(() => "resolved", () => "rejected"), x(20).then(() => d)]);
    o(u === d ? "pending" : u, "pending", "the new ready before re-append"), i.appendChild(e), m(e.ready === c, "ready was replaced again on re-append"), await q(e.ready, s, "ready after re-append"), m(e.appData !== null, "appData is null after the new ready resolved"), m(e.currentMapId !== null, "currentMapId is null after the new ready resolved");
  }), l("A-優先", "restoreSession の localStorage から restoreExtensionKeys も読む（期限内のみ）", async (r) => {
    let e = await r.mountReady();
    const n = await M(() => e.getViewpoint(), s, "a viewpoint");
    e.remove(), e = null, await x(50);
    const c = ["epoch", "mapID", "x", "y", "zoom", "rotation", "transparency", "hideMarker", "hideLayer", "backgroundID", "conformanceExt"].map((u) => [u, localStorage.getItem(u)]);
    r.onCleanup(() => {
      for (const [u, y] of c)
        y === null ? localStorage.removeItem(u) : localStorage.setItem(u, y);
    }), localStorage.setItem("epoch", `${Math.floor(Date.now() / 1e3)}`), localStorage.setItem("mapID", a.initialMapId), localStorage.setItem("x", `${n.x}`), localStorage.setItem("y", `${n.y}`), localStorage.setItem("zoom", `${n.zoom}`), localStorage.setItem("rotation", "0"), localStorage.setItem("transparency", "20"), localStorage.setItem("conformanceExt", "1");
    const d = await r.mountReady({
      attributes: { "restore-session": "" },
      properties: { restoreExtensionKeys: ["conformanceExt", "conformanceMissing"] }
    });
    o(d.initialRestore.conformanceExt, "1", "initialRestore.conformanceExt"), m(!("conformanceMissing" in d.initialRestore), "a missing extension key was added"), o(d.initialRestore.mapID, a.initialMapId, "initialRestore.mapID"), o(d.getTransparency(), 20, "transparency from localStorage");
  }), l("A-優先", "restoreSession で保存した hideMarker が、作り直した要素の initialRestore に入る", async (r) => {
    const e = ["epoch", "mapID", "sourceID", "x", "y", "zoom", "rotation", "transparency", "hideMarker", "hideLayer", "backgroundID", "backID"], n = e.map((u) => [u, localStorage.getItem(u)]);
    r.onCleanup(() => {
      for (const [u, y] of n)
        y === null ? localStorage.removeItem(u) : localStorage.setItem(u, y);
    });
    for (const u of e) localStorage.removeItem(u);
    let i = await r.mountReady({ attributes: { "restore-session": "" } });
    await M(() => i.getViewpoint(), s, "a viewpoint");
    const c = N(i, "updateState", s, (u) => u.detail?.hideMarker === 1);
    i.hideAllMarkers(), await c, o(localStorage.getItem("hideMarker"), "1", "localStorage.hideMarker after hideAllMarkers()"), i.remove(), i = null, await x(50);
    const d = await r.mountReady({ attributes: { "restore-session": "" } });
    o(d.initialRestore.hideMarker, 1, "initialRestore.hideMarker"), await M(() => d.state.hideMarker === 1, s, "state.hideMarker from the session");
  }), b;
}
class et {
  constructor(t, a, s) {
    this.tag = t, this.fx = a, this.timeout = s;
    const p = document.createElement("div");
    p.className = "maplat-conformance-container", p.style.cssText = "position:relative;width:480px;height:360px;", document.body.appendChild(p), this.#e = p, this.#n.push(() => p.remove());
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
    const a = document.createElement(this.tag), s = { ...t.bare ? {} : this.fx.attributes || {}, ...t.attributes || {} }, p = { ...t.bare ? {} : this.fx.properties || {}, ...t.properties || {} };
    for (const [f, g] of Object.entries(p)) a[f] = g;
    for (const [f, g] of Object.entries(s)) a.setAttribute(f, g);
    if (t.record) {
      const f = [];
      this.#t.set(a, f);
      for (const g of t.record) a.addEventListener(g, (v) => f.push(v));
    }
    return t.connect !== !1 && this.#e.appendChild(a), a;
  }
  async mountReady(t = {}) {
    const a = this.mount(t);
    return await q(a.ready, this.timeout, "ready"), a;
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
function ht(h, t) {
  const a = ke(h), s = [...new Set(a.map((p) => p.group))];
  t.describe(`layer A conformance (${h.implementation})`, () => {
    for (const p of s)
      t.describe(p, () => {
        for (const f of a.filter((g) => g.group === p))
          t.it(f.name, () => f.run(), (h.timeout ?? 3e4) * 3);
      });
  });
}
async function mt(h, t) {
  const a = [];
  for (const s of ke(h)) {
    const p = Date.now();
    let f;
    try {
      await s.run(), f = { group: s.group, name: s.name, ok: !0, ms: Date.now() - p };
    } catch (g) {
      f = {
        group: s.group,
        name: s.name,
        ok: !1,
        error: g instanceof Error ? `${g.name}: ${g.message}` : String(g),
        ms: Date.now() - p
      };
    }
    a.push(f), t?.(f);
  }
  return a;
}
class tt {
  // Map の挿入順が「足した順」。同じ id の置き換えは位置を変えない
  #n = /* @__PURE__ */ new Map();
  // 隠している id の集まり（レイヤーが在るかどうかと別に持つ）
  #t = /* @__PURE__ */ new Set();
  // 呼び手が直接触れた id（起動時の復元の値より、呼び手の指定を強くする）
  #e = /* @__PURE__ */ new Set();
  #a = !1;
  // 隠した集まりが一度でも空でなくなったか（起動時の復元を含む）。真なら、集まりが空になっても
  // 状態（state.hideTextLayer）には ""（全部戻した）を出す。偽のあいだは、状態にキーを出さない（undefined）
  #s = !1;
  #o;
  #d;
  #c;
  constructor(t = {}) {
    this.#o = t.label ?? "<maplat-app>", this.#d = t.warn ?? ((a) => console.warn(a)), this.#c = t.onChange ?? (() => {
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
    return He(this.#t);
  }
  /** 隠している id が 1 つでも在るか。 */
  get hasHidden() {
    return this.#t.size > 0;
  }
  /**
   * 隠した状態を、状態（state.hideTextLayer・保存）へ出す必要が在るか。一度も隠していなければ偽（キーは無いまま）。
   * 一度でも隠したなら、隠したものを全部戻した後も真（空の文字列を出す）。呼び手は、地図の準備のたびにこれが
   * 真なら hiddenValue() を出し直す（外している間に変わった分を取りこぼさない）。
   */
  get hasHiddenState() {
    return this.#s;
  }
  list() {
    return [...this.#n.values()].map((t) => ({
      id: t.id,
      hide: this.#t.has(t.id),
      ...t.mapID !== void 0 ? { mapID: t.mapID } : {},
      count: t.items.length
    }));
  }
  /**
   * setTextLayer。合わない id・形の合わない引数は警告して無視する（例外にしない。読み取りで例外が出る入力
   * ── 投げる getter・取り消した Proxy など ── も同じ。前の中身は残す）。
   */
  set(t, a) {
    if (this.#y("setTextLayer", t))
      try {
        this.#p(t, a);
      } catch (s) {
        this.#d(`${this.#o}: setTextLayer("${t}") ignored: the argument could not be read (${at(s)}).`);
      }
  }
  #p(t, a) {
    const s = this.#n.get(t);
    if (!s && this.#n.size >= P.layers) {
      this.#d(
        `${this.#o}: setTextLayer("${t}") ignored: at most ${P.layers} text layers can be added.`
      );
      return;
    }
    let p = 0;
    for (const v of this.#n.values()) v.id !== t && (p += v.items.length);
    const f = qe(t, a, P.items - p);
    if (!f) {
      this.#d(`${this.#o}: setTextLayer("${t}") ignored: the second argument must be an object.`);
      return;
    }
    this.#g(t, f.report), this.#n.set(t, f.layer);
    let g = !1;
    !s && f.hide && (this.#e.add(t), this.#t.has(t) || (g = this.#i("setTextLayer", t))), this.#c({ layers: !0, hidden: g });
  }
  /** removeTextLayer。在れば true。隠した状態の覚えも消す。 */
  remove(t) {
    if (!this.#y("removeTextLayer", t)) return !1;
    const a = this.#n.delete(t), s = this.#t.delete(t);
    return this.#e.add(t), (a || s) && this.#c({ layers: a, hidden: s }), a;
  }
  hide(t) {
    this.#y("hideTextLayer", t) && (this.#e.add(t), !this.#t.has(t) && this.#i("hideTextLayer", t) && this.#c({ layers: !1, hidden: !0 }));
  }
  show(t) {
    this.#y("showTextLayer", t) && (this.#e.add(t), this.#t.delete(t) && this.#c({ layers: !1, hidden: !0 }));
  }
  /**
   * 起動時の復元の値（restore.hideTextLayer・restoreSession の localStorage）を、隠している id の集まりの
   * 初めの値にする。最初の 1 回だけ（地図を作り直した後は、集まりが今の状態なので読み直さない）。
   * 呼び手が先に触れた id は、呼び手の指定を保つ。
   */
  seed(t) {
    if (this.#a) return;
    this.#a = !0;
    let a = !1, s = !1;
    try {
      const p = Ye(t);
      s = p.dropped;
      for (const f of p.ids)
        if (!(this.#e.has(f) || this.#t.has(f))) {
          if (this.#t.size >= P.hiddenIds) {
            s = !0;
            break;
          }
          this.#t.add(f), a = !0;
        }
    } catch {
    }
    s && this.#l("the saved hidden state"), a && (this.#s = !0, this.#c({ layers: !1, hidden: !0 }));
  }
  /** 隠した集まりに足す。上限に達していたら足さず、警告して false。 */
  #i(t, a) {
    return this.#t.size >= P.hiddenIds ? (this.#l(`${t}("${a}")`), !1) : (this.#t.add(a), this.#s = !0, !0);
  }
  /** 上限を超えた警告は、集まりが満杯になって最初に超えたときの 1 回だけ（その後に超えたものは黙って捨てる）。 */
  #u = !1;
  #l(t) {
    this.#u || (this.#u = !0, this.#d(
      `${this.#o}: ${t} ignored: at most ${P.hiddenIds} text layers can be hidden at once (the ones hidden first are kept).`
    ));
  }
  #y(t, a) {
    return Ge(a) ? !0 : (this.#d(
      `${this.#o}: ${t}() ignored: the layer id must match ${String(We)}.`
    ), !1);
  }
  #g(t, a) {
    const s = [];
    a.malformed > 0 && s.push(`${a.malformed} malformed item(s) dropped`), a.duplicated > 0 && s.push(`${a.duplicated} item(s) with a duplicate id dropped`), a.overLimit > 0 && s.push(
      `${a.overLimit} item(s) over the limit dropped (${P.itemsPerLayer} per layer, ${P.items} in all)`
    ), a.truncated > 0 && s.push(
      `${a.truncated} text(s) cut to ${P.textLength} characters / ${P.textLines} lines`
    ), s.length > 0 && this.#d(`${this.#o}: setTextLayer("${t}"): ${s.join("; ")}.`);
  }
}
function at(h) {
  try {
    return h instanceof Error ? h.message : String(h);
  } catch {
    return "error";
  }
}
const W = 20037508342789244e-9, H = (h, t) => [
  h * W / 180,
  Math.log(Math.tan((90 + t) * Math.PI / 360)) / (Math.PI / 180) * (W / 180)
], ce = (h, t) => [
  h / W * 180,
  180 / Math.PI * (2 * Math.atan(Math.exp(t / W * 180 * Math.PI / 180)) - Math.PI / 2)
], le = (h) => 2 * W / (256 * Math.pow(2, h)), nt = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#cfd8e3"/></svg>'
)}`, it = [24, 36], Ee = (h) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="36" viewBox="0 0 24 36"><path d="M12 35C12 35 1 20 1 12A11 11 0 0 1 23 12C23 20 12 35 12 35Z" fill="${h ? "#d32f2f" : "#2e7d32"}" stroke="#fff" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="#fff"/></svg>`
)}`, rt = Ee(!1), st = Ee(!0);
function Se(h) {
  const t = { ...h };
  return t.lnglat || (t.lnglat = [t.lng ?? t.longitude, t.lat ?? t.latitude]), delete t.lng, delete t.lat, delete t.longitude, delete t.latitude, t;
}
function De(h) {
  for (const t of h.pois)
    t.id || (t.id = `${h.id}_${h.__nextId++}`), t.namespaceID || (t.namespaceID = `${t.id}`);
}
function Me(h, t, a) {
  const s = Array.isArray(t) ? { pois: t } : t && typeof t == "object" ? { ...t } : {}, p = Array.isArray(s.pois) ? s.pois : [], f = {
    ...s,
    id: h,
    namespaceID: h,
    name: s.name ?? a,
    pois: p.filter((g) => g && typeof g == "object").map((g) => Se(g)),
    __nextId: 0
  };
  return De(f), f;
}
function ot(h) {
  return typeof h == "string" ? { mapID: h, label: h, isBasemap: !0, thumbnail: nt } : h && typeof h == "object" && typeof h.mapID == "string" ? { ...h } : null;
}
class ct extends EventTarget {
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
  #d;
  #c = !1;
  #p;
  #i = /* @__PURE__ */ new Map();
  #u;
  /** addLine／addVector で登録した線・面の登録簿（Map の挿入順が一覧の順。置き換えは末尾へ移る）。 */
  #l = /* @__PURE__ */ new Map();
  /** 自動の id の連番（clear では戻さない。Core の __vectorSeq と同じ）。 */
  #y = 0;
  #g = !1;
  /** 文字のレイヤーの登録簿の読み口（要素が渡す。クリックの当たりに使う）。無ければ文字は無い */
  textHost = null;
  /** iconAnimation の決まり方を getMarker・clickMarker の detail に載せるか（機能 icon-animation。要素が渡す） */
  iconAnimation = !1;
  /** 視点の連続変化の始まり・止まり（要素が moveStart / moveEnd に変える） */
  onMove = null;
  constructor(t) {
    super(), this.#n = t.element;
    const a = t.values, s = t.appOption;
    this.appid = a.appId ?? s.appid, this.restoreSession = !!(a.restoreSession ?? s.restoreSession);
    const p = a.restore ?? s.restore;
    p ? this.initialRestore = { ...p } : this.restoreSession && (this.initialRestore = this.#I(a.restoreExtensionKeys ?? s.restoreExtensionKeys)), a.mapId !== void 0 && (a.mapId !== this.initialRestore.mapID && delete this.initialRestore.position, this.initialRestore.mapID = a.mapId), a.transparency !== void 0 && (this.initialRestore.transparency = a.transparency), this.waitReady = this.#T(t);
  }
  // ---- 初期化 ----
  #I(t) {
    const a = {};
    try {
      const s = parseInt(localStorage.getItem("epoch") || "0", 10), p = Math.floor(Date.now() / 1e3);
      if (!s || p - s >= 3600) return a;
      if (a.mapID = localStorage.getItem("mapID") || localStorage.getItem("sourceID") || void 0, a.backgroundID = localStorage.getItem("backgroundID") || localStorage.getItem("backID") || void 0, a.position = {
        x: parseFloat(localStorage.getItem("x") || "0"),
        y: parseFloat(localStorage.getItem("y") || "0"),
        zoom: parseFloat(localStorage.getItem("zoom") || "0"),
        rotation: parseFloat(localStorage.getItem("rotation") || "0")
      }, a.transparency = parseFloat(localStorage.getItem("transparency") || "0"), a.hideMarker = parseInt(localStorage.getItem("hideMarker") || "0", 10), a.hideLayer = localStorage.getItem("hideLayer") || void 0, a.hideTextLayer = localStorage.getItem("hideTextLayer") || void 0, Array.isArray(t))
        for (const f of t) {
          if (typeof f != "string" || f in a) continue;
          const g = localStorage.getItem(f);
          g !== null && (a[f] = g);
        }
    } catch {
    }
    return a;
  }
  async #h(t, a) {
    const s = `on${t.split("-").map((f) => f[0].toUpperCase() + f.slice(1)).join("")}`, p = { phaseId: t, appData: this.appData, mapDivDocument: this.#n, core: this.#n };
    try {
      typeof a?.[s] == "function" && await a[s](p);
    } catch (f) {
      this.#r("lifecycle:error", { phaseId: t, error: f });
    }
    this.#r(`lifecycle:${t}`, p);
  }
  async #T(t) {
    const a = t.values.uiHooks ?? t.appOption.uiHooks;
    let s = t.setting;
    if (s === void 0 && this.appid) {
      const v = await fetch(`apps/${this.appid}.json`);
      if (!v.ok) throw new Error(`mock <maplat-app>: failed to load apps/${this.appid}.json (${v.status})`);
      s = await v.json();
    }
    this.appData = { ...await s }, await this.#h("setting-loaded", a), await this.#h("appdata-ready", a), await this.#h("ui-configure", a), await this.#h("core-dom-ready", a), await this.#h("ui-dom-ready", a);
    const f = (Array.isArray(this.appData.sources) ? this.appData.sources : []).map(ot);
    this.sources = f.filter((v) => !!v && v.usable !== !1), this.#r(
      "sourceLoaded",
      f.map((v) => ({ mapID: v?.mapID ?? null, usable: !!v && v.usable !== !1 }))
    );
    const g = Array.isArray(this.appData.pois) ? this.appData.pois : [];
    if (this.#i.set("main", Me("main", { pois: g, hide: !1 }, this.appData.appName ?? "main")), this.sources.length > 0) {
      const v = this.initialRestore, E = (v.mapID && this.#f(v.mapID) ? v.mapID : void 0) ?? (this.appData.startFrom && this.#f(this.appData.startFrom) ? this.appData.startFrom : void 0) ?? this.sources[this.sources.length - 1].mapID;
      await this.changeMap(E, v);
    }
    await this.#h("core-ready", a), await this.#h("ui-ready", a);
  }
  // ---- 道具 ----
  #r(t, a) {
    this.#g || this.dispatchEvent(new CustomEvent(t, { detail: a }));
  }
  #f(t) {
    return t ? this.sources.find((a) => a.mapID === t) : void 0;
  }
  #A() {
    const [t, a] = ce(this.#e[0], this.#e[1]);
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
    this.onMove?.("start"), this.#r("changeViewpoint", this.#A()), setTimeout(() => this.onMove?.("end"), 30);
  }
  /** 要素の矩形（大きさが無ければ null） */
  #w() {
    const t = this.#n.getBoundingClientRect();
    return t.width > 0 && t.height > 0 ? t : null;
  }
  pixelToLngLat(t, a) {
    const s = this.#w();
    if (!s) return null;
    const p = le(this.#a), f = this.#e[0] + (t - s.width / 2) * p, g = this.#e[1] - (a - s.height / 2) * p, [v, E] = ce(f, g);
    return { longitude: v, latitude: E };
  }
  // ---- 旧クラスと同じ 46 のメソッド ----
  handleGPS(t, a) {
    this.#c = !!t, t ? this.#r("gps_request", void 0) : a || this.#r("gps_result", { error: "gps_off" });
  }
  getGPSEnabled() {
    return this.#c;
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
    const s = this.#w();
    if (!(!s || !this.#t))
      return this.pixelToLngLat(t - s.left, a - s.top) ?? void 0;
  }
  async lngLatToClientPoint(t, a) {
    const s = this.#w();
    if (!s || !this.#t) return;
    const [p, f] = H(t, a), g = le(this.#a);
    return {
      x: s.left + s.width / 2 + (p - this.#e[0]) / g,
      y: s.top + s.height / 2 - (f - this.#e[1]) / g
    };
  }
  selectMarker(t) {
    this.#u = t;
  }
  unselectMarker() {
    this.#u = void 0;
  }
  /** iconAnimation の決まり方（POI 自身 → POI のレイヤー。契約の resolveIconAnimation。模擬には iconTemplate が無い）を載せた複製。 */
  #x(t, a) {
    if (!this.iconAnimation) return t;
    const s = { ...t }, p = Ze(s.iconAnimation, void 0, a.iconAnimation);
    return p === void 0 ? delete s.iconAnimation : s.iconAnimation = p, s;
  }
  #M(t) {
    for (const a of this.#i.values()) {
      const s = a.pois.find((p) => p.namespaceID === t || p.id === t);
      if (s) return { poi: s, layer: a };
    }
  }
  getMarker(t) {
    const a = this.#M(t);
    return a ? this.#x(a.poi, a.layer) : void 0;
  }
  updateMarker(t, a, s) {
    const p = this.#M(t)?.poi;
    if (p) {
      if (s)
        for (const f of Object.keys(p)) f !== "id" && f !== "namespaceID" && delete p[f];
      return Object.assign(p, a), t;
    }
  }
  addMarker(t, a = "main") {
    const s = this.#i.get(a);
    if (!s) return;
    const p = Se(t);
    return s.pois.push(p), De(s), this.#v(), p.namespaceID;
  }
  removeMarker(t) {
    for (const a of this.#i.values()) {
      const s = a.pois.findIndex((p) => p.namespaceID === t || p.id === t);
      if (s >= 0) {
        a.pois.splice(s, 1), this.#v();
        return;
      }
    }
  }
  clearMarker(t) {
    for (const a of this.#i.values()) (!t || a.id === t) && (a.pois = []);
    this.#v();
  }
  showAllMarkers() {
    this.requestUpdateState({ hideMarker: 0 });
  }
  hideAllMarkers() {
    this.requestUpdateState({ hideMarker: 1 });
  }
  listPoiLayers(t = !1, a = !1) {
    return [...this.#i.values()].filter(
      (s) => a ? s.pois.length > 0 && (!t || !!s.hide) : !t || !!s.hide
    );
  }
  showPoiLayer(t) {
    const a = this.#i.get(t);
    a && (a.hide = !1), this.#L();
  }
  hidePoiLayer(t) {
    const a = this.#i.get(t);
    a && (a.hide = !0), this.#L();
  }
  getPoiLayer(t) {
    return this.#i.get(t);
  }
  addPoiLayer(t, a) {
    this.#i.has(t) || t === "main" || this.#i.set(t, Me(t, a, t));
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
    }), delete a.id, this.#b(t.id, a);
  }
  // 線・面を足して id を返す（data.type が "Line" または未指定なら線、それ以外は面）
  addVector(t) {
    const a = { ...t };
    return delete a.id, this.#b(t.id, a);
  }
  // id の 1 件だけを消す。消したら true、無ければ false
  removeVector(t) {
    return this.#l.delete(t);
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
      this.#l.clear();
      return;
    }
    for (const s of Array.from(this.#l.values()))
      s.kind === a && this.#l.delete(s.id);
  }
  // addLine／addVector で登録した線・面の data（写し）の配列。読み取り専用（Core の getter と同じ）
  get vectors() {
    return Array.from(this.#l.values()).map((t) => t.data);
  }
  /** 登録簿に 1 件足す（既にある id なら置き換え、末尾＝描画では最前面へ移る）。 */
  #b(t, a) {
    let s;
    if (t != null)
      s = String(t);
    else
      do
        s = `vector_${++this.#y}`;
      while (this.#l.has(s));
    return this.#l.delete(s), this.#l.set(s, {
      id: s,
      data: a,
      kind: a.type === void 0 || a.type === "Line" ? "Line" : "Polygon"
    }), s;
  }
  setGPSMarker(t) {
  }
  changeMap(t, a = {}) {
    const s = this.#f(t);
    if (!s) return Promise.resolve();
    const p = !this.#t;
    this.#t = s;
    const f = s.homePosition ?? this.appData?.homePosition ?? [139.7, 35.7];
    if (p && (this.#e = H(f[0], f[1]), this.#a = s.defaultZoom ?? this.appData?.defaultZoom ?? 14), a.position && typeof a.position.x == "number" && typeof a.position.y == "number" && (this.#e = [a.position.x, a.position.y], typeof a.position.zoom == "number" && a.position.zoom > 0 && (this.#a = a.position.zoom)), this.requestUpdateState({ mapID: s.mapID }), this.#r("mapChanged", this.getMapMeta(s.mapID)), this.setTransparency(a.transparency ?? this.getTransparency()), a.hideLayer) {
      for (const g of a.hideLayer.split(",")) {
        const v = this.#i.get(g);
        v && (v.hide = !0);
      }
      this.#L();
    }
    return a.hideMarker && this.hideAllMarkers(), this.#v(), this.#m(), Promise.resolve();
  }
  requestUpdateState(t) {
    if (this.stateBuffer = Object.assign(this.stateBuffer, t), this.restoreSession)
      try {
        localStorage.setItem("epoch", `${Math.floor(Date.now() / 1e3)}`);
        for (const [a, s] of Object.entries(t))
          if (a === "position" && s && typeof s == "object")
            for (const [p, f] of Object.entries(s)) localStorage.setItem(p, String(f));
          else
            localStorage.setItem(a, String(s));
      } catch {
      }
    this.#p && clearTimeout(this.#p), this.#p = setTimeout(() => {
      this.#p = void 0, this.#r("updateState", { ...this.stateBuffer });
    }, 50);
  }
  setTransparency(t) {
    this.#d = t, this.requestUpdateState({ transparency: t });
  }
  getTransparency() {
    return this.#d ?? 0;
  }
  setViewpoint(t) {
    typeof t.longitude == "number" && typeof t.latitude == "number" && (this.#e = H(t.longitude, t.latitude));
    const a = t.mercZoom ?? t.zoom;
    typeof a == "number" && (this.#a = a), typeof t.rotation == "number" && (this.#s = t.rotation), typeof t.direction == "number" && (this.#o = t.direction), this.#m();
  }
  goHome() {
    const t = this.#t?.homePosition ?? this.appData?.homePosition;
    t && (this.#e = H(t[0], t[1])), this.#a = this.#t?.defaultZoom ?? this.appData?.defaultZoom ?? this.#a, this.#m();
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
    const a = t ? this.#f(t) : this.#t;
    if (a)
      return { ...a.meta || {}, mapID: a.mapID, label: a.label ?? a.mapID };
  }
  getMapCacheEnable(t) {
    return !!(t ? this.#f(t) : this.#t)?.cacheEnable;
  }
  async getMapTileCacheStatsAsync(t) {
    if (!this.getMapCacheEnable(t)) return {};
    const s = (t ? this.#f(t) : this.#t)?.tileCacheTotal;
    return typeof s == "number" ? { size: 0, count: 0, total: s } : { size: 0, count: 0 };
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
    const s = this.#w();
    if (!s || !this.#t || this.#g) return;
    const p = le(this.#a), f = !!this.stateBuffer.hideMarker, g = [];
    if (!f) {
      for (const T of this.#i.values())
        if (!T.hide)
          for (const D of T.pois) {
            const k = D.lnglat;
            if (!Array.isArray(k) || !Number.isFinite(k[0]) || !Number.isFinite(k[1])) continue;
            const [R, J] = H(k[0], k[1]), j = s.left + s.width / 2 + (R - this.#e[0]) / p, I = s.top + s.height / 2 - (J - this.#e[1]) / p, B = t - j, A = a - I;
            Math.abs(B) <= it[0] / 2 && A <= 0 && A >= -36 && g.push(this.#x(D, T));
          }
    }
    if (g.length > 0) {
      this.#r("clickMarker", g[0]), this.#r("clickMarkers", g);
      return;
    }
    const v = this.#k(t, a, s, p);
    if (v) {
      this.#r("clickText", v);
      return;
    }
    const E = this.#e[0] + (t - s.left - s.width / 2) * p, b = this.#e[1] - (a - s.top - s.height / 2) * p;
    this.#r("clickMapXy", [E, b]), this.#r("clickMapMerc", [E, b]);
    const [l, w] = ce(E, b);
    this.#r("clickMap", { longitude: l, latitude: w });
  }
  /**
   * 押した点にある、押せる文字（clickable）の { layer, id }。模擬は文字を描かないので、箱は大きさの見積もり
   * （下端の中央が地点の TEXT_LAYER_STYLE.anchorGap 上・字の幅は 1 字 = 大きさ・上下左右の余白は TEXT_LAYER_STYLE）で当てる。隠している
   * レイヤー・ほかの地図に結んだレイヤー・拡大の範囲の外・x・y の文字（模擬は紙の座標を知らない）は当たらない。
   * 間引きは模擬では行わない（並びが先の文字が先に当たる）。
   */
  #k(t, a, s, p) {
    const f = this.textHost;
    if (!f || !this.#t) return null;
    const g = f.hidden();
    for (const v of f.layers())
      if (!g.has(v.id) && !(v.mapID !== void 0 && v.mapID !== this.#t.mapID) && ge(v, this.#a))
        for (const E of v.items) {
          if (!E.clickable || !E.lnglat || E.x !== void 0 || !ge(E, this.#a)) continue;
          const [b, l] = H(E.lnglat[0], E.lnglat[1]), w = t - (s.left + s.width / 2 + (b - this.#e[0]) / p), T = a - (s.top + s.height / 2 - (l - this.#e[1]) / p), D = E.text.split(`
`), k = de, R = Math.max(...D.map((j) => Array.from(j).length)) * v.size + k.paddingX * 2, J = D.length * Math.round(v.size * 1.3) + k.paddingY * 2;
          if (Math.abs(w) <= R / 2 && T <= -k.anchorGap && T >= -k.anchorGap - J) return { layer: v.id, id: E.id };
        }
    return null;
  }
  zoomBy(t) {
    this.#a += t, this.#m();
  }
  viewExtent() {
    const t = this.#w();
    if (!t || !this.#t) return null;
    const s = [
      [0, 0],
      [t.width, 0],
      [t.width, t.height],
      [0, t.height]
    ].map(([p, f]) => this.pixelToLngLat(p, f));
    return s.every(Boolean) ? s : null;
  }
  remove() {
    this.#g = !0, this.#p && clearTimeout(this.#p);
  }
  // ---- 試験から読む・起こすもの（getMockLayerAController 経由）----
  /** 選択中のマーカー（selectMarker の引数）。 */
  get selectedMarker() {
    return this.#u;
  }
  /** 中身からイベントを出す（例: outOfMap・clickMarkers・gps_result・gps_error）。 */
  fire(t, a) {
    this.#r(t, a);
  }
  /** GPS の状態を中身の都合で変える（handleGPS(false, true) 相当の内部の切替）。 */
  setGpsEnabledInternally(t) {
    this.#c = t, this.#r("gps_result", t ? { lnglat: [0, 0], acc: 10 } : { error: "gps_out_hide" });
  }
  #v() {
    let t = 0;
    for (const a of this.#i.values()) a.hide || (t += a.pois.length);
    this.#r("poi_number", t);
  }
  #L() {
    const t = [...this.#i.values()].filter((a) => a.hide).map((a) => a.id);
    this.requestUpdateState({ hideLayer: t.join(",") });
  }
}
const Pe = /* @__PURE__ */ new WeakMap(), be = /* @__PURE__ */ new WeakMap();
function F(h) {
  let t = be.get(h);
  if (!t) {
    const a = new tt({
      label: `<${h.localName}>`,
      onChange: (s) => {
        s.hidden && he(h)?.requestUpdateState({ hideTextLayer: a.hiddenValue() });
      }
    });
    t = a, be.set(h, t);
  }
  return t;
}
const pe = /* @__PURE__ */ new WeakMap();
function ut(h) {
  return Object.fromEntries([...pe.get(h) ?? []].map(([t, a]) => [t, [...a]]));
}
function he(h) {
  return Pe.get(h)?.() ?? null;
}
function lt(h = {}) {
  const t = h.implementation ?? "core", a = h.version ?? "0.0.0-mock", s = Object.freeze({
    ...Te(t),
    ...Object.fromEntries(
      Object.entries(h.features ?? {}).filter(([, b]) => typeof b == "boolean")
    )
  }), p = s["display-mode"] === !0, f = s["text-layer"] === !0, g = s["icon-animation"] === !0;
  class v extends Xe {
    implementation = t;
    version = a;
    #n = [];
    #t = null;
    #e;
    #a = !1;
    #s = null;
    constructor() {
      if (super(), this.addEventListener("pointerdown", (l) => {
        l.pointerType === "mouse" && l.button !== 0 || (this.#s = { pointerId: l.pointerId, x: l.clientX, y: l.clientY, t: l.timeStamp });
      }), this.addEventListener("pointerup", (l) => {
        const w = this.#s;
        if (this.#s = null, !w || w.pointerId !== l.pointerId || Math.hypot(l.clientX - w.x, l.clientY - w.y) >= 9 || l.timeStamp - w.t > 250) return;
        const T = this.currentImplementation();
        T && this.isImplementationReady() && T.tapAt(l.clientX, l.clientY);
      }), typeof this.attachShadow == "function") {
        const l = this.attachShadow({ mode: "closed" }), w = document.createElement("div");
        w.style.cssText = "font:12px system-ui;color:#555;padding:4px;", w.textContent = "maplat-app (mock)", l.appendChild(w), this.#t = w;
      }
      Pe.set(this, () => this.currentImplementation());
    }
    features() {
      return s;
    }
    forwardedEvents() {
      const l = Ke.filter((w) => s[w.feature] === !0).map((w) => w.event);
      return l.length > 0 ? [...we, ...l] : we;
    }
    createImplementation(l) {
      const w = new ct(l);
      if (w.envelopes = this.#n, w.iconAnimation = g, f) {
        const T = F(this);
        w.textHost = { layers: () => T.layers, hidden: () => T.hiddenIds() };
      }
      return p && typeof l.values.displayMode == "string" && (w.displayMode = l.values.displayMode), w.onMove = (T) => {
        if (T === "start") {
          this.#e && clearTimeout(this.#e), this.#a || (this.#a = !0, this.dispatchLayerAEvent("moveStart", {}));
          return;
        }
        this.#e && clearTimeout(this.#e), this.#e = setTimeout(() => {
          this.#e = void 0, this.#a && (this.#a = !1, this.dispatchLayerAEvent("moveEnd", this.viewpoint));
        }, 150);
      }, w;
    }
    onImplementationReady(l) {
      if (!f) return;
      const w = F(this);
      w.seed(l.initialRestore.hideTextLayer), w.hasHiddenState && l.requestUpdateState({ hideTextLayer: w.hiddenValue() });
    }
    onImplementationEvent(l, w) {
      l === "mapChanged" && this.#t && (this.#t.textContent = `maplat-app (mock): ${w?.mapID ?? "-"}`);
    }
    onImplementationDetached(l) {
      this.#e && clearTimeout(this.#e), this.#a = !1;
    }
    applyRuntimeChanges(l, w, T) {
      if (p && w.has("displayMode")) {
        const D = T("displayMode", void 0, "maplat");
        D !== l.displayMode && (l.displayMode = D, l.fire("modechange", { mode: D }));
      }
    }
    listMaps() {
      const l = this.currentImplementation();
      return l ? l.sources.map((w) => ({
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
    setEnvelopes(l) {
      this.#n = Array.isArray(l) ? l.map((T) => ({ ...T })) : [];
      const w = this.currentImplementation();
      w && (w.envelopes = this.#n);
    }
    getMapEnvelope(l) {
      const T = this.currentImplementation()?.sources.find((D) => D.mapID === l);
      return !T || !Array.isArray(T.envelope) || T.envelope.length < 3 ? null : T.envelope.map(([D, k]) => ({ longitude: D, latitude: k }));
    }
    getViewExtent() {
      const l = this.currentImplementation();
      return l && this.isImplementationReady() ? l.viewExtent() : null;
    }
    zoomBy(l) {
      this.requireImplementation("zoomBy").zoomBy(l);
    }
    getDefaultPinIcon(l = !1) {
      return l ? st : rt;
    }
  }
  const E = {
    setDisplayMode(b) {
      const l = he(this);
      if (!l)
        throw new DOMException("<maplat-app>.setDisplayMode(): the map is not created yet.", "InvalidStateError");
      return l.displayMode !== b && (l.displayMode = b, l.fire("modechange", { mode: b })), Promise.resolve();
    },
    getDisplayMode() {
      const b = he(this);
      return b ? b.displayMode : null;
    },
    setExtraAttributions(b, l) {
      const w = pe.get(this) ?? /* @__PURE__ */ new Map();
      pe.set(this, w);
      const T = Array.isArray(l) ? l.filter((D) => typeof D == "string") : [];
      T.length > 0 ? w.set(String(b), T) : w.delete(String(b));
    },
    // 文字のレイヤー: 模擬は描かない。登録簿（作り直しても残る）と状態・クリックの当たりだけを真似る
    setTextLayer(b, l) {
      F(this).set(b, l);
    },
    removeTextLayer(b) {
      return F(this).remove(b);
    },
    showTextLayer(b) {
      F(this).show(b);
    },
    hideTextLayer(b) {
      F(this).hide(b);
    },
    listTextLayers() {
      return F(this).list();
    }
  };
  for (const { method: b, feature: l } of Ae)
    s[l] === !0 && Object.defineProperty(v.prototype, b, {
      configurable: !0,
      writable: !0,
      value: E[b]
    });
  return v;
}
function yt(h = Ie, t = {}) {
  const a = typeof customElements < "u" ? customElements.get(h) : void 0;
  if (a)
    return ve(a, h, "the mock layer A"), a;
  const s = lt(t);
  return ve(s, h, "the mock layer A"), s;
}
export {
  X as ConformanceError,
  ct as MockLayerAApp,
  ke as createLayerAConformanceCases,
  lt as createMockMaplatAppClass,
  yt as defineMockMaplatApp,
  ut as getMockExtraAttributions,
  he as getMockLayerAController,
  ht as runLayerAConformance,
  mt as runLayerAConformanceInPage
};
//# sourceMappingURL=maplat_core_conformance.js.map
