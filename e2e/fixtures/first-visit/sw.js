// 試験用: Weiwudi の Service Worker を包み、有効化を遅らせる。
// UI が Service Worker を直接登録する構成で、制御が始まる前の競合を強制するために使う。
// ?delay=ミリ秒 で install の完了を遅らせる（既定 1500）。
importScripts("/weiwudi-sw.js");

self.addEventListener("install", (event) => {
  const delay = Number(
    new URL(self.location.href).searchParams.get("delay") || 1500
  );
  event.waitUntil(new Promise((resolve) => setTimeout(resolve, delay)));
});
