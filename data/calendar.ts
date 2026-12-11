// The Calendar of Harptos: twelve months of thirty days in three tendays, five festival days between months, and
// Shieldmeet after Midsummer in every fourth year (years divisible by four). Month names are the setting's; the
// Chinese renderings are the editors' (no official Chinese list was checked).
import type { Named } from './geography'

export interface Month extends Named { kind: 'month'; number: number; epithet: { en: string; zh: string } }
export interface Festival extends Named { kind: 'festival'; after: number; leapOnly?: boolean }

export const MONTHS: Month[] = [
  ['hammer', 'Hammer', '锤月', 'Deepwinter', '深冬'],
  ['alturiak', 'Alturiak', '阿图里亚克月', 'The Claw of Winter', '冬之爪'],
  ['ches', 'Ches', '切斯月', 'The Claw of the Sunsets', '日落之爪'],
  ['tarsakh', 'Tarsakh', '塔萨克月', 'The Claw of the Storms', '风暴之爪'],
  ['mirtul', 'Mirtul', '米尔图月', 'The Melting', '融雪'],
  ['kythorn', 'Kythorn', '凯索恩月', 'The Time of Flowers', '花时'],
  ['flamerule', 'Flamerule', '焰律月', 'Summertide', '盛夏'],
  ['eleasis', 'Eleasis', '埃莱西斯月', 'Highsun', '高阳'],
  ['eleint', 'Eleint', '埃莱因特月', 'The Fading', '渐褪'],
  ['marpenoth', 'Marpenoth', '马尔佩诺斯月', 'Leaffall', '落叶'],
  ['uktar', 'Uktar', '乌克塔月', 'The Rotting', '腐朽'],
  ['nightal', 'Nightal', '夜临月', 'The Drawing Down', '收夜'],
].map(([id, en, zh, epithetEn, epithetZh], i) => ({ id: `month-${id}`, en, zh, zhStanding: 'editorial' as const, kind: 'month' as const, number: i + 1, epithet: { en: epithetEn, zh: epithetZh } }))

export const FESTIVALS: Festival[] = ([
  { id: 'festival-midwinter', en: 'Midwinter', zh: '仲冬节', kind: 'festival', after: 1 },
  { id: 'festival-greengrass', en: 'Greengrass', zh: '绿草节', kind: 'festival', after: 4 },
  { id: 'festival-midsummer', en: 'Midsummer', zh: '仲夏节', kind: 'festival', after: 7 },
  { id: 'festival-shieldmeet', en: 'Shieldmeet', zh: '盾会日', kind: 'festival', after: 7, leapOnly: true },
  { id: 'festival-highharvestide', en: 'Highharvestide', zh: '丰收节', kind: 'festival', after: 9 },
  { id: 'festival-feast-of-the-moon', en: 'Feast of the Moon', zh: '月宴节', kind: 'festival', after: 11 },
] as Omit<Festival, 'zhStanding'>[]).map(festival => ({ ...festival, zhStanding: 'editorial' as const }))
