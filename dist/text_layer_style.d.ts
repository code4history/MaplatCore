import { FeatureLike } from 'ol/Feature';
import { Style, Text } from 'ol/style';
import { NormalizedTextLayer } from './element_contract';
/** 文字の層の名前（MaplatMap の層の並びで feature と gps の間）。 */
export declare const TEXT_LAYER_NAME = "text";
/** 当たり判定の layerFilter: 文字の層を入れない（POI の当たり判定・カーソルが文字の層を見ないため）。 */
export declare const notTextLayer: (layer: {
    get(key: string): unknown;
}) => boolean;
/** 当たり判定の layerFilter: 文字の層だけを見る（クリック・カーソルの文字の当たり）。 */
export declare const onlyTextLayer: (layer: {
    get(key: string): unknown;
}) => boolean;
/** 文字の地物が持つ値のキー。 */
export declare const TEXT_KEY: {
    /** 描く文字 */
    readonly text: "t";
    /** 描く順（小さいほうが先＝間引きで勝つ） */
    readonly order: "o";
    /** TextStyleEntry（レイヤーごとの Style） */
    readonly entry: "s";
    /** 文字のレイヤーの id（clickText の材料） */
    readonly layer: "l";
    /** 文字の id */
    readonly id: "i";
    /** 押せるか */
    readonly clickable: "c";
};
/** レイヤー 1 つ分の Style。同じレイヤーの文字は 1 つの Style を使い回し、描く直前に text だけ差し替える。 */
export interface TextStyleEntry {
    style: Style;
    text: Text;
}
/** 文字のレイヤーの色・大きさ・言語から Style を作る。 */
export declare function createTextStyleEntry(layer: Pick<NormalizedTextLayer, "color" | "size" | "lang">): TextStyleEntry;
/** 文字の層の style 関数。描く直前に、その文字の text を差し替えた Style を返す。 */
export declare function textFeatureStyle(feature: FeatureLike): Style | undefined;
/** 文字の層の描く順。先に並んだもの（order が小さいもの）が、重なったとき間引かれずに残る。 */
export declare function textRenderOrder(a: FeatureLike, b: FeatureLike): number;
