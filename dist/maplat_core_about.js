const M = 5e4, B = 100;
const g = /[\u0000-\u0020\u007f-\u00a0\u2028\u2029"<>`\\]/, m = /^[a-z][a-z0-9+.-]*:/i, h = (t) => !!t && typeof t == "object" && !Array.isArray(t);
function y(t) {
  return t === "" || t.length > 2048 || g.test(t) || t.startsWith("//") ? !1 : !/^[^/?#]*:/.test(t);
}
function b(t) {
  if (typeof t != "string") return;
  const e = t.trim();
  if (y(e)) return e;
  if (!(e.length > 2048 || g.test(e) || !m.test(e)))
    return /^(?:https?:\/\/[^/]|mailto:.|tel:.)/i.test(e) ? e : void 0;
}
function A(t) {
  if (typeof t != "string") return;
  const e = t.trim();
  return y(e) ? e : void 0;
}
function k(t, e, c) {
  if (typeof t == "string") return t.trim();
  if (!h(t)) return "";
  const o = (l) => {
    const i = l !== void 0 && Object.prototype.hasOwnProperty.call(t, l) ? t[l] : void 0;
    return typeof i == "string" ? i.trim() : "";
  };
  for (const l of [e, c, "en", ...Object.keys(t)]) {
    const i = o(l);
    if (i) return i;
  }
  return "";
}
function $(t, e) {
  const c = t.slice(e + 1, e + 2 + 500).indexOf("]");
  if (c < 0) return null;
  const o = e + 1 + c;
  if (t[o + 1] !== "(") return null;
  const l = o + 2;
  let i = 0;
  for (let r = l; r < t.length && r - l <= 2048; r++) {
    const s = t[r];
    if (s === "(") i++;
    else if (s === ")") {
      if (i === 0) return { label: t.slice(e + 1, o), url: t.slice(l, r), end: r + 1 };
      i--;
    }
  }
  return null;
}
function p(t, e) {
  const c = [];
  let o = "";
  const l = () => {
    o && c.push({ type: "text", text: o }), o = "";
  };
  let i = 0;
  for (; i < t.length; ) {
    const r = t[i];
    if (r === `
`) {
      l(), c.push({ type: "break" }), i++;
      continue;
    }
    const s = r === "!" && t[i + 1] === "[";
    if (s || r === "[") {
      const n = $(t, s ? i + 1 : i);
      if (n) {
        const u = n.label.replace(/\s+/g, " ").trim();
        if (s) {
          const f = e.resolveImage?.(n.url.trim()) ?? A(n.url);
          f !== void 0 ? (l(), c.push({ type: "image", alt: u, src: f })) : o += u;
        } else {
          const f = b(n.url);
          f !== void 0 && u ? (l(), c.push({ type: "link", text: u, href: f })) : o += u || (f ?? "");
        }
        i = n.end;
        continue;
      }
    }
    o += r, i++;
  }
  return l(), c;
}
const d = (t) => t.some((e) => e.type === "image" || (e.type === "text" || e.type === "link") && e.text.trim() !== "");
function _(t, e = {}) {
  const c = [];
  let o = [], l = [];
  const i = () => {
    const s = o.length ? p(o.join(`
`), e) : [];
    d(s) && c.push({ type: "paragraph", children: s }), o = [];
  }, r = () => {
    l.length && c.push({ type: "list", items: l }), l = [];
  };
  for (const s of t.slice(0, 5e4).split(/\r\n|\r|\n/)) {
    const n = s.trim(), u = /^(###?|-)(?:[ \t\u3000]|$)/.exec(n)?.[1];
    if ((n === "" || u) && i(), u !== "-" && r(), !u) {
      n !== "" && o.push(n);
      continue;
    }
    const f = p(n.slice(u.length).trim(), e);
    d(f) && (u === "-" ? l.push(f) : c.push({ type: "heading", level: u === "##" ? 2 : 3, children: f }));
  }
  return i(), r(), c;
}
function O(t, e = {}) {
  if (!h(t) || !h(t.about)) return null;
  const c = typeof t.lang == "string" ? t.lang : void 0, o = (r) => k(r, e.lang, c), l = _(o(t.about.body), e), i = [];
  for (const r of Array.isArray(t.about.links) ? t.about.links : []) {
    if (i.length >= 100) break;
    if (!h(r)) continue;
    const s = b(r.url), n = o(r.label);
    s !== void 0 && n && i.push({ label: n, href: s });
  }
  return l.length === 0 && i.length === 0 ? null : { title: o(t.appName), description: o(t.description), body: l, links: i };
}
const L = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }, a = (t) => t.replace(/[&<>"']/g, (e) => L[e]);
function v(t, e = {}) {
  const c = e.titleLevel ?? 1, o = e.newTab === !1 ? "" : ' target="_blank" rel="noopener noreferrer"', l = (s, n) => `<a href="${a(s)}"${o}>${a(n)}</a>`, i = (s) => s.map((n) => n.type === "text" ? a(n.text) : n.type === "break" ? "<br>" : n.type === "link" ? l(n.href, n.text) : `<img src="${a(n.src)}" alt="${a(n.alt)}" loading="lazy">`).join(""), r = [];
  c > 0 && t.title && r.push(`<h${c} class="about-title">${a(t.title)}</h${c}>`), t.description && r.push(`<p class="about-description">${a(t.description).replace(/\r\n|\r|\n/g, "<br>")}</p>`);
  for (const s of t.body)
    if (s.type === "paragraph") r.push(`<p>${i(s.children)}</p>`);
    else if (s.type === "list") r.push(`<ul>${s.items.map((n) => `<li>${i(n)}</li>`).join("")}</ul>`);
    else {
      const n = `h${Math.min(6, Math.max(1, c) + s.level - 1)}`;
      r.push(`<${n}>${i(s.children)}</${n}>`);
    }
  return t.links.length && r.push(`<ul class="about-links">${t.links.map((s) => `<li>${l(s.href, s.label)}</li>`).join("")}</ul>`), r.join(`
`);
}
export {
  M as ABOUT_BODY_MAX,
  B as ABOUT_LINKS_MAX,
  _ as parseAboutBody,
  v as renderAboutHtml,
  O as resolveAbout,
  A as safeAboutImage,
  b as safeAboutLink
};
//# sourceMappingURL=maplat_core_about.js.map
