import { NormalizedTextLayer } from './element_contract';
import { OutsidePoisApp } from './outside_pois';
/** このクラスが読む MaplatApp の面（OutsidePoisApp と同じ）。 */
export type TextLayerApp = OutsidePoisApp;
export declare class TextLayerDisplay {
    #private;
    constructor(app: TextLayerApp);
    /** レイヤー（足した順）と隠している id の集まりを渡す。変わったときだけ描き直す。 */
    setLayers(layers: readonly NormalizedTextLayer[], hidden: ReadonlySet<string>): void;
    /** 今の拡大（mercZoom）。範囲を持つ文字が在るときだけ描き直す。 */
    setMercZoom(zoom: number): void;
    /**
     * 地図の切り替え（from が替わった瞬間。同期の区間の中で呼ぶ）。判定の結果と層の中身を全部捨てる。
     * 前の地図の座標の文字を 1 コマも描かないため、描き直し（refresh）より先に呼ぶ。
     */
    mapSwitched(): void;
    /** 今の地図で位置を判定して描き直す（地図の切り替えの後・範囲外を描くかの変更の後）。 */
    refresh(): void;
    /** 後片付け（要素が中身を外すとき）。 */
    dispose(): void;
}
