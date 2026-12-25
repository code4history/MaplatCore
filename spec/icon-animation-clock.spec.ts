// 動かしてよいかを決める時計（src/icon_animation_clock.ts）: 止める条件が 1 か所で効くこと。
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { IconAnimationClock } from "../src/icon_animation_clock";

interface Media {
  matches: boolean;
  listeners: Array<() => void>;
}

describe("IconAnimationClock", () => {
  let frames: Array<(t: number) => void>;
  let now: number;
  let media: Media;
  let visibility: "visible" | "hidden";
  const flush = () => {
    const run = frames;
    frames = [];
    for (const f of run) f(now);
  };

  beforeEach(() => {
    frames = [];
    now = 0;
    visibility = "visible";
    media = { matches: false, listeners: [] };
    vi.stubGlobal("requestAnimationFrame", (f: (t: number) => void) => frames.push(f));
    vi.stubGlobal("cancelAnimationFrame", () => {
      frames = [];
    });
    vi.stubGlobal("matchMedia", () => ({
      get matches() {
        return media.matches;
      },
      addEventListener: (_: string, l: () => void) => media.listeners.push(l),
      removeEventListener: (_: string, l: () => void) => {
        media.listeners = media.listeners.filter(x => x !== l);
      }
    }));
    Object.defineProperty(document, "visibilityState", { configurable: true, get: () => visibility });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    delete (document as unknown as Record<string, unknown>).visibilityState;
  });

  const make = (active: () => boolean) => {
    const render = vi.fn();
    const clock = new IconAnimationClock({ active, render, now: () => now });
    return { clock, render };
  };

  it("動くピンが無ければ requestAnimationFrame を頼まず、監視も始めない", () => {
    const { clock, render } = make(() => false);
    clock.refresh();
    expect(frames.length).toBe(0);
    expect(clock.running).toBe(false);
    expect(render).not.toHaveBeenCalled();
  });

  it("動くピンが在ると回り、描き直しを頼むのは段が替わったときだけ", () => {
    const { clock, render } = make(() => true);
    clock.refresh();
    expect(render).toHaveBeenCalledTimes(1); // 回り始めの 1 回
    expect(clock.running).toBe(true);
    for (const t of [10, 20, 49, 49.9]) {
      now = t;
      flush();
    }
    expect(render).toHaveBeenCalledTimes(1);
    now = 50;
    flush();
    expect(render).toHaveBeenCalledTimes(2);
    expect(clock.step).toBe(1);
    now = 120;
    flush();
    expect(clock.step).toBe(2);
    expect(render).toHaveBeenCalledTimes(3);
  });

  it("条件が偽に変わって refresh すると止まる（rAF が残らない）", () => {
    let active = true;
    const { clock } = make(() => active);
    clock.refresh();
    expect(frames.length).toBe(1);
    active = false;
    clock.refresh();
    expect(frames.length).toBe(0);
    expect(clock.running).toBe(false);
  });

  it("ページが隠れると止まり、見えると回り直す", () => {
    const { clock, render } = make(() => true);
    visibility = "hidden";
    clock.refresh();
    expect(clock.running).toBe(false);
    expect(frames.length).toBe(0);
    visibility = "visible";
    document.dispatchEvent(new Event("visibilitychange"));
    expect(clock.running).toBe(true);
    expect(render).toHaveBeenCalledTimes(1);
    visibility = "hidden";
    document.dispatchEvent(new Event("visibilitychange"));
    expect(clock.running).toBe(false);
    expect(frames.length).toBe(0);
  });

  it("動きを減らす設定では回らず、still が真。設定が変わったらその場で描き直して従う", () => {
    media.matches = true;
    const { clock, render } = make(() => true);
    clock.refresh();
    expect(clock.still).toBe(true);
    expect(clock.running).toBe(false);
    expect(frames.length).toBe(0);
    media.matches = false;
    media.listeners.forEach(l => l());
    expect(clock.still).toBe(false);
    expect(render).toHaveBeenCalledTimes(2); // 変化の描き直し 1 回＋回り始めの 1 回
    expect(clock.running).toBe(true);
    media.matches = true;
    media.listeners.forEach(l => l());
    expect(clock.still).toBe(true);
    expect(clock.running).toBe(false);
    expect(frames.length).toBe(0);
  });

  it("dispose で止まり、監視を外し、その後の refresh は何もしない", () => {
    const { clock } = make(() => true);
    clock.refresh();
    expect(media.listeners.length).toBe(1);
    clock.dispose();
    expect(frames.length).toBe(0);
    expect(media.listeners.length).toBe(0);
    clock.refresh();
    expect(frames.length).toBe(0);
  });

  it("render の中から refresh() を呼んでも、止まらない再帰（RangeError）にならず、止める指示が効く", () => {
    let active = true;
    const holder: { clock?: IconAnimationClock } = {};
    const render = vi.fn(() => holder.clock?.refresh());
    const clock = new IconAnimationClock({ active: () => active, render, now: () => now });
    holder.clock = clock;
    expect(() => clock.refresh()).not.toThrow();
    expect(frames.length).toBe(1);
    now = 60;
    expect(() => flush()).not.toThrow();
    active = false;
    now = 120;
    flush();
    expect(clock.running).toBe(false);
    expect(frames.length).toBe(0);
  });

  it("動くピンの無い間は visibilitychange・matchMedia の監視を付けない", async () => {
    const add = vi.spyOn(document, "addEventListener");
    const { IconAnimationDisplay } = await import("../src/icon_animation");
    const display = new IconAnimationDisplay({ mapObject: {}, backMap: undefined });
    display.refresh();
    display.markersReplaced({ front: [], back: [] });
    expect(add.mock.calls.filter(c => c[0] === "visibilitychange").length).toBe(0);
    expect(media.listeners.length).toBe(0);
    display.dispose();
    add.mockRestore();
  });

  it("動くピンの在る側の地図だけを描き直す（点の無い側は changed を呼ばない）", async () => {
    const { IconAnimationDisplay } = await import("../src/icon_animation");
    const mk = () => {
      const changed = vi.fn();
      const target = document.createElement("div");
      document.body.appendChild(target);
      return {
        changed,
        getLayer: () => ({ changed }),
        getTargetElement: () => target,
        getSize: () => [100, 100],
        getView: () => ({ getResolution: () => 1, calculateExtent: () => [0, 0, 100, 100] })
      };
    };
    const front = mk();
    const back = mk();
    const display = new IconAnimationDisplay({ mapObject: front, backMap: back });
    display.markersReplaced({ front: [{ xy: [10, 10] }], back: [] });
    expect(front.changed).toHaveBeenCalledTimes(1);
    expect(back.changed).not.toHaveBeenCalled();
    flush();
    expect(front.changed.mock.calls.length).toBeGreaterThanOrEqual(1);
    expect(back.changed).not.toHaveBeenCalled();
    display.dispose();
  });

  it("コマ送りの画像の大きさが並べ方と合わないと分かったら、時計を止める（描き直しを続けない）", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const clock = vi.spyOn(performance, "now").mockImplementation(() => now);
    const { IconAnimationDisplay, animatedMarkerStyle, animatedPointOf } = await import("../src/icon_animation");
    const { Icon } = await import("ol/style");
    const target = document.createElement("div");
    document.body.appendChild(target);
    const sprite = { type: "sprite", width: 20, height: 40, frames: 4, columns: 4, fps: 10, when: "always" } as const;
    const display = new IconAnimationDisplay({
      mapObject: {
        // 描き直しのたびに、OpenLayers と同じく Style の関数を呼ぶ
        getLayer: () => ({ changed: () => style(null as never, 1) }),
        getTargetElement: () => target,
        getSize: () => [100, 100],
        getView: () => ({ getResolution: () => 1, calculateExtent: () => [0, 0, 100, 100] })
      }
    });
    const style = animatedMarkerStyle("unfit.png", sprite, display.state);
    const size = vi.spyOn(Icon.prototype, "getImageSize").mockReturnValue(null as never);
    expect(animatedPointOf([10, 10], "unfit.png", { ...sprite, paused: true })).toBeUndefined();
    display.markersReplaced({ front: [animatedPointOf([10, 10], "unfit.png", sprite)!], back: [] });
    const running = () => (display.state as { running?: boolean }).running;
    expect(running()).toBe(true); // 画像が読めるまでは分からない
    size.mockReturnValue([20, 40]); // ふつうの 1 枚の画像だった
    for (let i = 0; i < 4 && running(); i++) {
      now += 100;
      flush();
      await Promise.resolve();
    }
    expect(running()).toBe(false);
    // 同じ画像のピンを足し直しても、もう回り出さない。合う画像なら回る
    display.markersReplaced({ front: [animatedPointOf([10, 10], "unfit.png", sprite)!], back: [] });
    expect(running()).toBe(false);
    display.markersReplaced({ front: [animatedPointOf([10, 10], "fit.png", sprite)!], back: [] });
    expect(running()).toBe(true);
    display.dispose();
    size.mockRestore();
    clock.mockRestore();
    warn.mockRestore();
  });
});
