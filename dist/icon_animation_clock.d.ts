/** 「動きを減らす」設定（prefers-reduced-motion: reduce）なら true。matchMedia の無い環境（テスト・SSR）では false。 */
export declare function prefersReducedMotion(): boolean;
export interface IconAnimationClockOptions {
    active(): boolean;
    render(): void;
    now?(): number;
}
export declare class IconAnimationClock {
    #private;
    constructor(options: IconAnimationClockOptions);
    get step(): number;
    get still(): boolean;
    get running(): boolean;
    refresh(): void;
    dispose(): void;
}
