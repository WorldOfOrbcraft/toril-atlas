// Dale Reckoning: the years of the atlas on Orbcraft's time axis. Kept apart from world.ts so that the calendar page
// does not carry the world's profiles.
import { fictionalTimeSystem } from '@dajiaohuang/orbcraft/content'

/** Axis value = DR_EPOCH − year (larger is older), so that every interval helper of Orbcraft works unchanged. */
export const DR_EPOCH = 1500
export const daleReckoning = fictionalTimeSystem('dale-reckoning', { en: 'Dale Reckoning', zh: '谷地纪年' }, {
  id: 'DR', label: { en: 'Dale Reckoning', zh: '谷地纪年' }, era: { en: 'DR', zh: 'DR' }, epochOffset: DR_EPOCH,
  // 1358 DR in both languages (the calendar page's date reads the same way), no thousands separator.
  grouping: false, yearFormat: { en: '{year} {era}', zh: '{year} {era}' },
})
export const drToAxis = (year: number) => DR_EPOCH - year
export const axisToDr = (value: number) => DR_EPOCH - value
