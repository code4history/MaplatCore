// 動くピン（機能 icon-animation）を、実物の Core で実ブラウザ（Chromium）に描いて確かめる。
//   - 動く: 効果ごとに、段を決めて同期に描き直して画素の箱を測る（pulse は 1.15 倍・bounce は 12 px 上・ripple は段 16 で輪の直径 28 px）
//   - 重さ: 400 件を全部動かして全部が画面に入るとき、1 回の描き直しの中央値・1 秒の描画の回数（環境変数 ICON_ANIMATION_TIMING=1 のときだけ合否。普段は数字を出すだけ）
//   - 止まる: 動くピンが 0 件・全部が画面の外・ページが隠れている・「動きを減らす」設定、のそれぞれで 2 秒間の描画が 0 回（いつでも合否）
//   - 動きを減らす: 1 秒あけた 2 枚が同じ。ripple は止まった輪が在る。設定の切り替えにその場で従う
//   - when: "selected": 選ぶ前は止まり、選ぶと動き、選択を外すと 0 回に戻る
//   - 当たり: 動くピンの中を押すと clickMarker・広がる輪だけの点は clickMap
//   - コマ送りの画像（sprite）: 1 コマだけが描かれて順に送られる。動かさない間は 1 コマ目。押せるのも 1 コマの分
//   - 範囲外: 紙の外の動くピンが背面の地図で動く。hide-outside-pois で出ない
//   - 地図を切り替えても動き続ける。要素を外すと止まり、付け直すと動く
//   - 外への通信が 0 件
//   - 連続した写真（環境変数 ICON_SHOTS があるときだけ撮る）
// 実行: node_modules/.bin/playwright test --config=e2e/icon-animation.playwright.config.ts（単独・port 5197）
// CI（pnpm run test:e2e:ci＝playwright-ci.config.ts）でも拾われる（時間・回数の上限と写真は環境変数を立てたときだけ）。
import { test, expect, type Page } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'fs';
import { loadavg } from 'os';

const SHOTS = process.env.ICON_SHOTS;
const TIMING = process.env.ICON_ANIMATION_TIMING === '1';
const withinLimit = (value: number, limit: number) => {
  if (TIMING) expect(value).toBeLessThanOrEqual(limit);
};

type T = Record<string, (...args: any[]) => any> & Record<string, any>;
const t = (page: Page) => ({
  eval: <R, A = undefined>(fn: (t: T, arg: A) => R | Promise<R>, arg?: A): Promise<R> =>
    page.evaluate(`(async () => { const __t = window.__t; return (${fn.toString()})(__t, ${JSON.stringify(arg)}); })()`) as Promise<R>
});

const BASE_TILE = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

async function open(page: Page, external: string[] = [], errors: string[] = [], query = '') {
  await page.route('**/tiles/e2e_base/**', route => route.fulfill({ status: 200, contentType: 'image/png', body: BASE_TILE }));
  page.on('request', req => {
    const url = new URL(req.url());
    if (/^https?:$/.test(url.protocol) && !['127.0.0.1', 'localhost'].includes(url.hostname)) external.push(req.url());
  });
  page.on('pageerror', err => errors.push(String(err)));
  await page.setViewportSize({ width: 1300, height: 820 });
  await page.goto(`/e2e/icon-animation.html${query}`);
  await page.waitForFunction(() => (window as any).__animPageReady === true, undefined, { timeout: 90000 });
  await page.evaluate(() => (window as any).__t.ready());
}

/** 地図の中央（要素の座標で 640, 400）に、動く効果の POI を 1 件足す。 */
async function addCenterPin(page: Page, animation: unknown, extra: Record<string, unknown> = {}) {
  return t(page).eval(
    async (__t, arg) => {
      const el = __t.el;
      const rect = el.getBoundingClientRect();
      const center = await el.clientPointToLngLat(rect.left + 640, rect.top + 400);
      el.addMarker({ lnglat: [center.longitude, center.latitude], name: 'pin', icon: __t.boxIcon(), iconAnimation: arg.animation, ...arg.extra }, 'main');
      await __t.sleep(600);
      return [center.longitude, center.latitude];
    },
    { animation, extra }
  );
}

// 前面・背面の描画の回数の合計（動くピンが前面・背面のどちらに載っていても同じに数える）
const renders = (page: Page, ms = 2000) =>
  t(page).eval((__t, arg) => __t.countRenders(arg), ms).then(r => ({ ...r, total: r.front + r.back })) as Promise<{ front: number; back: number; total: number }>;

test('動く: pulse は 1.15 倍（±2 px）・bounce は 12 px 上（±2 px）・ripple は段 16 で輪の直径 28 px（±3 px）。外への通信は 0 件', async ({ page }) => {
  test.setTimeout(180_000);
  const external: string[] = [];
  const errors: string[] = [];
  await open(page, external, errors);
  await t(page).eval(__t => __t.hideBase());

  // pulse: 段 0 で箱の高さが 40・段 12 で 46
  await addCenterPin(page, 'pulse');
  const pulse0 = await t(page).eval(__t => __t.boxAtStep(0, 24, 640, 400));
  const pulse12 = await t(page).eval(__t => __t.boxAtStep(12, 24, 640, 400));
  console.log(`[pulse] 段 0: ${JSON.stringify(pulse0)} / 段 12: ${JSON.stringify(pulse12)}`);
  expect(Math.abs(pulse0.h - 40)).toBeLessThanOrEqual(2);
  expect(Math.abs(pulse12.h - 40 * 1.15)).toBeLessThanOrEqual(2);
  expect(Math.abs(pulse12.w - 20 * 1.15)).toBeLessThanOrEqual(2);
  expect(Math.abs(pulse12.maxY - pulse0.maxY)).toBeLessThanOrEqual(1); // 錨（下端）は動かない

  // 動くピンの在る側（前面）だけを描き直す。点の無い側（背面）は 1 回も描き直さない
  const sides = await renders(page, 1000);
  console.log(`[描き直す側] 前面だけに動くピン: 前面 ${sides.front} 回・背面 ${sides.back} 回`);
  expect(sides.front).toBeGreaterThanOrEqual(5);
  expect(sides.back).toBe(0);

  // bounce: 段 12（休み）で上端、段 6 で 12 px 上
  await t(page).eval(__t => __t.el.clearMarker());
  await addCenterPin(page, 'bounce');
  const rest = await t(page).eval(__t => __t.boxAtStep(12, 24, 640, 400));
  const peak = await t(page).eval(__t => __t.boxAtStep(6, 24, 640, 400));
  console.log(`[bounce] 段 12: ${JSON.stringify(rest)} / 段 6: ${JSON.stringify(peak)}`);
  expect(Math.abs(rest.minY - peak.minY - 12)).toBeLessThanOrEqual(2);
  expect(Math.abs(peak.h - rest.h)).toBeLessThanOrEqual(1);

  // ripple: 段 16 で半径 14（輪の線の中心）。輪の下端（地点から下へ）は 14 + 太さの半分
  await t(page).eval(__t => __t.el.clearMarker());
  await addCenterPin(page, 'ripple');
  const ring = await t(page).eval(async __t => {
    const box = await __t.boxAtStep(16, 32, 640, 400);
    return { box, bottom: __t.lowestBelow(640, 400) };
  });
  const diameter = 2 * (ring.bottom! - 400); // 輪の最も下の画素の行は、線の中心（半径 14）から外へ 1 px の所。地点の行（400）からの距離が、線の中心の半径になる
  console.log(`[ripple] 段 16: 下端 y=${ring.bottom}（地点 400 から ${ring.bottom! - 400} px 下）→ 輪の直径 ${diameter} px。箱 ${JSON.stringify(ring.box)}`);
  expect(Math.abs(diameter - 28)).toBeLessThanOrEqual(3);

  // 輪はピンの下に描かれる: 輪が横切る位置（段 4 で半径約 6.5 px。真上は地点の 6〜7 px 上）のピンの画素は、ピンの色のまま
  const crossing = await t(page).eval(async __t => ({
    top: await __t.pixelAtStep(4, 32, 640, 393),
    side: await __t.pixelAtStep(4, 32, 646, 396)
  }));
  console.log(`[ripple の重なり] 輪が横切る位置のピンの画素: ${JSON.stringify(crossing)}`);
  for (const px of [crossing.top, crossing.side]) {
    expect(px[0]).toBeGreaterThanOrEqual(215); // 赤（#e00000）のまま。輪が上にあると紫に寄って B が上がる
    expect(px[1]).toBeLessThanOrEqual(5);
    expect(px[2]).toBeLessThanOrEqual(5);
    expect(px[3]).toBe(255);
  }

  expect(external).toEqual([]);
  expect(errors).toEqual([]);
});

test('重さ: 400 件を全部動かして全部が画面に入る。1 回の描き直しの中央値 10 ms 以内・1 秒の描画 22 回以内（ICON_ANIMATION_TIMING=1 のとき）', async ({ page }) => {
  test.setTimeout(180_000);
  await open(page);
  const out = await t(page).eval(async __t => {
    const box = await __t.viewBox();
    __t.el.addPoiLayer('bench', { name: 'bench', icon: __t.boxIcon(8, 14), iconAnimation: 'pulse', pois: [] });
    for (const p of __t.makePois(400, box)) __t.el.addMarker(p, 'bench');
    await __t.sleep(1500);
    const shown = __t.markerCount('front') + __t.markerCount('back');
    const running = __t.display().running;
    const redraw: number[] = [];
    for (let i = 0; i < 5; i++) {
      redraw.push(__t.redrawMedian(60));
      await __t.sleep(100);
    }
    redraw.sort((a, b) => a - b);
    const rate = await __t.countRenders(2000);
    return { shown, running, redraw, median: redraw[2], rate };
  });
  console.log(
    `[400 件] 描かれた件数 ${out.shown}・時計 ${out.running ? '回っている' : '止まっている'}・1 回の描き直しの中央値 ${out.median.toFixed(1)} ms（${out.redraw.map((v: number) => v.toFixed(1)).join(' / ')}）・2 秒の描画 ${out.rate.front} 回（1 秒あたり ${(out.rate.front / 2).toFixed(1)} 回）。負荷 ${loadavg().map(v => v.toFixed(1)).join(' / ')}`
  );
  expect(out.shown).toBe(400);
  expect(out.running).toBe(true);
  expect(out.rate.front + out.rate.back).toBeGreaterThan(5); // 動いている（描き直しが続く）
  withinLimit(out.median, 10);
  withinLimit(out.rate.front / 2, 22);
  withinLimit(out.rate.back / 2, 22);
});

test('止まる: 動くピンが 0 件・全部が画面の外・ページが隠れている・動きを減らす設定で、2 秒間の描画は 0 回（動いているときは続く）', async ({ page }) => {
  test.setTimeout(180_000);
  await open(page);
  // 動くピンが 0 件（止まったピンだけ）
  await t(page).eval(async __t => {
    const el = __t.el;
    const rect = el.getBoundingClientRect();
    const c = await el.clientPointToLngLat(rect.left + 500, rect.top + 300);
    for (let i = 0; i < 5; i++) el.addMarker({ lnglat: [c.longitude + i * 0.0005, c.latitude], name: `still${i}` }, 'main');
    await __t.sleep(800);
  });
  const none = await renders(page);
  console.log(`[止まる] 動くピン 0 件: ${none.total} 回`);
  expect(none.total).toBe(0);
  expect(await t(page).eval(__t => __t.display().running)).toBe(false);

  // 全部が画面の外
  await t(page).eval(async __t => {
    const el = __t.el;
    const rect = el.getBoundingClientRect();
    const far = await el.clientPointToLngLat(rect.left + 1280 + 400, rect.top + 400); // 要素の右端から 400 px 外
    el.addMarker({ lnglat: [far.longitude, far.latitude], name: 'far', iconAnimation: 'pulse' }, 'main');
    await __t.sleep(800);
  });
  const offscreen = await renders(page);
  console.log(`[止まる] 動くピンが全部画面の外: ${offscreen.total} 回（marker ${await t(page).eval(__t => __t.markerCount('front'))} 件）`);
  expect(offscreen.total).toBe(0);
  expect(await t(page).eval(__t => __t.display().running)).toBe(false);

  // 画面の中に動くピンを足すと動く（対照）。その後ページを隠す・動きを減らす
  await addCenterPin(page, 'pulse');
  const live = await renders(page, 1000);
  console.log(`[止まる] 対照（画面の中の動くピン）: 1 秒で ${live.total} 回`);
  expect(live.total).toBeGreaterThanOrEqual(5);
  await t(page).eval(__t => __t.setVisibility('hidden'));
  await page.waitForTimeout(300);
  const hidden = await renders(page);
  console.log(`[止まる] ページが隠れている: ${hidden.total} 回`);
  expect(hidden.total).toBe(0);
  expect(await t(page).eval(__t => __t.display().running)).toBe(false);
  await t(page).eval(__t => __t.setVisibility('visible'));
  await page.waitForTimeout(500);
  expect((await renders(page, 1000)).total).toBeGreaterThanOrEqual(5); // 見えると回り直す
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForTimeout(500);
  const reduced = await renders(page);
  console.log(`[止まる] 動きを減らす設定: ${reduced.total} 回`);
  expect(reduced.total).toBe(0);
  expect(await t(page).eval(__t => __t.display().running)).toBe(false);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.waitForTimeout(500);
  expect((await renders(page, 1000)).total).toBeGreaterThanOrEqual(5); // 設定を戻すと動く
});

test('動きを減らす: 1 秒あけた 2 枚が同じ。ripple は止まった輪の画素が在る。設定の切り替えにその場で従う', async ({ page }) => {
  test.setTimeout(180_000);
  await open(page);
  await t(page).eval(__t => __t.hideBase());
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const type of ['pulse', 'bounce', 'ripple']) {
    await t(page).eval(__t => __t.el.clearMarker());
    await addCenterPin(page, type);
    const same = await t(page).eval(async __t => {
      __t.front().renderSync();
      const a = __t.grab().data.slice();
      await __t.sleep(1000);
      __t.front().renderSync();
      const b = __t.grab().data;
      let diff = 0;
      let count = 0;
      for (let i = 0; i < a.length; i++) {
        if (a[i] !== b[i]) diff++;
        if (i % 4 === 3 && a[i] >= 60) count++;
      }
      return { diff, count, ring: __t.lowestBelow(640, 400) };
    });
    console.log(`[動きを減らす] ${type}: 1 秒あけた 2 枚の違う値 ${same.diff} 個・不透明な画素 ${same.count} 個・輪の下端 ${same.ring}`);
    expect(same.diff).toBe(0);
    expect(same.count).toBeGreaterThan(0);
    if (type === 'ripple') expect(same.ring).toBeGreaterThan(400 + 10); // 止まった輪（半径 14）が残る
    else expect(same.ring).toBeNull();
  }
  // 動かしていたものを、その場で止める（切り替えにその場で従う）
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await t(page).eval(__t => __t.el.clearMarker());
  await addCenterPin(page, 'pulse');
  await page.waitForTimeout(500);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForTimeout(500);
  const stopped = await t(page).eval(async __t => {
    __t.front().renderSync();
    const box = (() => {
      const g = __t.grab();
      let minY = 1e9, maxY = -1;
      for (let y = 0; y < g.height; y++) for (let x = 560; x < 720; x++) if (g.data[(y * g.width + x) * 4 + 3] >= 60) { minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
      return maxY - minY + 1;
    })();
    return box;
  });
  expect(Math.abs(stopped - 40)).toBeLessThanOrEqual(2); // 止まったピン（1.0 倍）に戻っている
});

test('when: "selected": 選ぶ前は止まり、選ぶと動き、選択を外すと描画 0 回に戻る', async ({ page }) => {
  test.setTimeout(180_000);
  await open(page);
  await t(page).eval(__t => __t.hideBase());
  await addCenterPin(page, { type: 'pulse', when: 'selected' });
  expect((await renders(page)).total).toBe(0);
  const id = await t(page).eval(__t => __t.el.listPoiLayers().find((l: any) => l.namespaceID === 'main').pois.find((p: any) => p.name === 'pin').namespaceID);
  await t(page).eval((__t, arg) => __t.el.selectMarker(arg), id);
  await page.waitForTimeout(800);
  const running = await renders(page, 1000);
  const changed = await t(page).eval(async __t => {
    // 3 回（0・330・700 ms）撮って、どれか 2 枚が違えばよい（周期の対称で、たまたま同じ姿の 2 点に当たることがあるため）
    const shots: Uint8ClampedArray[] = [];
    for (const wait of [0, 330, 370]) {
      await __t.sleep(wait);
      __t.front().renderSync();
      shots.push(__t.grab().data.slice());
    }
    let diff = 0;
    for (let k = 1; k < shots.length; k++) for (let i = 0; i < shots[0].length; i++) if (shots[0][i] !== shots[k][i]) diff++;
    return diff;
  });
  console.log(`[selected] 選んだ後: 1 秒で ${running.total} 回・3 枚（0・330・700 ms）の違う値 ${changed} 個`);
  expect(running.total).toBeGreaterThanOrEqual(5);
  expect(changed).toBeGreaterThan(0);
  await t(page).eval(__t => __t.el.unselectMarker());
  await page.waitForTimeout(800);
  expect((await renders(page)).total).toBe(0);
});

test('当たり: 動くピンの中を押すと clickMarker。広がる輪だけが通る点（地点の 20 px 右）を押すと clickMap', async ({ page }) => {
  test.setTimeout(180_000);
  await open(page);
  await addCenterPin(page, 'ripple');
  const events = () => t(page).eval(__t => ({ ...__t.events }));
  const rect = await page.locator('maplat-app').boundingBox();
  const at = (x: number, y: number) => page.mouse.click(rect!.x + x, rect!.y + y);
  const before = await events();
  await at(640, 400 - 20); // ピンの胴
  await page.waitForTimeout(500);
  const afterPin = await events();
  expect(afterPin.marker - before.marker).toBe(1);
  expect(afterPin.map - before.map).toBe(0);
  // 輪は地点から半径 4〜24 px。20 px 右は輪の通る点（ピンの幅は 20 px なので、胴の外）。何度か押す（どの段でも輪は当たらない）
  for (let i = 0; i < 4; i++) {
    await at(640 + 20, 400);
    await page.waitForTimeout(250);
  }
  const afterRing = await events();
  console.log(`[当たり] ピンの胴: clickMarker +${afterPin.marker - before.marker}・clickMap +${afterPin.map - before.map}。輪の点を 4 回: clickMarker +${afterRing.marker - afterPin.marker}・clickMap +${afterRing.map - afterPin.map}`);
  expect(afterRing.marker - afterPin.marker).toBe(0);
  expect(afterRing.map - afterPin.map).toBeGreaterThanOrEqual(1);
});

test('sprite: 1 コマずつ（20×40）だけが描かれて順に送られ、選ぶ前・動きを減らす設定・打ち消しでは 1 コマ目で止まる。隣のコマの所は押せない', async ({ page }) => {
  test.setTimeout(180_000);
  const external: string[] = [];
  await open(page, external);
  await t(page).eval(__t => __t.hideBase());
  const sprite = { type: 'sprite', width: 20, height: 40, frames: 4, columns: 2, fps: 5 };
  const sheet = await t(page).eval(__t => __t.sheetIcon(20, 40, 4, 2));
  await addCenterPin(page, sprite, { icon: sheet });
  // 5 fps = 4 段に 1 コマ・4 コマで 16 段
  const colors = [[224, 0, 0], [0, 160, 0], [0, 0, 224], [224, 160, 0]];
  for (const [frame, color] of colors.entries()) {
    const box = await t(page).eval((__t, arg) => __t.boxAtStep(arg, 16, 640, 400), frame * 4 + 1);
    const pixel = await t(page).eval((__t, arg) => __t.pixelAtStep(arg, 16, 640, 380), frame * 4 + 1);
    console.log(`[sprite] コマ ${frame}: ${JSON.stringify(box)}・${JSON.stringify(pixel)}`);
    expect(Math.abs(box.w - 20)).toBeLessThanOrEqual(2);
    expect(Math.abs(box.h - 40)).toBeLessThanOrEqual(2);
    expect(Math.abs(box.maxY - 399)).toBeLessThanOrEqual(2);
    color.forEach((c, i) => expect(Math.abs(pixel[i] - c)).toBeLessThanOrEqual(8));
  }
  // 押せるのは 1 コマの分だけ（画像の全体は幅 40・高さ 80）
  const events = () => t(page).eval(__t => ({ ...__t.events }));
  const rect = await page.locator('maplat-app').boundingBox();
  const before = await events();
  await page.mouse.click(rect!.x + 640, rect!.y + 380);
  await page.waitForTimeout(500);
  const onPin = await events();
  expect(onPin.marker - before.marker).toBe(1);
  await page.mouse.click(rect!.x + 640, rect!.y + 335);
  await page.waitForTimeout(500);
  const above = await events();
  expect(above.marker - onPin.marker).toBe(0);
  expect(above.map - onPin.map).toBe(1);

  // 選ぶ前・打ち消し（レイヤーが sprite・POI が false）・大きさの合わない画像: 描画 0 回で、1 コマ目（合わない画像は全体）
  const still = async (extra: Record<string, unknown>, layerAnimation?: unknown, clockRuns = false) => {
    await t(page).eval(
      async (__t, arg) => {
        const { el } = __t;
        el.clearMarker();
        el.removePoiLayer('anim');
        const r = el.getBoundingClientRect();
        const c = await el.clientPointToLngLat(r.left + 640, r.top + 400);
        el.addPoiLayer('anim', { name: 'anim', icon: arg.sheet, ...(arg.layerAnimation ? { iconAnimation: arg.layerAnimation } : {}), pois: [] });
        el.addMarker({ lnglat: [c.longitude, c.latitude], name: 'still', ...arg.extra }, 'anim');
        await __t.sleep(600);
      },
      { sheet, extra, layerAnimation }
    );
    if (!clockRuns) expect((await renders(page, 1000)).total).toBe(0);
    return t(page).eval(__t => {
      __t.front().renderSync();
      const g = __t.grab();
      let minX = 1e9, maxX = -1, minY = 1e9, maxY = -1;
      for (let y = 260; y <= 440; y++) for (let x = 540; x <= 740; x++) if (g.data[(y * g.width + x) * 4 + 3] >= 60) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
      const i = (380 * g.width + 640) * 4;
      return { w: maxX - minX + 1, h: maxY - minY + 1, color: [...g.data.slice(i, i + 3)] };
    });
  };
  const firstFrame = (r: { w: number; h: number; color: number[] }) => {
    expect(Math.abs(r.w - 20)).toBeLessThanOrEqual(2);
    expect(Math.abs(r.h - 40)).toBeLessThanOrEqual(2);
    expect(Math.abs(r.color[0]! - 224)).toBeLessThanOrEqual(8);
    expect(r.color[1]!).toBeLessThanOrEqual(8);
  };
  firstFrame(await still({ iconAnimation: { ...sprite, when: 'selected' } }));
  firstFrame(await still({ iconAnimation: false }, sprite));
  const wrong = await still({ iconAnimation: { ...sprite, columns: 4 } }, undefined, true);
  console.log(`[sprite] 大きさの合わない画像: ${JSON.stringify(wrong)}`);
  expect(Math.abs(wrong.w - 40)).toBeLessThanOrEqual(2);
  expect(Math.abs(wrong.h - 80)).toBeLessThanOrEqual(2);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  firstFrame(await still({ iconAnimation: sprite }));
  expect(external).toEqual([]);
});

test('範囲外: 古地図の紙の外の動くピンが背面の地図で動く。hide-outside-pois で出ない', async ({ page }) => {
  test.setTimeout(180_000);
  await open(page);
  const out = await t(page).eval(async __t => {
    const el = __t.el;
    const rect = el.getBoundingClientRect();
    const c = await el.clientPointToLngLat(rect.left + 640, rect.top + 400);
    el.addMarker({ lnglat: [c.longitude + 0.6, c.latitude], name: 'far', icon: __t.boxIcon(), iconAnimation: 'pulse' }, 'main');
    // 紙の外のピンの所へ動かす（背面の地図の外も範囲外のまま。紙の外で選べる）
    await __t.sleep(800);
    const shown = { front: __t.markerCount('front'), back: __t.markerCount('back') };
    // 背面のピンは画面の外（0.6° 先）なので、画面の中に見えるのは、その POI へ移動してから
    el.selectMarker(el.listPoiLayers().find((l: any) => l.namespaceID === 'main').pois.find((p: any) => p.name === 'far').namespaceID);
    // 地図がそのピンの所へ動き終わると、時計が回り始める（動いている間はピンが画面の外）
    for (let i = 0; i < 100 && !__t.display().running; i++) await __t.sleep(100);
    await __t.sleep(300);
    const running = __t.display().running;
    const rate = await __t.countRenders(1000);
    el.unselectMarker();
    await __t.sleep(500);
    el.hideOutsidePois = true;
    await __t.sleep(800);
    const hidden = { front: __t.markerCount('front'), back: __t.markerCount('back') };
    return { shown, running, rate, hidden };
  });
  console.log(`[範囲外] ${JSON.stringify(out)}`);
  expect(out.shown.front + out.shown.back).toBe(1);
  expect(out.running).toBe(true);
  expect(out.rate.back + out.rate.front).toBeGreaterThanOrEqual(5);
  expect(out.hidden.front + out.hidden.back).toBe(0);
});

test('地図を切り替えても動き続ける。要素を外すと止まり（rAF が残らない）、付け直すと動く（設定ファイルの POI のレイヤーの iconAnimation）', async ({ page }) => {
  test.setTimeout(180_000);
  await open(page, [], [], '?settingPoi=1');
  const first = await t(page).eval(async __t => {
    await __t.sleep(800);
    return { shown: __t.markerCount('front') + __t.markerCount('back'), running: __t.display().running };
  });
  console.log(`[設定ファイル] 起動後: ${JSON.stringify(first)}`);
  expect(first.shown).toBe(1);
  expect(first.running).toBe(true);
  // 地図の切り替え
  await t(page).eval(async __t => {
    await __t.el.changeMap('morioka');
    await __t.sleep(1000);
  });
  const afterChange = await t(page).eval(async __t => ({ shown: __t.markerCount('front') + __t.markerCount('back'), running: __t.display().running, rate: await __t.countRenders(1000) }));
  console.log(`[地図を切り替えた後] ${JSON.stringify(afterChange)}`);
  expect(afterChange.rate.front + afterChange.rate.back).toBeGreaterThanOrEqual(5);
  // 外す
  const detached = await t(page).eval(async __t => {
    const d = __t.display();
    const before = __t.rafLeft();
    __t.el.remove();
    await __t.sleep(200);
    const mid = __t.rafLeft();
    await __t.sleep(1000);
    const after = __t.rafLeft();
    return { running: d.running, before, mid, after };
  });
  console.log(`[外した後] ${JSON.stringify(detached)}`);
  expect(detached.running).toBe(false);
  expect(detached.after.requested - detached.mid.requested).toBeLessThan(20); // 外した後は requestAnimationFrame を頼み続けない（回っていれば 1 秒に 60 回ほど）
  // 付け直す
  const again = await t(page).eval(async __t => {
    document.body.appendChild(__t.el);
    for (let i = 0; i < 150 && !(__t.display() && __t.display().running); i++) await __t.sleep(100);
    await __t.sleep(500);
    return { shown: __t.markerCount('front') + __t.markerCount('back'), running: __t.display().running, rate: await __t.countRenders(1000) };
  });
  console.log(`[付け直した後] ${JSON.stringify(again)}`);
  expect(again.running).toBe(true);
  expect(again.rate.front + again.rate.back).toBeGreaterThanOrEqual(5);
});

test('連続した写真（ICON_SHOTS があるときだけ撮る）: 3 つの効果 ×（いつも・選んだときだけ・動きを減らす）', async ({ page }) => {
  test.skip(!SHOTS, 'ICON_SHOTS を立てたときだけ撮る');
  test.setTimeout(300_000);
  mkdirSync(SHOTS!, { recursive: true });
  await open(page);
  const save = (name: string, dataUrl: string) => writeFileSync(`${SHOTS}/${name}.png`, Buffer.from(dataUrl.replace(/^data:image\/png;base64,/, ''), 'base64'));
  const periods: Record<string, number> = { pulse: 24, bounce: 24, ripple: 32 };
  const stepsOf = (type: string) => (type === 'ripple' ? [0, 4, 8, 12, 16, 20, 24, 28] : [0, 3, 6, 9, 12, 15, 18, 21]);
  for (const type of ['pulse', 'ripple', 'bounce']) {
    await t(page).eval(__t => __t.el.clearMarker());
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await addCenterPin(page, type);
    save(`${type}-always`, await t(page).eval((__t, arg) => __t.strip(arg.steps, arg.period, 640, 400), { steps: stepsOf(type), period: periods[type] }));
    // 選んだときだけ: 選ぶ前（止まっている）と選んだ後
    await t(page).eval(__t => __t.el.clearMarker());
    await addCenterPin(page, { type, when: 'selected' });
    const id = await t(page).eval(__t => __t.el.listPoiLayers().find((l: any) => l.namespaceID === 'main').pois.find((p: any) => p.name === 'pin').namespaceID);
    const unselected = await t(page).eval(async __t => {
      __t.front().renderSync();
      return __t.grab().data.length;
    });
    expect(unselected).toBeGreaterThan(0);
    await page.screenshot({ path: `${SHOTS}/${type}-selected-before.png`, clip: { x: 640 - 100, y: 400 - 100, width: 200, height: 160 } });
    await t(page).eval((__t, arg) => __t.el.selectMarker(arg), id);
    await page.waitForTimeout(800);
    save(`${type}-selected`, await t(page).eval((__t, arg) => __t.strip(arg.steps, arg.period, 640, 400), { steps: stepsOf(type), period: periods[type] }));
    await t(page).eval(__t => __t.el.unselectMarker());
    // 動きを減らす
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await t(page).eval(__t => __t.el.clearMarker());
    await addCenterPin(page, type);
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${SHOTS}/${type}-reduced.png`, clip: { x: 640 - 100, y: 400 - 100, width: 200, height: 160 } });
  }
});
