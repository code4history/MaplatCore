// @maplat/core/common: 層 A（<maplat-app>）・層 B（<maplat-ui>）の実装が共通に使う部分。
//
//   import { sanitizeHtml, MAPLAT_APP_EVENTS, MaplatAppElementBase } from "@maplat/core/common";
//   import type { MaplatAppElement, Viewpoint } from "@maplat/core/common";
//
// **地図も描画も持たない**（依存は DOM と DOMPurify だけ）。この入口からたどれる import の連鎖に
// OpenLayers・Weiwudi・@maplat/transform・turf を入れない（spec/common-entry.spec.ts がソースの
// import を、scripts/verify-common-bundle.mjs がビルド後の dist/maplat_core_common.js を確かめる）。
// 副作用も持たない（要素を登録しない）。要素の登録は "@maplat/core/element" 等の入口が行う。
//
// 公開 API は docs/api/maplat-core.md を参照。

// ---- 補助関数 ----
// @maplat/core からも従来どおり import できるもの: sanitizeHtml・escapeAttr・toPlainText・buildSlideAttrs・createElement・assets
export { sanitizeHtml, escapeAttr, toPlainText, buildSlideAttrs } from "./sanitize";
export { createElement } from "./functions";
export { assets } from "./assets";
// common だけが export するもの（@maplat/core の入口には無い）: normalizeArg・META_KEYS・META_KEYS_OPTION・sanitizeIiifHtml
export { normalizeArg } from "./functions";
export { META_KEYS, META_KEYS_OPTION } from "./meta_keys";
export { sanitizeIiifHtml } from "./sanitize";

// アプリの「この地図について」（設定の about）。@maplat/core/about と同じ物
export {
  ABOUT_BODY_MAX, ABOUT_LINKS_MAX, mapAboutImages, parseAboutBody, renderAboutHtml, resolveAbout, safeAboutImage, safeAboutLink
} from "./about";
export type {
  AboutBlock, AboutInline, AboutLocalized, MaplatAbout, RenderAboutOptions, ResolveAboutOptions, ResolvedAbout
} from "./about";

// IIIF の画像の配信と書誌（地図の実装に依らない部分）
export {
  IIIF_TILE_SIZE, IiifDeliveryError, parseIiifImageInfo, checkIiifDelivery, iiifMinZoom, iiifTileUrl,
  resolveIiifDelivery, prepareIiifDelivery, wantsIiifDelivery, isIiifDelivery
} from "./iiif/image";
export type { IiifDeliveryReason, IiifDeliveryCheck, IiifImageService, ResolvedIiifDelivery } from "./iiif/image";
export { IIIF_METADATA_DISPLAY_DEFAULT, normalizeIiifSection, normalizeIiifMetadataDisplay, mapMetaIiif } from "./iiif/section";

// ---- 層 A・層 B の名前の表と型 ----
export {
  MAPLAT_APP_TAG,
  MAPLAT_UI_TAG,
  MAPLAT_APP_EVENTS,
  ELEMENT_OWN_EVENTS,
  LAYER_A_PRO_EVENTS,
  LAYER_A_FEATURE_EVENTS,
  LIFECYCLE_PHASES,
  MAPLAT_APP_METHODS,
  ELEMENT_OWN_METHODS,
  LAYER_A_PRO_METHODS,
  LAYER_A_FEATURE_METHODS,
  LAYER_A_STATE_PROPERTIES,
  LAYER_A_FEATURES,
  LAYER_A_FEATURE_NAMES,
  featuresOf,
  ELEMENT_ATTRIBUTES,
  ELEMENT_PROPERTIES,
  LAYER_A_PRO_ATTRIBUTES,
  LAYER_A_PRO_PROPERTIES,
  ELEMENT_STARTUP_KEYS,
  APP_OPTION_ALIASES,
  propToAttributeName,
  attributeToPropName,
  parseAttributeValue,
  formatAttributeValue,
  unsupportedKeyMessage,
  MAPLAT_UI_ATTRIBUTES,
  MAPLAT_UI_EVENTS,
  MAPLAT_UI_METHODS,
  isLngLat,
  isViewpoint,
  isMapMeta,
  isIiifMetadataEntry,
  isMapListItem,
  isMaplatPoi,
  isPoiLayer,
  isSourceLoadedDetail,
  isLifecycleDetail,
  TEXT_LAYER_ID_PATTERN,
  TEXT_LAYER_LIMITS,
  TEXT_LAYER_DEFAULTS,
  TEXT_LAYER_STYLE,
  TEXT_LAYER_ZOOM_EPSILON,
  TEXT_LAYER_FONT_STACKS,
  textLayerZoomInRange,
  normalizeTextLayerLang,
  textLayerFontStack,
  textLayerFont,
  isTextLayerId,
  normalizeTextLayerSpec,
  parseHiddenTextLayers,
  readHiddenTextLayers,
  formatHiddenTextLayers,
  isTextClickDetail
} from "./element_contract";
// 文字のレイヤーの登録簿。層 A を実装する側（Core・模擬・有償版）が、正規化・上限・隠した状態の決まりを
// 1 つの部品で守るためのもの（MaplatAppElementBase と同じ扱い。利用者向けの API ではない）。
// 依存は element_contract だけ（描画の部品を引き込まない）
export { TextLayerRegistry } from "./text_layer_registry";
export type { TextLayerChange, TextLayerRegistryOptions } from "./text_layer_registry";
// アニメーションする POI のピン（機能 icon-animation）の、動きの取り決めと、動かしてよいかを決める時計。
// 時計は止める条件を 1 か所に置くためのもの（Core も有償版も同じものを使う）。依存は element_contract だけ
export {
  ICON_ANIMATION,
  isIconAnimationValue,
  normalizeIconAnimation,
  resolveIconAnimation,
  iconAnimationStep,
  iconAnimationPose,
  iconSpriteFits,
  iconSpriteRect
} from "./element_contract";
export type {
  IconAnimationType,
  IconAnimationSpec,
  IconSpriteSpec,
  NormalizedIconAnimation,
  IconAnimationValue,
  IconAnimationPose
} from "./element_contract";
export { IconAnimationClock, prefersReducedMotion } from "./icon_animation_clock";
export type { IconAnimationClockOptions } from "./icon_animation_clock";
export type {
  MaplatAppEventName,
  ElementOwnEventName,
  MaplatAppMethodName,
  ElementOwnMethodName,
  LifecyclePhaseId,
  LayerAImplementationName,
  AttrKind,
  AttrDef,
  PropDef,
  LngLat,
  Localized,
  Viewpoint,
  MapMeta,
  MapMetaIiif,
  MapListItem,
  RestorePosition,
  Restore,
  AppState,
  EnvelopeStroke,
  EnvelopeSpec,
  LifecycleDetail,
  LifecycleErrorDetail,
  SourceLoadedItem,
  TileCacheStats,
  TileCacheProgressType,
  TileCacheProgress,
  MaplatPoi,
  MaplatPoiMedia,
  PoiLayer,
  GpsResultDetail,
  GpsErrorDetail,
  MaplatAppEventDetailMap,
  MaplatAppEvent,
  DisplayMode,
  MaplatAppElementSettings,
  MaplatAppElementState,
  MaplatAppDelegatedMethods,
  MaplatAppOwnMethods,
  MaplatAppProMethods,
  MaplatAppAttributionExtrasMethods,
  MaplatAppTextLayerMethods,
  TextLayerItem,
  TextLayerSpec,
  TextLayerInfo,
  TextClickDetail,
  NormalizedTextItem,
  NormalizedTextLayer,
  TextLayerNormalizeReport,
  HiddenTextLayersParsed,
  LayerAFeatureMethodName,
  MaplatAppElement,
  MaplatUiElement,
  PluginKind,
  PluginSlotName,
  PluginCommandPlace,
  PluginCommand,
  EditorActionDeclaration,
  EditorSourceDeclaration,
  EditorContributions,
  EditorPanelDeclaration,
  EditorPanelContributions,
  PluginManifest,
  CorePluginContext,
  UiPluginContext,
  PluginContext,
  MaplatPluginElement
} from "./element_contract";

// ---- 要素の殻（実装に依らない基底クラス）----
export { MaplatAppElementBase, defineMaplatAppElementOnce, injectMaplatAppStyle } from "./element_base";
export type {
  LayerAImplementation,
  ElementStartupConfig,
  RuntimeValueResolver,
  MaplatAppElementProSettings
} from "./element_base";
