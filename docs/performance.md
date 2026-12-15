# Performance (first version, 2026-12-11)

2026-12-15, orbcraft 0.25.0: no size budget any more. `firstScreen.budget` (160 KiB) is gone from `site.config.mjs`;
`orbcraft-site size` still measures and prints the first screen. The budgets named below are history.

## First screen (home page = map)

`bun run size` — the entry script, its static imports, the stylesheet and the map route's preloaded chunks, at
Brotli quality 11: **5 files, 342,779 B raw, 102,876 B Brotli** (budget 163,840 B = 160 KB).

| file | raw | Brotli 11 |
| --- | ---: | ---: |
| index (React, shell) | 227,113 | 61,379 |
| MapPage (Orbcraft view, overlays, d3-geo parts) | 109,666 | 39,177 |
| stylesheet + two small shared chunks | 6,000 | 2,147 |

`firstScreenGuard()` passes (no module only `import()` reaches is in the shell's chunks); `splitModules()` and
`copySharedChunks()` are on. The built index.html preloads the route's chunks, the atlas (.bin) and the outline
before the shell runs. The atlas is stored gzipped (47 KB regions + 4 KB lines) and inflated with DecompressionStream.

## Mobile measurement

`bun scripts/perf/serve.ts dist 4318` + `bun scripts/perf/measure.ts http://127.0.0.1:4318 5`: Lighthouse's mobile
preset reproduced in local Edge through the DevTools protocol (390×844, DPR 3, 4× CPU slowdown, 150 ms RTT,
1.6 Mbps down / 750 kbps up, cold cache), median of 5 runs, one browser at a time. Not Lighthouse itself (not
installed on this machine).

| route | FCP | LCP | map first frame | transferred | of it JS |
| --- | ---: | ---: | ---: | ---: | ---: |
| / | 516 ms | 1,636 ms | 1,896 ms | 177 KB | 100 KB |
| /entries/waterdeep-city | 512 ms | 1,924 ms | — | 112 KB | 63 KB |
| /calendar | 520 ms | 1,536 ms | — | 95 KB | 67 KB |

All under the 2.5 s LCP target. The shell's heading is in index.html, so the first paint does not wait for scripts.

## Caching (first version; superseded below)

`vercel.json` was written by a site script from `vercelBrotliRoutes`: hashed `/assets/*` immutable for a year;
`/content/*` (fixed names) and every route's HTML `no-cache`; js|css|json precompressed.

# Orbcraft 0.17.0 (2026-12-11)

Builds compared: the 0.15.9 build of the first version and the 0.17.0 build with this round's changes, each served
as its own vercel.json says (`serveVercel` of `./site`, Brotli copies and rewrites), measured alternately on one
machine (other site agents were running browsers at the same time, so absolute numbers vary between sessions; the
alternation keeps the comparison fair). Script: `orbcraft-phone-perf`'s `measurePages` (Lighthouse mobile preset:
412 × 823 at 1.75×, 4× CPU, 150 ms RTT, 1.6 Mbit/s), plus three interactions on the map under the same CPU slowdown,
timed from the input event to the second animation frame after it.

## Sizes

| | 0.15.9 | 0.17.0 |
| --- | ---: | ---: |
| First screen (`bun run size`, Brotli 11) | 102,876 B, 5 files | 104,975 B, 4 files |
| Atlas on the wire (regions + lines) | 46,657 + 4,008 B gzip (page inflated it) | 39,345 + 3,334 B Brotli 11 (host sends it) |
| Build (`dist/`, before precompression) | 1,205,643 B, 38 files | 1,251,859 B, 37 files |
| Build after precompression | 1,521,340 B, 73 files | 1,612,272 B, 73 files |
| MapPage chunk | 109.7 kB (44.6 kB gzip) | 117.7 kB (47.8 kB gzip): `./labels`, `./overlays/pick` |
| CalendarPage chunk | 14.3 kB | 11.9 kB: day calendar in, world profiles out |

The first screen grows by 2.1 KB (the label engine); the atlas shrinks by 8 KB on the wire, so the map route transfers
less in all. Deployment upload: 48 of 58 tracked files after `.vercelignore`.

## Mobile load (median of 6 runs each, alternating)

| route | FCP | LCP | map first frame | TBT | transferred | JS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| / before | 492 ms | 1,556 ms | 1,851 ms | 604 ms | 179.0 KB | 100.1 KB |
| / after | 496 ms | 1,528 ms | 1,822 ms | 756 ms | 173.2 KB | 101.9 KB |
| /entries/waterdeep-city before | 468 ms | 1,656 ms | — | 83 ms | 113.4 KB | 63.1 KB |
| /entries/waterdeep-city after | 480 ms | 1,692 ms | — | 95 ms | 113.4 KB | 63.0 KB |
| /calendar before | 472 ms | 1,388 ms | — | 206 ms | 96.2 KB | 67.2 KB |
| /calendar after | 476 ms | 1,424 ms | — | 241 ms | 95.0 KB | 65.9 KB |

That run used the first label version, which measured every label's text on every frame. After caching widths and
finding graticule labels on coarser lines while the camera moves (second run, map route only, a quieter machine):

| / | LCP | map first frame | TBT |
| --- | ---: | ---: | ---: |
| before | 1,420 ms | 1,723 ms | 314 ms |
| after | 1,408 ms | 1,720 ms | 371 ms |

## Interactions on the map (phone preset, 4× CPU; medians of 24 wheel steps, 12 projection switches, 12 clicks)

| | wheel zoom | projection switch | click (select) |
| --- | ---: | ---: | ---: |
| 0.15.9 | 123 ms | 148 ms | 54 ms |
| 0.17.0, final | 129 ms | 162 ms | 70 ms |
| 0.17.0, first label version | 246 ms (vs 208 in that run) | 279 ms (vs 246) | 124 ms (vs 89) |

The rest of the gap is the single label layout (more labels placed, graticule candidates at rest) and the region
anchors worked out on first use (11 ms for all 97 regions in Bun, once). The 2.5 s LCP target holds on every route;
the first-screen budget stays 160 KB (105 KB used).
