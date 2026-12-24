import { describe, it, expect } from "vitest";
import { normalizeLayers, normalizePoi } from "../src/normalize_pois";

// Import test data
import poitest1Input from "./input/poitest1.json";
import poitest2Input from "./input/poitest2.json";
import poitest3Input from "./input/poitest3.json";
import poitest1Expect from "./expect/poitest1.json";
import poitest2Expect from "./expect/poitest2.json";
import poitest3Expect from "./expect/poitest3.json";

describe("normalizePois test", () => {
  const testCases = [
    { input: poitest1Input, expect: poitest1Expect },
    { input: poitest2Input, expect: poitest2Expect },
    { input: poitest3Input, expect: poitest3Expect }
  ];

  testCases.forEach((testCase, _index) => {
    it(testCase.input.title, async () => {
      const testout = await normalizeLayers(testCase.input.data, testCase.input.options);
      // Deep clone to avoid reference issues
      expect(JSON.parse(JSON.stringify(testout))).toEqual(testCase.expect);
    });
  });
});

describe("normalizePoi: 経度・緯度 0（#240）", () => {
  it("lng=0・lat=0 を落とさず lnglat にする", () => {
    expect(normalizePoi({ lng: 0, lat: 0 }).lnglat).toEqual([0, 0]);
    expect(normalizePoi({ longitude: 0, latitude: 35 }).lnglat).toEqual([0, 35]);
    expect(normalizePoi({ lng: 139, lat: 0 }).lnglat).toEqual([139, 0]);
  });
});
