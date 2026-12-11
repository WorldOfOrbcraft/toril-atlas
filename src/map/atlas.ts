// Loads the built atlas: the partition (two layers on shared arcs, with levels of detail) and the lines. The build
// stores both .bin files gzipped (hosts compress text types only); the dev server serves them plain.
import { decodeRecords, decodeRegionTopology, type DetailLevels, type RegionTopology } from '@dajiaohuang/orbcraft/content'
import atlasUrl from './faerun.bin?url'
import linesUrl from './lines.bin?url'

export interface LineRecord { id: string; kind: 'river' | 'road' | 'range'; name: { en: string; zh: string }; geometry: GeoJSON.LineString }
export interface Atlas { topology: RegionTopology; detail?: DetailLevels; lines: LineRecord[] }

async function bytes(url: string): Promise<Uint8Array> {
  const response = await fetch(url)
  if (!response.ok) throw Error(`${url}: ${response.status}`)
  const raw = new Uint8Array(await response.arrayBuffer())
  if (raw[0] !== 0x1f || raw[1] !== 0x8b) return raw
  const stream = new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Uint8Array(await new Response(stream).arrayBuffer())
}

let atlas: Promise<Atlas> | undefined
export function loadAtlas(): Promise<Atlas> {
  return atlas ??= Promise.all([bytes(atlasUrl), bytes(linesUrl)]).then(([regions, lines]) => {
    const { topology, detail } = decodeRegionTopology(regions)
    return { topology, detail, lines: decodeRecords(lines) as unknown as LineRecord[] }
  })
}
