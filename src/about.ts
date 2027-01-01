// @maplat/core/about: アプリの「この地図について」（設定の about と description）を読んで HTML にする。
//
//   import { resolveAbout, renderAboutHtml } from "@maplat/core/about";
//   const about = resolveAbout(appData, { lang: "ja" });   // 中身が無ければ null
//   if (about) element.innerHTML = renderAboutHtml(about);
//
// 画面（<maplat-ui>）・書き出しの静的な HTML・サーバーで作る頁が同じ処理を使うための、1 つだけの実装。
// **何も import せず、DOM も使わない**（ブラウザ・Node・Workers のどれでも動く。spec/about.spec.ts が確かめる）。
// 入力は信頼できない値として読む: 書いた人の HTML は解釈せず文字のまま出し、行き先は決まった形だけを通す。

/** 文字列、または言語ごとの文字列 */
export type AboutLocalized = string | Record<string, string>;

/** アプリの設定の about の形（書く側） */
export interface MaplatAbout {
  /** 本文（Markdown の一部。見出し ##・###、段落、- の箇条書き、リンク、画像） */
  body?: AboutLocalized;
  links?: { label: AboutLocalized; url: string }[];
}

export type AboutInline =
  | { type: "text"; text: string }
  | { type: "break" }
  | { type: "link"; text: string; href: string }
  | { type: "image"; alt: string; src: string };

export type AboutBlock =
  | { type: "heading"; level: 2 | 3; children: AboutInline[] }
  | { type: "paragraph"; children: AboutInline[] }
  | { type: "list"; items: AboutInline[][] };

/** 1 つの言語に決めて、使える物だけを残した中身（resolveAbout が作る。自分で組み立てた値を renderAboutHtml に渡さない） */
export interface ResolvedAbout {
  /** アプリの題（appName）。無ければ空 */
  title: string;
  /** 短い紹介文（description）。無ければ空 */
  description: string;
  body: AboutBlock[];
  links: { label: string; href: string }[];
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
export const ABOUT_BODY_MAX = 50000;
/** about.links から使うリンクの数の上限（本文の中のリンクは数えない） */
export const ABOUT_LINKS_MAX = 100;
const LABEL_MAX = 500;
const URL_MAX = 2048;

// eslint-disable-next-line no-control-regex -- 制御文字を断つ検査そのもの
const URL_FORBIDDEN = /[\u0000-\u0020\u007f-\u009f\s"<>`\\]/;
const SCHEME = /^[a-z][a-z0-9+.-]*:/i;

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

/** 相対の URL か（スキームも、// で始まる別のホストの指定も持たない） */
function isRelativeUrl(url: string): boolean {
  if (url === "" || url.length > URL_MAX || URL_FORBIDDEN.test(url) || url.startsWith("//")) return false;
  // 最初の段に ":" があると、スキームと読まれうる
  return !/^[^/?#]*:/.test(url);
}

/** リンクの行き先として使えるなら、その値。使えなければ undefined（http・https・mailto・tel・相対だけ） */
export function safeAboutLink(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const url = value.trim();
  if (isRelativeUrl(url)) return url;
  if (url.length > URL_MAX || URL_FORBIDDEN.test(url) || !SCHEME.test(url)) return undefined;
  if (!/^(?:https?:\/\/[^/]|mailto:.|tel:.)/i.test(url)) return undefined;
  try {
    new URL(url); // ホストの無い物・範囲の外のポートなど、URL として成り立たない物を落とす
    return url;
  } catch {
    return undefined;
  }
}

/** 画像の場所として使えるなら、その値。アプリと一緒に配る物（相対の URL）だけを通す */
export function safeAboutImage(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const url = value.trim();
  return isRelativeUrl(url) ? url : undefined;
}

function pick(value: unknown, lang: string | undefined, defaultLang: string | undefined): string {
  if (typeof value === "string") return value.trim();
  if (!isRecord(value)) return "";
  const read = (key: string | undefined) => {
    const v = key !== undefined && Object.prototype.hasOwnProperty.call(value, key) ? value[key] : undefined;
    return typeof v === "string" ? v.trim() : "";
  };
  for (const key of [lang, defaultLang, "en", ...Object.keys(value)]) {
    const text = read(key);
    if (text) return text;
  }
  return "";
}

/** "(" の位置 → 対になる ")" の位置。1 回の走査で作る（[ のたびに先まで読み直すと、括弧の多い本文で遅くなる） */
function matchParens(text: string): Map<number, number> {
  const pairs = new Map<number, number>();
  let open: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === "(") open.push(i);
    else if (c === "\n" || c === "\r") open = []; // 行き先は行をまたがない
    else if (c === ")" && open.length) pairs.set(open.pop()!, i);
  }
  return pairs;
}

// "[" の位置から [文字](行き先) を読む。形に合わなければ null。
// 文字の中に改行や別の "[" があれば、ここは始まりではない（閉じ忘れた "[" に、後ろのリンクを巻き込ませない）
function readBracket(
  text: string,
  open: number,
  parens: Map<number, number>
): { label: string; url: string; end: number } | null {
  let close = open + 1;
  while (close < text.length && !"[]\r\n".includes(text[close])) close++;
  if (text[close] !== "]" || text[close + 1] !== "(" || close - open - 1 > LABEL_MAX) return null;
  const end = parens.get(close + 1);
  if (end === undefined) return null;
  return { label: text.slice(open + 1, close), url: text.slice(close + 2, end), end: end + 1 };
}

type Token = { start: number; end: number; image: boolean; label: string; url: string };

/** 文の中のリンクと画像を、前から順に拾う（読む側と、画像の行き先を替える側の共通の規則） */
function findTokens(text: string): Token[] {
  const out: Token[] = [];
  const parens = matchParens(text);
  let i = 0;
  while (i < text.length) {
    const image = text[i] === "!" && text[i + 1] === "[";
    const hit = image || text[i] === "[" ? readBracket(text, image ? i + 1 : i, parens) : null;
    if (hit) out.push({ start: i, end: hit.end, image, label: hit.label, url: hit.url });
    i = hit ? hit.end : i + 1;
  }
  return out;
}

function parseInline(text: string, opts: ResolveAboutOptions): AboutInline[] {
  const out: AboutInline[] = [];
  let plain = "";
  const flush = () => {
    plain.split("\n").forEach((line, i) => {
      if (i > 0) out.push({ type: "break" });
      if (line) out.push({ type: "text", text: line });
    });
    plain = "";
  };
  let last = 0;
  for (const token of findTokens(text)) {
    plain += text.slice(last, token.start);
    last = token.end;
    const label = token.label.replace(/\s+/g, " ").trim();
    if (token.image) {
      const src = opts.resolveImage?.(token.url.trim()) ?? safeAboutImage(token.url);
      if (src !== undefined) {
        flush();
        out.push({ type: "image", alt: label, src });
      } else plain += label; // 読めない画像は、説明の文字だけを残す
    } else {
      const href = safeAboutLink(token.url);
      if (href !== undefined && label) {
        flush();
        out.push({ type: "link", text: label, href });
      } else plain += label || (href ?? "");
    }
  }
  plain += text.slice(last);
  flush();
  return out;
}

/**
 * 本文の中の画像の行き先だけを替える（リンクの行き先や、ふつうの文字は触らない）。ABOUT_BODY_MAX より後ろの画像も替える。
 * replace には書いたままの行き先が渡り、undefined を返すとそのまま残る。画像を別の置き場へ移す道具のためのもの。
 */
export function mapAboutImages(source: string, replace: (src: string) => string | undefined): string {
  let out = "";
  let last = 0;
  for (const token of findTokens(source)) {
    if (!token.image) continue;
    const next = replace(token.url.trim());
    if (next === undefined) continue;
    // 行き先は token の末尾の "url)" にある
    const urlStart = token.end - 1 - token.url.length;
    out += source.slice(last, urlStart) + next;
    last = token.end - 1;
  }
  return out + source.slice(last);
}

const hasContent = (children: AboutInline[]) =>
  children.some(c => c.type === "image" || ((c.type === "text" || c.type === "link") && c.text.trim() !== ""));

/** 本文（Markdown の一部）を読む。決まった書き方のほかは、書いた文字のまま残る */
export function parseAboutBody(source: string, opts: ResolveAboutOptions = {}): AboutBlock[] {
  const blocks: AboutBlock[] = [];
  let lines: string[] = [];
  let items: AboutInline[][] = [];
  const endParagraph = () => {
    const children = lines.length ? parseInline(lines.join("\n"), opts) : [];
    if (hasContent(children)) blocks.push({ type: "paragraph", children });
    lines = [];
  };
  const endList = () => {
    if (items.length) blocks.push({ type: "list", items });
    items = [];
  };
  // 上限で切るとき、2 つで 1 字の文字の片割れを残さない
  const body = source.slice(0, ABOUT_BODY_MAX).replace(/[\ud800-\udbff]$/, "");
  for (const raw of body.split(/\r\n|\r|\n/)) {
    const line = raw.trim();
    const mark = /^(###?|-)(?:[ \t\u3000]|$)/.exec(line)?.[1];
    if (line === "" || mark) endParagraph();
    if (mark !== "-") endList();
    if (!mark) {
      if (line !== "") lines.push(line);
      continue;
    }
    const children = parseInline(line.slice(mark.length).trim(), opts);
    if (!hasContent(children)) continue;
    if (mark === "-") items.push(children);
    else blocks.push({ type: "heading", level: mark === "##" ? 2 : 3, children });
  }
  endParagraph();
  endList();
  return blocks;
}

/**
 * アプリの設定から「この地図について」の中身を決める。本文もリンクも無ければ null
 * （description だけのアプリも null。画面にも書き出しにも何も足さない）。
 */
export function resolveAbout(appData: unknown, opts: ResolveAboutOptions = {}): ResolvedAbout | null {
  if (!isRecord(appData) || !isRecord(appData.about)) return null;
  const defaultLang = typeof appData.lang === "string" ? appData.lang : undefined;
  const text = (value: unknown) => pick(value, opts.lang, defaultLang);
  const body = parseAboutBody(text(appData.about.body), opts);
  const links: ResolvedAbout["links"] = [];
  for (const link of Array.isArray(appData.about.links) ? (appData.about.links as unknown[]) : []) {
    if (links.length >= ABOUT_LINKS_MAX) break;
    if (!isRecord(link)) continue;
    const href = safeAboutLink(link.url);
    const label = text(link.label);
    if (href !== undefined && label) links.push({ label, href });
  }
  if (body.length === 0 && links.length === 0) return null;
  return { title: text(appData.appName), description: text(appData.description), body, links };
}

const ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (text: string) => text.replace(/[&<>"']/g, c => ESCAPES[c]);

/**
 * 中身を HTML の文字列にする。出る要素は h1〜h6・p・ul・li・a・img・br だけで、
 * class は about-title・about-description・about-links の 3 つ。
 *
 * 渡すのは resolveAbout の結果だけにすること。文字はすべてエスケープするが、href・src の行き先はここでは
 * 確かめ直さない（resolveImage が返した URL をそのまま使うため）。保存しておいた値や外から来た値は、
 * 元の設定を resolveAbout に通し直す。
 */
export function renderAboutHtml(about: ResolvedAbout, opts: RenderAboutOptions = {}): string {
  const wanted = opts.titleLevel as unknown;
  const level = Number.isInteger(wanted) && (wanted as number) >= 0 && (wanted as number) <= 6 ? (wanted as number) : 1;
  const target = opts.newTab === false ? "" : ' target="_blank" rel="noopener noreferrer"';
  const link = (href: string, text: string) => `<a href="${esc(href)}"${target}>${esc(text)}</a>`;
  const inline = (children: AboutInline[]) =>
    children
      .map(c => {
        if (c.type === "text") return esc(c.text);
        if (c.type === "break") return "<br>";
        if (c.type === "link") return link(c.href, c.text);
        return `<img src="${esc(c.src)}" alt="${esc(c.alt)}" loading="lazy">`;
      })
      .join("");
  const out: string[] = [];
  if (level > 0 && about.title) out.push(`<h${level} class="about-title">${esc(about.title)}</h${level}>`);
  if (about.description)
    out.push(`<p class="about-description">${esc(about.description).replace(/\r\n|\r|\n/g, "<br>")}</p>`);
  for (const block of about.body) {
    if (block.type === "paragraph") out.push(`<p>${inline(block.children)}</p>`);
    else if (block.type === "list") out.push(`<ul>${block.items.map(i => `<li>${inline(i)}</li>`).join("")}</ul>`);
    else {
      // 題が無いとき（titleLevel: 0）も、本文の見出しは h2 から
      const tag = `h${Math.min(6, Math.max(1, level) + block.level - 1)}`;
      out.push(`<${tag}>${inline(block.children)}</${tag}>`);
    }
  }
  if (about.links.length)
    out.push(`<ul class="about-links">${about.links.map(l => `<li>${link(l.href, l.label)}</li>`).join("")}</ul>`);
  return out.join("\n");
}
