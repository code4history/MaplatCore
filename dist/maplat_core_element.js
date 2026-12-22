import { mercToLngLat as u, defaultPinIcon as E, MaplatApp as v } from "./maplat_core.js";
import { defineMaplatAppElementOnce as y, MaplatAppElementBase as A } from "./maplat_core_common.js";
import { featuresOf as _, ELEMENT_ATTRIBUTES as T, ELEMENT_PROPERTIES as M, MAPLAT_APP_TAG as I } from "./maplat_core_common.js";
import { ELEMENT_ATTRIBUTES as C, ELEMENT_OWN_EVENTS as N, ELEMENT_OWN_METHODS as k, ELEMENT_PROPERTIES as j, ELEMENT_STARTUP_KEYS as B, LAYER_A_PRO_ATTRIBUTES as z, MAPLAT_APP_EVENTS as K, MAPLAT_APP_METHODS as U, MAPLAT_APP_TAG as V } from "./maplat_core_common.js";
function h(s, e) {
  if (!(s === null || typeof s != "object") && typeof e == "string")
    return Object.hasOwn(s, e) ? s[e] : void 0;
}
const O = "1.3.0", g = Object.freeze(_("core")), c = (s) => Array.isArray(s) && Number.isFinite(s[0]) && Number.isFinite(s[1]);
function P() {
  return typeof matchMedia != "function" ? !1 : matchMedia("(prefers-reduced-motion: reduce)").matches;
}
class b extends A {
  /** 実装の種別。有償版は "core-pro"。 */
  implementation = "core";
  /** 実装の版（@maplat/core の版）。 */
  version = O;
  // 枠線（setEnvelopes）の最後の指定。地図を切り替えたら描き直す
  #t = [];
  #i = 0;
  // 画面の 4 隅の経緯度（changeViewpoint のたびに非同期で求めて控える。getViewExtent は同期）
  #e = null;
  #n = 0;
  #r = null;
  // 足した帰属表記（setExtraAttributions。owner → 値）。地図を作り直しても出し続ける
  #o = /* @__PURE__ */ new Map();
  // 互換モード（旧クラス MaplatApp の読み方・警告に合わせる）。appOption.__maplatCompat = true のときだけ
  #l = !1;
  /**
   * 内部の MaplatApp。
   * @internal 移行期の逃げ道。層 A の公開面に含めない。メジャー版で消す。
   */
  get app() {
    return this.currentImplementation();
  }
  // ---- 新設メソッド ----
  /** 使える地図の一覧（設定ファイルの sources の順）。地図の準備前は []。 */
  listMaps() {
    const e = this.currentImplementation();
    return e?.cacheHash ? Object.entries(e.cacheHash).map(([n, t]) => ({
      mapID: t.mapID ?? n,
      label: t.label ?? t.mapID ?? n,
      thumbnail: t.thumbnail ?? null,
      isBasemap: !!t.isBasemap?.(),
      isOldMap: !(t.isWmts?.() ?? !0),
      isOverlay: !!t.isWmts?.() && !t.isBasemap?.(),
      hasEnvelope: !!t.envelope,
      cacheEnable: !!e.getMapCacheEnable?.(t.mapID ?? n)
    })) : [];
  }
  /** 地図の範囲（経緯度の多角形。最後の頂点は最初の頂点を繰り返さない）。範囲を持たない地図は null。 */
  getMapEnvelope(e) {
    const t = h(this.currentImplementation()?.cacheHash, e)?.envelope?.geometry?.coordinates?.[0];
    if (!Array.isArray(t) || t.length < 3) return null;
    const i = t.filter(c);
    if (i.length > 1) {
      const [r, o] = [i[0], i[i.length - 1]];
      r[0] === o[0] && r[1] === o[1] && i.pop();
    }
    return i.map((r) => {
      const [o, l] = u(r);
      return { longitude: o, latitude: l };
    });
  }
  /**
   * 画面の 4 隅の経緯度（左上・右上・右下・左下）。地図の準備前・変換できないときは null。
   * Core の座標変換は非同期なので、視点が変わるたび（changeViewpoint）に求めて控えた値を返す。
   */
  getViewExtent() {
    return this.#e ? this.#e.map((e) => ({ ...e })) : null;
  }
  /**
   * 表示中の現代の地図（前面・重ね地図・背面のベースマップ）ごとの、提供元の申告の出典
   * （Google の Map Tiles API の著作権・TileJSON の attribution など、提供元のサーバーが返した値）。
   * 値は狭い許可表（sanitizeHtml の profile "iiif"）で洗った HTML。申告の無い地図は載せない。
   * 地図の定義の attr と、ライブラリの既定値（OSM・XYZ などの source の文言）は載せない（attr は getMapMeta で取る）。
   * 地図の準備前は []。
   * 値が変わると、要素から DOM の事象 `attributionChanged`（detail なし・bubbles: true・composed: false）が出る。
   * 層 A の契約の外の Core だけの読み取り（他の実装には無いことがある）。
   */
  get providerAttributions() {
    const e = this.#a();
    return e ? e.providerAttributions : [];
  }
  /** 今の地図の帰属表記の表示（地図の準備前は undefined）。 */
  #a() {
    return this.currentImplementation()?.__attribution;
  }
  /**
   * 地図の帰属表記の欄に、地図のもの以外の帰属表記（位置検索などの提供元のもの）を足す
   * （機能名 attribution-extras）。`owner`（呼ぶ側の名前）ごとに置き換え、空の配列でその `owner` の分を外す。
   * 値は提供元の申告と同じ狭い許可表で洗い、欄のいちばん上の段に 1 つの箱として出す（行数の上限で切る）。
   * 地図を作る前に呼んだ分は、作った後に出る。`providerAttributions`・`attributionChanged` は変わらない。
   */
  setExtraAttributions(e, n) {
    const t = String(e), i = Array.isArray(n) ? n.filter((r) => typeof r == "string") : [];
    i.length > 0 ? this.#o.set(t, i) : this.#o.delete(t), this.#a()?.setExtras(t, i);
  }
  /** 地図の範囲（枠線・塗り）を描く。空配列で消す。地図を切り替えると今の地図の座標で描き直す。 */
  setEnvelopes(e) {
    this.#t = Array.isArray(e) ? e.map((n) => ({ ...n })) : [], this.#s();
  }
  /** 既定のピンの画像（POI にも祖先にも icon が無いマーカーに地図が描く画像。Core の parts/defaultpin*.png）。 */
  getDefaultPinIcon(e = !1) {
    return E(e);
  }
  /** 現在の地図の zoom を delta だけ変える。「動きを減らす」設定のときはアニメーションせず即座に変える。 */
  zoomBy(e) {
    const n = this.requireImplementation("zoomBy").mapObject?.getView?.();
    if (!n) return;
    const t = n.getZoom();
    typeof t == "number" && (typeof n.animate == "function" && !P() ? n.animate({ zoom: t + e, duration: 250 }) : n.setZoom(t + e));
  }
  /**
   * MaplatApp の生成（テスト用の差し替え口）。
   * @internal
   */
  createCore(e) {
    return new v(e);
  }
  // ---- 基底クラスの hook ----
  features() {
    return g;
  }
  /**
   * 互換モードでは、要素の機能系キーの getter が Core の実際の値（設定ファイルから読んだ値を含む）を返す。
   * 通常モードは undefined（基底の既定）を返し、今までどおり属性・起動時の値を返す（挙動を変えない）。
   * 旧クラス互換層の <maplat-ui> は this.#app?.northUp を読むので、地図とコンパスを食い違わせない。
   * Core 固有の読み口はここに置く（element_base.ts は Core-Pro と共有する土台なので、口だけを置く）。
   * 対象は <maplat-app> の属性・プロパティの表にある機能系キー（northUp・homeMarginPixels・noRotate）だけ。
   * tapDuration・tapUIVanish は <maplat-ui> の属性で、互換層が appData から移すのでここには無い。
   */
  implementationKeyValue(e, n) {
    if (!this.#l) return;
    const t = n;
    let i;
    switch (e) {
      case "northUp":
        i = t.mapObject?.northUp;
        break;
      case "homeMarginPixels":
        i = t.mapObject?.homeMarginPixels;
        break;
      case "noRotate":
        i = t.noRotate;
        break;
      default:
        return;
    }
    return i === void 0 ? void 0 : { value: i };
  }
  /** MaplatApp に渡す appOption を組む（個別のキー ＞ appOption ＞ 設定ファイル ＞ 既定値）。 */
  createImplementation(e) {
    const n = { ...e.appOption };
    for (const [i, r] of Object.entries(e.values)) {
      const o = f.get(i);
      o && (n[o] = r);
    }
    n.div = e.element, this.#l = e.appOption?.__maplatCompat === !0, n.__maplatElementMode = e.appOption?.__maplatCompat !== !0, e.setting !== void 0 && (n.setting = e.setting);
    const t = {};
    return e.values.mapId !== void 0 && (t.mapID = e.values.mapId), e.values.transparency !== void 0 && (t.transparency = e.values.transparency), Object.keys(t).length > 0 && (n.__restoreOverride = t), this.createCore(n);
  }
  onImplementationCreated(e) {
    this.#e = null;
  }
  onImplementationReady(e) {
    this.#m(e), this.#t.length > 0 && this.#s();
    const n = this.#a();
    n && this.#o.forEach((t, i) => n.setExtras(i, t));
  }
  onImplementationDetached(e) {
    this.#r?.(), this.#r = null, this.#e = null, this.#i++, this.#n++;
  }
  onImplementationEvent(e, n, t) {
    e === "changeViewpoint" && this.#p(t), e === "mapChanged" && this.#t.length > 0 && this.#s();
  }
  onResize(e) {
    e.updateSize?.();
  }
  convertEventDetail(e, n, t) {
    return e === "sourceLoaded" && Array.isArray(n) ? t.sourceLoadedDetail(n) : super.convertEventDetail(e, n, t);
  }
  applyRuntimeChanges(e, n, t) {
    const i = {};
    for (const r of [
      "northUp",
      "homeMarginPixels",
      "debug",
      "icon",
      "selectedIcon",
      "hideOutsidePois",
      "poiTemplate",
      "poiStyle",
      "iconTemplate"
    ]) {
      if (!n.has(r)) continue;
      const o = f.get(r);
      i[o ?? r] = t(r, o, void 0);
    }
    Object.keys(i).length > 0 && e.applyRuntimeOptions(i);
  }
  /** 中心の目印。既定で表示。no-center-marker で消し、center-marker-src で画像を差し替える。 */
  applyDomKeys() {
    const e = this.currentImplementation();
    e && e.setCenterMarker({
      hidden: this.readKey("noCenterMarker") === !0,
      src: this.readKey("centerMarkerSrc") ?? null
    });
  }
  // ---- 内部 ----
  /**
   * 画面の 4 隅を今の地図の座標 → merc → 経緯度にして控える。
   * 4 隅の作り方・大きさの点検・undefined（据え置き）/null（消す）の意味づけはここに残す。
   */
  async #p(e) {
    const n = ++this.#n, t = e, i = t.viewportSize();
    if (!i) return;
    const r = [
      [0, 0],
      [i[0], 0],
      [i[0], i[1]],
      [0, i[1]]
    ];
    try {
      const o = await Promise.all(r.map((l) => t.pixelToMerc(l)));
      if (n !== this.#n || o.some((l) => l === void 0)) return;
      if (!o.every(c)) {
        this.#e = null;
        return;
      }
      this.#e = o.map((l) => {
        const [a, p] = u(l);
        return { longitude: a, latitude: p };
      });
    } catch {
      n === this.#n && (this.#e = null);
    }
  }
  /** setEnvelopes の指定を今の地図に描く（旧 UI の updateEnvelope と同じ規則）。 */
  async #s() {
    const e = ++this.#i, n = this.currentImplementation();
    if (!n || !this.isImplementationReady()) return;
    const t = n.mapObject, i = n.from;
    if (!t || !i) return;
    const r = this.#t, o = await Promise.all(
      r.map(async (l) => {
        const a = h(n.cacheHash, l.mapID);
        if (!a) return null;
        try {
          let p;
          if (l.mapID === i.mapID && typeof a.xy2SysCoord == "function" && a.width && a.height)
            p = [
              [0, 0],
              [a.width, 0],
              [a.width, a.height],
              [0, a.height],
              [0, 0]
            ].map((m) => a.xy2SysCoord(m));
          else {
            const m = a.envelope?.geometry?.coordinates?.[0];
            if (!Array.isArray(m)) return null;
            p = await Promise.all(m.map((d) => i.merc2SysCoordAsync(d)));
          }
          return p.every(c) ? { spec: l, xys: p } : null;
        } catch {
          return null;
        }
      })
    );
    if (!(e !== this.#i || this.currentImplementation() !== n)) {
      t.resetEnvelope();
      for (const l of o) {
        if (!l) continue;
        const { spec: a, xys: p } = l;
        a.stroke && t.setEnvelope(p, {
          color: a.stroke.color,
          width: a.stroke.width ?? 2,
          ...a.stroke.lineDash ? { lineDash: a.stroke.lineDash } : {}
        }), a.fill && t.setFillEnvelope(p, null, { color: a.fill });
      }
    }
  }
  /** moveStart / moveEnd（止まって 150 ms 後に moveEnd）。 */
  #m(e) {
    const n = e.mapObject;
    if (!n?.on) return;
    let t, i = !1;
    const r = () => {
      t && (clearTimeout(t), t = void 0), !i && (i = !0, this.dispatchLayerAEvent("moveStart", {}));
    }, o = () => {
      t && clearTimeout(t), t = setTimeout(() => {
        t = void 0, i && (i = !1, this.dispatchLayerAEvent("moveEnd", this.viewpoint));
      }, 150);
    };
    n.on("movestart", r), n.on("moveend", o), this.#r = () => {
      t && clearTimeout(t), n.un?.("movestart", r), n.un?.("moveend", o);
    };
  }
}
const f = new Map(
  [...T, ...M].filter((s) => s.option).map((s) => [s.prop, s.option])
);
function w(s = I) {
  y(b, s, "@maplat/core/element");
}
w();
export {
  C as ELEMENT_ATTRIBUTES,
  N as ELEMENT_OWN_EVENTS,
  k as ELEMENT_OWN_METHODS,
  j as ELEMENT_PROPERTIES,
  B as ELEMENT_STARTUP_KEYS,
  z as LAYER_A_PRO_ATTRIBUTES,
  K as MAPLAT_APP_EVENTS,
  U as MAPLAT_APP_METHODS,
  V as MAPLAT_APP_TAG,
  b as MaplatAppElement,
  w as defineMaplatAppElement
};
//# sourceMappingURL=maplat_core_element.js.map
