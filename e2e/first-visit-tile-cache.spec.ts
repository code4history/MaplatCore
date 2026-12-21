import { test, expect, type Page } from '@playwright/test';

// 初回訪問でタイルキャッシュが効かないことがある件（MaplatCore #187）の判定と受け入れ条件の e2e。
//
// 背景: <maplat-ui pwa-manifest enable-cache> のように UI 側が Service Worker を直接登録する構成で、
// ページが制御下に入る前に Weiwudi.registerMap が走ると、最初の swCheck（ping）が失敗し、その結果が
// ページの間ずっと残って、読み直すまでタイルキャッシュが効かない。
//
// 判定の方法: Service Worker の install をわざと遅らせて競合を強制する（e2e/fixtures/first-visit/）。
//   - 陽性対照（mode=raw）: 待ちを挟まず Weiwudi.registerMap を呼ぶ。失敗すれば再現する
//   - 判定（mode=app）: 本番の経路（最初の registerMap の前に制御を 1 回待つ）。効けば直っている
//   - 登録なしの対照（mode=nosw）: Service Worker を登録しない
//
// 実行（Chromium のみ・再試行なし）:
//   ./node_modules/.bin/playwright test --config=e2e/first-visit-tile-cache.playwright.config.ts
// 注意: このファイルは playwright-ci.config.ts（testDir e2e）でも拾われる。判定の記録は上記の
// 専用 config（retries: 0）で行った結果を使う。

const PAGE = '/e2e/fixtures/first-visit/index.html';

type FirstVisit = {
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

const run = async (page: Page, query: string): Promise<FirstVisit> => {
  await page.goto(`${PAGE}?${query}`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => (window as any).__FIRST_VISIT_DONE__ === true, undefined, {
    timeout: 60000
  });
  return await page.evaluate(() => (window as any).__FIRST_VISIT__);
};

test.describe('初回訪問のタイルキャッシュ（Service Worker の起動を遅らせる）', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Chromium のみの判定');
  test.setTimeout(120000);

  test('陽性対照: 待たずに登録すると、読み直すまでキャッシュが効かない', async ({ page }) => {
    // 制御前に Weiwudi.registerMap を呼ぶと swCheck が失敗し、制御が来た後でも戻らない
    const r = await run(page, 'mode=raw&delay=1500');
    expect(r.registered).toBe(true);
    expect(r.rawOk).toBe(false);
    expect(String(r.rawError)).toMatch(/not implemented|did not control|not controlled/);
    expect(r.controlled).toBe(true);
    expect(r.rawRetryOk).toBe(false);
    expect(String(r.rawRetryError)).toMatch(/not implemented|did not control|not controlled/);
  });

  test('判定: 初回でもキャッシュが効く（制御を待ってから登録する）', async ({ page }) => {
    // Service Worker の起動を 1.5 秒遅らせても、本番の経路は制御を待つので初回でキャッシュが有効になる
    const r = await run(page, 'mode=app&delay=1500');
    expect(r.registered).toBe(true);
    expect(r.controlled).toBe(true);
    expect(r.cacheEnable).toBe(true);
    expect(r.cacheEnables?.every(Boolean)).toBe(true);
    expect(r.warns).toEqual([]);
    expect(r.errors).toEqual([]);
  });

  test('登録なしの対照: キャッシュは無効、起動は遅くならず、警告が 1 回だけ', async ({ page }) => {
    const r = await run(page, 'mode=nosw&maps=2');
    expect(r.registered).toBe(false);
    expect(r.cacheEnable).toBe(false);
    expect(r.cacheEnables).toEqual([false, false]);
    // enable-cache なのに Service Worker の登録が無い（1 回だけ）
    expect(r.warns.length).toBe(1);
    expect(r.warns[0]).toMatch(/no Service Worker registration/);
    expect(r.errors).toEqual([]);
    // 登録の無い enable-cache の起動が遅くならない（待ちの上限 3 秒を使い切らない）
    expect(r.elapsedMs!).toBeLessThan(2000);
  });

  test('待ちの上限を超えたら、キャッシュは無効・警告が 1 回だけ', async ({ page }) => {
    // install に 8 秒かける（上限 3 秒を大きく超える）
    const r = await run(page, 'mode=app&delay=8000');
    expect(r.registered).toBe(true);
    expect(r.cacheEnable).toBe(false);
    expect(r.warns.length).toBe(1);
    expect(r.warns[0]).toMatch(/did not take control within 3000 ms/);
    expect(r.errors).toEqual([]);
    // 上限までは待つ（すぐには諦めない）
    expect(r.elapsedMs!).toBeGreaterThanOrEqual(2900);
    expect(r.elapsedMs!).toBeLessThan(7000);
  });
});
