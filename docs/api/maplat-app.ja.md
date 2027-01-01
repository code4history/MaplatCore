# `<maplat-app>` 要素 API シグネチャ

> `@maplat/core` の Custom Element `<maplat-app>` のリリース依存シグネチャ。
> 対象リリースは [README](../../README.ja.md#クイックスタート) のリリースブロックに
> 記載しています。
> `MaplatApp` クラスは [`maplat-core.ja.md`](maplat-core.ja.md) を参照してください。
> 概念解説は [Wiki API-Reference](https://github.com/code4history/MaplatCore/wiki/API-Reference) を参照してください。

`<maplat-app>` は Maplat の地図（「層 A」）の要素の形です。MaplatCore
（`implementation: "core"`）と有償の MaplatCore-Pro（`implementation: "core-pro"`）が
共通に満たす入口で、要素に向けて書いたページや UI の層はどちらの実装の上でも動きます。
`@maplat/ui` のビューア要素 `<maplat-ui>` はこの面の上に作られています。

`MaplatApp` クラスは非推奨で、1.x の間も使えます（次のメジャー版 2.0 で閉じます）。
クラスに入った 2 つの変更は [`MaplatApp` クラスとの関係](#maplatapp-クラスとの関係) に記します。

## 使い方

```typescript
import 'ol/ol.css';               // 必須: OpenLayers CSS
import '@maplat/core/element';    // <maplat-app> を登録する（副作用 import）
```

```html
<!-- 設定ファイル apps/morioka.json を読む -->
<maplat-app app-id="morioka"></maplat-app>

<script type="module">
  const el = document.querySelector('maplat-app');
  await el.ready;
  el.addEventListener('mapChanged', (e) => console.log(e.detail.mapID));
  el.addMarker({ lnglat: [141.152, 39.7006], name: '盛岡城跡' }, 'main');
</script>
```

- `@maplat/core/element` は ES モジュールの入口（`dist/maplat_core_element.js`）です。
  `@maplat/core` と `@maplat/core/common` を import するので、バンドラーか import map と、
  peer dependency の `ol` が必要です。要素の UMD ビルドはありません。
- 要素そのものが地図の入れ物（`appOption.div` の役）です。描画は **light DOM** に行い、
  子要素は要素が所有します。中に手を入れないでください。既定のスタイルは
  `:where(maplat-app){display:block;position:relative;overflow:hidden;height:400px}`
  （`:where()` は詳細度 0 なので、ページの CSS が常に勝ちます）。
- 地図は、要素が文書につながり、`app-id`・`app-src`・`setting`・`appOption` のどれかが
  与えられたときに作られます。つないだのと同じタスクで設定したキーはまとめて使われます。
- 要素を文書から外すと地図を破棄します（旧 `remove()` 相当）。同じタスクの中での移動
  （外して次のマイクロタスクより前に付け直す）では破棄しません。`el.remove()` は標準の
  `HTMLElement.remove()` です。別のアプリに替えるときは要素を置き直してください。
- 別の実装が既に `<maplat-app>` を登録していれば、この import は上書きせず警告します
  （`<maplat-app> is already defined by another implementation; …`）。
- TypeScript: `import type { MaplatAppElement } from '@maplat/core/element'`
  （`@maplat/core/common` からも export）。`HTMLElementTagNameMap` を拡張しているので
  `document.querySelector('maplat-app')` に型が付きます。

## 属性とプロパティ

属性にはそれぞれ camelCase のプロパティがあり、**同じ 1 つの値**を読み書きします
（後から書いた方が値になります）。同じキーを複数の経路で与えたときの優先順位:

```
プロパティ／属性 ＞ appOption の同名キー ＞ 設定ファイル ＞ 既定値
```

「与えられたか」は `undefined` で判定します（`false`・`0`・`""` は与えられた値）。
プロパティに `null` を代入するとそのキーを未指定に戻します（属性も外れます）。

### 属性の値の解釈

| 種類 | 属性の文字列 → 値 | プロパティ → 属性 |
|---|---|---|
| 真偽 | **属性なし＝未指定**。`""`・`"true"`・属性名と同じ値＝`true`。`"false"`＝`false`。それ以外は警告して未指定 | `true` → `attr=""`。`false` → `attr="false"`。`null` → 属性を外す |
| 数 | `Number(s)`。`""` は未指定。`NaN` は警告して未指定 | `String(n)` |
| 文字列 | そのまま。`""` は未指定 | そのまま |

真偽属性は有無でなく**値**で解釈します。設定ファイルの値を HTML から打ち消せるようにする
ためです（`north-up="false"`）。`<maplat-app north-up>` と書けば従来どおり `true` です。

### 属性と同期するキー

「起動時」の列が「はい」のキーは地図を作った後は変更できません
（[起動時だけ効くキー](#起動時だけ効くキー)）。

| 属性 | プロパティ | 型 | 起動時 | 起動後に変えたら | 旧 `appOption` |
|---|---|---|---|---|---|
| `app-id` | `appId` | string | はい | — | `appid`（既定 `"sample"`） |
| `app-src` | `appSrc` | string | はい | —（設定ファイルの URL。既定は `apps/${appId}.json`） | — |
| `map-id` | `mapId` | string | いいえ | `changeMap(mapId)`。使えない id は警告して属性を今の地図へ戻す。地図が替わると**書き戻される** | `restore.mapID` |
| `transparency` | `transparency` | number（0〜100） | いいえ | `setTransparency(n)`。透過度が変わると**書き戻される**（描画 1 回につき 1 回） | `restore.transparency` |
| `no-rotate` | `noRotate` | boolean | はい | — | `noRotate` |
| `north-up` | `northUp` | boolean | いいえ | 次の視点操作（`goHome`・`setViewpoint`）から効く | `northUp` |
| `home-margin-pixels` | `homeMarginPixels` | number | いいえ | 次の `goHome` から（既定 50。`0` も有効） | `homeMarginPixels` |
| `always-gps-on` | `alwaysGpsOn` | boolean | はい | — | `alwaysGpsOn` |
| `fake` | `fake` | boolean | はい | — | `fake` |
| `enable-cache` | `enableCache` | boolean | はい | — | `enableCache` |
| `restore-session` | `restoreSession` | boolean | はい | — | `restoreSession` |
| `overlay` | `overlay` | boolean | はい | — | `overlay` |
| `debug` | `debug` | boolean | いいえ | ログの段階を変える | `debug` |
| `icon` / `selected-icon` | `icon` / `selectedIcon` | string | いいえ | マーカーを描き直す | `icon` / `selectedIcon` |
| `no-center-marker` | `noCenterMarker` | boolean | いいえ | 中心の目印を消す。`ready` を待たずに DOM へ当たる | — |
| `center-marker-src` | `centerMarkerSrc` | string | いいえ | 中心の目印の画像を差し替える（class `maplat-center-marker--custom` が付く）。すぐに当たる | — |
| `hide-outside-pois` | `hideOutsidePois` | boolean | いいえ | 範囲外の POI を描かずにマーカーを描き直す（[範囲外の POI](#範囲外の-poi)） | `hideOutsidePois` |
| `display-mode` | `displayMode` | string | — | **MaplatCore-Pro 専用**（`supports("display-mode")`）。MaplatCore はキーごとに 1 回警告して無視し（`<maplat-app>: ignored unsupported attribute "display-mode"`）、プロパティは `undefined` を返す | — |

**`app-src`・`app-id` の信頼の境界。** この 2 つの属性は読み込む設定ファイルを決めるので、値の責任はページの作者にあります。自分で管理していない設定ファイルは信頼しないコンテンツとして扱ってください。設定ファイルは読み込む地図の配信元を決め、その中の `poiTemplate`・`iconTemplate` は Nunjucks のテンプレートとして評価されます（Nunjucks はサンドボックスではありません）。URL のクエリなど、閲覧者が決められる値を `app-src`・`app-id` にそのまま入れないでください。そうした値で選ばせるときは、決まった設定ファイルの一覧へ対応づけてください。ファイルを介さずに中身を直接渡すときも同じです。プロパティ `setting` に渡すオブジェクトと、プロパティ `poiTemplate`・`iconTemplate` に渡す文字列（`appOption` の同名キーも）は、自分で管理している設定ファイルと同じく信頼されるので、自分で管理していないデータから組み立てないでください。

### プロパティのみのキー

| プロパティ | 型 | 起動時 | 起動後に変えたら | 旧 `appOption` |
|---|---|---|---|---|
| `setting` | object | はい | —（設定ファイルの中身そのもの。与えればファイルは読まない） | `setting` |
| `restore` | `Restore` | はい | — | `restore` |
| `restoreExtensionKeys` | `string[]` | はい | —（`restoreSession` で `localStorage` から読む拡張キー） | `restoreExtensionKeys`（この版で新設） |
| `googleApiKey` | string | はい | —（鍵はプロパティのみ。属性では受けない） | `googleApiKey` |
| `mapboxToken` | string | はい | — | `mapboxToken` |
| `maplibregl` / `mapboxgl` | ライブラリ | はい | —（既定は `window.maplibregl` / `window.mapboxgl`） | 同名 |
| `uiHooks` | object | はい | —（[`uiHooks`](#uihooks) を参照） | `uiHooks` |
| `appOption` | object | はい | —（移行用の口。下記） | 全体 |
| `poiTemplate` / `poiStyle` / `iconTemplate` | string | いいえ | マーカーを描き直す | 同名 |

起動後に反映されるキーの属性を外す（または `null` を代入する）と、次の経路の値に戻ります:
`appOption` の同名キー → （テンプレート類は）設定ファイル → 既定値。例外が 2 つあります:
`map-id` を外しても表示中の地図はそのまま、`transparency` を外すと透過度は 0 になります。

### 起動時だけ効くキー

`appId`・`appSrc`・`setting`・`noRotate`・`alwaysGpsOn`・`fake`・`enableCache`・
`restoreSession`・`overlay`・`googleApiKey`・`mapboxToken`・`maplibregl`・`mapboxgl`・
`uiHooks`・`restore`・`restoreExtensionKeys`・`appOption`
（`@maplat/core/common` の `ELEMENT_STARTUP_KEYS`）。

地図を作った後にこれらを変えると、属性でもプロパティでも**警告して無視**します
（キーごとに 1 回）:

```
<maplat-app>: attribute "app-id" is fixed at startup and cannot be changed after the map is created; the change was ignored.
```

プロパティは起動時に使った値を返し続けます。地図は作り直しません。アプリを替えるときは
要素を置き直してください。要素を外して付け直したときは、その時点のキーを読み直します。

### 属性への書き戻し

地図の側で変わった状態（UI の操作・メソッド・復元した状態）は、**属性を持つキーに限り**
属性へ書き戻します: `map-id`（`mapChanged` のたび。イベントを出す前に書くので、リスナは
`el.mapId` で新しい地図を読めます）・`transparency`（描画 1 回につき 1 回にまとめる。起動時に
`transparency="0"` が書かれます）・MaplatCore-Pro では `display-mode`。書き戻しは属性の変更
として扱いません（ループしません）。ページが変えて反映待ちのキーは書き戻しより優先します。
視点と GPS の状態は属性を持たないので、下のプロパティとイベントで読んでください。

### 要素が読まない設定ファイルのキー

設定ファイルは**コンテンツ**（`sources`・`pois`・`homePosition`・`defaultZoom`・`appName`・
`lang`・`splash`・`poiTemplate`・`poiStyle`・`iconTemplate` など）を持ちます。**プレゼンテーション
（機能）の設定**は設定ファイルでなく要素に与えます。要素は設定ファイルの `noRotate`・`northUp`・
`homeMarginPixels`・`tapDuration`・`tapUIVanish`・`controls` を読みません。残っているとキーごとに
1 回警告します:

```
<maplat-app>: the setting file key "northUp" is a presentation (feature) setting and is ignored; give it as an attribute or property of the element instead.
```

`fakeGps` / `fakeRadius` も読みません（警告なし。偽 GPS は `fake` だけで決まります）。

設定ファイルの `minZoom`・`maxZoom`（全体の最大・最小ズーム）も次のメジャー版（2.0）で
削除します。書かれているとキーごとに 1 回だけ警告し、この版では従来どおり、`zoomRestriction`
のときに持たない WMTS 系のソースの `minZoom`・`maxZoom` へ写して使います（表示は変わりません）。
移行は、`zoomRestriction` を使っているなら、これらの値を各ソースの設定（レイヤ単位の
`minZoom`・`maxZoom`）に書くこと。`zoomRestriction` を使っていないなら、全体の値はもともと
使われていないので、2 キーを消すだけで済みます（ソースに書き足すと、そのソースのタイルの
ズームの範囲が変わります）。
文字列で書いた組み込みの地図（`"gsi"`・`"osm"` など）は、オブジェクトの書き方にして値を持たせます。
オブジェクトの書き方は、まず自前の `maps/<mapID>.json` を探し（従来と同じ）、読めなかったときだけ
組み込みの定義に書いた鍵を重ねて使います（その場合 `maps/<mapID>.json` の取得の要求が 1 回余分に出ます）。
`settingFile` か `maptype` を書いた要素は、組み込みを探さず自前の定義として扱います。

```json
"sources": [
  { "mapID": "my_tms_map", "minZoom": 10, "maxZoom": 18 },
  { "mapID": "gsi", "minZoom": 10 },
  { "mapID": "osm", "minZoom": 10 }
]
```

`MaplatApp` クラスは設定ファイルのこれらのキーを読み続けますが、次のメジャー版（2.0）で
廃止する旨を警告します。

### `appOption`（移行用の口）

`el.appOption = { … }` に旧 `appOption` を丸ごと渡せます。`appId` は `appid` の、`tapUiVanish`
は `tapUIVanish` の別名として受けます。中のキーは個別の属性・プロパティより弱く、`div` は
要素そのものに置き換わります。例外が 1 つあります: `appOption.setting`（設定ファイルの中身）は
属性 `app-src` より強いです（設定ファイルの場所の順が `setting` ＞ `app-src` ＞
`apps/${appId}.json` のため）。この口は次のメジャー版（2.0）で閉じます。`__` で始まるキーは
Maplat の内部用です。使わないでください。

## 状態（読み取り専用プロパティ）

- `ready: Promise<void>`
  - 地図の準備が済むと解決します。地図を作れなかったとき（例: `app-src` の読み込みに失敗
    `<maplat-app>: failed to load <url> (<status>)`）は reject します。要素を置き直したときだけ
    新しい Promise になります。
- `implementation: "core" | "core-pro"`
  - 実装名（このパッケージは `"core"`）。表示・記録に使い、分岐には `supports()` を使います。
- `version: string`
  - 実装の版（`@maplat/core` の版）。
- `appData: Readonly<object> | null`
  - 設定ファイルの中身（凍結した浅い複製）。`lifecycle:appdata-ready` から読めます。その前は `null`。
- `initialRestore: Readonly<Restore>`
  - 起動時に使った復元値（`restore`・`map-id`・`transparency`・`restore-session` の `localStorage`）。
- `state: Readonly<Restore>`
  - 現在の状態（旧 `stateBuffer` の複製）。変化は `updateState` で知ります。
- `currentMapId: string | null`
  - 表示中の地図の mapID。
- `viewpoint: Viewpoint | null`
  - 現在の視点（最後の `changeViewpoint` の detail）。
- `gpsEnabled: boolean`
  - GPS の追跡が有効か（`getGPSEnabled()` と同じ）。

## メソッド

### 委譲するメソッド（`MAPLAT_APP_METHODS`）

`MaplatApp` の公開メソッド 46 個は要素にも同名であり、地図へ委譲します。引数と挙動は
[`maplat-core.ja.md`](maplat-core.ja.md) のとおりで、違いは下に記します。

- 地図の中身ができる前に呼ぶと `DOMException`（`InvalidStateError`）を投げます:
  `<maplat-app>.changeMap(): the map is not created yet (…)`。文書につないでいないとき、
  `app-id`・`app-src`・`setting`・`appOption` のどれも無いとき、**そして文書につないだ直後の
  同じタスクの中**（中身は後のマイクロタスクで作られます）がこれに当たります。
  `await el.ready` の後に呼んでください。
- 地図を作っている途中（中身はあるが ready 前）に呼ぶと、`ready` を待ってから実行する
  Promise を返します。

| 区分 | メソッド |
|---|---|
| 地図の状態と制御 | `currentMapInfo(): object`・`mapInfo(mapID): object`・`changeMap(mapID, restore?): Promise<unknown>`・`requestUpdateState(partial: Partial<AppState>): void`・`getRotation(): number`・`getDirection(): Promise<number>`・`setViewpoint(cond)`・`goHome()`・`resetRotation()`・`resetDirection()`・`resetCirculation()`・`getMapMeta(mapID?): MapMeta \| undefined`（地図の設定に `iiif` 節があれば `iiif: { manifest?, canvas?, image?, copiedAt?, display, metadata? }` を含む）・`setTransparency(percentage): void`（`transparency` 属性にも書き戻す）・`getTransparency(): number` |
| 座標系 | `clientPointToLngLat(clientX, clientY): Promise<{ longitude, latitude } \| null>`・`lngLatToClientPoint(longitude, latitude): Promise<{ x, y } \| null>` — クラスが `undefined` を返すところで要素は `null` を返す |
| マーカー | `getMarker(id)` は `clickMarker` の detail と同じ形（祖先の `poiTemplate`・`iconTemplate` を当てた複製。格納している POI そのものではない）を返す。POI の書き換えは `updateMarker`。`addMarker(data, clusterId?)`・`removeMarker(id)`・`updateMarker(id, data, overwrite?)`・`clearMarker(clusterId?)`・`selectMarker(id)`・`unselectMarker()`・`getMarker(id): MaplatPoi \| undefined`・`showAllMarkers()`・`hideAllMarkers()` |
| ラインとベクター | `addLine(data): string`・`addVector(data): string`・`removeLine(id): boolean`・`removeVector(id): boolean`・`clearLine(filter?)`・`clearVector(filter?)` |
| POI レイヤ | `listPoiLayers(hideOnly?, nonzero?): PoiLayer[]`・`getPoiLayer(id): PoiLayer \| undefined`・`showPoiLayer(id)`・`hidePoiLayer(id)`・`addPoiLayer(id, data)`・`removePoiLayer(id)` |
| GPS | `handleGPS(enable, avoidEventForOff?)`（`gpsEnabledChanged` が出ることがある）・`getGPSEnabled(): boolean`・`setGPSMarker(position)` |
| タイルキャッシュ | `getMapCacheEnable(mapID?): boolean`・`getMapTileCacheStatsAsync(mapID?): Promise<{ size?, count?, total?, percent? }>`・`getMapTileCacheSizeAsync(mapID?): Promise<number>`・`clearMapTileCacheAsync(mapID?): Promise<void>`・`fetchAllMapTileCacheAsync(mapID, callback): Promise<void>`・`cancelMapTileCacheAsync(mapID?): Promise<void>` |

要素に無いもの: `mapObject`・`from`・`cacheHash`・`mapDivDocument`・`stateBuffer`・クラスの
`remove()`（要素の `remove()` は DOM 標準のもので、要素を外すことで地図を破棄します）・
クラスの内部メソッド（`setMarker`・`setLine`・`setVector`・`resetLine` など）。代わりに下の
要素固有のメソッドを使ってください。内部の `MaplatApp` を返す `app` getter は移行期の内部用の
逃げ道で、公開面ではなく、次のメジャー版（2.0）で消えます。

### 要素固有のメソッド（`ELEMENT_OWN_METHODS`）

- `getViewpoint(): Viewpoint | null`
  - 現在の視点（`viewpoint` プロパティと同じ）。地図の準備前は `null`。
- `listMaps(): MapListItem[]`
  - 使える地図を設定ファイルの `sources` の順で返します。各要素は `mapID`・`label`・
    `thumbnail`（`string | null`）・`isBasemap`・`isOldMap`・`isOverlay`・`hasEnvelope`・
    `cacheEnable` を持ちます。地図の準備前は `[]`。
- `supports(feature: string): boolean`
  - 機能の問い合わせ。地図の準備前でも答え、未知の名前は `false`。MaplatCore では
    `tile-cache`・`mapbox`・`pointer-move`・`envelopes`・`attribution-extras`・`text-layer`・`icon-animation` が `true`、
    `display-mode`・`display-mode:map-warp` が `false`。MaplatCore-Pro では `attribution-extras` も `true`。
- `setEnvelopes(items: EnvelopeSpec[]): void`
  - 地図の範囲を枠線と塗りで描きます:
    `{ mapID, stroke?: { color, width?, lineDash? }, fill?: string }`。現在の古地図は画像の 4 隅、
    それ以外の地図は `getMapEnvelope` の範囲で描きます。地図を切り替えると新しい地図の座標で
    描き直し、`[]` で消します。
- `getMapEnvelope(mapID: string): LngLat[] | null`
  - 地図の範囲（経緯度の多角形。最後の頂点は最初の頂点を繰り返しません）。範囲を持たない地図は `null`。
- `getViewExtent(): LngLat[] | null`
  - 画面の 4 隅（左上・右上・右下・左下）の経緯度。`changeViewpoint` のたびに更新します。
    最初の `changeViewpoint` の前や、4 隅を変換できないときは `null`。
- `zoomBy(delta: number): void`
  - 現在の地図の zoom を `delta` だけ変えます（250 ms のアニメーション）。
- `getDefaultPinIcon(selected?: boolean): string`
  - `icon` の無いマーカーに使う既定のピンの画像（`selected` が真なら選択中の画像）。
    地図の準備前でも答えます。

Pro 専用のメソッド（`setDisplayMode`・`getDisplayMode`）は MaplatCore の要素には
**定義されていません**。呼ぶ前に `supports("display-mode")` で確かめてください。

### 機能つきのメソッド（`LAYER_A_FEATURE_METHODS`）

対応する機能が `supports()` で偽の実装は、このメソッドを要素に**定義しません**（真の実装では関数です）。
実装に依らないコードは、呼ぶ前に `supports(機能名)` を確かめてください。

| メソッド | 機能名 | MaplatCore | MaplatCore-Pro |
|---|---|---|---|
| `setDisplayMode`・`getDisplayMode` | `display-mode` | 無し | 有り |
| `setExtraAttributions` | `attribution-extras` | 有り | 有り |
| `setTextLayer`・`removeTextLayer`・`showTextLayer`・`hideTextLayer`・`listTextLayers` | `text-layer` | 有り | 有り |

- `setExtraAttributions(owner: string, attributions: readonly string[]): void`（機能名 `attribution-extras`）
  - 地図の右下の帰属表記の欄に、地図のもの以外の帰属表記（位置検索などの提供元の帰属表記）を足します。
    `<maplat-app>` の上に重ねる UI の要素や、ページのコードから使います。
  - `owner` は呼ぶ側の名前です（例: 自分の要素のタグ名）。**`owner` ごとに置き換えます**: 同じ `owner` で
    呼び直すと前の分は消え、ほかの `owner` の分は変わりません。空の配列で、その `owner` の分を外します。
  - 値は HTML として読み、提供元の申告と同じ狭い許可表（`sanitizeHtml(html, { profile: "iiif" })`）で洗います
    （残るタグは `a`・`b`・`br`・`i`・`p`・`small`・`span`・`sub`・`sup`、属性は http(s) の `href` だけ。
    画像・`class`・`style`・スクリプトは落ちます）。文字列でない値・空の値は無視します。
  - 欄のいちばん上の段に、1 つの箱（`.maplat-attribution-extra`）として出します。地図の出典の箱とは別です。
    足した順（`owner` の順、その中は配列の順）に ` | ` で区切って並べ、表示の文字が同じものは 1 回だけ出します
    （地図の出典の箱に同じ表示の文字があれば、そちらだけに出します）。
  - 箱は地図の出典と同じ行数（2 行）で切ります。**全文は、呼ぶ側の画面（地図情報の画面など）にも出してください。**
  - 地図を切り替えても残ります。地図を作る前に呼んでもよく、作った後に出ます。外すのは呼んだ側です。
  - `providerAttributions` には載らず、`attributionChanged` も出ません（どちらも地図の提供元の申告だけ）。

    ```js
    const el = document.querySelector("maplat-app");
    if (el.supports("attribution-extras")) {
      el.setExtraAttributions("my-search", ['© <a href="https://example.org/">Example Geocoder</a>']);
      // 結果を消したら外す
      el.setExtraAttributions("my-search", []);
    }
    ```

### 文字のレイヤー（機能名 `text-layer`）

文字のレイヤーは、地図の上に**文字だけ**（地名・注記）を置く口です。POI のレイヤーとは別のもので、ピンも POI の
datum も無く、マーカーの件数（`poi_number`）・`listPoiLayers()`・`state.hideLayer` にも入りません。メソッドの型は
`MaplatAppTextLayerMethods`（`MaplatAppElement` には入れません）で、`supports("text-layer")` が真の実装にだけ
あります。旧クラス `MaplatApp` にはメソッドもイベントも足しません。

- `setTextLayer(id: string, layer: TextLayerSpec): void`
  - レイヤーを足します。**同じ `id` が在れば中身を丸ごと置き換えます**（足した順と隠した状態は保ち、新しい
    指定の `hide` は読みません）。地図を作る前に呼んでもかまいません。レイヤーと隠した状態は、地図の切り替えや、
    要素を外して付け直しても残ります。
  - `layer`: `{ items, mapID?, hide?, minZoom?, maxZoom?, color?, size?, lang? }`。
    `items[]`: `{ text, lnglat?: [経度, 緯度], x?, y?, id?, minZoom?, maxZoom?, clickable? }`。
    `text` は文字そのもの（HTML ではありません）で、`"\n"` で改行します。`id` は、レイヤーの中で一意の
    文字列（1〜200 字。有限の数は文字列にして受けます）で、`clickText` の detail に載ります。省くと `items` の中の番号の
    文字列です。形の合わない `id`、同じレイヤーの先の文字と重なる `id` の文字は、ほかの形の合わない文字と同じく捨て、
    件数を警告します（黙って番号に替えません）。
  - `mapID`: その地図を表示しているときだけ描きます（`x`・`y`＝古地図の画像の座標には必須。`x`・`y` と
    `lnglat` の両方があれば `x`・`y` が強い）。`hide: true` は、最初に足すときだけ隠して始めます。
    `color`: `#rgb`・`#rrggbb`（既定 `#2a2a2a`）。`size`: CSS の px で 10〜32（既定 14）。`lang`: BCP 47 の言語。
    書体の並び（日本語・簡体字・繁体字・ハングル・その他）を選び、字形が言語に合います。`lang` を省いたときだけ日本語の並びです。形の合わない `lang` は、読める先頭の部分
    （`zh-Hans`・`en` など）だけで選び、読めなければ「その他」の並びにします（日本語の並びへは落としません）。
    使うのは端末にある書体だけで、取りに行きません。
  - `minZoom`・`maxZoom`（レイヤーと文字）は `mercZoom` と比べ、両端を含みます。レイヤーと文字の両方の範囲に
    入っているときだけ描き、範囲を持つ文字は `mercZoom` が分かるまで描きません。
  - 位置は POI と同じ決まりです: 前面の地図の紙の内なら前面、紙の外なら背面の地図（前面がメルカトルの地図なら
    前面）に置き、`hide-outside-pois` で外のものは描きません。`x`・`y` が紙の外なら描きません。範囲外の POI を
    持たない実装（有償の版）は、紙の外の文字を描きません。
  - 重なる文字は常に間引きます。**先に足したものが残ります**（先のレイヤー、その中で `items` の先）。箱は下地です
    （下記）。ピンとは間引き合いません。地図を回しても文字は水平のままで、線・面の上、現在地とピンの下に重なります。
  - 入力は信頼できない値として写します。呼び手の値は変えません（凍結した値でも例外にしません）。文字が空・
    座標が有限の数でない・`x`・`y` があるのに `mapID` が無い文字は捨てます。上限は、レイヤー 64・1 レイヤー
    5,000 件・全体 10,000 件・1 件 200 字・8 行（長い文字は切ります）。呼び出し 1 回につき 1 回だけ、件数を
    `console.warn` で知らせます。合わないレイヤーの `id`（`^[A-Za-z0-9_:.-]{1,64}$`。POI のレイヤーの `id` とは別の
    名前空間）は 1 回警告して無視します。**5 つのメソッドは、何を渡しても例外を投げません**: 読めない値（投げる getter・
    取り消した `Proxy` など）は、警告して無視し、そのレイヤーの前の中身は残します。
- `removeTextLayer(id: string): boolean`: レイヤーを外します（在れば `true`）。隠した状態の覚えも消します。
- `showTextLayer(id)`・`hideTextLayer(id)`: レイヤーを見せる・隠す。隠している `id` の集まりはレイヤーとは別に持つ
  ので、まだ無いレイヤーの `id` を隠しておくと、後から足したレイヤーは隠して始まります。集まりは `state.hideTextLayer`
  （`id` を `,` でつないだ文字列）に出て、`updateState` に載り、`restore` の指定と
  `restoreSession` が読み戻します（`restore.hideTextLayer` に在る `id` は、その `id` のレイヤーが足されるまで残ります）。
  **一度も隠していなければ `state.hideTextLayer` にキーは無く（`undefined`）、隠したものを全部戻した（見せた・外した）後は
  空の文字列です。読む側は、どちらも「何も隠していない」と扱ってください。** 隠せる `id` は同時に 256 件まで
  （`TEXT_LAYER_LIMITS.hiddenIds`）で、先に隠したものを残し、超えた分は捨てて 1 回だけ `console.warn` で知らせます
  （`restore.hideTextLayer` や保存した値を読むときも同じ。長すぎる文字列は、読む前に切ります）。
- `listTextLayers(): { id, hide, mapID?, count }[]`: 足した順のレイヤー（地図を作る前でも答えます）。`count` は
  受け取った文字の件数（形の合わないものを捨てた後）。
- **「マーカーを隠す」は文字を隠しません。** `hideAllMarkers()` は `state.hideTextLayer` を変えません。
- 見た目は定数の表です（`@maplat/core/common` の `TEXT_LAYER_STYLE`・`TEXT_LAYER_FONT_STACKS`・
  `TEXT_LAYER_LIMITS`。値は版で変わりえます）: 太さ 600・白い縁 3.5px（角は丸）・白い下地（不透明度 0.8。左右 5px・
  上下 7px の余白）・下地の下端が地点の 10px 上・地点のすぐ上に半径 3px の点。
- 拡大の範囲の比べは `TEXT_LAYER_ZOOM_EPSILON`（1e-6）の許しを持ち、両端を含みます。`@maplat/core/common` の
  `textLayerZoomInRange()` が共通の比べで、MaplatCore も適合テストの模擬も同じものを使います。
- `TextLayerRegistry`（`@maplat/core/common`）は、上の決まり（正規化・上限・隠した状態）を 1 つにまとめた登録簿です。
  層 A を**実装する**側のための部品で（`MaplatAppElementBase` と同じ扱い）、アプリケーション向けではありません。
- クリック: `clickable: true` の文字（既定は `false`）の下地を押すと、要素が `clickText`（detail は `{ layer, id }`）を
  1 回だけ出します。このとき `clickMap`・`clickMapXy`・`clickMapMerc` は出ません。
  - ピンに当たる点では、今までどおり `clickMarker`・`clickMarkers` だけで、`clickText` は出ません（ピンが先）。
  - `clickable` でない文字は無いものとして扱い、その点のクリックは `clickMap` になります。隠したレイヤーの文字・
    拡大の範囲の外の文字・重なって間引かれた文字・別の地図に結んだレイヤーの文字・紙の外で描かない文字は、当たりません。
    地図を切り替えた直後も、前の地図の文字には当たりません。
  - 紙の外の文字（背面の地図に描く）も押せます。ただし古地図の紙が覆っている点では押せません（背面のピンと同じ規則）。
  - 地図を回しても、当たりは見た目の位置（水平のままの下地）にそろいます。
  - 押せる文字の上では、マウスのカーソルが指の形（`pointer`）になります（ピンの上と同じ）。押せる文字が無いとき
    （文字のレイヤーを使わないアプリを含む）は、この判定をしません。
  - ドラッグのあとは（クリックにならないので）出ません。0.5 秒より長く押し続けてから離したときも、押せる文字を押したことには
    せず、`clickText` を出さずに `clickMap` になります。

    ```js
    const el = document.querySelector("maplat-app");
    if (el.supports("text-layer")) {
      el.setTextLayer("labels", {
        lang: "ja",
        items: [
          { id: "castle", text: "盛岡城", lnglat: [141.1527, 39.7012] },
          { text: "上の橋\n（中津川）", lnglat: [141.1561, 39.7044], minZoom: 15 }
        ]
      });
      el.hideTextLayer("labels"); // el.state.hideTextLayer === "labels"
      el.showTextLayer("labels");
    }
    ```

### 動くピン（機能名 `icon-animation`）

POI と POI のレイヤーに、鍵 `iconAnimation` を 1 つ書けます。ピンの画像はそのままで、Maplat が動かします。
メソッド・イベント・状態のキー・属性は足しません。旧クラス `MaplatApp` にも何も足しません。使う前に
`supports("icon-animation")` を確かめてください（MaplatCore・MaplatCore-Pro とも `true`）。
この機能を持たない実装は鍵を読まず、今までどおり止まったピンを描きます。

```jsonc
// POI に書く
{ "name": "受付", "lnglat": [139.53, 36.24], "iconAnimation": "ripple" }

// POI のレイヤーに書く（そのレイヤーのピンが全部動く）
"pois": {
  "event": { "name": "開催中の催し", "icon": "img/flag.png", "iconAnimation": "pulse", "pois": [ … ] }
}

// 選んだときだけ・広がる輪の色を決める
{ "name": "本丸", "lnglat": [ … ], "iconAnimation": { "type": "bounce", "when": "selected" } }
{ "name": "大手門", "lnglat": [ … ], "iconAnimation": { "type": "ripple", "color": "#c0392b" } }

// レイヤーは動かすが、この 1 件だけ止める
{ "name": "休止中", "lnglat": [ … ], "iconAnimation": false }
```

| 値 | 意味 |
|---|---|
| `"pulse"` | ピンの大きさが脈打つ（最大 1.15 倍。ピンの下端の中央を軸に） |
| `"ripple"` | ピンの足元から輪が広がる（ピンそのものは動かない） |
| `"bounce"` | ピンが 12 px 跳ねて休む |
| `{ type, when?, color? }` | `when`: `"always"`（既定）・`"selected"`（その POI を選んでいる間だけ）。`color`: 広がる輪の色（`#rgb`・`#rrggbb` だけ。既定は既定のピンの色） |
| `{ type: "sprite", width, height, frames, columns?, fps?, when? }` | ピンの画像に並べたコマを順に出す（[下の節](#コマ送りの画像sprite)） |
| `false` | 動かさない（レイヤーの指定を打ち消す） |

- **書ける場所**: POI・POI のレイヤー（設定ファイル・POI のファイル・`addPoiLayer`・`addMarker`）・レイヤーの参照の
  上書きキー（`{ layer: <URL>, iconAnimation }`）・`iconTemplate` の出力（`{"icon": …, "iconAnimation": …}`）。
  地図・アプリの段には書けません。
- **値の決まり方**（近い順に 1 つ）: POI 自身の値（`false` も値）→ `iconTemplate` の出力 → POI のレイヤーの値。
  決めるのは `createIconSet` の中の 1 か所で（同じ関数を通る MaplatCore-Pro も同じ決まりになります）、
  `getMarker()`・`clickMarker` の detail には、決まった値が書いた形のまま載ります。
- `iconTemplate` の出力は、POI が自分の `icon` を持たないときだけ読みます（持つ POI ではテンプレートを評価しません）。
  その POI にも、POI のレイヤーの値は届きます。
- **形の合わない値は、例外になりません。** 「無い」値は読み飛ばして次の段を見ます: 数・`null`・空の文字列・配列・
  空でない文字列の `type` を持たない物・投げる getter。知らない `type`（`"spin"`・`"Pulse"`・`{ "type": "nope" }`）は
  「値」で、下の段より強く、その POI は動きません（1 種類につき 1 回だけ警告）。知らない `when` も動かしません。
  レイヤー参照の上書きの空の文字列も「無い」です（データ側の値が残る）。
- `ripple` の輪は、色の線（2 px）の下に白い縁取り（`ICON_ANIMATION.ripple.casingColor`・4 px）を同じ不透明度で描くので、
  暗い地図の上でも見えます。`color` を指定しても縁取りは付きます。
- **止まる条件**: 動かすピンが画面の範囲（縁に 32 px の余白）に 1 件以上在る（前面でも背面でも）・ページが見えている・
  「動きを減らす」設定（`prefers-reduced-motion: reduce`）でない・要素が文書につながって大きさがある、の
  全部が真のときだけ時計が回ります。1 つでも偽なら `requestAnimationFrame` を頼まず、地図を描き直しません
  （描画 0 回）。回っている間も、描き直しを頼むのは段が替わったときだけです（1 秒 20 回まで）。
- **動きを減らす設定**: `pulse`・`bounce` は止まったピン、`sprite` は 1 コマ目、`ripple` は止まった輪を 1 つ（半径 14 px・不透明度 0.6。
  目印が消えないように）描きます。設定が変わったら、その場で従います。
- **当たり判定・重なり順・選択は今のまま**: ピンは同じ `marker` の層にあり、押せるのはそのとき描かれているピンの
  画像（輪は押せません）、選んでいるピンがいちばん上です。効果は描いている画像（選んでいれば `selectedIcon`、`icon` が
  無ければ既定のピン）に掛かり、紙の外のピン（背面の地図。`hide-outside-pois` に従う）にも掛かります。
  効果の大きさは画面の px で、拡大・回転で変わりません。
- **時刻**: 全部のピンが同じ時刻で動きます（ずらしません）。動きの定数は `@maplat/core/common` の
  `ICON_ANIMATION`、式は同じ所の `iconAnimationPose()`・`iconAnimationStep()` で、MaplatCore-Pro も読みます。
  値は版で変わりうるものです。
- `IconAnimationClock`（`@maplat/core/common`）は、いつ回すかを決める部品です（依存は契約だけ）。層 A を
  **実装する**側のためのもので、アプリ向けではありません。

```js
const el = document.querySelector("maplat-app");
if (el.supports("icon-animation")) {
  el.addPoiLayer("event", { name: "開催中の催し", icon: "img/flag.png", iconAnimation: "pulse", pois: [] });
  el.addMarker({ lnglat: [139.53, 36.24], name: "受付", iconAnimation: { type: "ripple", color: "#c0392b" } }, "event");
}
```

#### コマ送りの画像（`"sprite"`）

コマを並べた 1 枚の画像を、ピンとしてコマ送りで動かせます。コマは全部同じ大きさで、左から右へ、上の行から下の行へ並べます。

```jsonc
// flag.png は 256 × 48 px: 32 × 48 px のコマを横に 8 つ
{ "name": "祭り", "lnglat": [139.53, 36.24], "icon": "img/flag.png",
  "iconAnimation": { "type": "sprite", "width": 32, "height": 48, "frames": 8, "fps": 10 } }
```

| 鍵 | 意味 |
|---|---|
| `width`・`height` | 1 コマの大きさ（画像の px。1〜1024）。ピンはこの大きさで描き、押せるのも 1 コマの分だけ |
| `frames` | コマの数（1〜1000） |
| `columns` | 1 行に並べたコマの数（1〜1000。既定は `frames`＝1 行）。4 コマずつ 3 行の 12 コマなら `"frames": 12, "columns": 4` |
| `fps` | 1 秒に送るコマの数（0〜20。既定は 10。20 より大きい数は 20、負の数や数でない値は 10 とみなす）。`0` は 1 コマ目で止める |
| `when` | `"always"`（既定）・`"selected"`（選ぶまでは 1 コマ目） |

- 画像の大きさは、幅が `columns × width`、高さが「行の数 `× height`」ちょうどにしてください。合わない画像は
  コマに切らず、ふつうの 1 枚の画像として描きます（コンソールに 1 回だけ警告）。そのため、コマ送りのレイヤーの中に、
  ふつうの `icon` を自分で持つ POI を混ぜられます。
- `selectedIcon` も `icon` と同じ並べ方で読みます（ふつうの画像なら、そのまま描きます）。`icon` の無い POI は
  既定のピンのままで、コマに切りません。
- 動かさない間は 1 コマ目を描きます: 「動きを減らす」設定のとき・`"when": "selected"` で選ぶ前・`"fps": 0`。
  下の段の `sprite` を `false` で打ち消したときは、`getMarker()` に `fps: 0` の `sprite` として載り、
  画像の全体ではなく 1 コマ目が出ます。
- `width`・`height`・`frames` が無い、または範囲の整数でないときは読めない値です。ピンは動かず、画像の全体が出ます（警告 1 回）。
- 取りに行くのはピンの画像だけです。外部のライブラリは使いません。
- MaplatCore-Pro は WebGL で描くので、別のオリジンの画像には CORS のヘッダーが要ります（無ければピンを描きません。
  ふつうの画像も同じです）。また、コマを 4096 × 4096 px までの 1 枚のテクスチャに並べ直すため、収まらないとき
  （例: 1024 × 1024 px のコマが 10 以上）は、警告を 1 回出して 1 コマ目で止めます。MaplatCore にはどちらの制限もありません。
- `icon` に書いた動く画像（GIF・APNG・WebP）は、今までどおり止まって出ます。動かすには、コマを 1 枚の画像に並べて
  `"sprite"` を使ってください。

### 提供元の申告の出典（MaplatCore だけ）

- `providerAttributions: { mapID: string; attributions: string[] }[]`（読み取り専用）
  - 表示中の現代の地図（前面・重ね地図・背面のベースマップ）ごとの、提供元の申告の出典です。
    返すのは次の 2 種類**だけ**です。
    - Google の地図の、Map Tiles API が返す表示範囲の著作権（地図に `attr` を書いても返します）。
    - `attr` の無い OpenLayers の `TileJSON` の source の、TileJSON に書かれた `attribution`（その値と同じものだけ）。
      TileJSON を提供元のサーバーから取った source では提供元の値に、アプリが `tileJSON` の項目で直接渡した
      source ではアプリが書いた値になります。
  - 返さないもの: ライブラリの既定値（OpenLayers の `OSM`・`StadiaMaps`・`BingMaps` などが持つ既定の出典）と、
    source を作るときに渡した `attributions`（`XYZ` の `attributions` や、`TileJSON` に作るときに渡した値）。
    地図の定義の `attr` も含みません（`getMapMeta` で取ります）。
  - 値は地図の右下の出典と同じ表から作ります。ただし `mapID` を持たない source（アプリが直接渡した source など）は
    載りません。値は狭い許可表（`sanitizeHtml(html, { profile: "iiif" })`）で洗った HTML です。申告の無い地図は
    載りません。地図の準備前は `[]` です。
  - 値が変わったときだけ（地図の切り替えで載る地図や値が変わった・申告が届いた・変わった）、要素から DOM の事象
    `attributionChanged` が出ます。detail は無く、ほかのイベントと同じく `bubbles: true`・`composed: false`・
    `cancelable: false` で、`target` は `<maplat-app>` の要素です。申告の無い地図どうしの切り替えでは出ません。
  - 層 A の契約の外にある MaplatCore の要素だけの読み取りです。他の実装の要素には無いことがあるので、
    有無を確かめてから使ってください。

    ```js
    const el = document.querySelector("maplat-app");
    if ("providerAttributions" in el) {
      const render = () => console.log(el.providerAttributions);
      el.addEventListener("attributionChanged", render);
      render();
    }
    ```

## イベント（`MAPLAT_APP_EVENTS`・`ELEMENT_OWN_EVENTS`）

すべて要素から出る DOM の `CustomEvent` で、`bubbles: true`・`composed: false`・
`cancelable: false` です。名前は `MaplatApp` クラスと同じなので、既存のリスナは名前を
変えずに移せます。detail の型は `@maplat/core/common` から export しています
（`MaplatAppEventDetailMap`・`MaplatAppEvent<K>`）。

| イベント | `detail` | 契機 |
|---|---|---|
| `lifecycle:setting-loaded`・`lifecycle:appdata-ready`・`lifecycle:ui-configure`・`lifecycle:core-dom-ready`・`lifecycle:ui-dom-ready`・`lifecycle:core-ready`・`lifecycle:ui-ready` | `{ phaseId, appData }` — クラスのイベントにある内部の `core`・`mapDivDocument`・`uiHookResults` は**載せない** | ライフサイクルの各段階（旧と同順） |
| `lifecycle:error` | `{ phaseId, error }` | `uiHooks` の hook が失敗した |
| `sourceLoaded` | `{ mapID: string \| null; usable: boolean }[]`（クラスは source オブジェクトの配列） | source の読み込み直後（落ちた source を含む） |
| `mapChanged` | `MapMeta`（`mapID`・`label`・`title`・`license` …。地図の設定に `iiif` 節があれば `iiif`） | 地図の切り替えの完了（`map-id` は書き戻し済み） |
| `changeViewpoint` | `Viewpoint`（`x`・`y`・`longitude`・`latitude`・`mercator_x`・`mercator_y`・`zoom`・`mercZoom`・`direction`・`rotation`） | 視点が変わった |
| `updateState` | `AppState`（= `Restore`） | 状態が変わった（間引きあり） |
| `outOfMap` | `{}` | 地図の範囲外へ出た |
| `poi_number` | `number` | 表示中の POI の数が変わった |
| `clickMarker` / `clickMarkers` | `MaplatPoi` / `MaplatPoi[]`（`clickMarkers` は直後に同期で出る。その点に重なる全マーカー） | マーカーのクリック |
| **新** `clickText` | `{ layer, id }` | 押せる文字（`clickable`）のクリック（機能名 `text-layer`。この点では `clickMap` 系は出ない） |
| `clickMap` / `clickMapXy` / `clickMapMerc` | `{ longitude, latitude }` / `[x, y]` / `[mx, my]` | 地図のクリック |
| `pointerMoveOnMapXy` / `pointerMoveOnMapMerc` | `[x, y]` / `[mx, my]` | ポインタの移動 |
| `gps_request` / `gps_result` / `gps_error` | なし / `{ lnglat, acc } \| { error }` / エラー名 | GPS |
| **新** `gpsEnabledChanged` | `{ enabled: boolean }` | `gpsEnabled` が変わった（内部の切り替えを含む） |
| **新** `moveStart` / `moveEnd` | `{}` / `Viewpoint \| null` | 視点の連続変化が始まった／止まって 150 ms たった |

MaplatCore-Pro は `modechange`・`viewchange` も出しますが、MaplatCore は出しません。
`clickText`（`{ layer, id }`・機能名 `text-layer`）は `LAYER_A_FEATURE_EVENTS` にあり、MaplatCore も出します
（[文字のレイヤー](#文字のレイヤー機能名-text-layer)）。

## `uiHooks`

`el.uiHooks`（または `appOption.uiHooks`）はクラスと同じ hook オブジェクト
（`onSettingLoaded` 〜 `onUiReady`）を受けます。要素の経路では hook の `context.core` **と**
`context.mapDivDocument` が**要素**になります（`MaplatApp` のインスタンスや入れ物の `div`
ではありません）。hook オブジェクトは書き換えません（hook の中の `this` は元のオブジェクト）
ので、同じオブジェクトをクラスの経路に渡せば、そちらでは `context.core` は `MaplatApp` のままです。

## POI テンプレートの記法

`poiTemplate`・`iconTemplate`（`<maplat-app>`・`MaplatApp`・設定ファイル・POI の層に与えるもの）は、
**@maplat/core 1.3.0** から Quyuan の `@c4h/quyuan/template` を通して
[Nunjucks](https://mozilla.github.io/nunjucks/templating.html) で評価します。1.2 までは lodash.template で
評価していました。その記法は**評価しません**（下の「旧い記法の検出」）。テンプレートの変数は POI の属性です。

| lodash.template（1.2 まで） | Nunjucks（1.3 から） | 注意 |
|---|---|---|
| `<%= name %>`（エスケープなし） | `{{ name \| safe }}` | 1.3 の `{{ name }}` は HTML エスケープする。HTML を出したいときだけ `\| safe`（UI 側の `sanitizeHtml` は従来どおり掛かる） |
| `<%- name %>`（HTML エスケープ） | `{{ name }}` | |
| `${name}`（ES の埋め込み。lodash は既定でこれも評価していた） | `{{ name }}` | |
| `<% if (a) { %>…<% } else { %>…<% } %>` | `{% if a %}…{% else %}…{% endif %}` | |
| `<% list.forEach(x => { %>…<%= x %>…<% }) %>` | `{% for x in list %}…{{ x }}…{% endfor %}` | |
| `!a`・`a && b`・`a \|\| b` | `not a`・`a and b`・`a or b` | |
| `typeof a === "string"` | `a is string` | `is number`・`is defined` も使える |
| `name.ja` | `name.ja`（同じ） | 無いキーは空文字 |
| `<% var x = …; %>` | `{% set x = … %}` | |
| `iconTemplate` の `"icon": "<%= url %>"` | `"icon": {{ url \| dump \| safe }}` | **`iconTemplate` は JSON を作る ∴ `dump`＋`safe` を勧める**。`"{{ url }}"` は `&`・`"`・`<` を含む URL を壊す |
| 任意の JS | フィルタ（`dump`・`lower`・`replace` など）で書く | JS は記法に無い。ただし Nunjucks はサンドボックスではなく抜け道がある ∴ 信頼できないテンプレートを評価しない（下の注意） |
| `<%`・`%>`・`${`…`}` を文字として出したい | `{% raw %}…{% endraw %}` で囲む | 囲まないと下の検出に当たり評価されない |
| （新規）POI の情報窓でスライダー | `<qy-swiper><qy-swiper-slide image-url="{{ … }}" image-type="image" caption="{{ … }}"></qy-swiper-slide></qy-swiper>` | 1.3 から。`sanitizeHtml` が許す属性だけ残る |

### 旧い記法の検出

テンプレートの文字列ごとに、評価の前に次を判定します。

```text
S      = テンプレートの文字列から {% raw %}…{% endraw %}・{% verbatim %}…{% endverbatim %} の中身を取り除いたもの
旧い記法 = S に /<%[\s\S]*?%>/ が当たる（<% %>・<%= %>・<%- %>）
         または S に /\$\{[^}]*\}/ が当たる（${ }）
```

- 旧い記法のテンプレートは**評価しません**（Nunjucks にも lodash にも渡しません）。そのテンプレートは
  無いものとして扱います: `poiTemplate` なら次の段（層・地図・アプリ）へ進み（その段の `poiStyle` も使いません）、
  `iconTemplate` なら同じ段の `icon` を使うか、無ければ次の段へ進みます。
- **1 回だけ** `console.warn` で、最初に見つかったテンプレート（先頭 80 文字）を知らせます。
- 評価できないテンプレート（記法の誤り、出力が JSON のオブジェクトにならない `iconTemplate`）も同じ扱いで、
  別の文面の `console.warn` を 1 回だけ出します。地図の描画は止まりません。
- 「1 回」は評価のコードの写しごとに数えます。下の `@maplat/core/template` も import するページでは、
  それぞれの警告が `@maplat/core` から 1 回、`@maplat/core/template` から 1 回出ることがあります。
- `<%`・`${` を文字として出したいときは、その部分を `{% raw %}…{% endraw %}` で囲みます
  （例: `{% raw %}<p>${price}</p>{% endraw %}`）。
- 検出に当たらないまま表示が変わる場合が 1 つだけあります: lodash の記法を含まず、`{{ }}`・`{% %}` を
  文字として書いていた旧いテンプレートは、1.3 から Nunjucks として評価されます。

**Nunjucks はサンドボックスではありません。** 値（POI の名前・説明など）から `{{ }}` を通してコードを
注入することはできませんが、テンプレートの文字列そのものを第三者が書ける構成では、引き続きページの権限で
コードが動きえます。信頼できない POI・地図のデータのテンプレートは使わないでください。

<a id="content-security-policy"></a>
**Content Security Policy（CSP）。** Nunjucks はテンプレートを `new Function` で関数にするので、ページの
`script-src` に `'unsafe-eval'` が要ります。これを許さない CSP のページでは関数にできず、そのテンプレートは
評価できないテンプレートと同じ扱いになります（上: `console.warn` を 1 回出し、次の段へ進む）。地図は動きますが、
`poiTemplate`・`iconTemplate` から作る情報窓・アイコンは出ません。どちらも使わないページでは
`'unsafe-eval'` は要りません。

### 情報窓のスライダー

**@maplat/core 1.3.0** から、`sanitizeHtml` がテンプレートの出力で 2 つの要素を残すので、
`poiTemplate` でマルチメディアのスライダー（[Quyuan](https://github.com/code4history/Quyuan)）を出せる:

```html
<qy-swiper has-thumb>
  {% for m in media %}
  <qy-swiper-slide image-url="{{ m.url }}" image-type="image" caption="{{ m.caption }}"></qy-swiper-slide>
  {% endfor %}
</qy-swiper>
```

| 要素 | 残る属性 | 値の検査 |
|---|---|---|
| `<qy-swiper>` | `has-thumb`・`autoplay` | 真偽値: 値は捨てる（`has-thumb=""`） |
| `<qy-swiper-slide>` | `image-url`・`thumbnail-url`・`material-url` | URL: 相対パス・`/…`・`//…`・`http(s):` だけ。値に引用符・バッククォート・`<`・`>`・空白があれば落とす |
| | `caption` | テキストにする（値の中の HTML を取り除く。文字参照で書いた HTML も取り除く） |
| | `image-type` | `image`・`panorama`・`youtube`・`video`・`3dmodel`・`gaussian` のどれか。ほかは落とす |
| | `camera-position`・`camera-target` | 数をコンマで並べた形（`0,0,1`）。ほかは落とす |
| | `show-texture` | `true` か `false`。ほかは落とす（テクスチャは表示のまま）。テクスチャを消すには `false` と書く（`0`・`no`・`False` は落ちる） |
| | `fit-to-container`・`debug-mode` | 真偽値: 値は捨てる |

- POI の `media` と同じ検査である。この 2 つの要素の上のほかの属性（`class`・`style`・`on*` など）は
  落とし、これらの属性名をほかの要素には残さない。
- **テンプレートの真偽値の属性は、値によらず「あれば真」**: `fit-to-container="false"` も真になる
  （HTML と要素の読み方に合わせた）。POI の `media` では、真偽値の鍵は値が truthy のときだけ書き出す。
- `cc-swiper`・`cc-swiper-slide`・`qy-viewer`・`cc-viewer` は使えない（要素は落ち、中の文字は残る）。
  `qy-swiper`・`qy-swiper-slide` を使うこと。
- スライダーの表示には、要素を登録する **@maplat/ui 1.3 以降**が要る。@maplat/core 自身は登録しない。

## 範囲外の POI

前面の地図の範囲の外にある POI も、置き場所があれば描きます。判定は `setMarker` と同じです:
メルカトルの `coordinates` か経緯度で与えた POI は、前面の地図がその地点を自分の座標に
写せないとき範囲外、画素の `x`・`y` で与えた POI は範囲外では描きません（メルカトルの
位置が分からないため）。

| 前面 | 範囲内 | 範囲外 |
|---|---|---|
| 古地図（背面の地図 `backMap` がある） | 前面の `marker` 層 | 背面の `marker` 層にメルカトルの座標で |
| TMS・`envelope` を持つ基本地図 | 前面の `marker` 層 | 前面の `marker` 層にメルカトルの座標で（前面の座標がメルカトル） |
| 古地図で `overlay="false"`（背面が無い） | 前面 | 描かない |
| `hide-outside-pois` が真 | 前面 | 描かない |

範囲外の POI の見た目は範囲内と同じです（同じアイコンの決め方 `createIconSet`・選択中は
`selectedIcon`・既定のピン）。マーカーの層の入れ替えは 1 回で行うので、地図を切り替える
途中で前面と背面の片方だけが空になる時間はありません。

**背面のピンを押すとき。** クリックはまず前面を今までどおり見ます。そこで当たらず、背面の
地図があり、押した点が古地図の紙の外（その点について `insideCheckSysCoord` が偽）のとき
だけ、背面の `marker` 層も見ます。当たれば前面と同じ形の `clickMarker`（先頭の POI）・
`clickMarkers`（全部）で終わります。どちらでも当たらなければ、今までどおり `clickMapXy`・
`clickMapMerc`・`clickMap` で終わります。紙が覆っている点では、透過度によらず背面のピンは
押せません。マウスのカーソルも同じ順・同じ条件で見ます。

<a id="coordinates-outside-the-paper"></a>
**紙の外の座標。** 同じ条件（背面の地図があり、古地図の紙の外の点）では、`clickMapMerc`・
`clickMap`・`pointerMoveOnMapMerc` と `clientPointToLngLat` は、前面の変換を紙の外へ延ばした地点ではなく、その点に
背面の地図が見せている地点を返します。`lngLatToClientPoint` も紙の外の地点を背面で測るので、
2 つのメソッドは紙の外でも互いの逆になります。`clickMapXy`・`pointerMoveOnMapXy` は前面の
座標のままです。背面の画素が座標にならないときは、クリックは `clickMapXy` だけを出し
（`clickMapMerc`・`clickMap` は出ません）、ポインタの移動は `pointerMoveOnMapXy` だけを出し、
`clientPointToLngLat` は `null` を返します。背面の
無い古地図（`overlay: false`）と、前面がメルカトルの地図（TMS・基本地図）では、どれも従来
どおり前面で求めます。紙の縁の近くでは背面と古地図が完全には重ならないため、紙のすぐ外の点が、
紙の上の別の所にも描かれている地点を返すことがあります。そのとき `lngLatToClientPoint` は
紙の上のその点を返します。`getViewExtent` の 4 隅は従来どおり前面の変換で求めます。

**範囲外の POI を選んでいる間。** `selectMarker(id)` は、ピンが紙の外にあっても地図の中心を
そのピンへ寄せます。その POI を選んでいる間は地図を紙の内側へ引き戻さないので、中心は紙の
外に居られます。`unselectMarker()` で選択を外すと、その処理の直後に中心が紙の内側の
いちばん近い点へ戻ります。範囲外の POI を選んでいる間は、GPS の位置が届いても中心は
動きません。地図を切り替えると、選択は切り替え先の地図に合わせて決まります: 切り替え先に
その POI が無ければ選択を外して中心を紙の内側へ引き戻し、範囲内になったなら普通の選択と
して続け、まだ範囲外なら中心をそのピンに据えたままにします（`outOfMap` は出しません）。
範囲内の POI の扱いは今までどおりです。

`hide-outside-pois` は描画を止めます。ほかの真偽値の属性と同じ読み方で（[属性の値の解釈](#属性の値の解釈)）、
起動後にも変えられ、変えるとマーカーを描き直します。旧 `appOption.hideOutsidePois` と同じ
フィールドに書きます。

## `@maplat/core/common` — 別の実装のための共通の土台

画像の配信と書誌の関数（`iiifTileUrl`・`mapMetaIiif` など）の全一覧は、
[IIIF 関数](maplat-core.ja.md#maplatcorecommon-の-iiif-関数) を参照してください。

`@maplat/core/common`（`dist/maplat_core_common.js`）は地図エンジンに依らない部分を集めた
入口です。OpenLayers もタイルキャッシュも import せず、要素も登録しません。層 A の別の実装や、
`<maplat-app>` の上の層 B の要素を書くときに使います。

- 名前の表: `MAPLAT_APP_TAG`・`MAPLAT_APP_EVENTS`・`ELEMENT_OWN_EVENTS`・`LIFECYCLE_PHASES`・
  `MAPLAT_APP_METHODS`・`ELEMENT_OWN_METHODS`・`LAYER_A_FEATURE_METHODS`（機能つきのメソッドの全部）・
  `LAYER_A_PRO_METHODS`（そのうち Pro 固有の分）・`LAYER_A_PRO_EVENTS`・`LAYER_A_FEATURE_EVENTS`（機能つきの
  イベントの全部。`clickText` を含む）・
  `LAYER_A_STATE_PROPERTIES`・`ELEMENT_ATTRIBUTES`・`ELEMENT_PROPERTIES`・`LAYER_A_PRO_ATTRIBUTES`・
  `LAYER_A_PRO_PROPERTIES`・`ELEMENT_STARTUP_KEYS`・`APP_OPTION_ALIASES`・`LAYER_A_FEATURES` /
  `LAYER_A_FEATURE_NAMES` / `featuresOf(implementation)`、層 B の表
  `MAPLAT_UI_TAG`・`MAPLAT_UI_ATTRIBUTES`・`MAPLAT_UI_EVENTS`・`MAPLAT_UI_METHODS`。
- 値の補助: `parseAttributeValue`・`formatAttributeValue`・`propToAttributeName`・
  `attributeToPropName`・`unsupportedKeyMessage`。
- 型: `MaplatAppElement`・`MaplatUiElement`・`Viewpoint`・`MapMeta`・`MapListItem`・
  `Restore` / `AppState`・`EnvelopeSpec`・`MaplatPoi`・`PoiLayer`・`MaplatAppEventDetailMap`・
  文字のレイヤーの型（`TextLayerSpec`・`TextLayerItem`・`TextLayerInfo`・`TextClickDetail`・
  `MaplatAppTextLayerMethods`）と表（`TEXT_LAYER_LIMITS`・`TEXT_LAYER_STYLE`・`TEXT_LAYER_FONT_STACKS`・
  `normalizeTextLayerSpec` など）・
  プラグイン宣言と context の型（`PluginManifest`・`PluginKind`・`PluginSlotName`・
  `PluginCommandPlace`・`PluginCommand`・`EditorContributions`・`EditorActionDeclaration`・
  `EditorSourceDeclaration`・`EditorPanelDeclaration`・`EditorPanelContributions`・
  `CorePluginContext`・`UiPluginContext`・`PluginContext`・
  `MaplatPluginElement`）…と型ガード（`isViewpoint`・`isMapMeta`・`isMapListItem`・
  `isMaplatPoi`・`isPoiLayer`・`isSourceLoadedDetail`・`isLifecycleDetail`・`isLngLat`）。
- 要素の殻: `MaplatAppElementBase`（抽象クラス）・`defineMaplatAppElementOnce(ctor, tagName?, label?)`・
  `injectMaplatAppStyle(document)`、型 `LayerAImplementation`・`ElementStartupConfig`・
  `RuntimeValueResolver`・`MaplatAppElementProSettings`。
- 補助関数。`@maplat/core` からも export しているもの: `sanitizeHtml`・`escapeAttr`・
  `toPlainText`・`buildSlideAttrs`・`createElement`・`assets`。`@maplat/core/common` だけが
  export するもの: `normalizeArg`・`META_KEYS`・`META_KEYS_OPTION`。

`@maplat/core/element` 自身は、要素のクラス `MaplatAppElement`・`defineMaplatAppElement(tagName?)`
（別のタグ名で登録する。既定のタグは import で登録済み）・要素が使う上記の名前の表・非推奨の
型の別名 `MaplatViewpoint` / `MaplatMapListItem`（`@maplat/core/common` の `Viewpoint` /
`MapListItem` を使う）を export しています。

層 A の実装は `MaplatAppElementBase` を継承します。基底クラスが属性・プロパティの表、作成と
破棄、イベントの出し直し、起動時キーの固定、46 の委譲メソッドを持っているので、派生クラスは
`implementation`・`version`・`features()`・`createImplementation(config)`（`MaplatApp` と同じ形の
オブジェクト＝`waitReady`・`addEventListener`・`removeEventListener`・委譲メソッド・`appData`・
`stateBuffer` …を返す）・`listMaps`・`setEnvelopes`・`getMapEnvelope`・`getViewExtent`・`zoomBy`・
`getDefaultPinIcon` を与え、必要なら hook（`applyRuntimeChanges`・`convertEventDetail`・
`onImplementationReady`・`disposeImplementation`・`applyDomKeys` …）を上書きします。登録は
`defineMaplatAppElementOnce(MyElement, "maplat-app", "my package")` で行います。

## `@maplat/core/template` — POI テンプレートの評価

`@maplat/core/template`（`dist/maplat_core_template.js`）は POI テンプレート（`poiTemplate`・`iconTemplate`。
Nunjucks で評価する。上の「POI テンプレートの記法」）を評価する関数の入口です。
`applyPoiTemplates(poi, ...ancestors)`・`createIconSet(poi, ...ancestors)`・`createHtmlFromTemplate(poi, ...ancestors)` と、
型 `PoiTemplateLevel`（テンプレートを持ちうる段）・`PoiTemplateFields`（補うキー）を export します。地図エンジンを
import せず、何も登録しません。Nunjucks（Quyuan の `@c4h/quyuan/template`）を同梱するので、`@maplat/core/common`
には入れず別の入口にしています（`@maplat/core/element` は common を import するので、common に入れると
`@maplat/core` の中の分と合わせて Nunjucks が 2 重に載ります）。

- **同じ実装の、別の写しです。** `MaplatApp` がマーカーの描画と `getMarker` に使うのと同じソースから作るので、
  `@maplat/core` の版が同じなら、別の実装がこれを呼んでも同じ設定ファイルで同じ結果になります。ただし実行時には、
  `dist/maplat_core_template.js` は `dist/maplat_core.js` とは別に、そのコードと Nunjucks の写しを持ちます。
  `@maplat/core` の中の関数と同じオブジェクトではなく、両方を読み込むページでは Nunjucks が 2 重に載ります。
  これは `@maplat/core/template` を import する実装だけの話で、`@maplat/core/element`・`@maplat/core/common` は
  Nunjucks を含みません。2 つの写しが同じに評価するよう、`@maplat/core` は 1 つの版にそろえてください。
- `ancestors` は近い段から順に渡します（POI のレイヤー → 地図 → アプリ）。段から読むのは `poiTemplate`・`poiStyle`・
  `iconTemplate`・`icon`・`selectedIcon` だけです。html は使えるテンプレートの無い段を飛ばし、アイコンは `iconTemplate` が無くても同じ段の `icon` を使います。POI 自身の `icon`・`html` が勝ちます。
- `applyPoiTemplates`・`createIconSet` は複製を返し、渡した POI を書き換えません。`createHtmlFromTemplate` は
  渡したオブジェクトに `html`・`poiStyle` を書き込み、そのオブジェクトを返します。
- 3 つとも POI のキーの名前を確かめます（`normalizeArg`）。0.x の旧い名前のキー（snake_case）（`selected_icon`・`namespace_id`・
  `poi_template` など）が残っている POI では、新しい名前を示す `Error` を投げます。キーの名前は書き換えません。
  `ancestors` のキーは確かめません。
- 旧い記法のテンプレート・評価できないテンプレートの警告は、写しごとに 1 回です（「POI テンプレートの記法」）。
- テンプレートはページの権限で評価されるので（Nunjucks はサンドボックスではない）、設定ファイルと同じ信頼の扱いです。

## `@maplat/core/about` — 「この地図について」

アプリの設定に、紹介の本文と案内のリンクを `about` として書けます。どちらも省けます。短い紹介文は、
今までどおり `description` に書きます。`<maplat-app>` 自身は何も出しません（見せるのは UI の側です）。

```json
{
  "appName": { "ja": "見本町古地図", "en": "Sample Town Old Maps" },
  "lang": "ja",
  "description": "見本町の古地図を、いまの地図と重ねて歩けます。",
  "about": {
    "body": { "ja": "## 収めた地図\n\n- 城下絵図\n- 市街図\n\n![城下絵図](imgs/castle.jpg)" },
    "links": [{ "label": { "ja": "問い合わせ", "en": "Contact" }, "url": "mailto:info@example.com" }]
  }
}
```

`body` と `label` は、文字列か、言語ごとの文字列です。見せる言語の値が無ければ、設定の `lang` → `en` →
最初の値の順に使います。`url` は 1 つの文字列です。

本文は Markdown の一部だけを読みます。

| 書き方 | 出る物 |
| --- | --- |
| `## 見出し`・`### 小見出し` | 見出し |
| 空の行で区切った文 | 段落。中の改行は残る |
| `- 項目` | 箇条書き（入れ子は無い） |
| `[文字](行き先)` | リンク |
| `![説明](画像)` | 画像 |

ほかの記号（`#`・`**`・番号つきの箇条書きなど）と HTML は、書いた文字のまま出ます。リンクの行き先は
`http:`・`https:`・`mailto:`・`tel:` と相対の URL だけです（`//` で始まる URL は使えません）。画像は、
オフラインでも出るように、相対の URL（アプリと一緒に配る物）だけです。使えない行き先では、文字だけが残ります。
行き先の中に空白は書けません（`%20` と書きます）。リンクと画像は 1 行の中に書き、入れ子にはできません
（画像をリンクにする書き方は無い）。

`@maplat/core/about`（`dist/maplat_core_about.js`）は、これを読んで HTML にする関数だけの入口です。何も
import せず、DOM も使わないので、ブラウザのほか、Node の道具やサーバーでも動きます。`@maplat/core/common`
からも同じ関数が出ます。

```js
import { resolveAbout, renderAboutHtml } from "@maplat/core/about";

const about = resolveAbout(setting, { lang: "ja" }); // 本文もリンクも無ければ null
if (about) page.innerHTML = renderAboutHtml(about);
```

| 関数 | 働き |
| --- | --- |
| `resolveAbout(appData, { lang?, resolveImage? })` | 1 つの言語に決めた `{ title, description, body, links }`。本文も使えるリンクも無ければ `null`（`description` だけでも `null`）。`resolveImage(src)` は画像の書いた値を URL に替える（`undefined` を返すと上の決まりで読む。返した値は検査せずに使うので、自分で作った URL だけを返すこと） |
| `renderAboutHtml(about, { titleLevel?, newTab? })` | HTML の文字列。値はすべてエスケープ済み。`titleLevel` は題の見出しの段（既定 1。0 なら題を出さない）、`newTab` はリンクを新しいタブで開くか（既定 `true`）。class は `about-title`・`about-description`・`about-links` |
| `parseAboutBody(text, { resolveImage? })` | 本文だけを読む（`AboutBlock[]`） |
| `mapAboutImages(text, replace)` | 本文の画像の行き先だけを `replace(src)` の値に替えた文（`undefined` を返すとそのまま）。リンクとふつうの文字は触らない。画像を別の置き場へ移す道具のためのもの |
| `safeAboutLink(url)`・`safeAboutImage(url)` | 上の決まりを通れば値、通らなければ `undefined` |

`renderAboutHtml` に渡すのは `resolveAbout` の結果だけにしてください。文字はエスケープしますが、行き先は
確かめ直しません。保存しておいた値や外から来た値は、元の設定を `resolveAbout` に通し直します。

本文は 1 言語あたり `ABOUT_BODY_MAX`（50,000 字）まで、`about.links` は `ABOUT_LINKS_MAX`（100 件）まで読みます
（本文の中のリンクは数えません）。`[文字]` は 500 字、行き先は 2,048 字までです。

## `@maplat/core/conformance` — 層 A の適合テスト

`@maplat/core/conformance`（`dist/maplat_core_conformance.js`）は、層 A の共通のテスト群を
**どの** `<maplat-app>` 実装にも公開面だけを通して流す道具と、地図を持たない模擬の実装
（層 B の要素のテスト用）を提供します。

- `runLayerAConformance(options, { describe, it })`
  - テストランナー（Vitest・Jest など）にテストを登録します。
- `runLayerAConformanceInPage(options, onResult?): Promise<ConformanceResult[]>`
  - ページの中で（ブラウザのテストで）流し、`{ group, name, ok, error?, ms }[]` を返します。
- `createLayerAConformanceCases(options): ConformanceCase[]`
  - 生のテスト（`{ group, name, run() }`）。他のランナー向け。
- `options: LayerAConformanceOptions`
  - `implementation`（期待する値）・`register`（要素を登録する関数。複数回呼ばれる）・
    `fixture: { attributes?, properties?, initialMapId, otherMapId, envelopeMapId? }`、任意の
    `tagName`・`expectedFeatures`・`capabilities: { layout? }`・`timeout`。
    `supports("text-layer")` が真の実装には、`clickText` の検査を必ず当てます（実ブラウザの `layout: true` のとき）。
- `ConformanceError`
  - 失敗したテストが投げるエラー。
- 模擬の層 A: `defineMockMaplatApp(tagName?, options?)`・`createMockMaplatAppClass(options?)`・
  `getMockLayerAController(el)`・`getMockExtraAttributions(el)`・`MockLayerAApp`、型 `MockSource`・
  `MockLayerAOptions`（`{ implementation?, version?, features? }`）。模擬は、`features` で真にした機能の
  機能つきのメソッドだけを定義します（`attribution-extras` が真なら `setExtraAttributions`。受けた値は
  `getMockExtraAttributions(el)` が `owner` ごとに返します。`text-layer` が真なら文字のレイヤーの 5 つの
  メソッドを持ち、`clickText` も出します）。

```typescript
import { describe, it } from 'vitest';
import { runLayerAConformance } from '@maplat/core/conformance';

runLayerAConformance(
  {
    implementation: 'core',
    register: () => import('@maplat/core/element'),
    fixture: { attributes: { 'app-id': 'morioka' }, initialMapId: 'morioka_ndl', otherMapId: 'morioka' },
  },
  { describe, it },
);
```

## `MaplatApp` クラスとの関係

1.x の `@maplat/core` は `MaplatApp` クラスと要素の両方を公開し、実装は 1 つです。クラスは
引き続き使えます。この版でクラスに入った変更は (1) 起動時だけ効くフィールド（`appid`・
`enableCache`・`noRotate`・`alwaysGpsOn`・`overlay`・`googleApiKey`・`restoreSession`・
`initialRestore`・`uiHooks` など）への構築後の代入は警告して無視する、(2) 設定ファイルの機能系
キーを読むと廃止の警告を出す、の 2 つです。また `appOption.div` に要素を渡せるようになり、
`appOption.restoreExtensionKeys` を受けます。クラスは非推奨で、**次のメジャー版（2.0）で
閉じ**、要素の API だけが残ります。MaplatCore-Pro は要素の API だけを提供します。

| `MaplatApp` クラス | `<maplat-app>` |
|---|---|
| `new MaplatApp({ div, appid, … })` / `MaplatApp.createObject(option)` | `<maplat-app app-id="…">`＋属性・プロパティ。`await el.ready` |
| `app.waitReady` | `el.ready` |
| `appOption.div` | 要素そのもの |
| `app.addEventListener(name, fn)`（OpenLayers の `EventTarget`） | `el.addEventListener(name, fn)`（DOM。同じ名前） |
| `app.remove()` | 要素を DOM から外す |
| `app.appData`（書ける） / `app.stateBuffer` / `app.initialRestore` | `el.appData`（凍結） / `el.state` / `el.initialRestore` |
| `app.from.mapID` / `app.cacheHash` / `app.mapObject` | `el.currentMapId` / `el.listMaps()` / 要素固有のメソッド |
| `appOption.uiHooks`（`context.core` は `MaplatApp`） | `el.uiHooks`（`context.core` は要素） |
| `sourceLoaded` の detail: source オブジェクトの配列 | `{ mapID, usable }[]` |
| 起動時だけ効くフィールドへの構築後の代入: 警告して無視 | 同じ（属性でもプロパティでも） |
| 設定ファイルの機能系キー: 読む（廃止の警告つき） | 読まない（警告つき） |
