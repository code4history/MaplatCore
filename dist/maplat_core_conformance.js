import { MAPLAT_APP_TAG as ge, featuresOf as we, ELEMENT_ATTRIBUTES as Z, ELEMENT_PROPERTIES as Ae, MAPLAT_APP_METHODS as ke, ELEMENT_OWN_METHODS as Ee, isMapListItem as Se, isMapMeta as ce, isPoiLayer as De, isMaplatPoi as K, isViewpoint as X, isLngLat as q, LIFECYCLE_PHASES as Pe, isLifecycleDetail as Re, isSourceLoadedDetail as $e, TEXT_LAYER_STYLE as re, TEXT_LAYER_DEFAULTS as Ce, isTextClickDetail as Ve, LAYER_A_FEATURE_NAMES as Oe, LAYER_A_FEATURE_METHODS as xe, TEXT_LAYER_LIMITS as S, LAYER_A_PRO_ATTRIBUTES as Ne, formatHiddenTextLayers as _e, normalizeTextLayerSpec as ze, readHiddenTextLayers as je, isTextLayerId as Be, TEXT_LAYER_ID_PATTERN as Fe, textLayerZoomInRange as le, LAYER_A_FEATURE_EVENTS as Je, MAPLAT_APP_EVENTS as de } from "./maplat_core_common.js";
import { defineMaplatAppElementOnce as pe, MaplatAppElementBase as Ue } from "./maplat_core_common.js";
class Y extends Error {
  constructor(t) {
    super(t), this.name = "ConformanceError";
  }
}
function u(p, t) {
  if (!p) throw new Y(t);
}
function o(p, t, a) {
  const s = JSON.stringify(p), d = JSON.stringify(t);
  if (s !== d) throw new Y(`${a}: expected ${d}, got ${s}`);
}
const v = (p) => new Promise((t) => setTimeout(t, p)), Q = () => new Promise((p) => typeof requestAnimationFrame == "function" ? requestAnimationFrame(() => p()) : setTimeout(p, 16));
function he(p, t) {
  const a = [], s = new MutationObserver((d) => {
    for (const y of d) y.attributeName === t && a.push(y.target.getAttribute(t));
  });
  return s.observe(p, { attributes: !0, attributeFilter: [t] }), {
    values: a,
    stop() {
      for (const d of s.takeRecords()) d.attributeName === t && a.push(p.getAttribute(t));
      s.disconnect();
    }
  };
}
function me(p, t) {
  const a = document.elementFromPoint(p, t) ?? document.body, s = {
    bubbles: !0,
    cancelable: !0,
    composed: !0,
    clientX: p,
    clientY: t,
    pointerId: 1,
    pointerType: "mouse",
    isPrimary: !0,
    button: 0
  };
  a.dispatchEvent(new PointerEvent("pointerdown", { ...s, buttons: 1 })), a.dispatchEvent(new PointerEvent("pointerup", { ...s, buttons: 0 }));
}
const ee = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
async function M(p, t, a) {
  const s = Date.now();
  for (; ; ) {
    const d = p();
    if (d) return d;
    if (Date.now() - s > t) throw new Y(`timeout: ${a}`);
    await v(20);
  }
}
function J(p, t, a) {
  return new Promise((s, d) => {
    const y = setTimeout(() => d(new Y(`timeout: ${a}`)), t);
    p.then(
      (w) => {
        clearTimeout(y), s(w);
      },
      (w) => {
        clearTimeout(y), d(w);
      }
    );
  });
}
function $(p, t, a, s) {
  return J(
    new Promise((d) => {
      const y = (w) => {
        s && !s(w) || (p.removeEventListener(t, y), d(w));
      };
      p.addEventListener(t, y);
    }),
    a,
    `event "${t}"`
  );
}
function R() {
  const p = console.warn, t = [];
  return console.warn = (...a) => {
    t.push(a.map((s) => String(s)).join(" "));
  }, {
    messages: t,
    restore() {
      console.warn = p;
    }
  };
}
function te(p, t) {
  return new Promise((a) => {
    const s = new Image(), d = setTimeout(() => a(!1), t);
    s.onload = () => {
      clearTimeout(d), a(s.naturalWidth > 0);
    }, s.onerror = () => {
      clearTimeout(d), a(!1);
    }, s.src = p;
  });
}
const He = ["osm", "gsi", "gsi_ortho"], ue = (p) => !!p && typeof p == "object" && p.name === "InvalidStateError";
function Le(p) {
  const t = p.tagName ?? ge, a = p.fixture, s = p.timeout ?? 3e4, d = p.capabilities?.layout === !0, y = p.expectedFeatures ?? we(p.implementation);
  let w = null;
  const L = () => (w || (w = Promise.resolve(p.register()).then(() => {
  })), w.then(() => customElements.whenDefined(t)).then(() => {
  })), x = (r) => async () => {
    await L();
    const e = new qe(t, a, s);
    try {
      await r(e);
    } finally {
      e.cleanup();
    }
  }, f = [], l = (r, e, n) => f.push({ group: r, name: e, run: x(n) });
  l("A-形", "タグが登録され、要素は HTMLElement で implementation・version を持つ", async () => {
    u(customElements.get(t), `<${t}> is not defined`);
    const r = document.createElement(t);
    u(r instanceof HTMLElement, "element is not an HTMLElement"), o(r.implementation, p.implementation, "implementation"), u(typeof r.version == "string" && /^\d+\.\d+\.\d+/.test(r.version), `version is not semver: ${r.version}`);
  }), l("A-形", "登録をもう一度呼んでも上書きせず、例外にしない", async () => {
    const r = customElements.get(t);
    await p.register(), u(customElements.get(t) === r, "the definition was replaced");
  }), l("A-形", "light DOM（shadowRoot が null）で、操作ボタン（押せる要素）を持たない", async (r) => {
    const e = await r.mountReady();
    u(e.shadowRoot === null, "shadowRoot is not null (layer A must use light DOM)");
    const n = e.querySelectorAll('button, input, select, textarea, [role="button"], .ol-control');
    o(n.length, 0, "clickable controls inside the element");
  }), d && l("A-形", "既定の箱は display:block・高さ 400px で、ページの CSS が常に勝つ", async (r) => {
    const e = r.mount({ bare: !0 });
    await v(0);
    const n = getComputedStyle(e);
    o(n.display, "block", "default display"), o(Math.round(e.getBoundingClientRect().height), 400, "default height");
    const i = document.createElement("style");
    i.textContent = ".maplat-conformance-css { height: 123px; }", document.head.appendChild(i), r.onCleanup(() => i.remove()), e.classList.add("maplat-conformance-css"), o(Math.round(e.getBoundingClientRect().height), 123, "height from the page CSS");
  });
  const I = Z.filter((r) => r.kind === "boolean"), E = Z.filter((r) => r.kind === "number"), O = Z.filter((r) => r.kind === "string");
  l("A-同期", '真偽の属性: ""・"true"・属性名＝true、"false"＝false、不正値は警告して未指定', async (r) => {
    const e = r.mount({ bare: !0, connect: !1 }), n = R();
    try {
      for (const i of I) {
        const c = () => e[i.prop];
        o(c(), void 0, `${i.attr}: no attribute`);
        for (const [m, g] of [["", !0], ["true", !0], [i.attr, !0], ["false", !1]])
          e.setAttribute(i.attr, m), o(c(), g, `${i.attr}="${m}"`);
        const h = n.messages.length;
        e.setAttribute(i.attr, "bogus"), o(c(), void 0, `${i.attr}="bogus"`), u(n.messages.length > h, `${i.attr}="bogus" did not warn`), e.removeAttribute(i.attr), o(c(), void 0, `${i.attr} removed`);
      }
    } finally {
      n.restore();
    }
  }), l("A-同期", '数の属性: "" は未指定、数でない値は警告して未指定', async (r) => {
    const e = r.mount({ bare: !0, connect: !1 }), n = R();
    try {
      for (const i of E) {
        e.setAttribute(i.attr, "12"), o(e[i.prop], 12, `${i.attr}="12"`), e.setAttribute(i.attr, "0"), o(e[i.prop], 0, `${i.attr}="0"`), e.setAttribute(i.attr, ""), o(e[i.prop], void 0, `${i.attr}=""`);
        const c = n.messages.length;
        e.setAttribute(i.attr, "abc"), o(e[i.prop], void 0, `${i.attr}="abc"`), u(n.messages.length > c, `${i.attr}="abc" did not warn`), e.removeAttribute(i.attr);
      }
    } finally {
      n.restore();
    }
  }), l("A-同期", '文字列の属性: "" は未指定・そのままの値', async (r) => {
    const e = r.mount({ bare: !0, connect: !1 });
    for (const n of O)
      e.setAttribute(n.attr, ""), o(e[n.prop], void 0, `${n.attr}=""`), e.setAttribute(n.attr, "conformance-value"), o(e[n.prop], "conformance-value", `${n.attr}="conformance-value"`), e.removeAttribute(n.attr);
  }), l("A-同期", 'プロパティ → 属性の書き戻し（true→""・false→"false"・数・文字列、null・undefined→外す）', async (r) => {
    const e = r.mount({ bare: !0, connect: !1 }), n = (i, c, h) => {
      e[i.prop] = c, o(e.getAttribute(i.attr), h, `${i.prop} = ${JSON.stringify(c)} → attribute`);
    };
    for (const i of I)
      n(i, !0, ""), n(i, !1, "false"), n(i, null, null), n(i, !1, "false"), n(i, void 0, null);
    for (const i of E)
      n(i, 5, "5"), n(i, 0, "0"), n(i, null, null);
    for (const i of O)
      n(i, "x", "x"), n(i, void 0, null);
  }), l("A-同期", "プロパティのみのキーは属性へ書き戻さず、null で未指定に戻る", async (r) => {
    const e = r.mount({ bare: !0, connect: !1 }), n = e.getAttributeNames().length;
    for (const i of Ae) {
      const c = i.prop === "restoreExtensionKeys" ? ["k"] : i.prop === "maplibregl" || i.prop === "mapboxgl" ? {} : i.prop.endsWith("Template") || i.prop === "poiStyle" || i.prop.endsWith("Key") || i.prop.endsWith("Token") ? "v" : {};
      e[i.prop] = c, u(e[i.prop] === c, `${i.prop}: read back`), e[i.prop] = null, o(e[i.prop], void 0, `${i.prop} = null`);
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
    e.addEventListener("lifecycle:setting-loaded", (m) => c.push(m));
    const h = R();
    try {
      e.setAttribute("app-id", "conformance-other-app"), e.setAttribute("app-id", "conformance-other-app-2"), await v(300), o(h.messages.length, 1, "warnings for app-id");
    } finally {
      h.restore();
    }
    o(e.appId, i, "appId after the change"), u(e.ready === n, "ready was replaced"), o(c.length, 0, "the map was recreated (lifecycle:setting-loaded)"), u(e.currentMapId !== null, "currentMapId is null after the ignored change");
  }), l("A-起動後", "起動時キーのプロパティの起動後の代入は警告して無視し、起動時の値を返す", async (r) => {
    const e = await r.mountReady(), n = e.restore, i = R();
    try {
      e.restore = { mapID: "conformance-no-such-map" }, e.restore = { mapID: "conformance-no-such-map-2" }, o(i.messages.length, 1, "warnings for restore");
    } finally {
      i.restore();
    }
    o(e.restore, n, "restore after the assignment");
  }), l("A-起動後", "起動した地図が map-id へ書き戻され、map-id の変更で地図が切り替わる", async (r) => {
    const e = await r.mountReady();
    await M(() => e.getAttribute("map-id") === a.initialMapId, s, `map-id="${a.initialMapId}" after startup`), o(e.mapId, a.initialMapId, "mapId after startup");
    const n = $(e, "mapChanged", s, (i) => i.detail?.mapID === a.otherMapId);
    e.setAttribute("map-id", a.otherMapId), await n, o(e.currentMapId, a.otherMapId, "currentMapId after map-id"), o(e.mapId, a.otherMapId, "mapId after map-id");
  }), l("A-起動後", "内部の操作（changeMap）で map-id が書き戻され、書き戻しで二重に切り替えない", async (r) => {
    const e = await r.mountReady({ attributes: { "map-id": a.initialMapId } });
    await v(200);
    const n = [];
    let i;
    e.addEventListener("mapChanged", (h) => {
      n.push(h.detail?.mapID), i === void 0 && (i = e.getAttribute("map-id"));
    });
    const c = he(e, "map-id");
    await e.changeMap(a.otherMapId), await M(() => e.currentMapId === a.otherMapId, s, "map switched by changeMap()"), await v(400), c.stop(), o(e.getAttribute("map-id"), a.otherMapId, "map-id attribute after changeMap()"), o(e.mapId, a.otherMapId, "mapId after changeMap()"), o(e.currentMapId, e.mapId, "currentMapId equals mapId"), o(i, a.otherMapId, "map-id seen by the mapChanged listener (written back before the event)"), o(n, [a.otherMapId], "mapChanged events after changeMap()"), o(c.values, [a.otherMapId], "map-id attribute mutations");
  }), l("A-起動後", "書き戻しの後に元の値を setAttribute すると、その地図へ戻せる", async (r) => {
    const e = await r.mountReady({ attributes: { "map-id": a.initialMapId } });
    await e.changeMap(a.otherMapId), await M(() => e.getAttribute("map-id") === a.otherMapId, s, "map-id written back");
    const n = $(e, "mapChanged", s, (i) => i.detail?.mapID === a.initialMapId);
    e.setAttribute("map-id", a.initialMapId), await n, o(e.currentMapId, a.initialMapId, "currentMapId after setAttribute(map-id, the first map)"), o(e.getAttribute("map-id"), a.initialMapId, "map-id attribute");
  }), l("A-起動後", "transparency の変更が state・updateState に載り、setTransparency() の変更も属性へ書き戻される", async (r) => {
    const e = await r.mountReady(), n = $(e, "updateState", s, (i) => i.detail?.transparency === 35);
    e.transparency = 35, await n, o(e.state.transparency, 35, "state.transparency"), o(e.getTransparency(), 35, "getTransparency()"), e.setTransparency(10), await M(() => e.getAttribute("transparency") === "10", s, 'transparency="10" after setTransparency(10)'), o(e.transparency, 10, "transparency property after setTransparency()"), await v(200), o(e.getTransparency(), 10, "getTransparency() after the write-back (not re-applied from the attribute)");
  }), l("A-起動後", "setTransparency() を続けて呼んでも、属性の書き戻しは描画 1 回につき 1 回で最後の値が残る", async (r) => {
    const e = await r.mountReady();
    await M(() => e.getAttribute("transparency") === "0", s, 'transparency="0" after startup'), await v(200);
    const n = he(e, "transparency");
    for (let i = 1; i <= 20; i++) e.setTransparency(i * 3);
    o(e.getAttribute("transparency"), "0", "transparency attribute right after the calls (written on the next frame)"), await Q(), await Q(), await v(300), await Q(), n.stop(), o(n.values, ["60"], "transparency attribute mutations for 20 calls in one frame"), o(e.transparency, 60, "transparency property"), o(e.getTransparency(), 60, "getTransparency()");
  }), l("A-起動後", "地図を切り替えても透過度を保つ", async (r) => {
    const e = await r.mountReady();
    e.setTransparency(40), await e.changeMap(a.otherMapId), await M(() => e.currentMapId === a.otherMapId, s, "map switched"), o(e.getTransparency(), 40, "getTransparency() after changeMap"), await M(() => e.state.transparency === 40, s, "state.transparency stays 40");
  }), l("A-メソッド", "46 の委譲メソッドと新設メソッドが関数として在る", async () => {
    const r = document.createElement(t);
    for (const e of [...ke, ...Ee])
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
      u(ue(i), `${n}() before creation did not throw InvalidStateError`);
    }
    o(e.listMaps(), [], "listMaps() before creation"), o(e.getViewpoint(), null, "getViewpoint() before creation"), o(e.getMapEnvelope(a.initialMapId), null, "getMapEnvelope() before creation"), o(e.getViewExtent(), null, "getViewExtent() before creation"), o(e.currentMapId, null, "currentMapId before creation"), o(e.appData, null, "appData before creation"), o(e.gpsEnabled, !1, "gpsEnabled before creation");
  }), l("A-メソッド", "listMaps・currentMapInfo・getMapMeta・appData の形", async (r) => {
    const e = await r.mountReady(), n = e.listMaps();
    u(Array.isArray(n) && n.length >= 2, "listMaps() has fewer than 2 maps");
    for (const h of n) u(Se(h), `listMaps() item has a wrong shape: ${JSON.stringify(h)}`);
    const i = n.map((h) => h.mapID);
    u(i.includes(a.initialMapId) && i.includes(a.otherMapId), `listMaps() lacks the fixture maps: ${i}`), o(new Set(i).size, i.length, "duplicated mapID in listMaps()"), u(ce(e.getMapMeta(a.otherMapId)), "getMapMeta(mapID) shape"), o(e.getMapMeta(a.otherMapId).mapID, a.otherMapId, "getMapMeta(mapID).mapID"), o(e.currentMapInfo()?.mapID, a.initialMapId, "currentMapInfo().mapID");
    const c = e.appData;
    u(c && Object.isFrozen(c), "appData is not a frozen object"), u(Object.isFrozen(e.state) && Object.isFrozen(e.initialRestore), "state / initialRestore are not frozen");
  }), l("A-メソッド", "listPoiLayers の要素は PoiLayer の形（main が先頭・addPoiLayer の icon を保つ・POI に namespaceID）", async (r) => {
    const e = await r.mountReady(), n = await M(() => e.getViewpoint(), s, "a viewpoint"), i = "conformance-layer";
    e.addPoiLayer(i, { name: "conformance", icon: ee, pois: [] }), e.addMarker({ lnglat: [n.longitude, n.latitude], name: "conformance-poi" }, i);
    const c = e.listPoiLayers();
    u(Array.isArray(c) && c.length >= 2, `listPoiLayers() has fewer than 2 layers: ${JSON.stringify(c?.length)}`);
    for (const g of c)
      u(De(g), `listPoiLayers() item has a wrong shape: ${JSON.stringify({ ...g, pois: g?.pois?.length })}`);
    o(c[0].namespaceID, "main", "the first layer of listPoiLayers()");
    const h = c.find((g) => g.namespaceID === i);
    u(h, `listPoiLayers() lacks ${i}`), o(h.icon, ee, "icon of the layer given to addPoiLayer()"), o(h.name, "conformance", "name of the layer given to addPoiLayer()"), o(h.pois.length, 1, "POIs of the layer after addMarker()"), u(K(h.pois[0]) && h.pois[0].namespaceID !== "", "the POI added by addMarker() has no namespaceID"), o(e.getPoiLayer(i)?.icon, ee, "getPoiLayer().icon"), u(
      e.listPoiLayers(!1, !0).every((g) => g.pois.length > 0) && e.listPoiLayers(!1, !0).some((g) => g.namespaceID === i),
      "listPoiLayers(false, true) must list only the layers with POIs"
    ), e.hidePoiLayer(i);
    const m = e.listPoiLayers(!0);
    u(m.every((g) => g.hide === !0) && m.some((g) => g.namespaceID === i), "listPoiLayers(true) must list the hidden layers"), e.showPoiLayer(i), e.removePoiLayer(i), u(!e.listPoiLayers().some((g) => g.namespaceID === i), "removePoiLayer() did not remove the layer");
  }), l("A-メソッド", "getDefaultPinIcon は既定のピンの画像の URL（選択中の画像も。地図を作る前でも答える）", async () => {
    const r = document.createElement(t), e = r.getDefaultPinIcon(), n = r.getDefaultPinIcon(!0);
    u(typeof e == "string" && e !== "", `getDefaultPinIcon(): ${JSON.stringify(e)}`), u(typeof n == "string" && n !== "", `getDefaultPinIcon(true): ${JSON.stringify(n)}`), o(r.getDefaultPinIcon(!1), e, "getDefaultPinIcon(false)"), d && (u(await te(e, s), `getDefaultPinIcon() does not load: ${e.slice(0, 80)}`), u(await te(n, s), `getDefaultPinIcon(true) does not load: ${n.slice(0, 80)}`));
  }), l("A-互換", "同梱ベースマップ（osm・gsi・gsi_ortho）の listMaps の thumbnail は実装が用意した画像の URL", async (r) => {
    const n = (await r.mountReady()).listMaps().filter((i) => He.includes(i.mapID));
    for (const i of n)
      u(
        typeof i.thumbnail == "string" && i.thumbnail !== "",
        `listMaps() ${i.mapID}: thumbnail is ${JSON.stringify(i.thumbnail)}`
      ), u(
        !/(^|\/)tmbs\//.test(i.thumbnail),
        `listMaps() ${i.mapID}: thumbnail points to the page's tmbs/ (${i.thumbnail}); a bundled base map must use the implementation's image`
      ), d && u(await te(i.thumbnail, s), `listMaps() ${i.mapID}: thumbnail does not load: ${i.thumbnail.slice(0, 80)}`);
  }), l("A-メソッド", "getViewpoint・viewpoint の形（changeViewpoint の後）", async (r) => {
    const e = await r.mountReady(), n = await M(() => e.getViewpoint(), s, "a viewpoint");
    u(X(n), `getViewpoint() shape: ${JSON.stringify(n)}`), o(e.viewpoint, n, "viewpoint property equals getViewpoint()"), u(e.viewpoint !== e.viewpoint, "viewpoint must return a copy");
  }), l("A-メソッド", "getRotation は数、getDirection は Promise で数が返る", async (r) => {
    const e = await r.mountReady();
    u(typeof e.getRotation() == "number", "getRotation() must return a number");
    const n = e.getDirection();
    u(typeof n?.then == "function", "getDirection() must return a Promise (thenable)");
    const i = await n;
    u(typeof i == "number" && Number.isFinite(i), `getDirection() must resolve to a number: ${i}`);
  }), l("A-メソッド", "clientPointToLngLat・lngLatToClientPoint は Promise でオブジェクトか null", async (r) => {
    const e = await r.mountReady();
    await M(() => e.getViewpoint(), s, "a viewpoint");
    const n = e.getBoundingClientRect(), i = n.left + n.width / 2, c = n.top + n.height / 2, h = e.clientPointToLngLat(i, c);
    u(typeof h?.then == "function", "clientPointToLngLat() does not return a Promise (thenable)");
    const m = await h;
    if (u(m === null || q(m), `clientPointToLngLat() result: ${JSON.stringify(m)}`), d) {
      u(m !== null, "clientPointToLngLat(center) is null");
      const g = await e.lngLatToClientPoint(m.longitude, m.latitude);
      u(g !== null && Math.abs(g.x - i) < 2 && Math.abs(g.y - c) < 2, `round trip: ${JSON.stringify(g)}`);
    } else {
      const g = await e.lngLatToClientPoint(0, 0);
      u(g === null || typeof g.x == "number" && typeof g.y == "number", "lngLatToClientPoint() result");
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
      u(Array.isArray(n) && n.length >= 3 && n.every(q), `getMapEnvelope(${a.envelopeMapId})`);
    }
    if (d) {
      const n = await M(() => e.getViewExtent(), s, "getViewExtent()");
      u(n.length === 4 && n.every(q), `getViewExtent() shape: ${JSON.stringify(n)}`);
      const i = new Set(n.map((c) => `${c.longitude.toFixed(9)},${c.latitude.toFixed(9)}`));
      o(i.size, 4, "getViewExtent(): distinct corners");
    } else {
      const n = e.getViewExtent();
      u(n === null || n.length === 4 && n.every(q), "getViewExtent() shape");
    }
  }), l("A-メソッド", "setEnvelopes は指定・空配列・未知の地図で例外を投げない", async (r) => {
    const e = await r.mountReady(), n = a.envelopeMapId ?? a.otherMapId;
    e.setEnvelopes([
      { mapID: n, stroke: { color: "#ff0000", width: 2, lineDash: [6, 6] } },
      { mapID: n, fill: "rgba(0, 0, 255, 0.4)" },
      { mapID: "conformance-no-such-map", stroke: { color: "#000" } }
    ]), await v(100), await e.changeMap(a.otherMapId), await v(100), e.setEnvelopes([]), await v(50);
  }), l("A-メソッド", "タイルキャッシュの統計は Promise でオブジェクト（数は number）", async (r) => {
    const e = await r.mountReady(), n = await e.getMapTileCacheStatsAsync();
    u(n && typeof n == "object", "getMapTileCacheStatsAsync() result");
    for (const i of ["size", "count", "total"]) {
      const c = n[i];
      u(c === void 0 || typeof c == "number", `stats.${i} is not a number: ${c}`);
    }
    o(typeof await e.getMapTileCacheSizeAsync(), "number", "getMapTileCacheSizeAsync()"), o(typeof e.getMapCacheEnable(a.initialMapId), "boolean", "getMapCacheEnable()");
  }), l("A-メソッド", "キャッシュを持つ地図の統計には全タイル数 total が数で載る", async (r) => {
    const e = await r.mountReady();
    if (!e.supports("tile-cache")) return;
    const n = e.listMaps().find((h) => h.cacheEnable);
    if (!n) return;
    const i = await e.getMapTileCacheStatsAsync(n.mapID);
    u(i && typeof i == "object", `getMapTileCacheStatsAsync(${n.mapID}) result`), u(
      typeof i.total == "number" && Number.isFinite(i.total) && Number.isInteger(i.total) && i.total >= 0,
      `getMapTileCacheStatsAsync(${n.mapID}).total is not a tile count: ${JSON.stringify(i)}`
    ), o(typeof i.size, "number", "stats.size of a cached map"), o(typeof i.count, "number", "stats.count of a cached map");
    const c = e.listMaps().find((h) => !h.cacheEnable);
    if (c) {
      const h = await e.getMapTileCacheStatsAsync(c.mapID);
      u(
        h && typeof h == "object" && h.total === void 0,
        `getMapTileCacheStatsAsync(${c.mapID}) of a map without cache: ${JSON.stringify(h)}`
      );
    }
  }), l("A-メソッド", "requestUpdateState の拡張キーが state と updateState に載る", async (r) => {
    const e = await r.mountReady(), n = $(e, "updateState", s, (i) => i.detail?.conformanceExt === 1);
    e.requestUpdateState({ conformanceExt: 1 }), await n, o(e.state.conformanceExt, 1, "state.conformanceExt");
  }), l("A-メソッド", "zoomBy で視点の zoom が変わる", async (r) => {
    const e = await r.mountReady(), n = await M(() => e.getViewpoint(), s, "a viewpoint");
    e.zoomBy(1), await M(() => (e.getViewpoint()?.zoom ?? -1 / 0) > n.zoom + 0.5, s, "zoom increased");
  });
  const k = () => ({ lnglats: [[141.15, 39.7], [141.16, 39.71]] }), P = (r = {}) => ({
    type: "Polygon",
    lnglats: [[141.14, 39.69], [141.16, 39.69], [141.16, 39.71], [141.14, 39.69]],
    ...r
  });
  l("A-ベクター", "addLine・addVector は id（文字列）を返し、与えた id はそのまま・自動の id は重ならない", async (r) => {
    const e = await r.mountReady(), n = e.addLine(k()), i = e.addVector(P());
    u(typeof n == "string" && n !== "", `addLine() returned ${JSON.stringify(n)}`), u(typeof i == "string" && i !== "", `addVector() returned ${JSON.stringify(i)}`), u(n !== i, `two automatic ids collide: ${n}`), o(e.addVector(P({ id: "conformance-vector" })), "conformance-vector", "addVector({ id })"), o(e.addLine({ ...k(), id: 42 }), "42", "addLine({ id: 42 }) (the id is a string)"), e.clearVector();
  }), l("A-ベクター", "addLine・addVector は呼び手の data を変えない（凍結した data でも例外にしない）", async (r) => {
    const e = await r.mountReady(), n = Object.freeze({ lnglats: [[141.15, 39.7], [141.16, 39.71]], stroke: { color: "#ff0000", width: 2 } }), i = Object.freeze(P({ id: "conformance-frozen" })), c = [JSON.stringify(n), JSON.stringify(i)];
    e.addLine(n), e.addVector(i), o([JSON.stringify(n), JSON.stringify(i)], c, "the caller's data after addLine() / addVector()"), e.clearVector();
  }), l("A-ベクター", "既にある id で足すと置き換わり、1 件のまま新しい種類で数える", async (r) => {
    const e = await r.mountReady(), n = e.addLine({ ...k(), id: "conformance-replace" });
    o(n, "conformance-replace", "the id of the first addLine()"), o(e.addVector(P({ id: n })), n, "the id of the replacing addVector()"), e.clearVector({ type: "Polygon" }), o(e.removeVector(n), !1, "the Line replaced by the Polygon is gone (an entry was left behind)");
  }), l("A-ベクター", "type を省いた addVector は線として数え、{ type } の clear がその種類だけを消す", async (r) => {
    const e = await r.mountReady(), n = e.addVector(k());
    e.clearVector({ type: "Line" }), o(e.removeVector(n), !1, "addVector() without type is counted as Line");
    const i = e.addVector(P()), c = e.addLine(k());
    e.clearLine({ type: "Line" }), o(e.removeVector(c), !1, "addLine() is cleared by clearLine({ type: 'Line' })"), o(e.removeVector(i), !0, "a Polygon is not cleared by clearLine({ type: 'Line' })"), e.clearVector();
  }), l("A-ベクター", "removeVector・removeLine はその 1 件だけを消し、消したら true・無ければ false", async (r) => {
    const e = await r.mountReady(), n = e.addLine(k()), i = e.addVector(P());
    o(e.removeVector(n), !0, "removeVector(a line)"), o(e.removeVector(n), !1, "removeVector(the same id again)"), o(e.removeVector("conformance-no-such-vector"), !1, "removeVector(unknown)"), o(e.removeLine(i), !0, "removeLine(a polygon)"), o(e.removeLine(i), !1, "removeLine(the same id again)"), o(e.addVector(P({ id: n })), n, "addVector() with the removed id"), o(e.removeLine(n), !0, "removeLine(the re-added entry)");
  }), l("A-ベクター", "clearLine・clearVector は引数なしで全部、filter.type でその種類だけを消す（どちらも別名）", async (r) => {
    const e = await r.mountReady(), n = e.addLine(k()), i = e.addLine(k()), c = e.addVector(P()), h = e.addVector(P());
    e.clearVector({ type: "Line" }), o(e.removeVector(n), !1, "clearVector({ type: 'Line' }) removed the first line"), o(e.removeVector(i), !1, "clearVector({ type: 'Line' }) removed the second line"), o(e.removeVector(c), !0, "clearVector({ type: 'Line' }) kept the first polygon"), o(e.removeVector(h), !0, "clearVector({ type: 'Line' }) kept the second polygon");
    const m = e.addLine(k()), g = e.addVector(P());
    e.clearVector(), o(e.removeVector(m), !1, "clearVector() removed the line"), o(e.removeVector(g), !1, "clearVector() removed the polygon");
    const A = e.addLine(k()), _ = e.addVector(P());
    e.clearLine(), o(e.removeVector(A), !1, "clearLine() removed the line"), o(e.removeVector(_), !1, "clearLine() removed the polygon"), e.clearLine({ type: "Polygon" });
  }), l("A-イベント", "lifecycle の 7 段階が旧と同順で出て、detail は phaseId と appData だけ", async (r) => {
    const e = Pe.map((c) => `lifecycle:${c}`), n = await r.mountReady({ record: e }), i = r.recorded(n).filter((c) => c.type.startsWith("lifecycle:") && c.type !== "lifecycle:error");
    o(
      i.map((c) => c.type),
      e,
      "lifecycle order"
    );
    for (const c of i)
      u(Re(c.detail), `${c.type} detail keys: ${Object.keys(c.detail || {})}`);
  }), l("A-イベント", "sourceLoaded の detail は {mapID, usable}[]", async (r) => {
    const e = await r.mountReady({ record: ["sourceLoaded"] }), n = r.recorded(e).filter((c) => c.type === "sourceLoaded");
    u(n.length >= 1, "sourceLoaded was not dispatched");
    const i = n[0].detail;
    u($e(i), `sourceLoaded detail: ${JSON.stringify(i)}`), u(
      i.some((c) => c.mapID === a.initialMapId && c.usable),
      `sourceLoaded lacks ${a.initialMapId} as usable`
    );
  }), l("A-イベント", "イベントは CustomEvent で bubbles・composed なし・cancelable なし（mapChanged）", async (r) => {
    const e = await r.mountReady(), n = e.parentElement, i = $(n, "mapChanged", s, (h) => h.detail?.mapID === a.otherMapId);
    await e.changeMap(a.otherMapId);
    const c = await i;
    u(c instanceof CustomEvent, "not a CustomEvent"), u(c.target === e, "target is not the element"), o([c.bubbles, c.composed, c.cancelable], [!0, !1, !1], "bubbles / composed / cancelable"), u(ce(c.detail), "mapChanged detail shape");
  }), l("A-イベント", "視点の変化で changeViewpoint・moveStart・moveEnd が出る", async (r) => {
    const e = await r.mountReady();
    await M(() => e.getViewpoint(), s, "a viewpoint"), await v(400);
    const n = $(e, "changeViewpoint", s), i = $(e, "moveStart", s), c = $(e, "moveEnd", s);
    e.zoomBy(-1), u(X((await n).detail), "changeViewpoint detail shape"), await i;
    const h = await c;
    u(h.detail === null || X(h.detail), "moveEnd detail shape");
  }), d && l("A-イベント", "マーカーのクリックで clickMarker の直後に同期で clickMarkers が出る（1 件でも出す）", async (r) => {
    const e = await r.mountReady();
    await M(() => e.getViewpoint(), s, "a viewpoint"), await v(400);
    const n = e.getBoundingClientRect(), i = n.left + n.width / 2, c = n.top + n.height / 2, h = await e.clientPointToLngLat(i, c);
    u(h, "clientPointToLngLat(center) is null"), e.addMarker({ lnglat: [h.longitude, h.latitude], name: "conformance-click" }, "main");
    const m = [];
    let g, A, _, D = !1;
    const z = (V) => {
      m.push("clickMarker"), g = V.detail, D = !0, queueMicrotask(() => {
        D = !1;
      });
    }, j = (V) => {
      m.push("clickMarkers"), A = V.detail, _ === void 0 && (_ = D);
    };
    e.addEventListener("clickMarker", z), e.addEventListener("clickMarkers", j), r.onCleanup(() => {
      e.removeEventListener("clickMarker", z), e.removeEventListener("clickMarkers", j);
    });
    for (let V = 0; V < 15 && m.length === 0; V++)
      me(i, c - 12), await v(400);
    await v(100), o(m.slice(0, 2), ["clickMarker", "clickMarkers"], "event order of a marker click"), o(_, !0, "clickMarkers was dispatched in the same task as clickMarker (synchronously right after it)"), u(K(g), `clickMarker detail: ${JSON.stringify(g)}`), u(Array.isArray(A) && A.length >= 1 && A.every(K), `clickMarkers detail: ${JSON.stringify(A)}`), o(A[0].namespaceID, g.namespaceID, "clickMarkers[0] equals clickMarker"), u(
      A.some((V) => V.name === "conformance-click"),
      "clickMarkers lacks the clicked marker"
    );
  }), d && l("A-イベント", "押せる文字（clickable）を押すと clickText だけが出る（clickMap は出ない）。押せない文字・隠した文字は出ない", async (r) => {
    if (!document.createElement(t).supports("text-layer")) return;
    const e = await r.mountReady();
    await M(() => e.getViewpoint(), s, "a viewpoint"), await v(400);
    const n = e.getBoundingClientRect(), i = n.left + n.width / 2, c = n.top + n.height / 2, h = await e.clientPointToLngLat(i, c);
    u(h, "clientPointToLngLat(center) is null");
    const m = [];
    let g = 0;
    const A = (C) => m.push(C.detail), _ = () => g++;
    e.addEventListener("clickText", A), e.addEventListener("clickMap", _), r.onCleanup(() => {
      e.removeEventListener("clickText", A), e.removeEventListener("clickMap", _);
    });
    const D = (C) => e.setTextLayer("conformance-click", {
      items: [{ id: "target", text: "押す文字", lnglat: [h.longitude, h.latitude], clickable: C }]
    }), z = Math.round(re.anchorGap + re.paddingY + Ce.size / 2), j = () => me(i, c - z), V = async () => {
      for (let C = 0; C < 15; C++) {
        const H = m.length, Te = g;
        if (j(), await v(400), m.length > H) return { texts: m.length - H, maps: g - Te };
      }
      return null;
    };
    D(!0);
    const G = await V();
    u(G, "clickText was not dispatched for a clickable text"), o(G.texts, 1, "clickText count for one tap"), o(G.maps, 0, "clickMap count for a tap on a clickable text"), u(Ve(m[m.length - 1]), `clickText detail: ${JSON.stringify(m[m.length - 1])}`), o(m[m.length - 1], { layer: "conformance-click", id: "target" }, "clickText detail"), D(!1);
    const oe = m.length;
    let W = !1;
    for (let C = 0; C < 15 && !W; C++) {
      const H = g;
      j(), await v(400), W = g > H;
    }
    u(W, "clickMap was not dispatched for a text that is not clickable"), o(m.length, oe, "clickText count for a text that is not clickable"), D(!0), e.hideTextLayer("conformance-click"), await v(400);
    for (let C = 0; C < 3; C++)
      j(), await v(300);
    o(m.length, oe, "clickText count for a hidden text layer"), e.showTextLayer("conformance-click"), u(await V(), "clickText was not dispatched after the layer was shown again");
  }), l("A-機能", "supports() は機能表どおりで、未知の名前は false、作る前でも答える", async () => {
    const r = document.createElement(t);
    for (const e of Oe)
      o(r.supports(e), !!y[e], `supports("${e}")`);
    o(r.supports("conformance-no-such-feature"), !1, "supports(unknown)");
  }), l("A-機能", "supports() が偽の機能つきのメソッドは要素に無い（真なら関数）", async () => {
    const r = document.createElement(t);
    for (const { method: e, feature: n } of xe)
      o(typeof r[e], r.supports(n) ? "function" : "undefined", `typeof ${e}`);
  }), l("A-機能", "setExtraAttributions() は（持つ実装なら）地図を作る前でも後でも例外を出さない", async (r) => {
    const e = document.createElement(t);
    if (!e.supports("attribution-extras")) return;
    e.setExtraAttributions("conformance", ["© Conformance"]), e.setExtraAttributions("conformance", []);
    const n = r.mount();
    await n.ready, o(n.setExtraAttributions("conformance", ["© Conformance", '<a href="https://example.org/">example</a>']), void 0, "return value"), n.setExtraAttributions("conformance-2", ["© Conformance 2"]), n.setExtraAttributions("conformance", []), n.setExtraAttributions("conformance-2", []), n.setExtraAttributions("conformance-none", []);
  });
  const b = (r, e = "t") => Array.from({ length: r }, (n, i) => ({ id: `${e}${i}`, text: `文字${i}`, lnglat: [139.7 + i % 100 * 1e-3, 35.7 + Math.floor(i / 100) * 1e-3] })), N = () => document.createElement(t).supports("text-layer"), T = (r) => r.listTextLayers().map((e) => [e.id, e.hide, e.count]);
  return l("A-文字", "setTextLayer() は地図を作る前でも例外にならず listTextLayers() に出る。作った後も残る", async (r) => {
    const e = document.createElement(t);
    if (!e.supports("text-layer")) return;
    o(e.setTextLayer("conformance", { items: b(2) }), void 0, "return value"), o(T(e), [["conformance", !1, 2]], "listTextLayers() before the map is created");
    const n = r.mount();
    n.setTextLayer("early", { items: b(3) }), await n.ready, o(T(n), [["early", !1, 3]], "listTextLayers() after the map is created"), n.setTextLayer("late", { items: b(1) }), o(T(n), [["early", !1, 3], ["late", !1, 1]], "listTextLayers() with a layer added after");
  }), l("A-文字", "listTextLayers() の形。置き換えは件数だけが替わり、順と隠した状態を保つ。形の合わない文字は数えない", async () => {
    const r = document.createElement(t);
    if (!r.supports("text-layer")) return;
    r.setTextLayer("a", { items: b(3), mapID: a.initialMapId }), r.setTextLayer("b", { items: b(1) });
    const e = r.listTextLayers();
    o(e, [
      { id: "a", hide: !1, mapID: a.initialMapId, count: 3 },
      { id: "b", hide: !1, count: 1 }
    ], "listTextLayers()"), r.hideTextLayer("a");
    const n = R();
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
      }), o(n.messages.length, 1, "warnings for one call with malformed items"), r.setTextLayer("b", { items: b(1), mapID: void 0, hide: !0 }), r.setTextLayer("mapless", { items: [{ text: "x", x: 10, y: 20 }, { text: "y", lnglat: [139.7, 35.7] }] });
    } finally {
      n.restore();
    }
    o(T(r), [["a", !0, 2], ["b", !1, 1], ["mapless", !1, 1]], "after replacing (order and hidden state are kept; hide in the spec is not read on replace)"), o(r.listTextLayers()[0].mapID, void 0, "the replaced layer has no mapID (the new spec has none)");
    const i = Object.freeze({
      items: Object.freeze([Object.freeze({ text: "f", lnglat: Object.freeze([139.7, 35.7]), clickable: !0 })])
    });
    r.setTextLayer("frozen", i), o(T(r)[3], ["frozen", !1, 1], "frozen input"), o(i.items[0].text, "f", "the caller's value is untouched");
    const c = JSON.stringify(r.listTextLayers());
    for (const h of [void 0, null, 1, "x", []]) {
      const m = R();
      try {
        r.setTextLayer("bad-spec", h), o(m.messages.length, 1, "warnings for a non-object spec");
      } finally {
        m.restore();
      }
    }
    for (const h of ["", "has space", "a/b", "日本語", "x".repeat(65), void 0, null, 1]) {
      const m = R();
      try {
        r.setTextLayer(h, { items: b(1) }), o(m.messages.length, 1, `warnings for the id ${JSON.stringify(h)}`);
      } finally {
        m.restore();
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
    }), o(r.listTextLayers().find((h) => h.id === "weird"), { id: "weird", hide: !1, count: 1 }, "weird values");
  }), l("A-文字", "hideTextLayer・showTextLayer は state.hideTextLayer と updateState に載る。removeTextLayer は在れば true", async (r) => {
    if (!N()) return;
    const e = await r.mountReady();
    o(e.state.hideTextLayer, void 0, "state.hideTextLayer at startup (never hidden)"), e.setTextLayer("a", { items: b(2) }), e.setTextLayer("b", { items: b(2) }), o(e.state.hideTextLayer, void 0, "state.hideTextLayer after adding layers (still never hidden)");
    const n = async (i, c) => {
      const h = $(e, "updateState", s, (m) => m.detail?.hideTextLayer === c);
      i(), await h, o(e.state.hideTextLayer, c, "state.hideTextLayer");
    };
    await n(() => e.hideTextLayer("a"), "a"), o(T(e), [["a", !0, 2], ["b", !1, 2]], "after hide a"), await n(() => e.hideTextLayer("b"), "a,b"), await n(() => e.showTextLayer("a"), "b"), o(T(e), [["a", !1, 2], ["b", !0, 2]], "after show a"), e.hideTextLayer("b"), e.showTextLayer("a"), await v(120), o(e.state.hideTextLayer, "b", "state after redundant calls"), await n(() => o(e.removeTextLayer("b"), !0, "removeTextLayer(existing)"), ""), o(T(e), [["a", !1, 2]], "after removing b"), o(e.removeTextLayer("b"), !1, "removeTextLayer(missing)"), o(e.removeTextLayer("never-added"), !1, "removeTextLayer(never added)"), await n(() => e.hideTextLayer("later"), "later"), e.setTextLayer("later", { items: b(1) }), o(T(e), [["a", !1, 2], ["later", !0, 1]], "a layer added after its id was hidden starts hidden"), await n(() => e.removeTextLayer("later"), ""), e.setTextLayer("later", { items: b(1) }), o(T(e)[1], ["later", !1, 1], "a re-added layer is not hidden"), await n(() => e.setTextLayer("starts-hidden", { items: b(1), hide: !0 }), "starts-hidden"), o(T(e)[2], ["starts-hidden", !0, 1], "hide: true on first add"), await n(() => e.showTextLayer("starts-hidden"), ""), o(e.state.hideTextLayer, "", "state.hideTextLayer after everything hidden was shown again");
  }), l("A-文字", "文字の id は、レイヤーの中で一意の 1〜200 字の文字列。形の合わない id・重なる id の文字は捨てて 1 回警告する", async () => {
    const r = document.createElement(t);
    if (!r.supports("text-layer")) return;
    const e = [139.7, 35.7], n = R();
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
    o(n.messages.length, 1, "one warning for the dropped items"), o(T(r), [["ids", !1, 4]], "kept: a, 7, (index 3), a 200-character id"), r.setTextLayer("ids2", { items: [{ id: "k", text: "x", lnglat: e }, { id: "k", text: "y", lnglat: e }] }), o(T(r)[1], ["ids2", !1, 1], "duplicate id within a layer"), r.setTextLayer("ids3", { items: [{ id: "k", text: "x", lnglat: e }] }), o(T(r)[2], ["ids3", !1, 1], "the same id in another layer");
  }), l("A-文字", "setTextLayer ほか 5 つのメソッドは、どんな入力でも例外を投げない（投げる getter・取り消した Proxy でも警告して無視し、前の中身は残す）", async () => {
    const r = document.createElement(t);
    if (!r.supports("text-layer")) return;
    const e = [139.7, 35.7];
    r.setTextLayer("keep", { items: [{ id: "k", text: "k", lnglat: e }] });
    const n = JSON.stringify(r.listTextLayers()), i = () => {
      throw new Error("boom");
    }, c = [{ text: "ok", lnglat: e }];
    Object.defineProperty(c, 0, { get: i });
    const h = [0, 0];
    Object.defineProperty(h, 0, { get: i });
    const m = Proxy.revocable({}, {});
    m.revoke();
    const g = new Proxy([e], { get: (D, z, j) => z === "length" ? i() : Reflect.get(D, z, j) }), A = [
      { items: c },
      { items: [{ text: "x", lnglat: h }] },
      m.proxy,
      { items: [m.proxy] },
      { items: [{ text: "x", lnglat: g }] },
      { items: g }
    ];
    for (const D of A) {
      const z = R();
      try {
        r.setTextLayer("keep", D), o(z.messages.length >= 1, !0, "a warning for an unreadable input");
      } finally {
        z.restore();
      }
    }
    o(JSON.stringify(r.listTextLayers()), n, "the previous layer is kept");
    const _ = R();
    try {
      for (const D of [m.proxy, /* @__PURE__ */ Symbol("s"), () => 1, { toString: i }, 10n, new Proxy({}, { get: i })])
        r.removeTextLayer(D), r.showTextLayer(D), r.hideTextLayer(D), r.setTextLayer(D, { items: [] });
      r.listTextLayers();
    } finally {
      _.restore();
    }
    o(JSON.stringify(r.listTextLayers()), n, "the list after the calls");
  }), l("A-文字", "隠せる id の集まりには上限（256）がある。超えた分は捨てて 1 回だけ警告し、先に隠したものを残す", async () => {
    const r = document.createElement(t);
    if (!r.supports("text-layer")) return;
    const e = S.hiddenIds, n = R();
    try {
      for (let c = 0; c < e + 30; c++) r.hideTextLayer(`h${c}`);
    } finally {
      n.restore();
    }
    o(n.messages.length, 1, "one warning for the ids over the limit"), r.setTextLayer("h0", { items: b(1) }), r.setTextLayer(`h${e + 1}`, { items: b(1) });
    const i = r.listTextLayers();
    o(i.find((c) => c.id === "h0")?.hide, !0, "an id hidden first is kept"), o(i.find((c) => c.id === `h${e + 1}`)?.hide, !1, "an id over the limit is not hidden");
  }), l("A-文字", "文字のレイヤーは listPoiLayers()・state.hideLayer・poi_number を変えない。hideAllMarkers() は state.hideTextLayer を変えない", async (r) => {
    if (!N()) return;
    const e = await r.mountReady();
    await M(() => e.getViewpoint(), s, "a viewpoint"), await v(400);
    const n = () => JSON.stringify(e.listPoiLayers().map((A) => [A.namespaceID, !!A.hide, A.pois.length])), i = n(), c = e.state.hideLayer;
    let h = 0;
    const m = () => h++;
    e.addEventListener("poi_number", m), r.onCleanup(() => e.removeEventListener("poi_number", m)), e.setTextLayer("t", { items: b(5) }), e.hideTextLayer("t"), e.showTextLayer("t"), e.hideTextLayer("t"), await M(() => e.state.hideTextLayer === "t", s, "state.hideTextLayer"), await v(200), o(n(), i, "listPoiLayers() after text layer operations"), o(e.state.hideLayer, c, "state.hideLayer after text layer operations"), o(h, 0, "poi_number events during text layer operations");
    const g = $(e, "updateState", s, (A) => A.detail?.hideMarker === 1);
    e.hideAllMarkers(), await g, o(e.state.hideTextLayer, "t", "state.hideTextLayer after hideAllMarkers()"), o(T(e), [["t", !0, 5]], "text layers after hideAllMarkers()"), e.showTextLayer("t"), await M(() => e.state.hideTextLayer === "", s, "state.hideTextLayer after show"), o(e.state.hideMarker, 1, "hideMarker is not changed by showTextLayer()"), e.showAllMarkers();
  }), l("A-優先", "restore.hideTextLayer で起動すると state.hideTextLayer が残り、後から足した id は隠れて始まる", async (r) => {
    if (!N()) return;
    const e = await r.mountReady({ properties: { restore: { hideTextLayer: "a" } } });
    o(e.initialRestore.hideTextLayer, "a", "initialRestore.hideTextLayer"), o(e.state.hideTextLayer, "a", "state.hideTextLayer at startup"), e.setTextLayer("a", { items: b(1) }), e.setTextLayer("b", { items: b(1) }), o(T(e), [["a", !0, 1], ["b", !1, 1]], "a restored hidden id starts hidden; the others are shown"), o(e.state.hideTextLayer, "a", "state.hideTextLayer after adding layers");
    const n = r.mount({ properties: { restore: { hideTextLayer: "x,y" } } });
    n.setTextLayer("x", { items: b(1) }), n.showTextLayer("y"), await n.ready, o(n.state.hideTextLayer, "x", "restored hidden ids minus the ones the caller touched first"), o(T(n), [["x", !0, 1]], "layer x is hidden by the restored value");
  }), l("A-優先", "restoreSession の localStorage から hideTextLayer も読む", async (r) => {
    if (!N()) return;
    const e = await r.mountReady({ attributes: { "restore-session": "" } }), n = ["epoch", "mapID", "sourceID", "x", "y", "zoom", "rotation", "transparency", "hideMarker", "hideLayer", "hideTextLayer", "backgroundID", "backID"], i = n.map((g) => [g, localStorage.getItem(g)]);
    r.onCleanup(() => {
      for (const [g, A] of i)
        A === null ? localStorage.removeItem(g) : localStorage.setItem(g, A);
    });
    for (const g of n) localStorage.removeItem(g);
    e.remove(), await v(50);
    let c = await r.mountReady({ attributes: { "restore-session": "" } });
    await M(() => c.getViewpoint(), s, "a viewpoint"), c.setTextLayer("saved", { items: b(1) });
    const h = $(c, "updateState", s, (g) => g.detail?.hideTextLayer === "saved");
    if (c.hideTextLayer("saved"), await h, o(localStorage.getItem("hideTextLayer"), "saved", "localStorage.hideTextLayer"), c.remove(), c = null, await v(50), !N()) return;
    const m = await r.mountReady({ attributes: { "restore-session": "" } });
    o(m.initialRestore.hideTextLayer, "saved", "initialRestore.hideTextLayer"), o(m.state.hideTextLayer, "saved", "state.hideTextLayer"), m.setTextLayer("saved", { items: b(1) }), o(T(m), [["saved", !0, 1]], "the saved id starts hidden");
  }), l("A-文字", "地図を切り替えても、要素を外して付け直しても、listTextLayers() と隠した状態が保たれる", async (r) => {
    if (!N()) return;
    const e = await r.mountReady({ attributes: { "map-id": a.initialMapId } });
    e.setTextLayer("a", { items: b(2), mapID: a.initialMapId }), e.setTextLayer("b", { items: b(1) });
    const n = $(e, "updateState", s, (h) => h.detail?.hideTextLayer === "a");
    e.hideTextLayer("a"), await n;
    const i = [["a", !0, 2], ["b", !1, 1]];
    await e.changeMap(a.otherMapId), await M(() => e.currentMapId === a.otherMapId, s, "map switched by changeMap()"), o(T(e), i, "after changeMap"), o(e.state.hideTextLayer, "a", "state.hideTextLayer after changeMap"), await e.changeMap(a.initialMapId), await M(() => e.currentMapId === a.initialMapId, s, "map switched back"), o(T(e), i, "after changing the map back");
    const c = e.parentElement;
    e.remove(), await v(50), o(T(e), i, "while the element is detached"), c.appendChild(e), await J(e.ready, s, "ready after re-append"), o(T(e), i, "after re-append"), await M(() => e.state.hideTextLayer === "a", s, "state.hideTextLayer after re-append"), e.showTextLayer("a"), await M(() => e.state.hideTextLayer === "", s, "state.hideTextLayer after show"), o(T(e), [["a", !1, 2], ["b", !1, 1]], "after show on the re-created map");
  }), l("A-文字", "3,000 件を渡して例外にならず count が 3,000。上限（1 レイヤー・全体・レイヤー数・文字数・行数）を超えた分は数えない", async () => {
    const r = document.createElement(t);
    if (!r.supports("text-layer")) return;
    r.setTextLayer("many", { items: b(3e3) }), o(r.listTextLayers()[0].count, 3e3, "3,000 items");
    const e = R();
    try {
      r.setTextLayer("many", { items: b(S.itemsPerLayer + 1) }), o(r.listTextLayers()[0].count, S.itemsPerLayer, "per-layer limit"), o(e.messages.length, 1, "warnings for one call over the per-layer limit"), r.setTextLayer("more", { items: b(S.itemsPerLayer) }), r.setTextLayer("over", { items: b(10) });
      const c = Object.fromEntries(r.listTextLayers().map((h) => [h.id, h.count]));
      o(c, { many: 5e3, more: 5e3, over: 0 }, "total limit"), r.setTextLayer("many", { items: b(100) }), r.setTextLayer("over", { items: b(10) }), o(r.listTextLayers().map((h) => h.count), [100, 5e3, 10], "replacing frees the budget"), r.setTextLayer("long", {
        items: [
          { text: "あ".repeat(S.textLength + 50), lnglat: [139.7, 35.7] },
          { text: Array.from({ length: S.textLines + 4 }, (h, m) => `l${m}`).join(`
`), lnglat: [139.7, 35.7] }
        ]
      }), o(r.listTextLayers().find((h) => h.id === "long")?.count, 2, "texts over the length limits are kept (cut)");
    } finally {
      e.restore();
    }
    const n = document.createElement(t), i = R();
    try {
      for (let c = 0; c < S.layers + 1; c++) n.setTextLayer(`layer-${c}`, { items: b(1) });
      o(i.messages.length, 1, "warnings for the layer over the limit");
    } finally {
      i.restore();
    }
    o(n.listTextLayers().length, S.layers, "layer count limit");
  }), l("A-機能", "未対応の Pro 固有の属性・プロパティはキーごとに 1 回警告して無視する", async (r) => {
    const e = Ne.filter((n) => n.feature && !document.createElement(t).supports(n.feature));
    for (const n of e) {
      const i = r.mount({ bare: !0, connect: !1 }), c = R();
      try {
        i.setAttribute(n.attr, "map-warp"), i.setAttribute(n.attr, "maplat"), i[n.prop] = "map-warp";
        const h = c.messages.filter((m) => m.includes(n.attr) || m.includes(n.prop));
        o(h.length, 1, `warnings for ${n.attr}`), u(!/pro\b/i.test(h[0]), `the warning names the other implementation: ${h[0]}`);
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
    c.removeChild(e), c.appendChild(e), await v(300), u(e.ready === n, "ready was replaced"), o(i, 0, "recreated"), o(typeof e.getTransparency(), "number", "the map is still usable");
  }), l("A-破棄", "DOM から外すと破棄し、置き直すと新しい ready で作り直す", async (r) => {
    const e = await r.mountReady(), n = e.ready, i = e.parentElement;
    e.remove(), await v(50);
    let c;
    try {
      e.getTransparency();
    } catch (h) {
      c = h;
    }
    u(ue(c), "methods still work after removal"), o(e.currentMapId, null, "currentMapId after removal"), i.appendChild(e), await v(0), u(e.ready !== n, "ready was not replaced"), await J(e.ready, s, "ready after re-append"), u(e.currentMapId !== null, "currentMapId after re-append");
  }), l("A-破棄", "付け直しても今の地図のまま（古い map-id から作り直さない）", async (r) => {
    const e = await r.mountReady({ attributes: { "map-id": a.initialMapId } });
    await e.changeMap(a.otherMapId), await M(() => e.currentMapId === a.otherMapId, s, "map switched by changeMap()");
    const n = e.parentElement;
    e.remove(), await v(50), n.appendChild(e), await J(e.ready, s, "ready after re-append"), o(e.currentMapId, a.otherMapId, "currentMapId after re-append"), o(e.getAttribute("map-id"), a.otherMapId, "map-id attribute after re-append");
  }), l("A-破棄", "破棄が決まった時点で ready が新しい Promise に替わり、付け直した直後も前の Promise を返さない", async (r) => {
    const e = await r.mountReady(), n = e.ready, i = e.parentElement;
    e.remove(), await v(0);
    const c = e.ready;
    u(c !== n, "ready was not replaced when the element was disposed");
    const h = /* @__PURE__ */ Symbol("pending"), m = await Promise.race([c.then(() => "resolved", () => "rejected"), v(20).then(() => h)]);
    o(m === h ? "pending" : m, "pending", "the new ready before re-append"), i.appendChild(e), u(e.ready === c, "ready was replaced again on re-append"), await J(e.ready, s, "ready after re-append"), u(e.appData !== null, "appData is null after the new ready resolved"), u(e.currentMapId !== null, "currentMapId is null after the new ready resolved");
  }), l("A-優先", "restoreSession の localStorage から restoreExtensionKeys も読む（期限内のみ）", async (r) => {
    let e = await r.mountReady();
    const n = await M(() => e.getViewpoint(), s, "a viewpoint");
    e.remove(), e = null, await v(50);
    const c = ["epoch", "mapID", "x", "y", "zoom", "rotation", "transparency", "hideMarker", "hideLayer", "backgroundID", "conformanceExt"].map((m) => [m, localStorage.getItem(m)]);
    r.onCleanup(() => {
      for (const [m, g] of c)
        g === null ? localStorage.removeItem(m) : localStorage.setItem(m, g);
    }), localStorage.setItem("epoch", `${Math.floor(Date.now() / 1e3)}`), localStorage.setItem("mapID", a.initialMapId), localStorage.setItem("x", `${n.x}`), localStorage.setItem("y", `${n.y}`), localStorage.setItem("zoom", `${n.zoom}`), localStorage.setItem("rotation", "0"), localStorage.setItem("transparency", "20"), localStorage.setItem("conformanceExt", "1");
    const h = await r.mountReady({
      attributes: { "restore-session": "" },
      properties: { restoreExtensionKeys: ["conformanceExt", "conformanceMissing"] }
    });
    o(h.initialRestore.conformanceExt, "1", "initialRestore.conformanceExt"), u(!("conformanceMissing" in h.initialRestore), "a missing extension key was added"), o(h.initialRestore.mapID, a.initialMapId, "initialRestore.mapID"), o(h.getTransparency(), 20, "transparency from localStorage");
  }), l("A-優先", "restoreSession で保存した hideMarker が、作り直した要素の initialRestore に入る", async (r) => {
    const e = ["epoch", "mapID", "sourceID", "x", "y", "zoom", "rotation", "transparency", "hideMarker", "hideLayer", "backgroundID", "backID"], n = e.map((m) => [m, localStorage.getItem(m)]);
    r.onCleanup(() => {
      for (const [m, g] of n)
        g === null ? localStorage.removeItem(m) : localStorage.setItem(m, g);
    });
    for (const m of e) localStorage.removeItem(m);
    let i = await r.mountReady({ attributes: { "restore-session": "" } });
    await M(() => i.getViewpoint(), s, "a viewpoint");
    const c = $(i, "updateState", s, (m) => m.detail?.hideMarker === 1);
    i.hideAllMarkers(), await c, o(localStorage.getItem("hideMarker"), "1", "localStorage.hideMarker after hideAllMarkers()"), i.remove(), i = null, await v(50);
    const h = await r.mountReady({ attributes: { "restore-session": "" } });
    o(h.initialRestore.hideMarker, 1, "initialRestore.hideMarker"), await M(() => h.state.hideMarker === 1, s, "state.hideMarker from the session");
  }), f;
}
class qe {
  constructor(t, a, s) {
    this.tag = t, this.fx = a, this.timeout = s;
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
    const a = document.createElement(this.tag), s = { ...t.bare ? {} : this.fx.attributes || {}, ...t.attributes || {} }, d = { ...t.bare ? {} : this.fx.properties || {}, ...t.properties || {} };
    for (const [y, w] of Object.entries(d)) a[y] = w;
    for (const [y, w] of Object.entries(s)) a.setAttribute(y, w);
    if (t.record) {
      const y = [];
      this.#t.set(a, y);
      for (const w of t.record) a.addEventListener(w, (L) => y.push(L));
    }
    return t.connect !== !1 && this.#e.appendChild(a), a;
  }
  async mountReady(t = {}) {
    const a = this.mount(t);
    return await J(a.ready, this.timeout, "ready"), a;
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
function rt(p, t) {
  const a = Le(p), s = [...new Set(a.map((d) => d.group))];
  t.describe(`layer A conformance (${p.implementation})`, () => {
    for (const d of s)
      t.describe(d, () => {
        for (const y of a.filter((w) => w.group === d))
          t.it(y.name, () => y.run(), (p.timeout ?? 3e4) * 3);
      });
  });
}
async function it(p, t) {
  const a = [];
  for (const s of Le(p)) {
    const d = Date.now();
    let y;
    try {
      await s.run(), y = { group: s.group, name: s.name, ok: !0, ms: Date.now() - d };
    } catch (w) {
      y = {
        group: s.group,
        name: s.name,
        ok: !1,
        error: w instanceof Error ? `${w.name}: ${w.message}` : String(w),
        ms: Date.now() - d
      };
    }
    a.push(y), t?.(y);
  }
  return a;
}
class Ye {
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
    return _e(this.#t);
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
        this.#d(`${this.#o}: setTextLayer("${t}") ignored: the argument could not be read (${Ge(s)}).`);
      }
  }
  #p(t, a) {
    const s = this.#n.get(t);
    if (!s && this.#n.size >= S.layers) {
      this.#d(
        `${this.#o}: setTextLayer("${t}") ignored: at most ${S.layers} text layers can be added.`
      );
      return;
    }
    let d = 0;
    for (const L of this.#n.values()) L.id !== t && (d += L.items.length);
    const y = ze(t, a, S.items - d);
    if (!y) {
      this.#d(`${this.#o}: setTextLayer("${t}") ignored: the second argument must be an object.`);
      return;
    }
    this.#g(t, y.report), this.#n.set(t, y.layer);
    let w = !1;
    !s && y.hide && (this.#e.add(t), this.#t.has(t) || (w = this.#r("setTextLayer", t))), this.#c({ layers: !0, hidden: w });
  }
  /** removeTextLayer。在れば true。隠した状態の覚えも消す。 */
  remove(t) {
    if (!this.#y("removeTextLayer", t)) return !1;
    const a = this.#n.delete(t), s = this.#t.delete(t);
    return this.#e.add(t), (a || s) && this.#c({ layers: a, hidden: s }), a;
  }
  hide(t) {
    this.#y("hideTextLayer", t) && (this.#e.add(t), !this.#t.has(t) && this.#r("hideTextLayer", t) && this.#c({ layers: !1, hidden: !0 }));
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
      const d = je(t);
      s = d.dropped;
      for (const y of d.ids)
        if (!(this.#e.has(y) || this.#t.has(y))) {
          if (this.#t.size >= S.hiddenIds) {
            s = !0;
            break;
          }
          this.#t.add(y), a = !0;
        }
    } catch {
    }
    s && this.#l("the saved hidden state"), a && (this.#s = !0, this.#c({ layers: !1, hidden: !0 }));
  }
  /** 隠した集まりに足す。上限に達していたら足さず、警告して false。 */
  #r(t, a) {
    return this.#t.size >= S.hiddenIds ? (this.#l(`${t}("${a}")`), !1) : (this.#t.add(a), this.#s = !0, !0);
  }
  /** 上限を超えた警告は、集まりが満杯になって最初に超えたときの 1 回だけ（その後に超えたものは黙って捨てる）。 */
  #u = !1;
  #l(t) {
    this.#u || (this.#u = !0, this.#d(
      `${this.#o}: ${t} ignored: at most ${S.hiddenIds} text layers can be hidden at once (the ones hidden first are kept).`
    ));
  }
  #y(t, a) {
    return Be(a) ? !0 : (this.#d(
      `${this.#o}: ${t}() ignored: the layer id must match ${String(Fe)}.`
    ), !1);
  }
  #g(t, a) {
    const s = [];
    a.malformed > 0 && s.push(`${a.malformed} malformed item(s) dropped`), a.duplicated > 0 && s.push(`${a.duplicated} item(s) with a duplicate id dropped`), a.overLimit > 0 && s.push(
      `${a.overLimit} item(s) over the limit dropped (${S.itemsPerLayer} per layer, ${S.items} in all)`
    ), a.truncated > 0 && s.push(
      `${a.truncated} text(s) cut to ${S.textLength} characters / ${S.textLines} lines`
    ), s.length > 0 && this.#d(`${this.#o}: setTextLayer("${t}"): ${s.join("; ")}.`);
  }
}
function Ge(p) {
  try {
    return p instanceof Error ? p.message : String(p);
  } catch {
    return "error";
  }
}
const U = 20037508342789244e-9, F = (p, t) => [
  p * U / 180,
  Math.log(Math.tan((90 + t) * Math.PI / 360)) / (Math.PI / 180) * (U / 180)
], ae = (p, t) => [
  p / U * 180,
  180 / Math.PI * (2 * Math.atan(Math.exp(t / U * 180 * Math.PI / 180)) - Math.PI / 2)
], ne = (p) => 2 * U / (256 * Math.pow(2, p)), We = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#cfd8e3"/></svg>'
)}`, Ze = [24, 36], ve = (p) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="36" viewBox="0 0 24 36"><path d="M12 35C12 35 1 20 1 12A11 11 0 0 1 23 12C23 20 12 35 12 35Z" fill="${p ? "#d32f2f" : "#2e7d32"}" stroke="#fff" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="#fff"/></svg>`
)}`, Ke = ve(!1), Xe = ve(!0);
function be(p) {
  const t = { ...p };
  return t.lnglat || (t.lnglat = [t.lng ?? t.longitude, t.lat ?? t.latitude]), delete t.lng, delete t.lat, delete t.longitude, delete t.latitude, t;
}
function Me(p) {
  for (const t of p.pois)
    t.id || (t.id = `${p.id}_${p.__nextId++}`), t.namespaceID || (t.namespaceID = `${t.id}`);
}
function ye(p, t, a) {
  const s = Array.isArray(t) ? { pois: t } : t && typeof t == "object" ? { ...t } : {}, d = Array.isArray(s.pois) ? s.pois : [], y = {
    ...s,
    id: p,
    namespaceID: p,
    name: s.name ?? a,
    pois: d.filter((w) => w && typeof w == "object").map((w) => be(w)),
    __nextId: 0
  };
  return Me(y), y;
}
function Qe(p) {
  return typeof p == "string" ? { mapID: p, label: p, isBasemap: !0, thumbnail: We } : p && typeof p == "object" && typeof p.mapID == "string" ? { ...p } : null;
}
class et extends EventTarget {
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
  #r = /* @__PURE__ */ new Map();
  #u;
  /** addLine／addVector で登録した線・面の登録簿（Map の挿入順が一覧の順。置き換えは末尾へ移る）。 */
  #l = /* @__PURE__ */ new Map();
  /** 自動の id の連番（clear では戻さない。Core の __vectorSeq と同じ）。 */
  #y = 0;
  #g = !1;
  /** 文字のレイヤーの登録簿の読み口（要素が渡す。クリックの当たりに使う）。無ければ文字は無い */
  textHost = null;
  /** 視点の連続変化の始まり・止まり（要素が moveStart / moveEnd に変える） */
  onMove = null;
  constructor(t) {
    super(), this.#n = t.element;
    const a = t.values, s = t.appOption;
    this.appid = a.appId ?? s.appid, this.restoreSession = !!(a.restoreSession ?? s.restoreSession);
    const d = a.restore ?? s.restore;
    d ? this.initialRestore = { ...d } : this.restoreSession && (this.initialRestore = this.#b(a.restoreExtensionKeys ?? s.restoreExtensionKeys)), a.mapId !== void 0 && (a.mapId !== this.initialRestore.mapID && delete this.initialRestore.position, this.initialRestore.mapID = a.mapId), a.transparency !== void 0 && (this.initialRestore.transparency = a.transparency), this.waitReady = this.#M(t);
  }
  // ---- 初期化 ----
  #b(t) {
    const a = {};
    try {
      const s = parseInt(localStorage.getItem("epoch") || "0", 10), d = Math.floor(Date.now() / 1e3);
      if (!s || d - s >= 3600) return a;
      if (a.mapID = localStorage.getItem("mapID") || localStorage.getItem("sourceID") || void 0, a.backgroundID = localStorage.getItem("backgroundID") || localStorage.getItem("backID") || void 0, a.position = {
        x: parseFloat(localStorage.getItem("x") || "0"),
        y: parseFloat(localStorage.getItem("y") || "0"),
        zoom: parseFloat(localStorage.getItem("zoom") || "0"),
        rotation: parseFloat(localStorage.getItem("rotation") || "0")
      }, a.transparency = parseFloat(localStorage.getItem("transparency") || "0"), a.hideMarker = parseInt(localStorage.getItem("hideMarker") || "0", 10), a.hideLayer = localStorage.getItem("hideLayer") || void 0, a.hideTextLayer = localStorage.getItem("hideTextLayer") || void 0, Array.isArray(t))
        for (const y of t) {
          if (typeof y != "string" || y in a) continue;
          const w = localStorage.getItem(y);
          w !== null && (a[y] = w);
        }
    } catch {
    }
    return a;
  }
  async #h(t, a) {
    const s = `on${t.split("-").map((y) => y[0].toUpperCase() + y.slice(1)).join("")}`, d = { phaseId: t, appData: this.appData, mapDivDocument: this.#n, core: this.#n };
    try {
      typeof a?.[s] == "function" && await a[s](d);
    } catch (y) {
      this.#i("lifecycle:error", { phaseId: t, error: y });
    }
    this.#i(`lifecycle:${t}`, d);
  }
  async #M(t) {
    const a = t.values.uiHooks ?? t.appOption.uiHooks;
    let s = t.setting;
    if (s === void 0 && this.appid) {
      const L = await fetch(`apps/${this.appid}.json`);
      if (!L.ok) throw new Error(`mock <maplat-app>: failed to load apps/${this.appid}.json (${L.status})`);
      s = await L.json();
    }
    this.appData = { ...await s }, await this.#h("setting-loaded", a), await this.#h("appdata-ready", a), await this.#h("ui-configure", a), await this.#h("core-dom-ready", a), await this.#h("ui-dom-ready", a);
    const y = (Array.isArray(this.appData.sources) ? this.appData.sources : []).map(Qe);
    this.sources = y.filter((L) => !!L && L.usable !== !1), this.#i(
      "sourceLoaded",
      y.map((L) => ({ mapID: L?.mapID ?? null, usable: !!L && L.usable !== !1 }))
    );
    const w = Array.isArray(this.appData.pois) ? this.appData.pois : [];
    if (this.#r.set("main", ye("main", { pois: w, hide: !1 }, this.appData.appName ?? "main")), this.sources.length > 0) {
      const L = this.initialRestore, x = (L.mapID && this.#f(L.mapID) ? L.mapID : void 0) ?? (this.appData.startFrom && this.#f(this.appData.startFrom) ? this.appData.startFrom : void 0) ?? this.sources[this.sources.length - 1].mapID;
      await this.changeMap(x, L);
    }
    await this.#h("core-ready", a), await this.#h("ui-ready", a);
  }
  // ---- 道具 ----
  #i(t, a) {
    this.#g || this.dispatchEvent(new CustomEvent(t, { detail: a }));
  }
  #f(t) {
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
    this.onMove?.("start"), this.#i("changeViewpoint", this.#I()), setTimeout(() => this.onMove?.("end"), 30);
  }
  /** 要素の矩形（大きさが無ければ null） */
  #w() {
    const t = this.#n.getBoundingClientRect();
    return t.width > 0 && t.height > 0 ? t : null;
  }
  pixelToLngLat(t, a) {
    const s = this.#w();
    if (!s) return null;
    const d = ne(this.#a), y = this.#e[0] + (t - s.width / 2) * d, w = this.#e[1] - (a - s.height / 2) * d, [L, x] = ae(y, w);
    return { longitude: L, latitude: x };
  }
  // ---- 旧クラスと同じ 46 のメソッド ----
  handleGPS(t, a) {
    this.#c = !!t, t ? this.#i("gps_request", void 0) : a || this.#i("gps_result", { error: "gps_off" });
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
    const [d, y] = F(t, a), w = ne(this.#a);
    return {
      x: s.left + s.width / 2 + (d - this.#e[0]) / w,
      y: s.top + s.height / 2 - (y - this.#e[1]) / w
    };
  }
  selectMarker(t) {
    this.#u = t;
  }
  unselectMarker() {
    this.#u = void 0;
  }
  getMarker(t) {
    for (const a of this.#r.values()) {
      const s = a.pois.find((d) => d.namespaceID === t || d.id === t);
      if (s) return s;
    }
  }
  updateMarker(t, a, s) {
    const d = this.getMarker(t);
    if (d) {
      if (s)
        for (const y of Object.keys(d)) y !== "id" && y !== "namespaceID" && delete d[y];
      return Object.assign(d, a), t;
    }
  }
  addMarker(t, a = "main") {
    const s = this.#r.get(a);
    if (!s) return;
    const d = be(t);
    return s.pois.push(d), Me(s), this.#x(), d.namespaceID;
  }
  removeMarker(t) {
    for (const a of this.#r.values()) {
      const s = a.pois.findIndex((d) => d.namespaceID === t || d.id === t);
      if (s >= 0) {
        a.pois.splice(s, 1), this.#x();
        return;
      }
    }
  }
  clearMarker(t) {
    for (const a of this.#r.values()) (!t || a.id === t) && (a.pois = []);
    this.#x();
  }
  showAllMarkers() {
    this.requestUpdateState({ hideMarker: 0 });
  }
  hideAllMarkers() {
    this.requestUpdateState({ hideMarker: 1 });
  }
  listPoiLayers(t = !1, a = !1) {
    return [...this.#r.values()].filter(
      (s) => a ? s.pois.length > 0 && (!t || !!s.hide) : !t || !!s.hide
    );
  }
  showPoiLayer(t) {
    const a = this.#r.get(t);
    a && (a.hide = !1), this.#L();
  }
  hidePoiLayer(t) {
    const a = this.#r.get(t);
    a && (a.hide = !0), this.#L();
  }
  getPoiLayer(t) {
    return this.#r.get(t);
  }
  addPoiLayer(t, a) {
    this.#r.has(t) || t === "main" || this.#r.set(t, ye(t, a, t));
  }
  removePoiLayer(t) {
    t !== "main" && this.#r.delete(t);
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
  #v(t, a) {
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
    const d = !this.#t;
    this.#t = s;
    const y = s.homePosition ?? this.appData?.homePosition ?? [139.7, 35.7];
    if (d && (this.#e = F(y[0], y[1]), this.#a = s.defaultZoom ?? this.appData?.defaultZoom ?? 14), a.position && typeof a.position.x == "number" && typeof a.position.y == "number" && (this.#e = [a.position.x, a.position.y], typeof a.position.zoom == "number" && a.position.zoom > 0 && (this.#a = a.position.zoom)), this.requestUpdateState({ mapID: s.mapID }), this.#i("mapChanged", this.getMapMeta(s.mapID)), this.setTransparency(a.transparency ?? this.getTransparency()), a.hideLayer) {
      for (const w of a.hideLayer.split(",")) {
        const L = this.#r.get(w);
        L && (L.hide = !0);
      }
      this.#L();
    }
    return a.hideMarker && this.hideAllMarkers(), this.#x(), this.#m(), Promise.resolve();
  }
  requestUpdateState(t) {
    if (this.stateBuffer = Object.assign(this.stateBuffer, t), this.restoreSession)
      try {
        localStorage.setItem("epoch", `${Math.floor(Date.now() / 1e3)}`);
        for (const [a, s] of Object.entries(t))
          if (a === "position" && s && typeof s == "object")
            for (const [d, y] of Object.entries(s)) localStorage.setItem(d, String(y));
          else
            localStorage.setItem(a, String(s));
      } catch {
      }
    this.#p && clearTimeout(this.#p), this.#p = setTimeout(() => {
      this.#p = void 0, this.#i("updateState", { ...this.stateBuffer });
    }, 50);
  }
  setTransparency(t) {
    this.#d = t, this.requestUpdateState({ transparency: t });
  }
  getTransparency() {
    return this.#d ?? 0;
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
    const d = ne(this.#a), y = !!this.stateBuffer.hideMarker, w = [];
    if (!y) {
      for (const E of this.#r.values())
        if (!E.hide)
          for (const O of E.pois) {
            const k = O.lnglat;
            if (!Array.isArray(k) || !Number.isFinite(k[0]) || !Number.isFinite(k[1])) continue;
            const [P, b] = F(k[0], k[1]), N = s.left + s.width / 2 + (P - this.#e[0]) / d, T = s.top + s.height / 2 - (b - this.#e[1]) / d, r = t - N, e = a - T;
            Math.abs(r) <= Ze[0] / 2 && e <= 0 && e >= -36 && w.push(O);
          }
    }
    if (w.length > 0) {
      this.#i("clickMarker", w[0]), this.#i("clickMarkers", w);
      return;
    }
    const L = this.#T(t, a, s, d);
    if (L) {
      this.#i("clickText", L);
      return;
    }
    const x = this.#e[0] + (t - s.left - s.width / 2) * d, f = this.#e[1] - (a - s.top - s.height / 2) * d;
    this.#i("clickMapXy", [x, f]), this.#i("clickMapMerc", [x, f]);
    const [l, I] = ae(x, f);
    this.#i("clickMap", { longitude: l, latitude: I });
  }
  /**
   * 押した点にある、押せる文字（clickable）の { layer, id }。模擬は文字を描かないので、箱は大きさの見積もり
   * （下端の中央が地点の TEXT_LAYER_STYLE.anchorGap 上・字の幅は 1 字 = 大きさ・上下左右の余白は TEXT_LAYER_STYLE）で当てる。隠している
   * レイヤー・ほかの地図に結んだレイヤー・拡大の範囲の外・x・y の文字（模擬は紙の座標を知らない）は当たらない。
   * 間引きは模擬では行わない（並びが先の文字が先に当たる）。
   */
  #T(t, a, s, d) {
    const y = this.textHost;
    if (!y || !this.#t) return null;
    const w = y.hidden();
    for (const L of y.layers())
      if (!w.has(L.id) && !(L.mapID !== void 0 && L.mapID !== this.#t.mapID) && le(L, this.#a))
        for (const x of L.items) {
          if (!x.clickable || !x.lnglat || x.x !== void 0 || !le(x, this.#a)) continue;
          const [f, l] = F(x.lnglat[0], x.lnglat[1]), I = t - (s.left + s.width / 2 + (f - this.#e[0]) / d), E = a - (s.top + s.height / 2 - (l - this.#e[1]) / d), O = x.text.split(`
`), k = re, P = Math.max(...O.map((N) => Array.from(N).length)) * L.size + k.paddingX * 2, b = O.length * Math.round(L.size * 1.3) + k.paddingY * 2;
          if (Math.abs(I) <= P / 2 && E <= -k.anchorGap && E >= -k.anchorGap - b) return { layer: L.id, id: x.id };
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
    ].map(([d, y]) => this.pixelToLngLat(d, y));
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
    this.#i(t, a);
  }
  /** GPS の状態を中身の都合で変える（handleGPS(false, true) 相当の内部の切替）。 */
  setGpsEnabledInternally(t) {
    this.#c = t, this.#i("gps_result", t ? { lnglat: [0, 0], acc: 10 } : { error: "gps_out_hide" });
  }
  #x() {
    let t = 0;
    for (const a of this.#r.values()) a.hide || (t += a.pois.length);
    this.#i("poi_number", t);
  }
  #L() {
    const t = [...this.#r.values()].filter((a) => a.hide).map((a) => a.id);
    this.requestUpdateState({ hideLayer: t.join(",") });
  }
}
const Ie = /* @__PURE__ */ new WeakMap(), fe = /* @__PURE__ */ new WeakMap();
function B(p) {
  let t = fe.get(p);
  if (!t) {
    const a = new Ye({
      label: `<${p.localName}>`,
      onChange: (s) => {
        s.hidden && se(p)?.requestUpdateState({ hideTextLayer: a.hiddenValue() });
      }
    });
    t = a, fe.set(p, t);
  }
  return t;
}
const ie = /* @__PURE__ */ new WeakMap();
function st(p) {
  return Object.fromEntries([...ie.get(p) ?? []].map(([t, a]) => [t, [...a]]));
}
function se(p) {
  return Ie.get(p)?.() ?? null;
}
function tt(p = {}) {
  const t = p.implementation ?? "core", a = p.version ?? "0.0.0-mock", s = Object.freeze({
    ...we(t),
    ...Object.fromEntries(
      Object.entries(p.features ?? {}).filter(([, x]) => typeof x == "boolean")
    )
  }), d = s["display-mode"] === !0, y = s["text-layer"] === !0;
  class w extends Ue {
    implementation = t;
    version = a;
    #n = [];
    #t = null;
    #e;
    #a = !1;
    #s = null;
    constructor() {
      if (super(), this.addEventListener("pointerdown", (f) => {
        f.pointerType === "mouse" && f.button !== 0 || (this.#s = { pointerId: f.pointerId, x: f.clientX, y: f.clientY, t: f.timeStamp });
      }), this.addEventListener("pointerup", (f) => {
        const l = this.#s;
        if (this.#s = null, !l || l.pointerId !== f.pointerId || Math.hypot(f.clientX - l.x, f.clientY - l.y) >= 9 || f.timeStamp - l.t > 250) return;
        const I = this.currentImplementation();
        I && this.isImplementationReady() && I.tapAt(f.clientX, f.clientY);
      }), typeof this.attachShadow == "function") {
        const f = this.attachShadow({ mode: "closed" }), l = document.createElement("div");
        l.style.cssText = "font:12px system-ui;color:#555;padding:4px;", l.textContent = "maplat-app (mock)", f.appendChild(l), this.#t = l;
      }
      Ie.set(this, () => this.currentImplementation());
    }
    features() {
      return s;
    }
    forwardedEvents() {
      const f = Je.filter((l) => s[l.feature] === !0).map((l) => l.event);
      return f.length > 0 ? [...de, ...f] : de;
    }
    createImplementation(f) {
      const l = new et(f);
      if (l.envelopes = this.#n, y) {
        const I = B(this);
        l.textHost = { layers: () => I.layers, hidden: () => I.hiddenIds() };
      }
      return d && typeof f.values.displayMode == "string" && (l.displayMode = f.values.displayMode), l.onMove = (I) => {
        if (I === "start") {
          this.#e && clearTimeout(this.#e), this.#a || (this.#a = !0, this.dispatchLayerAEvent("moveStart", {}));
          return;
        }
        this.#e && clearTimeout(this.#e), this.#e = setTimeout(() => {
          this.#e = void 0, this.#a && (this.#a = !1, this.dispatchLayerAEvent("moveEnd", this.viewpoint));
        }, 150);
      }, l;
    }
    onImplementationReady(f) {
      if (!y) return;
      const l = B(this);
      l.seed(f.initialRestore.hideTextLayer), l.hasHiddenState && f.requestUpdateState({ hideTextLayer: l.hiddenValue() });
    }
    onImplementationEvent(f, l) {
      f === "mapChanged" && this.#t && (this.#t.textContent = `maplat-app (mock): ${l?.mapID ?? "-"}`);
    }
    onImplementationDetached(f) {
      this.#e && clearTimeout(this.#e), this.#a = !1;
    }
    applyRuntimeChanges(f, l, I) {
      if (d && l.has("displayMode")) {
        const E = I("displayMode", void 0, "maplat");
        E !== f.displayMode && (f.displayMode = E, f.fire("modechange", { mode: E }));
      }
    }
    listMaps() {
      const f = this.currentImplementation();
      return f ? f.sources.map((l) => ({
        mapID: l.mapID,
        label: l.label ?? l.mapID,
        thumbnail: l.thumbnail ?? null,
        isBasemap: !!l.isBasemap,
        isOldMap: !!l.isOldMap,
        isOverlay: !!l.isOverlay,
        hasEnvelope: Array.isArray(l.envelope) && l.envelope.length >= 3,
        cacheEnable: !!l.cacheEnable
      })) : [];
    }
    setEnvelopes(f) {
      this.#n = Array.isArray(f) ? f.map((I) => ({ ...I })) : [];
      const l = this.currentImplementation();
      l && (l.envelopes = this.#n);
    }
    getMapEnvelope(f) {
      const I = this.currentImplementation()?.sources.find((E) => E.mapID === f);
      return !I || !Array.isArray(I.envelope) || I.envelope.length < 3 ? null : I.envelope.map(([E, O]) => ({ longitude: E, latitude: O }));
    }
    getViewExtent() {
      const f = this.currentImplementation();
      return f && this.isImplementationReady() ? f.viewExtent() : null;
    }
    zoomBy(f) {
      this.requireImplementation("zoomBy").zoomBy(f);
    }
    getDefaultPinIcon(f = !1) {
      return f ? Xe : Ke;
    }
  }
  const L = {
    setDisplayMode(x) {
      const f = se(this);
      if (!f)
        throw new DOMException("<maplat-app>.setDisplayMode(): the map is not created yet.", "InvalidStateError");
      return f.displayMode !== x && (f.displayMode = x, f.fire("modechange", { mode: x })), Promise.resolve();
    },
    getDisplayMode() {
      const x = se(this);
      return x ? x.displayMode : null;
    },
    setExtraAttributions(x, f) {
      const l = ie.get(this) ?? /* @__PURE__ */ new Map();
      ie.set(this, l);
      const I = Array.isArray(f) ? f.filter((E) => typeof E == "string") : [];
      I.length > 0 ? l.set(String(x), I) : l.delete(String(x));
    },
    // 文字のレイヤー: 模擬は描かない。登録簿（作り直しても残る）と状態・クリックの当たりだけを真似る
    setTextLayer(x, f) {
      B(this).set(x, f);
    },
    removeTextLayer(x) {
      return B(this).remove(x);
    },
    showTextLayer(x) {
      B(this).show(x);
    },
    hideTextLayer(x) {
      B(this).hide(x);
    },
    listTextLayers() {
      return B(this).list();
    }
  };
  for (const { method: x, feature: f } of xe)
    s[f] === !0 && Object.defineProperty(w.prototype, x, {
      configurable: !0,
      writable: !0,
      value: L[x]
    });
  return w;
}
function ot(p = ge, t = {}) {
  const a = typeof customElements < "u" ? customElements.get(p) : void 0;
  if (a)
    return pe(a, p, "the mock layer A"), a;
  const s = tt(t);
  return pe(s, p, "the mock layer A"), s;
}
export {
  Y as ConformanceError,
  et as MockLayerAApp,
  Le as createLayerAConformanceCases,
  tt as createMockMaplatAppClass,
  ot as defineMockMaplatApp,
  st as getMockExtraAttributions,
  se as getMockLayerAController,
  rt as runLayerAConformance,
  it as runLayerAConformanceInPage
};
//# sourceMappingURL=maplat_core_conformance.js.map
