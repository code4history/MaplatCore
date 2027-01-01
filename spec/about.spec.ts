// @vitest-environment node
// @maplat/core/about（src/about.ts）: 「この地図について」を読んで HTML にする処理。DOM の無い環境で動くことも確かめる
import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";
import {
  ABOUT_BODY_MAX, ABOUT_LINKS_MAX, mapAboutImages, parseAboutBody, renderAboutHtml, resolveAbout, safeAboutImage, safeAboutLink
} from "../src/about";
import * as about from "../src/about";
import * as common from "../src/common";
import { ROOT, walk } from "./entry-imports";

const html = (body: string, opts = {}) => {
  const got = resolveAbout({ about: { body } }, opts);
  return got ? renderAboutHtml(got) : null;
};

describe("@maplat/core/about の入口", () => {
  it("何も import せず、DOM の無い環境で動く", () => {
    expect(typeof document).toBe("undefined");
    const { files, external } = walk("src/about.ts");
    expect(files).toEqual(["src/about.ts"]);
    expect([...external.keys()]).toEqual([]);
  });

  it("package.json の exports にあり、common からも同じ関数が出る", () => {
    const pkg = JSON.parse(readFileSync(resolve(ROOT, "package.json"), "utf-8"));
    expect(pkg.exports["./about"]).toEqual({ types: "./dist/about.d.ts", import: "./dist/maplat_core_about.js" });
    expect(pkg.sideEffects).not.toContain("./dist/maplat_core_about.js");
    for (const [name, value] of Object.entries(about)) expect((common as any)[name], name).toBe(value);
  });
});

describe("resolveAbout", () => {
  it("中身が無ければ null（about が無い・空・description だけ・使えるリンクが無い）", () => {
    for (const data of [
      null, undefined, "x", [], {}, { description: "紹介" }, { about: null }, { about: [] }, { about: {} },
      { about: { body: " \n " } }, { about: { body: { ja: "" }, links: [] } },
      { about: { links: [{ label: "x", url: "javascript:alert(1)" }, { label: "", url: "https://a/" }, null, "a", {}] } },
      { about: { body: 5, links: {} } }, { about: { body: "[](javascript:x)\n- \n## " } }
    ])
      expect(resolveAbout(data), JSON.stringify(data)).toBeNull();
  });

  it("言語は、見せる言語 → 既定の言語 → en → 最初の値の順。空の値は飛ばす", () => {
    const data = {
      lang: "ja",
      appName: { en: "Map", ja: "地図" },
      description: { ja: "紹介" },
      about: {
        body: { en: "Body", ja: "本文", fr: "" },
        links: [{ label: { ko: "링크" }, url: "https://example.com/" }, { label: "共通", url: "b.html" }]
      }
    };
    expect(resolveAbout(data, { lang: "en" })).toMatchObject({ title: "Map", description: "紹介" });
    const fr = resolveAbout(data, { lang: "fr" })!;
    expect(fr.title).toBe("地図");
    expect(fr.body).toEqual([{ type: "paragraph", children: [{ type: "text", text: "本文" }] }]);
    expect(fr.links).toEqual([{ label: "링크", href: "https://example.com/" }, { label: "共通", href: "b.html" }]);
    expect(resolveAbout({ ...data, lang: "de" }, { lang: "de" })!.title).toBe("Map");
  });

  it("言語の名前に prototype の名前を渡しても、値として読まない", () => {
    expect(resolveAbout({ about: { body: { ja: "本文" } } }, { lang: "constructor" })!.body).toHaveLength(1);
  });

  it("リンクは上限の数まで", () => {
    const links = Array.from({ length: ABOUT_LINKS_MAX + 5 }, () => ({ label: "a", url: "https://a/" }));
    expect(resolveAbout({ about: { links } })!.links).toHaveLength(ABOUT_LINKS_MAX);
  });
});

describe("本文の書き方", () => {
  it("見出し・段落・改行・箇条書き・リンク・画像", () => {
    expect(
      html("## 地図\n### 小\n一行目\n二行目\n\n次の段落\n- [絵図](https://example.com/a_(b)?x=1&y=2)\n- 市街図\n\n![城](imgs/a.jpg)")
    ).toBe(
      [
        "<h2>地図</h2>",
        "<h3>小</h3>",
        "<p>一行目<br>二行目</p>",
        "<p>次の段落</p>",
        '<ul><li><a href="https://example.com/a_(b)?x=1&amp;y=2" target="_blank" rel="noopener noreferrer">絵図</a></li><li>市街図</li></ul>',
        '<p><img src="imgs/a.jpg" alt="城" loading="lazy"></p>'
      ].join("\n")
    );
  });

  it("決まりの外の書き方は、字のまま出す", () => {
    for (const text of ["# 題", "**太字**", "1. 番号", "##詰めた", "-5 度", "[閉じない](https://a", "[文字]だけ", "#### 四", "| 表 |"])
      expect(html(text)).toBe(`<p>${text}</p>`);
  });

  it("閉じない [ は字のまま残り、後ろのリンクや画像を巻き込まない", () => {
    expect(html("本文 [\n次の [地図](a)", {})).toBe(
      '<p>本文 [<br>次の <a href="a" target="_blank" rel="noopener noreferrer">地図</a></p>'
    );
    expect(html("[![城](a.png)](b.html)")).toBe('<p>[<img src="a.png" alt="城" loading="lazy">](b.html)</p>');
    expect(html("[a](b\nc)")).toBe("<p>[a](b<br>c)</p>");
    expect(html(`[${"a".repeat(501)}](b)`)).toBe(`<p>[${"a".repeat(501)}](b)</p>`);
  });

  it("上限で切っても、2 つで 1 字の文字の片割れを残さない", () => {
    const out = html(`${"a".repeat(ABOUT_BODY_MAX - 1)  }😀`)!;
    expect(out).toBe(`<p>${"a".repeat(ABOUT_BODY_MAX - 1)}</p>`);
  });

  it("改行は CRLF・CR でも同じ", () => {
    expect(html("a\r\nb\r\rc")).toBe(html("a\nb\n\nc"));
  });
});

describe("mapAboutImages", () => {
  const swap = (s: string) => (s === "imgs/a.png" ? "maplat-asset:1" : undefined);
  it("画像の行き先だけを替え、文字・リンク・ほかの画像は触らない", () => {
    expect(
      mapAboutImages("## ![城]( imgs/a.png ) と imgs/a.png\r\n- [資料](https://example.org/imgs/a.png)![](imgs/b.png)\n[ ![x](imgs/a.png)", swap)
    ).toBe("## ![城](maplat-asset:1) と imgs/a.png\r\n- [資料](https://example.org/imgs/a.png)![](imgs/b.png)\n[ ![x](maplat-asset:1)");
    expect(mapAboutImages("[![a](imgs/a.png)](imgs/a.png)", swap)).toBe("[![a](maplat-asset:1)](imgs/a.png)");
  });
  it("拾う画像は、表示で読む画像と同じ", () => {
    const body = "a ![1](x(1).png) ![2\n](y.png)\n- ![3](z.png)\n\n![4](w .png) [![5](v.png)](u)\n## ![6](t.png";
    const seen: string[] = [];
    mapAboutImages(body, s => void seen.push(s));
    const shown: string[] = [];
    parseAboutBody(body, { resolveImage: s => void shown.push(s) });
    expect(seen).toEqual(["x(1).png", "z.png", "w .png", "v.png"]);
    expect(shown).toEqual(seen);
    // 行き先は行をまたがない（CR だけの改行でも同じ）
    for (const nl of ["\n", "\r\n", "\r"])
      expect(mapAboutImages(`[a](foo${nl}![x](imgs/a.png))`, swap)).toBe(`[a](foo${nl}![x](maplat-asset:1))`);
  });
});

describe("安全", () => {
  it("書いた人の HTML は文字のまま。属性からも抜け出せない", () => {
    expect(html('<script>alert(1)</script>&amp;<img src=x onerror="a">')).toBe(
      "<p>&lt;script&gt;alert(1)&lt;/script&gt;&amp;amp;&lt;img src=x onerror=&quot;a&quot;&gt;</p>"
    );
    const got = renderAboutHtml(
      resolveAbout({
        appName: "<b>x</b>",
        description: "<i>\n'",
        about: { body: '![" onerror="alert(1)](a.jpg)', links: [{ label: "<u>", url: "https://a/?'" }] }
      })!
    );
    expect(got).toContain('<h1 class="about-title">&lt;b&gt;x&lt;/b&gt;</h1>');
    expect(got).toContain('<p class="about-description">&lt;i&gt;<br>&#39;</p>');
    expect(got).toContain('alt="&quot; onerror=&quot;alert(1)"');
    expect(got).toContain('href="https://a/?&#39;"');
  });

  it("リンクの行き先は http・https・mailto・tel・相対だけ", () => {
    for (const ok of [
      "https://example.com/", "HTTP://example.com", "mailto:a@example.com", "tel:+81-3-0000-0000",
      "../nara/", "/a", "a.html", "?m=1", "#x", "./a:b", "https://例え.jp/古地図"
    ])
      expect(safeAboutLink(ok), ok).toBe(ok);
    for (const bad of [
      "javascript:alert(1)", "JaVaScRiPt:alert(1)", " javascript:alert(1)", "java\tscript:alert(1)", "\u0001javascript:alert(1)",
      "https://?q", "http://#x", "https://bad:port", "https://a:99999", "https://[", "a\u3000b", "a\u2009b", "a\ufeffb",
      "data:text/html,x", "vbscript:x", "blob:x", "file:///etc/passwd", "//evil.example/", "/\\evil.example/", "\\\\evil", "https:evil",
      "https:///x", "a b", 'a"b', "a<b", "", " ", "mailto:", "a:b", "javascript&colon;alert(1):", null, 5, {}, "a".repeat(3000)
    ])
      expect(safeAboutLink(bad), String(bad).slice(0, 40)).toBeUndefined();
  });

  it("使えない行き先は、文字だけを残す", () => {
    expect(html("[押す](javascript:alert(1))")).toBe("<p>押す</p>");
    expect(html("[x](//evil.example/)")).toBe("<p>x</p>");
  });

  it("画像は相対の URL だけ。外の画像は説明の文字を残す", () => {
    expect(safeAboutImage("imgs/a.jpg")).toBe("imgs/a.jpg");
    for (const bad of ["https://example.com/a.jpg", "//example.com/a.jpg", "data:image/png;base64,AA", "maplat-asset:1"])
      expect(safeAboutImage(bad)).toBeUndefined();
    expect(html("![外の絵](https://example.com/a.jpg)")).toBe("<p>外の絵</p>");
  });

  it("resolveImage で画像の参照を替えられる。undefined ならふつうの決まり。リンクには効かない", () => {
    const resolveImage = (s: string) => (s === "maplat-asset:1" ? "imgs/one.png" : undefined);
    expect(html("![a](maplat-asset:1)![b](b.png)![c](https://a/c.png)", { resolveImage })).toBe(
      '<p><img src="imgs/one.png" alt="a" loading="lazy"><img src="b.png" alt="b" loading="lazy">c</p>'
    );
    expect(html("[a](maplat-asset:1)", { resolveImage })).toBe("<p>a</p>");
  });

  it("長い本文・閉じない括弧の繰り返しでも、すぐ終わる", () => {
    const started = performance.now();
    for (const unit of ["[", "![", "[a](", "[](", "[a](b", "](", "(", `${"[".repeat(500)  }](`])
      parseAboutBody(unit.repeat(Math.ceil(ABOUT_BODY_MAX / unit.length)));
    expect(performance.now() - started).toBeLessThan(1000);
    const [block] = parseAboutBody("a".repeat(ABOUT_BODY_MAX + 10));
    expect(block).toEqual({ type: "paragraph", children: [{ type: "text", text: "a".repeat(ABOUT_BODY_MAX) }] });
  });
});

describe("renderAboutHtml の段とタブ", () => {
  const got = resolveAbout({ appName: "題", about: { body: "## 見出し\n### 小見出し", links: [{ label: "a", url: "a/" }] } })!;
  it("titleLevel で見出しの段をずらし、0 なら題を出さない", () => {
    expect(renderAboutHtml(got, { titleLevel: 2 })).toMatch(/^<h2 class="about-title">題<\/h2>\n<h3>見出し<\/h3>\n<h4>小見出し<\/h4>/);
    expect(renderAboutHtml(got, { titleLevel: 0 })).toMatch(/^<h2>見出し<\/h2>\n<h3>小見出し<\/h3>/);
    expect(renderAboutHtml(got, { titleLevel: 6 })).toContain("<h6>小見出し</h6>");
  });
  it("決まりの外の titleLevel は 1 とみなす", () => {
    for (const titleLevel of [7, -1, 1.5, NaN, "2"] as any[])
      expect(renderAboutHtml(got, { titleLevel })).toBe(renderAboutHtml(got));
  });
  it("newTab: false なら同じタブで開く", () => {
    expect(renderAboutHtml(got, { newTab: false })).toContain('<ul class="about-links"><li><a href="a/">a</a></li></ul>');
  });
});
