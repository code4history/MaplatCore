import { StyleFunction } from 'ol/style/Style';
import { IconAnimationSpec } from './element_contract';
/** 描く側が読む時計の面。 */
export interface IconAnimationState {
    readonly step: number;
    readonly still: boolean;
}
type Animation = Required<IconAnimationSpec>;
/**
 * 画像の URL・効果・色ごとの、段ごとの Style（作り置き。1 段は初めて要るときに作る）を返す関数。
 * state の段・「動きを減らす」設定を、描くたびに読む。
 */
export declare function animatedMarkerStyle(src: string, animation: Animation, state: IconAnimationState): StyleFunction;
/** 動くピンの置き場。前面・背面の marker 層の地物の座標（それぞれの地図の座標）。 */
export interface AnimatedPoints {
    front: number[][];
    back: number[][];
}
/** このクラスが読む MaplatApp の面。 */
export interface IconAnimationApp {
    mapObject?: any;
    backMap?: any;
}
export declare class IconAnimationDisplay {
    #private;
    constructor(app: IconAnimationApp);
    get state(): IconAnimationState;
    get running(): boolean;
    markersReplaced(points: AnimatedPoints): void;
    markerAdded(side: "front" | "back", xy: number[]): void;
    refresh(): void;
    dispose(): void;
}
export {};
