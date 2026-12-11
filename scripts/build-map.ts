// Builds the Faerûn partition from data/geography.ts and writes src/map/faerun.bin (orbcraft.regions, two layers
// sharing arcs, with levels of detail) and src/map/lines.bin (orbcraft.records/v1).
//   bun scripts/build-map.ts            write the files
//   bun scripts/build-map.ts --verify   rebuild in memory and fail if the committed files differ
// Steps: seedPartition (Orbcraft) gives every region the part of its mask nearest its seeds, the water mask built
// from the outer ocean, the islands taken out of it and the inland seas added, the land the rest of the extent; then
// refineRegionLayer in the Faerûn plane, the move onto Toril (the frame's local-plane link, frames.ts), the
// macro-regions dissolved, ranked and encoded.
import { readFileSync, writeFileSync } from 'node:fs'
import type { Polygon } from 'geojson'
import {
  checkRegionTopology, dissolveRegions, encodeRecords, encodeRegionTopology, rankRegionTopology,
  refineLine, refineRegionLayer, regionLayerStats, buildRegionTopology, type Region, type RegionLayer,
} from '@dajiaohuang/orbcraft/content'
import { roundingGuard } from '@dajiaohuang/orbcraft/content/repair'
import { seedPartition } from '@dajiaohuang/orbcraft/content/seeds'
import { EXTENT, GROUPS, ISLANDS, LINES, MOONSEA, OCEAN, REGIONS, SEA_OF_FALLEN_STARS, type XY } from '../data/geography'
import { faerunToToril } from '../src/world/frames'
import { DETAIL_TOLERANCES } from '../src/map/detail'

const verify = process.argv.includes('--verify')
const polygon = (ring: readonly XY[]): Polygon => ({ type: 'Polygon', coordinates: [[...ring.map(([x, y]) => [x, y]), [ring[0][0], ring[0][1]]]] })
const { x0, y0, x1, y1 } = EXTENT

const partition = seedPartition({
  surface: 'plane',
  masks: [
    { id: 'water', kind: 'water', geometry: [
      { add: polygon(OCEAN) },
      { subtract: { type: 'MultiPolygon', coordinates: ISLANDS.map(island => polygon(island.ring).coordinates) } },
      { add: polygon(SEA_OF_FALLEN_STARS) }, { add: polygon(MOONSEA) },
    ] },
    // Listed after the water, so it is the rest of the extent.
    { id: 'land', kind: 'land', geometry: polygon([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]) },
  ],
  seeds: REGIONS.flatMap(region => region.seeds.map((point, i) => ({ id: `${region.id}#${i}`, point: [point[0], point[1]], region: region.id, mask: region.kind }))),
  layer: { id: 'regions', title: { en: 'Regions of Faerûn', zh: '费伦地区' }, frame: 'faerun', claims: ['claim-map-editorial'] },
})
if (partition.empty.length) throw Error(`build-map: no ground inside the cells of ${partition.empty.join(', ')}`)
const byId = new Map(partition.layer.regions.map(region => [region.id, region]))
// The order of data/geography.ts (land, then water), names and macro-region from there.
// Rings as polygon-clipping wrote them before 0.17 (each from its lowest-left vertex; holes and polygons in that
// order): the topology cuts arcs at ring starts that lie on no junction, so this keeps the arcs and the bytes of the
// earlier build.
const lowerLeft = (a: number[], b: number[]) => Math.abs(a[0] - b[0]) > 1e-9 ? a[0] - b[0] : a[1] - b[1]
const fromLowestLeft = (ring: number[][]) => {
  const open = ring.slice(0, -1)
  let k = 0
  open.forEach((point, i) => { if (lowerLeft(point, open[k]) < 0) k = i })
  const turned = [...open.slice(k), ...open.slice(0, k)]
  return [...turned, turned[0]]
}
const lowestLeft = (a: number[][], b: number[][]) => lowerLeft(a[0], b[0])
const ordered = (polygon: number[][][]) => { const rings = polygon.map(fromLowestLeft); return [rings[0], ...rings.slice(1).sort(lowestLeft)] }
const startLowestLeft = (geometry: Region['geometry']): Region['geometry'] => geometry.type === 'Polygon'
  ? { type: 'Polygon', coordinates: ordered(geometry.coordinates) }
  : { type: 'MultiPolygon', coordinates: geometry.coordinates.map(ordered).sort((a, b) => lowestLeft(a[0], b[0])) }
const planeRegions: Region[] = [...REGIONS.filter(r => r.kind === 'land'), ...REGIONS.filter(r => r.kind === 'water')].map(region => ({
  id: region.id, name: { en: region.en, zh: region.zh }, attributes: { group: region.group }, kind: region.kind, geometry: startLowestLeft(byId.get(region.id)!.geometry),
}))
const planeLayer: RegionLayer = { ...partition.layer, regions: planeRegions }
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
// roundingGuard decodes the 4-digit bytes and checks every layer at every level; it repairs (or throws) only if
// rounding broke the partition, and otherwise returns the plain encoding.
const atlas = encodeRegionTopology(topology, { digits: 4, detail, verify: roundingGuard })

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
