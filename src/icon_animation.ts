// アニメーションする POI のピン（機能 icon-animation）の描画。
//
// ピンは今と同じ marker の層に置いたまま、段（1 秒 20 段）ごとに先に作った OpenLayers の Style を
// 返す関数を地物の style にする。段が替わるときだけ、時計（icon_animation_clock.ts）が層の
// changed() を呼んで描き直す。当たり判定・選択・重なり順は今のまま（描かれているピンの画像に当たる。
// 広がる輪は当たらない）。動きの式は契約（element_contract.ts の iconAnimationPose）を読む。
// MaplatApp.prototype にメソッドを足さない（旧 API の一覧を変えない）ため、MaplatApp のフィールドに
// このクラスのインスタンスを 1 つ持たせる（src/index.ts）。
import { buffer, containsCoordinate } from "ol/extent";
import { Icon, Style } from "ol/style";
import type { StyleFunction } from "ol/style/Style";
import {
  ICON_ANIMATION,
  iconAnimationPose,
  iconSpriteFits,
  iconSpriteRect,
  type IconAnimationPose,
  type IconAnimationSpec,
  type IconSpriteSpec,
  type NormalizedIconAnimation
} from "./element_contract";
import { IconAnimationClock } from "./icon_animation_clock";

/** 描く側が読む時計の面。 */
export interface IconAnimationState {
  readonly step: number;
  readonly still: boolean;
}

type Animation = Required<IconAnimationSpec>;
type Sprite = Required<IconSpriteSpec>;

/**
 * ピン 1 件の動き。paused: いまは動かさない（時計に数えない）。コマ送りの画像は、動かさない間も 1 コマ目を切り出して描くので、
 * 動きの指定を消さずに paused を付ける。
 */
export type MarkerAnimation = NormalizedIconAnimation & { paused?: boolean };

const PAUSED: IconAnimationState = { step: 0, still: true };

/** 画面の縁の外にあっても動かす余白（px）。縁をまたぐピンの輪が切れないように。 */
const VIEW_MARGIN_PX = 32;
/** 作り置きの Style の組の上限（画像の URL・効果・色ごとに 1 組）。超えたら捨てて作り直す */
const MAX_CACHED_SETS = 256;

const frameCache = new Map<string, Style[][]>();

const periodOf = (animation: Animation): number => ICON_ANIMATION[animation.type].periodSteps;

function iconStyle(src: string, pose: IconAnimationPose): Style {
  return new Style({
    image: new Icon({
      anchor: [0.5, 1.0],
      src,
      scale: pose.scale,
      displacement: [0, pose.lift]
    })
  });
}

/** 広がる輪の Style。renderer で描き、当たり判定には何も描かない（輪は押せない）。 */
function ringStyle(ring: { radius: number; opacity: number }, color: string): Style {
  return new Style({
    renderer: (pixel, state) => {
      const [x, y] = pixel as number[];
      const ctx = state.context;
      const ratio = state.pixelRatio;
      ctx.save();
      ctx.globalAlpha = ring.opacity;
      ctx.beginPath();
      ctx.arc(x!, y!, ring.radius * ratio, 0, Math.PI * 2);
      // 暗い地図の上でも見えるように、色の線の下に白い縁取りを同じ不透明度で描く
      ctx.strokeStyle = ICON_ANIMATION.ripple.casingColor;
      ctx.lineWidth = ICON_ANIMATION.ripple.casingWidth * ratio;
      ctx.stroke();
      ctx.strokeStyle = color;
      ctx.lineWidth = ICON_ANIMATION.ripple.strokeWidth * ratio;
      ctx.stroke();
      ctx.restore();
    },
    // 同じ zIndex の中は OpenLayers が種類の順（画像 → 文字 → 既定）に描くので、輪（既定）は zIndex で下に置く
    zIndex: -1,
    hitDetectionRenderer: () => {
      // 何も描かない（輪は押せない）
    }
  });
}

/** ある段（period のときは止まった姿）の Style。ripple は [輪, ピン]（輪はピンの下）。 */
function buildFrame(src: string, animation: Animation, index: number): Style[] {
  const period = periodOf(animation);
  const still = index === period;
  const pose = iconAnimationPose(animation, still ? 0 : index, still);
  const pin = iconStyle(src, pose);
  return pose.ring ? [ringStyle(pose.ring, animation.color), pin] : [pin];
}

/** 作り置きの組を引く（無ければ空の組を作る）。 */
function cachedSet(key: string): Style[][] {
  let set = frameCache.get(key);
  if (!set) {
    if (frameCache.size >= MAX_CACHED_SETS) frameCache.clear();
    set = [];
    frameCache.set(key, set);
  }
  return set;
}

/** sprite の 1 コマの Style。OpenLayers が画像の中の四角だけを描き、当たりもその四角だけになる。 */
function spriteFrameStyle(src: string, sprite: Sprite, frame: number): Style {
  const { x, y, width, height } = iconSpriteRect(sprite, frame);
  return new Style({ image: new Icon({ anchor: [0.5, 1.0], src, offset: [x, y], size: [width, height] }) });
}

const spriteKey = (src: string, { width, height, frames, columns }: Sprite): string =>
  `sprite|${width}x${height}|${frames}/${columns}|${src}`;

// 大きさが並べ方と合わなかった画像（1 枚の画像として描くので、動かない ∴ 時計に数えない）。画像が読めるまで分からないので、描くときに書き込む
const unfitSheets = new Set<string>();
let unfitVersion = 0;

const warnedSheets = new Set<string>();

/** コマ送りの画像の Style の関数。大きさの合わない画像は、読めた後に 1 枚の画像として描く。 */
function spriteMarkerStyle(src: string, sprite: Sprite, state: IconAnimationState): StyleFunction {
  const { width, height, frames, columns } = sprite;
  const key = spriteKey(src, sprite);
  const set = cachedSet(key);
  let whole: Style[] | undefined;
  return () => {
    const frame = iconAnimationPose(sprite, state.step, state.still).frame ?? 0;
    const first = (set[0] ??= [spriteFrameStyle(src, sprite, 0)]);
    const size = (first[0]!.getImage() as Icon).getImageSize();
    if (size && !iconSpriteFits(sprite, size[0]!, size[1]!)) {
      if (!unfitSheets.has(key)) {
        if (unfitSheets.size >= MAX_CACHED_SETS) unfitSheets.clear();
        unfitSheets.add(key);
        unfitVersion++;
      }
      if (warnedSheets.size < 20 && !warnedSheets.has(src)) {
        warnedSheets.add(src);
        console.warn(
          `[Maplat] iconAnimation "sprite": the image is ${size[0]}x${size[1]} px, not ${columns} columns of ${width}x${height} px (${frames} frames); drawn as one picture`
        );
      }
      return (whole ??= [iconStyle(src, { scale: 1, lift: 0 })]);
    }
    return (set[frame] ??= [spriteFrameStyle(src, sprite, frame)]);
  };
}

/**
 * 画像の URL・効果・色ごとの、段ごとの Style（作り置き。1 段は初めて要るときに作る）を返す関数。
 * state の段・「動きを減らす」設定を、描くたびに読む。paused なら、いつも止まった姿。
 */
export function animatedMarkerStyle(src: string, animation: MarkerAnimation, clock: IconAnimationState): StyleFunction {
  const state = animation.paused ? PAUSED : clock;
  if (animation.type === "sprite") return spriteMarkerStyle(src, animation, state);
  const set = cachedSet(`${animation.type}|${animation.color}|${src}`);
  const period = periodOf(animation);
  return () => {
    const index = state.still ? period : ((state.step % period) + period) % period;
    return (set[index] ??= buildFrame(src, animation, index));
  };
}

/** 動くピンの置き場 1 件。xy: 地物の座標。sheet: コマ送りの画像の鍵（大きさの合わない画像と分かったら数えない）。 */
export interface AnimatedPoint {
  xy: number[];
  sheet?: string;
}

/** 動くピンの置き場。前面・背面の marker 層の地物の座標（それぞれの地図の座標）。 */
export interface AnimatedPoints {
  front: AnimatedPoint[];
  back: AnimatedPoint[];
}

/** 時計に数える 1 件（動かさないピン・画像の URL でないピンは undefined）。 */
export function animatedPointOf(xy: number[], icon: unknown, animation: MarkerAnimation | undefined): AnimatedPoint | undefined {
  if (!animation || animation.paused) return undefined;
  return animation.type === "sprite" ? { xy, sheet: spriteKey(String(icon), animation) } : { xy };
}

const moves = (point: AnimatedPoint): boolean => point.sheet === undefined || !unfitSheets.has(point.sheet);

/** このクラスが読む MaplatApp の面。 */
export interface IconAnimationApp {
  mapObject?: any;
  backMap?: any;
}

/**
 * 動くピンの描画と時計の持ち主。state: 描く側が読む時計の面。markersReplaced: marker の層を入れ替えた後に動くピンの座標を控える。
 * markerAdded: 1 件足したとき。refresh: 移動の終わり・大きさの変化・要素の付け外しで条件を見直す。
 * 動くピンの無い間は何も監視せず、描き直しもしない。動くピンの在る側の地図だけを描き直す。
 */
export class IconAnimationDisplay {
  readonly #app: IconAnimationApp;
  readonly #clock: IconAnimationClock;
  #front: AnimatedPoint[] = [];
  #back: AnimatedPoint[] = [];
  #unfitSeen = unfitVersion;

  constructor(app: IconAnimationApp) {
    this.#app = app;
    this.#clock = new IconAnimationClock({
      active: () => this.#active(),
      render: () => this.#render()
    });
  }

  get state(): IconAnimationState {
    return this.#clock;
  }

  markersReplaced(points: AnimatedPoints): void {
    this.#front = points.front;
    this.#back = points.back;
    this.refresh();
  }

  markerAdded(side: "front" | "back", point: AnimatedPoint): void {
    (side === "back" ? this.#back : this.#front).push(point);
    this.refresh();
  }

  refresh(): void {
    // 動くピンが無く、回ってもいないなら、監視も始めない
    if (this.#front.length === 0 && this.#back.length === 0 && !this.#clock.running) return;
    this.#clock.refresh();
  }

  dispose(): void {
    this.#clock.dispose();
  }

  #active(): boolean {
    const maps: Array<[any, AnimatedPoint[]]> = [
      [this.#app.mapObject, this.#front],
      [this.#app.backMap, this.#back]
    ];
    for (const [map, points] of maps) {
      if (!map || points.length === 0) continue;
      if (!map.getTargetElement()?.isConnected) continue;
      const size = map.getSize();
      if (!size || !(size[0] > 0) || !(size[1] > 0)) continue;
      const view = map.getView();
      const resolution = view.getResolution();
      if (!resolution) continue;
      const extent = buffer(view.calculateExtent(size), VIEW_MARGIN_PX * resolution);
      if (points.some(p => moves(p) && containsCoordinate(extent, p.xy))) return true;
    }
    return false;
  }

  #render(): void {
    // 前の描画で、大きさの合わない画像が見つかっていたら、まだ動かすピンが在るかを見直す（時計の刻みの後で）
    if (this.#unfitSeen !== unfitVersion) {
      this.#unfitSeen = unfitVersion;
      queueMicrotask(() => this.refresh());
    }
    // 動くピンの在る側の地図だけ（点の無い側は描き直さない）
    if (this.#front.length > 0) this.#app.mapObject?.getLayer?.("marker")?.changed?.();
    if (this.#back.length > 0) this.#app.backMap?.getLayer?.("marker")?.changed?.();
  }
}
