// demo/icon-animation.html の操作。要素の公開面（addMarker・addPoiLayer・iconAnimation）だけを使う。
import "../src/element.ts"; // 副作用で <maplat-app> を登録（パッケージでは "@maplat/core/element"）
import type { MaplatAppElement } from "../src/element.ts";

const el = document.getElementById("app") as MaplatAppElement;
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

el.addEventListener("lifecycle:ui-ready", () => {
  $("status").textContent = el.supports("icon-animation") ? "icon-animation: 対応" : "icon-animation: 非対応の実装です";
});

const EFFECTS = ["pulse", "ripple", "bounce"] as const;

/** 画面の中央に 3 × 2 の見本を並べる。 */
$("samples").addEventListener("click", async () => {
  const rect = el.getBoundingClientRect();
  el.clearMarker();
  for (const [row, when] of (["always", "selected"] as const).entries()) {
    for (const [col, type] of EFFECTS.entries()) {
      const p = await el.clientPointToLngLat(rect.left + rect.width / 2 + (col - 1) * 90, rect.top + rect.height / 2 + (row - 0.2) * 110);
      if (p) el.addMarker({ lnglat: [p.longitude, p.latitude], name: `${type} / ${when}`, iconAnimation: { type, when } }, "main");
    }
  }
});
$("clear").addEventListener("click", () => el.clearMarker());

/** 400 件を画面いっぱいに散らして、全部動かす。 */
$("many").addEventListener("click", async () => {
  const rect = el.getBoundingClientRect();
  const a = await el.clientPointToLngLat(rect.left + 40, rect.top + 60);
  const b = await el.clientPointToLngLat(rect.right - 40, rect.bottom - 40);
  if (!a || !b) return;
  el.removePoiLayer("many");
  el.addPoiLayer("many", { name: "400 件", iconAnimation: "pulse", pois: [] });
  let seed = 96;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 400; i++) {
    el.addMarker({ lnglat: [Math.min(a.longitude, b.longitude) + rnd() * Math.abs(b.longitude - a.longitude), Math.min(a.latitude, b.latitude) + rnd() * Math.abs(b.latitude - a.latitude)], name: `p${i}` }, "many");
  }
});
$("many-clear").addEventListener("click", () => el.removePoiLayer("many"));

/** 直近 1 秒の描き直しの回数（地図の postrender）。 */
setInterval(() => {
  const map = (el as unknown as { app?: { mapObject?: { on(t: string, f: () => void): unknown; un(t: string, f: () => void): unknown } } }).app?.mapObject;
  if (!map) return;
  let n = 0;
  const count = () => n++;
  map.on("postrender", count);
  setTimeout(() => {
    map.un("postrender", count);
    $("rate").textContent = String(n);
  }, 1000);
}, 2000);
