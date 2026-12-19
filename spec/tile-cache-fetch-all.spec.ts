// 一括取得（fetchAllTileCacheAsync）の受け口と、始められなかったときの知らせ方。
//
// Weiwudi の fetchAll は、Service Worker が取得を始めた時点で解決し、進み具合と終わりは後から
// イベントで届く。取得を始められなかったとき（ほかの取得が走っているなど）は fetchAll が失敗する。
// そのとき、呼んだ側（<maplat-ui> の一括ダウンロードのボタン）が取得中のまま待ち続けないよう、
// 終わりの知らせ（stop）を 1 回だけ渡し、足した受け口を外す。
import { describe, it, expect, vi } from "vitest";
import { setCustomFunction } from "../src/source/mixin";

type Listener = (e: { type: string; detail?: unknown }) => void;

/** Weiwudi の地図の代わり。addEventListener / removeEventListener と fetchAll だけを持つ。 */
function fakeWeiwudi(fetchAll: () => Promise<void>) {
  const listeners = new Map<string, Set<Listener>>();
  return {
    listeners,
    count() {
      let n = 0;
      for (const set of listeners.values()) n += set.size;
      return n;
    },
    emit(type: string, detail: unknown = {}) {
      for (const listener of [...(listeners.get(type) ?? [])]) listener({ type, detail });
    },
    addEventListener(type: string, listener: Listener) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)!.add(listener);
    },
    removeEventListener(type: string, listener: Listener) {
      listeners.get(type)?.delete(listener);
    },
    fetchAll
  };
}

// mixin のメソッドだけを、偽物の this で呼ぶ
const Mixin = setCustomFunction(class {} as never) as unknown as {
  prototype: { fetchAllTileCacheAsync(this: unknown, callback: unknown): Promise<void> };
};
const fetchAllTileCacheAsync = Mixin.prototype.fetchAllTileCacheAsync;

describe("fetchAllTileCacheAsync", () => {
  it("始められたときは、進み具合と終わりを通知し、終わりで受け口を外す", async () => {
    const weiwudi = fakeWeiwudi(() => Promise.resolve());
    const callback = vi.fn();
    await fetchAllTileCacheAsync.call({ weiwudi }, callback);
    expect(weiwudi.count()).toBe(4);
    weiwudi.emit("proceed", { count: 1, total: 2 });
    weiwudi.emit("finish", { count: 2, total: 2 });
    expect(callback.mock.calls.map(c => c[0])).toEqual(["proceed", "finish"]);
    expect(weiwudi.count()).toBe(0);
  });

  it("始められなかったときは、例外を出さず、stop を 1 回知らせて受け口を外す（押すたびに受け口が溜まらない）", async () => {
    const weiwudi = fakeWeiwudi(() => Promise.reject(new Error("already fetching")));
    const callback = vi.fn();
    await expect(fetchAllTileCacheAsync.call({ weiwudi }, callback)).resolves.toBeUndefined();
    await expect(fetchAllTileCacheAsync.call({ weiwudi }, callback)).resolves.toBeUndefined();
    expect(callback.mock.calls.map(c => c[0])).toEqual(["stop", "stop"]);
    expect(weiwudi.count()).toBe(0);
    // 走っている別の取得のイベントが後から来ても、この呼び出しの受け口には届かない
    weiwudi.emit("canceled");
    expect(callback).toHaveBeenCalledTimes(2);
  });

  it("始められなかったときに callback が例外を出しても、呼び出しは例外を出さず受け口も残さない", async () => {
    const weiwudi = fakeWeiwudi(() => Promise.reject(new Error("already fetching")));
    const callback = vi.fn(() => {
      throw new Error("callback failed");
    });
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    try {
      await expect(fetchAllTileCacheAsync.call({ weiwudi }, callback)).resolves.toBeUndefined();
      expect(callback).toHaveBeenCalledWith("stop", {});
      expect(weiwudi.count()).toBe(0);
      expect(warn).toHaveBeenCalledTimes(1);
    } finally {
      warn.mockRestore();
    }
  });

  it("weiwudi が無い地図で callback が例外を出しても、呼び出しは例外を出さない", async () => {
    const callback = vi.fn(() => {
      throw new Error("callback failed");
    });
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    try {
      await expect(fetchAllTileCacheAsync.call({ weiwudi: undefined }, callback)).resolves.toBeUndefined();
      expect(callback).toHaveBeenCalledWith("stop", {});
      expect(warn).toHaveBeenCalledTimes(1);
    } finally {
      warn.mockRestore();
    }
  });

  it("weiwudi が無い（キャッシュの無い）地図では、例外を出さず stop を 1 回知らせる", async () => {
    const callback = vi.fn();
    await expect(fetchAllTileCacheAsync.call({ weiwudi: undefined }, callback)).resolves.toBeUndefined();
    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenCalledWith("stop", {});
  });
});
