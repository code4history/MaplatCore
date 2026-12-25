// 文字のレイヤー（機能 text-layer）の OpenLayers の見た目: 層の名前・描く順・Style。
//
// 見た目の値は契約の定数 TEXT_LAYER_STYLE（src/element_contract.ts）から作る。実装が Pro と同じ見た目に揃える
// ための表なので、値をこのファイルに書き写さない。
// map_ex.ts（層を作る）と text_layer.ts（地物を組む）の両方が読むので、map_ex ↔ outside_pois の循環に入らない
// よう、このファイルは OpenLayers の Style と契約だけに依る。
import type { FeatureLike } from "ol/Feature";
import { Circle as CircleStyle, Fill, Stroke, Style, Text } from "ol/style";
import { TEXT_LAYER_STYLE, textLayerFont, type NormalizedTextLayer } from "./element_contract";

/** 文字の層の名前（MaplatMap の層の並びで feature と gps の間）。 */
export const TEXT_LAYER_NAME = "text";

/** 当たり判定の layerFilter: 文字の層を入れない（POI の当たり判定・カーソルが文字の層を見ないため）。 */
export const notTextLayer = (layer: { get(key: string): unknown }): boolean => layer.get("name") !== TEXT_LAYER_NAME;

/** 当たり判定の layerFilter: 文字の層だけを見る（クリック・カーソルの文字の当たり）。 */
export const onlyTextLayer = (layer: { get(key: string): unknown }): boolean => layer.get("name") === TEXT_LAYER_NAME;

/** 文字の地物が持つ値のキー。 */
export const TEXT_KEY = {
  /** 描く文字 */
  text: "t",
  /** 描く順（小さいほうが先＝間引きで勝つ） */
  order: "o",
  /** TextStyleEntry（レイヤーごとの Style） */
  entry: "s",
  /** 文字のレイヤーの id（clickText の材料） */
  layer: "l",
  /** 文字の id */
  id: "i",
  /** 押せるか */
  clickable: "c"
} as const;

/** レイヤー 1 つ分の Style。同じレイヤーの文字は 1 つの Style を使い回し、描く直前に text だけ差し替える。 */
export interface TextStyleEntry {
  style: Style;
  text: Text;
}

/** "#rgb"・"#rrggbb" のあとに不透明度を付けた rgba() の文字列（下地の色）。 */
function rgbaOf(hex: string, opacity: number): string {
  const body = hex.replace("#", "");
  const full = body.length === 3 ? body.replace(/./g, c => c + c) : body;
  const n = parseInt(full, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${opacity})`;
}

/** 文字のレイヤーの色・大きさ・言語から Style を作る。 */
export function createTextStyleEntry(layer: Pick<NormalizedTextLayer, "color" | "size" | "lang">): TextStyleEntry {
  const S = TEXT_LAYER_STYLE;
  const text = new Text({
    font: textLayerFont(layer.size, layer.lang),
    fill: new Fill({ color: layer.color }),
    stroke: new Stroke({ color: S.strokeColor, width: S.strokeWidth, lineJoin: S.strokeLineJoin }),
    backgroundFill: new Fill({ color: rgbaOf(S.plateColor, S.plateOpacity) }),
    // [上, 右, 下, 左]
    padding: [S.paddingY, S.paddingX, S.paddingY, S.paddingX],
    textAlign: S.textAlign,
    textBaseline: "bottom",
    // 下地の下端が、地点の anchorGap 上に来る。OpenLayers は文字の画像（縁の太さの分を縁に足した箱）の下端から
    // 縁の太さだけ上を錨にして、その画像に下の余白を足したものを下地に描く。∴ 下端は地点の
    // 「縁の太さ ＋ offsetY ＋ 下の余白」上（実測: offsetY を -(anchorGap + paddingY) にすると 6.5px 上になった）
    offsetY: -(S.anchorGap + S.paddingY + S.strokeWidth)
  });
  const dot = new CircleStyle({
    radius: S.dotRadius,
    fill: new Fill({ color: layer.color }),
    stroke: new Stroke({ color: S.dotStrokeColor, width: S.dotStrokeWidth }),
    // 地点のすぐ上（OpenLayers の displacement は +y が上）
    displacement: [0, S.dotCenterOffset]
  });
  return { style: new Style({ text, image: dot }), text };
}

/** 文字の層の style 関数。描く直前に、その文字の text を差し替えた Style を返す。 */
export function textFeatureStyle(feature: FeatureLike): Style | undefined {
  const entry = feature.get(TEXT_KEY.entry) as TextStyleEntry | undefined;
  if (!entry) return undefined;
  entry.text.setText(feature.get(TEXT_KEY.text) as string);
  return entry.style;
}

/** 文字の層の描く順。先に並んだもの（order が小さいもの）が、重なったとき間引かれずに残る。 */
export function textRenderOrder(a: FeatureLike, b: FeatureLike): number {
  return (a.get(TEXT_KEY.order) as number) - (b.get(TEXT_KEY.order) as number);
}
