// Builds the Faerûn partition from data/geography.ts and writes src/map/faerun.bin (orbcraft.regions, two layers
// sharing arcs, with levels of detail) and src/map/lines.bin (orbcraft.records/v1).
//   bun scripts/build-map.ts            write the files
//   bun scripts/build-map.ts --verify   rebuild in memory and fail if the committed files differ
// Steps: Voronoi cells of each region's seeds (d3-delaunay), cut by the coast with polygon-clipping, snapped and
// checked with Orbcraft (snapRegionLayer, checkRegionTopology), refined with refineRegionLayer in the Faerûn plane,
// moved onto Toril (frames.ts), dissolved into the macro-regions, ranked and encoded.
import { readFileSync, writeFileSync } from 'node:fs'
import { Delaunay } from 'd3-delaunay'
import clipping, { type MultiPolygon, type Polygon, type Ring } from 'polygon-clipping'
import {
  buildRegionTopology, checkRegionTopology, dissolveRegions, encodeRecords, encodeRegionTopology, rankRegionTopology,
  refineLine, refineRegionLayer, regionLayerStats, snapRegionLayer, type Region, type RegionLayer,
} from '@dajiaohuang/orbcraft/content'
import { EXTENT, GROUPS, ISLANDS, LINES, MOONSEA, OCEAN, REGIONS, SEA_OF_FALLEN_STARS, type XY } from '../data/geography'
import { faerunToToril } from '../src/world/frames'
import { DETAIL_TOLERANCES } from '../src/map/detail'

const verify = process.argv.includes('--verify')
const close = (ring: readonly XY[]): Ring => {
  const out = ring.map(([x, y]) => [x, y] as [number, number])
  return [...out, out[0]]
}
const { x0, y0, x1, y1 } = EXTENT
const box: Polygon = [close([[x0, y0], [x1, y0], [x1, y1], [x0, y1]])]

const islands: MultiPolygon = ISLANDS.map(island => [close(island.ring)])
const ocean = clipping.difference([close(OCEAN)], islands)
const water = clipping.union(ocean, [close(SEA_OF_FALLEN_STARS)], [close(MOONSEA)])
const landMask = clipping.difference(box, water)

function ringArea(ring: Ring) {
  let sum = 0
  for (let i = 0; i < ring.length - 1; i++) sum += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1]
  return sum / 2
}
const polygonArea = (polygon: Polygon) => Math.abs(ringArea(polygon[0])) - polygon.slice(1).reduce((n, r) => n + Math.abs(ringArea(r)), 0)

/** The union of the Voronoi cells of every seed of each region, within a mask. */
function cells(kind: 'land' | 'water', mask: MultiPolygon) {
  const regions = REGIONS.filter(region => region.kind === kind)
  const seeds = regions.flatMap(region => region.seeds.map(seed => ({ region, seed })))
  const voronoi = Delaunay.from(seeds.map(s => s.seed as [number, number])).voronoi([x0, y0, x1, y1])
  return regions.map(region => {
    const own: Polygon[] = []
    seeds.forEach((s, i) => { if (s.region === region) own.push([voronoi.cellPolygon(i) as Ring]) })
    const shape = clipping.intersection(clipping.union(own[0], ...own.slice(1)), mask)
      .filter(polygon => polygonArea(polygon) > 1e-5)
    if (!shape.length) throw Error(`build-map: ${region.id} has no ${kind} inside its cells`)
    return { region, shape }
  })
}

const rounded = (shape: MultiPolygon) => shape.map(polygon => polygon.map(ring => ring.map(([x, y]) => [Number(x.toFixed(9)), Number(y.toFixed(9))])))
const pieces = [...cells('land', landMask), ...cells('water', water)]
const planeRegions: Region[] = pieces.map(({ region, shape }) => {
  const coordinates = rounded(shape)
  return {
    id: region.id,
    name: { en: region.en, zh: region.zh },
    attributes: { group: region.group },
    kind: region.kind,
    geometry: coordinates.length === 1 ? { type: 'Polygon', coordinates: coordinates[0] } : { type: 'MultiPolygon', coordinates },
  }
})

const planeLayer: RegionLayer = snapRegionLayer({
  id: 'regions', title: { en: 'Regions of Faerûn', zh: '费伦地区' }, frame: 'faerun', regions: planeRegions, claims: ['claim-map-editorial'],
}, 1e-6)
const problems = checkRegionTopology(planeLayer, { tolerance: 1e-7 })
if (problems.length) throw Error(`build-map: the plane partition has problems:\n${problems.slice(0, 20).map(p => `${p.region} ${p.kind} ${p.message}`).join('\n')}`)

// Coasts rougher than land borders; the map's own edge stays straight.
const onExtent = (a: number[], b: number[]) =>
  (a[0] === x0 && b[0] === x0) || (a[0] === x1 && b[0] === x1) || (a[1] === y0 && b[1] === y0) || (a[1] === y1 && b[1] === y1)
const kindOf = new Map(planeRegions.map(region => [region.id, region.kind]))
const refined = refineRegionLayer(planeLayer, {
  seed: 'toril-atlas/faerun/1', maxSegment: 0.07, maxDeviation: 0.35,
  lock: edge => onExtent(edge.a, edge.b),
  roughness: edge => {
    const kinds = new Set(edge.regions.map(id => kindOf.get(id)))
    return kinds.size > 1 || edge.regions.length === 1 ? 0.3 : kinds.has('water') ? 0.05 : 0.16
  },
})
const toToril = (shape: Region['geometry']): Region['geometry'] => shape.type === 'Polygon'
  ? { type: 'Polygon', coordinates: shape.coordinates.map(ring => ring.map(p => faerunToToril(p as unknown as XY))) }
  : { type: 'MultiPolygon', coordinates: shape.coordinates.map(polygon => polygon.map(ring => ring.map(p => faerunToToril(p as unknown as XY)))) }

const regionLayer: RegionLayer = {
  ...refined.layer, frame: 'toril',
  regions: refined.layer.regions.map(region => ({ ...region, geometry: toToril(region.geometry) })),
}
const torilProblems = checkRegionTopology(regionLayer, { tolerance: 1e-9 })
if (torilProblems.length) throw Error(`build-map: the Toril partition has problems:\n${torilProblems.slice(0, 20).map(p => `${p.region} ${p.kind} ${p.message}`).join('\n')}`)

const groupName = new Map(GROUPS.map(group => [group.id, group]))
const groupLayer: RegionLayer = {
  ...dissolveRegions(regionLayer, {
    group: region => region.attributes?.group as string,
    describe: (group, members) => ({ name: { en: groupName.get(group as never)!.en, zh: groupName.get(group as never)!.zh }, kind: members[0].kind }),
  }),
  id: 'groups', title: { en: 'Macro-regions of Faerûn', zh: '费伦大区' }, frame: 'toril', claims: ['claim-map-editorial'],
}

const topology = buildRegionTopology([regionLayer, groupLayer])
const detail = rankRegionTopology(topology, [...DETAIL_TOLERANCES])
const atlas = encodeRegionTopology(topology, { digits: 4, detail })

const lineRecords = LINES.map(line => ({
  id: line.id, kind: line.kind, name: { en: line.en, zh: line.zh },
  geometry: {
    type: 'LineString' as const,
    coordinates: refineLine(line.points.map(([x, y]) => [x, y]), { seed: `toril-atlas/lines/${line.id}`, maxSegment: 0.07, roughness: line.kind === 'road' ? 0.05 : 0.18 })
      .map(p => faerunToToril(p as unknown as XY)),
  },
}))
const lines = encodeRecords(lineRecords, { digits: 4 })

const stats = regionLayerStats(regionLayer)
const summary = {
  regions: regionLayer.regions.length, land: regionLayer.regions.filter(r => r.kind === 'land').length,
  water: regionLayer.regions.filter(r => r.kind === 'water').length, groups: groupLayer.regions.length,
  verticesBefore: refined.stats.verticesBefore, verticesAfter: refined.stats.verticesAfter,
  arcs: topology.arcs.length, atlasBytes: atlas.length, linesBytes: lines.length, stats,
}

const outputs: [string, Uint8Array][] = [['src/map/faerun.bin', atlas], ['src/map/lines.bin', lines]]
if (verify) {
  const stale = outputs.filter(([file, bytes]) => {
    try { return !Buffer.from(readFileSync(file)).equals(Buffer.from(bytes)) } catch { return true }
  })
  if (stale.length) { console.error(`build-map --verify: ${stale.map(([f]) => f).join(', ')} differ from data/geography.ts; run bun run map:build`); process.exit(1) }
  console.log(`build-map --verify: ok (${summary.regions} regions, ${summary.arcs} arcs, ${atlas.length} + ${lines.length} B)`)
} else {
  for (const [file, bytes] of outputs) writeFileSync(file, bytes)
  writeFileSync('docs/map-stats.json', JSON.stringify(summary, null, 2) + '\n')
  console.log(summary)
}
