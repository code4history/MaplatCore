// e2e/icon-animation.html の中身: 動くピン（機能 icon-animation）を実ブラウザで確かめるための道具。
// 実物の Core の要素（src/element.ts）を 1 つ置き、e2e/icon-animation.spec.ts が window.__t を呼ぶ。
import "../src/element";

type AnyEl = HTMLElement & Record<string, any>;

// 外へ通信しない設定（古地図 2 枚はこのリポジトリの tiles/・現代の地図は e2e が差し込む無地のタイル）。
const el = document.createElement("maplat-app") as AnyEl;
el.id = "app";
el.setting = {
  appName: "icon-animation e2e",
  lang: "ja",
  homePosition: [141.149989, 39.699952],
  defaultZoom: 14,
  zoomRestriction: true,
  startFrom: "morioka_ndl",
  sources: [
    { mapID: "morioka_ndl", settingFile: "maps/morioka_ndl.json", label: "1644 正保城絵図", url: "tiles/morioka_ndl/{z}/{x}/{y}.jpg" },
    { mapID: "morioka", settingFile: "maps/morioka.json", label: "1735 奥州盛岡城図", url: "tiles/morioka/{z}/{x}/{y}.jpg" },
    { mapID: "e2e_base", maptype: "base", label: "e2e base", url: "tiles/e2e_base/{z}/{x}/{y}.png", maxZoom: 18, minZoom: 10 }
  ]
};
// ?settingPoi=1: 設定ファイルに書いた POI（POI のレイヤーの iconAnimation）。要素を外して付け直す試験で使う
if (new URLSearchParams(location.search).get("settingPoi") === "1") {
  const c = document.createElement("canvas");
  c.width = 20;
  c.height = 40;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#e00000";
  ctx.fillRect(0, 0, 20, 40);
  el.setting = {
    ...el.setting,
    pois: { event: { name: "event", icon: c.toDataURL("image/png"), iconAnimation: "pulse", pois: [{ id: "s1", name: "s1", lnglat: [141.149989, 39.699952] }] } }
  };
}
document.body.appendChild(el);

/** クリックの数（clickMarker・clickMap）。 */
const events = { marker: 0, map: 0 };
el.addEventListener("clickMarker", () => events.marker++);
el.addEventListener("clickMap", () => events.map++);

const frame = () => new Promise<void>(r => requestAnimationFrame(() => r()));
const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
const app = () => el.app as any;
const front = () => app().mapObject;
const back = () => app().backMap;
const display = () => {
  const d = (el.app as any)?.__iconAnimation;
  return d && { state: d.state, get running(): boolean { return d.state.running; } };
};

/** 床の無い見た目の確認用に、幅 20×高さ 40 の赤い四角の PNG（data URL）。錨は下端の中央なので、箱はそのまま測れる。 */
function boxIcon(w = 20, h = 40, color = "#e00000"): string {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, h);
  return c.toDataURL("image/png");
}

/** コマを横に columns ずつ並べた画像（コマごとに 1 色の四角）。 */
const FRAME_COLORS = ["#e00000", "#00a000", "#0000e0", "#e0a000"];
function sheetIcon(w = 20, h = 40, frames = 4, columns = frames): string {
  const c = document.createElement("canvas");
  c.width = w * columns;
  c.height = h * Math.ceil(frames / columns);
  const ctx = c.getContext("2d")!;
  for (let i = 0; i < frames; i++) {
    ctx.fillStyle = FRAME_COLORS[i % FRAME_COLORS.length]!;
    ctx.fillRect((i % columns) * w, Math.floor(i / columns) * h, w, h);
  }
  return c.toDataURL("image/png");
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

/** 画面の中（四辺から margin 内側）の経緯度の箱 [西, 南, 東, 北]。 */
async function viewBox(margin = 60): Promise<[number, number, number, number]> {
  const rect = el.getBoundingClientRect();
  const a = await el.clientPointToLngLat(rect.left + margin, rect.top + margin);
  const b = await el.clientPointToLngLat(rect.right - margin, rect.bottom - margin);
  return [Math.min(a.longitude, b.longitude), Math.min(a.latitude, b.latitude), Math.max(a.longitude, b.longitude), Math.max(a.latitude, b.latitude)];
}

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

/** n 件の POI を箱の中へ散らす（全部に同じ iconAnimation）。 */
function makePois(n: number, box: [number, number, number, number], extra: Record<string, unknown> = {}) {
  const r = rng(96);
  return Array.from({ length: n }, (_, i) => ({
    id: `p${i}`,
    name: `p${i}`,
    lnglat: [box[0] + r() * (box[2] - box[0]), box[1] + r() * (box[3] - box[1])],
    ...extra
  }));
}

/** 前面の地図の viewport にある canvas の全部。 */
function frontCanvases(): HTMLCanvasElement[] {
  return Array.from(front().getViewport().querySelectorAll("canvas")) as HTMLCanvasElement[];
}

/** 前面の地図の見た目を、要素の左上を原点にした 1 枚の画素にまとめる（地図の下の層は隠しておくこと）。 */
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

/** 地図の下の層（古地図・重ね地図）を隠す（ピンの画素だけを見るため）。 */
function hideBase(hidden = true) {
  const map = front();
  map.getLayers().item(0).setVisible(!hidden);
  map.getLayer("overlay").setVisible(!hidden);
}

/**
 * 時計の段が target（周期の中の位置）になるのを待ち、その段で同期に描き直して、点 (cx, cy) のまわりの
 * 不透明な画素（不透明度 60 以上）の外接の箱を返す。段の読み取りと描画は同じ同期の区間なので、時刻に依らず決まる。
 */
async function boxAtStep(target: number, period: number, cx: number, cy: number, limitMs = 10000) {
  const started = performance.now();
  for (;;) {
    const state = display().state;
    if (state.step % period === target) break;
    if (performance.now() - started > limitMs) throw new Error(`step ${target} did not come (now ${state.step})`);
    await frame();
  }
  const step = display().state.step;
  front().getLayer("marker").changed();
  front().renderSync();
  const g = grab();
  let minX = 1e9, minY = 1e9, maxX = -1, maxY = -1, count = 0;
  for (let y = Math.max(0, Math.round(cy - 120)); y <= Math.min(g.height - 1, Math.round(cy + 60)); y++) {
    for (let x = Math.max(0, Math.round(cx - 120)); x <= Math.min(g.width - 1, Math.round(cx + 120)); x++) {
      if (g.data[(y * g.width + x) * 4 + 3]! >= 60) {
        count++;
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
    }
  }
  return { step, count, minX, minY, maxX, maxY, w: count ? maxX - minX + 1 : 0, h: count ? maxY - minY + 1 : 0 };
}

/**
 * 効果の連続した写真。steps（周期の中の位置）の順に、その段で同期に描き直して、点 (cx, cy) のまわりを切り出し、
 * 横に並べた 1 枚の PNG（data URL）にする。下の層は隠さない（地図の上での見え方を見る）。
 */
async function strip(steps: number[], period: number, cx: number, cy: number, scale = 3): Promise<string> {
  const W = 110;
  const H = 120;
  const out = document.createElement("canvas");
  out.width = W * scale * steps.length;
  out.height = H * scale;
  const octx = out.getContext("2d")!;
  octx.imageSmoothingEnabled = false;
  for (let i = 0; i < steps.length; i++) {
    const started = performance.now();
    for (;;) {
      if (display().state.step % period === steps[i]) break;
      if (performance.now() - started > 10000) throw new Error(`step ${steps[i]} did not come`);
      await frame();
    }
    front().getLayer("marker").changed();
    front().renderSync();
    const g = grab();
    const tmp = document.createElement("canvas");
    tmp.width = g.width;
    tmp.height = g.height;
    tmp.getContext("2d")!.putImageData(new ImageData(g.data, g.width, g.height), 0, 0);
    octx.drawImage(tmp, cx - W / 2, cy - H + 25, W, H, i * W * scale, 0, W * scale, H * scale);
    octx.fillStyle = "#000";
    octx.font = `${10 * 1}px sans-serif`;
    octx.fillText(`step ${steps[i]}`, i * W * scale + 4, 12);
  }
  return out.toDataURL("image/png");
}

/** 段が target（周期の中の位置）の姿で同期に描き直して、点 (x, y) の画素 [r, g, b, a] を返す。 */
async function pixelAtStep(target: number, period: number, x: number, y: number, limitMs = 10000) {
  const started = performance.now();
  while (display().state.step % period !== target) {
    if (performance.now() - started > limitMs) throw new Error(`step ${target} did not come`);
    await frame();
  }
  front().getLayer("marker").changed();
  front().renderSync();
  const g = grab();
  const i = (Math.round(y) * g.width + Math.round(x)) * 4;
  return [g.data[i]!, g.data[i + 1]!, g.data[i + 2]!, g.data[i + 3]!];
}

/** 点 (x, y) より下（ピンの下）で、不透明な画素のいちばん下の y。広がる輪の下端を測る。無ければ null。 */
function lowestBelow(x: number, y: number): number | null {
  const g = grab();
  for (let yy = Math.min(g.height - 1, Math.round(y) + 60); yy > Math.round(y); yy--) {
    if (g.data[(yy * g.width + Math.round(x)) * 4 + 3]! >= 60) return yy;
  }
  return null;
}

/** 2 秒間などの間の、前面・背面の地図の描画の回数（postrender）。 */
async function countRenders(ms: number): Promise<{ front: number; back: number }> {
  let f = 0;
  let b = 0;
  const onF = () => f++;
  const onB = () => b++;
  front().on("postrender", onF);
  back()?.on("postrender", onB);
  await sleep(ms);
  front().un("postrender", onF);
  back()?.un("postrender", onB);
  return { front: f, back: b };
}

/** 全部のピンが同じ描き直しを同期に何回かして、1 回の時間（ms）の中央値。 */
function redrawMedian(count = 60): number {
  const map = front();
  const times: number[] = [];
  for (let i = 0; i < count; i++) {
    map.getLayer("marker").changed();
    const t = performance.now();
    map.renderSync();
    times.push(performance.now() - t);
  }
  times.sort((a, b) => a - b);
  return times[Math.floor(times.length / 2)]!;
}

/** 前面・背面の marker 層の地物の数。 */
const markerCount = (which: "front" | "back" = "front") => (which === "front" ? front() : back())?.getSource?.("marker")?.getFeatures?.().length ?? 0;

/** document.visibilityState を上書きして visibilitychange を出す（headless では隠せないため）。 */
function setVisibility(state: "visible" | "hidden") {
  Object.defineProperty(document, "visibilityState", { configurable: true, get: () => state });
  document.dispatchEvent(new Event("visibilitychange"));
}

const rafLeft = (() => {
  // 要素を外した後に requestAnimationFrame が残らないことを見るための、頼んだ・実行した・取り消した数の控え
  let requested = 0;
  let cancelled = 0;
  const raf = window.requestAnimationFrame.bind(window);
  const caf = window.cancelAnimationFrame.bind(window);
  const live = new Set<number>();
  window.requestAnimationFrame = (cb: FrameRequestCallback) => {
    requested++;
    const id = raf(t => {
      live.delete(id);
      cb(t);
    });
    live.add(id);
    return id;
  };
  window.cancelAnimationFrame = (id: number) => {
    cancelled++;
    live.delete(id);
    caf(id);
  };
  return () => ({ requested, cancelled, live: live.size });
})();

(window as any).__t = {
  el,
  boxIcon,
  sheetIcon,
  front,
  back,
  display,
  renderComplete,
  viewBox,
  makePois,
  grab,
  hideBase,
  boxAtStep,
  lowestBelow,
  pixelAtStep,
  strip,
  events,
  countRenders,
  redrawMedian,
  markerCount,
  setVisibility,
  rafLeft,
  frame,
  sleep,
  async ready() {
    await el.ready;
    await renderComplete();
    await sleep(500);
    return el.currentMapId;
  }
};
(window as any).__animPageReady = true;
