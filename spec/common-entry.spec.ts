// @maplat/core/common・@maplat/core/conformance の入口の機械検査。
//   1. 入口からたどれる import の連鎖（src の相対 import を再帰でたどる）に、OpenLayers・Weiwudi・
//      @maplat/transform・turf を入れない。外部のパッケージは DOMPurify だけ
//   2. 公開物の一覧（common の export）と、@maplat/core からの従来の export が壊れていないこと
//   3. package.json の exports・sideEffects
// ビルド後の dist/maplat_core_common.js の検査は scripts/verify-common-bundle.mjs（build で走る）。
import { describe, it, expect, expectTypeOf } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";
import * as common from "../src/common";
import type {
  CorePluginContext,
  EditorActionDeclaration,
  EditorContributions,
  EditorPanelContributions,
  EditorPanelDeclaration,
  EditorSourceDeclaration,
  Localized,
  MaplatPluginElement,
  MaplatUiElement,
  MaplatAppElement as MaplatAppElementContract,
  MaplatAppAttributionExtrasMethods,
  LayerAFeatureMethodName,
  PluginCommand,
  PluginCommandPlace,
  PluginContext,
  PluginKind,
  PluginManifest,
  PluginSlotName,
  UiPluginContext
} from "../src/common";
import * as core from "../src/index";
import * as conformance from "../src/conformance";
import { FORBIDDEN, ROOT, walk } from "./entry-imports";

describe("@maplat/core/common の入口が OpenLayers 等を引き込まない", () => {
  for (const entry of ["src/common.ts", "src/conformance/index.ts"]) {
    it(`${entry} からたどれる import に ol・weiwudi・@maplat/transform・turf が無い`, () => {
      const { files, external } = walk(entry);
      const bad = [...external.keys()].filter(s => FORBIDDEN.test(s));
      expect(bad, `forbidden imports: ${bad.map(b => `${b} ← ${[...external.get(b)!]}`).join(", ")}`).toEqual([]);
      // 外部のパッケージは DOMPurify だけ（DOM だけに依る）
      expect([...external.keys()].filter(s => s !== "dompurify")).toEqual([]);
      // 地図の実装のファイルを含まない
      for (const f of files) {
        expect(f).not.toMatch(/^src\/((index|element|map_ex|source_ex|view_ex)\.ts$|source\/)/);
      }
    });
  }

  it("common がたどるファイルの一覧（意図しない連鎖の増加に気づくため）", () => {
    expect(walk("src/common.ts").files).toEqual([
      "parts/bluedot.png",
      "parts/bluedot_small.png",
      "parts/bluedot_transparent.png",
      "parts/defaultpin.png",
      "parts/defaultpin_selected.png",
      "parts/gsi.jpg",
      "parts/gsi_ortho.jpg",
      "parts/osm.jpg",
      "parts/redcircle.png",
      "src/about.ts",
      "src/assets.ts",
      "src/common.ts",
      "src/element_base.ts",
      "src/element_contract.ts",
      "src/functions.ts",
      "src/icon_animation_clock.ts",
      "src/iiif/image.ts",
      "src/iiif/manifest.ts",
      "src/iiif/section.ts",
      "src/meta_keys.ts",
      "src/sanitize-allowlist.json",
      "src/sanitize.ts",
      "src/text_layer_registry.ts"
    ]);
  });
});

describe("@maplat/core/common の公開物", () => {
  it("プラグイン宣言型を公開し、Editor の宣言だけを持つ manifest と entitlement つきの manifest を受け付ける", () => {
    const editorActionsManifest: PluginManifest = {
      manifestVersion: 1,
      id: "@example/editor-archive",
      version: "1.0.0",
      name: { en: "External archive", ja: "外部アーカイブ" },
      kind: "editor",
      license: "MIT",
      requires: { host: { "maplat-editor": ">=1.4" } },
      contributes: {
        editor: {
          actions: [
            {
              id: "move",
              title: { en: "Move to archive", ja: "アーカイブへ移す" },
              places: ["mapEdit.header", "assetList.row"],
              confirm: {
                message: {
                  en: "Move the image to the archive? This cannot be undone.",
                  ja: "画像をアーカイブへ移しますか。元に戻せません。"
                },
                destructive: true
              }
            }
          ],
          sources: [
            { id: "map-image", title: { en: "Archive", ja: "アーカイブ" }, place: "mapImage" },
            { id: "asset", title: { en: "Archive", ja: "アーカイブ" }, place: "asset" },
            { id: "iiif", title: { en: "Archive", ja: "アーカイブ" }, place: "iiifImport" }
          ]
        }
      }
    };
    const entitledManifest: PluginManifest = {
      manifestVersion: 1,
      id: "@example/export-check",
      version: "1.0.0",
      name: { en: "Export check", ja: "書き出し前の確かめ" },
      kind: "editor",
      license: "LicenseRef-Example-Internal",
      requires: { host: { "maplat-editor": ">=1.4" } },
      contributes: { editor: { exportHooks: { targets: ["map", "app"] } } },
      entitlement: { productId: "example-editor-host", requiredEntitlement: "export-check" }
    };
    const uiPluginManifest: PluginManifest = {
      manifestVersion: 1,
      id: "@example/ui-panel",
      version: "1.0.0",
      name: { en: "Sample panel", ja: "サンプルパネル" },
      kind: "ui",
      license: "MIT",
      entry: "./dist/plugin.js",
      requires: { host: { "@maplat/core": ">=1.3.0" }, supports: ["envelopes"] },
      permissions: ["network"],
      contributes: {
        element: "example-panel-plugin",
        slots: ["panel", "overlay"],
        commands: [
          {
            id: "toggle-panel",
            title: { en: "Toggle panel", ja: "パネル切替" },
            icon: "panel",
            places: ["menu", "toolbar"],
            action: "panel",
            toggle: true
          }
        ],
        iconSets: [
          {
            setId: "example-icons",
            title: { en: "Example icons", ja: "サンプルアイコン" },
            icons: [
              { id: "pin", ext: "svg" },
              { id: "marker", ext: "png" }
            ]
          }
        ]
      },
      integrity: { entry: "sha256-example", files: { "dist/plugin.js": "sha256-example" } },
      customFutureField: { preserved: true }
    };
    expect(editorActionsManifest.id).toBe("@example/editor-archive");
    expect(entitledManifest.entitlement?.requiredEntitlement).toBe("export-check");
    expect(uiPluginManifest.customFutureField).toEqual({ preserved: true });

    expectTypeOf<PluginManifest["manifestVersion"]>().toEqualTypeOf<1>();
    expectTypeOf<PluginKind>().toEqualTypeOf<"core" | "ui" | "editor">();
    expectTypeOf<PluginSlotName>().toEqualTypeOf<"panel" | "overlay">();
    expectTypeOf<PluginCommandPlace>().toEqualTypeOf<"menu" | "toolbar">();
    expectTypeOf<PluginCommand["action"]>().toEqualTypeOf<"panel" | "call">();
    expectTypeOf<PluginContext>().toEqualTypeOf<UiPluginContext>();
    // 帰属表記を足す口は専用の interface（全実装が持つ MaplatAppElement には入れない）
    expectTypeOf<MaplatAppAttributionExtrasMethods["setExtraAttributions"]>().toEqualTypeOf<
      (owner: string, attributions: readonly string[]) => void
    >();
    expectTypeOf<MaplatAppElementContract>().not.toHaveProperty("setExtraAttributions");
    expectTypeOf<LayerAFeatureMethodName>().toEqualTypeOf<
      | "setDisplayMode"
      | "getDisplayMode"
      | "setExtraAttributions"
      | "setTextLayer"
      | "removeTextLayer"
      | "showTextLayer"
      | "hideTextLayer"
      | "listTextLayers"
    >();
    expectTypeOf<MaplatUiElement["enableSearch"]>().toEqualTypeOf<boolean | undefined>();
    expectTypeOf<CorePluginContext["manifest"]>().toEqualTypeOf<PluginManifest>();
    expectTypeOf<UiPluginContext["i18n"]>().toEqualTypeOf<Pick<MaplatUiElement, "t" | "translateText" | "currentLang">>();
    expectTypeOf<MaplatPluginElement["activate"]>().toEqualTypeOf<
      ((context: CorePluginContext | UiPluginContext) => void | Promise<void>) | undefined
    >();

    // 型の厳しさを負例で固定する
    const invalidVersion: PluginManifest = {
      ...editorActionsManifest,
      // @ts-expect-error manifestVersion は 1 のみ
      manifestVersion: 2
    };
    const invalidKind: PluginManifest = {
      ...editorActionsManifest,
      // @ts-expect-error kind は "core" | "ui" | "editor" のみ
      kind: "viewer"
    };
    const invalidIconExt: NonNullable<NonNullable<PluginManifest["contributes"]>["iconSets"]>[number] = {
      setId: "bad",
      // @ts-expect-error icon ext は "png" | "svg" のみ
      icons: [{ id: "a", ext: "jpg" }]
    };
    void [invalidVersion, invalidKind, invalidIconExt];
  });

  it("Editor の宣言型が指定の形と制約を持つ", () => {
    const action: EditorActionDeclaration = {
      id: "export",
      title: { en: "Export", ja: "書き出し" },
      places: ["mapEdit.header", "custom.future.place"],
      requireClean: false,
      confirm: { message: { en: "Continue?", ja: "続けますか？" } },
      refreshAfter: "none"
    };
    const source: EditorSourceDeclaration = {
      id: "map-image",
      title: "Map image",
      place: "mapImage"
    };
    const contributions: EditorContributions = {
      actions: [action],
      sources: [source],
      exportHooks: { targets: ["map", "app"] },
      storage: { reserved: true },
      panels: ["reserved"]
    };
    expect(contributions.actions).toHaveLength(1);

    expectTypeOf<EditorActionDeclaration["places"]>().toEqualTypeOf<string[]>();
    expectTypeOf<EditorActionDeclaration["refreshAfter"]>().toEqualTypeOf<"none" | undefined>();
    expectTypeOf<EditorSourceDeclaration["place"]>().toEqualTypeOf<string>();
    expectTypeOf<NonNullable<EditorContributions["exportHooks"]>["targets"]>().toEqualTypeOf<Array<"map" | "app">>();
    expectTypeOf<EditorContributions["storage"]>().toEqualTypeOf<unknown>();
    expectTypeOf<EditorContributions["panels"]>().toEqualTypeOf<unknown>();

    const invalidAction: EditorActionDeclaration = {
      ...action,
      // @ts-expect-error refreshAfter に明示できるのは "none" のみ
      refreshAfter: "all"
    };
    const invalidTargets: NonNullable<EditorContributions["exportHooks"]> = {
      // @ts-expect-error exportHooks.targets は "map" | "app" のみ
      targets: ["invalid"]
    };
    void [invalidAction, invalidTargets];

    // 旧入力が型検査を通ること（panels は unknown のまま、panelVersion は数値）
    const legacy: EditorContributions = {
      actions: [action],
      panelVersion: 2,
      panels: ["reserved"]
    };
    expect(legacy.panels).toEqual(["reserved"]);
  });

  it("Editor のパネル宣言型（検証後の形）が指定の形と制約を持つ", () => {
    const panel: EditorPanelDeclaration = {
      id: "guide",
      title: { en: "Point guide", ja: "対応点ガイド" },
      place: "mapEdit.header",
      element: "sample-point-guide",
      context: "point-count"
    };
    const panelNoContext: EditorPanelDeclaration = {
      id: "notes",
      title: "Notes",
      place: "custom.future.place",
      element: "sample-notes"
    };
    const contributions: EditorPanelContributions = {
      panelVersion: 1,
      panels: [panel, panelNoContext]
    };
    const withActions: EditorPanelContributions = {
      actions: [{ id: "export", title: "Export", places: ["mapEdit.header"] }],
      panelVersion: 1,
      panels: [panel]
    };
    expect(contributions.panels).toHaveLength(2);
    expect(withActions.actions).toHaveLength(1);

    expectTypeOf<EditorPanelContributions["panelVersion"]>().toEqualTypeOf<1>();
    expectTypeOf<EditorPanelContributions["panels"]>().toEqualTypeOf<
      [EditorPanelDeclaration, ...EditorPanelDeclaration[]]
    >();
    expectTypeOf<EditorPanelDeclaration["place"]>().toEqualTypeOf<string>();
    expectTypeOf<EditorPanelDeclaration["context"]>().toEqualTypeOf<"point-count" | "none" | undefined>();
    // 宣言の形の全体を固定する（必須の欄が省略可になる・欄が増える・減るのどれでも落ちる）
    expectTypeOf<EditorPanelDeclaration>().toEqualTypeOf<{
      id: string;
      title: Localized;
      place: string;
      element: string;
      context?: "none" | "point-count";
    }>();
    // 旧形に足したのは panelVersion だけ。panels は unknown のまま
    expectTypeOf<EditorContributions["panelVersion"]>().toEqualTypeOf<number | undefined>();
    expectTypeOf<keyof EditorPanelContributions>().toEqualTypeOf<keyof EditorContributions>();
    const asContributions: EditorContributions = contributions;
    expect(asContributions.panelVersion).toBe(1);
    // 検証していない旧形は、そのままでは検証後の形にならない（絞り込みが要る）
    // @ts-expect-error EditorContributions は EditorPanelContributions に代入できない
    const unnarrowed: EditorPanelContributions = asContributions;
    void unnarrowed;

    const invalidVersion: EditorPanelContributions = {
      // @ts-expect-error 検証後の形の panelVersion は 1 のみ
      panelVersion: 2,
      panels: [panel]
    };
    const invalidEmptyPanels: EditorPanelContributions = {
      panelVersion: 1,
      // @ts-expect-error 検証後の形の panels は空にしない（非空の配列）
      panels: []
    };
    const invalidContext: EditorPanelDeclaration = {
      ...panel,
      // @ts-expect-error context に明示できるのは "point-count" と "none" のみ
      context: "coordinates"
    };
    const invalidPlace: EditorPanelDeclaration = {
      ...panel,
      // @ts-expect-error place は文字列
      place: 5
    };
    const invalidElement: EditorPanelDeclaration = {
      ...panel,
      // @ts-expect-error element は文字列
      element: 5
    };
    // @ts-expect-error 検証後の形の panelVersion は省けない
    const missingVersion: EditorPanelContributions = { panels: [panel] };
    // @ts-expect-error 宣言の id は省けない
    const missingId: EditorPanelDeclaration = { title: "Guide", place: "mapEdit.header", element: "sample-guide" };
    // @ts-expect-error 宣言の title は省けない
    const missingTitle: EditorPanelDeclaration = { id: "guide", place: "mapEdit.header", element: "sample-guide" };
    // @ts-expect-error 宣言の place は省けない
    const missingPlace: EditorPanelDeclaration = { id: "guide", title: "Guide", element: "sample-guide" };
    // @ts-expect-error 宣言の element は省けない
    const missingElement: EditorPanelDeclaration = { id: "guide", title: "Guide", place: "mapEdit.header" };
    const withUrl: EditorPanelDeclaration = {
      ...panel,
      // @ts-expect-error 宣言は本文の URL を持たない
      url: "https://example.invalid/panel.html"
    };
    void [invalidVersion, invalidEmptyPanels, invalidContext, invalidPlace, invalidElement];
    void [missingVersion, missingId, missingTitle, missingPlace, missingElement, withUrl];
  });

  it("IIIF の画像と書誌の関数を公開する", () => {
    for (const name of [
      "IiifDeliveryError", "parseIiifImageInfo", "checkIiifDelivery", "iiifMinZoom", "iiifTileUrl",
      "resolveIiifDelivery", "prepareIiifDelivery", "wantsIiifDelivery", "isIiifDelivery",
      "normalizeIiifSection", "normalizeIiifMetadataDisplay", "mapMetaIiif"
    ]) expect(typeof (common as any)[name], name).toBe("function");
    expect((common as any).IIIF_TILE_SIZE).toBe(256);
    expect((common as any).IIIF_METADATA_DISPLAY_DEFAULT).toBe("hidden");
    expect((common as any).mapMetaIiif({ manifest: "https://example.org/m" }, "all")).toEqual({ display: "all", manifest: "https://example.org/m" });
    expect((common as any).mapMetaIiif(undefined, "all")).toBeUndefined();
    expect((common as any).mapMetaIiif({}, "ALL")).toEqual({ display: "hidden" });
  });

  it("従来の IIIF のソースの入口からも同じ名前を読める", async () => {
    expectTypeOf<common.IiifDeliveryReason>().toEqualTypeOf<import("../src/iiif/delivery").IiifDeliveryReason>();
    expectTypeOf<common.IiifDeliveryCheck>().toEqualTypeOf<ReturnType<typeof common.checkIiifDelivery>>();
    expectTypeOf<common.ResolvedIiifDelivery>().toEqualTypeOf<Awaited<ReturnType<typeof common.resolveIiifDelivery>>>();
    expectTypeOf<common.IiifImageService>().toEqualTypeOf<common.ResolvedIiifDelivery["service"]>();
    const delivery = await import("../src/iiif/delivery");
    const manifest = await import("../src/iiif/manifest");
    expect(delivery.checkIiifDelivery).toBe((common as any).checkIiifDelivery);
    expect(manifest.IIIF_METADATA_DISPLAY_DEFAULT).toBe((common as any).IIIF_METADATA_DISPLAY_DEFAULT);
    for (const name of ["listIiifCanvases", "proposeIiifBindings"])
      expect(typeof (manifest as any)[name]).toBe("function");
  });

  it("補助関数", () => {
    for (const name of ["sanitizeHtml", "escapeAttr", "toPlainText", "buildSlideAttrs", "createElement", "normalizeArg"]) {
      expect(typeof (common as any)[name], name).toBe("function");
    }
    expect(Object.keys(common.assets).sort()).toEqual(
      ["bluedot", "bluedot_small", "bluedot_transparent", "defaultpin", "defaultpin_selected", "gsi", "gsi_ortho", "osm", "redcircle"]
    );
  });

  it("sanitizeIiifHtml は sanitize.ts と同じ関数で、IIIF の許可表で無害化する", async () => {
    const commonEntry = await import("../src/common");
    const sanitize = await import("../src/sanitize");
    expect(typeof (commonEntry as any).sanitizeIiifHtml).toBe("function");
    expect((commonEntry as any).sanitizeIiifHtml).toBe(sanitize.sanitizeIiifHtml);
    const clean = (commonEntry as any).sanitizeIiifHtml(
      '<img src=x onerror=1><a href="https://example.org/">x</a>'
    );
    expect(clean).not.toContain("<img");
    expect(clean).not.toContain("onerror");
    expect(clean).toContain('target="_blank"');
    expect(clean).toContain('href="https://example.org/"');
  });

  it("名前の表・機能表・型ガード・基底クラス", () => {
    expect(common.MAPLAT_APP_TAG).toBe("maplat-app");
    expect(common.MAPLAT_APP_EVENTS.length).toBe(24);
    expect(common.MAPLAT_APP_METHODS.length).toBe(46);
    expect(common.featuresOf("core")).toEqual({
      "display-mode": false,
      "display-mode:map-warp": false,
      "tile-cache": true,
      mapbox: true,
      "pointer-move": true,
      envelopes: true,
      "attribution-extras": true,
      "text-layer": true,
      "icon-animation": true
    });
    expect(common.featuresOf("core-pro")["attribution-extras"]).toBe(true);
    expect(common.featuresOf("core-pro")["text-layer"]).toBe(true);
    expect(common.featuresOf("core-pro")["icon-animation"]).toBe(true);
    expect(common.LAYER_A_FEATURE_METHODS.map(d => d.method)).toEqual([
      "setDisplayMode",
      "getDisplayMode",
      "setExtraAttributions",
      "setTextLayer",
      "removeTextLayer",
      "showTextLayer",
      "hideTextLayer",
      "listTextLayers"
    ]);
    expect(common.LAYER_A_PRO_METHODS.map(d => d.method)).toEqual(["setDisplayMode", "getDisplayMode"]);
    expect(common.MAPLAT_UI_ATTRIBUTES.find(d => d.attr === "enable-search")).toEqual({
      attr: "enable-search",
      prop: "enableSearch",
      kind: "boolean"
    });
    expect(common.LAYER_A_PRO_ATTRIBUTES.map(d => d.attr)).toEqual(["display-mode"]);
    expect(typeof common.MaplatAppElementBase).toBe("function");
    expect(typeof common.defineMaplatAppElementOnce).toBe("function");
    expect(common.propToAttributeName("tapUiVanish")).toBe("tap-ui-vanish");
    expect(common.propToAttributeName("homeMarginPixels")).toBe("home-margin-pixels");
    expect(common.attributeToPropName("selected-icon")).toBe("selectedIcon");
    // 属性の表は名前の機械的な変換に従う
    for (const def of [...common.ELEMENT_ATTRIBUTES, ...common.LAYER_A_PRO_ATTRIBUTES, ...common.MAPLAT_UI_ATTRIBUTES]) {
      expect(common.propToAttributeName(def.prop), def.prop).toBe(def.attr);
    }
  });

  it("@maplat/core からの従来の export は同じものを指す（壊していない）", () => {
    expect(core.sanitizeHtml).toBe(common.sanitizeHtml);
    expect(core.escapeAttr).toBe(common.escapeAttr);
    expect(core.toPlainText).toBe(common.toPlainText);
    expect(core.buildSlideAttrs).toBe(common.buildSlideAttrs);
    expect(core.createElement).toBe(common.createElement);
    expect(core.assets).toBe(common.assets);
    expect(typeof core.MaplatApp).toBe("function");
  });

  it("META_KEYS は従来の import 元（source/mixin）からも同じものが読める", async () => {
    const mixin = await import("../src/source/mixin");
    expect(mixin.META_KEYS).toBe(common.META_KEYS);
    expect(mixin.META_KEYS_OPTION).toBe(common.META_KEYS_OPTION);
  });

  it("@maplat/core/conformance の公開物", () => {
    for (const name of [
      "createLayerAConformanceCases",
      "runLayerAConformance",
      "runLayerAConformanceInPage",
      "defineMockMaplatApp",
      "createMockMaplatAppClass",
      "getMockLayerAController"
    ]) {
      expect(typeof (conformance as any)[name], name).toBe("function");
    }
  });
});

describe("package.json の exports・sideEffects", () => {
  const pkg = JSON.parse(readFileSync(resolve(ROOT, "package.json"), "utf-8"));
  it("subpath export に ./common・./conformance がある（既存の . と ./element はそのまま）", () => {
    expect(pkg.exports["."]).toEqual({ types: "./dist/index.d.ts", import: "./dist/maplat_core.js" });
    expect(pkg.exports["./element"]).toEqual({ types: "./dist/element.d.ts", import: "./dist/maplat_core_element.js" });
    expect(pkg.exports["./common"]).toEqual({ types: "./dist/common.d.ts", import: "./dist/maplat_core_common.js" });
    expect(pkg.exports["./conformance"]).toEqual({
      types: "./dist/conformance/index.d.ts",
      import: "./dist/maplat_core_conformance.js"
    });
  });

  it("sideEffects は副作用のある入口（グローバルへの代入・要素の登録）と CSS だけ", () => {
    expect(pkg.sideEffects).toEqual([
      "./dist/maplat_core.js",
      "./dist/maplat_core.umd.js",
      "./dist/maplat_core_element.js",
      "./src/index.ts",
      "./src/element.ts",
      "./src/view_ex.ts", // ol/View の prototype を拡張する副作用だけのモジュール（消えると getDecimalZoom が無くなる）
      "*.css"
    ]);
    expect(pkg.sideEffects.some((p: string) => p.includes("common") || p.includes("conformance"))).toBe(false);
  });
});
