// Loads the built atlas: the partition (two layers on shared arcs, with levels of detail) and the lines. The host
// sends the .bin files Brotli-compressed (orbcraft-site precompress and the vercel.json rewrites, site.config.mjs).
import { decodeRecords, decodeRegionTopology, type DetailLevels, type RegionTopology } from '@dajiaohuang/orbcraft/content'
import { fetchBytes } from '@dajiaohuang/orbcraft/data/bytes'
import atlasUrl from './faerun.bin?url'
import linesUrl from './lines.bin?url'

export interface LineRecord { id: string; kind: 'river' | 'road' | 'range'; name: { en: string; zh: string }; geometry: GeoJSON.LineString }
export interface Atlas { topology: RegionTopology; detail?: DetailLevels; lines: LineRecord[] }

let atlas: Promise<Atlas> | undefined
export function loadAtlas(): Promise<Atlas> {
  return atlas ??= Promise.all([fetchBytes(atlasUrl), fetchBytes(linesUrl)]).then(([regions, lines]) => {
    const { topology, detail } = decodeRegionTopology(regions)
    return { topology, detail, lines: decodeRecords(lines) as unknown as LineRecord[] }
  })
}
