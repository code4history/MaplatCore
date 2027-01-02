import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// 古地図のデモのサムネイル。地図の定義に thumbnail が無いと、本体は ./tmbs/<mapID>.jpg を読みに行く
// （src/source/mixin.ts）。画像が無いと、デモを開くたびに 404 が出る。デモの地域は demo/content の JSON と 1 対 1
const json = (file: string) => JSON.parse(readFileSync(file, "utf-8"));
const regions = readdirSync("demo/content").filter(f => f.endsWith(".json"));
const mapIDs = new Set<string>(
  regions.flatMap(f => (json(`public/apps/${f}`).sources as (string | { mapID: string })[]).map(s => (typeof s === "string" ? s : s.mapID)))
);

describe("古地図のデモのサムネイル", () => {
  it("デモの地域と地図を拾えている", () => {
    expect(regions.length).toBe(6);
    expect(mapIDs.has("morioka_ndl")).toBe(true);
  });

  // gsi・osm は本体に組み込みのベースマップで、public/maps に定義が無い
  it.each([...mapIDs].filter(id => existsSync(`public/maps/${id}.json`)))("%s のサムネイルがある", id => {
    const thumbnail: string = json(`public/maps/${id}.json`).thumbnail ?? `./tmbs/${id}.jpg`;
    expect(existsSync(`public/${thumbnail}`), thumbnail).toBe(true);
  });
});
