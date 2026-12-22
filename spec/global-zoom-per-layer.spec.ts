// 全体の最大・最小ズーム（アプリの設定の minZoom / maxZoom）をレイヤ単位の設定へ寄せる試験。
//   - 非推奨警告: 書かれていればキーごとに 1 回だけ console.warn（次のメジャー版（2.0）で削除する予告）
//   - 写す: zoomRestriction のとき、持たないレイヤの minZoom / maxZoom に全体の値を写す（WMTS 系だけ）
//   - 表示: 地図の切り替えのズームの制限は、レイヤ単位の設定（to.maxZoom / to.minZoom）から決まる
// 古地図（HistMap）は画像から maxZoom を決め、minZoom は地図の設定が正本なので、全体の値を写さない
// （写すと表示が変わるため）。表示が従来と同じことを、写し・制限の両方で固定する。
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const registerMap = vi.hoisted(() =>
  vi.fn(async (mapID: string) => ({
    url: `weiwudi/${mapID}/{z}/{x}/{y}`,
    stats: async () => ({})
  }))
);

vi.mock("@c4h/weiwudi", () => ({ default: { registerMap } }));

import {
  resetGlobalZoomSettingsDeprecationWarnings,
  warnGlobalZoomSettingsDeprecated
} from "../src/functions";
import { mapSourceFactory } from "../src/source_ex";
import { MaplatApp } from "../src/index";

let warns: string[];

beforeEach(() => {
  warns = [];
  resetGlobalZoomSettingsDeprecationWarnings();
  vi.spyOn(console, "warn").mockImplementation((...args: any[]) => {
    warns.push(String(args[0]));
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("warnGlobalZoomSettingsDeprecated（非推奨の警告）", () => {
  it("minZoom・maxZoom が書かれていれば、キーごとに 1 回だけ警告する", () => {
    warnGlobalZoomSettingsDeprecated({ minZoom: 10, maxZoom: 18 });
    warnGlobalZoomSettingsDeprecated({ minZoom: 10, maxZoom: 18 });
    expect(warns).toHaveLength(2);
    expect(warns[0]).toContain('"minZoom"');
    expect(warns[0]).toContain("deprecated");
    expect(warns[0]).toContain("next major version");
    expect(warns[1]).toContain('"maxZoom"');
  });

  it("片方だけ書かれていれば、そのキーだけ警告する", () => {
    warnGlobalZoomSettingsDeprecated({ maxZoom: 18 });
    expect(warns).toHaveLength(1);
    expect(warns[0]).toContain('"maxZoom"');
  });

  it("書かれていない（undefined・null）ときは警告しない", () => {
    warnGlobalZoomSettingsDeprecated({});
    warnGlobalZoomSettingsDeprecated(null);
    warnGlobalZoomSettingsDeprecated(undefined);
    warnGlobalZoomSettingsDeprecated({ minZoom: null, maxZoom: undefined });
    expect(warns).toEqual([]);
  });

  it("0 は「書かれている」とみなして警告する", () => {
    warnGlobalZoomSettingsDeprecated({ minZoom: 0, maxZoom: 0 });
    expect(warns).toHaveLength(2);
  });

  it("記憶を戻すと、またキーごとに 1 回だけ警告する", () => {
    warnGlobalZoomSettingsDeprecated({ minZoom: 10 });
    resetGlobalZoomSettingsDeprecationWarnings();
    warnGlobalZoomSettingsDeprecated({ minZoom: 10 });
    warnGlobalZoomSettingsDeprecated({ minZoom: 10 });
    expect(warns).toHaveLength(2);
  });
});

// WMTS 系のレイヤを作る（url を補わせないよう url を渡す）
const wmtsOptions = (extra: Record<string, unknown> = {}) => ({
  maptype: "base",
  mapID: "custom",
  url: "tiles/custom/{z}/{x}/{y}.jpg",
  ...extra
});

describe("mapSourceFactory: 全体のズームをレイヤ単位の設定へ写す", () => {
  const globalZoom = {
    enableCache: false,
    zoomRestriction: true,
    mercMinZoom: 10,
    mercMaxZoom: 18
  };

  it("minZoom・maxZoom を持たない WMTS 系のレイヤは、全体の値を写して持つ", async () => {
    const source: any = await mapSourceFactory(wmtsOptions(), globalZoom);
    expect(source.minZoom).toBe(10);
    expect(source.maxZoom).toBe(18);
  });

  it("自分の minZoom・maxZoom があるレイヤは、自分の値のまま（全体の値で上書きしない）", async () => {
    const source: any = await mapSourceFactory(
      wmtsOptions({ minZoom: 5, maxZoom: 19 }),
      globalZoom
    );
    expect(source.minZoom).toBe(5);
    expect(source.maxZoom).toBe(19);
  });

  it("組み込みの gsi は自分の maxZoom（18）のまま、minZoom だけ全体の値を写す", async () => {
    const source: any = await mapSourceFactory("gsi", globalZoom);
    expect(source.maxZoom).toBe(18);
    expect(source.minZoom).toBe(10);
  });

  it("組み込みの osm は自分の maxZoom（19）のまま、minZoom だけ全体の値を写す", async () => {
    const source: any = await mapSourceFactory("osm", globalZoom);
    expect(source.maxZoom).toBe(19);
    expect(source.minZoom).toBe(10);
  });

  it("zoomRestriction が無いときは写さない（全体の値は従来どおり効かない）", async () => {
    const source: any = await mapSourceFactory(wmtsOptions(), {
      enableCache: false,
      zoomRestriction: undefined,
      mercMinZoom: 10,
      mercMaxZoom: 18
    });
    expect(source.minZoom).toBeUndefined();
    expect(source.maxZoom).toBeUndefined();
  });

  it("zoomRestriction が偽のときも写さない", async () => {
    const source: any = await mapSourceFactory(wmtsOptions(), {
      enableCache: false,
      zoomRestriction: false,
      mercMinZoom: 10,
      mercMaxZoom: 18
    });
    expect(source.minZoom).toBeUndefined();
    expect(source.maxZoom).toBeUndefined();
  });

  it("全体の値だけのときは、書いた側（WMTS 系）の写しだけを残す", async () => {
    const source: any = await mapSourceFactory(wmtsOptions(), globalZoom);
    expect(source.mercMinZoom).toBeUndefined();
    expect(source.mercMaxZoom).toBeUndefined();
    expect(source.zoomRestriction).toBeUndefined();
  });

  it("古地図（noload）は画像から maxZoom を決め、minZoom は全体の値を写さない", async () => {
    const source: any = await mapSourceFactory(
      { mapID: "paper", noload: true, width: 512, height: 512, tinEnabled: false },
      globalZoom
    );
    // 512×512 でタイル 256 → maxZoom は ceil(log2(2)) = 1（全体の 18 ではない）
    expect(source.maxZoom).toBe(1);
    expect(source.minZoom).toBeUndefined();
    expect(source.mercMinZoom).toBeUndefined();
    expect(source.mercMaxZoom).toBeUndefined();
  });
});

describe("changeMap: ズームの制限はレイヤ単位の設定から決める", () => {
  function appStub(fields: Record<string, any> = {}): any {
    return Object.assign(Object.create(MaplatApp.prototype), fields);
  }

  const flush = () => new Promise(resolve => setTimeout(resolve, 0));

  function changeMapHarness(appData: Record<string, any>) {
    const view = {
      setMaxZoom: vi.fn(),
      setMinZoom: vi.fn(),
      setCenter: vi.fn(),
      setZoom: vi.fn(),
      setRotation: vi.fn()
    };
    const to: {
      mapID: string;
      maxZoom: number;
      minZoom: number | undefined;
      isWmts: () => boolean;
      isBasemap: () => boolean;
      insideCheckSysCoord: () => boolean;
      setGPSMarker: ReturnType<typeof vi.fn>;
    } = {
      mapID: "b",
      maxZoom: 19,
      minZoom: undefined,
      isWmts: () => true,
      isBasemap: () => true,
      insideCheckSysCoord: () => true,
      setGPSMarker: vi.fn()
    };
    const app = appStub({
      cacheHash: { b: to },
      appData,
      logger: { warn: vi.fn(), debug: vi.fn() },
      mercSrc: undefined,
      from: { isWmts: () => true },
      backMap: undefined,
      mapObject: {
        setLayer: vi.fn(),
        exchangeSource: vi.fn(),
        getSource: vi.fn(),
        getView: () => view,
        updateSize: vi.fn(),
        render: vi.fn()
      },
      requestUpdateState: vi.fn(),
      dispatchPoiNumber: vi.fn(),
      __captureViewState: vi.fn(),
      __convertFromCurrent: (_to: any, cb: any) => cb([[0, 0], 1, 0]),
      __init: true,
      __hasMapSize: () => true,
      noRotate: true,
      currentPosition: null,
      redrawMarkers: vi.fn(),
      resetVector: vi.fn(),
      __vectorStore: () => [],
      __drawVectorEntry: vi.fn(),
      getPoiLayer: vi.fn(),
      hideAllMarkers: vi.fn(),
      setTransparency: vi.fn(),
      getTransparency: () => 1,
      goHome: vi.fn(),
      dispatchEvent: vi.fn(),
      getMapMeta: vi.fn()
    });
    return { app, view, to };
  }

  it("zoomRestriction のときは、行き先のレイヤの minZoom・maxZoom で制限する", async () => {
    const { app, view } = changeMapHarness({ zoomRestriction: true });
    await app.changeMap("b", {});
    await flush();
    expect(view.setMaxZoom).toHaveBeenCalledWith(19);
    expect(view.setMinZoom).toHaveBeenCalledWith(0);
  });

  it("制限は全体の値ではなくレイヤ単位の設定から決める（全体の値は写す前のもと）", async () => {
    // アプリの設定に全体の値があっても、制限は to.maxZoom（19）・to.minZoom（無い → 0）で決まる
    const { app, view } = changeMapHarness({
      zoomRestriction: true,
      minZoom: 10,
      maxZoom: 18
    });
    await app.changeMap("b", {});
    await flush();
    expect(view.setMaxZoom).toHaveBeenCalledWith(19);
    expect(view.setMinZoom).toHaveBeenCalledWith(0);
  });

  it("zoomRestriction が無いときは制限しない（従来どおり）", async () => {
    const { app, view } = changeMapHarness({
      minZoom: 10,
      maxZoom: 18
    });
    await app.changeMap("b", {});
    await flush();
    expect(view.setMaxZoom).not.toHaveBeenCalled();
    expect(view.setMinZoom).not.toHaveBeenCalled();
  });

  it("レイヤが minZoom を持っていれば、その値で下限を決める", async () => {
    const { app, view, to } = changeMapHarness({ zoomRestriction: true });
    to.minZoom = 7;
    await app.changeMap("b", {});
    await flush();
    expect(view.setMinZoom).toHaveBeenCalledWith(7);
  });
});
