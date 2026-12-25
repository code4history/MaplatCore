// 範囲外の POI を中心に据えるとき、背面の地図の中心がその POI の地点にぴったり来るように
// 前面（古地図）の中心を決める（frontCenterForMerc・centerOnOutsidePoi）。
// 紙の外では、メルカトル → 前面の座標と、前面の座標 → メルカトルが厳密な逆にならないので、
// 食い違う写像の stub で確かめる。
import { describe, it, expect, vi } from "vitest";
import { centerOnOutsidePoi, frontCenterForMerc } from "../src/outside_pois";

// 前面の座標 → メルカトル（背面の地図の中心を決める向き）
const forward = (c: number[]) => [2 * c[0] + 1e-5 * c[0] * c[0], 2 * c[1] + 3e-5 * c[1] * c[0]];
// メルカトル → 前面の座標（forward の厳密な逆ではない近似）
// 傾きが場所で変わる（目標へ差を足し戻すだけでは収まらない）
const approxInverse = (m: number[]) => [m[0] / 2, m[1] > 2500 ? m[1] / 3 : m[1] / 2];

function makeApp() {
  const setCenter = vi.fn();
  const view = { getZoom: () => 3, getRotation: () => 0, setCenter };
  const from = {
    mapID: "hist",
    isWmts: () => false,
    viewpoint2MercsAsync: async (vp?: any[]) => [[forward(vp ? vp[0] : [10, 10]), [0, 0], [0, 0], [0, 0], [0, 0]], [100, 100]],
    mercs2MercViewpoint: (mercs: any) => [mercs[0][0], 14, 0],
    mercViewpoint2Mercs: (vp: any[]) => [[vp[0], vp[0], vp[0], vp[0], vp[0]], [100, 100]],
    mercs2ViewpointAsync: async (mercs: any) => [approxInverse(mercs[0][0]), 3, 0]
  };
  const app: any = {
    from,
    mapObject: { getView: () => view },
    backMap: { getView: () => ({ getResolution: () => 1 }) },
    setViewpoint: vi.fn()
  };
  return { app, setCenter };
}

describe("範囲外の POI の中心", () => {
  it("そのまま写すと背面の中心が POI から離れる写像でも、背面の中心が POI の地点に 0.1 px 以内で重なる", async () => {
    const { app } = makeApp();
    for (const merc of [[3000, 2000], [3000, 3200], [5000, 2400]]) {
      // 単純に写して戻すと食い違う（この stub の前提）
      const naive = forward(approxInverse(merc));
      expect(Math.hypot(naive[0] - merc[0], naive[1] - merc[1])).toBeGreaterThan(1);
      const center = (await frontCenterForMerc(app, merc))!;
      const back = forward(center);
      expect(Math.hypot(back[0] - merc[0], back[1] - merc[1])).toBeLessThanOrEqual(0.1);
    }
  });

  it("前面の変換が足りない（stub）ときは undefined で、中心は経緯度の視点に任せる", async () => {
    const app: any = {
      from: { isWmts: () => false },
      mapObject: { getView: () => ({ setCenter: vi.fn() }) },
      backMap: { getView: () => ({}) },
      setViewpoint: vi.fn()
    };
    expect(await frontCenterForMerc(app, [1, 1])).toBeUndefined();
    centerOnOutsidePoi(app, [1113194.9, 111325.14]);
    await new Promise(r => setTimeout(r, 0));
    expect(app.setViewpoint).toHaveBeenCalledTimes(1);
  });

  it("centerOnOutsidePoi は求めた中心を前面の view に置く", async () => {
    const { app, setCenter } = makeApp();
    app.__outsideSelection = { id: "p1", merc: [3000, 2000] };
    centerOnOutsidePoi(app, [3000, 2000]);
    await new Promise(r => setTimeout(r, 0));
    expect(setCenter).toHaveBeenCalledTimes(1);
    const back = forward(setCenter.mock.calls[0]![0]);
    expect(Math.hypot(back[0] - 3000, back[1] - 2000)).toBeLessThanOrEqual(0.1);
    expect(app.setViewpoint).not.toHaveBeenCalled();
  });

  it("待っている間に選択が外れたら中心を動かさない", async () => {
    const { app, setCenter } = makeApp();
    app.__outsideSelection = { id: "p1", merc: [3000, 2000] };
    centerOnOutsidePoi(app, [3000, 2000]);
    delete app.__outsideSelection;
    await new Promise(r => setTimeout(r, 0));
    expect(setCenter).not.toHaveBeenCalled();
  });
});
