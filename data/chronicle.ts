// Events dated in Dale Reckoning. Each has the confidence the editors give the year: high where the year is the
// same in every edition the editors checked, medium where it is commonly given but was not checked against a book
// in hand, low where it is approximate. Dates the editors could not settle are left out (see docs/remaining.md).
import type { Confidence } from '@dajiaohuang/orbcraft/content'

export interface ChronicleEvent {
  id: string; kind: string; start: number; end?: number; approximate?: boolean; confidence: Confidence; sources: string[]
  title: { en: string; zh: string }; summary: { en: string; zh: string }; places?: string[]
}

export const CHRONICLE: ChronicleEvent[] = [
  { id: 'crown-wars', kind: 'war', start: -12000, end: -9000, approximate: true, confidence: 'low', sources: ['ghr-2007'], places: ['evermeet'],
    title: { en: 'The Crown Wars', zh: '王冠战争' },
    summary: { en: 'Millennia of war among the elven realms over supremacy; they ended with the dark elves driven below ground and many realms ruined.', zh: '精灵诸国争夺霸权的数千年战争，以黑暗精灵被逐入地底、众多王国覆灭告终。' } },
  { id: 'netheril-founded', kind: 'founding', start: -3859, confidence: 'medium', sources: ['ghr-2007'], places: ['anauroch'],
    title: { en: 'Netheril is founded', zh: '耐瑟瑞尔建国' },
    summary: { en: 'Fishing villages on the Narrow Sea unite into the human realm of Netheril, later famed for its arcane mastery and flying cities.', zh: '狭海沿岸的渔村联合成人类国度耐瑟瑞尔，日后以奥术成就与浮空城闻名。' } },
  { id: 'fall-of-netheril', kind: 'cataclysm', start: -339, confidence: 'high', sources: ['ghr-2007', 'frcs-2001'], places: ['anauroch'],
    title: { en: 'Karsus’s Folly and the Fall of Netheril', zh: '卡苏斯之愚与耐瑟瑞尔陨落' },
    summary: { en: 'The archwizard Karsus’s attempt to seize divine power brings down the Netherese flying cities; the land that became Anauroch withers.', zh: '大法师卡苏斯妄图夺取神力，致使耐瑟瑞尔浮空城坠毁，其故土日后化为阿纳乌罗克沙漠。' } },
  { id: 'standing-stone', kind: 'treaty', start: 1, confidence: 'high', sources: ['frcs-2001', 'ghr-2007'], places: ['dalelands', 'cormanthor'],
    title: { en: 'Raising of the Standing Stone', zh: '立石之约' },
    summary: { en: 'Elves of Cormanthor and human settlers raise the Standing Stone, sealing the pact that opens the Dales; Dale Reckoning counts its years from here.', zh: '寇曼索尔的精灵与人类移民竖立立石，缔约开放谷地；谷地纪年（DR）由此起算。' } },
  { id: 'cormyr-founded', kind: 'founding', start: 26, confidence: 'medium', sources: ['ghr-2007'], places: ['cormyr'],
    title: { en: 'Cormyr is founded', zh: '科米尔建国' },
    summary: { en: 'The Obarskyr line founds the kingdom of Cormyr under an accord with the elves of the King’s Forest.', zh: '奥巴斯基尔家族与王者森林的精灵达成协议，建立科米尔王国。' } },
  { id: 'myth-drannor-raised', kind: 'founding', start: 261, confidence: 'medium', sources: ['ghr-2007'], places: ['myth-drannor'],
    title: { en: 'Myth Drannor opens its gates', zh: '迈斯·卓诺开城' },
    summary: { en: 'The elven capital of Cormanthor is opened to other peoples and becomes the City of Song, a mixed city of elves, humans, dwarves and others.', zh: '寇曼索尔的精灵都城向他族开放，成为精灵、人类、矮人等共居的“歌之城”。' } },
  { id: 'fall-of-myth-drannor', kind: 'fall', start: 714, confidence: 'high', sources: ['frcs-2001', 'ghr-2007'], places: ['myth-drannor'],
    title: { en: 'Fall of Myth Drannor', zh: '迈斯·卓诺陷落' },
    summary: { en: 'The Weeping War ends with Myth Drannor overrun by the Army of Darkness; the city becomes a haunted ruin for centuries.', zh: '哭泣战争以迈斯·卓诺被黑暗大军攻陷告终，此后数百年这里沦为鬼魅出没的废墟。' } },
  { id: 'thay-independence', kind: 'war', start: 922, confidence: 'medium', sources: ['ghr-2007'], places: ['thay', 'mulhorand'],
    title: { en: 'Thay breaks from Mulhorand', zh: '塞尔脱离穆霍兰' },
    summary: { en: 'Red Wizards lead the revolt that frees Thay from Mulhorandi rule; the realm is thereafter governed by its zulkirs.', zh: '红袍法师领导起义，使塞尔摆脱穆霍兰统治，此后由诸位祖尔基尔执政。' } },
  { id: 'time-of-troubles', kind: 'cataclysm', start: 1358, confidence: 'high', sources: ['frcs-2001', 'ghr-2007'],
    title: { en: 'The Time of Troubles', zh: '动荡之年' },
    summary: { en: 'Cast down by Ao, the gods walk Faerûn as avatars; magic runs wild, and several deities die or are replaced.', zh: '诸神被至高神奥贬入凡间化身行走于费伦，魔法失控，数位神祇陨落或易位。' } },
  { id: 'tuigan-horde', kind: 'invasion', start: 1359, end: 1360, confidence: 'medium', sources: ['frcs-2001'], places: ['hordelands', 'thesk'],
    title: { en: 'The Tuigan Horde invades', zh: '图伊根大汗入侵' },
    summary: { en: 'A nomad horde from the Endless Waste sweeps west until an alliance of eastern Faerûn defeats it in Thesk.', zh: '来自无尽荒原的游牧大军西侵，最终在瑟斯克被东费伦联军击败。' } },
  { id: 'zhentil-keep-destroyed', kind: 'fall', start: 1368, confidence: 'medium', sources: ['frcs-2001'], places: ['zhentil-keep-city'],
    title: { en: 'Zhentil Keep is laid waste', zh: '真提尔堡被毁' },
    summary: { en: 'The Zhentarim stronghold on the Moonsea is destroyed amid strife between the Zhentarim and the god Cyric; it is later rebuilt.', zh: '月海畔的真提尔堡在真提尔党与神祇西瑞克的冲突中被摧毁，其后重建。' } },
  { id: 'return-of-shade', kind: 'invasion', start: 1372, confidence: 'high', sources: ['frcs-2001'], places: ['anauroch'],
    title: { en: 'The city of Shade returns', zh: '夏德城归来' },
    summary: { en: 'The Netherese flying city of Shade returns from the Plane of Shadow and hangs over Anauroch, its princes seeking to restore their empire.', zh: '耐瑟瑞尔浮空城夏德自暗影位面归来，悬于阿纳乌罗克上空，其王子们图谋复兴帝国。' } },
  { id: 'spellplague', kind: 'cataclysm', start: 1385, confidence: 'high', sources: ['frcg-2008'],
    title: { en: 'The Spellplague', zh: '魔法瘟疫' },
    summary: { en: 'The murder of Mystra unravels the Weave; blue fire scours Faerûn, lands are torn or swapped with Abeir, and the map of the Realms changes.', zh: '魔法女神密斯卓遇害使魔网崩解，蓝火席卷费伦，大地撕裂或与阿贝尔互换，国度版图为之改变。' } },
  { id: 'second-sundering', kind: 'cataclysm', start: 1482, end: 1487, approximate: true, confidence: 'medium', sources: ['scag-2015'],
    title: { en: 'The Second Sundering', zh: '第二次大分裂' },
    summary: { en: 'Abeir and Toril are parted again; many lands changed by the Spellplague return to older forms, and the gods contend through their Chosen.', zh: '阿贝尔与托瑞尔再度分离，许多因魔法瘟疫而改变的土地恢复旧貌，诸神借其选民相争。' } },
  { id: 'elturel-descent', kind: 'cataclysm', start: 1494, confidence: 'medium', sources: ['bgdia-2019'], places: ['elturel'],
    title: { en: 'Elturel is dragged into Avernus', zh: '埃尔图雷尔坠入阿弗纳斯' },
    summary: { en: 'The city of Elturel vanishes from the Sword Coast, pulled into the first layer of the Nine Hells by an infernal pact.', zh: '因一纸地狱契约，埃尔图雷尔城从剑湾消失，被拖入九层地狱的第一层。' } },
]
