// 初回訪問でタイルキャッシュが効かないことがある件（MaplatCore #187）の e2e 用ページ。
// UI 側が Service Worker を直接登録する構成をまねる: 制御が始まるのを待たずに地図を作る。
//
// クエリ:
//   mode=app  （既定）mapSourceFactory で地図を作る。待ちの実装を通る
//   mode=raw  陽性対照。待ちを挟まず Weiwudi.registerMap を呼ぶ（直し前と同じ動き）
//   mode=nosw 「登録なし」の対照。Service Worker を登録しない
//   delay=N   Service Worker の install を N ミリ秒遅らせる（既定 1500）
//   maps=N    作る地図の数（既定 1）。警告が 1 回だけ出るかを見るのに使う
//
// 結果は window.__FIRST_VISIT__ に集める。
import Weiwudi from "@c4h/weiwudi";
import { mapSourceFactory } from "/src/index.ts";

type Result = {
  mode: string;
  delay: number;
  maps: number;
  warns: string[];
  errors: string[];
  registered: boolean;
  controlled: boolean;
  cacheEnable?: boolean;
  cacheEnables?: boolean[];
  rawOk?: boolean;
  rawError?: string;
  rawRetryOk?: boolean;
  rawRetryError?: string;
  elapsedMs?: number;
};

const params = new URLSearchParams(location.search);
const mode = params.get("mode") || "app";
const delay = Number(params.get("delay") || 1500);
const maps = Math.max(1, Number(params.get("maps") || 1));

const result: Result = {
  mode,
  delay,
  maps,
  warns: [],
  errors: [],
  registered: false,
  controlled: false
};
(window as any).__FIRST_VISIT__ = result;

const origWarn = console.warn;
console.warn = (...args: unknown[]) => {
  result.warns.push(args.map(String).join(" "));
  origWarn.apply(console, args);
};
window.addEventListener("error", (e) => result.errors.push(String(e.message)));
window.addEventListener("unhandledrejection", (e) =>
  result.errors.push(String(e.reason))
);

const cacheSourceOption = (n: number) => ({
  mapID: "first-visit-cache" + (n ? "-" + n : ""),
  maptype: "base",
  url: "https://tiles.invalid.test/{z}/{x}/{y}.png",
  enableCache: true,
  homePos: [139.83, 36.02],
  defZoom: 10
});

async function main() {
  const t0 = performance.now();
  if (mode !== "nosw") {
    // register() の完了（登録ができた時点。install・制御の開始は待たない）だけを待って地図へ進む。
    // register() の完了も待たずに地図を作ると、登録がまだ見えず（実測で 5〜30 ミリ秒）、待ちに入らない。
    // その競合はこの試験の範囲の外（呼ぶ側が register() の完了を待つ）
    const reg = await navigator.serviceWorker
      .register("./sw.js?delay=" + delay, { scope: "./" })
      .catch((e: unknown) => {
        result.errors.push(String(e));
        return undefined;
      });
    result.registered = !!reg;
  }

  if (mode === "raw") {
    // 陽性対照: Weiwudi の swCheck は 1 回しか試さない。制御前に呼ぶと、そのページの間は
    // 何度呼んでも失敗する（読み直すまでキャッシュが効かない）。
    try {
      const map = await Weiwudi.registerMap("first-visit-cache", {
        type: "xyz",
        url: "https://tiles.invalid.test/{z}/{x}/{y}.png"
      });
      result.rawOk = !!map;
    } catch (e) {
      result.rawOk = false;
      result.rawError = String(e);
    }
    result.controlled = !!navigator.serviceWorker?.controller;
    // 制御が来た後でも、swCheck の記憶は戻らない
    await new Promise<void>(resolve => {
      if (navigator.serviceWorker?.controller) return resolve();
      const timer = setTimeout(resolve, delay + 5000);
      navigator.serviceWorker?.addEventListener(
        "controllerchange",
        () => {
          clearTimeout(timer);
          resolve();
        },
        { once: true }
      );
    });
    result.controlled = !!navigator.serviceWorker?.controller;
    try {
      const map = await Weiwudi.registerMap("first-visit-cache-2", {
        type: "xyz",
        url: "https://tiles.invalid.test/{z}/{x}/{y}.png"
      });
      result.rawRetryOk = !!map;
    } catch (e) {
      result.rawRetryOk = false;
      result.rawRetryError = String(e);
    }
  } else {
    const enables: boolean[] = [];
    for (let i = 0; i < maps; i++) {
      try {
        const source = await mapSourceFactory(cacheSourceOption(i), {});
        enables.push(!!source?.getCacheEnable?.());
      } catch (e) {
        result.errors.push(String(e));
        enables.push(false);
      }
    }
    result.cacheEnables = enables;
    result.cacheEnable = enables[0];
    result.controlled = !!navigator.serviceWorker?.controller;
  }
  result.elapsedMs = performance.now() - t0;
  (window as any).__FIRST_VISIT_DONE__ = true;
}

void main();
