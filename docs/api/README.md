# MaplatCore API reference

This directory holds the **release-dependent API signatures** for `@maplat/core`.

Maplat documentation is split into two layers:

- **Release-dependent signatures** (method names, parameters, return types) —
  this `docs/api/` directory. Updated on each release.
- **Release-independent conceptual guide** (usage patterns, design notes) —
  the [Wiki API-Reference](https://github.com/code4history/MaplatCore/wiki/API-Reference).

Signatures are intentionally not duplicated on the Wiki; the Wiki links back
here for the canonical list.

## Files

- [`maplat-core.md`](maplat-core.md) — `MaplatApp` class signatures
  (map state, coordinates, markers, lines/vectors, POI layers, GPS, events)
- [`maplat-app.md`](maplat-app.md) — `<maplat-app>` Custom Element
  (`@maplat/core/element`: attributes and properties, state, delegated and
  element-specific methods, events, `uiHooks`), the shared base
  `@maplat/core/common`, the POI template functions `@maplat/core/template`, the "About this map" reader `@maplat/core/about`,
  the conformance tests `@maplat/core/conformance`,
  and the relationship to the `MaplatApp` class (which closes in the next
  major version (2.0))
- [`iiif-manifest.md`](iiif-manifest.md) ([日本語](iiif-manifest.ja.md)) — how
  the internal IIIF manifest functions (`src/iiif/manifest.ts`, used by
  authoring tools such as MaplatEditor; not part of the public API) read a
  manifest

## Relationship to README

The README's Quick Start section points here for signatures and to the Wiki
for the conceptual guide. See [../../README.md](../../README.md) for installation
and minimal usage.
