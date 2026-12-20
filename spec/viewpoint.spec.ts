import { describe, it, expect, vi } from "vitest";
import { MaplatApp } from "../src/index";

function createAppStub(): any {
  const app = Object.create(MaplatApp.prototype) as any;
  app.logger = { debug: () => undefined };
  return app;
}

describe("degree-based viewpoint getters (#61)", () => {
  it("getRotation converts the view rotation from radians to degrees", () => {
    const app = createAppStub();
    app.mapObject = {
      getView: () => ({ getRotation: () => Math.PI / 2 })
    };
    expect(app.getRotation()).toBeCloseTo(90);
  });

  it("getRotation normalizes to the (-180, 180] range", () => {
    const app = createAppStub();
    app.mapObject = {
      getView: () => ({ getRotation: () => (Math.PI * 3) / 2 })
    };
    expect(app.getRotation()).toBeCloseTo(-90);
  });

  it("getRotation returns 0 before the map object exists", () => {
    const app = createAppStub();
    expect(app.getRotation()).toBe(0);
  });

  it("getDirection resolves the bearing via the source viewpoint math", async () => {
    const app = createAppStub();
    app.from = {
      viewpoint2MercsAsync: async () => "mercs-token"
    };
    app.mercSrc = {
      mercs2ViewpointAsync: async (mercs: unknown) => {
        expect(mercs).toBe("mercs-token");
        return [[0, 0], 17, Math.PI];
      }
    };
    await expect(app.getDirection()).resolves.toBeCloseTo(180);
  });

  it("getDirection falls back to the view rotation while sources are not ready", async () => {
    const app = createAppStub();
    app.mapObject = {
      getView: () => ({ getRotation: () => Math.PI / 4 })
    };
    await expect(app.getDirection()).resolves.toBeCloseTo(45);
  });
});

describe("raiseChangeViewpoint: 背景地図が無いときの postrender", () => {
  // 背景地図（mercSrc）の無い地図で、視点が変わるたびに mercs2ViewpointAsync が
  // undefined のまま呼ばれて例外になっていたのを、getDirection と同じ受け止めで
  // 止めることを固定する。
  function createViewpointStub(fields: Record<string, any>) {
    const handlers: Array<(evt: any) => any> = [];
    const app = createAppStub();
    app.mapObject = {
      on: (type: string, fn: (evt: any) => any) => {
        if (type === "postrender") handlers.push(fn);
      },
      getView: () => ({
        getCenter: () => [1, 2],
        getDecimalZoom: () => 5,
        getRotation: () => 0
      })
    };
    app.__hasMapSize = () => true;
    app.dispatchEvent = vi.fn();
    app.requestUpdateState = vi.fn();
    Object.assign(app, fields);
    app.raiseChangeViewpoint();
    const fire = () => Promise.all(handlers.map(h => h({})));
    return { app, fire };
  }

  it("背景地図（mercSrc）が無いとき、視点が変わっても例外を出さない", async () => {
    const { app, fire } = createViewpointStub({
      from: { viewpoint2MercsAsync: vi.fn(async () => [[3, 4]]) },
      mercSrc: undefined
    });
    await expect(fire()).resolves.toBeDefined();
    expect(app.dispatchEvent).not.toHaveBeenCalled();
    expect(app.requestUpdateState).not.toHaveBeenCalled();
  });

  it("前面の地図（from）が未準備のときも例外を出さない", async () => {
    const { app, fire } = createViewpointStub({
      from: undefined,
      mercSrc: { mercs2ViewpointAsync: vi.fn(async () => [[10, 20], 5, 0]) }
    });
    await expect(fire()).resolves.toBeDefined();
    expect(app.dispatchEvent).not.toHaveBeenCalled();
    expect(app.requestUpdateState).not.toHaveBeenCalled();
  });

  it("背景地図があれば、これまでどおり changeViewpoint を出す", async () => {
    const mercSrc = {
      mercs2ViewpointAsync: vi.fn(async () => [[10, 20], 5, 0.3])
    };
    const { app, fire } = createViewpointStub({
      from: { viewpoint2MercsAsync: vi.fn(async () => [[3, 4]]) },
      mercSrc
    });
    await expect(fire()).resolves.toBeDefined();
    expect(mercSrc.mercs2ViewpointAsync).toHaveBeenCalledWith([[3, 4]]);
    expect(app.dispatchEvent).toHaveBeenCalledTimes(1);
    expect(app.requestUpdateState).toHaveBeenCalledTimes(1);
  });
});
