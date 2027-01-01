# `<maplat-app>` element API signatures

> Release-dependent signatures for the `<maplat-app>` Custom Element of
> `@maplat/core`.
> The release these signatures track is listed in the release block of the
> [README](../../README.md#quick-start).
> For the `MaplatApp` class see [`maplat-core.md`](maplat-core.md).
> For the conceptual guide see the
> [Wiki API-Reference](https://github.com/code4history/MaplatCore/wiki/API-Reference).

`<maplat-app>` is the element form of the Maplat map ("layer A"). It is the
common entry point shared by MaplatCore (`implementation: "core"`) and the
commercial MaplatCore-Pro (`implementation: "core-pro"`): a page or a UI layer
written against the element runs on either implementation. The viewer element
`<maplat-ui>` of `@maplat/ui` is built on this surface.

The `MaplatApp` class is deprecated and remains available in the 1.x releases
(it closes in the next major version, 2.0); the two changes made to it are
listed in [Relationship to the `MaplatApp` class](#relationship-to-the-maplatapp-class).

## Getting started

```typescript
import 'ol/ol.css';               // REQUIRED: OpenLayers CSS
import '@maplat/core/element';    // registers <maplat-app> (side effect)
```

```html
<!-- reads the setting file apps/morioka.json -->
<maplat-app app-id="morioka"></maplat-app>

<script type="module">
  const el = document.querySelector('maplat-app');
  await el.ready;
  el.addEventListener('mapChanged', (e) => console.log(e.detail.mapID));
  el.addMarker({ lnglat: [141.152, 39.7006], name: 'Morioka Castle' }, 'main');
</script>
```

- `@maplat/core/element` is an ES module entry (`dist/maplat_core_element.js`).
  It imports `@maplat/core` and `@maplat/core/common`, so it needs a bundler or
  an import map, and the `ol` peer dependency. There is no UMD build of the
  element.
- The element is the map container itself (the role of `appOption.div`). It
  renders into its **light DOM**; the children are owned by the element — do not
  modify them. Default style:
  `:where(maplat-app){display:block;position:relative;overflow:hidden;height:400px}`
  (`:where()` has zero specificity, so any page CSS wins).
- The map is created when the element is connected and at least one of
  `app-id`, `app-src`, `setting` or `appOption` is given. Keys set in the same
  task as the connection are all taken into account.
- Removing the element from the document disposes the map (the former
  `remove()`). Moving it within the same task (detach and re-attach before the
  next microtask) does not dispose it. `el.remove()` is the standard
  `HTMLElement.remove()`. To switch to another app, replace the element.
- If another implementation has already registered `<maplat-app>`, the import
  does not redefine it and warns
  (`<maplat-app> is already defined by another implementation; …`).
- TypeScript: `import type { MaplatAppElement } from '@maplat/core/element'`
  (also exported from `@maplat/core/common`). `HTMLElementTagNameMap` is
  augmented, so `document.querySelector('maplat-app')` is typed.

## Attributes and properties

Every attribute has a camelCase property that reads and writes the **same
value** (the last write wins). Precedence when the same key is given in several
places:

```
property / attribute  >  the same key in appOption  >  setting file  >  default
```

"Given" is decided by `undefined` (`false`, `0` and `""` are given values).
Assigning `null` to a property resets the key (and removes the attribute).

### Attribute values

| Kind | Attribute string → value | Property → attribute |
|---|---|---|
| boolean | **attribute absent = unspecified**; `""`, `"true"` or the attribute's own name = `true`; `"false"` = `false`; anything else warns and is unspecified | `true` → `attr=""`; `false` → `attr="false"`; `null` → attribute removed |
| number | `Number(s)`; `""` is unspecified; `NaN` warns and is unspecified | `String(n)` |
| string | as is; `""` is unspecified | as is |

Boolean attributes are interpreted by **value**, not by presence, so that a
setting-file value can be cancelled from HTML (`north-up="false"`). Writing
`<maplat-app north-up>` still means `true`.

### Attribute-backed keys

"Startup" keys are fixed once the map is created (see
[Startup-only keys](#startup-only-keys)).

| Attribute | Property | Type | Startup | Change after startup | Legacy `appOption` |
|---|---|---|---|---|---|
| `app-id` | `appId` | string | yes | — | `appid` (default `"sample"`) |
| `app-src` | `appSrc` | string | yes | — (URL of the setting file; default `apps/${appId}.json`) | — |
| `map-id` | `mapId` | string | no | `changeMap(mapId)`. An unusable id warns and the attribute is reverted to the current map. **Written back** when the map changes | `restore.mapID` |
| `transparency` | `transparency` | number (0–100) | no | `setTransparency(n)`. **Written back** (once per frame) when the transparency changes | `restore.transparency` |
| `no-rotate` | `noRotate` | boolean | yes | — | `noRotate` |
| `north-up` | `northUp` | boolean | no | Takes effect from the next viewpoint operation (`goHome`, `setViewpoint`) | `northUp` |
| `home-margin-pixels` | `homeMarginPixels` | number | no | From the next `goHome` (default 50; `0` is valid) | `homeMarginPixels` |
| `always-gps-on` | `alwaysGpsOn` | boolean | yes | — | `alwaysGpsOn` |
| `fake` | `fake` | boolean | yes | — | `fake` |
| `enable-cache` | `enableCache` | boolean | yes | — | `enableCache` |
| `restore-session` | `restoreSession` | boolean | yes | — | `restoreSession` |
| `overlay` | `overlay` | boolean | yes | — | `overlay` |
| `debug` | `debug` | boolean | no | Changes the log level | `debug` |
| `icon` / `selected-icon` | `icon` / `selectedIcon` | string | no | Redraws the markers | `icon` / `selectedIcon` |
| `no-center-marker` | `noCenterMarker` | boolean | no | Hides the centre marker. Applied to the DOM immediately (does not wait for `ready`) | — |
| `center-marker-src` | `centerMarkerSrc` | string | no | Replaces the centre-marker image (class `maplat-center-marker--custom` is added). Applied immediately | — |
| `hide-outside-pois` | `hideOutsidePois` | boolean | no | Redraws the markers without the POIs outside the map (see [POIs outside the map](#pois-outside-the-map)) | `hideOutsidePois` |
| `display-mode` | `displayMode` | string | — | **MaplatCore-Pro only** (`supports("display-mode")`). MaplatCore warns once per key (`<maplat-app>: ignored unsupported attribute "display-mode"`) and ignores it; the property reads `undefined` | — |

**Trust boundary of `app-src` and `app-id`.** These attributes choose the setting file, so the page author is responsible for their values. Treat a setting file as untrusted content unless you control it: it decides which map sources are loaded, and its `poiTemplate` and `iconTemplate` are evaluated as Nunjucks templates, which are not a sandbox. Do not copy a value that a visitor controls, such as a URL query parameter, straight into `app-src` or `app-id`. If a page has to choose from such a value, map it to a fixed list of setting files. The same applies when you pass the content directly instead of a file: an object given to the `setting` property, and a string given to the `poiTemplate` or `iconTemplate` property (or as the same keys of `appOption`), are trusted in the same way as a setting file you control, so do not build them from data you do not control.

### Property-only keys

| Property | Type | Startup | Change after startup | Legacy `appOption` |
|---|---|---|---|---|
| `setting` | object | yes | — (the setting-file content itself; when given the file is not fetched) | `setting` |
| `restore` | `Restore` | yes | — | `restore` |
| `restoreExtensionKeys` | `string[]` | yes | — (extension keys to restore from `localStorage` with `restoreSession`) | `restoreExtensionKeys` (new in this release) |
| `googleApiKey` | string | yes | — (keys are property-only; never attributes) | `googleApiKey` |
| `mapboxToken` | string | yes | — | `mapboxToken` |
| `maplibregl` / `mapboxgl` | library object | yes | — (default `window.maplibregl` / `window.mapboxgl`) | same |
| `uiHooks` | object | yes | — (see [`uiHooks`](#uihooks)) | `uiHooks` |
| `appOption` | object | yes | — (migration entry; see below) | the whole object |
| `poiTemplate` / `poiStyle` / `iconTemplate` | string | no | Redraws the markers | same |

Removing a runtime attribute (or assigning `null`) after startup returns the
key to the next source: the same key in `appOption`, then (for the template
keys) the setting file, then the default. Two exceptions: removing `map-id`
leaves the displayed map as it is, and removing `transparency` sets the
transparency to 0.

### Startup-only keys

`appId`, `appSrc`, `setting`, `noRotate`, `alwaysGpsOn`, `fake`, `enableCache`,
`restoreSession`, `overlay`, `googleApiKey`, `mapboxToken`, `maplibregl`,
`mapboxgl`, `uiHooks`, `restore`, `restoreExtensionKeys`, `appOption`
(`ELEMENT_STARTUP_KEYS` of `@maplat/core/common`).

Once the map is created, changing one of these — by attribute or by property —
is **ignored with a warning**, once per key:

```
<maplat-app>: attribute "app-id" is fixed at startup and cannot be changed after the map is created; the change was ignored.
```

The property keeps returning the value that was used at startup. The map is
not re-created; to change an app, replace the element. When the element is
removed and re-attached, the keys are read again.

### Attribute write-back

State that changes through the map itself (a UI, a method call, a restored
state) is written back to the attribute **for keys that have one**:
`map-id` (on every `mapChanged`, before the event is dispatched, so a listener
can read `el.mapId`), `transparency` (coalesced to once per animation frame;
written as `transparency="0"` at startup) and, on MaplatCore-Pro,
`display-mode`. A write-back is not treated as an attribute change (no loop),
and a pending change made by the page wins over it. The viewpoint and the GPS
state have no attribute; read them with the properties and events below.

### Setting-file keys the element does not read

The setting file holds **content** (`sources`, `pois`, `homePosition`,
`defaultZoom`, `appName`, `lang`, `splash`, `poiTemplate`, `poiStyle`,
`iconTemplate`, …). **Presentation (feature) keys** are given to the element,
not to the setting file. The element does not read `noRotate`, `northUp`,
`homeMarginPixels`, `tapDuration`, `tapUIVanish` or `controls` from the setting
file; a file that still has one gets one warning per key:

```
<maplat-app>: the setting file key "northUp" is a presentation (feature) setting and is ignored; give it as an attribute or property of the element instead.
```

`fakeGps` / `fakeRadius` are not read either (silently; the fake GPS is decided
by `fake` alone).

The setting-file keys `minZoom` / `maxZoom` (the global zoom range) will also be
removed in the next major version (2.0). A file that still has one gets one
warning per key; in this version they still work as before: under
`zoomRestriction` they are written into the `minZoom` / `maxZoom` of WMTS-style
sources that do not have their own (the display is unchanged). To migrate, if
you use `zoomRestriction`, write those values in each source's own per-layer
settings. If you do not use `zoomRestriction`, the global values were never
used, so just delete the two keys (adding them to a source would change that
source's tile zoom range).
A bundled base map written as a string (`"gsi"`, `"osm"`, ...) takes the values
in object form. The object form first tries your own `maps/<mapID>.json` (as it
always has) and lays the keys you wrote over the bundled definition only when
that file cannot be loaded (this costs one extra request for
`maps/<mapID>.json`). An entry with `settingFile` or `maptype` is treated as
your own definition and never looks at the bundled one:

```json
"sources": [
  { "mapID": "my_tms_map", "minZoom": 10, "maxZoom": 18 },
  { "mapID": "gsi", "minZoom": 10 },
  { "mapID": "osm", "minZoom": 10 }
]
```

The `MaplatApp` class still reads these keys from the setting file but warns
that this is deprecated and will be removed in the next major version (2.0).

### `appOption` (migration entry)

`el.appOption = { … }` accepts a whole legacy `appOption` object. `appId` is
accepted as an alias of `appid` and `tapUiVanish` of `tapUIVanish`. Its keys
are weaker than the individual attributes and properties; `div` is replaced by
the element itself. One exception: `appOption.setting` (the setting-file
content) is stronger than the `app-src` attribute, because the order of the
setting-file sources is `setting` > `app-src` > `apps/${appId}.json`. The
entry closes in the next major version (2.0). Keys that begin with `__` are
internal to Maplat — do not use them.

## State (read-only properties)

- `ready: Promise<void>`
  - Resolves when the map is ready. Rejects if the map cannot be created (for
    example `app-src` fails to load:
    `<maplat-app>: failed to load <url> (<status>)`). Only re-placing the
    element yields a new Promise.
- `implementation: "core" | "core-pro"`
  - The implementation name (`"core"` for this package). Use it for logs and
    reports; branch on `supports()` instead.
- `version: string`
  - The implementation's version (`@maplat/core`'s version).
- `appData: Readonly<object> | null`
  - The setting-file content (a frozen shallow copy). Readable from
    `lifecycle:appdata-ready`; `null` before.
- `initialRestore: Readonly<Restore>`
  - The restore values used at startup (`restore`, `map-id`, `transparency`,
    `localStorage` with `restore-session`).
- `state: Readonly<Restore>`
  - The current state (a copy of the former `stateBuffer`). Changes are
    reported by `updateState`.
- `currentMapId: string | null`
  - The mapID of the displayed map.
- `viewpoint: Viewpoint | null`
  - The current viewpoint (the detail of the last `changeViewpoint`).
- `gpsEnabled: boolean`
  - Whether GPS tracking is on (same as `getGPSEnabled()`).

## Methods

### Delegated methods (`MAPLAT_APP_METHODS`)

The 46 public methods of `MaplatApp` exist on the element under the same names
and delegate to the map. Arguments and behaviour are those of
[`maplat-core.md`](maplat-core.md); differences are noted below.

- Called before the map object exists, they throw a `DOMException`
  (`InvalidStateError`): `<maplat-app>.changeMap(): the map is not created yet (…)`.
  That is the case while the element is not connected, while none of `app-id`,
  `app-src`, `setting` or `appOption` is given, **and in the same task right
  after connecting** (the map object is created in a later microtask). Call
  them after `await el.ready`.
- Called while the map is being created (the map object exists but is not
  ready), they return a Promise that waits for `ready` and then runs the method.

| Group | Methods |
|---|---|
| Map state & control | `currentMapInfo(): object`, `mapInfo(mapID): object`, `changeMap(mapID, restore?): Promise<unknown>`, `requestUpdateState(partial: Partial<AppState>): void`, `getRotation(): number`, `getDirection(): Promise<number>`, `setViewpoint(cond)`, `goHome()`, `resetRotation()`, `resetDirection()`, `resetCirculation()`, `getMapMeta(mapID?): MapMeta \| undefined` (`iiif: { manifest?, canvas?, image?, copiedAt?, display, metadata? }` when the map setting has a `iiif` section), `setTransparency(percentage): void` (also writes back the `transparency` attribute), `getTransparency(): number` |
| Coordinate system | `clientPointToLngLat(clientX, clientY): Promise<{ longitude, latitude } \| null>`, `lngLatToClientPoint(longitude, latitude): Promise<{ x, y } \| null>` — the element resolves `null` where the class resolves `undefined` |
| Markers | `getMarker(id)` returns the same shape as the `clickMarker` detail (a copy with the ancestors' `poiTemplate` / `iconTemplate` applied, not the stored POI); change a POI with `updateMarker`. `addMarker(data, clusterId?)`, `removeMarker(id)`, `updateMarker(id, data, overwrite?)`, `clearMarker(clusterId?)`, `selectMarker(id)`, `unselectMarker()`, `getMarker(id): MaplatPoi \| undefined`, `showAllMarkers()`, `hideAllMarkers()` |
| Lines & vectors | `addLine(data): string`, `addVector(data): string`, `removeLine(id): boolean`, `removeVector(id): boolean`, `clearLine(filter?)`, `clearVector(filter?)` |
| POI layers | `listPoiLayers(hideOnly?, nonzero?): PoiLayer[]`, `getPoiLayer(id): PoiLayer \| undefined`, `showPoiLayer(id)`, `hidePoiLayer(id)`, `addPoiLayer(id, data)`, `removePoiLayer(id)` |
| GPS | `handleGPS(enable, avoidEventForOff?)` (may fire `gpsEnabledChanged`), `getGPSEnabled(): boolean`, `setGPSMarker(position)` |
| Tile cache | `getMapCacheEnable(mapID?): boolean`, `getMapTileCacheStatsAsync(mapID?): Promise<{ size?, count?, total?, percent? }>`, `getMapTileCacheSizeAsync(mapID?): Promise<number>`, `clearMapTileCacheAsync(mapID?): Promise<void>`, `fetchAllMapTileCacheAsync(mapID, callback): Promise<void>`, `cancelMapTileCacheAsync(mapID?): Promise<void>` |

Not on the element: `mapObject`, `from`, `cacheHash`, `mapDivDocument`,
`stateBuffer`, the class's `remove()` (the element's `remove()` is the DOM
standard one, which disposes the map by detaching the element) and the internal
methods of the class (`setMarker`, `setLine`, `setVector`, `resetLine`, …). Use the element-specific methods below
instead. The `app` getter that returns the inner `MaplatApp` is an internal
migration escape hatch, not part of the public surface, and will be removed in
the next major version (2.0).

### Element-specific methods (`ELEMENT_OWN_METHODS`)

- `getViewpoint(): Viewpoint | null`
  - The current viewpoint (same as the `viewpoint` property). `null` before the
    map is ready.
- `listMaps(): MapListItem[]`
  - The usable maps in the order of the setting file's `sources`. Each item has
    `mapID`, `label`, `thumbnail` (`string | null`), `isBasemap`, `isOldMap`,
    `isOverlay`, `hasEnvelope` and `cacheEnable`. `[]` before the map is ready.
- `supports(feature: string): boolean`
  - Feature query. Answers before the map is ready; unknown names are `false`.
    MaplatCore: `tile-cache`, `mapbox`, `pointer-move`, `envelopes`,
    `attribution-extras`, `text-layer`, `icon-animation` are `true`; `display-mode`,
    `display-mode:map-warp` are `false`. On MaplatCore-Pro
    `attribution-extras` is `true` as well.
- `setEnvelopes(items: EnvelopeSpec[]): void`
  - Draws the extent of maps as outlines and fills:
    `{ mapID, stroke?: { color, width?, lineDash? }, fill?: string }`. The
    current historical map is drawn as the four corners of its image; other
    maps as their `getMapEnvelope`. Redrawn in the new map's coordinates on
    every map change; `[]` clears.
- `getMapEnvelope(mapID: string): LngLat[] | null`
  - The extent of a map as a longitude/latitude polygon (the last vertex does
    not repeat the first). `null` for a map without an envelope.
- `getViewExtent(): LngLat[] | null`
  - The four corners of the viewport (top-left, top-right, bottom-right,
    bottom-left) in longitude/latitude. Updated on every `changeViewpoint`;
    `null` before the first one or when the corners cannot be converted.
- `zoomBy(delta: number): void`
  - Changes the zoom of the current map by `delta` (animated, 250 ms).
- `getDefaultPinIcon(selected?: boolean): string`
  - The default pin image used for markers without an `icon` (the selected
    image when `selected` is true). Answers before the map is ready.

Pro-only methods (`setDisplayMode`, `getDisplayMode`) are **not defined** on
the MaplatCore element; check `supports("display-mode")` before calling them.

### Feature-gated methods (`LAYER_A_FEATURE_METHODS`)

An implementation whose `supports()` answers `false` for the feature does
**not define** the method on the element (where it is `true`, the method is a
function). Implementation-independent code should check `supports(feature)`
before calling.

| Method | Feature | MaplatCore | MaplatCore-Pro |
|---|---|---|---|
| `setDisplayMode`, `getDisplayMode` | `display-mode` | no | yes |
| `setExtraAttributions` | `attribution-extras` | yes | yes |
| `setTextLayer`, `removeTextLayer`, `showTextLayer`, `hideTextLayer`, `listTextLayers` | `text-layer` | yes | yes |

- `setExtraAttributions(owner: string, attributions: readonly string[]): void` (feature `attribution-extras`)
  - Adds attributions other than the maps' own (for example those of a
    location-search provider) to the attribution area at the bottom right of
    the map. Meant for a UI element layered on `<maplat-app>` and for page code.
  - `owner` names the caller (for example your element's tag name).
    **Replacement is per `owner`**: calling again with the same `owner`
    replaces its previous entries and leaves other owners' entries untouched.
    An empty array removes that owner's entries.
  - Values are read as HTML and sanitized with the same narrow allowlist as
    provider-declared attributions (`sanitizeHtml(html, { profile: "iiif" })`:
    only `a`, `b`, `br`, `i`, `p`, `small`, `span`, `sub`, `sup` remain, with
    http(s) `href` as the only attribute; images, `class`, `style` and scripts
    are dropped). Non-string and empty values are ignored.
  - They are shown as one box (`.maplat-attribution-extra`) on the top row of
    the area, separate from the maps' attribution boxes, joined with ` | ` in
    the order added (by owner, then array order). Entries with the same
    displayed text appear once (if a map attribution box already shows the
    same text, it is shown only there).
  - The box is cut at the same number of lines as map attributions (2).
    **Show the full text on your own screen as well (a map-information
    screen, for example).**
  - The entries stay across map switches. The method may be called before the
    map is created; the entries appear once it is. Removing them is up to the
    caller.
  - They are not included in `providerAttributions`, and `attributionChanged`
    does not fire for them (both cover provider declarations of maps only).

    ```js
    const el = document.querySelector("maplat-app");
    if (el.supports("attribution-extras")) {
      el.setExtraAttributions("my-search", ['© <a href="https://example.org/">Example Geocoder</a>']);
      // remove them when the results are cleared
      el.setExtraAttributions("my-search", []);
    }
    ```

### Text layers (feature `text-layer`)

A text layer puts **text only** on the map (place names, annotations), apart from
POI layers: no pin, no POI datum, and it does not take part in the marker count,
`listPoiLayers()` or `state.hideLayer`. The methods are typed by
`MaplatAppTextLayerMethods` (not part of `MaplatAppElement`) and exist only where
`supports("text-layer")` is `true`. The `MaplatApp` class gets no new method or
event.

- `setTextLayer(id: string, layer: TextLayerSpec): void`
  - Adds a layer. **A layer with the same `id` is replaced as a whole** (the order
    in which layers were added and the hidden state are kept; `hide` in the new
    spec is not read). May be called before the map is created; layers and their
    hidden state also survive map switches and removing/re-attaching the element.
  - `layer`: `{ items, mapID?, hide?, minZoom?, maxZoom?, color?, size?, lang? }`.
    `items[]`: `{ text, lnglat?: [lng, lat], x?, y?, id?, minZoom?, maxZoom?, clickable? }`.
    `text` is plain text (never HTML), `"\n"` breaks lines. `id` is a string unique
    within the layer (1 to 200 characters; a finite number is accepted and turned
    into a string) and goes into `clickText`'s detail; it defaults to the index in
    `items` as a string. An item whose `id` has the wrong shape, or repeats an
    earlier item's `id` in the same layer, is dropped like any other malformed item
    (counted in the warning; it is never silently renumbered).
  - `mapID`: draws the layer only while that map is displayed (required for
    `x`/`y`, which are pixel coordinates of the old map's image; when both `x`/`y`
    and `lnglat` are given, `x`/`y` win). `hide: true` starts the layer hidden
    (first add only). `color`: `#rgb` / `#rrggbb` (default `#2a2a2a`). `size`: CSS
    px, 10 to 32 (default 14). `lang`: BCP 47 tag; it picks the font stack (Japanese,
    Simplified / Traditional Chinese, Korean, other), so the glyph shapes follow the
    language. Omitting `lang` gives the Japanese stack (and only omitting does). A
    malformed `lang` is read by its leading readable part (`zh-Hans`, `en`, …); if
    nothing is readable, the "other" stack is used (never the Japanese one). Only fonts installed on the device are used; nothing is fetched.
  - `minZoom` / `maxZoom` (layer and item) compare against `mercZoom`, ends
    included. A text is drawn only inside both ranges, and a text with a range is
    not drawn until `mercZoom` is known.
  - Position uses the same rule as POIs: inside the foreground map's paper it goes
    on the foreground map; outside it goes on the background map (or on the
    foreground when that is a mercator map), and `hide-outside-pois` hides those.
    `x`/`y` outside the paper are not drawn. An implementation without outside POIs (the
    commercial edition) does not draw texts outside the paper.
  - Overlapping texts are always thinned: a text added earlier wins (earlier layer,
    then earlier in `items`). The box is the plate (see below). Pins are not part of
    this. Texts stay horizontal when the map rotates, and sit above lines/polygons
    and below the current position and pins.
  - Input is treated as untrusted. A copy is made and your values are never changed
    (frozen values are fine). Items without text, with a non-finite coordinate, or
    with `x`/`y` but no `mapID` are dropped; limits are 64 layers, 5,000 items per
    layer, 10,000 in all, 200 characters and 8 lines per text (a longer text is cut).
    One `console.warn` per call reports the counts. An invalid layer `id`
    (`^[A-Za-z0-9_:.-]{1,64}$`; a separate namespace from POI layers) is warned once
    and ignored. **None of the five methods ever throws, whatever you pass**: a
    value that cannot be read (a throwing getter, a revoked `Proxy`, …) is warned
    about and ignored, and the layer's previous content is kept.
- `removeTextLayer(id: string): boolean`: removes the layer (`true` if it existed)
  and forgets its hidden state.
- `showTextLayer(id)` / `hideTextLayer(id)`: show / hide a layer. The set of hidden
  ids is kept apart from the layers, so hiding an id that has no layer yet makes a
  layer added later start hidden. It is written to `state.hideTextLayer` as the ids
  joined with `,`, reaches `updateState`, and the `restore` option and
  `restoreSession` read it back: an id in `restore.hideTextLayer` stays hidden until
  a layer with that id is added. **`state.hideTextLayer` has no key (`undefined`)
  until something is hidden for the first time, and is an empty string once
  everything hidden has been shown again or removed. A reader treats both as
  "nothing hidden".** At most 256 ids (`TEXT_LAYER_LIMITS.hiddenIds`) can be hidden
  at once; the ones hidden first are kept, the rest are dropped with one
  `console.warn` (also when reading `restore.hideTextLayer` or the saved value; a
  very long string is cut before it is read).
- `listTextLayers(): { id, hide, mapID?, count }[]`: the layers in the order added
  (answers before the map is created); `count` is the number of items kept.
- **"Hide markers" does not hide text layers.** `hideAllMarkers()` leaves
  `state.hideTextLayer` untouched.
- The look is a set of constants (`TEXT_LAYER_STYLE`, `TEXT_LAYER_FONT_STACKS`,
  `TEXT_LAYER_LIMITS` in `@maplat/core/common`; the values can change between
  versions): weight 600, white 3.5px round outline, a white plate at 0.8 opacity
  with 5px / 7px padding (left-right / top-bottom), the plate's bottom edge 10px
  above the point, and a 3px dot just above the point.
- Zoom ranges are compared with a tolerance of `TEXT_LAYER_ZOOM_EPSILON` (1e-6),
  ends included; `textLayerZoomInRange()` in `@maplat/core/common` is the shared
  comparison (MaplatCore and the conformance mock use the same one).
- `TextLayerRegistry` (`@maplat/core/common`) holds the layers and the hidden set
  with all of the rules above. It is for those who **implement** layer A (like
  `MaplatAppElementBase`), not for applications.
- Clicks: pressing the plate of a `clickable: true` text (default `false`) makes the
  element dispatch `clickText` (detail `{ layer, id }`) exactly once, and no
  `clickMap` / `clickMapXy` / `clickMapMerc` for that press.
  - At a point that hits a pin, only `clickMarker` / `clickMarkers` fire, as before (pins first).
  - A text that is not `clickable` does not exist for clicks: that press is a `clickMap`.
    Texts of a hidden layer, outside their zoom range, thinned out by overlap, on a layer
    tied to another map, or not drawn outside the paper cannot be hit — and right after a
    map switch the previous map's texts cannot be hit.
  - Texts outside the paper (drawn on the background map) are pressable, except where
    the old map's paper covers the point (the same rule as pins on the background map).
  - When the map is rotated, the hit follows what is seen (the plate stays horizontal).
  - The mouse cursor becomes `pointer` over a pressable text (as over a pin). With no
    pressable text (including an app that uses no texts) no hit test is made.
  - After a drag no `clickText` fires (a drag is not a click). Pressing for longer than 0.5 s
    before releasing does not count as pressing the text either: no `clickText`, a `clickMap` instead.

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

### Animated pins (feature `icon-animation`)

A POI and a POI layer take one more key, `iconAnimation`. The pin keeps its image; Maplat
moves it. There is no new method, event, state key or attribute, and the `MaplatApp` class
gets nothing. Check `supports("icon-animation")` (`true` on both MaplatCore and
MaplatCore-Pro). An implementation without the feature does not read the key and
draws the pin still, as before.

```jsonc
// on a POI
{ "name": "Reception", "lnglat": [139.53, 36.24], "iconAnimation": "ripple" }

// on a POI layer (every pin of the layer moves)
"pois": {
  "event": { "name": "Today's events", "icon": "img/flag.png", "iconAnimation": "pulse", "pois": [ … ] }
}

// only while the pin is selected, in a ripple colour
{ "name": "Keep", "lnglat": [ … ], "iconAnimation": { "type": "bounce", "when": "selected" } }
{ "name": "Gate",  "lnglat": [ … ], "iconAnimation": { "type": "ripple", "color": "#c0392b" } }

// the layer moves, this one stays still
{ "name": "Closed", "lnglat": [ … ], "iconAnimation": false }
```

| Value | Meaning |
|---|---|
| `"pulse"` | the pin pulses in size (up to 1.15×, around the bottom centre of the pin) |
| `"ripple"` | a ring spreads from the foot of the pin (the pin itself does not move) |
| `"bounce"` | the pin jumps up 12 px and rests |
| `{ type, when?, color? }` | `when`: `"always"` (default) or `"selected"` (only while the POI is selected); `color`: ripple ring colour, `#rgb` / `#rrggbb` only (default: the colour of the default pin) |
| `{ type: "sprite", width, height, frames, columns?, fps?, when? }` | plays the frames laid out in the pin's picture (see [below](#frame-by-frame-pictures-sprite)) |
| `false` | does not move (cancels the layer's value) |

- **Where it can be written**: a POI, a POI layer (setting file, POI file, `addPoiLayer`,
  `addMarker`), the override keys of a layer reference (`{ layer: <URL>, iconAnimation }`) and the
  output of `iconTemplate` (`{"icon": …, "iconAnimation": …}`). Not on a map or on the app.
- **Which value wins** (nearest first, one of): the POI's own value (`false` counts) → the
  output of `iconTemplate` → the POI layer's value. `createIconSet` decides it (so
  MaplatCore-Pro, which goes through the same function, decides the same way) and
  `getMarker()` / the `clickMarker` detail carry the decided value as written.
- The output of `iconTemplate` is read only when the POI has no `icon` of its own (the template
  is not evaluated otherwise); the POI layer's value still reaches such a POI.
- **Bad values never throw.** A value that is *absent* is skipped and the next level is read: a
  number, `null`, an empty string, an array, an object without a non-empty string `type`, or a
  throwing getter. An unknown `type` (`"spin"`, `"Pulse"`, `{ "type": "nope" }`) is a *value*:
  it wins over the lower levels and the POI does not move (warned about once per kind). An
  unknown `when` does not move the pin either. An empty string in a layer-reference override is
  absent as well (the data-side value is kept).
- The ring of `ripple` has a white casing (`ICON_ANIMATION.ripple.casingColor`, 4 px) under the
  coloured line (2 px) at the same opacity, so it stays visible on dark maps; a `color` keeps the casing.
- **Stopping**: the animation clock runs only while all of these are true: at least one moving
  pin is inside the screen (with a 32 px margin), on the foreground or on the background map; the
  page is visible; the user does not ask for reduced motion
  (`prefers-reduced-motion: reduce`); the element is attached and has a size. When any is false
  no `requestAnimationFrame` is requested and the map is not redrawn (0 redraws). While it runs, a
  redraw is asked for only when the step changes (20 steps per second at most).
- **Reduced motion**: `pulse` and `bounce` are drawn still, `sprite` on its first frame, `ripple` is drawn as one still ring
  (radius 14 px, opacity 0.6), so the mark stays. A change of the setting is followed at once.
- **Hit testing, order and selection are unchanged**: the pin is in the same `marker` layer,
  the click hits the image drawn at that moment (the ring is never hit), and a selected pin is
  on top. The effect applies to the image being drawn (`selectedIcon` while selected, the default
  pin when there is no `icon`), and also to pins outside the paper (the background map, honouring
  `hide-outside-pois`). The size of the effect is in screen pixels, whatever the zoom or rotation.
- **Time**: every pin moves at the same moment (no phase shift). The motion constants are
  `ICON_ANIMATION` in `@maplat/core/common`; the formulas are `iconAnimationPose()` /
  `iconAnimationStep()` there, which MaplatCore-Pro reads too. The values may change between versions.
- `IconAnimationClock` (`@maplat/core/common`) decides when to run (it depends on the contract
  only). It is for those who **implement** layer A, not for applications.

```js
const el = document.querySelector("maplat-app");
if (el.supports("icon-animation")) {
  el.addPoiLayer("event", { name: "Today's events", icon: "img/flag.png", iconAnimation: "pulse", pois: [] });
  el.addMarker({ lnglat: [139.53, 36.24], name: "Reception", iconAnimation: { type: "ripple", color: "#c0392b" } }, "event");
}
```

#### Frame-by-frame pictures (`"sprite"`)

`iconAnimation` can also play a picture that holds the frames side by side. The frames all have the
same size and run left to right, then top to bottom.

```jsonc
// flag.png is 256 × 48 px: 8 frames of 32 × 48 px in one row
{ "name": "Festival", "lnglat": [139.53, 36.24], "icon": "img/flag.png",
  "iconAnimation": { "type": "sprite", "width": 32, "height": 48, "frames": 8, "fps": 10 } }
```

| Key | Meaning |
|---|---|
| `width`, `height` | size of one frame in image pixels (1–1024). The pin is drawn at this size and the click hits one frame |
| `frames` | number of frames (1–1000) |
| `columns` | number of frames in one row (1–1000; default: `frames`, a single row). 12 frames in 3 rows of 4 is `"frames": 12, "columns": 4` |
| `fps` | frames per second, 0–20 (default 10; a larger number counts as 20, a negative number or anything that is not a number as 10). `0` stays on the first frame |
| `when` | `"always"` (default) or `"selected"` (the first frame until the POI is selected) |

- The picture must be exactly `columns × width` by (number of rows) `× height` pixels. A picture of any
  other size is not cut: it is drawn as one ordinary picture, with one warning in the console. So a POI with
  an ordinary `icon` of its own can sit in a layer that plays a sprite.
- `selectedIcon` is read with the same frame layout as `icon` (an ordinary picture is drawn as it is). A POI
  without an `icon` keeps the default pin, which is never cut.
- The first frame is drawn whenever the pin does not move: under reduced motion, before it is selected with
  `"when": "selected"`, and with `"fps": 0`. When `false` cancels a sprite of a lower level, `getMarker()`
  reports that sprite with `fps: 0`, so the pin shows the first frame and not the whole picture.
- `width`, `height` or `frames` that is missing or not a whole number in the range makes the value unreadable:
  the pin does not move and the picture is drawn whole (one warning).
- Only the picture itself is requested. No library is used.
- MaplatCore-Pro draws with WebGL, so a picture from another origin needs CORS headers there (without them the
  pin is not drawn; the same is true of ordinary icons). It also lays the frames out again in one texture of up
  to 4096 × 4096 px: when they do not fit (for example more than 9 frames of 1024 × 1024 px), it warns once and
  stays on the first frame. MaplatCore has neither limit.
- Animated images (GIF / APNG / WebP) written in `icon` are drawn still, as before. To move them, lay the
  frames out in one picture and use `"sprite"`.

### Provider-declared attributions (MaplatCore only)

- `providerAttributions: { mapID: string; attributions: string[] }[]` (read-only)
  - The attributions declared by the providers of the displayed modern maps
    (the foreground map, the overlay and the base map behind), one entry per
    map. It returns **only** these two kinds:
    - for a Google map, the viewport copyright returned by the Map Tiles API
      (also when the map has an `attr`);
    - for an OpenLayers `TileJSON` source without an `attr`, the `attribution`
      written in the TileJSON (only values equal to it). For a source whose
      TileJSON is fetched from the provider's server this is the provider's
      value; for a source to which the app passes `tileJSON` directly, it is
      the value the app wrote.
  - Not returned: library defaults (the default credits that OpenLayers
    sources such as `OSM`, `StadiaMaps` or `BingMaps` carry) and the
    `attributions` given when a source is constructed (an `XYZ`'s
    `attributions`, or values given to a `TileJSON` at construction). The map
    definition's `attr` is not included either (read it with `getMapMeta`).
  - The values come from the same table as the attribution at the bottom
    right of the map, except that sources without a `mapID` (such as a source
    the app passes directly) are left out. Each value is HTML cleaned with the
    narrow allowlist (`sanitizeHtml(html, { profile: "iiif" })`). Maps without
    a declaration are left out. `[]` before the map is ready.
  - Only when the value changes (a map change that changes the maps or values
    listed, or a declaration arriving or changing), the element dispatches the
    DOM event `attributionChanged`. It has no detail and, like the other
    events, `bubbles: true`, `composed: false`, `cancelable: false`; its
    `target` is the `<maplat-app>` element. Switching between maps without a
    declaration does not dispatch it.
  - This is a read that only the MaplatCore element has, outside the layer A
    contract. Elements of other implementations may not have it, so check
    that it exists before use:

    ```js
    const el = document.querySelector("maplat-app");
    if ("providerAttributions" in el) {
      const render = () => console.log(el.providerAttributions);
      el.addEventListener("attributionChanged", render);
      render();
    }
    ```

## Events (`MAPLAT_APP_EVENTS`, `ELEMENT_OWN_EVENTS`)

All events are DOM `CustomEvent`s dispatched from the element with
`bubbles: true`, `composed: false`, `cancelable: false`. The names are those of
the `MaplatApp` class, so existing listeners keep their names. The detail types
are exported from `@maplat/core/common` (`MaplatAppEventDetailMap`,
`MaplatAppEvent<K>`).

| Event | `detail` | When |
|---|---|---|
| `lifecycle:setting-loaded`, `lifecycle:appdata-ready`, `lifecycle:ui-configure`, `lifecycle:core-dom-ready`, `lifecycle:ui-dom-ready`, `lifecycle:core-ready`, `lifecycle:ui-ready` | `{ phaseId, appData }` — the internal `core`, `mapDivDocument` and `uiHookResults` of the class event are **not** included | The lifecycle phases, in the former order |
| `lifecycle:error` | `{ phaseId, error }` | A `uiHooks` hook failed |
| `sourceLoaded` | `{ mapID: string \| null; usable: boolean }[]` (the class passes the source objects) | Right after the sources are loaded, including the ones that failed |
| `mapChanged` | `MapMeta` (`mapID`, `label`, `title`, `license`, …; `iiif` when the map setting has a `iiif` section) | A map change completed (`map-id` has already been written back) |
| `changeViewpoint` | `Viewpoint` (`x`, `y`, `longitude`, `latitude`, `mercator_x`, `mercator_y`, `zoom`, `mercZoom`, `direction`, `rotation`) | The viewpoint changed |
| `updateState` | `AppState` (= `Restore`) | The state changed (throttled) |
| `outOfMap` | `{}` | The view left the map |
| `poi_number` | `number` | The number of displayed POIs changed |
| **new** `clickText` | `{ layer, id }` | A pressable (`clickable`) text was clicked (feature `text-layer`; no `clickMap` family for that press) |
| `clickMarker` / `clickMarkers` | `MaplatPoi` / `MaplatPoi[]` (`clickMarkers` follows synchronously, all markers under the point) | A marker was clicked |
| `clickMap` / `clickMapXy` / `clickMapMerc` | `{ longitude, latitude }` / `[x, y]` / `[mx, my]` | The map was clicked |
| `pointerMoveOnMapXy` / `pointerMoveOnMapMerc` | `[x, y]` / `[mx, my]` | The pointer moved |
| `gps_request` / `gps_result` / `gps_error` | none / `{ lnglat, acc } \| { error }` / error name | GPS |
| **new** `gpsEnabledChanged` | `{ enabled: boolean }` | `gpsEnabled` changed (including internal switches) |
| **new** `moveStart` / `moveEnd` | `{}` / `Viewpoint \| null` | A continuous viewpoint change began / stopped for 150 ms |

MaplatCore-Pro also fires `modechange` and `viewchange`; MaplatCore does not.
`clickText` (`{ layer, id }`, feature `text-layer`) is in `LAYER_A_FEATURE_EVENTS`;
MaplatCore dispatches it too (see [Text layers](#text-layers-feature-text-layer)).

## `uiHooks`

`el.uiHooks` (or `appOption.uiHooks`) takes the same hook object as the class
(`onSettingLoaded` … `onUiReady`). In the element path the hook's
`context.core` **and** `context.mapDivDocument` are the **element**, not the
`MaplatApp` instance / container `div`. The hook object itself is not modified
(`this` inside a hook is still your object), so the same object can be given to
the class path, where `context.core` stays a `MaplatApp`.

## POI template syntax

`poiTemplate` and `iconTemplate` (given to `<maplat-app>`, to `MaplatApp`, in the
setting file, or on a POI layer) are evaluated with [Nunjucks](https://mozilla.github.io/nunjucks/templating.html)
through Quyuan's `@c4h/quyuan/template` since **@maplat/core 1.3.0**. Until 1.2 they were
evaluated with lodash.template; that syntax is **no longer evaluated** (see
"Detection of the old syntax" below). The POI's properties are the template variables.

| lodash.template (up to 1.2) | Nunjucks (from 1.3) | Notes |
|---|---|---|
| `<%= name %>` (not escaped) | `{{ name \| safe }}` | `{{ name }}` HTML-escapes in 1.3. Use `\| safe` only when you want to output HTML (`sanitizeHtml` on the UI side still applies) |
| `<%- name %>` (HTML-escaped) | `{{ name }}` | |
| `${name}` (ES interpolation; lodash evaluated this by default too) | `{{ name }}` | |
| `<% if (a) { %>…<% } else { %>…<% } %>` | `{% if a %}…{% else %}…{% endif %}` | |
| `<% list.forEach(x => { %>…<%= x %>…<% }) %>` | `{% for x in list %}…{{ x }}…{% endfor %}` | |
| `!a` / `a && b` / `a \|\| b` | `not a` / `a and b` / `a or b` | |
| `typeof a === "string"` | `a is string` | `is number` and `is defined` also work |
| `name.ja` | `name.ja` (same) | A missing key is an empty string |
| `<% var x = …; %>` | `{% set x = … %}` | |
| `"icon": "<%= url %>"` in `iconTemplate` | `"icon": {{ url \| dump \| safe }}` | **`iconTemplate` produces JSON, so use `dump` + `safe`.** `"{{ url }}"` breaks URLs that contain `&`, `"` or `<` |
| Arbitrary JavaScript | Write it with filters (`dump`, `lower`, `replace`, …) | JavaScript is not part of the syntax. Nunjucks is not a sandbox, though: there are ways around this, so do not evaluate untrusted templates (see the note below) |
| Outputting `<%`, `%>` or `${`…`}` literally | Wrap it in `{% raw %}…{% endraw %}` | Otherwise it hits the detection below and is not evaluated |
| (new) A slider in the POI info window | `<qy-swiper><qy-swiper-slide image-url="{{ … }}" image-type="image" caption="{{ … }}"></qy-swiper-slide></qy-swiper>` | From 1.3. Only the attributes allowed by `sanitizeHtml` remain |

### Detection of the old syntax

Each template string is checked before it is evaluated:

```text
S   = the template with the contents of {% raw %}…{% endraw %} and {% verbatim %}…{% endverbatim %} removed
old = S matches /<%[\s\S]*?%>/  (<% %>, <%= %>, <%- %>)
   or S matches /\$\{[^}]*\}/   (${ })
```

- A template in the old syntax is **not evaluated** (neither by Nunjucks nor by lodash).
  It is treated as if it were absent: a `poiTemplate` moves on to the next level (the
  layer, the map, the app; that level's `poiStyle` is not used either), and an
  `iconTemplate` falls back to the `icon` of the same level, or to the next level.
- **One** `console.warn` names the first such template (its first 80 characters).
- A template that fails to render (a syntax error, or an `iconTemplate` whose output is
  not a JSON object) is treated the same way, with a separate single `console.warn`.
  Rendering of the map does not stop.
- "One" is counted per copy of the evaluation code: a page that also imports
  `@maplat/core/template` (below) can get each warning once from `@maplat/core`
  and once from `@maplat/core/template`.
- To output `<%` or `${` literally, wrap the part in `{% raw %}…{% endraw %}`
  (for example `{% raw %}<p>${price}</p>{% endraw %}`).
- One case is not detected: an old template that contained no lodash syntax but wrote
  `{{ }}` or `{% %}` as literal text is now evaluated by Nunjucks.

**Nunjucks is not a sandbox.** Values (a POI's name, description and so on) cannot
inject code through `{{ }}`, but a template string written by an untrusted party can
still run code with the page's privileges. Do not use templates from untrusted POI or
map data.

<a id="content-security-policy"></a>
**Content Security Policy.** Nunjucks compiles each template into a function with
`new Function`, so it needs `'unsafe-eval'` in the page's `script-src`. On a page whose
Content Security Policy does not allow it, the compilation fails and the template is
treated as one that fails to render (above: one `console.warn`, then the next level is
used). The map still works, but the info windows and icons that come from `poiTemplate`
and `iconTemplate` are missing. A page that uses neither does not need `'unsafe-eval'`.

### Sliders in the info window

From **@maplat/core 1.3.0**, `sanitizeHtml` keeps two elements in the template output, so
a `poiTemplate` can show a media slider ([Quyuan](https://github.com/code4history/Quyuan)):

```html
<qy-swiper has-thumb>
  {% for m in media %}
  <qy-swiper-slide image-url="{{ m.url }}" image-type="image" caption="{{ m.caption }}"></qy-swiper-slide>
  {% endfor %}
</qy-swiper>
```

| Element | Attributes that remain | Checks on the value |
|---|---|---|
| `<qy-swiper>` | `has-thumb`, `autoplay` | Boolean: the value is dropped (`has-thumb=""`) |
| `<qy-swiper-slide>` | `image-url`, `thumbnail-url`, `material-url` | URL: relative paths, `/…`, `//…` and `http(s):` only. Dropped if the value contains a quote, a backquote, `<`, `>` or whitespace |
| | `caption` | Turned into plain text (HTML in the value is removed, including HTML written with character references) |
| | `image-type` | One of `image`, `panorama`, `youtube`, `video`, `3dmodel`, `gaussian`. Dropped otherwise |
| | `camera-position`, `camera-target` | Numbers separated by commas (`0,0,1`). Dropped otherwise |
| | `show-texture` | `true` or `false`. Dropped otherwise (texture stays on). To turn the texture off, write `false` (`0`, `no` and `False` are dropped) |
| | `fit-to-container`, `debug-mode` | Boolean: the value is dropped |

- These are the same checks as a POI's `media`. Any other attribute on these two elements
  (`class`, `style`, `on*`, …) is removed, and these attribute names are not kept on other elements.
- **A boolean attribute in a template is true when it is present**, whatever its value:
  `fit-to-container="false"` is still true (this is how HTML and the element read it).
  In a POI's `media`, a boolean key is written only when its value is truthy.
- `cc-swiper`, `cc-swiper-slide`, `qy-viewer` and `cc-viewer` are not allowed (the elements
  are removed; their text stays). Use `qy-swiper` and `qy-swiper-slide`.
- Showing the slider needs **@maplat/ui 1.3 or later**, which registers the elements.
  @maplat/core itself does not register them.

## POIs outside the map

A POI whose coordinates are outside the foreground map is still drawn when there is
somewhere to put it. The decision is the same one `setMarker` uses: a POI given as
mercator `coordinates` or as lng/lat is outside when the foreground map cannot map it
into its own coordinates, and a POI given as pixel `x`/`y` is not drawn outside (its
mercator position is unknown).

| Foreground | Inside | Outside |
|---|---|---|
| Historical map with a background map (`backMap`) | `marker` layer of the foreground | `marker` layer of the background, in mercator coordinates |
| TMS or a basemap with an `envelope` | `marker` layer of the foreground | `marker` layer of the foreground, in mercator coordinates (the foreground coordinates are mercator) |
| Historical map with `overlay="false"` (no background) | foreground | not drawn |
| `hide-outside-pois` set | foreground | not drawn |

An outside POI looks the same as an inside one: it uses the same icons (`createIconSet`,
`selectedIcon` while it is selected, the default pin). Rewriting the marker layers is a
single step, so the foreground and the background are not left empty one after the other
while the map changes.

**Pressing a pin on the background.** A click first looks at the foreground, as before. If
nothing is hit there, the background map exists, and the clicked point is outside the
paper of the historical map (`insideCheckSysCoord` is false for it), the click also looks
at the `marker` layer of the background. A hit ends in the same events as a foreground
hit: `clickMarker` (the first POI) and `clickMarkers` (all of them). When neither layer is
hit, the click ends in `clickMapXy` / `clickMapMerc` / `clickMap` as before. A point that
the paper covers never presses a background pin, whatever the transparency is. The mouse
cursor follows the same order and the same condition.

<a id="coordinates-outside-the-paper"></a>
**Coordinates outside the paper.** Under the same condition (the background map exists and
the point is outside the paper of a historical map), `clickMapMerc` / `clickMap`,
`pointerMoveOnMapMerc` and `clientPointToLngLat` return the place that the background map shows at that point, not
the foreground transformation extended beyond the paper. `lngLatToClientPoint` measures a
place outside the paper on the background, so the two methods are inverse to each other
outside the paper as well. `clickMapXy` and `pointerMoveOnMapXy` stay the foreground
coordinate. When the background pixel cannot be converted to a coordinate, the click fires
only `clickMapXy` (no `clickMapMerc` / `clickMap`), the pointer move fires only
`pointerMoveOnMapXy`, and `clientPointToLngLat` returns `null`. Without a
background map (`overlay: false`) and on a foreground in Web Mercator (TMS, base maps), all
of them use the foreground as before. Near the edge, the background and the historical map
do not line up exactly: a point just outside the paper can return a place that the paper
also shows elsewhere, and `lngLatToClientPoint` then returns that point on the paper.
`getViewExtent` keeps using the foreground transformation for all four corners.

**While an outside POI is selected.** `selectMarker(id)` centres the map on the pin even
when the pin is outside the paper. While that POI is selected the map is not pulled back
inside, so the centre can stay off the paper. `unselectMarker()` releases the selection
and the centre returns to the nearest point inside the paper just after the current task.
GPS positions do not move the centre while an outside POI is selected. Changing the map
settles the selection against the new map: a POI that does not exist there is unselected
and the centre is pulled back inside, one that is now inside becomes a normal selection,
and one that is still outside keeps the centre on the pin (`outOfMap` is not emitted).
Inside POIs behave as before.

`hide-outside-pois` turns the drawing off. It is a boolean attribute like the others (see
[Attribute values](#attribute-values)), it can be changed after startup and redraws the
markers, and it writes the same field as the legacy `appOption.hideOutsidePois`.

## `@maplat/core/common` — the shared base for other implementations

For image delivery and bibliography helpers (`iiifTileUrl`, `mapMetaIiif`, and
the complete list), see [IIIF functions](maplat-core.md#iiif-functions-in-maplatcorecommon).

`@maplat/core/common` (`dist/maplat_core_common.js`) holds everything that
does not depend on the map engine: it imports neither OpenLayers nor the tile
cache, and registers no element. Use it to write another layer-A implementation
or a layer-B element on top of `<maplat-app>`:

- Name tables: `MAPLAT_APP_TAG`, `MAPLAT_APP_EVENTS`, `ELEMENT_OWN_EVENTS`,
  `LIFECYCLE_PHASES`, `MAPLAT_APP_METHODS`, `ELEMENT_OWN_METHODS`,
  `LAYER_A_FEATURE_METHODS` (all feature-gated methods),
  `LAYER_A_PRO_METHODS` (the Pro-only ones among them), `LAYER_A_PRO_EVENTS`,
  `LAYER_A_FEATURE_EVENTS` (all feature-gated events, `clickText` included),
  `LAYER_A_STATE_PROPERTIES`,
  `ELEMENT_ATTRIBUTES`, `ELEMENT_PROPERTIES`, `LAYER_A_PRO_ATTRIBUTES`,
  `LAYER_A_PRO_PROPERTIES`, `ELEMENT_STARTUP_KEYS`, `APP_OPTION_ALIASES`,
  `LAYER_A_FEATURES` / `LAYER_A_FEATURE_NAMES` / `featuresOf(implementation)`,
  and the layer-B tables `MAPLAT_UI_TAG`, `MAPLAT_UI_ATTRIBUTES`,
  `MAPLAT_UI_EVENTS`, `MAPLAT_UI_METHODS`.
- Value helpers: `parseAttributeValue`, `formatAttributeValue`,
  `propToAttributeName`, `attributeToPropName`, `unsupportedKeyMessage`.
- Types: `MaplatAppElement`, `MaplatUiElement`, `Viewpoint`, `MapMeta`,
  `MapListItem`, `Restore` / `AppState`, `EnvelopeSpec`, `MaplatPoi`,
  `PoiLayer`, `MaplatAppEventDetailMap`, the text layer types (`TextLayerSpec`,
  `TextLayerItem`, `TextLayerInfo`, `TextClickDetail`, `MaplatAppTextLayerMethods`)
  and tables (`TEXT_LAYER_LIMITS`, `TEXT_LAYER_STYLE`, `TEXT_LAYER_FONT_STACKS`,
  `normalizeTextLayerSpec`, …), plugin manifest and context types
  (`PluginManifest`, `PluginKind`, `PluginSlotName`, `PluginCommandPlace`,
  `PluginCommand`, `EditorContributions`, `EditorActionDeclaration`,
  `EditorSourceDeclaration`, `EditorPanelDeclaration`, `EditorPanelContributions`,
  `CorePluginContext`, `UiPluginContext`,
  `PluginContext`, `MaplatPluginElement`), … and type guards (`isViewpoint`,
  `isMapMeta`, `isMapListItem`, `isMaplatPoi`, `isPoiLayer`,
  `isSourceLoadedDetail`, `isLifecycleDetail`, `isLngLat`).
- The element shell: `MaplatAppElementBase` (abstract class),
  `defineMaplatAppElementOnce(ctor, tagName?, label?)`,
  `injectMaplatAppStyle(document)`, and the types `LayerAImplementation`,
  `ElementStartupConfig`, `RuntimeValueResolver`, `MaplatAppElementProSettings`.
- Helper functions. Also exported from `@maplat/core`: `sanitizeHtml`,
  `escapeAttr`, `toPlainText`, `buildSlideAttrs`, `createElement`, `assets`.
  Exported from `@maplat/core/common` only: `normalizeArg`, `META_KEYS`,
  `META_KEYS_OPTION`.

`@maplat/core/element` itself exports the element class `MaplatAppElement`,
`defineMaplatAppElement(tagName?)` (registers the element under another tag
name; the default tag is registered by the import), the name tables above that
the element uses, and the deprecated type aliases `MaplatViewpoint` /
`MaplatMapListItem` (use `Viewpoint` / `MapListItem` from
`@maplat/core/common`).

A layer-A implementation extends `MaplatAppElementBase`, which already
provides the attribute/property table, creation and disposal, event
re-dispatch, startup-key locking and the 46 delegated methods. The subclass
supplies `implementation`, `version`, `features()`,
`createImplementation(config)` (returns an object with the shape of
`MaplatApp`: `waitReady`, `addEventListener`, `removeEventListener`, the
delegated methods, `appData`, `stateBuffer`, …), `listMaps`, `setEnvelopes`,
`getMapEnvelope`, `getViewExtent`, `zoomBy` and `getDefaultPinIcon`, and may
override the hooks (`applyRuntimeChanges`, `convertEventDetail`,
`onImplementationReady`, `disposeImplementation`, `applyDomKeys`, …). Register
it with `defineMaplatAppElementOnce(MyElement, "maplat-app", "my package")`.

## `@maplat/core/template` — evaluating POI templates

`@maplat/core/template` (`dist/maplat_core_template.js`) exports the functions
that evaluate POI templates (`poiTemplate` / `iconTemplate`, with Nunjucks; see
"POI template syntax" above): `applyPoiTemplates(poi, ...ancestors)`,
`createIconSet(poi, ...ancestors)` and `createHtmlFromTemplate(poi, ...ancestors)`,
with the types `PoiTemplateLevel` (a level that may hold templates) and
`PoiTemplateFields` (the keys they fill in). It imports no map engine and
registers nothing. It bundles Nunjucks (Quyuan's `@c4h/quyuan/template`), which
is why it is a separate entry and not part of `@maplat/core/common`:
`@maplat/core/element` imports `common`, and would otherwise carry Nunjucks a
second time next to the copy inside `@maplat/core`.

- **The same implementation, in a separate copy.** These functions are built
  from the same source that `MaplatApp` uses to draw markers and for
  `getMarker`, so with the same version of `@maplat/core` another
  implementation gets the same result for the same setting file. At run time,
  however, `dist/maplat_core_template.js` holds its own copy of that code and
  of Nunjucks, apart from `dist/maplat_core.js`: the functions are not the same
  objects as the ones inside `@maplat/core`, and a page that loads both carries
  Nunjucks twice. Only implementations that import `@maplat/core/template` pay
  for this; `@maplat/core/element` and `@maplat/core/common` contain no
  Nunjucks. Make sure a single version of `@maplat/core` is installed, so that
  both copies evaluate the same way.
- `ancestors` are the levels nearest first (the POI's layer, then the map, then
  the app). Only `poiTemplate`, `poiStyle`, `iconTemplate`, `icon` and
  `selectedIcon` are read from them; for `html`, a level without a usable template is
  skipped; for the icon, a level's own `icon` is used even without an
  `iconTemplate`. The POI's own `icon` / `html` wins.
- `applyPoiTemplates` and `createIconSet` return a copy and do not modify the
  POI passed in. `createHtmlFromTemplate` writes `html` / `poiStyle` into the
  object it is given and returns that same object.
- All three check the POI's key names (`normalizeArg`): a POI that still has a
  0.x snake_case key (`selected_icon`, `namespace_id`, `poi_template`, …)
  throws an `Error` that names the new key. Keys are not renamed. The keys of
  `ancestors` are not checked.
- Warnings for templates in the old syntax and for templates that fail to
  render are printed once per copy (see "POI template syntax").
- Templates are evaluated in the page (Nunjucks is not a sandbox), so the same
  trust rules as for setting files apply.

## `@maplat/core/about` — "About this map"

An app setting can carry an introduction and a list of links as `about`. Both
parts are optional. The short introduction stays in `description`.
`<maplat-app>` itself shows nothing; showing it is up to the UI.

```json
{
  "appName": { "ja": "見本町古地図", "en": "Sample Town Old Maps" },
  "lang": "ja",
  "description": "Walk the town with old maps laid over today's map.",
  "about": {
    "body": { "en": "## Maps in this app\n\n- Castle town map\n- City map\n\n![Castle town map](imgs/castle.jpg)" },
    "links": [{ "label": { "ja": "問い合わせ", "en": "Contact" }, "url": "mailto:info@example.com" }]
  }
}
```

`body` and `label` are a string or one string per language. When the shown
language has no value, the setting's `lang`, then `en`, then the first value is
used. `url` is a single string.

The body is a subset of Markdown:

| Written as | Shown as |
| --- | --- |
| `## Heading`, `### Subheading` | heading |
| text separated by an empty line | paragraph; line breaks inside it are kept |
| `- item` | list (no nesting) |
| `[text](destination)` | link |
| `![description](image)` | image |

Anything else (`#`, `**`, numbered lists, ...) and HTML are shown as the text
that was written. A link may go to an `http:`, `https:`, `mailto:` or `tel:` URL
or a relative one (not one starting with `//`). An image must be a relative URL,
that is, a file delivered with the app, so that it also shows offline. Where the
destination is not allowed, only the text is left. A destination cannot contain
a space (write `%20`). A link or an image is written on one line and cannot be
nested (there is no linked image).

`@maplat/core/about` (`dist/maplat_core_about.js`) holds only the functions that
read this and make HTML from it. It imports nothing and uses no DOM, so it runs
in Node tools and on a server as well as in the browser. The same functions are
exported from `@maplat/core/common`.

```js
import { resolveAbout, renderAboutHtml } from "@maplat/core/about";

const about = resolveAbout(setting, { lang: "en" }); // null without a body or a link
if (about) page.innerHTML = renderAboutHtml(about);
```

| Function | What it does |
| --- | --- |
| `resolveAbout(appData, { lang?, resolveImage? })` | `{ title, description, body, links }` in one language, or `null` when there is neither a body nor a usable link (also with only a `description`). `resolveImage(src)` turns the written image value into a URL; returning `undefined` leaves it to the rules above. Its result is used without a check, so return only URLs you made yourself |
| `renderAboutHtml(about, { titleLevel?, newTab? })` | An HTML string with every value escaped. `titleLevel` is the heading level of the title (default 1; 0 leaves the title out) and `newTab` opens links in a new tab (default `true`). Classes: `about-title`, `about-description`, `about-links` |
| `parseAboutBody(text, { resolveImage? })` | Reads only the body (`AboutBlock[]`) |
| `mapAboutImages(text, replace)` | The text with only the image destinations replaced by `replace(src)` (`undefined` keeps one as it is). Links and plain text are not touched. For tools that move images elsewhere |
| `safeAboutLink(url)`, `safeAboutImage(url)` | The value if the rules above allow it, otherwise `undefined` |

Pass only the result of `resolveAbout` to `renderAboutHtml`. It escapes every
text but does not check the destinations again; for a stored value or one from
outside, run the original setting through `resolveAbout` again.

Up to `ABOUT_BODY_MAX` (50,000) characters per language and `ABOUT_LINKS_MAX`
(100) entries of `about.links` are read (links inside the body are not counted).
A `[text]` may have 500 characters and a destination 2,048.

## `@maplat/core/conformance` — conformance tests for layer A

`@maplat/core/conformance` (`dist/maplat_core_conformance.js`) runs the shared
layer-A test cases against **any** `<maplat-app>` implementation through its
public surface only, and ships a mock implementation for testing a layer-B
element without a map.

- `runLayerAConformance(options, { describe, it })`
  - Registers the cases with a test runner (Vitest, Jest, …).
- `runLayerAConformanceInPage(options, onResult?): Promise<ConformanceResult[]>`
  - Runs the cases inside a page (for browser tests) and returns
    `{ group, name, ok, error?, ms }[]`.
- `createLayerAConformanceCases(options): ConformanceCase[]`
  - The raw cases (`{ group, name, run() }`) for other runners.
- `options: LayerAConformanceOptions`
  - `implementation` (expected value), `register` (a function that registers the
    element; called more than once), `fixture: { attributes?, properties?,
    initialMapId, otherMapId, envelopeMapId? }`, optional `tagName`,
    `expectedFeatures`, `capabilities: { layout? }`, `timeout`. An
    implementation whose `supports("text-layer")` is true always gets the `clickText` case
    (browser only: `layout: true`).
- `ConformanceError`
  - The error thrown by a failing case.
- Mock layer A: `defineMockMaplatApp(tagName?, options?)`,
  `createMockMaplatAppClass(options?)`, `getMockLayerAController(el)`,
  `getMockExtraAttributions(el)`, `MockLayerAApp`; types `MockSource`,
  `MockLayerAOptions` (`{ implementation?, version?, features? }`). The mock
  defines a feature-gated method only when its feature is `true` in
  `features` (`setExtraAttributions` for `attribution-extras`; the values it
  received are returned per owner by `getMockExtraAttributions(el)`; the five
  text layer methods for `text-layer`, which also forwards `clickText`).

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

## Relationship to the `MaplatApp` class

In the 1.x releases `@maplat/core` exposes both the `MaplatApp` class and the
element, and the two share one implementation. The class keeps working; what
changed in it with this release is (1) assigning a startup-only field
(`appid`, `enableCache`, `noRotate`, `alwaysGpsOn`, `overlay`, `googleApiKey`,
`restoreSession`, `initialRestore`, `uiHooks`, …) after construction is ignored
with a warning, and (2) reading a feature key from the setting file warns that
it is deprecated. It also accepts `appOption.div` as an element and
`appOption.restoreExtensionKeys`. The class is deprecated and **closes in the
next major version (2.0)**, which keeps the element API only. MaplatCore-Pro
provides the element API only.

| `MaplatApp` class | `<maplat-app>` |
|---|---|
| `new MaplatApp({ div, appid, … })` / `MaplatApp.createObject(option)` | `<maplat-app app-id="…">` + attributes / properties; `await el.ready` |
| `app.waitReady` | `el.ready` |
| `appOption.div` | the element itself |
| `app.addEventListener(name, fn)` (OpenLayers `EventTarget`) | `el.addEventListener(name, fn)` (DOM, same names) |
| `app.remove()` | remove the element from the DOM |
| `app.appData` (writable) / `app.stateBuffer` / `app.initialRestore` | `el.appData` (frozen) / `el.state` / `el.initialRestore` |
| `app.from.mapID` / `app.cacheHash` / `app.mapObject` | `el.currentMapId` / `el.listMaps()` / the element-specific methods |
| `appOption.uiHooks` (`context.core` is the `MaplatApp`) | `el.uiHooks` (`context.core` is the element) |
| `sourceLoaded` detail: source objects | `{ mapID, usable }[]` |
| Startup-only fields assigned after construction: warning, ignored | same (attribute or property) |
| Feature keys in the setting file: read, with a deprecation warning | not read, with a warning |
