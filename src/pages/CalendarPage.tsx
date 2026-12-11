// The Calendar of Harptos for any year in Dale Reckoning, a date converter, and the chronicle on the DR axis. Years
// are placed with Orbcraft's time system (formatInCalendar) and the events found with its time index.
import { useEffect, useMemo, useState } from 'react'
import { createTimeIndex, formatInCalendar, type ContentEvent } from '@dajiaohuang/orbcraft/content'
import { MONTHS } from '../../data/calendar'
import { dateOfDay, dayOfDate, daysInYear, isShieldmeetYear, yearLayout } from '../calendar/harptos'
import { loadOutline, type Outline } from '../content'
import { pick, useLang, useT } from '../i18n'
import { Link } from '../link'
import { axisToDr, daleReckoning, drToAxis } from '../world/world'

const DR = daleReckoning.calendars[0]

export default function CalendarPage() {
  const lang = useLang(), t = useT()
  const [year, setYear] = useState(1492)
  const [day, setDay] = useState(1)
  const [outline, setOutline] = useState<Outline | null>(null)
  useEffect(() => { loadOutline().then(setOutline, () => undefined) }, [])
  const layout = useMemo(() => yearLayout(year), [year])
  const date = dateOfDay(year, Math.min(day, daysInYear(year)))
  const index = useMemo(() => createTimeIndex(outline?.events ?? [], (e: ContentEvent) => e.time), [outline])
  const events = useMemo(() => [...(outline?.events ?? [])].sort((a, b) => b.time.older - a.time.older), [outline])
  const atYear = index.at(drToAxis(year))
  const fmt = (value: number) => formatInCalendar(DR, value, lang)
  const dateText = date.kind === 'month'
    ? (lang === 'zh' ? `${year} DR ${date.month.zh}${date.day}日（第${date.tenday}旬）` : `${date.day} ${date.month.en}, ${year} DR (tenday ${date.tenday})`)
    : (lang === 'zh' ? `${year} DR ${date.festival.zh}` : `${date.festival.en}, ${year} DR`)
  return (
    <article className="page">
      <h1>{t('Calendar of Harptos & Dale Reckoning', '哈普托斯历与谷地纪年')}</h1>
      <p className="lede">{t(
        'Faerûn counts days by the Calendar of Harptos — twelve months of three tendays, with five festival days between months and Shieldmeet every fourth year — and years by Dale Reckoning (DR), counted from the raising of the Standing Stone.',
        '费伦以哈普托斯历计日——十二个月，每月三旬，月与月之间有五个节日，每四年另加盾会日——以谷地纪年（DR）计年，自立石之约起算。')}</p>
      <div className="calendar-controls">
        <label>{t('Year (DR)', '年份（DR）')} <input type="number" value={year} onChange={e => setYear(Math.trunc(Number(e.target.value) || 0))} /></label>
        <label>{t('Day of year', '年内第几日')} <input type="number" min={1} max={daysInYear(year)} value={day} onChange={e => setDay(Math.max(1, Math.min(daysInYear(year), Math.trunc(Number(e.target.value) || 1))))} /></label>
        <output>{dateText}</output>
        <span className="sub">{isShieldmeetYear(year) ? t('Shieldmeet year: 366 days', '盾会年：366 日') : t('365 days', '365 日')}</span>
      </div>
      <div className="harptos">
        {layout.map(slot => slot.kind === 'month' ? (
          <section key={slot.month.id} className="month">
            <h3><Link to={`/entries/${slot.month.id}`}>{lang === 'zh' ? slot.month.zh : slot.month.en}</Link> <span className="sub">{pick(slot.month.epithet, lang)}</span></h3>
            <div className="days">{Array.from({ length: 30 }, (_, i) => (
              <button key={i} className={slot.start + i === day ? 'day on' : 'day'} onClick={() => setDay(slot.start + i)}>{i + 1}</button>
            ))}</div>
          </section>
        ) : (
          <button key={slot.festival.id} className={slot.day === day ? 'festival on' : 'festival'} onClick={() => setDay(slot.day)}>
            {lang === 'zh' ? slot.festival.zh : slot.festival.en}
          </button>
        ))}
      </div>
      <p className="note">{t('Month names are the setting’s; the Chinese renderings of months and festivals are the editors’.', '月份名称出自设定；月份与节日的中文译名为编者所拟。')}
        {' '}<button className="linklike" onClick={() => setDay(dayOfDate(year, MONTHS[6].number, 30) + 1)}>{t('Go to Midsummer', '跳到仲夏节')}</button></p>

      <h2>{t('Chronicle', '编年')}</h2>
      {atYear && atYear.length > 0 && <p className="sub">{t(`In ${year} DR:`, `${year} DR 正在发生：`)} {atYear.map(e => pick(e.title as { en: string; zh: string }, lang)).join(' · ')}</p>}
      <ol className="chronicle">
        {events.map(event => (
          <li key={event.id}>
            <button className="year" onClick={() => setYear(axisToDr(event.time.older))}>
              {fmt(event.time.older)}{event.time.younger !== event.time.older ? ` – ${axisToDr(event.time.younger)}` : ''}
              {event.time.uncertaintyLevel ? (lang === 'zh' ? '（约）' : ' (c.)') : ''}
            </button>
            <div>
              <strong>{pick(event.title as { en: string; zh: string }, lang)}</strong>
              <p>{pick(event.summary as { en: string; zh: string }, lang)}</p>
              {event.regions && <p className="sub">{event.regions.map(id => {
                const place = outline?.byId.get(id)
                return place ? <Link key={id} to={`/entries/${id}`}>{pick(place.name as { en: string; zh: string }, lang)} </Link> : null
              })}</p>}
            </div>
          </li>
        ))}
      </ol>
      <p className="note">{t('Each date carries the editors’ confidence in the year; open an event’s places for the full entries. Dates not checked against a book are marked medium or low in the data.', '每个年代都带有编者对该年份的把握程度；条目页列出出处。未与书籍逐一核对的年代在数据中标为中或低把握。')}</p>
    </article>
  )
}
