// 地図の切り替え（changeMap）の入力の検査と、切り替えの鎖の続き方。
//   isUsableTransparency: restore の透過度は有限の数（と、数として読める文字列）だけ当てる
//   changeMap の鎖:       前の切り替えが失敗しても、後の切り替えは走る
//   __schedulePendingView: 同じく、前の失敗で保留の適用が止まらない
//   mercBuffer.buffer:    地図の ID を鍵にする表は、Object.prototype の名前と混ざらない
// 地図の実体（OL）は jsdom で作らず、メソッドの連鎖だけを見る（殻の作り方は index-internals.spec.ts に倣う）。
import { describe, it, expect, vi, beforeAll, afterEach } from "vitest";
import { MaplatApp } from "../src/index";
import { isUsableTransparency } from "../src/functions";

beforeAll(() => {
  if (typeof (globalThis as any).ResizeObserver === "undefined") {
    const noop = () => undefined;
    (globalThis as any).ResizeObserver = class {
      observe = noop;
      unobserve = noop;
      disconnect = noop;
    };
  }
});

afterEach(() => {
  vi.restoreAllMocks();
});

function stub(fields: Record<string, any> = {}): any {
  return Object.assign(Object.create(MaplatApp.prototype), fields);
}

const flush = () => new Promise(resolve => setTimeout(resolve, 0));

describe("isUsableTransparency", () => {
  it("有限の数は使う（0 も使う）", () => {
    expect(isUsableTransparency(0)).toBe(true);
    expect(isUsableTransparency(35)).toBe(true);
    expect(isUsableTransparency(100)).toBe(true);
  });

  it("NaN・無限大・undefined・null・数でない値は使わない", () => {
    for (const v of [NaN, Infinity, -Infinity, undefined, null, {}, [], true]) {
      expect(isUsableTransparency(v)).toBe(false);
    }
  });

  it("数として読める文字列は従来どおり使い、読めない文字列・空の文字列は使わない", () => {
    expect(isUsableTransparency("30")).toBe(true);
    expect(isUsableTransparency(" 40 ")).toBe(true);
    expect(isUsableTransparency("")).toBe(false);
    expect(isUsableTransparency("  ")).toBe(false);
    expect(isUsableTransparency("abc")).toBe(false);
    expect(isUsableTransparency("NaN")).toBe(false);
  });
});

describe("changeMap の鎖", () => {
  it("前の切り替えが失敗していても、次の切り替えは走る", async () => {
    const to = { mapID: "b" };
    const convert = vi.fn();
    const app = stub({
      cacheHash: { b: to },
      logger: { warn: vi.fn(), debug: vi.fn() },
      __convertFromCurrent: convert,
      changeMapSeq: Promise.reject(new Error("previous switch failed"))
    });
    app.changeMapSeq.catch(() => undefined);
    const pending = app.changeMap("b", {});
    pending.catch(() => undefined);
    await flush();
    expect(convert).toHaveBeenCalledTimes(1);
    expect(convert.mock.calls[0][0]).toBe(to);
  });

  it("切り替えの途中で例外が出たら、その呼び出しは reject し、次の切り替えは走る", async () => {
    const to = { mapID: "b" };
    const convert = vi
      .fn()
      .mockImplementationOnce(() => {
        throw new Error("conversion failed");
      })
      .mockImplementation(() => undefined);
    const app = stub({
      cacheHash: { b: to },
      logger: { warn: vi.fn(), debug: vi.fn() },
      __convertFromCurrent: convert
    });
    await expect(app.changeMap("b", {})).rejects.toThrow("conversion failed");
    const next = app.changeMap("b", {});
    next.catch(() => undefined);
    await flush();
    expect(convert).toHaveBeenCalledTimes(2);
  });

  // 決着（resolve／reject）したかを、時間を区切って見る。決着しなければ "pending"
  const settle = (p: Promise<unknown>) =>
    Promise.race([
      p.then(
        () => "resolved",
        (e: any) => `rejected: ${e?.message ?? e}`
      ),
      new Promise(resolve => setTimeout(() => resolve("pending"), 50))
    ]);

  it("変換が非同期に失敗したら、その切り替えは reject し、次の切り替えは走る", async () => {
    const to = { mapID: "b" };
    const convert = vi.fn((_to: any, _cb: any, onError?: (err: any) => void) => {
      setTimeout(() => onError?.(new Error("async conversion failed")), 0);
    });
    const app = stub({
      cacheHash: { b: to },
      logger: { warn: vi.fn(), debug: vi.fn() },
      __convertFromCurrent: convert
    });
    expect(await settle(app.changeMap("b", {}))).toBe("rejected: async conversion failed");
    const next = app.changeMap("b", {});
    next.catch(() => undefined);
    await flush();
    expect(convert).toHaveBeenCalledTimes(2);
  });

  it("変換の後の処理（callback の中）で例外が出たら、その切り替えは reject する", async () => {
    const to = { mapID: "b" };
    // 本物と同じく、callback は Promise の後で呼ばれ、その例外は onError へ渡る（無ければ捨てる）
    const convert = vi.fn((_to: any, cb: any, onError?: (err: any) => void) => {
      Promise.resolve()
        .then(() => cb([[0, 0], 1, 0]))
        .catch(err => onError?.(err));
    });
    const app = stub({
      cacheHash: { b: to },
      logger: { warn: vi.fn(), debug: vi.fn() },
      // callback の最初で控える視点の読み取りが失敗する
      __captureViewState: () => {
        throw new Error("callback failed");
      },
      __convertFromCurrent: convert
    });
    expect(await settle(app.changeMap("b", {}))).toBe("rejected: callback failed");
  });

  it("保留の適用の後の変換が同期で例外を出したら、その切り替えは reject する", async () => {
    const to = { mapID: "b" };
    const app = stub({
      cacheHash: { b: to },
      logger: { warn: vi.fn(), debug: vi.fn() },
      __pendingView: { state: null },
      __applyPendingView: vi.fn().mockResolvedValue(undefined),
      __convertFromCurrent: () => {
        throw new Error("sync conversion failed");
      }
    });
    expect(await settle(app.changeMap("b", {}))).toBe("rejected: sync conversion failed");
  });

  it("前の切り替えが失敗していても、保留した視点の適用は予約どおり走る", async () => {
    const applyPendingView = vi.fn().mockResolvedValue(undefined);
    const app = stub({
      __pendingView: { state: null },
      __pendingViewScheduled: false,
      mapObject: { updateSize: vi.fn() },
      __hasMapSize: () => true,
      __applyPendingView: applyPendingView,
      changeMapSeq: Promise.reject(new Error("previous switch failed"))
    });
    app.changeMapSeq.catch(() => undefined);
    app.__schedulePendingView();
    app.changeMapSeq.catch(() => undefined);
    await flush();
    expect(applyPendingView).toHaveBeenCalledTimes(1);
    expect(app.__pendingViewScheduled).toBe(false);
  });
});

describe("mercBuffer の表", () => {
  it("行き先の地図 ID が Object.prototype の名前でも、控えと読み違えず変換の結果を使う", async () => {
    const state = { center: [0, 0], zoom: 1, decimalZoom: 1, rotation: 0 };
    const fromSrc = { mapID: "from", viewpoint2MercsAsync: vi.fn().mockResolvedValue([[0, 0]]) };
    const size = [[5, 5], 3, 0];
    const to = { mapID: "toString", mercs2ViewpointAsync: vi.fn().mockResolvedValue(size) };
    const app = stub({ logger: { warn: vi.fn(), debug: vi.fn() }, mercBuffer: null });
    const callback = vi.fn();
    app.__convertParameters(fromSrc, state, to, callback);
    await flush();
    expect(to.mercs2ViewpointAsync).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback.mock.calls[0][0]).toEqual(size);
  });

  it("切替前の地図 ID が Object.prototype の名前でも、控えの無い地図を控えありと読まない", async () => {
    const state = { center: [0, 0], zoom: 1, decimalZoom: 1, rotation: 0 };
    const mercs = [[1, 2]];
    const fromSrc = { mapID: "constructor", viewpoint2MercsAsync: vi.fn().mockResolvedValue(mercs) };
    const to = { mapID: "to", mercs2ViewpointAsync: vi.fn().mockResolvedValue([[5, 5], 3, 0]) };
    // 前の切り替えの控え（mercs はあるが、"constructor" の地図の控えは無い）
    const app = stub({
      logger: { warn: vi.fn(), debug: vi.fn() },
      mercBuffer: { mercs: [[9, 9]], buffer: Object.assign(Object.create(null), { other: [[1, 1], 2, 0] }) }
    });
    app.__convertParameters(fromSrc, state, to, vi.fn());
    await flush();
    expect(to.mercs2ViewpointAsync).toHaveBeenCalledWith(mercs);
    expect(Object.getPrototypeOf(app.mercBuffer.buffer)).toBe(null);
  });
});
