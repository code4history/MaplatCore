import { Map as OlMap } from "ol";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MaplatMap } from "../src/map_ex";

/**
 * OpenLayers の当たり判定は、層の wrapX とは別に、既定で世界 1 周ぶん左右も調べる（checkWrapped）。
 * MaplatMap のピン・線・面の層は世界をくり返して描かないので、既定のままだと、何も描いていない所で当たる。
 */
describe("MaplatMap の当たり判定は、描いていない隣の世界を見ない", () => {
  const map = Object.create(MaplatMap.prototype) as MaplatMap;
  afterEach(() => vi.restoreAllMocks());

  it("forEachFeatureAtPixel・getFeaturesAtPixel・hasFeatureAtPixel は checkWrapped を偽で渡す", () => {
    const each = vi.spyOn(OlMap.prototype, "forEachFeatureAtPixel").mockReturnValue(undefined);
    const has = vi.spyOn(OlMap.prototype, "hasFeatureAtPixel").mockReturnValue(false);
    const layerFilter = () => true;
    const callback = () => undefined;

    map.forEachFeatureAtPixel([1, 2], callback);
    map.forEachFeatureAtPixel([1, 2], callback, { layerFilter, hitTolerance: 5 });
    map.getFeaturesAtPixel([1, 2], { layerFilter });
    map.hasFeatureAtPixel([1, 2]);
    map.hasFeatureAtPixel([1, 2], { layerFilter });

    expect(each.mock.calls[0]).toEqual([[1, 2], callback, { checkWrapped: false }]);
    expect(each.mock.calls[1][2]).toEqual({ layerFilter, hitTolerance: 5, checkWrapped: false });
    expect(each.mock.calls[2][2]).toEqual({ layerFilter, checkWrapped: false });
    expect(has.mock.calls[0]).toEqual([[1, 2], { checkWrapped: false }]);
    expect(has.mock.calls[1][1]).toEqual({ layerFilter, checkWrapped: false });
  });

  it("checkWrapped に undefined を書いても、既定の偽になる", () => {
    const each = vi.spyOn(OlMap.prototype, "forEachFeatureAtPixel").mockReturnValue(undefined);
    const has = vi.spyOn(OlMap.prototype, "hasFeatureAtPixel").mockReturnValue(false);

    map.forEachFeatureAtPixel([1, 2], () => undefined, { checkWrapped: undefined });
    map.hasFeatureAtPixel([1, 2], { checkWrapped: undefined });
    expect(each.mock.calls[0][2]).toEqual({ checkWrapped: false });
    expect(has.mock.calls[0][1]).toEqual({ checkWrapped: false });
  });

  it("呼び手が checkWrapped を書いたときは、それに従い、戻り値もそのまま返す", () => {
    const each = vi.spyOn(OlMap.prototype, "forEachFeatureAtPixel").mockReturnValue("hit");
    const has = vi.spyOn(OlMap.prototype, "hasFeatureAtPixel").mockReturnValue(true);

    expect(map.forEachFeatureAtPixel([1, 2], () => "hit", { checkWrapped: true })).toBe("hit");
    expect(map.hasFeatureAtPixel([1, 2], { checkWrapped: true })).toBe(true);
    expect(each.mock.calls[0][2]).toEqual({ checkWrapped: true });
    expect(has.mock.calls[0][1]).toEqual({ checkWrapped: true });
  });
});
