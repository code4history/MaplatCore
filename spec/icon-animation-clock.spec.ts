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
});
