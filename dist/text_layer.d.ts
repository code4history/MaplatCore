import { NormalizedTextLayer, TextClickDetail } from './element_contract';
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
    /** clickText の受け手（要素）。外すときは undefined。 */
    setClickHandler(handler: ((hit: TextClickDetail) => void) | undefined): void;
    /** いま層に載っている押せる文字が在るか（カーソルの当たりの前の安い確かめ）。 */
    hasClickable(): boolean;
    /**
     * 画面の点（OpenLayers の地図イベントの pixel・coordinate）で、押せる文字の下地に当たったか。当たれば { layer, id }。
     * 前面が先。背面（紙の外の文字）は、POI の背面のピンと同じ規則（紙が覆う点では当たらない）。
     * 押せる文字が層に無いときは何も呼ばない。
     */
    hitAt(evt: {
        pixel: number[];
        coordinate: number[];
    }): TextClickDetail | undefined;
    /** clickText を出す（要素が渡した受け手へ { layer, id } の写しを渡す。受け手が投げても呼び手へ伝えない）。 */
    emitClick(hit: TextClickDetail): void;
    /** 後片付け（要素が中身を外すとき）。 */
    dispose(): void;
}
