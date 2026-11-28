// setupMapParameter の既定ズーム（mercZoom が無い地図）を、紙の中心で xy2MercWithLayer が
// 選んだ層の縮尺 s から出す変更の試験（設計書 §7.2 OQ-3・AT-8①）。
// 一様（相似）の地図では旧式（4 点の距離平均 delta = 300 * s）と一致する。
import { describe, expect, it } from "vitest";
import { HistMap_tin } from "../src/source/histmap_tin";
import { MERC_MAX } from "../src/const_ex";
import a from "./fixtures/layered-map/a.json";
import b from "./fixtures/layered-map/b.json";

const modes = ["constant", "grid", undefined] as const;

async function createMap(id: string, data: object): Promise<HistMap_tin> {
  const map = await HistMap_tin.createAsync({
    ...structuredClone(data),
    mapID: id,
    url: `tiles/${id}/{z}/{x}/{y}.jpg`
  });
  await new Promise<void>(resolve => map.setupMapParameter(() => resolve()));
  return map;
}

function fourPointDelta(map: HistMap_tin, index: number): number {
  const surface = map.mapTransform.getSurfaceTransform(index)!;
  const cx = map.width / 2;
  const cy = map.height / 2;
  const points = [
    [cx - 150, cy],
    [cx + 150, cy],
    [cx, cy - 150],
    [cx, cy + 150]
  ].map(p => surface.transform(p, false, index > 0) as number[]);
  const delta1 = Math.hypot(
    points[0][0] - points[1][0],
    points[0][1] - points[1][1]
  );
  const delta2 = Math.hypot(
    points[2][0] - points[3][0],
    points[2][1] - points[3][1]
  );
  return (delta1 + delta2) / 2;
}

function centerLayer(map: HistMap_tin): number {
  const result = map.mapTransform.xy2MercWithLayer([map.width / 2, map.height / 2]);
  if (!result) throw new Error("地図の中心を投影できません");
  return result[0];
}

function oldZoom(delta: number): number {
  return Math.log((300 * (2 * MERC_MAX)) / 256 / delta) / Math.log(2) - 3;
}

function newZoom(s: number): number {
  return Math.log2((2 * MERC_MAX) / (256 * s)) - 3;
}

describe("setupMapParameter の既定ズーム（mercZoom が無い地図）", () => {
  it.each(modes)(
    "一様（相似）の地図で新旧の式が同じ値になる（viewpointMode: %s）",
    async viewpointMode => {
      const map = await createMap("default-zoom-uniform", {
        ...a,
        viewpointMode
      });
      const center = [map.width / 2, map.height / 2];
      const index = centerLayer(map);
      expect(index).toBe(0);
      const delta = fourPointDelta(map, index);
      const { s } = map.mapTransform.probeViewpointCoefficients(
        index,
        [center[0], center[1]],
        150
      );
      // 一様図では 4 点の距離平均 delta は 300 * s
      expect(delta).toBeCloseTo(300 * s, 6);
      expect(map.mercZoom).toBeCloseTo(oldZoom(delta), 9);
      expect(map.mercZoom).toBeCloseTo(newZoom(s), 9);
    }
  );

  it.each(modes)(
    "mercZoom がある地図では値が変わらない（viewpointMode: %s）",
    async viewpointMode => {
      const map = await createMap("default-zoom-given", {
        ...a,
        viewpointMode,
        mercZoom: 15
      });
      expect(map.mercZoom).toBe(15);
    }
  );

  it.each(modes)(
    "width < 300 の地図でも有限の値になる（viewpointMode: %s）",
    async viewpointMode => {
      const map = await createMap("default-zoom-small", {
        ...a,
        viewpointMode,
        width: 256,
        height: 256
      });
      expect(Number.isFinite(map.mercZoom)).toBe(true);
    }
  );

  it.each(modes)(
    "中心に副層が載る地図では選んだ層の縮尺を使う（viewpointMode: %s）",
    async viewpointMode => {
      // 副層は 3857 の world file の層。縮尺は world file の係数から計算できる
      // 既知の値 s = √|xScale * yScale − xSkew * ySkew| = 10 で、期待値はこの
      // 既知の縮尺から作り、実装と同じ計測 API では作らない
      const worldFile = {
        xScale: 10,
        xSkew: 0,
        xOrigin: 0,
        ySkew: 0,
        yScale: -10,
        yOrigin: 0
      };
      const sub = {
        tinEnabled: false,
        crs: { epsg: 3857 },
        worldFile,
        bounds: [
          [200, 200],
          [320, 200],
          [320, 320],
          [200, 320]
        ],
        priority: 8,
        importance: 8
      };
      const map = await createMap("default-zoom-sub", {
        ...b,
        viewpointMode,
        sub_maps: [sub, ...structuredClone(b.sub_maps).slice(1)]
      });
      const center = [map.width / 2, map.height / 2];
      const index = centerLayer(map);
      expect(index).toBe(1);
      const sKnown = Math.sqrt(
        Math.abs(
          worldFile.xScale * worldFile.yScale - worldFile.xSkew * worldFile.ySkew
        )
      );
      expect(sKnown).toBe(10);
      // 選んだ層（副層）の縮尺は層 0 の縮尺と違う
      const s0 = map.mapTransform.probeViewpointCoefficients(
        0,
        [center[0], center[1]],
        150
      ).s;
      const sChosen = map.mapTransform.probeViewpointCoefficients(
        index,
        [center[0], center[1]],
        150
      ).s;
      expect(sChosen).not.toBeCloseTo(s0, 6);
      expect(sChosen).toBeCloseTo(sKnown, 9);
      expect(map.mercZoom).toBeCloseTo(newZoom(sKnown), 9);
    }
  );

  // 中心の ±150 px で三角形が折り返す地図（strict_error の合成）。
  // 紙の三角形 (−2000,−2000) (4000,−2000) (−2000,4000) に、地理側を同じ向きの
  // (0,0) (6000,0) (0,6000) を対応させる。紙と地理の向きが揃うため変換の
  // ヤコビ行列の行列式が正になり、十字 4 点（半径 150 px）の計測は det ≤ 0 で
  // 失敗する。計測の失敗は中心 1 点の係数（getViewpointCoefficients）に落とし、
  // 有限の既定ズームが出る
  it("中心の ±150 px で三角形が折り返す地図でも有限の既定ズームが出る", async () => {
    const folded = {
      title: "fold",
      compiled: {
        version: 3.00001,
        points: [
          [
            [-2000, -2000],
            [0, 0]
          ],
          [
            [4000, -2000],
            [6000, 0]
          ],
          [
            [-2000, 4000],
            [0, 6000]
          ]
        ],
        tins_points: [[[0, 1, 2]]],
        vertices_points: [],
        vertices_params: [[], []],
        centroid_point: [
          [0, 0],
          [0, 0]
        ],
        edges: [],
        edgeNodes: [],
        weight_buffer: {},
        wh: [512, 512],
        yaxisMode: "invert",
        vertexMode: "plain",
        strictMode: "strict",
        strict_status: "strict_error"
      }
    };
    const map = await createMap("default-zoom-fold", {
      ...folded,
      viewpointMode: "grid"
    });
    const center = [map.width / 2, map.height / 2];
    expect(() =>
      map.mapTransform.probeViewpointCoefficients(
        0,
        [center[0], center[1]],
        150
      )
    ).toThrow();
    expect(Number.isFinite(map.mercZoom)).toBe(true);
  });
});
