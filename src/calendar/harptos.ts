// The Calendar of Harptos, day by day. Orbcraft's time systems count years (Dale Reckoning here); days within a
// year are the site's own (docs/library-needs.md). Day 1 is 1 Hammer; festival days belong to no month.
import { FESTIVALS, MONTHS, type Festival, type Month } from '../../data/calendar'

export const isShieldmeetYear = (year: number) => ((year % 4) + 4) % 4 === 0
export const daysInYear = (year: number) => 365 + (isShieldmeetYear(year) ? 1 : 0)

export type Slot = { kind: 'month'; month: Month; start: number } | { kind: 'festival'; festival: Festival; day: number }
/** The year in order: months (thirty days each) and the festival days between them. */
export function yearLayout(year: number): Slot[] {
  const out: Slot[] = []
  let day = 1
  for (const month of MONTHS) {
    out.push({ kind: 'month', month, start: day })
    day += 30
    for (const festival of FESTIVALS) {
      if (festival.after !== month.number || (festival.leapOnly && !isShieldmeetYear(year))) continue
      out.push({ kind: 'festival', festival, day })
      day += 1
    }
  }
  return out
}

export type HarptosDate = { kind: 'month'; month: Month; day: number; tenday: number } | { kind: 'festival'; festival: Festival }
/** The date of a day of the year (1-based). */
export function dateOfDay(year: number, dayOfYear: number): HarptosDate {
  if (!Number.isInteger(dayOfYear) || dayOfYear < 1 || dayOfYear > daysInYear(year)) throw new RangeError(`day ${dayOfYear} is not in ${year} DR`)
  for (const slot of yearLayout(year)) {
    if (slot.kind === 'festival' && slot.day === dayOfYear) return { kind: 'festival', festival: slot.festival }
    if (slot.kind === 'month' && dayOfYear >= slot.start && dayOfYear < slot.start + 30) {
      const day = dayOfYear - slot.start + 1
      return { kind: 'month', month: slot.month, day, tenday: Math.ceil(day / 10) }
    }
  }
  throw new RangeError(`day ${dayOfYear} is not in ${year} DR`)
}
/** The day of the year of a month's day. */
export function dayOfDate(year: number, monthNumber: number, day: number): number {
  const slot = yearLayout(year).find(s => s.kind === 'month' && s.month.number === monthNumber)
  if (!slot || slot.kind !== 'month' || day < 1 || day > 30) throw new RangeError('no such date')
  return slot.start + day - 1
}
