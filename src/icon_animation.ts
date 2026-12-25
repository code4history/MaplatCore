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
  type IconAnimationPose,
  type IconAnimationSpec
} from "./element_contract";
import { IconAnimationClock } from "./icon_animation_clock";

/** 描く側が読む時計の面。 */
export interface IconAnimationState {
  readonly step: number;
  readonly still: boolean;
}

type Animation = Required<IconAnimationSpec>;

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
      anchorXUnits: "fraction",
      anchorYUnits: "fraction",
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
      ctx.strokeStyle = color;
      ctx.lineWidth = ICON_ANIMATION.ripple.strokeWidth * ratio;
      ctx.beginPath();
      ctx.arc(x!, y!, ring.radius * ratio, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    },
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

/**
 * 画像の URL・効果・色ごとの、段ごとの Style（作り置き。1 段は初めて要るときに作る）を返す関数。
 * state の段・「動きを減らす」設定を、描くたびに読む。
 */
export function animatedMarkerStyle(src: string, animation: Animation, state: IconAnimationState): StyleFunction {
  const key = `${animation.type}|${animation.type === "ripple" ? animation.color : ""}|${src}`;
  let frames = frameCache.get(key);
  if (!frames) {
    if (frameCache.size >= MAX_CACHED_SETS) frameCache.clear();
    frames = [];
    frameCache.set(key, frames);
  }
  const period = periodOf(animation);
  const set = frames;
  return () => {
    const index = state.still ? period : ((state.step % period) + period) % period;
    return (set[index] ??= buildFrame(src, animation, index));
  };
}

/** 動くピンの置き場。前面・背面の marker 層の地物の座標（それぞれの地図の座標）。 */
export interface AnimatedPoints {
  front: number[][];
  back: number[][];
}

/** このクラスが読む MaplatApp の面。 */
export interface IconAnimationApp {
  mapObject?: any;
  backMap?: any;
}

export class IconAnimationDisplay {
  readonly #app: IconAnimationApp;
  readonly #clock: IconAnimationClock;
  #front: number[][] = [];
  #back: number[][] = [];

  constructor(app: IconAnimationApp) {
    this.#app = app;
    this.#clock = new IconAnimationClock({
      active: () => this.#active(),
      render: () => this.#render()
    });
  }

  /** 描く側が読む時計の面。 */
  get state(): IconAnimationState {
    return this.#clock;
  }

  get running(): boolean {
    return this.#clock.running;
  }

  /** marker の層を入れ替えた後に、動くピンの座標を控えて時計に知らせる。 */
  markersReplaced(points: AnimatedPoints): void {
    this.#front = points.front;
    this.#back = points.back;
    this.#clock.refresh();
  }

  /** 1 件足したとき（公開の setMarker の経路）。 */
  markerAdded(side: "front" | "back", xy: number[]): void {
    (side === "back" ? this.#back : this.#front).push(xy);
    this.#clock.refresh();
  }

  /** 移動の終わり・大きさの変化・要素の付け外しのときに、条件を見直す。 */
  refresh(): void {
    this.#clock.refresh();
  }

  dispose(): void {
    this.#clock.dispose();
    this.#front = [];
    this.#back = [];
  }

  /** 動かすべきピンが、画面の範囲（縁に 32 px の余白）に 1 件以上在り、地図に大きさが在るか。 */
  #active(): boolean {
    const maps: Array<[any, number[][]]> = [
      [this.#app.mapObject, this.#front],
      [this.#app.backMap, this.#back]
    ];
    for (const [map, points] of maps) {
      if (!map || points.length === 0) continue;
      const target: Element | null | undefined = map.getTargetElement?.();
      if (!target || !target.isConnected) continue;
      const size = map.getSize?.();
      if (!size || !(size[0] > 0) || !(size[1] > 0)) continue;
      const view = map.getView?.();
      const resolution = view?.getResolution?.();
      if (!resolution) continue;
      const extent = buffer(view.calculateExtent(size), VIEW_MARGIN_PX * resolution);
      if (points.some(p => containsCoordinate(extent, p))) return true;
    }
    return false;
  }

  /** 前面・背面の marker の層を描き直す（Style の関数を呼び直させる）。 */
  #render(): void {
    for (const map of [this.#app.mapObject, this.#app.backMap]) {
      map?.getLayer?.("marker")?.changed?.();
    }
  }
}
