const B = 5e4, O = 100;
const y = /[\u0000-\u0020\u007f-\u009f\s"<>`\\]/, A = /^[a-z][a-z0-9+.-]*:/i, p = (t) => !!t && typeof t == "object" && !Array.isArray(t);
function b(t) {
  return t === "" || t.length > 2048 || y.test(t) || t.startsWith("//") ? !1 : !/^[^/?#]*:/.test(t);
}
function m(t) {
  if (typeof t != "string") return;
  const e = t.trim();
  if (b(e)) return e;
  if (!(e.length > 2048 || y.test(e) || !A.test(e)) && /^(?:https?:\/\/[^/]|mailto:.|tel:.)/i.test(e))
    try {
      return new URL(e), e;
    } catch {
      return;
    }
}
function k(t) {
  if (typeof t != "string") return;
  const e = t.trim();
  return b(e) ? e : void 0;
}
function $(t, e, s) {
  if (typeof t == "string") return t.trim();
  if (!p(t)) return "";
  const n = (i) => {
    const l = i !== void 0 && Object.prototype.hasOwnProperty.call(t, i) ? t[i] : void 0;
    return typeof l == "string" ? l.trim() : "";
  };
  for (const i of [e, s, "en", ...Object.keys(t)]) {
    const l = n(i);
    if (l) return l;
  }
  return "";
}
function L(t) {
  const e = /* @__PURE__ */ new Map();
  let s = [];
  for (let n = 0; n < t.length; n++) {
    const i = t[n];
    i === "(" ? s.push(n) : i === `
` ? s = [] : i === ")" && s.length && e.set(s.pop(), n);
  }
  return e;
}
function _(t, e, s) {
  let n = e + 1;
  for (; n < t.length && !`[]
`.includes(t[n]); ) n++;
  if (t[n] !== "]" || t[n + 1] !== "(" || n - e - 1 > 500) return null;
  const i = s.get(n + 1);
  return i === void 0 ? null : { label: t.slice(e + 1, n), url: t.slice(n + 2, i), end: i + 1 };
}
function d(t, e) {
  const s = [], n = L(t);
  let i = "";
  const l = () => {
    i && s.push({ type: "text", text: i }), i = "";
  };
  let c = 0;
  for (; c < t.length; ) {
    const u = t[c];
    if (u === `
`) {
      l(), s.push({ type: "break" }), c++;
      continue;
    }
    const o = u === "!" && t[c + 1] === "[";
    if (o || u === "[") {
      const r = _(t, o ? c + 1 : c, n);
      if (r) {
        const f = r.label.replace(/\s+/g, " ").trim();
        if (o) {
          const a = e.resolveImage?.(r.url.trim()) ?? k(r.url);
          a !== void 0 ? (l(), s.push({ type: "image", alt: f, src: a })) : i += f;
        } else {
          const a = m(r.url);
          a !== void 0 && f ? (l(), s.push({ type: "link", text: f, href: a })) : i += f || (a ?? "");
        }
        c = r.end;
        continue;
      }
    }
    i += u, c++;
  }
  return l(), s;
}
const g = (t) => t.some((e) => e.type === "image" || (e.type === "text" || e.type === "link") && e.text.trim() !== "");
function M(t, e = {}) {
  const s = [];
  let n = [], i = [];
  const l = () => {
    const o = n.length ? d(n.join(`
`), e) : [];
    g(o) && s.push({ type: "paragraph", children: o }), n = [];
  }, c = () => {
    i.length && s.push({ type: "list", items: i }), i = [];
  }, u = t.slice(0, 5e4).replace(/[\ud800-\udbff]$/, "");
  for (const o of u.split(/\r\n|\r|\n/)) {
    const r = o.trim(), f = /^(###?|-)(?:[ \t\u3000]|$)/.exec(r)?.[1];
    if ((r === "" || f) && l(), f !== "-" && c(), !f) {
      r !== "" && n.push(r);
      continue;
    }
    const a = d(r.slice(f.length).trim(), e);
    g(a) && (f === "-" ? i.push(a) : s.push({ type: "heading", level: f === "##" ? 2 : 3, children: a }));
  }
  return l(), c(), s;
}
function U(t, e = {}) {
  if (!p(t) || !p(t.about)) return null;
  const s = typeof t.lang == "string" ? t.lang : void 0, n = (c) => $(c, e.lang, s), i = M(n(t.about.body), e), l = [];
  for (const c of Array.isArray(t.about.links) ? t.about.links : []) {
    if (l.length >= 100) break;
    if (!p(c)) continue;
    const u = m(c.url), o = n(c.label);
    u !== void 0 && o && l.push({ label: o, href: u });
  }
  return i.length === 0 && l.length === 0 ? null : { title: n(t.appName), description: n(t.description), body: i, links: l };
}
const v = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }, h = (t) => t.replace(/[&<>"']/g, (e) => v[e]);
function X(t, e = {}) {
  const s = e.titleLevel, n = Number.isInteger(s) && s >= 0 && s <= 6 ? s : 1, i = e.newTab === !1 ? "" : ' target="_blank" rel="noopener noreferrer"', l = (o, r) => `<a href="${h(o)}"${i}>${h(r)}</a>`, c = (o) => o.map((r) => r.type === "text" ? h(r.text) : r.type === "break" ? "<br>" : r.type === "link" ? l(r.href, r.text) : `<img src="${h(r.src)}" alt="${h(r.alt)}" loading="lazy">`).join(""), u = [];
  n > 0 && t.title && u.push(`<h${n} class="about-title">${h(t.title)}</h${n}>`), t.description && u.push(`<p class="about-description">${h(t.description).replace(/\r\n|\r|\n/g, "<br>")}</p>`);
  for (const o of t.body)
    if (o.type === "paragraph") u.push(`<p>${c(o.children)}</p>`);
    else if (o.type === "list") u.push(`<ul>${o.items.map((r) => `<li>${c(r)}</li>`).join("")}</ul>`);
    else {
      const r = `h${Math.min(6, Math.max(1, n) + o.level - 1)}`;
      u.push(`<${r}>${c(o.children)}</${r}>`);
    }
  return t.links.length && u.push(`<ul class="about-links">${t.links.map((o) => `<li>${l(o.href, o.label)}</li>`).join("")}</ul>`), u.join(`
`);
}
export {
  B as ABOUT_BODY_MAX,
  O as ABOUT_LINKS_MAX,
  M as parseAboutBody,
  X as renderAboutHtml,
  U as resolveAbout,
  k as safeAboutImage,
  m as safeAboutLink
};
//# sourceMappingURL=maplat_core_about.js.map
