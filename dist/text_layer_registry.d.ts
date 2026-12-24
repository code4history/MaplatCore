import { NormalizedTextLayer, TextLayerInfo } from './element_contract';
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
export declare class TextLayerRegistry {
    #private;
    constructor(options?: TextLayerRegistryOptions);
    /** 変化の通知の出し先を差し替える。 */
    setChangeListener(listener: (change: TextLayerChange) => void): void;
    /** 足した順のレイヤー（形を確かめて写した値）。 */
    get layers(): readonly NormalizedTextLayer[];
    /** 隠している id の写し。 */
    hiddenIds(): Set<string>;
    /** state.hideTextLayer の値（「,」でつないだ文字列。空なら ""）。 */
    hiddenValue(): string;
    /** 隠している id が 1 つでも在るか。 */
    get hasHidden(): boolean;
    list(): TextLayerInfo[];
    /** setTextLayer。合わない id・形の合わない引数は警告して無視する（例外にしない）。 */
    set(id: unknown, spec: unknown): void;
    /** removeTextLayer。在れば true。隠した状態の覚えも消す。 */
    remove(id: unknown): boolean;
    hide(id: unknown): void;
    show(id: unknown): void;
    /**
     * 起動時の復元の値（restore.hideTextLayer・restoreSession の localStorage）を、隠している id の集まりの
     * 初めの値にする。最初の 1 回だけ（地図を作り直した後は、集まりが今の状態なので読み直さない）。
     * 呼び手が先に触れた id は、呼び手の指定を保つ。
     */
    seed(value: unknown): void;
}
