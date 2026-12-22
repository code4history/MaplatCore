// sourcemap の sources を、build した機械の置き場所に依らない形にそろえる。
//
// @maplat/*・@c4h/* の package は、npm の版を入れて build することも、別の場所の checkout へ
// symlink して build することもある（ci/README.md）。そのままだと sources に実体の置き場所
// （symlink の先の checkout までの相対の道）が残るので、どちらの場合も
// `../node_modules/<package 名>/<package の中の道>` にそろえる。
// それ以外の依存は、lock が決める `../node_modules/.pnpm/<名前@版>/node_modules/...` のまま残す
// （版の違う同じ package を区別できる）。symlink の先の checkout が持つ依存も同じ形にする。
// この package 自身のファイル（src・parts など）は、rollup が出す相対の道のまま残す。
import { readFileSync, existsSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";

const toPosix = p => p.split(sep).join("/");
const NODE_MODULES = "/node_modules/";
const STORE = "/node_modules/.pnpm/";
// scripts/ci/link-upstreams.mjs の isFamily と同じ範囲
const isFamily = name => name.startsWith("@maplat/") || name.startsWith("@c4h/");

// node_modules の外にあるファイルが属する package の名前と根を、package.json をさかのぼって探す。
function findPackage(file, readJson) {
  for (let dir = dirname(file); ; dir = dirname(dir)) {
    const name = readJson(join(dir, "package.json"))?.name;
    if (typeof name === "string" && name) return { name, dir };
    if (dirname(dir) === dir) return undefined;
  }
}

function readPackageJson(file) {
  if (!existsSync(file)) return undefined;
  try {
    return JSON.parse(readFileSync(file, "utf-8"));
  } catch {
    return undefined;
  }
}

/**
 * rollup の output に足す設定（sourcemapPathTransform・sourcemapIgnoreList）を作る。
 * @param {string} root この package の根（絶対の道）
 * @param {(file: string) => any} [readJson] package.json を読む関数（検査の対照のために差し替えられる）
 * @returns {{
 *   sourcemapPathTransform: (relativeSourcePath: string, sourcemapPath: string) => string,
 *   sourcemapIgnoreList: (relativeSourcePath: string, sourcemapPath: string) => boolean
 * }}
 */
export function stableSourcemapOutput(root, readJson = readPackageJson) {
  const rootAbs = resolve(root);
  const sourcemapPathTransform = (relativeSourcePath, sourcemapPath) => {
    const abs = resolve(dirname(sourcemapPath), relativeSourcePath);
    const posix = toPosix(abs);
    const last = posix.lastIndexOf(NODE_MODULES);
    if (last >= 0) {
      const inPackage = posix.slice(last + NODE_MODULES.length);
      if (isFamily(inPackage)) return `../node_modules/${inPackage}`;
      const store = posix.indexOf(STORE);
      return `../node_modules/${posix.slice((store >= 0 ? store : last) + NODE_MODULES.length)}`;
    }
    const rel = toPosix(relative(rootAbs, abs));
    if (!rel.startsWith("../") && !/^(?:[A-Za-z]:|\/)/.test(rel)) return relativeSourcePath;
    // 根の外にあり node_modules も通らないファイル（symlink の先の checkout の dist など）
    const pkg = findPackage(abs, readJson);
    if (!pkg) throw new Error(`sourcemap の sources を安定した形にできません（package.json が見つかりません）: ${relativeSourcePath}`);
    return `../node_modules/${pkg.name}/${toPosix(relative(pkg.dir, abs))}`;
  };
  return {
    sourcemapPathTransform,
    // rollup の既定は書き換える前の道に node_modules があるかで決めるので、symlink の先の checkout の
    // ファイルだけ ignore list から外れる。書き換えた後の道で決めて、どちらの場合も同じにする
    sourcemapIgnoreList: (relativeSourcePath, sourcemapPath) =>
      sourcemapPathTransform(relativeSourcePath, sourcemapPath).includes("node_modules/")
  };
}
