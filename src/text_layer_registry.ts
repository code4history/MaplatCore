// 文字のレイヤー（機能 text-layer）の登録簿。要素（Core の <maplat-app>・模擬の層 A）が 1 つずつ持つ。
//
// レイヤーの写しと、隠している id の集まりを持つ。どちらも**地図（中身）より長く生きる**: 地図を作る前に
// 足した分も、地図を作り直した（要素を外して付け直した）後の分も、ここに残る。中身（描く側）へは、変わるたびに
// 全体の写しを渡し直す。要素から外へは出さない（要素の公開面ではない）。
//
// @maplat/core/common から出す。層 A を実装する側（Core・模擬・有償版）が、同じ決まり（正規化・上限・隠した
// 状態の扱い）を 1 つの部品で守るためのもの（MaplatAppElementBase と同じ扱い）。利用者向けの API ではない。
//
// 依存は element_contract だけ（OpenLayers など描画の部品を引き込まない。common の依存の決まり）。
import {
  TEXT_LAYER_ID_PATTERN,
  TEXT_LAYER_LIMITS,
  formatHiddenTextLayers,
  isTextLayerId,
  normalizeTextLayerSpec,
  readHiddenTextLayers,
  type NormalizedTextLayer,
  type TextLayerInfo,
  type TextLayerNormalizeReport
} from "./element_contract";

/** 登録簿の変化。layers: レイヤーの中身・並びが変わった。hidden: 隠している id の集まりが変わった。 */
export interface TextLayerChange {
  layers: boolean;
  hidden: boolean;
}

export interface TextLayerRegistryOptions {
  /** 警告の文頭に付ける呼び手の名前（例 "<maplat-app>"） */
  label?: string;
  /** 警告の出し先（既定 console.warn）。呼び出し 1 回につき 1 回だけ呼ぶ */
  warn?: (message: string) => void;
  /** 変化の通知（呼び手が中身へ渡し直す・状態を出す） */
  onChange?: (change: TextLayerChange) => void;
}

export class TextLayerRegistry {
  // Map の挿入順が「足した順」。同じ id の置き換えは位置を変えない
  #layers = new Map<string, NormalizedTextLayer>();
  // 隠している id の集まり（レイヤーが在るかどうかと別に持つ）
  #hidden = new Set<string>();
  // 呼び手が直接触れた id（起動時の復元の値より、呼び手の指定を強くする）
  #touched = new Set<string>();
  #seeded = false;
  // 隠した集まりが一度でも空でなくなったか（起動時の復元を含む）。真なら、集まりが空になっても
  // 状態（state.hideTextLayer）には ""（全部戻した）を出す。偽のあいだは、状態にキーを出さない（undefined）
  #everHidden = false;
  readonly #label: string;
  readonly #warn: (message: string) => void;
  #onChange: (change: TextLayerChange) => void;

  constructor(options: TextLayerRegistryOptions = {}) {
    this.#label = options.label ?? "<maplat-app>";
    this.#warn = options.warn ?? ((message: string) => console.warn(message));
    this.#onChange = options.onChange ?? (() => undefined);
  }

  /** 変化の通知の出し先を差し替える。 */
  setChangeListener(listener: (change: TextLayerChange) => void): void {
    this.#onChange = listener;
  }

  /** 足した順のレイヤー（形を確かめて写した値）。 */
  get layers(): readonly NormalizedTextLayer[] {
    return [...this.#layers.values()];
  }

  /** 隠している id の写し。 */
  hiddenIds(): Set<string> {
    return new Set(this.#hidden);
  }

  /** state.hideTextLayer の値（「,」でつないだ文字列。空なら ""）。 */
  hiddenValue(): string {
    return formatHiddenTextLayers(this.#hidden);
  }

  /** 隠している id が 1 つでも在るか。 */
  get hasHidden(): boolean {
    return this.#hidden.size > 0;
  }

  /**
   * 隠した状態を、状態（state.hideTextLayer・保存）へ出す必要が在るか。一度も隠していなければ偽（キーは無いまま）。
   * 一度でも隠したなら、隠したものを全部戻した後も真（空の文字列を出す）。呼び手は、地図の準備のたびにこれが
   * 真なら hiddenValue() を出し直す（外している間に変わった分を取りこぼさない）。
   */
  get hasHiddenState(): boolean {
    return this.#everHidden;
  }

  list(): TextLayerInfo[] {
    return [...this.#layers.values()].map(layer => ({
      id: layer.id,
      hide: this.#hidden.has(layer.id),
      ...(layer.mapID !== undefined ? { mapID: layer.mapID } : {}),
      count: layer.items.length
    }));
  }

  /**
   * setTextLayer。合わない id・形の合わない引数は警告して無視する（例外にしない。読み取りで例外が出る入力
   * ── 投げる getter・取り消した Proxy など ── も同じ。前の中身は残す）。
   */
  set(id: unknown, spec: unknown): void {
    if (!this.#checkId("setTextLayer", id)) return;
    try {
      this.#set(id, spec);
    } catch (e) {
      this.#warn(`${this.#label}: setTextLayer("${id}") ignored: the argument could not be read (${describeError(e)}).`);
    }
  }

  #set(id: string, spec: unknown): void {
    const existing = this.#layers.get(id);
    if (!existing && this.#layers.size >= TEXT_LAYER_LIMITS.layers) {
      this.#warn(
        `${this.#label}: setTextLayer("${id}") ignored: at most ${TEXT_LAYER_LIMITS.layers} text layers can be added.`
      );
      return;
    }
    let others = 0;
    for (const layer of this.#layers.values()) if (layer.id !== id) others += layer.items.length;
    const normalized = normalizeTextLayerSpec(id, spec, TEXT_LAYER_LIMITS.items - others);
    if (!normalized) {
      this.#warn(`${this.#label}: setTextLayer("${id}") ignored: the second argument must be an object.`);
      return;
    }
    this.#warnReport(id, normalized.report);
    this.#layers.set(id, normalized.layer);
    // 新しく足すレイヤーだけ、hide: true で隠して始まる（置き換えのときは隠した状態を保ち、spec の hide を読まない）
    let hiddenChanged = false;
    if (!existing && normalized.hide) {
      this.#touched.add(id);
      if (!this.#hidden.has(id)) hiddenChanged = this.#addHidden("setTextLayer", id);
    }
    this.#onChange({ layers: true, hidden: hiddenChanged });
  }

  /** removeTextLayer。在れば true。隠した状態の覚えも消す。 */
  remove(id: unknown): boolean {
    if (!this.#checkId("removeTextLayer", id)) return false;
    const existed = this.#layers.delete(id);
    const hiddenChanged = this.#hidden.delete(id);
    this.#touched.add(id);
    if (existed || hiddenChanged) this.#onChange({ layers: existed, hidden: hiddenChanged });
    return existed;
  }

  hide(id: unknown): void {
    if (!this.#checkId("hideTextLayer", id)) return;
    this.#touched.add(id);
    if (this.#hidden.has(id)) return;
    if (!this.#addHidden("hideTextLayer", id)) return;
    this.#onChange({ layers: false, hidden: true });
  }

  show(id: unknown): void {
    if (!this.#checkId("showTextLayer", id)) return;
    this.#touched.add(id);
    if (!this.#hidden.delete(id)) return;
    this.#onChange({ layers: false, hidden: true });
  }

  /**
   * 起動時の復元の値（restore.hideTextLayer・restoreSession の localStorage）を、隠している id の集まりの
   * 初めの値にする。最初の 1 回だけ（地図を作り直した後は、集まりが今の状態なので読み直さない）。
   * 呼び手が先に触れた id は、呼び手の指定を保つ。
   */
  seed(value: unknown): void {
    if (this.#seeded) return;
    this.#seeded = true;
    let changed = false;
    let dropped = false;
    try {
      const read = readHiddenTextLayers(value);
      dropped = read.dropped;
      for (const id of read.ids) {
        if (this.#touched.has(id) || this.#hidden.has(id)) continue;
        if (this.#hidden.size >= TEXT_LAYER_LIMITS.hiddenIds) {
          dropped = true;
          break;
        }
        this.#hidden.add(id);
        changed = true;
      }
    } catch (_e) {
      // 読めない値は、何も隠していないものとして扱う
    }
    if (dropped) this.#warnHiddenLimit("the saved hidden state");
    if (changed) {
      this.#everHidden = true;
      this.#onChange({ layers: false, hidden: true });
    }
  }

  /** 隠した集まりに足す。上限に達していたら足さず、警告して false。 */
  #addHidden(method: string, id: string): boolean {
    if (this.#hidden.size >= TEXT_LAYER_LIMITS.hiddenIds) {
      this.#warnHiddenLimit(`${method}("${id}")`);
      return false;
    }
    this.#hidden.add(id);
    this.#everHidden = true;
    return true;
  }

  /** 上限を超えた警告は、集まりが満杯になって最初に超えたときの 1 回だけ（その後に超えたものは黙って捨てる）。 */
  #hiddenLimitWarned = false;
  #warnHiddenLimit(what: string): void {
    if (this.#hiddenLimitWarned) return;
    this.#hiddenLimitWarned = true;
    this.#warn(
      `${this.#label}: ${what} ignored: at most ${TEXT_LAYER_LIMITS.hiddenIds} text layers can be hidden at once (the ones hidden first are kept).`
    );
  }

  #checkId(method: string, id: unknown): id is string {
    if (isTextLayerId(id)) return true;
    this.#warn(
      `${this.#label}: ${method}() ignored: the layer id must match ${String(TEXT_LAYER_ID_PATTERN)}.`
    );
    return false;
  }

  #warnReport(id: string, report: TextLayerNormalizeReport): void {
    const parts: string[] = [];
    if (report.malformed > 0) parts.push(`${report.malformed} malformed item(s) dropped`);
    if (report.duplicated > 0) parts.push(`${report.duplicated} item(s) with a duplicate id dropped`);
    if (report.overLimit > 0) {
      parts.push(
        `${report.overLimit} item(s) over the limit dropped ` +
          `(${TEXT_LAYER_LIMITS.itemsPerLayer} per layer, ${TEXT_LAYER_LIMITS.items} in all)`
      );
    }
    if (report.truncated > 0) {
      parts.push(
        `${report.truncated} text(s) cut to ${TEXT_LAYER_LIMITS.textLength} characters / ${TEXT_LAYER_LIMITS.textLines} lines`
      );
    }
    if (parts.length > 0) this.#warn(`${this.#label}: setTextLayer("${id}"): ${parts.join("; ")}.`);
  }
}

function describeError(e: unknown): string {
  try {
    return e instanceof Error ? e.message : String(e);
  } catch (_e) {
    return "error";
  }
}
