# Atlas of Toril · 托瑞尔地图集

An unofficial, non-commercial, bilingual (Chinese / English) fan atlas of Toril and Faerûn from the Forgotten Realms,
built on [Orbcraft](https://github.com/WorldOfOrbcraft).

Atlas of Toril is unofficial Fan Content permitted under the Fan Content Policy. Not approved/endorsed by Wizards.
Portions of the materials used are property of Wizards of the Coast. ©Wizards of the Coast LLC.
See [docs/licensing.md](docs/licensing.md).

## What is in it

- **Three nested frames**: Realmspace (crystal sphere, illustrative order of bodies) → Toril (sphere, body-fixed
  degrees; radius and placement are editorial assumptions) → the Faerûn regional plane (hundreds of miles, the
  azimuthal equidistant projection of Toril about its anchor). `src/world/frames.ts`.
- **Map**: 85 regions (73 land, 12 seas) in 13 macro-regions, one partition with shared arcs, refined and stored with
  levels of detail (`orbcraft.regions` v2, 71 KB, Brotli on the wire); 59 places; 11 rivers, roads and ranges (`orbcraft.records/v1`).
  Ten projections, the switch keeps the scale (`matchZoom`).
- **Calendar**: the Calendar of Harptos day by day and Dale Reckoning on Orbcraft's time system and time index.
- **Entries**: 185 entities, 167 with Chinese and English text, 15 dated events; each statement labelled as setting
  lore (editorial) or the editors' drawing (illustrative), with sources.

## Commands

```sh
bun install
bun run dev          # content + Vite dev server
bun run check        # typecheck, content validation, map verify, vercel.json (orbcraft-site), tests
bun run build        # content pack + production build
bun run size         # first-screen JS/CSS at Brotli 11 (reported, no budget)
bun run precompress  # Brotli copies of /assets and /content, the extensions vercel.json routes (site.config.mjs)
bun run smoke        # every route at desktop and phone size in headless Chromium, served as vercel.json says
bun run site:check   # vercel.json against the build, .vercelignore, docs/licensing.md
bun run serve        # the build as deployed, for measuring: orbcraft-phone-perf --url <origin> --pages /,/calendar
bun run map:build    # after editing data/geography.ts
bun run content:import   # merge writer drafts (content-drafts/) into data/entries.json
```

Docs: [licensing](docs/licensing.md) · [library needs](docs/library-needs.md) · [remaining work](docs/remaining.md) ·
[performance](docs/performance.md) · [draft review](content-drafts/review.md).
