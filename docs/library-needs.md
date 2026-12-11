# Library needs (Orbcraft 0.15.9)

What the site had to write itself because the library has no equivalent. Each is a minimal site-side version.

1. **Partition from seeds within a mask.** `scripts/build-map.ts` makes the region partition as the union of Voronoi
   cells of each region's seed points, cut by a land or water mask (d3-delaunay + polygon-clipping), then hands it to
   `snapRegionLayer`, `checkRegionTopology` and `refineRegionLayer`. A library `seededPartition({mask, seeds})` that
   returns a checked `RegionLayer` would let a site author a world as seeds and a coastline. (Stellaris and Arda each
   have their own variant of this.)
2. **Day-level fictional calendars.** `TimeSystem` calendars count years (`year-count`, `scaled`). The Calendar of
   Harptos (months of three tendays, intercalary festival days, a leap day every fourth year) is
   `src/calendar/harptos.ts`. A `kind: 'days'` calendar (months, intercalary days, leap rule) under a year-count
   calendar would cover Harptos, Tamrielic and similar settings.
3. **Plane frame defined as a projection of its parent.** The Faerûn plane is the azimuthal equidistant projection of
   Toril about an anchor (`src/world/frames.ts`, using `sphereDestination`). `WorldFrame.parent` holds only a position;
   a `parent.projection` (id and centre) plus `frameToParent` / `parentToFrame` would make nested frames convertible.
4. **Point labels with collision.** The map places settlement labels with its own box test; `drawMapPoints` has no
   label collision and `RegionPaintStyle.labelKeepOut` takes fixed rectangles, not the boxes of point labels drawn in
   the same frame. A shared label budget for region and point labels would avoid overlaps between the two.
5. **A Lighthouse-style measurement helper.** Every site has its own throttled browser script
   (`scripts/perf/measure.ts` here); a shared one in `/bundler` or a tools package would keep numbers comparable.
