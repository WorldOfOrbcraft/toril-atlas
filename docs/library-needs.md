# Library needs

## Orbcraft 0.17.0 adoption (2026-12-11)

The site moved from 0.15.9 to 0.17.0. Every capability added in 0.16.0 and 0.17.0, and what the site does with it:

| Capability | Here |
| --- | --- |
| `seedPartition` (`/content/seeds`, 0.16) with mask steps (0.17) | **Adopted.** `scripts/build-map.ts`: one call (water mask = ocean − islands + inland seas, land = the rest) replaces d3-delaunay, polygon-clipping and `snapRegionLayer`; geometry identical vertex for vertex. |
| `EncodeOptions.verify` + `roundingGuard` (`/content/repair`) | **Adopted** on the atlas encoding (bytes unchanged: rounding breaks nothing today). |
| `FrameLink` `local-plane`, `frameToParent` / `frameConverter` (`/content/frames`) | **Adopted.** The Faerûn frame declares its azimuthal equidistant link; `faerunToToril` is `frameToParent` rounded to 6 decimals. |
| `transformRegionLayer` (`/content/transform`) | **Adopted** for moving the refined partition onto Toril (bytes unchanged). |
| Day calendars (`/content/days`) | **Adopted.** `src/calendar/harptos.ts` is a thin adapter over `createDayCalendar` (same date for every day from −400 to 1600 DR). |
| `./labels` (`layoutLabels`, region/point/graticule candidates) | **Adopted.** One layout for region, macro-region, place and graticule labels; replaces the painter's labels plus the page's box test. |
| `./overlays/pick` (`pickFirst`, `pointPicker`, `regionPicker`) | **Adopted** for clicks on the map. |
| `./site` / `orbcraft-site` (vercel.json, precompress, checks, serve, smoke) | **Adopted** (`site.config.mjs`); five site scripts deleted. `.bin` now Brotli through the same rewrites (gzip plugin and DecompressionStream deleted). |
| `./perf` / `orbcraft-phone-perf` (0.16) | **Adopted** for measuring (replaces `scripts/perf/measure.ts`). |
| `./content/model`: `modelProfile`, `Placement`, `shape: 'schematic'` | **Adopted.** Composed into the world; Realmspace is a schematic frame; every map position carries `placement: {basis: 'inferred'}`. |
| `textPolicy` names-only, `ClaimLink.locator`, `NameRecord.verification`, ordinal and relative ages, `realm`, `PlaceRef.level` | Not applicable: the site carries prose; sources are cited by title without page references yet (locators would fit once entries cite chapters); Chinese names are editorial (standing), not unverified official names; every date is a DR year; no realm or stacked places. |
| `nestingTree` / `nestedLayout` | Not applicable: the Realmspace diagram draws orbits by rank, not a nesting. |
| `/view/interact` (`mountCameraView`, inertia, animated moves) | Not adopted: the page has no gesture code of its own (`mountMapView` is the library's and unchanged to the byte). Candidate for a later round (inertia, `fit` to a region on focus). |
| `fitCamera` (0.16) | Not adopted yet: the page's `fitZoom` is two lines tuned to the Faerûn extent; `fitCamera` with the frame's extent would do the same. |
| `/content/levels` (coarse and full files) | Not adopted: the atlas is one 71 KB file, 39 KB with Brotli on the wire; the map's first frame is at LCP + 0.3 s (performance.md). A coarse level would be the next step if that gap matters. |
| `borderClasses` | Not adopted: all borders share one pen by design; sea-to-sea borders could be lightened later. |
| `/raster` Worker rendering | Not adopted: main-thread blocking time on the map is low (performance.md). |
| `splitLayerAtAntimeridian` / `caps: 'd3'`, `windForSphere`, `ringWinding` change, `sphereSurface` | Not applicable: Faerûn is far from ±180° and the poles; refinement happens in the plane. |
| `featurePaths` winding change (0.16) | No effect: the page passes only the Sphere and lines to `featurePaths`. |
| `nearestRegion`, `unionRegions`, shapefile, contours, `locateOnSphere`, `outlineContentPack({datings})` | Not applicable today. `locateOnSphere` could later place cities from the sourcebooks' distance statements instead of hand-written coordinates. |

## Open (generic needs, after 0.17.0)

1. **Topology arcs independent of ring start.** `buildRegionTopology` cuts an arc where a ring starts even when that
   point is no junction, so the same partition gives different arcs (and bytes) depending on where each ring begins:
   `seedPartition`'s rings gave 312 arcs where polygon-clipping's gave 284 for identical geometry. Arcs should break only
   at junctions (vertices with three or more regions, or a change of neighbour). The site keeps a small ring-reordering
   helper in `scripts/build-map.ts` until then.
2. **Label generators should accept d3's `GeoProjection` type.** `LabelProjection.stream` is typed `(sink: object) =>
   {point}`, which TypeScript does not accept from `GeoProjection` (`(stream: GeoStream) => GeoStream`); every page
   casts the projection. The type should take a d3 projection as it is.
3. **More places for a region label.** `regionLabelCandidates` gives one candidate per anchor (pole, centroid, parts),
   so a name loses to a city marker on its pole. The map adds nudged copies (a line above/below, a third to either
   side) through the candidates extension point; an option (`offsets` or `spread`) on the generator would serve every
   atlas.
4. **Region painters as label sources.** A page that wants one layout must rebuild what the painter knows (which
   regions are drawn at this depth, their names and font). A `painter.labelRequests(projection, {label, font})`
   returning `LabelRequest`s would let pages mix painter labels into `layoutLabels` without that bookkeeping.
5. **First-screen budget in the site kit.** `orbcraft-site` has no `size` command; the site keeps
   `scripts/first-screen-size.ts` (entry, static imports, the route's preloaded chunks, Brotli 11, budget). A budget
   over Vite's manifest per route belongs in `./site`.
6. **Route preloads as a bundler plugin.** `vite.config.ts` writes an inline script that starts each route's chunks
   and data (atlas, outline) as preloads before the shell runs. Several sites do the same by hand; `/bundler` could
   offer `routePreload({routes, data})`.
7. **Interaction timings in `./perf`.** `measurePages` gives load metrics only; wheel zoom, projection switch and click
   latency under the phone preset were measured with a page-specific script. An `interactions` hook (steps run after
   the mark, timed to the next painted frame) would make these comparable across sites.
8. **`orbcraft-phone-perf` through vercel.json.** The command serves `--dist` with plain static rules; measuring a build
   as deployed (Brotli copies, rewrites) needs `serveVercel` from a script. A `--site` flag (serve by
   `site.config.mjs`) would close the gap.
9. **`transformRegionLayer` without densification.** `maxSegment` is required; a layer that is already dense passes
   `Infinity`. It should be optional (no densification when omitted).
10. **A year's slots from a day calendar.** The calendar page needs the year's slots with their first day (to lay out
    months and festivals); `src/calendar/harptos.ts` derives them with `slotDays` and `dayNumber`. A
    `calendar.yearSlots(year)` would remove that adapter.
11. **Faster graticule label requests.** `graticuleLabelRequests` costs about 2.3 ms a frame on this map against
    0.09 ms for `graticuleLabels` (Bun; four times that on a phone): it projects every point of every line through the
    d3 stream to find edge crossings and samples. The map feeds it a precision-5 copy of the graticule while the camera
    moves. Edge crossings found on a coarse pass and refined only near the canvas edges would make the full lines
    affordable per frame.
12. **Placements on the page.** No React component shows `Placement` (or locators); entries show the map claim as
    text. A small `PlacementNote` in `./react/content` would make the basis visible wherever a position is shown.

## Met since the first version

The first version's five needs are met by the library: seeded partition within a mask (0.16 `seedPartition`, 0.17 mask
steps), day-level calendars (0.16 `/content/days`), a plane frame defined as a projection of its parent (0.16
`FrameLink`), point and region labels in one budget (0.17 `./labels`), and a shared phone measurement (0.16 `./perf`).

## Orbcraft 0.20.0 upgrade (2026-12-12)

The site now uses these library features in place of its own code:

- 1: `ringStarts` is false by default. The site's ring-start reordering is gone, and the map has 284 → 259 arcs and 71,381 → 71,070 B. The vertices are unchanged.
- 2: d3 projections are used directly as `LabelProjection`.
- 9: `transformRegionLayer` is called without `maxSegment`.
- 10: `yearSlots`.

Shipped in the library but not adopted in this round:

- 5: `orbcraft-site size`.
- 6: `routePreload`.
- 7: `perf.interactions` and `./perf/steps`.
- 8: `--site`.
- 11: faster `graticuleLabelRequests`.
- 12: `./react/model` `PlacementBadge`.

Still open: 3 (more candidates per region label), now partly covered by `visibleRegionLabelCandidates`.

## orbcraft 0.23.0 (2026-12-15)

- Adopted `localized` and `NAME_STANDING_LABELS` of `./content`. Nothing new is missing; item 3 (more candidates per region label) is still open.

## orbcraft 0.24.0 (2026-12-15)

Adopted (items of the 0.20.0 list closed):

- 5: `orbcraft-site size` (`firstScreen: {from: 'html', route: '/', data: [...], budget: 160 KiB}`); `scripts/first-screen-size.ts` deleted. The atlas `.bin` files and the outline are reported apart (`firstScreen.data`, 0.24.0).
- 6: `routePreload` of `./bundler` (0.24.0 takes `{public: 'content/outline.json'}` as data; `checkData: 'error'`); the site's 40-line plugin deleted.
- 12: `PlacementBadge` of `./react/model` on entry pages; names through `NameList` of `./react/content`.
- 3: more candidates per region label: resolved, `regionLabelCandidates(..., {offsets: nudgeOffsets(width, 13)})` replaces `nudged()`.
- `fetchBytes` of `./data/bytes` replaces `bytes()` in `src/map/atlas.ts`.

Still open:

- 7, 8: `perf.interactions` / `orbcraft-phone-perf --site` not wired (measurement only; nothing to delete).
- 11: faster `graticuleLabelRequests` (the map still uses a coarse graticule while the camera moves).
- A projection menu table shared by the sites (`PROJECTIONS` in `MapPage.tsx`, with hand-written Chinese names).

Deferred this round (from the 2026-12-15 plan):

- `TimeText` / `EraList` on the calendar page: Dale Reckoning is the only era, and the day and festival dates come from the site's Harptos converter; nothing to replace yet.
- `placeDescribed` notes: the places have no relative descriptions ("at the mouth of", "between") to place from; writing them is content work.
- Curved river and mountain names (`curvedLabelCandidates`): medium; needs a frame-time check while dragging.

## orbcraft 0.25.0 (2026-12-15)

Resolved by the library:

- **Projection menu table** (0.24.0 entry): resolved, `./projections/catalog`'s choices (`<name>Choice`, `choice.load()`) in place of `PROJECTIONS`' hand-written names and loaders in `MapPage.tsx`; the Faerûn plane and the globe keep the site's names. The other names are now the library's (等积地球, 球面投影（立体）, 兰伯特方位等积, 兰伯特等角圆锥).
- **Curved river and range names** (deferred in 0.24.0): done with `curvedLineLabelCandidates` (lines in Toril's positions, `maxTurn` π/3, `spacing` 12), `glyphAdvances` and `drawGlyphs`, zoomed in and at rest only. The editors' lines are short against their names, so few fit (one or two per view at the zoom of a city); the canvas reports `data-line-labels`.
- **Budget items**: closed. `firstScreen.budget` removed; `orbcraft-site size` reports only.

Still open:

- 7, 8: `perf.interactions` / `orbcraft-phone-perf --site` not wired (measurement only; nothing to delete).
- `createMapLabels`: the macro-region layer is only outlined (`painter.outline`), not drawn, so its names cannot be handed over through `painter.draw`; the page keeps its own request loop (`regionLabelCandidates` with `nudgeOffsets`), which is already one layout.
- `TimeText` / `EraList` and `placeDescribed`: unchanged from 0.24.0 (nothing to replace; no relative descriptions to place from).

## orbcraft 0.26.0 (2026-12-15)

Resolved by the library:

- **`createMapLabels` on a painter's outline-only layer** (0.25.0 entry): `addAreaLabels(labels, regions, p, {anchors: item => painter.labelAnchors(item.id, regionLabelAnchors)})` hands the macro-region names over without drawing the layer; with `addCurvedLineLabels` for ranges and rivers and `labels.graticule(...)`, the page's request loop and its three draw branches are gone (`drawMapLabel` / `drawCurvedLabel`). One more river name fits at Baldur's Gate's zoom.
- **`orbcraft-phone-perf --site`, `perf.interactions`** (0.24.0/0.25.0 entries 7, 8): wired, a `perf` block in `site.config.mjs` (pages, mobile preset, `map-drawn`, a drag and a wheel step on the canvas); `npm run perf` is `orbcraft-phone-perf --site`. First frame 1.7 s (throttled phone profile), drag p95 152 ms, wheel p95 161 ms.
- **`TimeText`** on the calendar page's chronicle (`calendar` `yearFormat`, `grouping: false` give "1358 DR"). `EraList` has nothing to show: DR is the only era.

Still open:

- `placeDescribed` notes: the places have no relative descriptions ("at the mouth of", "between") to place from; writing them would be inventing placements, so it stays out.
- Faster `graticuleLabelRequests` while the camera moves (the map still uses the coarse graticule then).

New: none.

## Orbcraft 0.27.0

- Adopted the shared style sheets and parchment preset with site colour overrides, shell and navigation, map cards, and UI states. Map painting follows live colour-scheme changes.
- At high zoom the same editorial coordinates support smaller area labels and improved place-label priority. Cards surface the existing area relationship. Official-resolution geometry and additional locations require independently checked evidence.
