// レイヤー参照の上書きキー iconAnimation: 有効な値だけが上書きし、false も値。空の文字列・数・形の合わない値は「無い」。
import { describe, it, expect, vi } from "vitest";
import { normalizeLayers } from "../src/normalize_pois";

const fc = (properties: Record<string, unknown> = {}) => ({
  id: "L",
  type: "FeatureCollection",
  properties,
  features: [{ type: "Feature", id: "a", properties: { id: "a", name: "a" }, geometry: { type: "Point", coordinates: [1, 2] } }]
});
const run = async (override: unknown, data: Record<string, unknown> = {}) => {
  const out = await normalizeLayers([{ layer: fc(data), iconAnimation: override }], { namespace: "ns", name: "App" });
  return (out as any).L.iconAnimation;
};

describe("レイヤー参照の iconAnimation の上書き", () => {
  it("有効な値（文字列・{type}・false）は上書きする", async () => {
    expect(await run("ripple", { iconAnimation: "pulse" })).toBe("ripple");
    expect(await run({ type: "bounce" }, { iconAnimation: "pulse" })).toEqual({ type: "bounce" });
    expect(await run(false, { iconAnimation: "pulse" })).toBe(false);
  });
  it("空の文字列・数・null・type の無い物は「無い」（データ側の値が残る）", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    for (const v of ["", 5, null, {}, { type: 5 }]) expect(await run(v, { iconAnimation: "pulse" })).toBe("pulse");
    expect(await run("", {})).toBeUndefined();
    vi.restoreAllMocks();
  });
});
