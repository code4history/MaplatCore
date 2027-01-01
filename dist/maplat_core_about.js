const O = 5e4, U = 100;
const m = /[\u0000-\u0020\u007f-\u009f\s"<>`\\]/, k = /^[a-z][a-z0-9+.-]*:/i, h = (t) => !!t && typeof t == "object" && !Array.isArray(t);
function y(t) {
  return t === "" || t.length > 2048 || m.test(t) || t.startsWith("//") ? !1 : !/^[^/?#]*:/.test(t);
}
function b(t) {
  if (typeof t != "string") return;
  const n = t.trim();
  if (y(n)) return n;
  if (!(n.length > 2048 || m.test(n) || !k.test(n)) && /^(?:https?:\/\/[^/]|mailto:.|tel:.)/i.test(n))
    try {
      return new URL(n), n;
    } catch {
      return;
    }
}
function $(t) {
  if (typeof t != "string") return;
  const n = t.trim();
  return y(n) ? n : void 0;
}
function L(t, n, r) {
  if (typeof t == "string") return t.trim();
  if (!h(t)) return "";
  const e = (i) => {
    const s = i !== void 0 && Object.prototype.hasOwnProperty.call(t, i) ? t[i] : void 0;
    return typeof s == "string" ? s.trim() : "";
  };
  for (const i of [n, r, "en", ...Object.keys(t)]) {
    const s = e(i);
    if (s) return s;
  }
  return "";
}
function _(t) {
  const n = /* @__PURE__ */ new Map();
  let r = [];
  for (let e = 0; e < t.length; e++) {
    const i = t[e];
    i === "(" ? r.push(e) : i === `
` || i === "\r" ? r = [] : i === ")" && r.length && n.set(r.pop(), e);
  }
  return n;
}
function v(t, n, r) {
  let e = n + 1;
  for (; e < t.length && !`[]\r
`.includes(t[e]); ) e++;
  if (t[e] !== "]" || t[e + 1] !== "(" || e - n - 1 > 500) return null;
  const i = r.get(e + 1);
  return i === void 0 ? null : { label: t.slice(n + 1, e), url: t.slice(e + 2, i), end: i + 1 };
}
function A(t) {
  const n = [], r = _(t);
  let e = 0;
  for (; e < t.length; ) {
    const i = t[e] === "!" && t[e + 1] === "[", s = i || t[e] === "[" ? v(t, i ? e + 1 : e, r) : null;
    s && n.push({ start: e, end: s.end, image: i, label: s.label, url: s.url }), e = s ? s.end : e + 1;
  }
  return n;
}
function d(t, n) {
  const r = [];
  let e = "";
  const i = () => {
    e.split(`
`).forEach((l, u) => {
      u > 0 && r.push({ type: "break" }), l && r.push({ type: "text", text: l });
    }), e = "";
  };
  let s = 0;
  for (const l of A(t)) {
    e += t.slice(s, l.start), s = l.end;
    const u = l.label.replace(/\s+/g, " ").trim();
    if (l.image) {
      const o = n.resolveImage?.(l.url.trim()) ?? $(l.url);
      o !== void 0 ? (i(), r.push({ type: "image", alt: u, src: o })) : e += u;
    } else {
      const o = b(l.url);
      o !== void 0 && u ? (i(), r.push({ type: "link", text: u, href: o })) : e += u || (o ?? "");
    }
  }
  return e += t.slice(s), i(), r;
}
function X(t, n) {
  let r = "", e = 0;
  for (const i of A(t)) {
    if (!i.image) continue;
    const s = n(i.url.trim());
    if (s === void 0) continue;
    const l = i.end - 1 - i.url.length;
    r += t.slice(e, l) + s, e = i.end - 1;
  }
  return r + t.slice(e);
}
const g = (t) => t.some((n) => n.type === "image" || (n.type === "text" || n.type === "link") && n.text.trim() !== "");
function M(t, n = {}) {
  const r = [];
  let e = [], i = [];
  const s = () => {
    const o = e.length ? d(e.join(`
`), n) : [];
    g(o) && r.push({ type: "paragraph", children: o }), e = [];
  }, l = () => {
    i.length && r.push({ type: "list", items: i }), i = [];
  }, u = t.slice(0, 5e4).replace(/[\ud800-\udbff]$/, "");
  for (const o of u.split(/\r\n|\r|\n/)) {
    const c = o.trim(), a = /^(###?|-)(?:[ \t\u3000]|$)/.exec(c)?.[1];
    if ((c === "" || a) && s(), a !== "-" && l(), !a) {
      c !== "" && e.push(c);
      continue;
    }
    const p = d(c.slice(a.length).trim(), n);
    g(p) && (a === "-" ? i.push(p) : r.push({ type: "heading", level: a === "##" ? 2 : 3, children: p }));
  }
  return s(), l(), r;
}
function j(t, n = {}) {
  if (!h(t) || !h(t.about)) return null;
  const r = typeof t.lang == "string" ? t.lang : void 0, e = (l) => L(l, n.lang, r), i = M(e(t.about.body), n), s = [];
  for (const l of Array.isArray(t.about.links) ? t.about.links : []) {
    if (s.length >= 100) break;
    if (!h(l)) continue;
    const u = b(l.url), o = e(l.label);
    u !== void 0 && o && s.push({ label: o, href: u });
  }
  return i.length === 0 && s.length === 0 ? null : { title: e(t.appName), description: e(t.description), body: i, links: s };
}
const B = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }, f = (t) => t.replace(/[&<>"']/g, (n) => B[n]);
function w(t, n = {}) {
  const r = n.titleLevel, e = Number.isInteger(r) && r >= 0 && r <= 6 ? r : 1, i = n.newTab === !1 ? "" : ' target="_blank" rel="noopener noreferrer"', s = (o, c) => `<a href="${f(o)}"${i}>${f(c)}</a>`, l = (o) => o.map((c) => c.type === "text" ? f(c.text) : c.type === "break" ? "<br>" : c.type === "link" ? s(c.href, c.text) : `<img src="${f(c.src)}" alt="${f(c.alt)}" loading="lazy">`).join(""), u = [];
  e > 0 && t.title && u.push(`<h${e} class="about-title">${f(t.title)}</h${e}>`), t.description && u.push(`<p class="about-description">${f(t.description).replace(/\r\n|\r|\n/g, "<br>")}</p>`);
  for (const o of t.body)
    if (o.type === "paragraph") u.push(`<p>${l(o.children)}</p>`);
    else if (o.type === "list") u.push(`<ul>${o.items.map((c) => `<li>${l(c)}</li>`).join("")}</ul>`);
    else {
      const c = `h${Math.min(6, Math.max(1, e) + o.level - 1)}`;
      u.push(`<${c}>${l(o.children)}</${c}>`);
    }
  return t.links.length && u.push(`<ul class="about-links">${t.links.map((o) => `<li>${s(o.href, o.label)}</li>`).join("")}</ul>`), u.join(`
`);
}
export {
  O as ABOUT_BODY_MAX,
  U as ABOUT_LINKS_MAX,
  X as mapAboutImages,
  M as parseAboutBody,
  w as renderAboutHtml,
  j as resolveAbout,
  $ as safeAboutImage,
  b as safeAboutLink
};
//# sourceMappingURL=maplat_core_about.js.map
