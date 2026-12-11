# Performance (first version, 2026-12-11)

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

## Caching

`vercel.json` (written by `scripts/vercel-json.ts` from `vercelBrotliRoutes`): hashed `/assets/*` immutable for a
year; `/content/*` (fixed names) and every route's HTML `no-cache`. `scripts/precompress.ts` runs
`precompressAssets` on `dist/assets` and `dist/content` for js|css|json only, the same extensions the rewrites name.
