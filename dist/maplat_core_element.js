import { mercToLngLat as d, defaultPinIcon as E, MaplatApp as T } from "./maplat_core.js";
import { formatHiddenTextLayers as g, TEXT_LAYER_LIMITS as p, normalizeTextLayerSpec as x, parseHiddenTextLayers as L, isTextLayerId as A, TEXT_LAYER_ID_PATTERN as _, featuresOf as I, ELEMENT_ATTRIBUTES as M, ELEMENT_PROPERTIES as w, MAPLAT_APP_TAG as y } from "./maplat_core_common.js";
import { ELEMENT_ATTRIBUTES as H, ELEMENT_OWN_EVENTS as V, ELEMENT_OWN_METHODS as U, ELEMENT_PROPERTIES as K, ELEMENT_STARTUP_KEYS as Y, LAYER_A_PRO_ATTRIBUTES as q, MAPLAT_APP_EVENTS as F, MAPLAT_APP_METHODS as W, MAPLAT_APP_TAG as G } from "./maplat_core_common.js";
import { defineMaplatAppElementOnce as b, MaplatAppElementBase as O } from "./maplat_core_common.js";
function c(o, e) {
  if (!(o === null || typeof o != "object") && typeof e == "string")
    return Object.hasOwn(o, e) ? o[e] : void 0;
}
class P {
  // Map の挿入順が「足した順」。同じ id の置き換えは位置を変えない
  #n = /* @__PURE__ */ new Map();
  // 隠している id の集まり（レイヤーが在るかどうかと別に持つ）
  #e = /* @__PURE__ */ new Set();
  // 呼び手が直接触れた id（起動時の復元の値より、呼び手の指定を強くする）
  #i = /* @__PURE__ */ new Set();
  #o = !1;
  #r;
  #a;
  #s;
  constructor(e = {}) {
    this.#r = e.label ?? "<maplat-app>", this.#a = e.warn ?? ((i) => console.warn(i)), this.#s = e.onChange ?? (() => {
    });
  }
  /** 変化の通知の出し先を差し替える。 */
  setChangeListener(e) {
    this.#s = e;
  }
  /** 足した順のレイヤー（形を確かめて写した値）。 */
  get layers() {
    return [...this.#n.values()];
  }
  /** 隠している id の写し。 */
  hiddenIds() {
    return new Set(this.#e);
  }
  /** state.hideTextLayer の値（「,」でつないだ文字列。空なら ""）。 */
  hiddenValue() {
    return g(this.#e);
  }
  /** 隠している id が 1 つでも在るか。 */
  get hasHidden() {
    return this.#e.size > 0;
  }
  list() {
    return [...this.#n.values()].map((e) => ({
      id: e.id,
      hide: this.#e.has(e.id),
      ...e.mapID !== void 0 ? { mapID: e.mapID } : {},
      count: e.items.length
    }));
  }
  /** setTextLayer。合わない id・形の合わない引数は警告して無視する（例外にしない）。 */
  set(e, i) {
    if (!this.#t("setTextLayer", e)) return;
    const t = this.#n.get(e);
    if (!t && this.#n.size >= p.layers) {
      this.#a(
        `${this.#r}: setTextLayer("${e}") ignored: at most ${p.layers} text layers can be added.`
      );
      return;
    }
    let n = 0;
    for (const l of this.#n.values()) l.id !== e && (n += l.items.length);
    const s = x(e, i, p.items - n);
    if (!s) {
      this.#a(`${this.#r}: setTextLayer("${e}") ignored: the second argument must be an object.`);
      return;
    }
    this.#l(e, s.report), this.#n.set(e, s.layer);
    let r = !1;
    !t && s.hide && (this.#i.add(e), this.#e.has(e) || (this.#e.add(e), r = !0)), this.#s({ layers: !0, hidden: r });
  }
  /** removeTextLayer。在れば true。隠した状態の覚えも消す。 */
  remove(e) {
    if (!this.#t("removeTextLayer", e)) return !1;
    const i = this.#n.delete(e), t = this.#e.delete(e);
    return this.#i.add(e), (i || t) && this.#s({ layers: i, hidden: t }), i;
  }
  hide(e) {
    this.#t("hideTextLayer", e) && (this.#i.add(e), !this.#e.has(e) && (this.#e.add(e), this.#s({ layers: !1, hidden: !0 })));
  }
  show(e) {
    this.#t("showTextLayer", e) && (this.#i.add(e), this.#e.delete(e) && this.#s({ layers: !1, hidden: !0 }));
  }
  /**
   * 起動時の復元の値（restore.hideTextLayer・restoreSession の localStorage）を、隠している id の集まりの
   * 初めの値にする。最初の 1 回だけ（地図を作り直した後は、集まりが今の状態なので読み直さない）。
   * 呼び手が先に触れた id は、呼び手の指定を保つ。
   */
  seed(e) {
    if (this.#o) return;
    this.#o = !0;
    let i = !1;
    for (const t of L(e))
      this.#i.has(t) || this.#e.has(t) || (this.#e.add(t), i = !0);
    i && this.#s({ layers: !1, hidden: !0 });
  }
  #t(e, i) {
    return A(i) ? !0 : (this.#a(
      `${this.#r}: ${e}() ignored: the layer id must match ${String(_)}.`
    ), !1);
  }
  #l(e, i) {
    const t = [];
    i.malformed > 0 && t.push(`${i.malformed} malformed item(s) dropped`), i.overLimit > 0 && t.push(
      `${i.overLimit} item(s) over the limit dropped (${p.itemsPerLayer} per layer, ${p.items} in all)`
    ), i.truncated > 0 && t.push(
      `${i.truncated} text(s) cut to ${p.textLength} characters / ${p.textLines} lines`
    ), t.length > 0 && this.#a(`${this.#r}: setTextLayer("${e}"): ${t.join("; ")}.`);
  }
}
const S = "1.3.0", R = Object.freeze(I("core")), u = (o) => Array.isArray(o) && Number.isFinite(o[0]) && Number.isFinite(o[1]);
function D() {
  return typeof matchMedia != "function" ? !1 : matchMedia("(prefers-reduced-motion: reduce)").matches;
}
class C extends O {
  /** 実装の種別。有償版は "core-pro"。 */
  implementation = "core";
  /** 実装の版（@maplat/core の版）。 */
  version = S;
  // 枠線（setEnvelopes）の最後の指定。地図を切り替えたら描き直す
  #n = [];
  #e = 0;
  // 画面の 4 隅の経緯度（changeViewpoint のたびに非同期で求めて控える。getViewExtent は同期）
  #i = null;
  #o = 0;
  #r = null;
  // 足した帰属表記（setExtraAttributions。owner → 値）。地図を作り直しても出し続ける
  #a = /* @__PURE__ */ new Map();
  // 互換モード（旧クラス MaplatApp の読み方・警告に合わせる）。appOption.__maplatCompat = true のときだけ
  #s = !1;
  // 文字のレイヤー（setTextLayer ほか）の登録簿。地図を作る前に足した分も、作り直した後も残る。
  // 描くのは中身（MaplatApp の __textLayer）で、変わるたびに全体の写しを渡し直す
  #t = new P({
    label: `<${y}>`,
    onChange: (e) => this.#u(e)
  });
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
    return e?.cacheHash ? Object.entries(e.cacheHash).map(([i, t]) => ({
      mapID: t.mapID ?? i,
      label: t.label ?? t.mapID ?? i,
      thumbnail: t.thumbnail ?? null,
      isBasemap: !!t.isBasemap?.(),
      isOldMap: !(t.isWmts?.() ?? !0),
      isOverlay: !!t.isWmts?.() && !t.isBasemap?.(),
      hasEnvelope: !!t.envelope,
      cacheEnable: !!e.getMapCacheEnable?.(t.mapID ?? i)
    })) : [];
  }
  /** 地図の範囲（経緯度の多角形。最後の頂点は最初の頂点を繰り返さない）。範囲を持たない地図は null。 */
  getMapEnvelope(e) {
    const t = c(this.currentImplementation()?.cacheHash, e)?.envelope?.geometry?.coordinates?.[0];
    if (!Array.isArray(t) || t.length < 3) return null;
    const n = t.filter(u);
    if (n.length > 1) {
      const [s, r] = [n[0], n[n.length - 1]];
      s[0] === r[0] && s[1] === r[1] && n.pop();
    }
    return n.map((s) => {
      const [r, l] = d(s);
      return { longitude: r, latitude: l };
    });
  }
  /**
   * 画面の 4 隅の経緯度（左上・右上・右下・左下）。地図の準備前・変換できないときは null。
   * Core の座標変換は非同期なので、視点が変わるたび（changeViewpoint）に求めて控えた値を返す。
   */
  getViewExtent() {
    return this.#i ? this.#i.map((e) => ({ ...e })) : null;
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
    const e = this.#l();
    return e ? e.providerAttributions : [];
  }
  /** 今の地図の帰属表記の表示（地図の準備前は undefined）。 */
  #l() {
    return this.currentImplementation()?.__attribution;
  }
  /**
   * 地図の帰属表記の欄に、地図のもの以外の帰属表記（位置検索などの提供元のもの）を足す
   * （機能名 attribution-extras）。`owner`（呼ぶ側の名前）ごとに置き換え、空の配列でその `owner` の分を外す。
   * 値は提供元の申告と同じ狭い許可表で洗い、欄のいちばん上の段に 1 つの箱として出す（行数の上限で切る）。
   * 地図を作る前に呼んだ分は、作った後に出る。`providerAttributions`・`attributionChanged` は変わらない。
   */
  setExtraAttributions(e, i) {
    const t = String(e), n = Array.isArray(i) ? i.filter((s) => typeof s == "string") : [];
    n.length > 0 ? this.#a.set(t, n) : this.#a.delete(t), this.#l()?.setExtras(t, n);
  }
  /**
   * 文字のレイヤーを足す（機能名 text-layer）。同じ id が在れば中身を丸ごと置き換える（足した順と隠した状態は保つ）。
   * 地図を作る前に呼んでもよい。入力は信頼できない値として写す（形の合わない文字・上限を超えた分は捨て、
   * 呼び出し 1 回につき 1 回だけ件数を警告する。呼び手の値は変えない）。
   */
  setTextLayer(e, i) {
    this.#t.set(e, i);
  }
  /** 文字のレイヤーを外す。在れば true。隠した状態の覚えも消す。 */
  removeTextLayer(e) {
    return this.#t.remove(e);
  }
  showTextLayer(e) {
    this.#t.show(e);
  }
  hideTextLayer(e) {
    this.#t.hide(e);
  }
  /** 文字のレイヤーの一覧（足した順）。地図を作る前でも答える。 */
  listTextLayers() {
    return this.#t.list();
  }
  /** 登録簿の変化を、描く側と状態へ渡す。 */
  #u(e) {
    this.#p(), e.hidden && this.#m();
  }
  /** 今の中身の文字の描画（地図の準備の前・破棄の後は undefined）。 */
  #d() {
    return this.currentImplementation()?.__textLayer;
  }
  #p() {
    this.#d()?.setLayers(this.#t.layers, this.#t.hiddenIds());
  }
  /** 隠している id の集まりを状態（state.hideTextLayer・restoreSession の localStorage）へ出す。 */
  #m() {
    const e = this.currentImplementation();
    !e || !this.isImplementationReady() || e.requestUpdateState({ hideTextLayer: this.#t.hiddenValue() });
  }
  /** 地図の範囲（枠線・塗り）を描く。空配列で消す。地図を切り替えると今の地図の座標で描き直す。 */
  setEnvelopes(e) {
    this.#n = Array.isArray(e) ? e.map((i) => ({ ...i })) : [], this.#h();
  }
  /** 既定のピンの画像（POI にも祖先にも icon が無いマーカーに地図が描く画像。Core の parts/defaultpin*.png）。 */
  getDefaultPinIcon(e = !1) {
    return E(e);
  }
  /** 現在の地図の zoom を delta だけ変える。「動きを減らす」設定のときはアニメーションせず即座に変える。 */
  zoomBy(e) {
    const i = this.requireImplementation("zoomBy").mapObject?.getView?.();
    if (!i) return;
    const t = i.getZoom();
    typeof t == "number" && (typeof i.animate == "function" && !D() ? i.animate({ zoom: t + e, duration: 250 }) : i.setZoom(t + e));
  }
  /**
   * MaplatApp の生成（テスト用の差し替え口）。
   * @internal
   */
  createCore(e) {
    return new T(e);
  }
  // ---- 基底クラスの hook ----
  features() {
    return R;
  }
  /**
   * 互換モードでは、要素の機能系キーの getter が Core の実際の値（設定ファイルから読んだ値を含む）を返す。
   * 通常モードは undefined（基底の既定）を返し、今までどおり属性・起動時の値を返す（挙動を変えない）。
   * 旧クラス互換層の <maplat-ui> は this.#app?.northUp を読むので、地図とコンパスを食い違わせない。
   * Core 固有の読み口はここに置く（element_base.ts は Core-Pro と共有する土台なので、口だけを置く）。
   * 対象は <maplat-app> の属性・プロパティの表にある機能系キー（northUp・homeMarginPixels・noRotate）だけ。
   * tapDuration・tapUIVanish は <maplat-ui> の属性で、互換層が appData から移すのでここには無い。
   */
  implementationKeyValue(e, i) {
    if (!this.#s) return;
    const t = i;
    let n;
    switch (e) {
      case "northUp":
        n = t.mapObject?.northUp;
        break;
      case "homeMarginPixels":
        n = t.mapObject?.homeMarginPixels;
        break;
      case "noRotate":
        n = t.noRotate;
        break;
      default:
        return;
    }
    return n === void 0 ? void 0 : { value: n };
  }
  /** MaplatApp に渡す appOption を組む（個別のキー ＞ appOption ＞ 設定ファイル ＞ 既定値）。 */
  createImplementation(e) {
    const i = { ...e.appOption };
    for (const [n, s] of Object.entries(e.values)) {
      const r = f.get(n);
      r && (i[r] = s);
    }
    i.div = e.element, this.#s = e.appOption?.__maplatCompat === !0, i.__maplatElementMode = e.appOption?.__maplatCompat !== !0, e.setting !== void 0 && (i.setting = e.setting);
    const t = {};
    return e.values.mapId !== void 0 && (t.mapID = e.values.mapId), e.values.transparency !== void 0 && (t.transparency = e.values.transparency), Object.keys(t).length > 0 && (i.__restoreOverride = t), this.createCore(i);
  }
  onImplementationCreated(e) {
    this.#i = null;
  }
  onImplementationReady(e) {
    this.#f(e), this.#n.length > 0 && this.#h();
    const i = this.#l();
    i && this.#a.forEach((t, n) => i.setExtras(n, t)), this.#t.seed(e.initialRestore?.hideTextLayer), this.#p(), this.#t.hasHidden && this.#m();
  }
  onImplementationDetached(e) {
    this.#r?.(), this.#r = null, this.#i = null, this.#e++, this.#o++;
  }
  onImplementationEvent(e, i, t) {
    e === "changeViewpoint" && this.#c(t), e === "mapChanged" && this.#n.length > 0 && this.#h();
  }
  onResize(e) {
    e.updateSize?.();
  }
  convertEventDetail(e, i, t) {
    return e === "sourceLoaded" && Array.isArray(i) ? t.sourceLoadedDetail(i) : super.convertEventDetail(e, i, t);
  }
  applyRuntimeChanges(e, i, t) {
    const n = {};
    for (const s of [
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
      if (!i.has(s)) continue;
      const r = f.get(s);
      n[r ?? s] = t(s, r, void 0);
    }
    Object.keys(n).length > 0 && e.applyRuntimeOptions(n);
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
  async #c(e) {
    const i = ++this.#o, t = e, n = t.viewportSize();
    if (!n) return;
    const s = [
      [0, 0],
      [n[0], 0],
      [n[0], n[1]],
      [0, n[1]]
    ];
    try {
      const r = await Promise.all(s.map((l) => t.pixelToMerc(l)));
      if (i !== this.#o || r.some((l) => l === void 0)) return;
      if (!r.every(u)) {
        this.#i = null;
        return;
      }
      this.#i = r.map((l) => {
        const [a, h] = d(l);
        return { longitude: a, latitude: h };
      });
    } catch {
      i === this.#o && (this.#i = null);
    }
  }
  /** setEnvelopes の指定を今の地図に描く（旧 UI の updateEnvelope と同じ規則）。 */
  async #h() {
    const e = ++this.#e, i = this.currentImplementation();
    if (!i || !this.isImplementationReady()) return;
    const t = i.mapObject, n = i.from;
    if (!t || !n) return;
    const s = this.#n, r = await Promise.all(
      s.map(async (l) => {
        const a = c(i.cacheHash, l.mapID);
        if (!a) return null;
        try {
          let h;
          if (l.mapID === n.mapID && typeof a.xy2SysCoord == "function" && a.width && a.height)
            h = [
              [0, 0],
              [a.width, 0],
              [a.width, a.height],
              [0, a.height],
              [0, 0]
            ].map((m) => a.xy2SysCoord(m));
          else {
            const m = a.envelope?.geometry?.coordinates?.[0];
            if (!Array.isArray(m)) return null;
            h = await Promise.all(m.map((v) => n.merc2SysCoordAsync(v)));
          }
          return h.every(u) ? { spec: l, xys: h } : null;
        } catch {
          return null;
        }
      })
    );
    if (!(e !== this.#e || this.currentImplementation() !== i)) {
      t.resetEnvelope();
      for (const l of r) {
        if (!l) continue;
        const { spec: a, xys: h } = l;
        a.stroke && t.setEnvelope(h, {
          color: a.stroke.color,
          width: a.stroke.width ?? 2,
          ...a.stroke.lineDash ? { lineDash: a.stroke.lineDash } : {}
        }), a.fill && t.setFillEnvelope(h, null, { color: a.fill });
      }
    }
  }
  /** moveStart / moveEnd（止まって 150 ms 後に moveEnd）。 */
  #f(e) {
    const i = e.mapObject;
    if (!i?.on) return;
    let t, n = !1;
    const s = () => {
      t && (clearTimeout(t), t = void 0), !n && (n = !0, this.dispatchLayerAEvent("moveStart", {}));
    }, r = () => {
      t && clearTimeout(t), t = setTimeout(() => {
        t = void 0, n && (n = !1, this.dispatchLayerAEvent("moveEnd", this.viewpoint));
      }, 150);
    };
    i.on("movestart", s), i.on("moveend", r), this.#r = () => {
      t && clearTimeout(t), i.un?.("movestart", s), i.un?.("moveend", r);
    };
  }
}
const f = new Map(
  [...M, ...w].filter((o) => o.option).map((o) => [o.prop, o.option])
);
function $(o = y) {
  b(C, o, "@maplat/core/element");
}
$();
export {
  H as ELEMENT_ATTRIBUTES,
  V as ELEMENT_OWN_EVENTS,
  U as ELEMENT_OWN_METHODS,
  K as ELEMENT_PROPERTIES,
  Y as ELEMENT_STARTUP_KEYS,
  q as LAYER_A_PRO_ATTRIBUTES,
  F as MAPLAT_APP_EVENTS,
  W as MAPLAT_APP_METHODS,
  G as MAPLAT_APP_TAG,
  C as MaplatAppElement,
  $ as defineMaplatAppElement
};
//# sourceMappingURL=maplat_core_element.js.map
