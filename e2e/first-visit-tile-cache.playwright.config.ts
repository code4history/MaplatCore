import { defineConfig, devices } from '@playwright/test';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const configDir = dirname(fileURLToPath(import.meta.url)); // = <MaplatCore>/e2e
const rootDir = resolve(configDir, '..'); // = <MaplatCore>

// 初回訪問のタイルキャッシュ（e2e/first-visit-tile-cache.spec.ts）の専用 config。
// Chromium のみ・再試行なし（判定を 1 発の結果で記録するため）。
// e2e/gps-poi.playwright.config.ts と同じく vite バイナリを直接起動する（入れ子 pnpm を避ける）。
// port は 5188（5175 の通常 e2e・5199 の出典・5198 の要素の e2e と分ける）。
// 実行: ./node_modules/.bin/playwright test --config=e2e/first-visit-tile-cache.playwright.config.ts
const PORT = 5188;
export default defineConfig({
  testDir: configDir,
  testMatch: /first-visit-tile-cache\.spec\.ts$/,
  fullyParallel: false,
  retries: 0,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'off',
    headless: true
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: {
          args: ['--use-angle=swiftshader', '--use-gl=angle']
        }
      }
    }
  ],
  webServer: {
    command:
      resolve(rootDir, 'node_modules/.bin/vite') +
      ` --host 127.0.0.1 --port ${PORT} --strictPort`,
    cwd: rootDir,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: false,
    timeout: 60000
  }
});
