// The Calendar of Harptos, day by day: Orbcraft's day calendar (/content/days) built from data/calendar.ts. Day 1 is
// 1 Hammer; festival days are intercalary slots between months; Shieldmeet exists only in years divisible by four.
// Days count from the start of 0 DR on the same axis as the Dale Reckoning time system (epochOffset DR_EPOCH).
import { createDayCalendar } from '@dajiaohuang/orbcraft/content/days'
import { FESTIVALS, MONTHS, type Festival, type Month } from '../../data/calendar'
import { DR_EPOCH } from '../world/world'

const slotOf = new Map<string, Month | Festival>()
export const harptos = createDayCalendar({
  id: 'harptos', epochOffset: DR_EPOCH,
  slots: MONTHS.flatMap(month => {
    slotOf.set(month.id, month)
    return [{ id: month.id, days: 30 }, ...FESTIVALS.filter(f => f.after === month.number).map(festival => {
      slotOf.set(festival.id, festival)
      return festival.leapOnly ? { id: festival.id, days: 0, leapDays: 1, intercalary: true } : { id: festival.id, days: 1, intercalary: true }
    })]
  }),
  leap: [{ every: 4, leap: true }], eras: [{ id: 'dr', zero: 0 }], week: { length: 10, reset: 'slot' },
})

export const isShieldmeetYear = (year: number) => harptos.isLeap(year)
export const daysInYear = (year: number) => harptos.daysInYear(year)

export type Slot = { kind: 'month'; month: Month; start: number } | { kind: 'festival'; festival: Festival; day: number }
/** The year in order: months (thirty days each) and the festival days between them. */
export function yearLayout(year: number): Slot[] {
  const start = harptos.yearStart(year)
  return harptos.definition.slots.flatMap((slot, i): Slot[] => {
    if (!harptos.slotDays(year, i)) return []
    const day = harptos.dayNumber({ year, slot: i, day: 1 }) - start + 1
    const item = slotOf.get(slot.id)!
    return item.kind === 'month' ? [{ kind: 'month', month: item, start: day }] : [{ kind: 'festival', festival: item, day }]
  })
}

export type HarptosDate = { kind: 'month'; month: Month; day: number; tenday: number } | { kind: 'festival'; festival: Festival }
/** The date of a day of the year (1-based). */
export function dateOfDay(year: number, dayOfYear: number): HarptosDate {
  if (!Number.isInteger(dayOfYear) || dayOfYear < 1 || dayOfYear > daysInYear(year)) throw new RangeError(`day ${dayOfYear} is not in ${year} DR`)
  const date = harptos.date(harptos.dayNumber({ year, dayOfYear }))
  const item = slotOf.get(date.slotId)!
  return item.kind === 'month' ? { kind: 'month', month: item, day: date.day, tenday: date.week! } : { kind: 'festival', festival: item }
}
/** The day of the year of a month's day. */
export function dayOfDate(year: number, monthNumber: number, day: number): number {
  const month = MONTHS.find(m => m.number === monthNumber)
  if (!month || day < 1 || day > 30) throw new RangeError('no such date')
  return harptos.dayNumber({ year, slot: month.id, day }) - harptos.yearStart(year) + 1
}
