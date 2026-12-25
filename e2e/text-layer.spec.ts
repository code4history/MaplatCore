// 文字のレイヤー（機能 text-layer。地図の上に文字だけを置く口）を、実物の Core で実ブラウザ（Chromium）に描いて確かめる。
//   - 3,000 件（全部違う文字・全部が画面の中）を渡して、全部描き終わる（時間: 1,000 ms 以内。TEXT_LAYER_TIMING=1 のときだけ合否）
//   - 1 コマの時間: 画面に入る文字が 500 件のとき中央値 33 ms 以内・3,000 件のとき 150 ms 以内（同上。普段は数字を出すだけ）
//   - 外への通信が 0 件
//   - 重なる 2 件は、先の 1 件が残る（先のレイヤー・先の並びが勝つ）
//   - 拡大の範囲の外で消え、内で出る（両端を含む）
//   - mapChanged のハンドラの中で、前の地図に結んだレイヤーの文字が無い／経緯度の文字は切り替えた後に地点の 10px 上
//   - 画面を 90 度回しても、下地の箱が横長のまま
//   - 古地図の紙の外の文字が背面の地図に出る。hide-outside-pois で出なくなる
//   - 隠す・見せるの往復・要素を外して付け直しても文字が出る
//   - 古地図・現代地図の写真（人が見る。環境変数 TEXT_SHOTS があるときだけ撮る。外へ通信する）
// 実行: node_modules/.bin/playwright test --config=e2e/text-layer.playwright.config.ts（単独・port 5199）
// CI（pnpm run test:e2e:ci＝playwright-ci.config.ts）でも拾われる（時間の合否と写真は環境変数を立てたときだけ）。
import { test, expect, type Page } from '@playwright/test';
import { resolve } from 'path';
import { loadavg } from 'os';

const SHOTS = process.env.TEXT_SHOTS || resolve(process.cwd(), 'test-results/text-shots');
// 時間の上限は、環境変数 TEXT_LAYER_TIMING=1 を立てたときだけ合否にする（混んだ機械・CI では数字を出すだけ）。
// 描き終わること・件数・画素・通信の検査は、いつでも合否にする。
const TIMING = process.env.TEXT_LAYER_TIMING === '1';
const withinTime = (value: number, limit: number) => {
  if (TIMING) expect(value).toBeLessThanOrEqual(limit);
};

type T = Record<string, (...args: any[]) => any>;
const t = (page: Page) => ({
  eval: <R, A = undefined>(fn: (t: T, arg: A) => R | Promise<R>, arg?: A): Promise<R> =>
    page.evaluate(`(async () => { const __t = window.__t; return (${fn.toString()})(__t, ${JSON.stringify(arg)}); })()`) as Promise<R>
});

// 現代の地図の代わりの無地のタイル（1×1 の PNG）。外へ通信しない設定（e2e/text-layer-page.ts）が読む
const BASE_TILE = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

async function open(page: Page, external: string[] = [], errors: string[] = [], real = false) {
  await page.route('**/tiles/e2e_base/**', route => route.fulfill({ status: 200, contentType: 'image/png', body: BASE_TILE }));
  page.on('request', req => {
    const url = new URL(req.url());
    if (/^https?:$/.test(url.protocol) && !['127.0.0.1', 'localhost'].includes(url.hostname)) external.push(req.url());
  });
  page.on('pageerror', err => errors.push(String(err)));
  await page.setViewportSize({ width: 1300, height: 820 });
  await page.goto(real ? '/e2e/text-layer.html?real=1' : '/e2e/text-layer.html');
  await page.waitForFunction(() => (window as any).__textPageReady === true, undefined, { timeout: 90000 });
  await page.evaluate(() => (window as any).__t.ready());
}

const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];


test('3,000 件を渡すと全部描き終わる（1,000 ms 以内は TEXT_LAYER_TIMING=1 のとき）。外への通信は 0 件', async ({ page }) => {
  test.setTimeout(180_000);
  const external: string[] = [];
  const errors: string[] = [];
  await open(page, external, errors);
  const times: number[] = [];
  for (let i = 0; i < 5; i++) {
    const ms = await t(page).eval(async __t => {
      __t.el.removeTextLayer('bench');
      await __t.frame();
      await __t.sleep(300);
      const box = await __t.viewBox();
      const items = __t.makeItems(3000, box);
      return __t.timeToDraw('bench', { items }, 3000);
    });
    times.push(ms);
  }
  const shown = await t(page).eval(__t => [__t.features('front').length, __t.features('back').length]);
  console.log(`[3,000 件の描き終わり] ${times.map(v => `${Math.round(v)} ms`).join(' / ')}（中央値 ${Math.round(median(times))} ms）。前面 ${shown[0]}・背面 ${shown[1]}。負荷 ${loadavg().map(v => v.toFixed(1)).join(' / ')}`);
  expect(shown[0] + shown[1]).toBe(3000);
  withinTime(median(times), 1000);
  expect(external).toEqual([]);
  expect(errors).toEqual([]);
});

test('1 コマの時間: 500 件・3,000 件が全部描かれる（中央値 33 ms・150 ms 以内は TEXT_LAYER_TIMING=1 のとき）', async ({ page }) => {
  test.setTimeout(180_000);
  await open(page);
  const result = await t(page).eval(async __t => {
    const box = await __t.viewBox();
    const measure = async (n: number) => {
      __t.el.removeTextLayer('bench');
      __t.el.setTextLayer('bench', { items: __t.makeItems(n, box) });
      await __t.renderComplete();
      await __t.sleep(300);
      const runs: number[] = [];
      __t.frameMedian(30); // 温める（初めの描画の準備）
      for (let i = 0; i < 7; i++) {
        runs.push(__t.frameMedian(30));
        await __t.sleep(100);
      }
      runs.sort((a: number, b: number) => a - b);
      return { runs, median: runs[3], shown: __t.features('front').length + __t.features('back').length };
    };
    const baseline = await measure(1);
    return { baseline, n500: await measure(500), n3000: await measure(3000) };
  });
  console.log(
    `[1 コマ（中央値）] 文字 1 件（地図だけの目安）${result.baseline.median.toFixed(1)} ms・500 件 ${result.n500.median.toFixed(1)} ms（${result.n500.runs.map((v: number) => v.toFixed(1)).join(' / ')}）・3,000 件 ${result.n3000.median.toFixed(1)} ms（${result.n3000.runs.map((v: number) => v.toFixed(1)).join(' / ')}）。負荷 ${loadavg().map(v => v.toFixed(1)).join(' / ')}`
  );
  expect(result.n500.shown).toBe(500);
  expect(result.n3000.shown).toBe(3000);
  withinTime(result.n500.median, 33);
  withinTime(result.n3000.median, 150);
});

test('重なる 2 件は先の 1 件が残る（下地の画素）。先のレイヤー・先の並びが勝つ', async ({ page }) => {
  await open(page);
  const out = await t(page).eval(async __t => {
    __t.hideBase();
    const el = __t.el;
    const rect = el.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const at = async (dx: number) => {
      const p = await el.clientPointToLngLat(rect.left + cx + dx, rect.top + cy);
      return [p.longitude, p.latitude];
    };
    const a = await at(0);
    const b = await at(30); // 箱は 3 字で幅 52 ほど。30px ずらすと重なる
    const probe = async () => {
      await __t.renderComplete();
      await __t.sleep(200);
      // A だけの側（中心の左）・B だけの側（A の箱の右の外）。箱は地点の 10px 上から上へ約 32px
      const y = cy - 20;
      return { aOnly: __t.alphaAt(cx - 15, y), bOnly: __t.alphaAt(cx + 45, y) };
    };
    const A = { id: 'a', text: 'あいう', lnglat: a };
    const B = { id: 'b', text: 'えおか', lnglat: b };
    el.setTextLayer('L', { items: [A, B] });
    const aFirst = await probe();
    const aFirstShown = __t.features('front').map((f: any) => f.get('i')).sort();
    el.setTextLayer('L', { items: [B, A] });
    const bFirst = await probe();
    const bFirstShown = __t.features('front').map((f: any) => f.get('i')).sort();
    // レイヤーをまたぐ: 先に足したレイヤーが勝つ（中身の並びによらない）
    el.removeTextLayer('L');
    el.setTextLayer('first', { items: [B] });
    el.setTextLayer('second', { items: [A] });
    const layerOrder = await probe();
    const layerShown = __t.features('front').map((f: any) => f.get('l'));
    return { aFirst, aFirstShown, bFirst, bFirstShown, layerOrder, layerShown };
  });
  console.log(`[重なり] ${JSON.stringify(out)}`);
  expect(out.aFirst.aOnly).toBeGreaterThan(100);
  expect(out.aFirst.bOnly).toBe(0);
  expect(out.bFirst.bOnly).toBeGreaterThan(100);
  expect(out.bFirst.aOnly).toBe(0);
  // 層の地物は両方が載っている（間引きは描くときに OpenLayers が行う）。勝ち負けは画素で見る
  expect(out.layerShown.sort()).toEqual(['first', 'second']);
  expect(out.layerOrder.bOnly).toBeGreaterThan(100);
  expect(out.layerOrder.aOnly).toBe(0);
});

test('拡大の範囲（レイヤーと文字の両方）の外で消え、内で出る。両端を含む', async ({ page }) => {
  test.setTimeout(120_000);
  await open(page);
  // 視点の往復（setViewpoint の mercZoom → changeViewpoint の mercZoom）は、要求した値とわずかにずれることがある。
  // そこで、落ち着いた後の実際の mercZoom を読み、それを基準に範囲を置く（両端が実際の値のレイヤーも置く）
  const out = await t(page).eval(async __t => {
    const el = __t.el;
    const rect = el.getBoundingClientRect();
    const center = await el.clientPointToLngLat(rect.left + rect.width / 2, rect.top + rect.height / 2);
    const ll = [center.longitude, center.latitude];
    const settle = async (z: number) => {
      el.setViewpoint({ mercZoom: z });
      let last = Number.NaN;
      let stable = 0;
      for (let i = 0; i < 80 && stable < 5; i++) {
        await __t.sleep(100);
        const mz = el.viewpoint ? el.viewpoint.mercZoom : Number.NaN;
        if (Math.abs(mz - last) < 1e-9) stable++;
        else {
          stable = 0;
          last = mz;
        }
      }
      await __t.renderComplete();
      await __t.sleep(150);
      return last as number;
    };
    // 基準の拡大に合わせて範囲を置く（基準 z0 の実際の mercZoom を m とする）
    const m = await settle(15);
    el.setTextLayer('layer-at-m', { minZoom: m, maxZoom: m, items: [{ id: 'L-exact', text: '一', lnglat: ll }] });
    el.setTextLayer('layer-above', { minZoom: m + 0.01, items: [{ id: 'L-above', text: '二', lnglat: ll }] });
    el.setTextLayer('layer-below', { maxZoom: m - 0.01, items: [{ id: 'L-below', text: '三', lnglat: ll }] });
    el.setTextLayer('layer-wide', {
      minZoom: m - 1,
      maxZoom: m + 1,
      items: [
        { id: 'I-in', text: '四', lnglat: ll, minZoom: m - 0.5, maxZoom: m + 0.5 },
        { id: 'I-min-exact', text: '五', lnglat: ll, minZoom: m },
        { id: 'I-max-exact', text: '六', lnglat: ll, maxZoom: m },
        { id: 'I-out-above', text: '七', lnglat: ll, minZoom: m + 0.5 },
        { id: 'I-out-below', text: '八', lnglat: ll, maxZoom: m - 0.5 },
        { id: 'I-plain', text: '九', lnglat: ll }
      ]
    });
    const shown = async () => {
      await __t.renderComplete();
      return __t.features('front').concat(__t.features('back')).map((f: any) => f.get('i')).sort();
    };
    const at: Record<string, any> = {};
    at.base = { mercZoom: m, shown: await shown() };
    for (const z of [12, 17.5]) {
      const mz = await settle(z);
      at[String(z)] = { mercZoom: mz, shown: await shown() };
    }
    const back = await settle(15);
    at.back = { mercZoom: back, shown: await shown() };
    return { m, at };
  });
  console.log(`[拡大の範囲] ${JSON.stringify(out)}`);
  const { m } = out;
  // 基準: 両端が実際の値のレイヤーは出る。範囲の外は出ない。範囲を持たない文字（レイヤーの範囲の中）は出る
  const expectedAt = (mz: number) => {
    const eps = 1e-6;
    const within = (lo: number | undefined, hi: number | undefined) => (lo === undefined || mz >= lo - eps) && (hi === undefined || mz <= hi + eps);
    const ids: string[] = [];
    if (within(m, m)) ids.push('L-exact');
    if (within(m + 0.01, undefined)) ids.push('L-above');
    if (within(undefined, m - 0.01)) ids.push('L-below');
    if (within(m - 1, m + 1)) {
      if (within(m - 0.5, m + 0.5)) ids.push('I-in');
      if (within(m, undefined)) ids.push('I-min-exact');
      if (within(undefined, m)) ids.push('I-max-exact');
      if (within(m + 0.5, undefined)) ids.push('I-out-above');
      if (within(undefined, m - 0.5)) ids.push('I-out-below');
      ids.push('I-plain');
    }
    return ids.sort();
  };
  expect(out.at.base.shown).toEqual(['I-in', 'I-max-exact', 'I-min-exact', 'I-plain', 'L-exact']);
  for (const key of Object.keys(out.at)) expect(out.at[key].shown, `mercZoom ${out.at[key].mercZoom} (${key})`).toEqual(expectedAt(out.at[key].mercZoom));
  // 地図の拡大の制限（zoomRestriction）で届いた拡大でも、範囲の判定は同じ規則で決まる（上の expectedAt）。範囲を持つレイヤーは
  // 基準の拡大の前後で入れ替わる
  expect(out.at['12'].shown).toContain('L-below');
  expect(out.at['17.5'].shown).toContain('L-above');
  expect(Math.abs(out.at.back.mercZoom - m)).toBeLessThan(1e-3);
});

test('地図の切り替え: mapChanged のハンドラの中で前の地図に結んだ文字が 1 つも無い。経緯度の文字は地点の 10px 上に下地の下端', async ({ page }, testInfo) => {
  test.setTimeout(180_000);
  await open(page);
  await t(page).eval(async __t => {
    __t.hideBase();
    const el = __t.el;
    const rect = el.getBoundingClientRect();
    const center = await el.clientPointToLngLat(rect.left + 640, rect.top + 400);
    const app = el.app;
    el.setTextLayer('tied', { mapID: 'morioka_ndl', items: [{ id: 'xy', text: '結び', x: app.from.width / 2, y: app.from.height / 2 }] });
    el.setTextLayer('free', { items: [{ id: 'll', text: '経緯度', lnglat: [center.longitude, center.latitude] }] });
    await __t.renderComplete();
    await __t.sleep(300);
    (window as any).__center = [center.longitude, center.latitude];
  });
  const before = await t(page).eval(__t => __t.featureLayers());
  expect(before).toEqual({ tied: 1, free: 1 });
  const sequence: Record<string, any> = {};
  for (const mapID of ['morioka', 'e2e_base', 'morioka_ndl']) {
    sequence[mapID] = await t(page).eval(async (__t, id: string) => {
      const el = __t.el;
      const app = el.app;
      const rect = el.getBoundingClientRect();
      // 前の地図（morioka_ndl）に結んだ文字が出てはいけないのは、morioka_ndl 以外へ切り替えたとき。全部のコマで見る
      const watch = id !== 'morioka_ndl';
      const violations: string[] = [];
      let switched = false;
      const onPost = () => {
        if (switched && __t.featureLayers().tied) violations.push('postrender');
      };
      app.mapObject.on('postrender', onPost);
      let inHandler: Record<string, number> | null = null;
      let handlerFront = -1;
      let handlerPixels = -1;
      const onMapChanged = () => {
        switched = watch;
        inHandler = __t.featureLayers();
        handlerFront = __t.features('front').length;
        // ハンドラの中（切り替えの同期の区間）で同期に描いて、画素にも前の地図の文字が無いことを見る
        __t.hideBase(); // 切り替えで差し替わった地図の層を隠して、文字の画素だけを見る
        app.mapObject.renderSync();
        handlerPixels = __t.alphaCountAll();
      };
      el.addEventListener('mapChanged', onMapChanged);
      await el.changeMap(id);
      await __t.renderComplete();
      await __t.sleep(500);
      __t.hideBase();
      await __t.renderComplete();
      await __t.sleep(250);
      el.removeEventListener('mapChanged', onMapChanged);
      app.mapObject.un('postrender', onPost);
      const ll = (window as any).__center as number[];
      const p = await el.lngLatToClientPoint(ll[0], ll[1]);
      const x = p.x - rect.left;
      const y = p.y - rect.top;
      const waited = __t.features('front').length > 0 ? await __t.waitForText(x, y, 5000) : null;
      return {
        waited,
        inHandler,
        handlerFront,
        handlerPixels,
        violations,
        after: __t.featureLayers(),
        back: __t.featureLayers('back'),
        point: [Math.round(x), Math.round(y)],
        gap: __t.plateGap(x, y),
        stats: __t.alphaStats(x, y),
        canvases: __t.canvasInfo()
      };
    }, mapID);
    await page.screenshot({ path: `${SHOTS}/switch-${mapID}.png` });
  }
  console.log(`[地図の切り替え] ${JSON.stringify(sequence)}`);
  for (const mapID of ['morioka', 'e2e_base', 'morioka_ndl']) {
    expect(sequence[mapID].violations, `${mapID}: 前の地図に結んだ文字が出たコマ`).toEqual([]);
    // ハンドラの中（同期の区間）は、文字を全部消した直後。新しい位置はまだ入っていない
    expect(sequence[mapID].inHandler, `${mapID}: ハンドラの中の層`).toEqual({});
    expect(sequence[mapID].handlerFront).toBe(0);
    expect(sequence[mapID].handlerPixels, `${mapID}: ハンドラの中で同期に描いた後の、文字の画素`).toBe(0);
  }
  // 古地図 morioka_ndl に結んだ文字は、ほかの地図では無く、戻ると出る
  expect(sequence.morioka.after.tied).toBeUndefined();
  expect(sequence.e2e_base.after.tied).toBeUndefined();
  expect(sequence.morioka_ndl.after.tied).toBe(1);
  // 経緯度の文字は、どの地図でも前面か背面のどちらかに出る。前面に出る地図では、下地の下端が地点の 10px 上（±3px）
  for (const mapID of ['morioka', 'e2e_base', 'morioka_ndl']) {
    const placed = (sequence[mapID].after.free ?? 0) + (sequence[mapID].back.free ?? 0);
    expect(placed, `${mapID}: 経緯度の文字の数`).toBe(1);
  }
  const measured = ['morioka', 'e2e_base', 'morioka_ndl'].filter(id => sequence[id].after.free === 1);
  expect(measured.length).toBeGreaterThanOrEqual(2);
  for (const mapID of measured) {
    expect(sequence[mapID].gap, `${mapID}: 地点から下地の下端まで（画素）`).not.toBeNull();
    expect(Math.abs((sequence[mapID].gap as number) - 10), `${mapID}: 下端の位置（${sequence[mapID].gap}px 上）`).toBeLessThanOrEqual(3);
  }
  testInfo.annotations.push({ type: 'gap', description: JSON.stringify(Object.fromEntries(measured.map(id => [id, sequence[id].gap]))) });
});

test('文字の大きさごとの下地の位置: 下端は地点の 10px 上（±3px）', async ({ page }) => {
  test.setTimeout(120_000);
  await open(page);
  const gaps = await t(page).eval(async __t => {
    __t.hideBase();
    const el = __t.el;
    const rect = el.getBoundingClientRect();
    const center = await el.clientPointToLngLat(rect.left + 640, rect.top + 400);
    const out: Record<string, any> = {};
    for (const size of [10, 14, 20, 32]) {
      el.setTextLayer('size', { size, items: [{ id: 's', text: '大きさ', lnglat: [center.longitude, center.latitude] }] });
      await __t.renderComplete();
      await __t.sleep(300);
      const p = await el.lngLatToClientPoint(center.longitude, center.latitude);
      const x = p.x - rect.left;
      const y = p.y - rect.top;
      out[String(size)] = { gap: __t.plateGap(x, y), stats: __t.alphaStats(x, y, 200, 120) };
    }
    return out;
  });
  console.log(`[大きさごとの下地] ${JSON.stringify(gaps)}`);
  for (const size of Object.keys(gaps)) {
    expect(gaps[size].gap, `size ${size}`).not.toBeNull();
    expect(Math.abs(gaps[size].gap - 10), `size ${size}: 下端が ${gaps[size].gap}px 上`).toBeLessThanOrEqual(3);
  }
});

test('画面を 90 度回しても、文字は回らず下地の箱が横長のまま', async ({ page }) => {
  await open(page);
  const out = await t(page).eval(async __t => {
    __t.hideBase();
    const el = __t.el;
    const rect = el.getBoundingClientRect();
    const center = await el.clientPointToLngLat(rect.left + 640, rect.top + 400);
    el.setTextLayer('rot', { items: [{ id: 'r', text: '回らない文字', lnglat: [center.longitude, center.latitude] }] });
    const measure = async () => {
      await __t.renderComplete();
      await __t.sleep(300);
      const p = await el.lngLatToClientPoint(center.longitude, center.latitude);
      return { point: [Math.round(p.x - rect.left), Math.round(p.y - rect.top)], ...__t.alphaStats(p.x - rect.left, p.y - rect.top, 200, 120), canvases: __t.canvasInfo(), features: __t.features('front').length };
    };
    const upright = await measure();
    el.app.mapObject.getView().setRotation(Math.PI / 2);
    // 回した直後の描き直しを待つ（文字の画素が出るまで。出るまでに待った時間も控える）
    const p = await el.lngLatToClientPoint(center.longitude, center.latitude);
    const waited = await __t.waitForText(p.x - rect.left, p.y - rect.top, 5000);
    const rotated = await measure();
    return { upright, waited, rotated };
  });
  console.log(`[回転] ${JSON.stringify(out)}`);
  await page.screenshot({ path: `${SHOTS}/rotated.png` });
  expect(out.upright.count).toBeGreaterThan(0);
  expect(out.upright.w).toBeGreaterThan(out.upright.h);
  expect(out.rotated.count).toBeGreaterThan(0);
  expect(out.rotated.w).toBeGreaterThan(out.rotated.h);
  expect(Math.abs(out.rotated.w - out.upright.w)).toBeLessThanOrEqual(2);
  expect(Math.abs(out.rotated.h - out.upright.h)).toBeLessThanOrEqual(2);
});

test('古地図の紙の外の文字は背面の地図に出る。hide-outside-pois で出なくなる。x・y の紙の外は描かない', async ({ page }) => {
  test.setTimeout(120_000);
  await open(page);
  const placed = await t(page).eval(async __t => {
    const el = __t.el;
    const rect = el.getBoundingClientRect();
    const center = await el.clientPointToLngLat(rect.left + 640, rect.top + 400);
    const app = el.app;
    el.setTextLayer('inout', {
      mapID: 'morioka_ndl',
      items: [
        { id: 'in', text: '内', lnglat: [center.longitude, center.latitude] },
        { id: 'far', text: '外', lnglat: [center.longitude + 0.6, center.latitude] },
        { id: 'xy-out', text: '紙外', x: -500, y: -500 },
        { id: 'xy-in', text: '紙内', x: app.from.width / 2, y: app.from.height / 2 }
      ]
    });
    await __t.renderComplete();
    await __t.sleep(400);
    const ids = (which: string) => __t.features(which).map((f: any) => f.get('i')).sort();
    const shown = { front: ids('front'), back: ids('back') };
    el.hideOutsidePois = true;
    await __t.sleep(400);
    const hidden = { front: ids('front'), back: ids('back') };
    el.hideOutsidePois = false;
    await __t.sleep(400);
    const again = { front: ids('front'), back: ids('back') };
    return { shown, hidden, again };
  });
  console.log(`[紙の外] ${JSON.stringify(placed)}`);
  expect(placed.shown.front).toEqual(['in', 'xy-in']);
  expect(placed.shown.back).toEqual(['far']);
  expect(placed.hidden.front).toEqual(['in', 'xy-in']);
  expect(placed.hidden.back).toEqual([]);
  expect(placed.again).toEqual(placed.shown);
});

test('隠す・見せるの往復。要素を外して付け直しても文字が出る', async ({ page }) => {
  test.setTimeout(120_000);
  await open(page);
  const out = await t(page).eval(async __t => {
    const el = __t.el;
    const rect = el.getBoundingClientRect();
    const center = await el.clientPointToLngLat(rect.left + 640, rect.top + 400);
    const ll = [center.longitude, center.latitude];
    el.setTextLayer('a', { items: [{ id: 'a1', text: '甲', lnglat: ll }] });
    el.setTextLayer('b', { items: [{ id: 'b1', text: '乙', lnglat: [ll[0] + 0.01, ll[1]] }], hide: true });
    const shownLayers = async () => {
      await __t.sleep(200);
      return Object.keys(__t.featureLayers()).sort();
    };
    const trail: string[][] = [await shownLayers()];
    for (let i = 0; i < 3; i++) {
      el.hideTextLayer('a');
      trail.push(await shownLayers());
      el.showTextLayer('a');
      trail.push(await shownLayers());
    }
    el.showTextLayer('b');
    trail.push(await shownLayers());
    el.hideTextLayer('b');
    await __t.sleep(100);
    const state = el.state.hideTextLayer;
    // 外して付け直す
    const parent = el.parentElement;
    el.remove();
    await __t.sleep(100);
    const listWhileDetached = el.listTextLayers();
    parent.appendChild(el);
    await el.ready;
    await __t.renderComplete();
    await __t.sleep(500);
    return { trail, state, listWhileDetached, after: await shownLayers(), stateAfter: el.state.hideTextLayer, list: el.listTextLayers() };
  });
  console.log(`[往復] ${JSON.stringify(out)}`);
  expect(out.trail).toEqual([['a'], [], ['a'], [], ['a'], [], ['a'], ['a', 'b']]);
  expect(out.state).toBe('b');
  expect(out.listWhileDetached).toEqual([{ id: 'a', hide: false, count: 1 }, { id: 'b', hide: true, count: 1 }]);
  expect(out.after).toEqual(['a']);
  expect(out.stateAfter).toBe('b');
  expect(out.list).toEqual(out.listWhileDetached);
});

test('写真: 古地図と現代地図に文字を置く（人が見る。本物の見本なので外へ通信する。TEXT_SHOTS があるときだけ）', async ({ page }) => {
  test.skip(!process.env.TEXT_SHOTS, '写真は環境変数 TEXT_SHOTS があるときだけ撮る（CI で外へ通信しない）');
  test.setTimeout(180_000);
  await open(page, [], [], true);
  await t(page).eval(async __t => {
    const el = __t.el;
    const rect = el.getBoundingClientRect();
    const items: any[] = [];
    const names: Array<[string, number, number]> = [
      ['盛岡城', 0, 0], ['北上川', 0.012, -0.004], ['中津川', -0.008, 0.006], ['御厩橋', 0.006, -0.012], ['上の橋', -0.004, 0.003],
      ['下の橋\n（中津川）', -0.01, -0.006], ['大手先', 0.002, 0.009], ['本町通', -0.012, 0.012], ['鍛冶町', 0.014, 0.008], ['寺町', -0.015, -0.012]
    ];
    const c = await el.clientPointToLngLat(rect.left + 640, rect.top + 400);
    for (const [text, dx, dy] of names) items.push({ id: text, text, lnglat: [c.longitude + dx, c.latitude + dy], clickable: true });
    el.setTextLayer('photo', { items, lang: 'ja' });
    el.setTextLayer('photo-red', { items: [{ id: 'red', text: 'Morioka Castle', lnglat: [c.longitude + 0.004, c.latitude - 0.002] }], color: '#c0392b', size: 18, lang: 'en' });
    await __t.renderComplete();
    await __t.sleep(1500);
  });
  await page.screenshot({ path: `${SHOTS}/text-old-map.png` });
  await t(page).eval(async __t => {
    await __t.el.changeMap('gsi');
    await __t.renderComplete();
    await __t.sleep(3500);
  });
  await page.screenshot({ path: `${SHOTS}/text-modern-map.png` });
  const count = await t(page).eval(__t => __t.features('front').length + __t.features('back').length);
  expect(count).toBeGreaterThan(0);
});
