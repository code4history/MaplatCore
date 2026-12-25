/** 「動きを減らす」設定（prefers-reduced-motion: reduce）なら true。matchMedia の無い環境（テスト・SSR）では false。 */
export declare function prefersReducedMotion(): boolean;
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
export declare class IconAnimationClock {
    #private;
    constructor(options: IconAnimationClockOptions);
    get step(): number;
    get still(): boolean;
    get running(): boolean;
    refresh(): void;
    dispose(): void;
}
