// エディタのパネル宣言について、共通の登録試験の入力表を、実際の入力（manifest の contributes.editor の値）で持つ。
// 入力の名前と値は、ホストの登録試験と同じものにそろえる（同じ入力を両方の側で使う）。
// この試験が確かめるのは外形と、型への代入可否だけである:
//   - 外形: contributes.editor が組（配列でも null でもないオブジェクト）であること。表の全行が通る。
//     ∴ 外形だけでは登録の可否は決まらない（同じ外形で、登録できる行と拒まれる行がある）
//   - 型: 入力を、検証後の型（EditorPanelContributions）・書き手の型（EditorContributions）・どちらでもない、
//     の 3 つに分ける。分け方は下の 3 つの関数の引数の型で `tsc --noEmit` が確かめ、同じ分け方を
//     型の形を写した述語でも確かめる（表の付け間違いを捕まえる）
//   - 値の中身（id の形・予約名・重複・場所の一覧・配信の台帳）を判定する実行時の検証器は、このパッケージに
//     作らない（ホストの側に 1 つ）。`register` の列は、ホストの検証器が同じ入力で返す結果の控えで、
//     この試験は値を判定しない
import { describe, it, expect } from "vitest";
import type {
  EditorActionDeclaration,
  EditorContributions,
  EditorPanelContributions,
  EditorPanelDeclaration,
  PluginManifest
} from "../src/common";

/** 型への代入可否。validated は検証後の型、legacy は書き手の型だけ、untyped はどちらにも代入できない */
type Fit = "validated" | "legacy" | "untyped";
/** パネルを読むホストが、同じ入力で返す登録の結果（控え）。 */
type Registration = "active" | "invalid-manifest" | "host-version";

interface ContractCase {
  /** 入力表の行（1〜9） */
  row: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
  name: string;
  fit: Fit;
  /** manifest の contributes.editor の値 */
  editor: unknown;
  /** ほかの宣言も entry も無い（パネルだけで宣言を成り立たせる入力） */
  alone: boolean;
  requiresHost?: Record<string, string>;
  register: Registration;
}

type CaseInput<E> = Omit<ContractCase, "fit" | "editor" | "alone"> & { editor: E; alone?: boolean };
const validated = (c: CaseInput<EditorPanelContributions>): ContractCase => ({
  alone: false,
  ...c,
  fit: "validated"
});
const legacy = (c: CaseInput<EditorContributions>): ContractCase => ({ alone: false, ...c, fit: "legacy" });
const untyped = (c: CaseInput<unknown>): ContractCase => ({ alone: false, ...c, fit: "untyped" });

const go: EditorActionDeclaration = { id: "go", title: "Go", places: ["mapEdit.header"] };
const guide: EditorPanelDeclaration = {
  id: "guide",
  title: { ja: "対応点ガイド", en: "Point guide" },
  place: "mapEdit.header",
  element: "sample-point-guide",
  context: "point-count"
};
const plain: EditorPanelDeclaration = {
  id: "guide",
  title: "Guide",
  place: "mapEdit.header",
  element: "sample-point-guide"
};
// 未知の欄を持つ宣言（型は通す。ホストは保持するだけで、URL・HTML・実装として使わない）
const withUnknownFields = {
  id: "guide",
  title: "Guide",
  place: "mapEdit.header",
  element: "sample-point-guide-6",
  url: "https://example.invalid/panel.html",
  html: "<b>not used</b>",
  impl: { run: true }
};

const CONTRACT_CASES: readonly ContractCase[] = [
  // 行 1: 通常の action / source に、印なしの予約値を併記
  legacy({
    row: 1,
    name: "actions-and-sources-with-unmarked-reserved-panels",
    editor: {
      actions: [go],
      sources: [{ id: "pick", title: "Pick", place: "asset" }],
      storage: { a: 1 },
      panels: [1, { any: true }]
    },
    register: "active"
  }),
  // 行 2: 印なしの予約値だけ、または空の組だけ
  legacy({
    row: 2,
    name: "unmarked-reserved-panels-only",
    editor: { panels: [plain] },
    alone: true,
    register: "invalid-manifest"
  }),
  legacy({ row: 2, name: "unmarked-empty-editor", editor: {}, alone: true, register: "invalid-manifest" }),
  legacy({
    row: 2,
    name: "unmarked-empty-panels-only",
    editor: { panels: [] },
    alone: true,
    register: "invalid-manifest"
  }),
  // 行 3: 印 1、有効なパネル単独（実装は空の組）
  validated({
    row: 3,
    name: "panel-alone",
    editor: { panelVersion: 1, panels: [guide] },
    alone: true,
    register: "active"
  }),
  validated({
    row: 3,
    name: "context-omitted",
    editor: { panelVersion: 1, panels: [{ ...plain, element: "sample-point-guide-3" }] },
    alone: true,
    register: "active"
  }),
  validated({
    row: 3,
    name: "context-none",
    editor: { panelVersion: 1, panels: [{ ...plain, element: "sample-point-guide-4", context: "none" }] },
    alone: true,
    register: "active"
  }),
  validated({
    row: 3,
    name: "panel-unknown-fields-are-kept",
    editor: { panelVersion: 1, panels: [withUnknownFields] },
    alone: true,
    register: "active"
  }),
  // 行 4: 印 1、有効なパネルを action と併記
  validated({
    row: 4,
    name: "panel-beside-action",
    editor: { panelVersion: 1, panels: [guide], actions: [go] },
    register: "active"
  }),
  validated({
    row: 4,
    name: "panel-id-same-as-action-id",
    editor: {
      panelVersion: 1,
      panels: [{ id: "go", title: "Panel go", place: "mapEdit.header", element: "sample-point-guide-5" }],
      actions: [{ ...go, title: "Action go" }]
    },
    register: "active"
  }),
  // 行 5: 未知の正整数版（欄だけ読まない。単独なら宣言が無いので拒み、併記なら action は残る）
  legacy({
    row: 5,
    name: "unknown-panel-version-alone",
    editor: { panelVersion: 2, panels: [plain] },
    alone: true,
    register: "invalid-manifest"
  }),
  legacy({
    row: 5,
    name: "unknown-panel-version-beside-action",
    editor: { panelVersion: 2, panels: [1, "junk"], actions: [go] },
    register: "active"
  }),
  // 行 6: 印が正整数以外、または印 1 で欠落・空配列・重複・不正な値（併記でも拒む）
  legacy({
    row: 6,
    name: "mark-zero-beside-action",
    editor: { panelVersion: 0, panels: [plain], actions: [go] },
    register: "invalid-manifest"
  }),
  legacy({
    row: 6,
    name: "mark-negative-beside-action",
    editor: { panelVersion: -1, panels: [plain], actions: [go] },
    register: "invalid-manifest"
  }),
  legacy({
    row: 6,
    name: "mark-fractional-beside-action",
    editor: { panelVersion: 1.5, panels: [plain], actions: [go] },
    register: "invalid-manifest"
  }),
  untyped({
    row: 6,
    name: "mark-string-beside-action",
    editor: { panelVersion: "1", panels: [plain], actions: [go] },
    register: "invalid-manifest"
  }),
  untyped({
    row: 6,
    name: "mark-boolean-beside-action",
    editor: { panelVersion: true, panels: [plain], actions: [go] },
    register: "invalid-manifest"
  }),
  untyped({
    row: 6,
    name: "mark-null-beside-action",
    editor: { panelVersion: null, panels: [plain], actions: [go] },
    register: "invalid-manifest"
  }),
  legacy({
    row: 6,
    name: "panels-missing-beside-action",
    editor: { panelVersion: 1, actions: [go] },
    register: "invalid-manifest"
  }),
  legacy({
    row: 6,
    name: "panels-empty-beside-action",
    editor: { panelVersion: 1, panels: [], actions: [go] },
    register: "invalid-manifest"
  }),
  legacy({
    row: 6,
    name: "panels-not-array-beside-action",
    editor: { panelVersion: 1, panels: { guide: 1 }, actions: [go] },
    register: "invalid-manifest"
  }),
  // 重複は型では見えない（検証後の型に代入できてしまう）。拒むのはホストの検証器
  validated({
    row: 6,
    name: "duplicate-panel-ids-beside-action",
    editor: {
      panelVersion: 1,
      panels: [plain, { ...plain, title: "Guide again", element: "sample-point-guide-2" }],
      actions: [go]
    },
    register: "invalid-manifest"
  }),
  legacy({
    row: 6,
    name: "panel-not-an-object-beside-action",
    editor: { panelVersion: 1, panels: ["guide"], actions: [go] },
    register: "invalid-manifest"
  }),
  legacy({
    row: 6,
    name: "panel-context-invalid-beside-action",
    editor: { panelVersion: 1, panels: [{ ...plain, context: "other" }], actions: [go] },
    register: "invalid-manifest"
  }),
  // 行 7: 印 1、未知の場所（有効な宣言として数える。出さないのはその項目だけ）
  validated({
    row: 7,
    name: "unknown-place-panel-alone",
    editor: { panelVersion: 1, panels: [{ ...plain, place: "mapEdit.footer" }] },
    alone: true,
    register: "active"
  }),
  // 行 8: 印 1、既知の場所（配信の台帳との照合はホストの側。登録としては有効）
  validated({
    row: 8,
    name: "known-place-panel-for-the-ledger",
    editor: { panelVersion: 1, panels: [{ ...plain, element: "other-point-guide", context: "point-count" }] },
    alone: true,
    register: "active"
  }),
  // 行 9: requires.host の範囲外
  validated({
    row: 9,
    name: "host-version-out-of-range",
    editor: { panelVersion: 1, panels: [plain] },
    alone: true,
    requiresHost: { "maplat-editor": ">=99" },
    register: "host-version"
  })
];

/** 外形: contributes.editor が組であること（JSON Schema が見るのと同じ範囲）。 */
const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

// 型の形を写した述語（試験の中だけで使う。値の中身は見ない）
const isLocalized = (v: unknown): boolean =>
  typeof v === "string" || (isRecord(v) && Object.values(v).every(x => typeof x === "string"));
const fitsPanelDeclaration = (v: unknown): boolean =>
  isRecord(v) &&
  typeof v.id === "string" &&
  isLocalized(v.title) &&
  typeof v.place === "string" &&
  typeof v.element === "string" &&
  (v.context === undefined || v.context === "none" || v.context === "point-count");
/** 書き手の型のうち、この表が動かす欄（panelVersion・panels）だけを見る。 */
const fitsAuthoringType = (v: unknown): boolean =>
  isRecord(v) && (v.panelVersion === undefined || typeof v.panelVersion === "number");
const fitsValidatedType = (v: unknown): boolean =>
  isRecord(v) &&
  v.panelVersion === 1 &&
  Array.isArray(v.panels) &&
  v.panels.length > 0 &&
  v.panels.every(fitsPanelDeclaration);

const manifestOf = (c: ContractCase): PluginManifest => ({
  manifestVersion: 1,
  id: `@example/${c.name}`,
  version: "1.0.0",
  name: c.name,
  kind: "editor",
  license: "MIT",
  ...(c.requiresHost ? { requires: { host: c.requiresHost } } : {}),
  // 入力表は型に合わない値も持つ（外形だけを通す入力）ので、ここでは型を外して載せる
  contributes: { editor: c.editor as EditorContributions }
});

describe("パネル宣言の入力表（外形と、型への代入可否）", () => {
  it("入力表が 9 行をすべて持ち、名前が重ならない", () => {
    expect([...new Set(CONTRACT_CASES.map(c => c.row))].sort()).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const names = CONTRACT_CASES.map(c => c.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it("外形は全行が通る（contributes.editor が組）", () => {
    for (const c of CONTRACT_CASES) {
      const manifest = manifestOf(c);
      expect(isRecord(manifest.contributes?.editor), c.name).toBe(true);
      // JSON として運べる値であること（関数・undefined の欄を持たない）
      expect(JSON.parse(JSON.stringify(manifest)), c.name).toEqual(manifest);
    }
    // 対照: 組でない値は外形で落ちる
    for (const notRecord of [null, [], "editor", 1, true]) {
      expect(isRecord(notRecord), JSON.stringify(notRecord)).toBe(false);
    }
  });

  it("外形だけでは登録の可否が決まらない（同じ外形に、通る行と拒まれる行がある）", () => {
    const outcomes = new Set(CONTRACT_CASES.map(c => c.register));
    expect([...outcomes].sort()).toEqual(["active", "host-version", "invalid-manifest"]);
  });

  it("型への代入可否の分け方が、型の形を写した述語と合う", () => {
    for (const c of CONTRACT_CASES) {
      const expected: Fit = fitsValidatedType(c.editor)
        ? "validated"
        : fitsAuthoringType(c.editor)
          ? "legacy"
          : "untyped";
      expect(c.fit, c.name).toBe(expected);
    }
    // 3 つの分け方がどれも表にある
    expect([...new Set(CONTRACT_CASES.map(c => c.fit))].sort()).toEqual(["legacy", "untyped", "validated"]);
  });

  it("検証後の型は登録の可否を決めない（型に合っても拒まれる入力・型に合わなくても残る入力がある）", () => {
    const of = (name: string) => CONTRACT_CASES.find(c => c.name === name)!;
    // 重複は型では見えない
    expect(of("duplicate-panel-ids-beside-action")).toMatchObject({ fit: "validated", register: "invalid-manifest" });
    // 未知の版は欄だけ読まないので、併記した action は残る
    expect(of("unknown-panel-version-beside-action")).toMatchObject({ fit: "legacy", register: "active" });
    // 検証後の型に合う入力は、単独（ほかの宣言なし）でも宣言として数える行を含む
    expect(CONTRACT_CASES.filter(c => c.alone && c.fit === "validated" && c.register === "active").length).toBeGreaterThan(0);
    // 検証後の型に合わない単独の入力は、登録できない
    for (const c of CONTRACT_CASES.filter(x => x.alone && x.fit !== "validated")) {
      expect(c.register, c.name).toBe("invalid-manifest");
    }
  });
});

describe("パネル宣言の型（入力表の負例を、その場の代入で固定する）", () => {
  it("印が 1 でない組は検証後の形にならない（旧形のまま読む）", () => {
    const unknownVersion: EditorContributions = {
      panelVersion: 2,
      panels: [guide]
    };
    const notOne: EditorPanelContributions = {
      // @ts-expect-error 検証後の形の panelVersion は 1 のみ
      panelVersion: 2,
      panels: [guide]
    };
    const zero: EditorPanelContributions = {
      // @ts-expect-error 検証後の形の panelVersion は 1 のみ
      panelVersion: 0,
      panels: [guide]
    };
    const notInteger: EditorPanelContributions = {
      // @ts-expect-error 検証後の形の panelVersion は 1 のみ
      panelVersion: 1.5,
      panels: [guide]
    };
    const stringMark: EditorContributions = {
      // @ts-expect-error panelVersion は数値
      panelVersion: "1",
      panels: [guide]
    };
    const booleanMark: EditorContributions = {
      // @ts-expect-error panelVersion は数値
      panelVersion: true,
      panels: [guide]
    };
    const nullMark: EditorContributions = {
      // @ts-expect-error panelVersion は数値
      panelVersion: null,
      panels: [guide]
    };
    expect(unknownVersion.panelVersion).toBe(2);
    void [notOne, zero, notInteger, stringMark, booleanMark, nullMark];
  });

  it("印 1 でも欠落・空配列・不正な項目は検証後の形にならない", () => {
    // @ts-expect-error 検証後の形の panels は必須（非空の配列）
    const missingPanels: EditorPanelContributions = { panelVersion: 1 };
    // @ts-expect-error 検証後の形の panelVersion は必須
    const missingVersion: EditorPanelContributions = { panels: [guide] };
    const emptyPanels: EditorPanelContributions = {
      panelVersion: 1,
      // @ts-expect-error 検証後の形の panels は空にしない
      panels: []
    };
    const notArray: EditorPanelContributions = {
      panelVersion: 1,
      // @ts-expect-error 検証後の形の panels は配列
      panels: { guide: 1 }
    };
    const notObject: EditorPanelContributions = {
      panelVersion: 1,
      // @ts-expect-error 検証後の形の panels の項目は宣言の組
      panels: ["guide"]
    };
    const badContext: EditorPanelDeclaration = {
      ...guide,
      // @ts-expect-error context に明示できるのは "point-count" と "none" のみ
      context: "other"
    };
    const badTitle: EditorPanelDeclaration = {
      ...guide,
      // @ts-expect-error title は Localized
      title: 5
    };
    const badPlace: EditorPanelDeclaration = {
      ...guide,
      // @ts-expect-error place は文字列
      place: 5
    };
    const badElement: EditorPanelDeclaration = {
      ...guide,
      // @ts-expect-error element は文字列
      element: 5
    };
    void [missingPanels, missingVersion, emptyPanels, notArray, notObject, badContext, badTitle, badPlace, badElement];
  });

  it("place は文字列のまま（既知の場所の一覧に閉じない）。旧入力も型検査を通る", () => {
    const unknownPlace: EditorPanelDeclaration = {
      id: "future",
      title: "Future",
      place: "custom.future.place",
      element: "sample-future"
    };
    const legacyInput: EditorContributions = {
      actions: [go],
      panelVersion: 2,
      panels: ["reserved"]
    };
    const manifest: PluginManifest = {
      manifestVersion: 1,
      id: "@example/point-guide",
      version: "1.0.0",
      name: { en: "Point guide", ja: "対応点ガイド" },
      kind: "editor",
      license: "MIT",
      requires: { host: { "maplat-editor": ">=1.4" } },
      contributes: { editor: { panelVersion: 1, panels: [guide] } satisfies EditorPanelContributions }
    };
    expect(unknownPlace.place).toBe("custom.future.place");
    expect(legacyInput.panels).toEqual(["reserved"]);
    expect(manifest.contributes?.editor?.panelVersion).toBe(1);
  });
});
