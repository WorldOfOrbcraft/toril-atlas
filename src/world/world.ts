// The world definition: frames, Dale Reckoning and the vocabulary of the atlas's content packs.
import { defineWorld, fictionalTimeSystem, type ContentProfile } from '@dajiaohuang/orbcraft/content'
import { frames } from './frames'

/** Axis value = DR_EPOCH − year (larger is older), so that every interval helper of Orbcraft works unchanged. */
export const DR_EPOCH = 1500
export const daleReckoning = fictionalTimeSystem('dale-reckoning', { en: 'Dale Reckoning', zh: '谷地纪年' }, {
  id: 'DR', label: { en: 'Dale Reckoning', zh: '谷地纪年' }, era: { en: 'DR', zh: 'DR' }, epochOffset: DR_EPOCH,
})
export const drToAxis = (year: number) => DR_EPOCH - year
export const axisToDr = (value: number) => DR_EPOCH - value

const label = (en: string, zh: string) => ({ en, zh })
const mapped = {
  layer: { kind: 'enum', values: ['regions', 'groups'], label: label('Map layer', '地图图层') },
  group: { kind: 'string', label: label('Macro-region', '大区') },
  region: { kind: 'ref', label: label('Region', '地区') },
} as const
const sky = { orbit: { kind: 'number', label: label('Orbit rank from the sun', '距太阳次序') }, kind: { kind: 'string' } } as const
export const torilProfile: ContentProfile = {
  id: 'toril-atlas', label: label('Toril atlas', '托瑞尔地图集'),
  entityTypes: [
    { id: 'macro-region', label: label('Macro-region', '大区'), expects: ['body'], attributes: mapped },
    { id: 'region', label: label('Region or realm', '地区或国度'), expects: ['body'], attributes: mapped },
    { id: 'sea', label: label('Sea or lake', '海与湖'), expects: ['body'], attributes: mapped },
    { id: 'settlement', label: label('Settlement', '聚落'), expects: ['places', 'body'], attributes: mapped },
    { id: 'metropolis', label: label('Metropolis', '大都会'), extends: 'settlement' },
    { id: 'city', label: label('City', '城市'), extends: 'settlement' },
    { id: 'town', label: label('Town', '城镇'), extends: 'settlement' },
    { id: 'fortress', label: label('Fortress', '要塞'), extends: 'settlement' },
    { id: 'ruin', label: label('Ruin', '遗迹'), extends: 'settlement' },
    { id: 'landmark', label: label('Landmark', '地标'), extends: 'settlement' },
    { id: 'celestial', label: label('Celestial body', '天体'), expects: ['body'], attributes: sky },
    { id: 'star', label: label('Star', '恒星'), extends: 'celestial' },
    { id: 'planet', label: label('Planet', '行星'), extends: 'celestial' },
    { id: 'moon', label: label('Moon', '卫星'), extends: 'celestial' },
    { id: 'asteroids', label: label('Asteroid field', '小行星带'), extends: 'celestial' },
    { id: 'sphere', label: label('Crystal sphere', '水晶天球'), extends: 'celestial' },
    { id: 'calendar-month', label: label('Month of Harptos', '哈普托斯历月份'), attributes: { number: { kind: 'number' }, epithet: { kind: 'text' } } },
    { id: 'festival', label: label('Festival day', '节日'), attributes: { after: { kind: 'number' }, leapOnly: { kind: 'boolean' } } },
  ],
  eventKinds: [
    { id: 'war', label: label('War', '战争') }, { id: 'founding', label: label('Founding', '建立') },
    { id: 'cataclysm', label: label('Cataclysm', '浩劫') }, { id: 'treaty', label: label('Pact', '盟约') },
    { id: 'fall', label: label('Fall', '陷落') }, { id: 'invasion', label: label('Invasion', '入侵') },
  ],
  relationTypes: [
    { id: 'part-of', label: label('part of', '属于'), inverse: { id: 'has-part', label: label('includes', '包括') } },
    { id: 'orbits', label: label('orbits', '环绕'), inverse: { id: 'orbited-by', label: label('orbited by', '被环绕') } },
  ],
}

export const torilWorld = defineWorld({
  id: 'toril', title: { en: 'Toril', zh: '托瑞尔' }, nature: 'fictional', frames, primaryFrame: 'toril',
  time: daleReckoning, profiles: [torilProfile],
  notice: {
    en: 'Unofficial Fan Content permitted under the Fan Content Policy. Not approved/endorsed by Wizards. Portions of the materials used are property of Wizards of the Coast. ©Wizards of the Coast LLC.',
    zh: '本站为依据《粉丝内容政策》许可的非官方粉丝内容，未经威世智批准或认可。所用材料部分归威世智所有。©Wizards of the Coast LLC。',
  },
})
