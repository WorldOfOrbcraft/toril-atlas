// Builds the atlas's content pack from data/ and writes what the site loads to public/content/:
//   outline.json   every item without evidence or long text (outlineContentPack), for the map, lists and calendar
//   search.json    the search index over names, aliases and summaries (buildSearchIndex)
//   manifest.json  the chunks and what each holds (contentPackManifest)
//   chunks/*.json  the full items by macro-region, Realmspace, calendar and chronicle (splitContentPack)
// and docs/content-audit.json (auditContentPack). Fails on any validateContentPack problem.
//   bun scripts/build-content.ts [--check]   --check builds in memory and writes nothing
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import {
  CONTENT_PACK_FORMAT, auditContentPack, buildSearchIndex, contentPackManifest, outlineContentPack, searchDocumentsOf,
  splitContentPack, validateContentPack, worldPackFields,
  type Claim, type ContentEntity, type ContentEvent, type ContentPack, type ContentRelation, type NameRecord, type Placement,
} from '@dajiaohuang/orbcraft/content'
import { decodeRegionTopology, topologyToLayers, regionLabelPoint } from '@dajiaohuang/orbcraft/content'
import { GROUPS, PLACES, REGIONS, type Named } from '../data/geography'
import { REALMSPACE } from '../data/realmspace'
import { FESTIVALS, MONTHS } from '../data/calendar'
import { CHRONICLE } from '../data/chronicle'
import { SOURCES, SOURCE_IDS } from '../data/sources'
import { CUSTOMARY_ZH } from '../data/names'
import { faerunToToril } from '../src/world/frames'
import { drToAxis } from '../src/world/time'
import { torilWorld } from '../src/world/world'

export interface DraftEntry {
  summary?: { en: string; zh: string }; body?: { en: string; zh: string }; sources?: string[]; uncertain?: string[]; locator?: string
}
const check = process.argv.includes('--check')
const entries: Record<string, DraftEntry> = existsSync('data/entries.json') ? JSON.parse(readFileSync('data/entries.json', 'utf8')) : {}

const claims: Claim[] = [
  { id: 'claim-map-editorial', subject: 'map', nature: 'illustrative', confidence: 'low', links: [{ sourceId: 'frcs-2001', relation: 'contextualizes' }],
    statement: { en: 'Coastlines, borders and positions are the atlas editors’ own drawing from published descriptions, not measurements or traced official maps.', zh: '海岸线、边界与位置均由本站编者依据已出版的描述自行绘制，并非测量数据，也未描摹官方地图。' } },
  { id: 'claim-realmspace-order', subject: 'realmspace', nature: 'editorial', confidence: 'medium', links: [{ sourceId: 'realmspace-1991', relation: 'supports' }],
    statement: { en: 'The order of the bodies of Realmspace from its sun follows the Spelljammer material; distances and sizes on the diagram are ranks only.', zh: '国度空间各天体距太阳的次序依据《魔法太空》资料；示意图中的距离与大小仅表示次序。' } },
  { id: 'claim-harptos', subject: 'calendar', nature: 'editorial', confidence: 'high', links: [{ sourceId: 'frcs-2001', relation: 'supports' }],
    statement: { en: 'The Calendar of Harptos has twelve months of thirty days, five festival days and Shieldmeet every fourth year.', zh: '哈普托斯历有十二个三十日的月份、五个节日，每四年另有盾会日。' } },
]
const claimFor = (id: string, sources: string[] | undefined): string[] => {
  const links = (sources ?? []).filter(source => SOURCE_IDS.has(source))
  if (!links.length) return []
  claims.push({
    id: `claim-${id}`, subject: id, nature: 'editorial', confidence: 'medium', links: links.map(sourceId => ({ sourceId, relation: 'supports', locator: entries[id]?.locator })),
    statement: { en: 'Setting lore as described in the cited sources, summarised in the editors’ words.', zh: '设定内容依据所列出处，由编者自行概述。' },
  })
  return [`claim-${id}`]
}

const nameRecords = (item: Named): NameRecord[] => [
  { text: item.en, language: 'en', standing: 'original', claims: [] },
  { text: item.zh, language: 'zh-Hans', standing: item.zhStanding === 'editorial' || !CUSTOMARY_ZH.has(item.id) ? 'editorial' : 'customary', claims: [] },
]
const entity = (item: Named, type: string, extra: Partial<ContentEntity> = {}, extraClaims: string[] = []): ContentEntity => {
  const draft = entries[item.id]
  return {
    id: item.id, ref: item.id, type, name: { en: item.en, zh: item.zh }, names: nameRecords(item),
    ...(draft?.summary ? { summary: draft.summary } : {}), ...(draft?.body ? { body: draft.body } : {}),
    ...extra, claims: [...extraClaims, ...claimFor(item.id, draft?.sources)],
  }
}

// Label points of the regions on Toril, from the built atlas.
const { topology } = decodeRegionTopology(new Uint8Array(readFileSync('src/map/faerun.bin')))
const [regionLayer, groupLayer] = topologyToLayers(topology)
const labelOf = new Map([...regionLayer.regions, ...groupLayer.regions].map(region => [region.id, regionLabelPoint(region)?.point]))
const at = (id: string) => {
  const point = labelOf.get(id)
  return point ? [{ kind: 'place' as const, position: [Number(point[0].toFixed(4)), Number(point[1].toFixed(4))] as [number, number], frame: 'toril', placement: DRAWN }] : []
}

// How every position on the map was arrived at: the editors placed it from the sources' descriptions (Orbcraft's
// `inferred` basis, editorial), backed by the claim that the map is their drawing.
const DRAWN: Placement = { basis: 'inferred', claims: ['claim-map-editorial'] }

const relations: ContentRelation[] = []
const partOf = (from: string, to: string) => relations.push({ id: `${from}--part-of--${to}`, type: 'part-of', from, to, claims: [] })

relations.push({ id: 'wd-north-ward--near--wd-sea-ward', type: 'near', from: 'wd-north-ward', to: 'wd-sea-ward', claims: ['claim-wd-north-ward'] })
relations.push({ id: 'wd-castle-ward--near--wd-castle', type: 'near', from: 'wd-castle-ward', to: 'wd-castle', claims: ['claim-wd-castle-ward'] })
relations.push({ id: 'wd-trades-ward--near--wd-castle', type: 'near', from: 'wd-trades-ward', to: 'wd-castle', claims: ['claim-wd-trades-ward'] })
relations.push({ id: 'wd-trades-ward--near--wd-city-of-dead', type: 'near', from: 'wd-trades-ward', to: 'wd-city-of-dead', claims: ['claim-wd-trades-ward'] })
relations.push({ id: 'wd-southern-ward--near--wd-waymoot', type: 'near', from: 'wd-southern-ward', to: 'wd-waymoot', claims: ['claim-wd-southern-ward'] })
relations.push({ id: 'wd-yawning-portal--near--wd-castle-ward', type: 'near', from: 'wd-yawning-portal', to: 'wd-castle-ward', claims: ['claim-wd-yawning-portal'] })

const entities: ContentEntity[] = [
  ...GROUPS.filter(group => group.id !== 'seas').map(group => entity(group, 'macro-region', { regions: [group.id], places: at(group.id), attributes: { layer: 'groups' } }, ['claim-map-editorial'])),
  ...REGIONS.map(region => {
    if (region.group !== 'seas') partOf(region.id, region.group)
    return entity(region, region.kind === 'water' ? 'sea' : 'region', { regions: [region.id], places: at(region.id), attributes: { group: region.group, layer: 'regions' } }, ['claim-map-editorial'])
  }),
  ...PLACES.map(place => {
    partOf(place.id, place.region)
    const position = faerunToToril(place.at)
    return entity(place, place.type, { places: [{ kind: 'place', position, frame: 'toril', placement: DRAWN }], regions: [place.region], attributes: { region: place.region } }, ['claim-map-editorial'])
  }),
  ...REALMSPACE.map(body => {
    if (body.parent) relations.push({ id: `${body.id}--orbits--${body.parent}`, type: 'orbits', from: body.id, to: body.parent, claims: ['claim-realmspace-order'] })
    else if (body.kind === 'planet') relations.push({ id: `${body.id}--orbits--the-sun`, type: 'orbits', from: body.id, to: 'the-sun', claims: ['claim-realmspace-order'] })
    return entity(body, body.kind, { attributes: { orbit: body.orbit, kind: body.kind } }, ['claim-realmspace-order'])
  }),
  ...MONTHS.map(month => entity(month, 'calendar-month', {
    summary: entries[month.id]?.summary ?? { en: `Month ${month.number} of the Calendar of Harptos, called ${month.epithet.en}.`, zh: `哈普托斯历第 ${month.number} 个月，别称“${month.epithet.zh}”。` },
    attributes: { number: month.number, epithet: month.epithet },
  }, ['claim-harptos'])),
  ...FESTIVALS.map(festival => entity(festival, 'festival', {
    summary: entries[festival.id]?.summary ?? (festival.leapOnly
      ? { en: 'A festival day after Midsummer that falls only in years divisible by four.', zh: '仲夏节之后的节日，仅在年份能被四整除的年份出现。' }
      : { en: `A festival day between ${MONTHS[festival.after - 1].en} and ${MONTHS[festival.after].en}, belonging to no month.`, zh: `位于${MONTHS[festival.after - 1].zh}与${MONTHS[festival.after].zh}之间、不属于任何月份的节日。` }),
    attributes: { after: festival.after, leapOnly: !!festival.leapOnly },
  }, ['claim-harptos'])),
]

const events: ContentEvent[] = CHRONICLE.map(event => {
  const claim: Claim = {
    id: `claim-event-${event.id}`, subject: `event-${event.id}`, nature: 'editorial', confidence: event.confidence,
    links: event.sources.map(sourceId => ({ sourceId, relation: 'supports' as const })),
    statement: { en: `Dated ${event.start}${event.end ? `–${event.end}` : ''} DR${event.approximate ? ' (approximate)' : ''} in the cited sources.`, zh: `出处所载年代：DR ${event.start}${event.end ? `–${event.end}` : ''}${event.approximate ? '（约数）' : ''}。` },
  }
  claims.push(claim)
  return {
    id: event.id, ref: `event-${event.id}`, kind: event.kind, title: event.title, summary: event.summary,
    time: { older: drToAxis(event.start), younger: drToAxis(event.end ?? event.start), basis: 'fictional', display: 'DR', ...(event.approximate ? { uncertaintyLevel: 'unstated' as const } : {}) },
    ...(event.places ? { regions: event.places } : {}), claims: [claim.id],
  }
})

const pack: ContentPack = {
  format: CONTENT_PACK_FORMAT, id: 'toril-atlas', version: '0.1.0', producer: 'toril-atlas', generatedAt: '2026-12-11T00:00:00.000Z',
  license: 'Unofficial Fan Content permitted under the Wizards of the Coast Fan Content Policy',
  title: { en: 'Atlas of Toril', zh: '托瑞尔地图集' }, ...worldPackFields(torilWorld),
  sources: SOURCES, claims, entities, relations, events,
}

const problems = validateContentPack(pack, { registry: torilWorld.registry } as never)
if (problems.length) { console.error([...new Set(problems.map(p => p.message.replace(/[a-z-]+ (is not|for) /, "X $1 ")))].slice(0, 30)); throw Error(`build-content: ${problems.length} problems`) }
const audit = auditContentPack(pack, { registry: torilWorld.registry })

const groupOfRegion = new Map(REGIONS.map(region => [region.id, region.group]))
const chunkOf = ({ kind, id }: { kind: string; id: string }): string | null | undefined => {
  if (kind === 'source' || kind === 'claim') return null
  if (kind === 'event') return 'chronicle'
  if (kind === 'frame') return 'world'
  if (kind === 'relation') return null
  if (kind !== 'entity') return undefined
  if (REALMSPACE.some(body => body.id === id)) return 'realmspace'
  if (id.startsWith('month-') || id.startsWith('festival-')) return 'calendar'
  if (GROUPS.some(group => group.id === id)) return `group-${id}`
  const region = PLACES.find(place => place.id === id)?.region ?? id
  return `group-${groupOfRegion.get(region) ?? 'other'}`
}
const chunks = splitContentPack(pack, { chunkOf: chunkOf as never })
const manifest = await contentPackManifest(chunks, { index: true })
const outline = outlineContentPack(pack, { relations: true })
const search = buildSearchIndex(searchDocumentsOf(pack, { fields: ['name', 'alias', 'summary'] }))

const files: [string, unknown][] = [
  ['outline.json', outline], ['search.json', search], ['manifest.json', manifest],
  ...[...chunks].map(([id, chunk]): [string, unknown] => [`chunks/${id}.json`, chunk]),
]
const withBody = entities.filter(e => e.body).length
console.log(`build-content: ${entities.length} entities (${withBody} with bilingual text), ${events.length} events, ${claims.length} claims, ${chunks.size} chunks; audit ${audit.issues.length} issues`)
if (!check) {
  rmSync('public/content', { recursive: true, force: true })
  mkdirSync('public/content/chunks', { recursive: true })
  for (const [file, value] of files) writeFileSync(`public/content/${file}`, JSON.stringify(value))
  mkdirSync('docs', { recursive: true })
  writeFileSync('docs/content-audit.json', JSON.stringify({ totals: audit.totals, coverage: audit.coverage, issues: audit.issues.slice(0, 80) }, null, 1) + '\n')
}
