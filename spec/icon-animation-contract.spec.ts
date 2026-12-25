// アニメーションする POI のピン（機能 icon-animation）の契約: 動きの式・値の読み方・決まり方・機能の表。
import { describe, it, expect, vi, afterEach } from "vitest";
import {
  ICON_ANIMATION,
  LAYER_A_FEATURES,
  iconAnimationPose,
  iconAnimationStep,
  isIconAnimationValue,
  isMaplatPoi,
  isPoiLayer,
  normalizeIconAnimation,
  resolveIconAnimation
} from "../src/element_contract";
import { createIconSet } from "../src/template_works";

const pose = (type: "pulse" | "ripple" | "bounce", step: number, still = false) =>
  iconAnimationPose(normalizeIconAnimation(type)!, step, still);

describe("iconAnimationStep", () => {
  it("時刻を 50 ms ごとに丸める（1 秒 20 段）", () => {
    expect(ICON_ANIMATION.stepMs).toBe(50);
    expect(iconAnimationStep(0)).toBe(0);
    expect(iconAnimationStep(49.9)).toBe(0);
    expect(iconAnimationStep(50)).toBe(1);
    expect(iconAnimationStep(1000)).toBe(20);
    expect(iconAnimationStep(NaN)).toBe(0);
  });
});

describe("iconAnimationPose", () => {
  it("pulse: 段 0 で 1.00・段 12 で 1.15・周期 24 段", () => {
    expect(pose("pulse", 0).scale).toBeCloseTo(1, 10);
    expect(pose("pulse", 12).scale).toBeCloseTo(1.15, 10);
    expect(pose("pulse", 24).scale).toBeCloseTo(1, 10);
    expect(pose("pulse", 12).lift).toBe(0);
    expect(pose("pulse", 12).ring).toBeUndefined();
  });
  it("bounce: 段 6 で 12 px・段 12 以降 0（周期 24 段）", () => {
    expect(pose("bounce", 6).lift).toBeCloseTo(12, 10);
    expect(pose("bounce", 12).lift).toBe(0);
    expect(pose("bounce", 18).lift).toBe(0);
    expect(pose("bounce", 23).lift).toBe(0);
    expect(pose("bounce", 30).lift).toBeCloseTo(12, 10);
    expect(pose("bounce", 6).scale).toBe(1);
  });
  it("ripple: 段 0 で半径 4・段 16 で 14（直径 28）・段 31 で 23.4・不透明度は 0.8 から 0 へ", () => {
    expect(pose("ripple", 0).ring).toEqual({ radius: 4, opacity: 0.8 });
    expect(pose("ripple", 16).ring!.radius).toBeCloseTo(14, 10);
    expect(pose("ripple", 31).ring!.radius).toBeCloseTo(23.375, 10);
    expect(pose("ripple", 31).ring!.opacity).toBeCloseTo(0.8 / 32, 10);
    expect(pose("ripple", 32).ring).toEqual({ radius: 4, opacity: 0.8 });
  });
  it("動きを減らす（still）: pulse・bounce は止まったピン、ripple は半径 14・不透明度 0.6 の輪 1 つ（段によらず同じ）", () => {
    for (const step of [0, 5, 17, 99]) {
      expect(pose("pulse", step, true)).toEqual({ scale: 1, lift: 0 });
      expect(pose("bounce", step, true)).toEqual({ scale: 1, lift: 0 });
      expect(pose("ripple", step, true)).toEqual({ scale: 1, lift: 0, ring: { radius: 14, opacity: 0.6 } });
    }
  });
  it("負の段・非数でも有限の数を返す", () => {
    for (const type of ["pulse", "ripple", "bounce"] as const) {
      for (const step of [-1, -25, NaN, Infinity]) {
        const p = pose(type, step);
        expect([p.scale, p.lift, p.ring?.radius ?? 0, p.ring?.opacity ?? 0].every(Number.isFinite)).toBe(true);
      }
    }
  });
});

describe("normalizeIconAnimation", () => {
  afterEach(() => vi.restoreAllMocks());
  it("文字列は { type } の略。既定は when: always・既定の輪の色", () => {
    expect(normalizeIconAnimation("pulse")).toEqual({ type: "pulse", when: "always", color: ICON_ANIMATION.ripple.defaultColor });
  });
  it("when・color を読む。color は #rgb・#rrggbb だけ", () => {
    expect(normalizeIconAnimation({ type: "ripple", when: "selected", color: "#abc" })).toEqual({
      type: "ripple",
      when: "selected",
      color: "#abc"
    });
    expect(normalizeIconAnimation({ type: "ripple", color: "red" })?.color).toBe(ICON_ANIMATION.ripple.defaultColor);
    expect(normalizeIconAnimation({ type: "ripple", color: "url(javascript:1)" })?.color).toBe(ICON_ANIMATION.ripple.defaultColor);
    expect(normalizeIconAnimation({ type: "pulse", when: "bogus" })).toBeUndefined();
  });
  it("動かさない値（false・数・配列・null・空・知らない type・投げる getter）は undefined。例外にしない", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const throwing = {
      get type(): string {
        throw new Error("x");
      }
    };
    for (const v of [false, 5, [], null, undefined, "", {}, { type: 5 }, "nope", { type: "sprite" }, throwing]) {
      expect(normalizeIconAnimation(v)).toBeUndefined();
    }
    expect(warn).toHaveBeenCalled();
  });
  it("知らない type の警告は 1 種類につき 1 回だけ", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    normalizeIconAnimation("future-effect-a");
    normalizeIconAnimation("future-effect-a");
    normalizeIconAnimation({ type: "future-effect-a" });
    expect(warn).toHaveBeenCalledTimes(1);
    normalizeIconAnimation("future-effect-b");
    expect(warn).toHaveBeenCalledTimes(2);
  });
});

describe("resolveIconAnimation（近い順に 1 つ）", () => {
  it("POI 自身 → iconTemplate の出力 → POI のレイヤー", () => {
    expect(resolveIconAnimation("ripple", "bounce", "pulse")).toBe("ripple");
    expect(resolveIconAnimation(undefined, "bounce", "pulse")).toBe("bounce");
    expect(resolveIconAnimation(undefined, undefined, "pulse")).toBe("pulse");
    expect(resolveIconAnimation(undefined, undefined, undefined)).toBeUndefined();
  });
  it("false は値（下の段を打ち消す）", () => {
    expect(resolveIconAnimation(false, "bounce", "pulse")).toBe(false);
    expect(resolveIconAnimation(undefined, false, "pulse")).toBe(false);
  });
  it("形の合わない値は無いものとして次へ進む", () => {
    expect(resolveIconAnimation(5, null, "pulse")).toBe("pulse");
    expect(resolveIconAnimation({ type: 1 }, [], undefined)).toBeUndefined();
  });
  it("「無い」値は次の段を見る。知らない type・知らない when は値で、その POI は動かさない（POI 自身 5・null・{type:5}・{when}・\"\"・\"sprite\"・\"Pulse\"・{type:\"nope\"} / レイヤー pulse）", () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const layer = "pulse";
    const cases: Array<[unknown, unknown, boolean]> = [
      [5, "pulse", true],
      [null, "pulse", true],
      [{ type: 5 }, "pulse", true],
      [{ when: "selected" }, "pulse", true],
      ["", "pulse", true],
      ["sprite", "sprite", false],
      ["Pulse", "Pulse", false],
      [{ type: "nope" }, { type: "nope" }, false],
      [{ type: "pulse", when: "sometimes" }, { type: "pulse", when: "sometimes" }, false]
    ];
    for (const [own, resolved, moves] of cases) {
      const v = resolveIconAnimation(own, undefined, layer);
      expect(v, JSON.stringify(own)).toEqual(resolved);
      expect(!!normalizeIconAnimation(v), JSON.stringify(own)).toBe(moves);
    }
    vi.restoreAllMocks();
  });
  it("知らない when は動かさない。when を省けば always", () => {
    expect(normalizeIconAnimation({ type: "pulse", when: "sometimes" })).toBeUndefined();
    expect(normalizeIconAnimation({ type: "pulse", when: 3 })).toBeUndefined();
    expect(normalizeIconAnimation({ type: "pulse" })?.when).toBe("always");
    expect(normalizeIconAnimation({ type: "pulse", when: "always" })?.when).toBe("always");
  });
  it("輪の縁取りの定数（白・4 px）を契約が持つ", () => {
    expect(ICON_ANIMATION.ripple.casingColor).toBe("#ffffff");
    expect(ICON_ANIMATION.ripple.casingWidth).toBe(4);
    expect(ICON_ANIMATION.ripple.casingWidth).toBeGreaterThan(ICON_ANIMATION.ripple.strokeWidth);
  });
});

describe("createIconSet の iconAnimation", () => {
  const layer = { iconAnimation: "pulse" } as Record<string, unknown>;
  it("POI のレイヤーの値が届く（icon を持つ POI にも）", () => {
    expect(createIconSet({ id: 1 }, layer).iconAnimation).toBe("pulse");
    expect(createIconSet({ id: 1, icon: "a.png" }, layer).iconAnimation).toBe("pulse");
  });
  it("POI 自身（false も値）が強い", () => {
    expect(createIconSet({ iconAnimation: "ripple" }, layer).iconAnimation).toBe("ripple");
    expect(createIconSet({ iconAnimation: false }, layer).iconAnimation).toBe(false);
  });
  it("iconTemplate の出力の値は、POI のレイヤーの値より強く、POI 自身より弱い", () => {
    const tpl = { iconAnimation: "pulse", iconTemplate: '{"icon":"t.png","iconAnimation":"bounce"}' };
    expect(createIconSet({ id: 1 }, tpl).iconAnimation).toBe("bounce");
    expect(createIconSet({ id: 1, iconAnimation: "ripple" }, tpl).iconAnimation).toBe("ripple");
    // iconTemplate が使えない段（icon の補いだけ）は、出力の値を持たないのでレイヤーの値になる
    expect(createIconSet({ id: 1 }, { iconAnimation: "pulse", icon: "l.png" }).iconAnimation).toBe("pulse");
  });
  it("祖先の 2 番目以降（地図・アプリ）の iconAnimation は読まない", () => {
    expect(createIconSet({ id: 1 }, {}, { iconAnimation: "pulse" }, { iconAnimation: "pulse" }).iconAnimation).toBeUndefined();
  });
  it("鍵が無い設定では、複製に iconAnimation のキーが増えない", () => {
    const out = createIconSet({ id: 1, name: "x" }, { icon: "l.png" });
    expect(Object.keys(out).sort()).toEqual(["icon", "id", "name", "selectedIcon"]);
    expect("iconAnimation" in createIconSet({ id: 1 })).toBe(false);
  });
  it("形の合わない値は複製に載せず、MaplatPoi の形を保つ。投げる getter でも例外にならない", () => {
    const poi = { id: 1, namespaceID: "p1", iconAnimation: 5 };
    const out = createIconSet(poi, { iconAnimation: { type: 5 } });
    expect("iconAnimation" in out).toBe(false);
    expect(isMaplatPoi(out)).toBe(true);
    const throwingLayer = {
      get iconAnimation(): unknown {
        throw new Error("x");
      }
    };
    expect(() => createIconSet({ id: 1 }, throwingLayer)).not.toThrow();
  });
  it("元の POI を書き換えない", () => {
    const poi = { id: 1 };
    createIconSet(poi, layer);
    expect(poi).toEqual({ id: 1 });
  });
});

describe("形の検査・機能の表", () => {
  it("isIconAnimationValue は文字列・{ type: 文字列 }・false を通す", () => {
    expect([ "pulse", "sprite", { type: "ripple" }, false ].every(isIconAnimationValue)).toBe(true);
    expect([5, null, [], {}, { type: 1 }, { type: "" }, "", true, undefined].some(isIconAnimationValue)).toBe(false);
  });
  it("isMaplatPoi・isPoiLayer は iconAnimation の形を見る", () => {
    const poi = { id: 1, namespaceID: "1" };
    expect(isMaplatPoi({ ...poi, iconAnimation: "pulse" })).toBe(true);
    expect(isMaplatPoi({ ...poi, iconAnimation: false })).toBe(true);
    expect(isMaplatPoi({ ...poi, iconAnimation: 5 })).toBe(false);
    expect(isMaplatPoi({ ...poi, iconAnimation: "" })).toBe(false);
    const layer = { id: "l", namespaceID: "l", pois: [] };
    expect(isPoiLayer({ ...layer, iconAnimation: { type: "bounce" } })).toBe(true);
    expect(isPoiLayer({ ...layer, iconAnimation: 5 })).toBe(false);
  });
  it("機能 icon-animation が表にある", () => {
    expect(Object.keys(LAYER_A_FEATURES["icon-animation"]!).sort()).toEqual(["core", "core-pro"]);
    expect(LAYER_A_FEATURES["icon-animation"]!.core).toBe(true);
    expect(LAYER_A_FEATURES["icon-animation"]!["core-pro"]).toBe(false);
  });
});
