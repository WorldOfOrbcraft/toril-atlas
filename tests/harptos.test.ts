import { expect, test } from 'bun:test'
import { dayToAxis } from '@dajiaohuang/orbcraft/content/days'
import { dateOfDay, dayOfDate, daysInYear, harptos, yearLayout } from '../src/calendar/harptos'
import { drToAxis } from '../src/world/world'

test('a common year has 365 days, a Shieldmeet year 366', () => {
  expect(daysInYear(1491)).toBe(365)
  expect(daysInYear(1492)).toBe(366)
})
test('festivals fall between months', () => {
  expect(dateOfDay(1491, 31)).toMatchObject({ kind: 'festival', festival: { id: 'festival-midwinter' } })
  expect(dateOfDay(1491, 32)).toMatchObject({ kind: 'month', month: { id: 'month-alturiak' }, day: 1 })
  const midsummer = dayOfDate(1492, 7, 30) + 1
  expect(dateOfDay(1492, midsummer)).toMatchObject({ kind: 'festival', festival: { id: 'festival-midsummer' } })
  expect(dateOfDay(1492, midsummer + 1)).toMatchObject({ kind: 'festival', festival: { id: 'festival-shieldmeet' } })
  expect(dateOfDay(1491, midsummer + 1)).toMatchObject({ kind: 'month', month: { id: 'month-eleasis' }, day: 1 })
})
test('the last day is 30 Nightal and every day round-trips', () => {
  for (const year of [1491, 1492]) {
    expect(dateOfDay(year, daysInYear(year))).toMatchObject({ kind: 'month', month: { id: 'month-nightal' }, day: 30 })
    let months = 0
    for (let d = 1; d <= daysInYear(year); d++) {
      const date = dateOfDay(year, d)
      if (date.kind === 'month') { months++; expect(dayOfDate(year, date.month.number, date.day)).toBe(d) }
    }
    expect(months).toBe(360)
  }
  expect(yearLayout(1491).filter(s => s.kind === 'festival')).toHaveLength(5)
})
test('days sit on the Dale Reckoning axis', () => {
  for (const year of [-5, 0, 1372, 1492]) expect(dayToAxis(harptos, harptos.yearStart(year))).toBe(drToAxis(year))
})
