import { mercToLngLat as m, defaultPinIcon as E, MaplatApp as T } from "./maplat_core.js";
import { formatHiddenTextLayers as g, TEXT_LAYER_LIMITS as d, normalizeTextLayerSpec as x, readHiddenTextLayers as L, isTextLayerId as A, TEXT_LAYER_ID_PATTERN as I, featuresOf as _, ELEMENT_ATTRIBUTES as b, ELEMENT_PROPERTIES as w, MAPLAT_APP_TAG as y } from "./maplat_core_common.js";
import { ELEMENT_ATTRIBUTES as V, ELEMENT_OWN_EVENTS as U, ELEMENT_OWN_METHODS as K, ELEMENT_PROPERTIES as Y, ELEMENT_STARTUP_KEYS as q, LAYER_A_PRO_ATTRIBUTES as F, MAPLAT_APP_EVENTS as W, MAPLAT_APP_METHODS as G, MAPLAT_APP_TAG as X } from "./maplat_core_common.js";
import { defineMaplatAppElementOnce as M, MaplatAppElementBase as S } from "./maplat_core_common.js";
function c(a, e) {
  if (!(a === null || typeof a != "object") && typeof e == "string")
    return Object.hasOwn(a, e) ? a[e] : void 0;
}
class O {
  // Map の挿入順が「足した順」。同じ id の置き換えは位置を変えない
  #s = /* @__PURE__ */ new Map();
  // 隠している id の集まり（レイヤーが在るかどうかと別に持つ）
  #t = /* @__PURE__ */ new Set();
  // 呼び手が直接触れた id（起動時の復元の値より、呼び手の指定を強くする）
  #i = /* @__PURE__ */ new Set();
  #a = !1;
  // 隠した集まりが一度でも空でなくなったか（起動時の復元を含む）。真なら、集まりが空になっても
  // 状態（state.hideTextLayer）には ""（全部戻した）を出す。偽のあいだは、状態にキーを出さない（undefined）
  #o = !1;
  #n;
  #r;
  #e;
  constructor(e = {}) {
    this.#n = e.label ?? "<maplat-app>", this.#r = e.warn ?? ((t) => console.warn(t)), this.#e = e.onChange ?? (() => {
    });
  }
  /** 変化の通知の出し先を差し替える。 */
  setChangeListener(e) {
    this.#e = e;
  }
  /** 足した順のレイヤー（形を確かめて写した値）。 */
  get layers() {
    return [...this.#s.values()];
  }
  /** 隠している id の写し。 */
  hiddenIds() {
    return new Set(this.#t);
  }
  /** state.hideTextLayer の値（「,」でつないだ文字列。空なら ""）。 */
  hiddenValue() {
    return g(this.#t);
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
    return this.#o;
  }
  list() {
    return [...this.#s.values()].map((e) => ({
      id: e.id,
      hide: this.#t.has(e.id),
      ...e.mapID !== void 0 ? { mapID: e.mapID } : {},
      count: e.items.length
    }));
  }
  /**
   * setTextLayer。合わない id・形の合わない引数は警告して無視する（例外にしない。読み取りで例外が出る入力
   * ── 投げる getter・取り消した Proxy など ── も同じ。前の中身は残す）。
   */
  set(e, t) {
    if (this.#h("setTextLayer", e))
      try {
        this.#l(e, t);
      } catch (i) {
        this.#r(`${this.#n}: setTextLayer("${e}") ignored: the argument could not be read (${P(i)}).`);
      }
  }
  #l(e, t) {
    const i = this.#s.get(e);
    if (!i && this.#s.size >= d.layers) {
      this.#r(
        `${this.#n}: setTextLayer("${e}") ignored: at most ${d.layers} text layers can be added.`
      );
      return;
    }
    let s = 0;
    for (const h of this.#s.values()) h.id !== e && (s += h.items.length);
    const n = x(e, t, d.items - s);
    if (!n) {
      this.#r(`${this.#n}: setTextLayer("${e}") ignored: the second argument must be an object.`);
      return;
    }
    this.#m(e, n.report), this.#s.set(e, n.layer);
    let r = !1;
    !i && n.hide && (this.#i.add(e), this.#t.has(e) || (r = this.#p("setTextLayer", e))), this.#e({ layers: !0, hidden: r });
  }
  /** removeTextLayer。在れば true。隠した状態の覚えも消す。 */
  remove(e) {
    if (!this.#h("removeTextLayer", e)) return !1;
    const t = this.#s.delete(e), i = this.#t.delete(e);
    return this.#i.add(e), (t || i) && this.#e({ layers: t, hidden: i }), t;
  }
  hide(e) {
    this.#h("hideTextLayer", e) && (this.#i.add(e), !this.#t.has(e) && this.#p("hideTextLayer", e) && this.#e({ layers: !1, hidden: !0 }));
  }
  show(e) {
    this.#h("showTextLayer", e) && (this.#i.add(e), this.#t.delete(e) && this.#e({ layers: !1, hidden: !0 }));
  }
  /**
   * 起動時の復元の値（restore.hideTextLayer・restoreSession の localStorage）を、隠している id の集まりの
   * 初めの値にする。最初の 1 回だけ（地図を作り直した後は、集まりが今の状態なので読み直さない）。
   * 呼び手が先に触れた id は、呼び手の指定を保つ。
   */
  seed(e) {
    if (this.#a) return;
    this.#a = !0;
    let t = !1, i = !1;
    try {
      const s = L(e);
      i = s.dropped;
      for (const n of s.ids)
        if (!(this.#i.has(n) || this.#t.has(n))) {
          if (this.#t.size >= d.hiddenIds) {
            i = !0;
            break;
          }
          this.#t.add(n), t = !0;
        }
    } catch {
    }
    i && this.#d("the saved hidden state"), t && (this.#o = !0, this.#e({ layers: !1, hidden: !0 }));
  }
  /** 隠した集まりに足す。上限に達していたら足さず、警告して false。 */
  #p(e, t) {
    return this.#t.size >= d.hiddenIds ? (this.#d(`${e}("${t}")`), !1) : (this.#t.add(t), this.#o = !0, !0);
  }
  /** 上限を超えた警告は、集まりが満杯になって最初に超えたときの 1 回だけ（その後に超えたものは黙って捨てる）。 */
  #u = !1;
  #d(e) {
    this.#u || (this.#u = !0, this.#r(
      `${this.#n}: ${e} ignored: at most ${d.hiddenIds} text layers can be hidden at once (the ones hidden first are kept).`
    ));
  }
  #h(e, t) {
    return A(t) ? !0 : (this.#r(
      `${this.#n}: ${e}() ignored: the layer id must match ${String(I)}.`
    ), !1);
  }
  #m(e, t) {
    const i = [];
    t.malformed > 0 && i.push(`${t.malformed} malformed item(s) dropped`), t.duplicated > 0 && i.push(`${t.duplicated} item(s) with a duplicate id dropped`), t.overLimit > 0 && i.push(
      `${t.overLimit} item(s) over the limit dropped (${d.itemsPerLayer} per layer, ${d.items} in all)`
    ), t.truncated > 0 && i.push(
      `${t.truncated} text(s) cut to ${d.textLength} characters / ${d.textLines} lines`
    ), i.length > 0 && this.#r(`${this.#n}: setTextLayer("${e}"): ${i.join("; ")}.`);
  }
}
function P(a) {
  try {
    return a instanceof Error ? a.message : String(a);
  } catch {
    return "error";
  }
}
const R = "1.3.0", $ = Object.freeze(_("core")), u = (a) => Array.isArray(a) && Number.isFinite(a[0]) && Number.isFinite(a[1]);
function D() {
  return typeof matchMedia != "function" ? !1 : matchMedia("(prefers-reduced-motion: reduce)").matches;
}
class C extends S {
  /** 実装の種別。有償版は "core-pro"。 */
  implementation = "core";
  /** 実装の版（@maplat/core の版）。 */
  version = R;
  // 枠線（setEnvelopes）の最後の指定。地図を切り替えたら描き直す
  #s = [];
  #t = 0;
  // 画面の 4 隅の経緯度（changeViewpoint のたびに非同期で求めて控える。getViewExtent は同期）
  #i = null;
  #a = 0;
  #o = null;
  // 足した帰属表記（setExtraAttributions。owner → 値）。地図を作り直しても出し続ける
  #n = /* @__PURE__ */ new Map();
  // 互換モード（旧クラス MaplatApp の読み方・警告に合わせる）。appOption.__maplatCompat = true のときだけ
  #r = !1;
  // 文字のレイヤー（setTextLayer ほか）の登録簿。地図を作る前に足した分も、作り直した後も残る。
  // 描くのは中身（MaplatApp の __textLayer）で、変わるたびに全体の写しを渡し直す
  #e = new O({
    label: `<${y}>`,
    onChange: (e) => this.#p(e)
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
    return e?.cacheHash ? Object.entries(e.cacheHash).map(([t, i]) => ({
      mapID: i.mapID ?? t,
      label: i.label ?? i.mapID ?? t,
      thumbnail: i.thumbnail ?? null,
      isBasemap: !!i.isBasemap?.(),
      isOldMap: !(i.isWmts?.() ?? !0),
      isOverlay: !!i.isWmts?.() && !i.isBasemap?.(),
      hasEnvelope: !!i.envelope,
      cacheEnable: !!e.getMapCacheEnable?.(i.mapID ?? t)
    })) : [];
  }
  /** 地図の範囲（経緯度の多角形。最後の頂点は最初の頂点を繰り返さない）。範囲を持たない地図は null。 */
  getMapEnvelope(e) {
    const i = c(this.currentImplementation()?.cacheHash, e)?.envelope?.geometry?.coordinates?.[0];
    if (!Array.isArray(i) || i.length < 3) return null;
    const s = i.filter(u);
    if (s.length > 1) {
      const [n, r] = [s[0], s[s.length - 1]];
      n[0] === r[0] && n[1] === r[1] && s.pop();
    }
    return s.map((n) => {
      const [r, h] = m(n);
      return { longitude: r, latitude: h };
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
  setExtraAttributions(e, t) {
    const i = String(e), s = Array.isArray(t) ? t.filter((n) => typeof n == "string") : [];
    s.length > 0 ? this.#n.set(i, s) : this.#n.delete(i), this.#l()?.setExtras(i, s);
  }
  /**
   * 文字のレイヤーを足す（機能名 text-layer）。同じ id が在れば中身を丸ごと置き換える（足した順と隠した状態は保つ）。
   * 地図を作る前に呼んでもよい。入力は信頼できない値として写す（形の合わない文字・上限を超えた分は捨て、
   * 呼び出し 1 回につき 1 回だけ件数を警告する。呼び手の値は変えない）。
   */
  setTextLayer(e, t) {
    this.#e.set(e, t);
  }
  /** 文字のレイヤーを外す。在れば true。隠した状態の覚えも消す。 */
  removeTextLayer(e) {
    return this.#e.remove(e);
  }
  showTextLayer(e) {
    this.#e.show(e);
  }
  hideTextLayer(e) {
    this.#e.hide(e);
  }
  /** 文字のレイヤーの一覧（足した順）。地図を作る前でも答える。 */
  listTextLayers() {
    return this.#e.list();
  }
  /** 登録簿の変化を、描く側と状態へ渡す。 */
  #p(e) {
    this.#d(), e.hidden && this.#h();
  }
  /** 今の中身の文字の描画（地図の準備の前・破棄の後は undefined）。 */
  #u() {
    return this.currentImplementation()?.__textLayer;
  }
  #d() {
    const e = this.#u();
    e && (e.setClickHandler((t) => this.dispatchLayerAEvent("clickText", t)), e.setLayers(this.#e.layers, this.#e.hiddenIds()));
  }
  /** 隠している id の集まりを状態（state.hideTextLayer・restoreSession の localStorage）へ出す。 */
  #h() {
    const e = this.currentImplementation();
    !e || !this.isImplementationReady() || e.requestUpdateState({ hideTextLayer: this.#e.hiddenValue() });
  }
  /** 地図の範囲（枠線・塗り）を描く。空配列で消す。地図を切り替えると今の地図の座標で描き直す。 */
  setEnvelopes(e) {
    this.#s = Array.isArray(e) ? e.map((t) => ({ ...t })) : [], this.#c();
  }
  /** 既定のピンの画像（POI にも祖先にも icon が無いマーカーに地図が描く画像。Core の parts/defaultpin*.png）。 */
  getDefaultPinIcon(e = !1) {
    return E(e);
  }
  /** 現在の地図の zoom を delta だけ変える。「動きを減らす」設定のときはアニメーションせず即座に変える。 */
  zoomBy(e) {
    const t = this.requireImplementation("zoomBy").mapObject?.getView?.();
    if (!t) return;
    const i = t.getZoom();
    typeof i == "number" && (typeof t.animate == "function" && !D() ? t.animate({ zoom: i + e, duration: 250 }) : t.setZoom(i + e));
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
    return $;
  }
  /**
   * 互換モードでは、要素の機能系キーの getter が Core の実際の値（設定ファイルから読んだ値を含む）を返す。
   * 通常モードは undefined（基底の既定）を返し、今までどおり属性・起動時の値を返す（挙動を変えない）。
   * 旧クラス互換層の <maplat-ui> は this.#app?.northUp を読むので、地図とコンパスを食い違わせない。
   * Core 固有の読み口はここに置く（element_base.ts は Core-Pro と共有する土台なので、口だけを置く）。
   * 対象は <maplat-app> の属性・プロパティの表にある機能系キー（northUp・homeMarginPixels・noRotate）だけ。
   * tapDuration・tapUIVanish は <maplat-ui> の属性で、互換層が appData から移すのでここには無い。
   */
  implementationKeyValue(e, t) {
    if (!this.#r) return;
    const i = t;
    let s;
    switch (e) {
      case "northUp":
        s = i.mapObject?.northUp;
        break;
      case "homeMarginPixels":
        s = i.mapObject?.homeMarginPixels;
        break;
      case "noRotate":
        s = i.noRotate;
        break;
      default:
        return;
    }
    return s === void 0 ? void 0 : { value: s };
  }
  /** MaplatApp に渡す appOption を組む（個別のキー ＞ appOption ＞ 設定ファイル ＞ 既定値）。 */
  createImplementation(e) {
    const t = { ...e.appOption };
    for (const [s, n] of Object.entries(e.values)) {
      const r = f.get(s);
      r && (t[r] = n);
    }
    t.div = e.element, this.#r = e.appOption?.__maplatCompat === !0, t.__maplatElementMode = e.appOption?.__maplatCompat !== !0, e.setting !== void 0 && (t.setting = e.setting);
    const i = {};
    return e.values.mapId !== void 0 && (i.mapID = e.values.mapId), e.values.transparency !== void 0 && (i.transparency = e.values.transparency), Object.keys(i).length > 0 && (t.__restoreOverride = i), this.createCore(t);
  }
  onImplementationCreated(e) {
    this.#i = null;
  }
  onImplementationReady(e) {
    this.#f(e), this.#s.length > 0 && this.#c();
    const t = this.#l();
    t && this.#n.forEach((i, s) => t.setExtras(s, i)), this.#e.seed(e.initialRestore?.hideTextLayer), this.#d(), this.#e.hasHiddenState && this.#h();
  }
  onImplementationDetached(e) {
    this.#o?.(), this.#o = null, this.#i = null, this.#t++, this.#a++;
  }
  onImplementationEvent(e, t, i) {
    e === "changeViewpoint" && this.#m(i), e === "mapChanged" && this.#s.length > 0 && this.#c();
  }
  onResize(e) {
    e.updateSize?.();
  }
  convertEventDetail(e, t, i) {
    return e === "sourceLoaded" && Array.isArray(t) ? i.sourceLoadedDetail(t) : super.convertEventDetail(e, t, i);
  }
  applyRuntimeChanges(e, t, i) {
    const s = {};
    for (const n of [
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
      if (!t.has(n)) continue;
      const r = f.get(n);
      s[r ?? n] = i(n, r, void 0);
    }
    Object.keys(s).length > 0 && e.applyRuntimeOptions(s);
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
  async #m(e) {
    const t = ++this.#a, i = e, s = i.viewportSize();
    if (!s) return;
    const n = [
      [0, 0],
      [s[0], 0],
      [s[0], s[1]],
      [0, s[1]]
    ];
    try {
      const r = await Promise.all(n.map((h) => i.pixelToMerc(h)));
      if (t !== this.#a || r.some((h) => h === void 0)) return;
      if (!r.every(u)) {
        this.#i = null;
        return;
      }
      this.#i = r.map((h) => {
        const [o, l] = m(h);
        return { longitude: o, latitude: l };
      });
    } catch {
      t === this.#a && (this.#i = null);
    }
  }
  /** setEnvelopes の指定を今の地図に描く（旧 UI の updateEnvelope と同じ規則）。 */
  async #c() {
    const e = ++this.#t, t = this.currentImplementation();
    if (!t || !this.isImplementationReady()) return;
    const i = t.mapObject, s = t.from;
    if (!i || !s) return;
    const n = this.#s, r = await Promise.all(
      n.map(async (h) => {
        const o = c(t.cacheHash, h.mapID);
        if (!o) return null;
        try {
          let l;
          if (h.mapID === s.mapID && typeof o.xy2SysCoord == "function" && o.width && o.height)
            l = [
              [0, 0],
              [o.width, 0],
              [o.width, o.height],
              [0, o.height],
              [0, 0]
            ].map((p) => o.xy2SysCoord(p));
          else {
            const p = o.envelope?.geometry?.coordinates?.[0];
            if (!Array.isArray(p)) return null;
            l = await Promise.all(p.map((v) => s.merc2SysCoordAsync(v)));
          }
          return l.every(u) ? { spec: h, xys: l } : null;
        } catch {
          return null;
        }
      })
    );
    if (!(e !== this.#t || this.currentImplementation() !== t)) {
      i.resetEnvelope();
      for (const h of r) {
        if (!h) continue;
        const { spec: o, xys: l } = h;
        o.stroke && i.setEnvelope(l, {
          color: o.stroke.color,
          width: o.stroke.width ?? 2,
          ...o.stroke.lineDash ? { lineDash: o.stroke.lineDash } : {}
        }), o.fill && i.setFillEnvelope(l, null, { color: o.fill });
      }
    }
  }
  /** moveStart / moveEnd（止まって 150 ms 後に moveEnd）。 */
  #f(e) {
    const t = e.mapObject;
    if (!t?.on) return;
    let i, s = !1;
    const n = () => {
      i && (clearTimeout(i), i = void 0), !s && (s = !0, this.dispatchLayerAEvent("moveStart", {}));
    }, r = () => {
      i && clearTimeout(i), i = setTimeout(() => {
        i = void 0, s && (s = !1, this.dispatchLayerAEvent("moveEnd", this.viewpoint));
      }, 150);
    };
    t.on("movestart", n), t.on("moveend", r), this.#o = () => {
      i && clearTimeout(i), t.un?.("movestart", n), t.un?.("moveend", r);
    };
  }
}
const f = new Map(
  [...b, ...w].filter((a) => a.option).map((a) => [a.prop, a.option])
);
function k(a = y) {
  M(C, a, "@maplat/core/element");
}
k();
export {
  V as ELEMENT_ATTRIBUTES,
  U as ELEMENT_OWN_EVENTS,
  K as ELEMENT_OWN_METHODS,
  Y as ELEMENT_PROPERTIES,
  q as ELEMENT_STARTUP_KEYS,
  F as LAYER_A_PRO_ATTRIBUTES,
  W as MAPLAT_APP_EVENTS,
  G as MAPLAT_APP_METHODS,
  X as MAPLAT_APP_TAG,
  C as MaplatAppElement,
  k as defineMaplatAppElement
};
//# sourceMappingURL=maplat_core_element.js.map
