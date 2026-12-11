// The three nested frames of the atlas, outermost first. Only their nesting comes from the setting; every number
// here is an editorial choice, stated in docs/licensing.md and on the About page.
import type { WorldFrame } from '@dajiaohuang/orbcraft/content'
import { sphereDestination } from '@dajiaohuang/orbcraft/geodesy'

/**
 * Toril's radius. The sourcebooks describe Toril as an Earth-like world without one agreed figure, so the atlas
 * assumes Earth's mean radius. Distances on the globe follow from this assumption, not from canon.
 */
export const TORIL_RADIUS_M = 6_371_008.8
export const METRES_PER_MILE = 1609.344
/** Plane units of the Faerûn regional frame: hundreds of miles. */
export const FAERUN_UNIT_M = 100 * METRES_PER_MILE
/** Where the regional plane's point FAERUN_ANCHOR lies on Toril (editorial placement, longitude east, latitude north). */
export const FAERUN_ANCHOR: readonly [number, number] = [6.5, -4.5]
export const FAERUN_ON_TORIL: readonly [number, number] = [0, 40]

export const frames: WorldFrame[] = [
  {
    id: 'realmspace', label: { en: 'Realmspace (crystal sphere)', zh: '国度空间（水晶天球）' }, shape: 'plane', unit: 'orbit rank',
    nature: 'illustrative', extent: [-9, -9, 9, 9],
  },
  {
    id: 'toril', label: { en: 'Toril (body-fixed, degrees)', zh: '托瑞尔（固连坐标，度）' }, shape: 'sphere', radiusM: TORIL_RADIUS_M,
    nature: 'editorial', parent: { frame: 'realmspace', position: [0, 3] },
  },
  {
    id: 'faerun', label: { en: 'Faerûn regional plane (hundreds of miles)', zh: '费伦区域平面（百英里）' }, shape: 'plane', unit: '100 mi',
    nature: 'editorial', extent: [-11.5, -19, 24.5, 9.5], parent: { frame: 'toril', position: [...FAERUN_ON_TORIL] },
  },
]

/** A point of the Faerûn plane on Toril: azimuthal equidistant about FAERUN_ANCHOR (distance and bearing kept from it). */
export function faerunToToril([x, y]: readonly [number, number]): [number, number] {
  const dx = x - FAERUN_ANCHOR[0], dy = y - FAERUN_ANCHOR[1]
  const distance = Math.hypot(dx, dy) * FAERUN_UNIT_M
  if (distance === 0) return [FAERUN_ON_TORIL[0], FAERUN_ON_TORIL[1]]
  const bearing = Math.atan2(dx, dy) * 180 / Math.PI
  const [lon, lat] = sphereDestination([FAERUN_ON_TORIL[0], FAERUN_ON_TORIL[1]], bearing, distance, TORIL_RADIUS_M)
  return [Number(lon.toFixed(6)), Number(lat.toFixed(6))]
}
