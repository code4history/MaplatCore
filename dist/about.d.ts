/** 文字列、または言語ごとの文字列 */
export type AboutLocalized = string | Record<string, string>;
/** アプリの設定の about の形（書く側） */
export interface MaplatAbout {
    /** 本文（Markdown の一部。見出し ##・###、段落、- の箇条書き、リンク、画像） */
    body?: AboutLocalized;
    links?: {
        label: AboutLocalized;
        url: string;
    }[];
}
export type AboutInline = {
    type: "text";
    text: string;
} | {
    type: "break";
} | {
    type: "link";
    text: string;
    href: string;
} | {
    type: "image";
    alt: string;
    src: string;
};
export type AboutBlock = {
    type: "heading";
    level: 2 | 3;
    children: AboutInline[];
} | {
    type: "paragraph";
    children: AboutInline[];
} | {
    type: "list";
    items: AboutInline[][];
};
/** 1 つの言語に決めて、使える物だけを残した中身（resolveAbout が作る。自分で組み立てた値を renderAboutHtml に渡さない） */
export interface ResolvedAbout {
    /** アプリの題（appName）。無ければ空 */
    title: string;
    /** 短い紹介文（description）。無ければ空 */
    description: string;
    body: AboutBlock[];
    links: {
        label: string;
        href: string;
    }[];
}
export interface ResolveAboutOptions {
    /** 見せる言語。値が無ければ、アプリの既定の言語 → en → 最初の値の順に使う */
    lang?: string;
    /**
     * 画像の書いたままの値を、読み込む URL に替える（Editor の素材の参照など）。
     * undefined を返すと、ふつうの決まり（相対の URL だけ）で読む。返した値はそのまま使うので、
     * 呼ぶ側が安全な値（自分で作った URL）だけを返すこと。
     */
    resolveImage?: (src: string) => string | undefined;
}
export interface RenderAboutOptions {
    /** 題（h1〜h6）の段。0 なら題を出さない（画面の枠が題を持つとき）。本文の見出しは、この段の次から始まる。既定 1 */
    titleLevel?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
    /** リンクを新しいタブで開く。既定 true */
    newTab?: boolean;
}
/** これより長い本文は、読むのをここで止める（1 言語あたりの文字数） */
export declare const ABOUT_BODY_MAX = 50000;
/** about.links から使うリンクの数の上限（本文の中のリンクは数えない） */
export declare const ABOUT_LINKS_MAX = 100;
/** リンクの行き先として使えるなら、その値。使えなければ undefined（http・https・mailto・tel・相対だけ） */
export declare function safeAboutLink(value: unknown): string | undefined;
/** 画像の場所として使えるなら、その値。アプリと一緒に配る物（相対の URL）だけを通す */
export declare function safeAboutImage(value: unknown): string | undefined;
/**
 * 本文の中の画像の行き先だけを替える（リンクの行き先や、ふつうの文字は触らない）。ABOUT_BODY_MAX より後ろの画像も替える。
 * replace には書いたままの行き先が渡り、undefined を返すとそのまま残る。画像を別の置き場へ移す道具のためのもの。
 */
export declare function mapAboutImages(source: string, replace: (src: string) => string | undefined): string;
/** 本文（Markdown の一部）を読む。決まった書き方のほかは、書いた文字のまま残る */
export declare function parseAboutBody(source: string, opts?: ResolveAboutOptions): AboutBlock[];
/**
 * アプリの設定から「この地図について」の中身を決める。本文もリンクも無ければ null
 * （description だけのアプリも null。画面にも書き出しにも何も足さない）。
 */
export declare function resolveAbout(appData: unknown, opts?: ResolveAboutOptions): ResolvedAbout | null;
/**
 * 中身を HTML の文字列にする。出る要素は h1〜h6・p・ul・li・a・img・br だけで、
 * class は about-title・about-description・about-links の 3 つ。
 *
 * 渡すのは resolveAbout の結果だけにすること。文字はすべてエスケープするが、href・src の行き先はここでは
 * 確かめ直さない（resolveImage が返した URL をそのまま使うため）。保存しておいた値や外から来た値は、
 * 元の設定を resolveAbout に通し直す。
 */
export declare function renderAboutHtml(about: ResolvedAbout, opts?: RenderAboutOptions): string;
