# Changelog

このプロジェクトの主な変更を記録します。版数は [Semantic Versioning](https://semver.org/) に従います。

## [Unreleased]

### Deprecated
- アプリの設定の全体の最大・最小ズーム（`minZoom`・`maxZoom`）を非推奨にした（#98）。レイヤ単位の設定（各ソースの `minZoom`・`maxZoom`）へ寄せるためで、書かれているとキーごとに 1 回だけ `console.warn` で次のメジャー版（2.0）で削除することを知らせる。この版ではまだ従来どおり使い、`zoomRestriction` のときに持たない WMTS 系のレイヤの `minZoom`・`maxZoom` へ写して使う（表示は従来と同じ。古地図は画像から `maxZoom` を決め、`minZoom` は地図の設定が正本なので写さない）。地図の切り替えのズームの制限はもともとレイヤ単位の設定から決めており、全体の値は使わない。2.0 ではアプリの設定のこの 2 キーを取り除き、各ソースの設定だけにする。移行は、`zoomRestriction` を使っているなら、アプリの `minZoom`・`maxZoom` を、使っているソースの設定に書くこと。`zoomRestriction` を使っていないなら全体の値はもともと使われていないので、2 キーを消すだけでよい（ソースに書き足すと、そのソースのタイルのズームの範囲が変わる）。文字列で書いた組み込みの地図（`"gsi"`・`"osm"` など）は、オブジェクトの書き方（`{ "mapID": "gsi", "minZoom": 10 }`）にして値を持たせる。同梱の見本（`public/apps/*.json`）はこの書き方へ直した（表示は変わらない）
- The app-level global zoom settings (`minZoom`, `maxZoom`) are deprecated (#98), consolidating onto the per-layer settings (each source's `minZoom` / `maxZoom`). When they are set, one `console.warn` per key announces that they will be removed in the next major version (2.0). In this version they still work as before: under `zoomRestriction` they are written into the `minZoom` / `maxZoom` of WMTS-style layers that do not have their own (the display is unchanged; a map layer derives its `maxZoom` from the image and keeps its map settings as the authority for `minZoom`, so nothing is written there). The zoom clamp on map switch has always come from the per-layer settings and never reads the global values. In 2.0 these two app keys go away, leaving only the per-source settings; to migrate, if you use `zoomRestriction`, move an app's `minZoom` / `maxZoom` into the settings of each source that used them. If you do not use `zoomRestriction`, the global values were never used, so just delete the two keys (adding them to a source would change that source's tile zoom range). A bundled base map written as a string (`"gsi"`, `"osm"`, ...) takes the values in object form (`{ "mapID": "gsi", "minZoom": 10 }`). The bundled samples (`public/apps/*.json`) now use this form (the display is unchanged).

### Added
- `<maplat-app>` に、地図の上に文字だけを置く口（文字のレイヤー。機能名 `text-layer`。MaplatCore は `supports("text-layer")` が `true`）を追加した。メソッドは `setTextLayer(id, layer)`（同じ `id` は丸ごと置き換え。足した順と隠した状態は保つ。地図を作る前に呼んでもよい）・`removeTextLayer(id)`・`showTextLayer(id)`・`hideTextLayer(id)`・`listTextLayers()` の 5 つ。位置は POI と同じ決まり（紙の内は前面、外は背面の地図。`hide-outside-pois` に従う。`mapID` を持つレイヤーはその地図のときだけ描き、地図の切り替えでは前の地図の座標の文字を 1 コマも描かない。`x`・`y` は紙の外なら描かない）で、`minZoom`・`maxZoom` は `mercZoom` で比べ（両端を含む）、重なる文字は先に足したものを残して間引き、文字は地図を回しても水平のまま、線・面の上・現在地とピンの下に重なる。隠している `id` の集まりは `state.hideTextLayer`（`,` でつないだ文字列）に出て、`restore`・`restoreSession` で戻る。「マーカーを隠す」は文字を隠さず、`listPoiLayers()`・`state.hideLayer`・`poi_number` にも入らない。入力は信頼できない値として写し（形の合わない文字は捨て、レイヤー 64・1 レイヤー 5,000 件・全体 10,000 件・1 件 200 字・8 行を超えた分は捨てて、呼び出し 1 回につき 1 回だけ警告する）、書体は端末にあるものだけを使う（取りに行かない）。旧クラス `MaplatApp` にはメソッドもイベントも足さない。`clickable`・`clickText` は口に入っているが、この版の MaplatCore はまだ `clickText` を出さない
- `<maplat-app>` gains an interface for putting text only on the map (text layers; feature `text-layer`; `supports("text-layer")` is `true` on MaplatCore): `setTextLayer(id, layer)` (a layer with the same `id` is replaced as a whole, keeping the order added and the hidden state; may be called before the map is created), `removeTextLayer(id)`, `showTextLayer(id)`, `hideTextLayer(id)` and `listTextLayers()`. Position follows the POI rules (inside the paper → foreground map, outside → background map, honouring `hide-outside-pois`; a layer with `mapID` is drawn only while that map is displayed and no text of the previous map's coordinates is drawn for even one frame across a map switch; `x`/`y` outside the paper are not drawn). `minZoom` / `maxZoom` compare against `mercZoom` (ends included), overlapping texts are thinned keeping the one added earlier, texts stay horizontal when the map rotates, and they sit above lines and polygons and below the current position and pins. The set of hidden ids is written to `state.hideTextLayer` (ids joined with `,`) and restored by `restore` / `restoreSession`. "Hide markers" does not hide texts, and text layers are not part of `listPoiLayers()`, `state.hideLayer` or `poi_number`. Input is treated as untrusted (copied; malformed items dropped; items over 64 layers / 5,000 per layer / 10,000 in all / 200 characters / 8 lines are dropped, with one warning per call), and only fonts installed on the device are used (nothing is fetched). The `MaplatApp` class gets no new method or event. `clickable` and `clickText` are part of the interface, but this version of MaplatCore does not dispatch `clickText` yet.
- `@maplat/core/common`: 文字のレイヤーの型（`TextLayerSpec`・`TextLayerItem`・`TextLayerInfo`・`TextClickDetail`・`MaplatAppTextLayerMethods`・`NormalizedTextLayer`）と表・関数（`TEXT_LAYER_LIMITS`・`TEXT_LAYER_STYLE`・`TEXT_LAYER_FONT_STACKS`・`TEXT_LAYER_DEFAULTS`・`TEXT_LAYER_ID_PATTERN`・`textLayerFontStack`・`textLayerFont`・`normalizeTextLayerSpec`・`isTextLayerId`・`parseHiddenTextLayers`・`formatHiddenTextLayers`・`isTextClickDetail`）を追加した。機能つきのイベントの全部の表 `LAYER_A_FEATURE_EVENTS`（Pro 固有の 2 つと `clickText`。`LAYER_A_PRO_EVENTS` は Pro 固有の分だけの表のまま変えない）を追加。機能表 `LAYER_A_FEATURES` に `text-layer`（`core: true`・`core-pro: false`）、`LAYER_A_FEATURE_METHODS` に文字のレイヤーの 5 行、`Restore` に `hideTextLayer`、`MaplatAppEventDetailMap` に `clickText` を追加。見た目の定数は版で変わりうる
- `@maplat/core/common`: adds the text layer types (`TextLayerSpec`, `TextLayerItem`, `TextLayerInfo`, `TextClickDetail`, `MaplatAppTextLayerMethods`, `NormalizedTextLayer`) and the tables / functions `TEXT_LAYER_LIMITS`, `TEXT_LAYER_STYLE`, `TEXT_LAYER_FONT_STACKS`, `TEXT_LAYER_DEFAULTS`, `TEXT_LAYER_ID_PATTERN`, `textLayerFontStack`, `textLayerFont`, `normalizeTextLayerSpec`, `isTextLayerId`, `parseHiddenTextLayers`, `formatHiddenTextLayers` and `isTextClickDetail`. The new table `LAYER_A_FEATURE_EVENTS` lists every feature-gated event (the two Pro-only ones and `clickText`; `LAYER_A_PRO_EVENTS` is unchanged and still lists the Pro-only ones). `LAYER_A_FEATURES` gains `text-layer` (`core: true`, `core-pro: false`), `LAYER_A_FEATURE_METHODS` gains the five text layer rows, `Restore` gains `hideTextLayer` and `MaplatAppEventDetailMap` gains `clickText`. The style constants may change between versions.
- `@maplat/core/conformance`: 文字のレイヤーの適合テスト（`supports("text-layer")` が真の実装だけが流す。地図を作る前の呼び出し・一覧の形と置き換え・形の合わない入力・隠した状態と `updateState`・`listPoiLayers()` などを変えないこと・`restore`／`restoreSession` からの復元・地図の切り替えと付け直し・件数の上限・実ブラウザでの `clickText`）を追加した。`clickText` の検査は `capabilities: { textClick: false }` で省ける（機能を持つがまだ出さない実装向け）。模擬の層 A は、`text-layer` を真にすると 5 つのメソッドと `clickText` を持つ
- `@maplat/core/conformance`: adds the text layer cases (run only by an implementation whose `supports("text-layer")` is `true`: calls before the map is created, the shape of the list and replacement, malformed input, the hidden state and `updateState`, leaving `listPoiLayers()` and friends untouched, restoring from `restore` / `restoreSession`, map switches and re-attaching, the item limits, and `clickText` in a real browser). The `clickText` case can be skipped with `capabilities: { textClick: false }` (for an implementation that has the feature but does not dispatch the event yet). The mock layer A gains the five methods and `clickText` when `text-layer` is on.
- `<maplat-app>` に、地図の右下の帰属表記の欄へ、地図のもの以外の帰属表記（位置検索などの提供元の帰属表記）を足すメソッド `setExtraAttributions(owner, attributions)` を追加した（機能名 `attribution-extras`。MaplatCore は `supports("attribution-extras")` が `true`）。`owner`（呼ぶ側の名前）ごとに置き換え、空の配列でその `owner` の分を外す。値は提供元の申告と同じ狭い許可表で洗い、欄のいちばん上の段に 1 つの箱（`.maplat-attribution-extra`）として出す。行数の上限（2 行）で切るので、全文は呼ぶ側の画面（地図情報の画面など）にも出すこと。地図を切り替えても残り、地図を作る前に呼んだ分は作った後に出る。`providerAttributions`・`attributionChanged` は変わらない（地図の提供元の申告だけ）。層 A の契約では「機能つきのメソッド」で、型は `MaplatAppAttributionExtrasMethods`（`MaplatAppElement` には入れない）。この機能が `supports()` で偽の実装は要素に定義しないので、実装に依らないコードは呼ぶ前に `supports("attribution-extras")` を確かめる
- `<maplat-app>` gains `setExtraAttributions(owner, attributions)`, which adds attributions other than the maps' own (for example those of a location-search provider) to the attribution area at the bottom right of the map (feature `attribution-extras`; `supports("attribution-extras")` is `true` on MaplatCore). Replacement is per `owner` (the caller's name), and an empty array removes that owner's entries. Values are sanitized with the same narrow allowlist as provider-declared attributions and shown as one box (`.maplat-attribution-extra`) on the top row of the area. The box is cut at the line limit (2 lines), so show the full text on your own screen (a map-information screen, for example) as well. The entries stay across map switches, and entries added before the map is created appear once it is. `providerAttributions` and `attributionChanged` are unchanged (provider declarations of maps only). In the layer-A contract this is a feature-gated method typed by `MaplatAppAttributionExtrasMethods` (not part of `MaplatAppElement`): an implementation whose `supports()` is `false` for the feature does not define it, so implementation-independent code must check `supports("attribution-extras")` first.
- `@maplat/core/common`: 機能つきのメソッドの全部の表 `LAYER_A_FEATURE_METHODS` を追加した（Pro 固有の 2 つと `setExtraAttributions`。`LAYER_A_PRO_METHODS` は Pro 固有の分だけの表のまま変えない）。型 `MaplatAppAttributionExtrasMethods`・`LayerAFeatureMethodName` を追加。機能表 `LAYER_A_FEATURES` に `attribution-extras`（`core: true`・`core-pro: true`。MaplatCore-Pro も `setExtraAttributions` を持つ）を追加
- `@maplat/core/common`: new table `LAYER_A_FEATURE_METHODS` lists every feature-gated method (the two Pro-only ones and `setExtraAttributions`; `LAYER_A_PRO_METHODS` is unchanged and still lists the Pro-only ones). New types `MaplatAppAttributionExtrasMethods` and `LayerAFeatureMethodName`. The feature table `LAYER_A_FEATURES` gains `attribution-extras` (`core: true`, `core-pro: true`; MaplatCore-Pro also has `setExtraAttributions`).
- `@maplat/core/common`: 層 B の表 `MAPLAT_UI_ATTRIBUTES` に `enable-search`（`enableSearch`・boolean）を、型 `MaplatUiElement` に `enableSearch: boolean | undefined` を追加した（`<maplat-ui>` の検索のボタンとパネルを出す指定。`MaplatUiElement` を実装する型は、このメンバを足す必要がある）
- `@maplat/core/common`: the layer-B table `MAPLAT_UI_ATTRIBUTES` gains `enable-search` (`enableSearch`, boolean) and the type `MaplatUiElement` gains `enableSearch: boolean | undefined` (it shows the search button and panel of `<maplat-ui>`; a type implementing `MaplatUiElement` needs to add this member).
- `@maplat/core/conformance`: 適合テストの「機能つきのメソッドの有無」（`supports()` が偽なら無い・真なら関数）を `setExtraAttributions` にも当て、持つ実装では地図を作る前後で例外を出さないことを足した。模擬の層 A は、真にした機能の機能つきのメソッドだけを定義する（`attribution-extras` なら `setExtraAttributions`）。受けた値を読む `getMockExtraAttributions(el)` を追加
- `@maplat/core/conformance`: the conformance suite now applies the feature-gated-method check (absent when `supports()` is `false`, a function when `true`) to `setExtraAttributions`, and, for implementations that have it, checks that it does not throw before or after the map is created. The mock layer A defines a feature-gated method only for a feature that is on (`setExtraAttributions` for `attribution-extras`), and `getMockExtraAttributions(el)` reads the values it received.
- アプリの設定の `sources` で、組み込みの地図（`"osm"`・`"gsi"`・`"gsi_ortho"`）をオブジェクトで書けるようにした（例: `{ "mapID": "gsi", "minZoom": 10 }`）。組み込みの定義に、書いた鍵（`minZoom`・`maxZoom`・`noCache`・`label` など）を重ねる。この書き方は従来から `maps/<mapID>.json` を読みに行くので、まずそれを探し、読めればその自前の定義を使う（従来と同じ）。読めなかったとき（404 など）だけ組み込みの定義を使う（この場合、`maps/<mapID>.json` を探す要求が 1 回余分に出る）。`settingFile` か `maptype` を書いた要素は、組み込みを探さず自前の定義として扱う
- In `sources` of the app setting, a bundled base map (`"osm"`, `"gsi"`, `"gsi_ortho"`) can now be written in object form (e.g. `{ "mapID": "gsi", "minZoom": 10 }`): the keys written (`minZoom`, `maxZoom`, `noCache`, `label`, ...) are laid over the bundled definition. This form has always fetched `maps/<mapID>.json`, so that file is still tried first and, if it loads, your own definition is used exactly as before; the bundled definition is used only when it cannot be loaded (404 and the like; this costs one extra request for `maps/<mapID>.json`). An entry that has `settingFile` or `maptype` is treated as your own definition and never looks at the bundled one.
- `src/iiif/manifest.ts` にライセンスの注記の対応表 `IIIF_LICENSE_NOTE_KEYS`（`license` → `licenseNote`・`dataLicense` → `dataLicenseNote`）を追加し、`resolveIiifMetadata` はこの表の鍵に注記を書くようにした（対応はこれまで関数の中の直書きだった）。MaplatEditor の規則「鍵の名前 ＋ Note」と同じ結果になることを `spec/iiif-manifest.spec.ts` で固定した。公開 API は変わらない。Editor 側でこの表を読むようにするのは別途
- Added the license note table `IIIF_LICENSE_NOTE_KEYS` (`license` → `licenseNote`, `dataLicense` → `dataLicenseNote`) to `src/iiif/manifest.ts`; `resolveIiifMetadata` now writes the note under the key from that table (the mapping used to be hardcoded inside the function). `spec/iiif-manifest.spec.ts` pins that the result matches MaplatEditor's "key name + `Note`" rule. The public API is unchanged; having the editor read this table is a separate change.
- エディタのパネル宣言の型（`EditorPanelDeclaration`・`EditorPanelContributions`）を `@maplat/core/common` に追加（型のみ。実行時のコードは変わらない）。`EditorContributions` に `panelVersion?: number` を足し、`panels?: unknown` は残した。検証後の `EditorPanelContributions` は `panelVersion: 1` と非空の `panels` 配列だけを受け付ける。`place` は文字列のまま。値の中身を判定する実行時の検証器はこのパッケージに持たない
- Added editor panel declaration types (`EditorPanelDeclaration`, `EditorPanelContributions`) to `@maplat/core/common` (types only; runtime code unchanged). `EditorContributions` now also has `panelVersion?: number` while `panels?: unknown` stays. The post-validation `EditorPanelContributions` accepts only `panelVersion: 1` and a non-empty `panels` array, and `place` remains a string. No runtime validator for the values ships in this package.

### Changed
- `src/iiif/manifest.ts` の `IIIF_BINDABLE_KEYS` から `officialTitle` を外した（MaplatEditor は 1.0.0 でこの鍵を廃止済み）。Viewer が旧いデータのために読む経路（`src/meta_keys.ts`・`src/source/mixin.ts`）は残るが、写しの対象ではない。表に無い鍵への結び付けは従来どおり写さず、`unresolved` にして警告する（#179）
- Removed `officialTitle` from `IIIF_BINDABLE_KEYS` in `src/iiif/manifest.ts` (MaplatEditor retired that key in 1.0.0). The path where the viewer reads it for old data (`src/meta_keys.ts`, `src/source/mixin.ts`) remains, but it is not a copy target. A binding for a key outside the table is still not copied: it is left `unresolved` with a warning (#179).

### Fixed
- 画像の座標（`x`・`y`）や経緯度（`lng`・`lat`）が 0 の POI が、座標なしとして扱われ `coordinates must contain numbers` の例外になる／経緯度が落ちる誤りを直した（#240）。画像の左端・上端、赤道・本初子午線の POI も置ける。 / POIs whose image coordinate (`x`/`y`) or `lng`/`lat` is 0 were treated as missing (throwing `coordinates must contain numbers`); fixed (#240).
- 初めて開いたページのタイルキャッシュを守る「Service Worker の制御を待つ」処理を、上限 3 秒にし、Service Worker の登録が無いときは待たないようにした（前は上限 5 秒で、登録の確認に約 0.3 秒待っていた）。`enableCache` なのに Service Worker の登録が無いとき・待っても 3 秒以内に制御が来なかったときは、`console.warn` をそれぞれ 1 回だけ出す。e2e（Chromium・再試行なし）で、制御前に `Weiwudi.registerMap` を呼ぶと読み直すまでキャッシュが効かないこと（陽性対照）と、本番経路では初回でもキャッシュが効くことを確かめた
- The wait that protects first-visit tile cache is now capped at 3 seconds (was 5) and is skipped entirely when there is no Service Worker registration (it used to spend about 0.3 s looking for one). When `enableCache` is on but no Service Worker is registered, or when control does not arrive within 3 seconds, `console.warn` reports it once. An e2e (Chromium, no retries) confirms both that calling `Weiwudi.registerMap` before control leaves the cache off until reload (positive control) and that the production path caches on the first visit.

### Added
- 地図 JSON で、三角網を使わない地図（world file だけ）と、EPSG:3857 以外の CRS の三角網の地図を読めるようにした（#200）。world file だけの層は `tinEnabled: false`・`crs`・`worldFile` と、本図では `width`／`height`、副層では `bounds` で書く。`tinEnabled: false` と `compiled` を同じ層に書いた地図、非正則・鏡像の world file、判定できない CRS は、地図 ID つきの読み込みエラーになる。三角網の層は、`compiled` と同じ階層（最上位と `sub_maps[i]`）の `crs` を読み、`compiled.outerTransform`・`compiled.worldFile`（四辺形の外を world file で変換する形）も読む。EPSG:3857・4326 以外の CRS は `crs.proj4` の定義が要り、proj4js で変換する（ES モジュール版は必要なときだけ chunk を読み、UMD 版は同梱）。`crs` の無い今までの地図は変わらない。詳しくは [地図データの仕様](docs/map-data.ja.md)
- Map JSON can now describe maps without a TIN (world file only) and TIN maps in a CRS other than EPSG:3857 (#200). A world-file layer is written with `tinEnabled: false`, `crs` and `worldFile`, plus `width` / `height` on the main map or `bounds` on an inset. A layer that has both `tinEnabled: false` and `compiled`, a singular or mirrored world file, and a CRS that cannot be resolved are load errors that name the map ID. A TIN layer reads the `crs` next to its `compiled` (top level and `sub_maps[i]`), and also `compiled.outerTransform` / `compiled.worldFile` (the shape that converts the outside of the quadrilateral with a world file). A CRS other than EPSG:3857 and 4326 needs a `crs.proj4` definition and is converted with proj4js (the ES module build loads a chunk only when needed; the UMD build bundles it). Existing maps without `crs` are unchanged. See the [map data format](docs/map-data.md).
- 地図 JSON の最上位の `viewpointMode`（`"constant"` / `"grid"`、省略時は `"grid"`）で、古地図と現代の地図のあいだの視点（中心・縮尺・方角）の変換の形を選べるようにした（#203）。`"grid"` は向きと縮尺を場所ごとに、`"constant"` は地図全体で 1 組に固定する。往復（ラウンドトリップ）は strict の地図ではどちらのモードでも厳密に成立し、loose の地図は保証の外。地図全体で 1 つの値を使い、`sub_maps` には書かない。不正な値は読み込み時に捨て、省略したときと同じにする。詳しくは [地図データの仕様](docs/map-data.ja.md)
- The top-level map key `viewpointMode` (`"constant"` / `"grid"`, default `"grid"`) now selects how viewpoints (center, scale, direction) convert between the old map and the modern map (#203). `"grid"` holds a direction and scale per location and `"constant"` fixes one pair for the whole map. The round trip is exact in either mode on strict maps and falls outside the guarantee on loose maps. The whole map shares one value and `sub_maps` entries do not carry it; an invalid value is dropped on load and behaves like an omission. See the [map data format](docs/map-data.md).
- 視点の変換 `viewpoint2MercsAsync` / `mercs2ViewpointAsync` に、省略できる `layerIndex`（0 = 本図、1 以上 = 副層）を足した（#203）。副層が重なる地点でも、層を指定すれば strict の地図ではその層の係数で厳密に往復する。省略したときの挙動は変わらない
- `viewpoint2MercsAsync` / `mercs2ViewpointAsync` accept an optional `layerIndex` (0 = main map, 1 and up = insets) (#203). Even where insets overlap, a specified layer round-trips exactly with that layer's coefficients on strict maps. Omitting it keeps the current behavior.
- `@maplat/core/common` にプラグイン manifest と context の型定義（`PluginManifest`・`PluginKind`・`PluginSlotName`・`PluginCommandPlace`・`PluginCommand`・`EditorContributions`・`EditorActionDeclaration`・`EditorSourceDeclaration`・`CorePluginContext`・`UiPluginContext`・`PluginContext`・`MaplatPluginElement`）を追加（#212）。型のみで、実行時のコードは変わらない
- Added the plugin manifest and context type definitions to `@maplat/core/common` (`PluginManifest`, `PluginKind`, `PluginSlotName`, `PluginCommandPlace`, `PluginCommand`, `EditorContributions`, `EditorActionDeclaration`, `EditorSourceDeclaration`, `CorePluginContext`, `UiPluginContext`, `PluginContext`, `MaplatPluginElement`) (#212). Types only; the runtime code is unchanged.

### Changed
- 地図を切り替えたときの縮尺と方角の引き継ぎが 1.3.0 と変わる（`@maplat/transform` 1.2.0 の視点の変換による。三角網の地図で、場所によって zoom が最大 0.4・方角が最大 5.6° ほど変わる例がある）。`viewpointMode` を書いていない既存の地図にも効く（省略時は `"grid"`）
- The scale and direction carried over when switching maps differ from 1.3.0 (because of the viewpoint conversion in `@maplat/transform` 1.2.0; on a TIN map there are cases where, depending on the location, the zoom changes by up to about 0.4 and the direction by up to about 5.6°). This also applies to existing maps that do not write `viewpointMode` (the default is `"grid"`).
- 既定ズーム（地図データに `mercZoom` が無いとき）を、紙の中心 `[width/2, height/2]` で `xy2MercWithLayer` が選ぶ層の縮尺 `s` から `mercZoom = log2((2 * MERC_MAX) / (256 * s)) - 3` で出すようにした（#203）。±150 px の 4 点の平均距離はやめた。一様（相似）な地図では前の式と同じ値になり、幅 300 px 未満の地図でも有限の値になる
- The default zoom (when the map data has no `mercZoom`) now comes from the scale `s` of the layer that `xy2MercWithLayer` picks at the paper center `[width/2, height/2]`: `mercZoom = log2((2 * MERC_MAX) / (256 * s)) - 3` (#203). The old average distance of the ±150 px four points is gone. On a uniform (similar) map the value matches the old formula, and maps narrower than 300 px now get a finite value.
- `mercZoom` がある地図では、既定ズームの計測をしなくなった（前は 4 点の変換に失敗すると読み込みが落ちた）
- Maps that carry `mercZoom` no longer measure the default zoom at all (loading used to fail when the four-point conversion failed).
- 地図の上の出典の箱では、地図の設定の `attr` の `class` を落とし、リンクの `target` を `_blank` にそろえる（`rel="noopener noreferrer"` は従来どおり付く）。`_self` を含め、箱の中の `target` 付きのリンクは新しいタブで開く。ページの CSS の class を借りて箱の外へ広がる要素を作れないようにするため。画像・`width` などは従来どおり通る。UI の地図情報に出す `attr` は変わらない
- In the attribution box on the map, `class` is now dropped from the map's `attr` and link `target`s are set to `_blank` (`rel="noopener noreferrer"` is added as before); links in the box that have a `target`, including `_self`, open in a new tab, so that an `attr` cannot borrow a page CSS class to spread outside the box. Images, `width` and the like still pass. The `attr` shown in the map information of the UI is unchanged.
- 依存に `proj4`（`^2.22.0`）を足した。UMD 版（`dist/maplat_core.umd.js`）は proj4js を同梱し、約 540 KB から約 720 KB になった
- Added `proj4` (`^2.22.0`) as a dependency. The UMD build (`dist/maplat_core.umd.js`) bundles proj4js and grew from about 540 KB to about 720 KB.
- 同梱する DOMPurify を 3.5.0 に上げた
- Updated the bundled DOMPurify to 3.5.0.

### Removed
- `src/source/store_handler.ts` の内部関数 `store2HistMap` と `histMap2Store` を削除した。どこからも使われておらず、`crs`・`worldFile`・`tinEnabled` を運ばない古い形のままだった（パッケージの exports には含まれていない）。地図データの読み込みは `store2HistMap4Core` を使う
- Removed the internal functions `store2HistMap` and `histMap2Store` from `src/source/store_handler.ts`. Nothing used them and they still had the old shape without `crs`, `worldFile` or `tinEnabled` (they were never in the package exports). Map data is loaded with `store2HistMap4Core`.

### Fixed
- 背景地図の無い地図で、視点が変わるたびに `raiseChangeViewpoint` の `postrender` の受け手が、`mercs2ViewpointAsync` を undefined のまま呼んで例外になっていたのを直した。`getDirection` と同じく、ソース未準備時や背景地図（`mercSrc`）が無いときは変換を始めずに抜ける。公開の API の形は変えない
- A map without a background map used to throw on every viewpoint change: the `postrender` handler of `raiseChangeViewpoint` called `mercs2ViewpointAsync` on undefined. Like `getDirection`, it now leaves without starting the conversion when the sources are not ready or there is no background map (`mercSrc`). The public shape of the API is unchanged.
- キャッシュ（Weiwudi）の無い地図で `fetchAllTileCacheAsync` を呼ぶと、何も知らせずに終わり、呼び手が終わりを待ち続けた。`"stop"` を 1 回知らせるようにした
- `fetchAllTileCacheAsync` on a map without a tile cache (Weiwudi) used to return without any notification, so the caller waited forever. It now reports `"stop"` once.
- `fetchAllTileCacheAsync` が始められなかったとき（キャッシュの無い地図を含む）、`"stop"` を知らせる callback が例外を出すと、呼び出しが reject していた。callback の例外は `console.warn` に出し、呼び出しは従来どおり例外を出さない
- When `fetchAllTileCacheAsync` could not start (including on a map without a tile cache) and the callback threw while being told `"stop"`, the call rejected. The callback's exception now goes to `console.warn` and the call still does not throw.
- 地図の切り替え（`changeMap`）の `restore.transparency` は、有限の数（と数として読める文字列）のときだけ当てる。`NaN`・空の文字列などは当てず、今の透過度を保つ（`localStorage` の壊れた値で透過度が `NaN` になっていた）
- `restore.transparency` of `changeMap` is applied only when it is a finite number (or a string that reads as one). `NaN`, an empty string and other values are ignored and the current transparency is kept (a broken value in `localStorage` used to set the transparency to `NaN`).
- 地図の切り替えが 1 回失敗すると、以後の `changeMap` がすべて止まっていた。変換の失敗（同期・非同期とも）や切り替えの途中の例外では、その呼び出しの Promise が reject する（前は決着しないままになることがあった）。失敗はその呼び出しにだけ返し、次の切り替えは走る
- One failed map switch used to stop every later `changeMap`. A failed conversion (synchronous or asynchronous) or an exception during the switch now rejects that call's Promise (it could stay unsettled before). The failure is returned only by that call, and the next switch runs.
- 地図の ID が `constructor`・`toString` など `Object.prototype` の名前と同じとき、切り替えの視点の控えを読み違えることがあった
- A map whose ID matched an `Object.prototype` name (such as `constructor` or `toString`) could have its switch viewpoint cache misread.
- IIIF の `info.json` の `@id`／`id` が `delivery.url` と違うときの警告で、`@id`／`id` を先頭 200 文字で切る（続きは「…」）
- The warning shown when the `@id`/`id` of a IIIF `info.json` differs from `delivery.url` now cuts the `@id`/`id` at 200 characters (the rest becomes "…").
- 未作成の副層を読み飛ばした後も、変換・境界・OpenLayers 投影の層番号を揃える。投影の extent は、左上に幅と高さを足して右下を求める。
- Keep transformation, bounds, and OpenLayers projection layer numbering in sync when skipping unfinished insets. The lower-right corner of the projection extent now includes the inset offset.

### Demo
- 公開デモの URL が変わった。`https://code4history.dev/MaplatCore/` は目次になり、古地図のデモは `https://code4history.dev/MaplatCore/old-map.html`（`/old-map.html?region=…`）へ移った
- The public demo URLs changed: `https://code4history.dev/MaplatCore/` is now a table of contents, and the old-map demo moved to `https://code4history.dev/MaplatCore/old-map.html` (`/old-map.html?region=…`).
- 変換の形のデモ（`layered-map.html`）を足した。CRS だけ・三角網＋大域外挿・三角網＋扇形外挿・従来型のうち 2 つを切り替えて比べる 5 つのデモ
- Added the transform-shape demo (`layered-map.html`): five demos that each switch between two of CRS only, TIN + global extrapolation, TIN + fan extrapolation and legacy.
- 古地図のデモに、変換の形（三角網＋扇形外挿／従来型）の切り替えを付けた（`?form=c|v2`）。デモの 3 ページに、日本語と英語の切り替えを付けた（`?lang=ja|en`）。デモの使い方は README の「デモ」の節
- The old-map demo has a transform-shape switch (TIN + fan extrapolation / legacy; `?form=c|v2`), and the three demo pages have a Japanese / English switch (`?lang=ja|en`). See the Demo section of the README for how to use the demos.

### Notes
- POI テンプレート（`poiTemplate`・`iconTemplate`）の評価に、CSP の `script-src` で `'unsafe-eval'` が要ることを README と `docs/api/maplat-app(.ja).md` に書いた
- README and `docs/api/maplat-app.md` now state that evaluating POI templates (`poiTemplate` / `iconTemplate`) needs `'unsafe-eval'` in the CSP `script-src`.
- ES モジュール版の配布物は `dist/maplat_core.js` と、3857・4326 以外の CRS の地図で動的に読み込む chunk（`dist/index-*.js`）の 2 ファイルになった。`maplat_core.js` だけを置く配り方では、その地図で chunk が 404 になる。`dist/` をまとめて置くこと（UMD 版は 1 ファイルのまま）
- The ES module build is now two files: `dist/maplat_core.js` and a chunk (`dist/index-*.js`) loaded dynamically for maps in CRSs other than 3857 and 4326. Shipping only `maplat_core.js` makes that chunk 404 for such maps; ship the whole `dist/` directory (the UMD build is still one file).

## [1.3.0] - 2026-12-07

1.3.0-rc.2 と同じ内容の正式版です（版番号と、内部依存の指定を RC から正式版（^1.1.2・^1.2.0・^1.1.1）へ戻したことだけが違います）。変更点は 1.3.0-rc.2 までの各項を参照してください。

## [1.3.0-rc.2] - 2026-12-02

### Fixed
- タイルキャッシュの一括取得（`fetchAllMapTileCacheAsync`）を始められなかったとき（Service Worker で別の取得が走っている場合など）に、何も知らせずに終わり、登録した受け口も残していた問題を直した。始められなかったときは `stop` を 1 回知らせ、受け口を外す。例外は従来どおり出さない
- 初めて開いたページで、`enableCache`（`<maplat-app enable-cache>`）のタイルキャッシュが無効になることがあった問題を直した。Service Worker の登録が済んでいても、ページがその制御下に入る前に地図をキャッシュへ登録しようとして失敗し、そのページを開いている間はすべての地図で `getMapCacheEnable` が `false` になっていた（再読み込みすると有効になる）。最初の地図を登録する前に、Service Worker がページを制御するのを 1 回だけ待つ（上限 5 秒。切れたら従来どおりキャッシュなしで進む）。すでに制御されているページ・Service Worker が使えない環境・キャッシュを使わない地図では待たない。強制再読み込みのように、待っても制御されないと分かるときは、ほとんど待たない。Service Worker を登録しないページで `enableCache` を指定していると、登録を確かめるために地図の準備が約 0.3 秒遅れる

## [1.3.0-rc.1] - 2026-11-26

### Added
- Custom Element `<maplat-app>`（入口 `@maplat/core/element`）。要素そのものが地図の入れ物で、属性・プロパティ（`app-id`・`map-id`・`transparency`・`north-up` …）、`MaplatApp` の公開メソッド 46 個の委譲、同じ名前の DOM イベント、状態の読み取り（`ready`・`implementation`・`version`・`appData`・`initialRestore`・`state`・`currentMapId`・`viewpoint`・`gpsEnabled`）を持つ
- `<maplat-app>` の `map-id`・`transparency` は地図の側の変化を属性へ書き戻す。中心の目印は `no-center-marker`・`center-marker-src` で消す・差し替える。`uiHooks` の `context.core`・`context.mapDivDocument` は要素の経路では要素になる（`MaplatApp` の経路は従来どおり）
- 要素の新設 API: `listMaps`・`getViewpoint`・`supports`・`setEnvelopes`・`getMapEnvelope`・`getViewExtent`・`zoomBy`・`getDefaultPinIcon`、イベント `gpsEnabledChanged`・`moveStart`・`moveEnd`
- 入口 `@maplat/core/common`（地図を持たない共通部分: 名前の表・型・要素の基底クラス `MaplatAppElementBase`・補助関数）と `@maplat/core/conformance`（層 A の適合テスト群と模擬の `<maplat-app>`）
- 利用者向けの文書 `docs/api/maplat-app.md`・`maplat-app.ja.md`
- `MaplatApp` の `appOption.div` に HTMLElement も渡せる（従来の id 文字列も可）。`appOption.restoreExtensionKeys`（`restoreSession` で `localStorage` から拡張キーも読む）。中心の目印の `img` に class `maplat-center-marker`（表現の差し替え口。id `center_circle` は従来どおり）
- POI のテンプレートの出力（`html`）で、マルチメディアのスライダー `<qy-swiper>`・`<qy-swiper-slide>`（[Quyuan](https://github.com/code4history/Quyuan)）を使えるようにした。`sanitizeHtml` が 2 つの要素を残す。`qy-swiper-slide` に残る属性は `image-url`・`image-type`・`thumbnail-url`・`caption`・`material-url`・`camera-position`・`camera-target`・`show-texture`・`fit-to-container`・`debug-mode`、`qy-swiper` に残る属性は `has-thumb`・`autoplay` だけで、値は POI の `media` と同じ検査を通る（表示には `@maplat/ui` 1.3 以降が要る）
- 古地図の画像を IIIF Image API の画像サービスから直接配る `delivery: { type: "iiifImage", url }`（地図の設定）。`info.json` の読み取りと要求の URL は Core が組み立て、OpenLayers の IIIF の実装との一致を試験する。Image API 2・3 の任意の領域を返せるサービスと、タイルが 256 px の level 0 に対応。使えない地図は `sourceLoaded` で `usable: false` になり、他の地図で起動する。タイルキャッシュには登録しない。判定・取得の関数 `checkIiifDelivery`・`resolveIiifDelivery` は `@maplat/core/common` から公開する
- `@maplat/core/common` に IIIF の画像の解釈・タイル URL・配信の準備・書誌の正規化の関数と型を追加（`parseIiifImageInfo`・`iiifTileUrl`・`prepareIiifDelivery`・`mapMetaIiif` など）。上位の実装も同じ規則を使える
- OpenLayers から移植した IIIF の処理の著作権・BSD-2-Clause の全文を `THIRD-PARTY-NOTICES.md` とソースに掲載し、配布する JavaScript にもライセンス表記を残す
- 同梱ベースマップのサムネイル（`parts/osm.jpg`・`parts/gsi.jpg`・`parts/gsi_ortho.jpg`）の出典（OpenStreetMap・国土地理院）を `THIRD-PARTY-NOTICES.md` に掲載
- `<maplat-app>` の属性 `hide-outside-pois`（プロパティ `hideOutsidePois`）。範囲外の POI を描かない。起動後にも変えられ、変えるとマーカーを描き直す
- 地図の設定の `iiif` 節（IIIF の Manifest から写した書誌: `manifest`・`canvas`・`image`・`bindings`・`copiedAt`・`copiedValues`・`copiedMetadata`）。`getMapMeta`・`mapChanged` の `MapMeta` に `iiif`（`display` はアプリの設定の `sources[]` の `iiifMetadata`、既定 `"hidden"`）。Viewer は Manifest を取得しない。Manifest の値の中の入れ子の配列は、捨てずに平らにして読む（深さの上限は 32 段。循環する値でも止まる）。Manifest を読む純粋な関数（`resolveIiifMetadata` ほか）は `src/iiif/manifest.ts`（MaplatEditor などが使う内部の関数で、パッケージの公開 API ではない）、IIIF の値のサニタイズは `sanitizeHtml(dirty, { profile: "iiif" })`・`sanitizeIiifHtml`。`@maplat/core/common` から `sanitizeIiifHtml`・型 `MapMetaIiif`・型ガード `isIiifMetadataEntry` を import できる。`iiif.copiedMetadata` の形の合わない要素は、地図ごとに 1 回警告して外す
- 入口 `@maplat/core/template`（`dist/maplat_core_template.js`）。POI テンプレートを評価する関数 `applyPoiTemplates`・`createIconSet`・`createHtmlFromTemplate` と型 `PoiTemplateLevel`・`PoiTemplateFields` を出す。`MaplatApp` がマーカーの描画と `getMarker` に使うのと同じ実装で、上位の実装が同じ設定ファイルで同じ表示を出せるようにするため。Nunjucks（Quyuan の `@c4h/quyuan/template`）を同梱するので `@maplat/core/common` には入れない（`@maplat/core/element`・`@maplat/core/common` は Nunjucks を含まない）。実行時は `@maplat/core` の中の分とは別の写しで、両方を読み込むページでは Nunjucks が 2 重に載る
- Google の地図を表示しているあいだ、Map Tiles API の利用条件に従い、Google の出典（copyright）の左隣に Google Maps のロゴを出すようにした（#193）。ロゴは公式の配布物の SVG を原寸（105×22 px）で手を加えずに使い、地図は白い枠の灰色、衛星写真は濃い枠の白。余白は上・左右 10 px、下 5 px。前面が古地図で背面が Google の地図のときも出す。出典の文字が入らなければロゴの下へ折り返し、使える幅が 125 px より狭いときだけロゴの代わりに文字「Google Maps」を出す。状態は `div.maplat-attribution` の `data-google-maps`（`logo`・`text`）。Google の地図は `attr` を書いても表示範囲の copyright を必ず出し、`attr` は別の箱にして上に出す。Google の地図の上の重ね地図などの出典も、Google の出典と別の箱にして上に出す。ロゴの出どころとライセンスの扱いを `THIRD-PARTY-NOTICES.md` に掲載
- `<maplat-app>` の読み取り専用のプロパティ `providerAttributions`（表示中の現代の地図ごとの提供元の申告: Google の Map Tiles API の copyright と、`attr` の無い `TileJSON` の source の `attribution`。値は `{ mapID, attributions }[]` で、狭い許可表で洗った HTML。地図の定義の `attr`・ライブラリの既定値・作るときに渡した `attributions` は含まない）と、イベント `attributionChanged`（`providerAttributions` の値が変わったときだけ要素から出る。detail なし・`bubbles: true`・`composed: false`）。地図の右下で切った出典の全文を UI の地図情報で見せるため。MaplatCore の要素だけにあり、層 A の契約の外（`MAPLAT_APP_EVENTS`・`ELEMENT_OWN_EVENTS` などの表には入らない。使う前に `"providerAttributions" in el` で確かめる）。`MaplatApp` の prototype は変えない

### Changed
- 範囲外の POI が背面の地図に見えるようになった。古地図の紙の外にある POI は背面の `marker` 層にメルカトルの座標で立ち、TMS・基本地図では前面に立つ。範囲外の POI を選んでいる間は中心を紙の内側へ引き戻さず、背面のピンは紙の外の点でだけ押せる
- `MaplatApp` の起動時だけ効くフィールド（`appid`・`enableCache`・`noRotate`・`alwaysGpsOn`・`overlay`・`googleApiKey`・`restoreSession`・`initialRestore`・`uiHooks` など）への構築後の代入は、警告して無視する（読み取りは従来どおり）
- 上の起動時だけ効くフィールドのうち公開の 12 個は、TypeScript の型定義でも読み取り専用になった（`get` のみ）。`app.restoreSession = false` のような代入はコンパイルエラー（`TS2540`）になる。実行時も、インスタンスの列挙できるプロパティから prototype の accessor（列挙されない）に変わり、`Object.keys(app)`・スプレッドに同じ名前のキー（`appid`・`restoreSession` など）は出ない。値の保管場所 `__appid`・`__restoreSession` などはインスタンスの列挙できるプロパティなので、こちらは出る
- `appOption.overlay` に `undefined`・`null` を明示したときの扱いを変えた。従来は背面の地図なしになっていたが、省略したときと同じく背面の地図ありになる。背面の地図を使わないときは `overlay: false` を渡す
- `MaplatApp` が設定ファイルの機能系キー（`noRotate`・`northUp`・`tapDuration`・`tapUIVanish`・`homeMarginPixels`・`controls`）を読むと、次のメジャー版（2.0）で廃止する旨を 1 回警告する。`<maplat-app>` はこれらを設定ファイルから読まない（属性・プロパティで与える）

### Deprecated
- `MaplatApp` クラスの API（`new MaplatApp(appOption)`・`createObject`・`waitReady`・`mapObject`・`appOption.div` など）。1.x では従来どおり使えるが、削除予定のメジャー **2.0**（次のメジャー版）で閉じ、`<maplat-app>` だけになる。移行の対応表は `docs/api/maplat-app.md`
  - 型定義の JSDoc に `@deprecated` を付けた。また、利用者がこのクラスを直接作ると（`new MaplatApp`・`createObject`）、同じページの中で 1 回だけ `console.warn` で告知する。`<maplat-app>` が中で作る分と、旧 UI API（`@maplat/ui` の `MaplatUi`）から使う分では告知しない

### Removed
- POI の `poiTemplate`・`iconTemplate` を lodash.template で評価するのをやめ、Nunjucks の記法（Quyuan の `@c4h/quyuan/template`）で評価するようにした。依存 `lodash.template` を外した（#93）
  - 理由: lodash.template はテンプレートの中身を JavaScript としてそのまま実行するため、地図データや POI データに書かれたテンプレートからページの権限でコードが動いた。利用がほとんど無いため、予告の期間を置かずに外した
  - 旧い記法の検出: テンプレート（`{% raw %}…{% endraw %}`・`{% verbatim %}…{% endverbatim %}` の中を除く）に `<%`…`%>` または `${`…`}` があれば旧い記法とみなし、評価せずにそのテンプレートは無いものとして扱い、1 回だけ `console.warn` で知らせる（評価のコードの写しごとに 1 回。`@maplat/core/template` も読み込むページでは、そちらからも 1 回出うる）。`<%`・`${` を文字として出したいときは `{% raw %}…{% endraw %}` で囲む
  - 書き換え: `<%- name %>` → `{{ name }}`、`<%= html %>` → `{{ html | safe }}`、`${name}` → `{{ name }}`、`<% if (a) { %>…<% } %>` → `{% if a %}…{% endif %}`、`<% list.forEach(x => { %>…<% }) %>` → `{% for x in list %}…{% endfor %}`。`iconTemplate` は JSON を作るので、文字列の値は `"icon": {{ url | dump | safe }}` と書く（`"{{ url }}"` は `&` などを HTML の形に置き換える）。対応表は `docs/api/maplat-app.md` を参照
  - `{{ }}` は既定で HTML エスケープする（lodash の `<%= %>` はしなかった）。テンプレートの誤りや存在しない値で地図の描画が止まらなくなった（存在しない値は空文字）
  - 検出に当たらないまま表示が変わる場合が 1 つだけある: lodash の記法を含まず、`{{ }}`・`{% %}` を文字として書いていたテンプレートは、1.3 から Nunjucks として評価される

### Fixed
- 表示中の背景地図・タイルの重ね地図の出典を、地図の右下に出すようにした（#191）。これまでは OpenLayers の地図を `controls: []` で作っていたため、OpenStreetMap・地理院地図のタイルを表示していても、出典は UI の地図情報の中にしか出ていなかった。表示は `div.maplat-attribution`。古地図の出典は従来どおり UI の地図情報に出す。Google Maps のロゴは #193 で出す（Added の項目）
  - 出すのは「地図の定義の `attr`」と「提供元の申告」だけ。ライブラリの既定値では埋めない（OpenLayers の `OSM`・`StadiaMaps`・`BingMaps` などが持つ既定の出典や、source を作るときに渡した `attributions` は出さない）。`attr` も提供元の申告も無い地図には何も出ないので、アプリの設定で定義する背景地図・重ね地図には `attr` を書くこと。空や空白だけの `attr` は無いものとみなす。Core の組み込みの `osm`・`gsi`・`gsi_ortho` と、同梱の見本の地図は、Google の地図を除いて `attr` を持つ
  - 提供元の申告として読むのは 2 つの型の source だけ: Google の地図（Map Tiles API の copyright。`attr` を書いても必ず出す）と、OpenLayers の `TileJSON` の source（TileJSON に書かれた `attribution` と同じ値だけ）。Core が今作る source で提供元の申告を持つのは Google の地図だけで、TileJSON はアプリが `TileJSON` の source を渡したときの扱い
  - 箱は背景地図と重ね地図で分ける（下の段が背景地図。Google の地図ならロゴと Google の copyright の行。その上が重ね地図）。Google の地図に書いた `attr` も、Google の copyright と別の箱にして上に出す。同じ表示の文字は 1 回だけ出す（`attr` の `A &amp; B` と提供元の `A & B` は同じもの）
  - Google の copyright 以外の箱（`.maplat-attribution-clamp`）は 2 行までにし、超えた分は「…」で切る。箱は 2 行の高さと地図の幅を超えない。箱の中では段落・表・箇条書き・`pre` などを行の中の文字として（後ろに空白を入れて）並べ、画像は 1 行の高さまで縮める。切った出典の全文は UI の地図情報などで見せることを想定する。ただし今の版の `<maplat-ui>` の地図情報は今の地図のメタデータしか出さず、重ね地図のときの下の背景地図の `attr`・古地図の背面の背景地図・提供元の申告はそこに出ない（UI 側の直しは別の PR で行う）。Google の copyright は利用条件の "in full as provided" のため切らず、全文を折り返して出す
  - 言語は `<maplat-ui>` と同じ順で選び、地図の切り替えと `lang` 属性の変更で作り直し、要素を外す（`remove()`）と消える。位置は CSS の変数 `--maplat-attribution-right`・`--maplat-attribution-bottom`・`--maplat-attribution-max-width` で変えられ、`<maplat-ui>` の中では UI の部品に重ならない位置を既定にする（その数値も `--maplat-attribution-ui-*` の変数。変数は `maplat-app` の要素そのものに書く）
- IIIF の書誌の写し直しで、前回写した後に結び付けた鍵、前回は Manifest に値が無く写せなかった鍵、取り直した値で増えた言語も、写し直しの候補に出るようにした（`compareIiifCopy`）。これまでは候補に出ず、値を入れるには全部を上書きして写すしかなかった
  - 新しく出る候補は、欄にすでに値があれば（欄が言語の区別の無い文字列ならどの言語でも）人が直した扱いにし、既定では選ばない
- `proposeIiifBindings` の題名の既定を常に Manifest の `label` にした。読めなければ `title` を返さず、canvas の label に切り替えない。明示的な canvas の指定は引き続き使える
- `getMarker(id)` が、マーカーの描画と同じく祖先（POI のレイヤー → 地図 → アプリ）の `poiTemplate`・`iconTemplate` を当てた POI を返すようにした。これまでは格納しているデータをそのまま返していたため、`poiTemplate` で本文を作る POI を `@maplat/ui` の `openMarker()`・マーカー一覧・状態 URL（`om:`）から開くと本文が空になり、地図上のマーカーを押したときだけテンプレートが当たっていた（#150）。戻り値は `clickMarker` の detail と同じ形の複製で、格納している POI そのものではない。POI の書き換えは従来どおり `updateMarker` で行う
- `lngLatToClientPoint` が、古地図の紙の外の点で、背面の地図に描かれた位置（範囲外の POI のピンの位置）を返すようにした。これまでは前面の古地図の変換を紙の外へ延ばした位置を返していたため、紙から離れるほど、また縮尺を上げるほど背面のピンとずれた（館林のデモで縮尺 14.5 で 14〜65 px、16 で 100〜361 px）。範囲内の点は、ピンを置くときと同じ判定の前面の座標を返す。背面の無い古地図（`overlay: false`）の紙の外は従来どおり
- `clientPointToLngLat`、地図のクリックの `clickMapMerc`・`clickMap`、ポインタの移動の `pointerMoveOnMapMerc` が、古地図の紙の外の点で、背面の地図がそこに見せている地点を返すようにした。これまでは前面の古地図の変換を紙の外へ延ばした地点を返していたため、背面の地図に見えている地点と離れ、`lngLatToClientPoint` とも往復しなかった（館林のデモで、`clientPointToLngLat` の点を `lngLatToClientPoint` に戻すと縮尺 14.5 で最大 91 px、16 で最大 225 px ずれた）。戻り値の型は変えていない（変換できないときは従来どおりクラスは `undefined`・要素は `null`）。背面の無い古地図（`overlay: false`）・前面がメルカトルの地図（TMS・基本地図）・紙の内の点は従来どおり。`clickMapXy`・`pointerMoveOnMapXy` は前面の座標のまま、`getViewExtent` の 4 隅は従来どおり前面の変換で求める。紙の外で背面の画素が座標にならないときは、クリックは `clickMapXy` だけを出し（`clickMapMerc`・`clickMap` は出ない）、ポインタの移動は `pointerMoveOnMapXy` だけを出す。座標の判定や変換が失敗した移動も `pointerMoveOnMapMerc` を出さないだけで、その後の移動は従来どおり受け付ける（これまでは変換が失敗すると以後の `pointerMoveOnMapMerc` が出なくなった）

### Security
- 地図の右下の出典の表示（#191）は、提供元の申告（Google の copyright、TileJSON の `attribution`。第三者のサーバーから来うる値）を、地図の設定の `attr` より狭い許可表（`sanitizeHtml(text, { profile: "iiif" })`）で洗う。残すタグは `a`・`b`・`br`・`i`・`p`・`small`・`span`・`sub`・`sup`、属性は `http(s)` の `href` だけで、リンクには `rel="noopener noreferrer"` を付ける。外の値の `<a href="https://…"><img src="https://…" width="4000" height="4000"></a>` で、出典の箱が地図を覆い、地図全体が外へのリンクになり、外の画像を読みに行って見ている人の情報が第三者に渡ることを防ぐ。狭い許可表を通る長い値でも地図を覆わないよう、Google の copyright 以外の箱は 2 行まで（上の #191 の項目）。文字だけの Google の copyright と、文字とリンクの TileJSON の `attribution` はそのまま出る
- 状態 URL や `localStorage` から来る地図 ID・層 ID の引き当てを、自分の鍵（`Object.hasOwn`）だけに限った。存在しない ID は、継承した名前でも今までの未知の ID と同じ扱いになり、起動や以後の地図の切り替えに影響しない。公開メソッドの `addMarker`・`clearMarker` に渡す層 ID も同じ
- 地図 ID は文字列だけを受ける（公開の型のとおり）。地図の設定の `mapID: 5` のような数値の ID を `changeMap(5)`・`mapInfo(5)`・`startFrom: 5` のように数値のまま渡しても引き当たらない。文字列（`"5"`）で渡す
- 上記により、`poiTemplate`・`iconTemplate` の値（POI の名前・説明など）からの注入は起きにくくなった。ただし **Nunjucks もサンドボックスではない**: テンプレートの文字列そのものを第三者が書ける構成（第三者の POI JSON・地図 JSON を読む構成）では、引き続きページの権限でコードが動きうる。そのような構成では、信頼できないデータのテンプレートを使わないこと
- `sanitizeHtml` が残す `qy-swiper-slide` の属性は、要素を限った検査で POI の `media` と同じ選別（名前の許可表・URL の検査・テキスト化）を通す。ほかの要素にはこれらの属性を残さない
- `qy-swiper-slide`（POI の `media` とテンプレートの出力の両方）に渡す値の検査を足した。`caption` は文字参照で書いた HTML も取り除く。`image-type` は `image`・`panorama`・`youtube`・`video`・`3dmodel`・`gaussian` のどれか、`camera-position`・`camera-target` は数をコンマで並べた形、`show-texture` は `true`・`false` だけを残し、ほかの値は属性ごと落とす（テクスチャを消すには `false` と書く。`0`・`no`・`False` は落ちて表示のままになる）。`sanitizeHtml` は `target` のあるリンクに、値を問わず `rel="noopener noreferrer"` を付ける（従来は `target="_blank"` のときだけ）。旧い記法のテンプレートの判定は、入力の長さに比例する時間で終わる

## [1.2.0] - 2026-11-02

1.2.0-rc.1 と同じ内容の正式版です（版番号と、内部依存の指定を RC から正式版（^1.1.1）へ戻したことだけが違います）。変更点は 1.2.0-rc.1 までの各項を参照してください。

## [1.2.0-rc.1] - 2026-10-26

### Fixed
- 設定ファイル・オプションの 8 キーで `false`／`0` が効くようになった（#116）
- 透過度 0・地図の切替で透過度を保つ（#117）
- 背面地図の追従を座標変換の例外で止めない（#108）
- DPR>1 で描画ごとに GL の resize を呼ばない（#107）

### Added
- 線・面の個別削除の API（#91）

### Changed
- 地図ごとのキー `noCache`（真でタイルキャッシュから除外）。既存のキャッシュは消えない（#90）
- 例外で ERROR になったタイルを回数上限つきで読み直す（#110）

## [1.1.0] - 2026-10-05

1.1.0-rc.1 と同じ内容の正式版です。版番号と、依存 `@maplat/transform`・`@c4h/weiwudi` の指定を RC から正式版（`^1.1.0`）へ戻したことだけが違います。変更点は 1.1.0-rc.1 までの各項を参照してください。

## [1.1.0-rc.1] - 2026-09-28

### Changed
- 同梱する `@maplat/transform` を 1.1.0-rc.1 へ追随（三角形内を純アフィンで変換するため、変換結果が変わる）。`@c4h/weiwudi` を 1.1.0-rc.1 へ追随
- 依存関係を更新

### Fixed
- GPS / POI の表示候補から紙外の本図を除き、範囲外で GPS マーカーを消す（#104・#105。`@maplat/transform` の `merc2XyVisibleLayers` を利用）
- `removeMarker` / `removePoi` で POI 配列に穴を残さない（#111）
- タイルの onload 内の例外でタイルが LOADING のまま残り TileQueue が詰まる問題を修正（#109）
- 非表示コンテナで初期化・地図切り替えをしても視点が壊れないようにした（#101）
- MapboxLayer の canvas を frameState へ同期する（#100）
