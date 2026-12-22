/**
 * 同じキーでは 1 回だけ警告する関数を作る（「キーごとに 1 回」）。
 * 旧クラスの起動時キーのロック・設定ファイルの機能系キーの警告と、要素の warnOnce が共有する
 * （警告の文面と経路は各呼び出し側が持つ）。
 */
export declare function createOnceWarner(): (key: string, message: string) => void;
/**
 * 地図の切り替え（changeMap）の restore で与えた透過度を当ててよいか。
 * 有限の数（0 も含む）と、数として読める文字列（従来どおり当てる）だけを使う。
 * NaN・無限大・空の文字列・数でない値は使わず、今の透過度を保つ。
 */
export declare function isUsableTransparency(value: unknown): boolean;
/**
 * 旧クラス MaplatApp の非推奨を、同一プロセスで 1 回だけ警告する。
 * 呼ぶのは旧クラスのコンストラクタだけ（要素の経路は呼ばない。src/index.ts を参照）。
 */
export declare function warnMaplatAppDeprecated(): void;
/**
 * 「1 回だけ」の記憶を戻す（テストの間の初期化用）。
 * warnMaplatAppDeprecated の付属品で、公開面ではない（@maplat/core の入口からは出さない）。
 * @internal
 */
export declare function resetMaplatAppDeprecationWarning(): void;
/**
 * アプリの設定の全体の最大・最小ズーム（minZoom / maxZoom）が書かれているとき、
 * キーごとに 1 回だけ「非推奨で次のメジャー版（2.0）で削除する」旨を知らせる。
 * 呼ぶのは prepareMap（アプリの設定を読むところ）だけ。
 */
export declare function warnGlobalZoomSettingsDeprecated(appData: {
    minZoom?: unknown;
    maxZoom?: unknown;
} | null | undefined): void;
/**
 * 「1 回だけ」の記憶を戻す（テストの間の初期化用）。
 * warnGlobalZoomSettingsDeprecated の付属品で、公開面ではない（@maplat/core の入口からは出さない）。
 * @internal
 */
export declare function resetGlobalZoomSettingsDeprecationWarnings(): void;
export declare function createElement(domStr: string): ChildNode[];
export declare function normalizeDegree(degree: number): number;
export declare function createMapInfo(source: any): any;
export declare function normalizeArg(options: Record<string, any>): Record<string, any>;
