// The three nested frames of the atlas, outermost first. Only their nesting comes from the setting; every number
// here is an editorial choice, stated in docs/licensing.md and on the About page.
import type { WorldFrame } from '@dajiaohuang/orbcraft/content'
import { frameToParent } from '@dajiaohuang/orbcraft/content/frames'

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
    // A diagram, not a map: positions are orbit ranks, with no distances (Orbcraft's schematic frame).
    id: 'realmspace', label: { en: 'Realmspace (crystal sphere)', zh: '国度空间（水晶天球）' }, shape: 'schematic', unit: 'orbit rank',
    nature: 'illustrative', extent: [-9, -9, 9, 9],
  },
  {
    id: 'toril', label: { en: 'Toril (body-fixed, degrees)', zh: '托瑞尔（固连坐标，度）' }, shape: 'sphere', radiusM: TORIL_RADIUS_M,
    nature: 'editorial', parent: { frame: 'realmspace', position: [0, 3] },
  },
  {
    id: 'faerun', label: { en: 'Faerûn regional plane (hundreds of miles)', zh: '费伦区域平面（百英里）' }, shape: 'plane', unit: '100 mi',
    nature: 'editorial', extent: [-11.5, -19, 24.5, 9.5],
    parent: {
      frame: 'toril', position: [...FAERUN_ON_TORIL],
      link: { kind: 'local-plane', projection: 'azimuthal-equidistant', center: [...FAERUN_ON_TORIL], origin: [...FAERUN_ANCHOR], metresPerUnit: FAERUN_UNIT_M },
    },
  },
]

/**
 * A point of the Faerûn plane on Toril (the frame's `local-plane` link: azimuthal equidistant about FAERUN_ANCHOR, so
 * distance and bearing are kept from it), rounded to 6 decimals (about 0.1 m) as the atlas stores positions.
 */
export function faerunToToril(point: readonly [number, number]): [number, number] {
  const [lon, lat] = frameToParent(frames[2], frames[1], [point[0], point[1]])!
  return [Number(lon.toFixed(6)), Number(lat.toFixed(6))]
}
