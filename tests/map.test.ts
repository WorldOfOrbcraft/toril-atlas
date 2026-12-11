import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { checkRegionTopology, decodeRecords, decodeRegionTopology, regionAt, topologyToLayers } from '@dajiaohuang/orbcraft/content'
import { PLACES, REGIONS } from '../data/geography'
import { faerunToToril } from '../src/world/frames'

const { topology, detail } = decodeRegionTopology(new Uint8Array(readFileSync('src/map/faerun.bin')))
const [regions, groups] = topologyToLayers(topology)

test('the atlas holds every region and macro-region as a clean partition', () => {
  expect(regions.regions.map(r => r.id).sort()).toEqual(REGIONS.map(r => r.id).sort())
  expect(groups.regions).toHaveLength(13)
  expect(checkRegionTopology(regions)).toEqual([])
  expect(detail?.tolerances).toEqual([0, 0.02, 0.05, 0.1, 0.25])
})
test('every place lies in the region it is filed under, or on its coast', () => {
  const misplaced = PLACES.filter(place => {
    const found = regionAt(regions, faerunToToril(place.at))
    return found?.id !== place.region && found?.kind !== 'water'
  }).map(p => p.id)
  expect(misplaced).toEqual([])
})
test('the plane maps onto Toril with distances kept from the anchor', () => {
  const [lon, lat] = faerunToToril([6.5, -4.5])
  expect([lon, lat]).toEqual([0, 40])
  const waterdeep = faerunToToril([0, 0])
  expect(waterdeep[1]).toBeGreaterThan(44)
  expect(waterdeep[0]).toBeLessThan(-8)
})
test('lines decode with their names', () => {
  const lines = decodeRecords(new Uint8Array(readFileSync('src/map/lines.bin'))) as unknown as { id: string; name: { zh: string } }[]
  expect(lines.find(l => l.id === 'chionthar')?.name.zh).toBe('奇昂萨河')
})
