import { test, expect, type Page } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

// 範囲外の POI を選んだとき、ピンの足元が画面の中心に来ること。
// 背面の地図を無地のタイル（256 px の中央に十字）にして、選んだピンの足元を、写真の画素と背面の地図の座標で測る。
// 写真の置き場: 環境変数 OUTSIDE_SHOTS（無ければ書かない）。

// 背面の地図の無地のタイル（256 px。薄い灰色の地に、中央の十字だけが黒）。PNG を自分で組む（画像ファイルは持たない）
const crc32 = (buf: Buffer): number => {
  let c = ~0;
  for (const byte of buf) {
    c ^= byte;
    for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
  }
  return ~c >>> 0;
};
const chunk = (type: string, data: Buffer): Buffer => {
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
};
const makeTile = (): Buffer => {
  const size = 256;
  const raw = Buffer.alloc((size * 3 + 1) * size, 0xe8);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      if (x === 128 || y === 128) raw.fill(0, y * (size * 3 + 1) + 1 + x * 3, y * (size * 3 + 1) + 4 + x * 3);
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 2;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0))
  ]);
};
const TILE = makeTile();
const SHOTS = process.env.OUTSIDE_SHOTS;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const CENTER = { x: 650, y: 410 };
const TOLERANCE = 3;

const open = async (page: Page, map = 'morioka_ndl') => {
  await page.route('**/tiles/e2e_base/**', (route) =>
    route.fulfill({ status: 200, contentType: 'image/png', body: TILE })
  );
  await page.setViewportSize({ width: 1300, height: 820 });
  await page.goto(`/e2e/fixtures/outside-poi-center.html?map=${map}`);
  await page.waitForFunction(() => (window as any).__MAPLAT_READY__ === true, undefined, { timeout: 60_000 });
  await page.evaluate(() => new Promise((r) => setTimeout(r, 1500)));
};

type Poi = { id: string; lng: number; lat: number };

// 背面の地図の無地のタイル（z=14）の中心（十字）の経緯度を、紙の外のものだけ、今の中心のまわりから集める。
const crossPois = (page: Page, count: number): Promise<Poi[]> =>
  page.evaluate(
    async ({ count }) => {
      const app = (window as any).__MAPLAT_APP__;
      const MAX = 20037508.342789244;
      const n = 2 ** 14;
      const view = app.mapObject.getView();
      const back = app.backMap;
      const c = back.getView().getCenter();
      const ix0 = Math.floor(((c[0] + MAX) / (2 * MAX)) * n);
      const iy0 = Math.floor(((MAX - c[1]) / (2 * MAX)) * n);
      const out: Poi[] = [];
      void view;
      for (let dx = -6; dx <= 6; dx++) {
        for (let dy = -6; dy <= 6; dy++) {
          const mx = ((ix0 + dx + 0.5) / n) * 2 * MAX - MAX;
          const my = MAX - ((iy0 + dy + 0.5) / n) * 2 * MAX;
          const xy = await app.from.merc2SysCoordAsync_ignoreBackground([mx, my]);
          if (xy && app.from.insideCheckSysCoord(xy)) continue;
          const lng = (mx / MAX) * 180;
          const lat = ((2 * Math.atan(Math.exp((my / MAX) * Math.PI)) - Math.PI / 2) * 180) / Math.PI;
          out.push({ id: '', lng, lat });
        }
      }
      // 紙の縁に近いものから取る（遠い所では外挿の食い違いが出ない）
      const home = [15714000, 4823400];
      const dist = (p: Poi) => {
        const mx = (p.lng / 180) * MAX;
        const my = (Math.log(Math.tan(((90 + p.lat) * Math.PI) / 360)) / Math.PI) * MAX;
        return Math.hypot(mx - c[0], my - c[1]) + 0 * home[0];
      };
      return out.sort((a, b) => dist(a) - dist(b)).slice(0, count);
    },
    { count }
  );

const addPins = (page: Page, pois: Poi[]): Promise<string[]> =>
  page.evaluate(
    (pois) => {
      const app = (window as any).__MAPLAT_APP__;
      const box = (color: string) => {
        const c = document.createElement('canvas');
        c.width = 20;
        c.height = 40;
        const ctx = c.getContext('2d')!;
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 20, 40);
        return c.toDataURL('image/png');
      };
      app.addPoiLayer('center-test', { name: '中心の試験' });
      return pois.map((p, i) =>
        String(
          app.addMarker(
            { name: `p${i}`, lnglat: [p.lng, p.lat], icon: box('#e00000'), selectedIcon: box('#00a000') },
            'center-test'
          )
        )
      );
    },
    pois
  );

// ピンの足元の誤差を、背面の地図の座標（その POI の地点の画素と画面の中心の差）と、写真の画素で測る。
const measure = async (page: Page, poi: Poi, name: string) => {
  const numeric = await page.evaluate(
    ({ lng, lat }) => {
      const app = (window as any).__MAPLAT_APP__;
      const MAX = 20037508.342789244;
      const mx = (lng / 180) * MAX;
      const my = (Math.log(Math.tan(((90 + lat) * Math.PI) / 360)) / Math.PI) * MAX;
      const back = app.backMap;
      const px = back.getPixelFromCoordinate([mx, my]);
      const size = back.getSize();
      return { dx: px[0] - size[0] / 2, dy: px[1] - size[1] / 2 };
    },
    poi
  );
  const buf = await page.screenshot({ clip: { x: 0, y: 0, width: 1300, height: 820 }, animations: 'allow' });
  if (SHOTS) writeFileSync(`${SHOTS}/${name}.png`, buf);
  const photo = await page.evaluate(async (b64) => {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(bitmap, 0, 0);
    const d = ctx.getImageData(0, 0, bitmap.width, bitmap.height);
    let x0 = 1e9, x1 = -1, y1 = -1, n = 0;
    for (let y = 0; y < d.height; y++) {
      for (let x = 0; x < d.width; x++) {
        const i = (y * d.width + x) * 4;
        if (d.data[i]! < 60 && d.data[i + 1]! > 120 && d.data[i + 2]! < 80) {
          n++;
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y > y1) y1 = y;
        }
      }
    }
    return n < 200 ? null : { x: (x0 + x1 + 1) / 2, y: y1 + 1 };
  }, buf.toString('base64'));
  return { numeric, photo };
};

const settle = (page: Page) =>
  page.waitForFunction(
    () => {
      const app = (window as any).__MAPLAT_APP__;
      return !app.mapObject.getView().getAnimating() && !app.__outsideSelection?.pending && !app.__backMapMoving;
    },
    undefined,
    { timeout: 30_000 }
  ).then(() => page.evaluate(() => new Promise((r) => setTimeout(r, 1200))));

const within = (value: number, label: string) =>
  expect(Math.abs(value), `${label}（${value.toFixed(1)} px）`).toBeLessThanOrEqual(TOLERANCE);

test.describe('範囲外の POI を選んだときの中心', () => {
  // 紙の縁の外（右の余白など）には、紙の外へ外挿した変換の行きと帰りが食い違う所がある。
  // 選んだとき・選び直したとき・中心を動かしてから選び直したときとも、足元が画面の中心に来る。
  for (const rotation of [0, 35]) {
    test(`ピンの足元が画面の中心から ${TOLERANCE} px 以内に来る（回転 ${rotation}°）`, async ({ page }) => {
      test.setTimeout(300_000);
      await open(page);
      await page.evaluate((r) => (window as any).__MAPLAT_APP__.setViewpoint({ mercZoom: 14, rotation: r }), rotation);
      await settle(page);
      const pois = await crossPois(page, 6);
      expect(pois.length).toBeGreaterThanOrEqual(4);
      const ids = await addPins(page, pois);
      await page.evaluate(() => new Promise((r) => setTimeout(r, 1500)));
      let outOfMap = 0;
      await page.evaluate(() => {
        const w = window as any;
        w.__OUT_OF_MAP__ = 0;
        w.__MAPLAT_APP__.addEventListener('outOfMap', () => w.__OUT_OF_MAP__++);
      });
      for (let i = 0; i < pois.length; i++) {
        for (const order of ['first', 'again', 'after-home'] as const) {
          if (order === 'after-home') {
            await page.evaluate(() =>
              (window as any).__MAPLAT_APP__.setViewpoint({ longitude: 141.149989, latitude: 39.699952, mercZoom: 14 })
            );
            await settle(page);
          }
          await page.evaluate((id) => (window as any).__MAPLAT_APP__.selectMarker(id), ids[i]);
          await settle(page);
          const label = `回転 ${rotation}° poi ${i} (${pois[i]!.lng.toFixed(4)},${pois[i]!.lat.toFixed(4)}) ${order}`;
          const m = await measure(page, pois[i]!, `r${rotation}-p${i}-${order}`);
          within(m.numeric.dx, `${label}: 背面の地図の x`);
          within(m.numeric.dy, `${label}: 背面の地図の y`);
          expect(m.photo, `${label}: ピンが見える`).not.toBeNull();
          within(m.photo!.x - CENTER.x, `${label}: 写真の x`);
          within(m.photo!.y - CENTER.y, `${label}: 写真の y`);
          // 範囲外を選んでいる間は引き戻されない
          expect(await page.evaluate(() => (window as any).__MAPLAT_APP__.__outsideSelection?.id)).toBe(ids[i]);
        }
      }
      outOfMap = await page.evaluate(() => (window as any).__OUT_OF_MAP__);
      expect(outOfMap).toBe(0);
    });
  }
});
