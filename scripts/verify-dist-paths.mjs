#!/usr/bin/env node
// ビルド後の dist/ に、build した機械の置き場所（絶対の道や、この package の根の外を指す相対の道）が
// 入っていないことを確かめる。`pnpm run build` の最後に走る。
//
// 判定（どれか 1 つでも当たれば失敗。exit code 1）:
//   (a) sourcemap（dist/**/*.map）の sources に、`../` 1 つで始まる根の中の道ではないもの
//       （`../../` で根の外へ出る道・絶対の道・URL・途中の `..`）がある。sourceRoot が空でない
//   (b) sources の @maplat/*・@c4h/* が `../node_modules/<package 名>/...` の形でない
//       （npm の版でも symlink の先の checkout でも同じ形になること。scripts/sourcemap-paths.mjs）
//   (c) dist/ のテキストのどこかに、この機械の実際の置き場所（package の根・home・一時ディレクトリ・
//       node_modules の @maplat/*・@c4h/* の実体の置き場所）の文字列がある
// 書き換えの関数（scripts/sourcemap-paths.mjs）と (a)(b) の判定が実際に効くことの対照も、ここで確かめる。
import { readFileSync, readdirSync, statSync, existsSync, realpathSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import os from "node:os";
import assert from "node:assert/strict";
import { stableSourcemapOutput } from "./sourcemap-paths.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const FAMILY = /(?:^|\/)(@maplat|@c4h)\//;
const FAMILY_STABLE = /^\.\.\/node_modules\/(?:@maplat|@c4h)\/[^/]+\//;

// (a)(b): sources の 1 件が安定した形でなければ、理由を返す。
function sourceProblem(source) {
  if (/^(?:[A-Za-z][A-Za-z0-9+.-]*:|\/|\\)/.test(source)) return "絶対の道か URL";
  if (!source.startsWith("../")) return "`../` で始まらない";
  if (source.slice(3).split("/").includes("..")) return "根の外へ出る `..`";
  if (FAMILY.test(source) && !FAMILY_STABLE.test(source)) return "@maplat/*・@c4h/* が `../node_modules/<package 名>/` の形でない";
  return undefined;
}

// ---- 対照: 書き換えの関数 ----
{
  const base = resolve(os.tmpdir(), "verify-dist-paths-control");
  const pkgRoot = join(base, "work", "core");
  const linked = join(base, "elsewhere", "checkout");
  const names = { [join(linked, "package.json")]: { name: "@maplat/transform" } };
  const { sourcemapPathTransform: t, sourcemapIgnoreList: ignore } = stableSourcemapOutput(pkgRoot, file => names[file]);
  const map = join(pkgRoot, "dist", "x.js.map");
  const rel = file => relative(dirname(map), file).split(sep).join("/");
  const viaNpm = rel(join(pkgRoot, "node_modules/.pnpm/@maplat+transform@1.0.0/node_modules/@maplat/transform/dist/t.js"));
  const viaLink = rel(join(linked, "dist/t.js"));
  const stable = "../node_modules/@maplat/transform/dist/t.js";
  assert.equal(t(viaNpm, map), stable);
  assert.equal(t(viaLink, map), stable);
  assert.equal(ignore(viaNpm, map), true);
  assert.equal(ignore(viaLink, map), true);
  // symlink の先の checkout が持つ依存は、根の node_modules にある場合と同じ形になる
  const third = "node_modules/.pnpm/ol@10.0.0/node_modules/ol/Map.js";
  assert.equal(t(rel(join(pkgRoot, third)), map), `../${third}`);
  assert.equal(t(rel(join(linked, third)), map), `../${third}`);
  // この package 自身のファイルはそのまま。ignore list にも入れない
  assert.equal(t("../src/index.ts", map), "../src/index.ts");
  assert.equal(ignore("../src/index.ts", map), false);
  // package.json が見つからない根の外のファイルは、黙って通さない
  assert.throws(() => t(rel(join(base, "nowhere", "a.js")), map));
  // 判定の対照
  assert.equal(sourceProblem(stable), undefined);
  assert.equal(sourceProblem(`../${third}`), undefined);
  assert.equal(sourceProblem("../src/index.ts"), undefined);
  assert(sourceProblem(viaLink));
  assert(sourceProblem(viaNpm));
  assert(sourceProblem("/abs/a.js"));
  assert(sourceProblem("file:///abs/a.js"));
  assert(sourceProblem("C:\\abs\\a.js"));
  assert(sourceProblem("../src/../../a.js"));
  assert(sourceProblem("src/a.js"));
}

if (!existsSync(dist)) {
  console.error("verify-dist-paths: dist/ がありません。先に build してください");
  process.exit(1);
}

const walk = dir => readdirSync(dir).flatMap(name => {
  const file = join(dir, name);
  return statSync(file).isDirectory() ? walk(file) : [file];
});
const TEXT = /\.(?:js|mjs|cjs|map|css|json|html|ts|txt|md|svg)$/;

// (c) で探す、この機械の実際の置き場所。短すぎる道（"/" や "/tmp" など）は誤検出になるので見ない。
const machinePaths = new Set();
const addPath = p => {
  if (!p) return;
  for (const one of [p, existsSync(p) ? realpathSync(p) : p]) {
    const posix = one.split(sep).join("/").replace(/\/+$/, "");
    if (posix.split("/").filter(Boolean).length >= 2) machinePaths.add(posix);
  }
};
addPath(root);
addPath(os.homedir());
addPath(process.env.RUNNER_TEMP);
addPath(process.env.GITHUB_WORKSPACE);
addPath(join(os.tmpdir(), "upstreams"));
for (const scope of ["@maplat", "@c4h"]) {
  const scopeDir = join(root, "node_modules", scope);
  if (!existsSync(scopeDir)) continue;
  for (const name of readdirSync(scopeDir)) addPath(dirname(realpathSync(join(scopeDir, name))));
}

const failures = [];
let maps = 0;
let sources = 0;
let texts = 0;
for (const file of walk(dist)) {
  if (!TEXT.test(file)) continue;
  const name = relative(root, file).split(sep).join("/");
  const text = readFileSync(file, "utf-8");
  texts++;
  const normalized = text.replaceAll("\\\\", "/");
  for (const p of machinePaths) {
    if (normalized.includes(p)) failures.push(`${name}: この機械の置き場所の文字列が入っています（${p.split("/").length - 1} 階層の絶対の道）`);
  }
  if (!file.endsWith(".map")) continue;
  maps++;
  const map = JSON.parse(text);
  if (map.sourceRoot) failures.push(`${name}: sourceRoot が空ではありません`);
  for (const source of map.sources ?? []) {
    sources++;
    const problem = sourceProblem(source);
    // 置き場所そのものはログに出さない（末尾の 2 階層だけ出す）
    if (problem) failures.push(`${name}: sources の「…/${source.split("/").slice(-2).join("/")}」: ${problem}`);
  }
}

assert(maps > 0, "dist/ に sourcemap がありません（検査の方が壊れています）");
if (failures.length > 0) {
  for (const failure of failures) console.error(`NG  ${failure}`);
  console.error(`verify-dist-paths: ${failures.length} 件。dist/ に build した機械の置き場所が入っています。vite.config.ts の output に scripts/sourcemap-paths.mjs の設定が入っているかを確かめてください`);
  process.exit(1);
}
console.log(`verify-dist-paths: 合格（テキスト ${texts} 本・sourcemap ${maps} 本・sources ${sources} 件に、build した機械の置き場所なし）`);
