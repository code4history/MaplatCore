// タイルキャッシュの登録（registerMapToSW）の前に、Service Worker の制御を待つことの回帰テスト。
//
// 初めて開いたページでは、Service Worker の登録が済んでも、ページが制御下に入るまで時間がかかる。
// その前に Weiwudi.registerMap を呼ぶと、最初の確認（ping）が失敗し、その結果がページの間ずっと
// 覚えられて、すべての地図のキャッシュが無効になる。
//
// 観測: Weiwudi.registerMap をスタブにして、呼ばれた時点を見る。制御を待つ関数は Weiwudi の
// 本物（waitForController）を使い、navigator.serviceWorker だけを偽物にする。
// 待ちの記録はモジュールの変数なので、テストごとにモジュールを読み直す。
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const registerMap = vi.hoisted(() =>
  vi.fn(async (mapID: string) => ({
    url: `weiwudi/${mapID}/{z}/{x}/{y}`,
    stats: async () => ({})
  }))
);

vi.mock("@c4h/weiwudi", async importOriginal => {
  const actual = await importOriginal<{
    default: { waitForController: () => Promise<void> };
  }>();
  return {
    default: {
      registerMap,
      waitForController: actual.default.waitForController
    }
  };
});

type FakeWorker = { state: string };
type FakeRegistration = {
  installing: FakeWorker | null;
  waiting: FakeWorker | null;
  active: FakeWorker | null;
};

/** navigator.serviceWorker の偽物。登録・制御の状態をテストから動かす。 */
class FakeContainer extends EventTarget {
  controller: object | null = null;
  registration: FakeRegistration | undefined = undefined;
  getRegistration = vi.fn(async () => this.registration);
  ready: Promise<FakeRegistration>;
  #resolveReady!: (reg: FakeRegistration) => void;

  constructor() {
    super();
    this.ready = new Promise(resolve => {
      this.#resolveReady = resolve;
    });
  }

  /** 登録が見えるようになる（まだ導入の途中） */
  register() {
    this.registration = {
      installing: { state: "installing" },
      waiting: null,
      active: null
    };
  }

  /** Service Worker が有効になり、ページを制御下に置く（clients.claim） */
  claim() {
    this.registration = {
      installing: null,
      waiting: null,
      active: { state: "activating" }
    };
    this.controller = {};
    this.#resolveReady(this.registration);
    this.dispatchEvent(new Event("controllerchange"));
  }
}

function installContainer(container: FakeContainer | undefined) {
  Object.defineProperty(navigator, "serviceWorker", {
    configurable: true,
    value: container
  });
}

const cachedBase = (extra: Record<string, unknown> = {}) => ({
  mapID: "sw-wait-base",
  maptype: "base",
  url: "https://tile.example.test/{z}/{x}/{y}.png",
  enableCache: true,
  ...extra
});

async function loadRegisterMapToSW() {
  vi.resetModules();
  const mod = await import("../src/source_ex");
  return mod.registerMapToSW;
}

let container: FakeContainer;

beforeEach(() => {
  registerMap.mockClear();
  vi.useFakeTimers();
  container = new FakeContainer();
  installContainer(container);
});

afterEach(() => {
  vi.useRealTimers();
  delete (navigator as unknown as Record<string, unknown>).serviceWorker;
});

describe("制御が無く、登録がある（初めて開いたページ）", () => {
  it("controllerchange の後で、初めて Weiwudi.registerMap が呼ばれる", async () => {
    const registerMapToSW = await loadRegisterMapToSW();
    container.register();

    const result = registerMapToSW(cachedBase());
    await vi.advanceTimersByTimeAsync(1000);
    expect(registerMap).not.toHaveBeenCalled();

    container.claim();
    await vi.advanceTimersByTimeAsync(0);
    expect(registerMap).toHaveBeenCalledTimes(1);
    expect(await result).toMatchObject({
      url: "weiwudi/sw-wait-base/{z}/{x}/{y}"
    });
  });

  it("同時に作る地図は、同じ 1 回の待ちの後でそろって登録される", async () => {
    const registerMapToSW = await loadRegisterMapToSW();
    container.register();

    const results = Promise.all([
      registerMapToSW(cachedBase({ mapID: "a" })),
      registerMapToSW(cachedBase({ mapID: "b" }))
    ]);
    await vi.advanceTimersByTimeAsync(500);
    expect(registerMap).not.toHaveBeenCalled();

    container.claim();
    await vi.advanceTimersByTimeAsync(0);
    expect(registerMap.mock.calls.map(call => call[0])).toEqual(["a", "b"]);
    await results;

    // 待ちはページで 1 回だけ。後から作る地図は待たない
    const polled = container.getRegistration.mock.calls.length;
    await registerMapToSW(cachedBase({ mapID: "c" }));
    expect(registerMap).toHaveBeenCalledTimes(3);
    expect(container.getRegistration.mock.calls.length).toBe(polled);
  });
});

describe("登録が少し後から来る", () => {
  it("登録が見えるまで少し待ち、制御が来てから呼ばれる", async () => {
    const registerMapToSW = await loadRegisterMapToSW();

    const result = registerMapToSW(cachedBase());
    await vi.advanceTimersByTimeAsync(120);
    expect(registerMap).not.toHaveBeenCalled();
    container.register();

    // 登録が無いときの待ちの上限を過ぎても、登録が見えたので待ち続ける
    await vi.advanceTimersByTimeAsync(1000);
    expect(registerMap).not.toHaveBeenCalled();

    container.claim();
    await vi.advanceTimersByTimeAsync(0);
    expect(registerMap).toHaveBeenCalledTimes(1);
    expect(await result).toBeDefined();
  });
});

describe("登録が無い（Service Worker を使わないページ）", () => {
  it("例外を出さず、短い待ちだけで進む", async () => {
    const registerMapToSW = await loadRegisterMapToSW();

    const result = registerMapToSW(cachedBase());
    let settled = false;
    void result.then(() => {
      settled = true;
    });
    await vi.advanceTimersByTimeAsync(500);
    expect(settled).toBe(true);
    expect(registerMap).toHaveBeenCalledTimes(1);
    await expect(result).resolves.toBeDefined();
  });

  it("navigator.serviceWorker が無ければ、待たない", async () => {
    installContainer(undefined);
    const registerMapToSW = await loadRegisterMapToSW();

    await registerMapToSW(cachedBase());
    expect(registerMap).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("キャッシュを使わない地図は、Service Worker を見に行かない", async () => {
    const registerMapToSW = await loadRegisterMapToSW();

    await registerMapToSW(cachedBase({ enableCache: false }));
    await registerMapToSW(cachedBase({ noCache: true }));
    expect(registerMap).not.toHaveBeenCalled();
    expect(container.getRegistration).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("制御がある（2 回目以降に開いたページ）", () => {
  it("待たない", async () => {
    container.register();
    container.claim();
    const registerMapToSW = await loadRegisterMapToSW();

    await registerMapToSW(cachedBase());
    expect(registerMap).toHaveBeenCalledTimes(1);
    expect(container.getRegistration).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("待っても制御が来ない", () => {
  it("時間切れ（5 秒）で、例外を出さずに進む", async () => {
    const registerMapToSW = await loadRegisterMapToSW();
    container.register();

    const result = registerMapToSW(cachedBase());
    await vi.advanceTimersByTimeAsync(4900);
    expect(registerMap).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(200);
    expect(registerMap).toHaveBeenCalledTimes(1);
    await expect(result).resolves.toBeDefined();

    // Weiwudi の側の上限（10 秒）が後から切れても、拾われない例外にならない
    const unhandled = vi.fn();
    process.on("unhandledRejection", unhandled);
    await vi.advanceTimersByTimeAsync(10000);
    process.off("unhandledRejection", unhandled);
    expect(unhandled).not.toHaveBeenCalled();
  });

  it("有効な Service Worker があるのに制御されないページ（強制再読み込み）は、すぐ進む", async () => {
    const registerMapToSW = await loadRegisterMapToSW();
    container.registration = {
      installing: null,
      waiting: null,
      active: { state: "activated" }
    };

    const result = registerMapToSW(cachedBase());
    await vi.advanceTimersByTimeAsync(200);
    expect(registerMap).toHaveBeenCalledTimes(1);
    await expect(result).resolves.toBeDefined();
  });

  it("登録が途中で消えた（Service Worker を取得できなかった）ときは、すぐ進む", async () => {
    const registerMapToSW = await loadRegisterMapToSW();
    container.register();

    const result = registerMapToSW(cachedBase());
    await vi.advanceTimersByTimeAsync(1000);
    expect(registerMap).not.toHaveBeenCalled();

    container.registration = undefined;
    await vi.advanceTimersByTimeAsync(200);
    expect(registerMap).toHaveBeenCalledTimes(1);
    await expect(result).resolves.toBeDefined();
  });

  it("getRegistration が失敗しても、例外を出さずに進む", async () => {
    const registerMapToSW = await loadRegisterMapToSW();
    container.getRegistration.mockRejectedValue(new Error("denied"));

    const result = registerMapToSW(cachedBase());
    await vi.advanceTimersByTimeAsync(500);
    expect(registerMap).toHaveBeenCalledTimes(1);
    await expect(result).resolves.toBeDefined();
  });
});
