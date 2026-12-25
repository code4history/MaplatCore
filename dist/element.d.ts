import { MaplatApp } from './index';
import { ProviderAttribution } from './attribution';
import { MaplatAppElementBase, ElementStartupConfig, LayerAImplementation, RuntimeValueResolver } from './element_base';
import { EnvelopeSpec, LngLat, MapListItem, MaplatAppAttributionExtrasMethods, MaplatAppElement as MaplatAppElementContract, MaplatAppTextLayerMethods, TextLayerInfo, TextLayerSpec, Viewpoint } from './element_contract';
export { MAPLAT_APP_EVENTS, ELEMENT_OWN_EVENTS, MAPLAT_APP_METHODS, ELEMENT_OWN_METHODS, MAPLAT_APP_TAG, ELEMENT_ATTRIBUTES, ELEMENT_PROPERTIES, ELEMENT_STARTUP_KEYS, LAYER_A_PRO_ATTRIBUTES } from './element_contract';
export type { MaplatAppEventName, MaplatAppMethodName } from './element_contract';
export type { ProviderAttribution } from './attribution';
type CoreApp = MaplatApp;
/** @deprecated 共通の型 Viewpoint（@maplat/core/common）を使う。 */
export type MaplatViewpoint = Viewpoint;
/** @deprecated 共通の型 MapListItem（@maplat/core/common）を使う。 */
export type MaplatMapListItem = MapListItem;
export declare class MaplatAppElement extends MaplatAppElementBase implements MaplatAppElementContract, MaplatAppAttributionExtrasMethods, MaplatAppTextLayerMethods {
    #private;
    /** 実装の種別。有償版は "core-pro"。 */
    readonly implementation: "core";
    /** 実装の版（@maplat/core の版）。 */
    readonly version: string;
    /**
     * 内部の MaplatApp。
     * @internal 移行期の逃げ道。層 A の公開面に含めない。メジャー版で消す。
     */
    get app(): CoreApp | null;
    /** 使える地図の一覧（設定ファイルの sources の順）。地図の準備前は []。 */
    listMaps(): MapListItem[];
    /** 地図の範囲（経緯度の多角形。最後の頂点は最初の頂点を繰り返さない）。範囲を持たない地図は null。 */
    getMapEnvelope(mapID: string): LngLat[] | null;
    /**
     * 画面の 4 隅の経緯度（左上・右上・右下・左下）。地図の準備前・変換できないときは null。
     * Core の座標変換は非同期なので、視点が変わるたび（changeViewpoint）に求めて控えた値を返す。
     */
    getViewExtent(): LngLat[] | null;
    /**
     * 表示中の現代の地図（前面・重ね地図・背面のベースマップ）ごとの、提供元の申告の出典
     * （Google の Map Tiles API の著作権・TileJSON の attribution など、提供元のサーバーが返した値）。
     * 値は狭い許可表（sanitizeHtml の profile "iiif"）で洗った HTML。申告の無い地図は載せない。
     * 地図の定義の attr と、ライブラリの既定値（OSM・XYZ などの source の文言）は載せない（attr は getMapMeta で取る）。
     * 地図の準備前は []。
     * 値が変わると、要素から DOM の事象 `attributionChanged`（detail なし・bubbles: true・composed: false）が出る。
     * 層 A の契約の外の Core だけの読み取り（他の実装には無いことがある）。
     */
    get providerAttributions(): ProviderAttribution[];
    /**
     * 地図の帰属表記の欄に、地図のもの以外の帰属表記（位置検索などの提供元のもの）を足す
     * （機能名 attribution-extras）。`owner`（呼ぶ側の名前）ごとに置き換え、空の配列でその `owner` の分を外す。
     * 値は提供元の申告と同じ狭い許可表で洗い、欄のいちばん上の段に 1 つの箱として出す（行数の上限で切る）。
     * 地図を作る前に呼んだ分は、作った後に出る。`providerAttributions`・`attributionChanged` は変わらない。
     */
    setExtraAttributions(owner: string, attributions: readonly string[]): void;
    /**
     * 文字のレイヤーを足す（機能名 text-layer）。同じ id が在れば中身を丸ごと置き換える（足した順と隠した状態は保つ）。
     * 地図を作る前に呼んでもよい。入力は信頼できない値として写す（形の合わない文字・上限を超えた分は捨て、
     * 呼び出し 1 回につき 1 回だけ件数を警告する。呼び手の値は変えない）。
     */
    setTextLayer(id: string, layer: TextLayerSpec): void;
    /** 文字のレイヤーを外す。在れば true。隠した状態の覚えも消す。 */
    removeTextLayer(id: string): boolean;
    showTextLayer(id: string): void;
    hideTextLayer(id: string): void;
    /** 文字のレイヤーの一覧（足した順）。地図を作る前でも答える。 */
    listTextLayers(): TextLayerInfo[];
    /** 地図の範囲（枠線・塗り）を描く。空配列で消す。地図を切り替えると今の地図の座標で描き直す。 */
    setEnvelopes(items: EnvelopeSpec[]): void;
    /** 既定のピンの画像（POI にも祖先にも icon が無いマーカーに地図が描く画像。Core の parts/defaultpin*.png）。 */
    getDefaultPinIcon(selected?: boolean): string;
    /** 現在の地図の zoom を delta だけ変える。「動きを減らす」設定のときはアニメーションせず即座に変える。 */
    zoomBy(delta: number): void;
    /**
     * MaplatApp の生成（テスト用の差し替え口）。
     * @internal
     */
    protected createCore(option: Record<string, any>): CoreApp;
    protected features(): Readonly<Record<string, boolean>>;
    /**
     * 互換モードでは、要素の機能系キーの getter が Core の実際の値（設定ファイルから読んだ値を含む）を返す。
     * 通常モードは undefined（基底の既定）を返し、今までどおり属性・起動時の値を返す（挙動を変えない）。
     * 旧クラス互換層の <maplat-ui> は this.#app?.northUp を読むので、地図とコンパスを食い違わせない。
     * Core 固有の読み口はここに置く（element_base.ts は Core-Pro と共有する土台なので、口だけを置く）。
     * 対象は <maplat-app> の属性・プロパティの表にある機能系キー（northUp・homeMarginPixels・noRotate）だけ。
     * tapDuration・tapUIVanish は <maplat-ui> の属性で、互換層が appData から移すのでここには無い。
     */
    protected implementationKeyValue(prop: string, impl: LayerAImplementation): {
        value: unknown;
    } | undefined;
    /** MaplatApp に渡す appOption を組む（個別のキー ＞ appOption ＞ 設定ファイル ＞ 既定値）。 */
    protected createImplementation(config: ElementStartupConfig): LayerAImplementation;
    protected onImplementationCreated(_impl: LayerAImplementation): void;
    protected onImplementationReady(impl: LayerAImplementation): void;
    protected onImplementationDetached(_impl: LayerAImplementation): void;
    protected onImplementationEvent(type: string, _detail: unknown, impl: LayerAImplementation): void;
    protected onResize(impl: LayerAImplementation): void;
    protected convertEventDetail(type: string, detail: any, impl: LayerAImplementation): unknown;
    protected applyRuntimeChanges(impl: LayerAImplementation, pending: ReadonlySet<string>, resolve: RuntimeValueResolver): void;
    /** 中心の目印。既定で表示。no-center-marker で消し、center-marker-src で画像を差し替える。 */
    protected applyDomKeys(): void;
}
/** <maplat-app> を登録する（二重登録は何もしない。別実装が登録済みなら警告して上書きしない）。 */
export declare function defineMaplatAppElement(tagName?: string): void;
declare global {
    interface HTMLElementTagNameMap {
        "maplat-app": MaplatAppElement;
    }
}
