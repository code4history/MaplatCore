// アニメーションする POI のピン（機能 icon-animation）の時計。
// 「動かしてよいか」を決める 1 か所で、Core も有償版もこれを使う（止める条件を 2 つ書かない）。
//
// 時計は、次の全部が真のときだけ回る。1 つでも偽なら requestAnimationFrame を頼まない（費用 0）:
//   - active() が真: 動かすべきピンが画面の範囲に 1 件以上在り、要素が文書につながって大きさを持つ（呼び手が答える）
//   - ページが見えている（document.visibilityState === "visible"）
//   - 「動きを減らす」設定（prefers-reduced-motion: reduce）でない
// 回っている間も、描き直しを頼む（render）のは段が替わったときだけ（1 秒 20 回まで）。
// 見直す契機は、呼び手が refresh() を呼ぶ（ピンの入れ替え・移動の終わり・要素の付け外し・大きさの変化）か、
// 時計自身が拾う（visibilitychange・matchMedia の change）。
//
// 依存は element_contract だけ（OpenLayers を引き込まない。@maplat/core/common から公開する）。
import { iconAnimationStep } from "./element_contract";

/** 「動きを減らす」設定（prefers-reduced-motion: reduce）なら true。matchMedia の無い環境（テスト・SSR）では false。 */
export function prefersReducedMotion(): boolean {
  if (typeof matchMedia !== "function") return false;
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * 時計の入力。active: 動かすべきピンが画面の範囲に在り、要素が文書につながって大きさを持つか。
 * render: 描き直しを頼む（段が替わったとき・「動きを減らす」設定が変わったとき）。now: 時刻（ms。既定は performance.now()）。
 */
export interface IconAnimationClockOptions {
  active(): boolean;
  render(): void;
  now?(): number;
}

/**
 * 動かしてよいかを決める時計。step: いまの段（描く側が読む）。still: 「動きを減らす」設定か（最初に読んだときから変化を追う）。
 * running: 回っているか。refresh(): 条件を見直して回す・止めるを決める。監視（visibilitychange・matchMedia）は、最初に要るときに 1 度だけ始める。
 */
export class IconAnimationClock {
  readonly #options: IconAnimationClockOptions;
  #step = 0;
  #reduced = false;
  #raf: number | undefined;
  #started = false;
  #disposed = false;
  #media: MediaQueryList | undefined;

  constructor(options: IconAnimationClockOptions) {
    this.#options = options;
  }

  get step(): number {
    return this.#step;
  }

  get still(): boolean {
    this.#listen();
    return this.#reduced;
  }

  get running(): boolean {
    return this.#raf !== undefined;
  }

  refresh(): void {
    if (this.#disposed) return;
    this.#listen();
    if (this.#shouldRun()) this.#start();
    else this.#stop();
  }

  dispose(): void {
    this.#disposed = true;
    this.#stop();
    if (typeof document !== "undefined") document.removeEventListener("visibilitychange", this.#onVisibility);
    this.#media?.removeEventListener?.("change", this.#onMedia);
    this.#media = undefined;
  }

  #shouldRun(): boolean {
    if (this.#reduced) return false;
    if (typeof document !== "undefined" && document.visibilityState === "hidden") return false;
    return this.#options.active();
  }

  #listen(): void {
    if (this.#started || this.#disposed) return;
    this.#started = true;
    if (typeof document !== "undefined") document.addEventListener("visibilitychange", this.#onVisibility);
    if (typeof matchMedia === "function") {
      this.#media = matchMedia("(prefers-reduced-motion: reduce)");
      this.#reduced = this.#media.matches;
      this.#media.addEventListener?.("change", this.#onMedia);
    }
  }

  readonly #onVisibility = (): void => this.refresh();

  readonly #onMedia = (): void => {
    const reduced = !!this.#media?.matches;
    if (reduced === this.#reduced) return;
    this.#reduced = reduced;
    // 止まった姿（動きを減らす）か動く姿かへ、その場で描き直す
    this.#options.render();
    this.refresh();
  };

  #start(): void {
    if (this.#raf !== undefined || typeof requestAnimationFrame !== "function") return;
    this.#tick(true);
  }

  #stop(): void {
    if (this.#raf === undefined) return;
    cancelAnimationFrame(this.#raf);
    this.#raf = undefined;
  }

  #tick = (first = false): void => {
    this.#raf = undefined;
    if (this.#disposed) return;
    // 次の requestAnimationFrame を先に頼む（render の中から refresh が呼ばれても、二重に始めず、止める指示が効く）
    this.#raf = requestAnimationFrame(() => this.#tick());
    const now = this.#options.now ? this.#options.now() : typeof performance !== "undefined" ? performance.now() : Date.now();
    const step = iconAnimationStep(now);
    // 回り始めの 1 回目は、止まっている間に古くなった姿を描き直す
    if (step !== this.#step || first) {
      this.#step = step;
      this.#options.render();
    }
  };
}
