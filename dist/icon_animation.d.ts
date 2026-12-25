import { StyleFunction } from 'ol/style/Style';
import { NormalizedIconAnimation } from './element_contract';
/** 描く側が読む時計の面。 */
export interface IconAnimationState {
    readonly step: number;
    readonly still: boolean;
}
/**
 * ピン 1 件の動き。paused: いまは動かさない（時計に数えない）。コマ送りの画像は、動かさない間も 1 コマ目を切り出して描くので、
 * 動きの指定を消さずに paused を付ける。
 */
export type MarkerAnimation = NormalizedIconAnimation & {
    paused?: boolean;
};
/**
 * 画像の URL・効果・色ごとの、段ごとの Style（作り置き。1 段は初めて要るときに作る）を返す関数。
 * state の段・「動きを減らす」設定を、描くたびに読む。paused なら、いつも止まった姿。
 */
export declare function animatedMarkerStyle(src: string, animation: MarkerAnimation, clock: IconAnimationState): StyleFunction;
/** 動くピンの置き場 1 件。xy: 地物の座標。sheet: コマ送りの画像の鍵（大きさの合わない画像と分かったら数えない）。 */
export interface AnimatedPoint {
    xy: number[];
    sheet?: string;
}
/** 動くピンの置き場。前面・背面の marker 層の地物の座標（それぞれの地図の座標）。 */
export interface AnimatedPoints {
    front: AnimatedPoint[];
    back: AnimatedPoint[];
}
/** 時計に数える 1 件（動かさないピン・画像の URL でないピンは undefined）。 */
export declare function animatedPointOf(xy: number[], icon: unknown, animation: MarkerAnimation | undefined): AnimatedPoint | undefined;
/** このクラスが読む MaplatApp の面。 */
export interface IconAnimationApp {
    mapObject?: any;
    backMap?: any;
}
/**
 * 動くピンの描画と時計の持ち主。state: 描く側が読む時計の面。markersReplaced: marker の層を入れ替えた後に動くピンの座標を控える。
 * markerAdded: 1 件足したとき。refresh: 移動の終わり・大きさの変化・要素の付け外しで条件を見直す。
 * 動くピンの無い間は何も監視せず、描き直しもしない。動くピンの在る側の地図だけを描き直す。
 */
export declare class IconAnimationDisplay {
    #private;
    constructor(app: IconAnimationApp);
    get state(): IconAnimationState;
    markersReplaced(points: AnimatedPoints): void;
    markerAdded(side: "front" | "back", point: AnimatedPoint): void;
    refresh(): void;
    dispose(): void;
}
