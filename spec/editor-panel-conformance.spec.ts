// エディタのパネル宣言について、共通の登録試験の入力表の**外形**を検証後の型への代入可否で確認する。
//   - 外形: 印 `panelVersion` が 1 で、`panels` が非空の `EditorPanelDeclaration` の配列であること。
//     フィールドの型（id・title・place・element・context）までを外形とし、値の中身
//     （id の形・予約名・重複・場所の一覧・配信の台帳）はここでは判定しない
//   - 値の中身を判定する実行時の検証器はこのパッケージに作らない（ホストの側に 1 つ）。
//     負例の固定は TypeScript の代入検査（`tsc --noEmit`）が担う
//   - 入力表はホストの登録試験と共有する。登録結果と表示可否の列はホストの検証器が同じ入力で取る
//     期待値としてここに保持し、外形の列だけをこの試験が確かめる
import { describe, it, expect } from "vitest";
import type {
  EditorContributions,
  EditorPanelContributions,
  EditorPanelDeclaration,
  PluginManifest
} from "../src/common";

/** 共通の登録試験の入力表（外形・登録・表示の 3 列）。 */
const CONTRACT_INPUTS: ReadonlyArray<{
  row: string;
  /** 入力の外形。editor の組なら「組」 */
  outer: "組";
  /** 登録の期待値（v2 のホスト） */
  register: string;
  /** 表示の期待値（v2 のホスト） */
  display: string;
}> = [
  {
    row: "通常の action / source、印なしの予約値を併記",
    outer: "組",
    register: "従来の対象のみ。パネル診断なし",
    display: "従来どおり"
  },
  {
    row: "印なしの予約値だけ、または空の組だけ",
    outer: "組",
    register: "invalid-manifest",
    display: "出さない"
  },
  {
    row: "印 1、有効なパネル単独、実装は空の組",
    outer: "組",
    register: "登録可（実装の関数は不要）",
    display: "active・場所・台帳・許可がそろえば起動可"
  },
  {
    row: "印 1、有効なパネルを action と併記",
    outer: "組",
    register: "action を保ち、パネルは個別判定",
    display: "パネルごとに判定"
  },
  {
    row: "未知の正整数版",
    outer: "組",
    register: "欄を無視して非対応診断。単独なら invalid-manifest、併記なら action 維持",
    display: "パネルは出さない"
  },
  {
    row: "印が正整数以外、または 1 で欠落・空配列・重複・不正な値",
    outer: "組",
    register: "invalid-manifest（併記でも）",
    display: "出さない"
  },
  {
    row: "印 1、未知の場所、配信機能なし、または台帳に該当なし",
    outer: "組",
    register: "有効な宣言として数える",
    display: "該当パネルだけ非表示、理由を残す"
  },
  {
    row: "印 1、既知の場所、台帳あり、配信元・要素が不適合または必要な点数の許可なし",
    outer: "組",
    register: "有効な宣言として数える",
    display: "active なら無効な行と理由。blocked と初回 checking は非表示"
  },
  {
    row: "requires.host の範囲外",
    outer: "組",
    register: "host-version",
    display: "出さない"
  }
];

const panel: EditorPanelDeclaration = {
  id: "guide",
  title: { en: "Point guide", ja: "対応点ガイド" },
  place: "mapEdit.header",
  element: "sample-point-guide",
  context: "point-count"
};

describe("パネル宣言の外形（検証後の型への代入）", () => {
  it("入力表の行がそろう（外形・登録・表示の 3 列）", () => {
    expect(CONTRACT_INPUTS).toHaveLength(9);
    for (const row of CONTRACT_INPUTS) {
      expect(row.row.length, row.row).toBeGreaterThan(0);
      expect(row.outer, row.row).toBe("組");
      expect(row.register.length, row.row).toBeGreaterThan(0);
      expect(row.display.length, row.row).toBeGreaterThan(0);
    }
  });

  it("印 1・非空の有効な単独パネルが検証後の形に代入できる", () => {
    const solo: EditorPanelContributions = {
      panelVersion: 1,
      panels: [panel]
    };
    const manifest: PluginManifest = {
      manifestVersion: 1,
      id: "@example/point-guide",
      version: "1.0.0",
      name: { en: "Point guide", ja: "対応点ガイド" },
      kind: "editor",
      license: "MIT",
      requires: { host: { "maplat-editor": ">=1.4" } },
      contributes: { editor: solo }
    };
    expect(manifest.contributes?.editor?.panelVersion).toBe(1);
    expect((manifest.contributes?.editor as EditorPanelContributions).panels[0].element).toBe(
      "sample-point-guide"
    );
  });

  it("印 1・非空のパネルを action と併記した形も検証後の形に代入できる", () => {
    const combined: EditorPanelContributions = {
      actions: [{ id: "export", title: "Export", places: ["mapEdit.header"] }],
      panelVersion: 1,
      panels: [panel, { id: "notes", title: "Notes", place: "mapEdit.header", element: "sample-notes" }]
    };
    expect(combined.actions).toHaveLength(1);
    expect(combined.panels).toHaveLength(2);
  });

  it("印が 1 でない組は検証後の形にならない（旧形のまま読む）", () => {
    const unknownVersion: EditorContributions = {
      panelVersion: 2,
      panels: [panel]
    };
    const notOne: EditorPanelContributions = {
      // @ts-expect-error 検証後の形の panelVersion は 1 のみ
      panelVersion: 2,
      panels: [panel]
    };
    const notInteger: EditorPanelContributions = {
      // @ts-expect-error 検証後の形の panelVersion は 1 のみ
      panelVersion: 1.5,
      panels: [panel]
    };
    const notNumber: EditorContributions = {
      // @ts-expect-error panelVersion は数値
      panelVersion: "1",
      panels: [panel]
    };
    expect(unknownVersion.panelVersion).toBe(2);
    void [notOne, notInteger, notNumber];
  });

  it("印 1 でも欠落・空配列・不正な項目は検証後の形にならない", () => {
    // @ts-expect-error 検証後の形の panels は必須（非空の配列）
    const missingPanels: EditorPanelContributions = { panelVersion: 1 };
    const emptyPanels: EditorPanelContributions = {
      panelVersion: 1,
      // @ts-expect-error 検証後の形の panels は空にしない
      panels: []
    };
    const badContext: EditorPanelDeclaration = {
      ...panel,
      // @ts-expect-error context に明示できるのは "point-count" と "none" のみ
      context: "coordinates"
    };
    const badTitle: EditorPanelDeclaration = {
      ...panel,
      // @ts-expect-error title は Localized
      title: 5
    };
    const badPlace: EditorPanelDeclaration = {
      ...panel,
      // @ts-expect-error place は文字列
      place: 5
    };
    const badElement: EditorPanelDeclaration = {
      ...panel,
      // @ts-expect-error element は文字列
      element: 5
    };
    void [missingPanels, emptyPanels, badContext, badTitle, badPlace, badElement];
  });

  it("place は文字列のまま（既知の場所の一覧に閉じない）。旧入力も型検査を通る", () => {
    const unknownPlace: EditorPanelDeclaration = {
      id: "future",
      title: "Future",
      place: "custom.future.place",
      element: "sample-future"
    };
    const legacy: EditorContributions = {
      actions: [{ id: "export", title: "Export", places: ["mapEdit.header"] }],
      panelVersion: 2,
      panels: ["reserved"]
    };
    expect(unknownPlace.place).toBe("custom.future.place");
    expect(legacy.panels).toEqual(["reserved"]);
  });
});
