// e2e/text-layer.html の中身: 文字のレイヤー（機能 text-layer）を実ブラウザで確かめるための道具。
// 実物の Core の要素（src/element.ts）を 1 つ置き、e2e/text-layer.spec.ts が window.__t を呼ぶ。
import "../src/element";

type AnyEl = HTMLElement & Record<string, any>;

// 既定は外へ通信しない設定（古地図 2 枚はこのリポジトリの tiles/・現代の地図は e2e が差し込む無地のタイル）。
// ?real=1 は本物の見本（apps/morioka.json。背景に地理院地図・OSM を使うので外へ通信する）で、写真の撮影にだけ使う。
const real = new URLSearchParams(location.search).get("real") === "1";
const el = document.createElement("maplat-app") as AnyEl;
el.id = "app";
if (real) {
  el.setAttribute("app-id", "morioka");
  el.setAttribute("map-id", "morioka_ndl");
} else {
  el.setting = {
    appName: "text-layer e2e",
    lang: "ja",
    homePosition: [141.149989, 39.699952],
    defaultZoom: 14,
    zoomRestriction: true,
    startFrom: "morioka_ndl",
    sources: [
      { mapID: "morioka_ndl", settingFile: "maps/morioka_ndl.json", label: "1644 正保城絵図", url: "tiles/morioka_ndl/{z}/{x}/{y}.jpg" },
      { mapID: "morioka", settingFile: "maps/morioka.json", label: "1735 奥州盛岡城図", url: "tiles/morioka/{z}/{x}/{y}.jpg" },
      // 現代の地図の代わり（e2e が /tiles/e2e_base/ の要求に無地のタイルを返す）
      { mapID: "e2e_base", maptype: "base", label: "e2e base", url: "tiles/e2e_base/{z}/{x}/{y}.png", maxZoom: 18, minZoom: 10 }
    ]
  };
}
document.body.appendChild(el);

/** 再現できる乱数（mulberry32）。 */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const frame = () => new Promise<void>(r => requestAnimationFrame(() => r()));
const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
const app = () => el.app as any;
const front = () => app().mapObject;
const back = () => app().backMap;

/** 層の地物（前面・背面）。 */
function features(which: "front" | "back" = "front"): any[] {
  const map = which === "front" ? front() : back();
  return map?.getSource?.("text")?.getFeatures?.() ?? [];
}

/** 次の rendercomplete まで待つ（上限つき）。 */
function renderComplete(limitMs = 20000): Promise<boolean> {
  return new Promise(resolve => {
    const map = front();
    const timer = setTimeout(() => resolve(false), limitMs);
    map.once("rendercomplete", () => {
      clearTimeout(timer);
      resolve(true);
    });
    map.render();
  });
}

/** 画面の中（四辺から margin 内側）の経緯度の箱 [西, 南, 東, 北]。回転 0 の地図で使う。 */
async function viewBox(margin = 80): Promise<[number, number, number, number]> {
  const rect = el.getBoundingClientRect();
  const a = await el.clientPointToLngLat(rect.left + margin, rect.top + margin);
  const b = await el.clientPointToLngLat(rect.right - margin, rect.bottom - margin);
  return [Math.min(a.longitude, b.longitude), Math.min(a.latitude, b.latitude), Math.max(a.longitude, b.longitude), Math.max(a.latitude, b.latitude)];
}

/** 件ごとに違う漢字 2〜6 字の文字を、箱の中へ散らして n 件作る。 */
function makeItems(n: number, box: [number, number, number, number], extra: Record<string, unknown> = {}) {
  const rt = rng(241);
  const rp = rng(258);
  const items: Array<Record<string, unknown>> = [];
  for (let i = 0; i < n; i++) {
    const len = 2 + Math.floor(rt() * 5);
    let text = "";
    for (let k = 0; k < len; k++) text += String.fromCodePoint(0x4e00 + Math.floor(rt() * 2000));
    items.push({
      id: `i${i}`,
      text,
      lnglat: [box[0] + rp() * (box[2] - box[0]), box[1] + rp() * (box[3] - box[1])],
      ...extra
    });
  }
  return items;
}

/** 前面の地図の viewport にある canvas の全部（OpenLayers は層をまとめた canvas に描くことがあるので、層ごとには読まない）。 */
function frontCanvases(): HTMLCanvasElement[] {
  return Array.from(front().getViewport().querySelectorAll("canvas")) as HTMLCanvasElement[];
}

/**
 * 前面の地図の見た目を、要素の左上を原点にした 1 枚の画素にまとめる。OpenLayers は地図を回しているとき、層の canvas を
 * 大きく作って CSS の変形（回転）をかけるので、変形ごと写してから読む（地図の層は隠しておくこと）。
 */
function grab(): { data: Uint8ClampedArray; width: number; height: number } {
  const width = el.clientWidth;
  const height = el.clientHeight;
  const out = document.createElement("canvas");
  out.width = width;
  out.height = height;
  const ctx = out.getContext("2d")!;
  for (const canvas of frontCanvases()) {
    const cssW = parseFloat(canvas.style.width) || canvas.width;
    const cssH = parseFloat(canvas.style.height) || canvas.height;
    ctx.save();
    ctx.setTransform(canvas.style.transform ? new DOMMatrix(canvas.style.transform) : new DOMMatrix());
    ctx.drawImage(canvas, 0, 0, cssW, cssH);
    ctx.restore();
  }
  return { data: ctx.getImageData(0, 0, width, height).data, width, height };
}

type Grab = ReturnType<typeof grab>;
const alphaIn = (g: Grab, x: number, y: number): number => {
  const px = Math.round(x);
  const py = Math.round(y);
  return px < 0 || py < 0 || px >= g.width || py >= g.height ? 0 : g.data[(py * g.width + px) * 4 + 3];
};

/** 前面の地図の、要素の左上を原点にした画素 (x, y) の不透明度（0〜255）。地図の層は隠しておくこと。 */
function alphaAt(x: number, y: number): number {
  return alphaIn(grab(), x, y);
}

/** 調べるための控え: 前面の地図の canvas ごとの大きさ・CSS の変形・不透明な画素の数。 */
function canvasInfo() {
  return frontCanvases().map(canvas => {
    const data = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height).data;
    let count = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i] >= 60) count++;
    return { w: canvas.width, h: canvas.height, transform: canvas.style.transform, count };
  });
}

/** 前面の地図の全体で、不透明度が 60 以上の画素の数。 */
function alphaCountAll(): number {
  const g = grab();
  let count = 0;
  for (let i = 3; i < g.data.length; i += 4) if (g.data[i] >= 60) count++;
  return count;
}

/** 点 (cx, cy)（要素の左上が原点）のまわり rx × ry の、不透明度が 60 以上の画素の数と外接の箱。 */
function alphaStats(cx: number, cy: number, rx = 120, ry = 90) {
  const g = grab();
  let count = 0, minX = 1e9, minY = 1e9, maxX = -1, maxY = -1;
  for (let y = Math.max(0, Math.round(cy - ry)); y <= Math.round(cy + 10); y++) {
    for (let x = Math.max(0, Math.round(cx - rx)); x <= Math.round(cx + rx); x++) {
      if (alphaIn(g, x, y) >= 60) {
        count++;
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
    }
  }
  return { count, minX, minY, maxX, maxY, w: count ? maxX - minX + 1 : 0, h: count ? maxY - minY + 1 : 0 };
}

/** 地点 (x, y) から上へ向かって、下地の下端（不透明度 60 以上の最も下の画素）までの距離。点の 8px 左の列で見る（点・縁を避ける）。無ければ null。 */
function plateGap(x: number, y: number): number | null {
  const g = grab();
  for (let yy = Math.round(y); yy >= Math.round(y) - 70; yy--) {
    if (alphaIn(g, x - 8, yy) >= 60) return y - yy;
  }
  return null;
}

/** 地図の下の層（古地図・重ね地図）を隠す（文字の画素だけを見るため）。 */
function hideBase(hidden = true) {
  const map = front();
  map.getLayers().item(0).setVisible(!hidden);
  map.getLayer("overlay").setVisible(!hidden);
}

/** 点 (x, y) のまわりに文字の画素が出るまで待つ（最大 limitMs）。出るまでに待った ms と、その時の外接の箱を返す。 */
async function waitForText(x: number, y: number, limitMs = 5000) {
  const startedAt = performance.now();
  let stats = alphaStats(x, y, 200, 120);
  while (stats.count === 0 && performance.now() - startedAt < limitMs) {
    map_render();
    await sleep(100);
    stats = alphaStats(x, y, 200, 120);
  }
  return { waitedMs: Math.round(performance.now() - startedAt), ...stats };
}

function map_render() {
  front().render();
}

/** 渡してから描き終わるまで（ms）。地物が層に載り、その後の rendercomplete まで。 */
async function timeToDraw(layerId: string, spec: Record<string, unknown>, expected: number): Promise<number> {
  const startedAt = performance.now();
  el.setTextLayer(layerId, spec);
  const limit = startedAt + 30000;
  while (features("front").length + features("back").length < expected && performance.now() < limit) await frame();
  await renderComplete();
  return performance.now() - startedAt;
}

/** 視点を少しずつ動かしながら同期で描き、1 コマの時間の中央値（ms）。 */
function frameMedian(count = 30): number {
  const map = front();
  const view = map.getView();
  const c0 = view.getCenter();
  const res = view.getResolution();
  const times: number[] = [];
  for (let i = 0; i < count; i++) {
    view.setCenter([c0[0] + i * res * 2, c0[1] + i * res]);
    const t = performance.now();
    map.renderSync();
    times.push(performance.now() - t);
  }
  view.setCenter(c0);
  times.sort((a, b) => a - b);
  return times[Math.floor(times.length / 2)];
}

/** 層の地物が、どのレイヤーのものか。 */
function featureLayers(which: "front" | "back" = "front"): Record<string, number> {
  const out: Record<string, number> = {};
  for (const f of features(which)) out[f.get("l")] = (out[f.get("l")] ?? 0) + 1;
  return out;
}

const log: string[] = [];
(window as any).__t = {
  el,
  log,
  features,
  featureLayers,
  renderComplete,
  viewBox,
  makeItems,
  alphaAt,
  alphaStats,
  alphaCountAll,
  waitForText,
  canvasInfo,
  plateGap,
  hideBase,
  timeToDraw,
  frameMedian,
  frame,
  sleep,
  async ready() {
    await el.ready;
    // 初めの描画が落ち着くまで
    await renderComplete();
    await sleep(500);
    return el.currentMapId;
  }
};
(window as any).__textPageReady = true;
