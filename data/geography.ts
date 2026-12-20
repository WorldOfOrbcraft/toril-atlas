// Faerûn as this site draws it: every coordinate here was written by the site's editors from the published
// descriptions of where places lie relative to each other (distances in miles quoted in the sourcebooks, which
// coast a city is on, which range divides two realms). Nothing is traced or digitised from an official map image.
//
// Units: hundreds of miles in the Faerûn regional plane (frame `faerun`), x east, y north, origin at Waterdeep.
// scripts/build-map.ts turns these into body-fixed longitude/latitude on Toril (frame `toril`) with the azimuthal
// equidistant placement declared in src/world/frames.ts. The placement on the globe is an editorial assumption.
//
// Regions are not drawn as outlines: each region names one or more seed points, and the partition is the union of
// the Voronoi cells of its seeds, cut by the coastline (land regions) or by the water (seas). Shared borders are
// therefore shared exactly, and the build refines them with Orbcraft's deterministic edge refinement.

export type XY = readonly [number, number]
export interface Named { id: string; en: string; zh: string; zhStanding?: 'customary' | 'editorial' }

/** The map's extent in the regional plane. */
export const EXTENT = { x0: -11.5, y0: -19, x1: 24.5, y1: 9.5 } as const

/** The outer ocean: everything west and south of the continent, with the Shining Sea and the Lake of Steam inlet. */
export const OCEAN: XY[] = [
  [-11.5, 9.5], [-1.2, 9.5], [-1.6, 8.6], [-1.1, 7.8], [-1.5, 7.0], [-1.0, 6.2], [-1.3, 5.3], [-1.0, 4.4],
  [-1.25, 3.5], [-0.85, 2.9], [-0.75, 2.45], [-0.9, 2.0], [-0.55, 1.5], [-0.5, 1.15], [-0.35, 0.6], [-0.15, 0.05],
  [-0.05, -0.5], [0.15, -1.2], [0.25, -1.9], [0.55, -2.4], [0.45, -2.9], [0.55, -3.45], [0.6, -4.1], [0.85, -4.8],
  [0.95, -5.4], [1.15, -5.85], [1.25, -6.5], [1.55, -7.2], [1.65, -7.9], [1.45, -8.6], [1.2, -9.2], [1.35, -9.8],
  [1.9, -10.15], [2.6, -10.15], [3.4, -10.45], [4.3, -10.4], [5.1, -10.15], [5.7, -9.95],
  // Lake of Steam, opening south into the Shining Sea
  [5.6, -9.3], [5.25, -8.7], [5.4, -8.0], [6.0, -7.7], [6.7, -8.0], [6.9, -8.8], [6.6, -9.5], [6.5, -10.0],
  // Shining Sea, east end and south shore
  [7.1, -10.4], [7.6, -10.9], [7.3, -11.6], [6.6, -11.9], [5.6, -11.9], [4.6, -12.2], [3.8, -12.1], [3.0, -12.4],
  [2.2, -12.3], [1.5, -12.6],
  // Chult
  [1.1, -13.3], [1.0, -14.3], [1.4, -15.2], [2.2, -15.9], [3.2, -16.1], [4.1, -15.6], [4.9, -14.8],
  // The southern coast on the Great Sea
  [5.6, -14.2], [6.6, -14.0], [7.6, -14.4], [8.6, -14.6], [9.6, -14.3], [10.6, -14.8], [11.4, -15.6], [12.4, -15.9],
  [13.2, -15.2], [13.8, -14.6], [14.6, -15.0], [15.6, -14.4], [16.8, -14.6], [18.0, -14.1], [19.5, -14.4],
  [21.0, -14.0], [22.5, -14.3], [24.5, -14.2], [24.5, -19], [-11.5, -19],
]

/** The Sea of Fallen Stars with the Lake of Dragons, the Dragon Reach, the Easting Reach, the Alamber Sea and the Vilhon Reach. */
export const SEA_OF_FALLEN_STARS: XY[] = [
  [8.4, -2.5], [8.9, -1.85], [9.4, -1.7], [10.0, -1.75], [10.6, -2.0], [11.3, -1.9], [12.0, -1.7], [12.6, -1.5],
  [12.4, -0.9], [12.2, -0.1], [12.4, 0.6], [12.6, 1.1], [12.9, 1.0], [13.0, 0.3], [13.3, -0.4], [13.8, -0.8],
  [14.6, -0.9], [15.4, -0.7], [16.0, -1.2], [16.6, -1.9], [17.2, -2.3], [17.4, -2.6], [16.6, -2.8], [16.0, -3.3],
  [16.6, -3.8], [17.6, -3.7], [18.4, -4.1], [18.6, -4.8], [17.8, -5.4], [16.8, -5.6], [15.8, -5.3], [14.8, -5.4],
  [13.8, -5.25], [13.0, -5.0], [12.2, -4.8], [11.3, -4.9], [10.6, -5.1], [10.0, -5.6], [9.3, -6.1], [9.0, -5.9],
  [9.6, -5.2], [10.0, -4.6], [9.7, -4.2], [9.0, -3.9], [8.5, -3.4], [8.2, -3.0],
]

export const MOONSEA: XY[] = [
  [11.5, 2.7], [12.0, 2.9], [12.6, 3.0], [13.3, 2.8], [13.6, 2.4], [13.2, 2.2], [12.8, 2.15], [12.3, 2.05],
  [11.9, 1.75], [11.75, 1.62], [11.6, 2.0], [11.4, 2.4],
]

/** Islands of the outer ocean (their land is cut from OCEAN). */
export const ISLANDS: { id: string; ring: XY[] }[] = [
  { id: 'gwynneth', ring: [[-6.3, -0.3], [-5.6, 0.1], [-5.4, -0.6], [-6.1, -0.9]] },
  { id: 'norland', ring: [[-5.4, 0.6], [-4.6, 0.8], [-4.7, 0.25], [-5.3, 0.2]] },
  { id: 'alaron', ring: [[-5.6, -1.2], [-4.9, -1.0], [-4.6, -1.6], [-5.1, -2.1], [-5.7, -1.8]] },
  { id: 'moray', ring: [[-4.4, -2.4], [-3.8, -2.3], [-3.7, -3.0], [-4.3, -3.2]] },
  { id: 'ruathym', ring: [[-4.0, 3.4], [-3.4, 3.6], [-3.4, 3.0], [-3.9, 2.9]] },
  { id: 'mintarn', ring: [[-1.6, -2.9], [-1.3, -2.8], [-1.35, -3.2], [-1.65, -3.15]] },
  { id: 'nelanther-north', ring: [[-0.6, -6.6], [-0.1, -6.5], [0.0, -7.0], [-0.5, -7.1]] },
  { id: 'nelanther-south', ring: [[-1.0, -7.6], [-0.5, -7.4], [-0.6, -8.0], [-1.05, -8.05]] },
  { id: 'lantan', ring: [[-0.6, -13.0], [0.2, -12.9], [0.3, -13.6], [-0.5, -13.8]] },
  { id: 'evermeet', ring: [[-10.6, -2.8], [-9.2, -3.0], [-8.8, -4.4], [-9.4, -5.8], [-10.4, -5.6], [-10.9, -4.2]] },
]

export type GroupId = 'north' | 'sword-coast' | 'heartlands' | 'cold-lands' | 'unapproachable-east' |
  'old-empires' | 'vilhon' | 'lands-of-intrigue' | 'shining-south' | 'south-shore' | 'far-east' | 'isles' | 'seas'

export const GROUPS: (Named & { id: GroupId })[] = [
  { id: 'north', en: 'The North', zh: '北地' },
  { id: 'sword-coast', en: 'Sword Coast & Western Heartlands', zh: '剑湾与西部腹地' },
  { id: 'heartlands', en: 'The Central Heartlands', zh: '中部腹地' },
  { id: 'cold-lands', en: 'The Cold Lands', zh: '寒冷之地' },
  { id: 'unapproachable-east', en: 'The Unapproachable East', zh: '难近东方' },
  { id: 'old-empires', en: 'The Old Empires', zh: '古帝国' },
  { id: 'vilhon', en: 'The Vilhon Reach & Dragon Coast', zh: '维尔洪湾与龙海岸' },
  { id: 'lands-of-intrigue', en: 'The Lands of Intrigue', zh: '阴谋之地' },
  { id: 'shining-south', en: 'The Shining South', zh: '闪耀南方' },
  { id: 'south-shore', en: 'Chult & the Shining Sea’s south shore', zh: '丘尔特与闪耀海南岸' },
  { id: 'far-east', en: 'The Hordelands & the far east', zh: '游牧大地与远东边陲' },
  { id: 'isles', en: 'Isles of the western ocean', zh: '西洋诸岛' },
  { id: 'seas', en: 'Seas and lakes', zh: '海与湖' },
]

export interface RegionSeed extends Named { group: GroupId; kind: 'land' | 'water'; seeds: XY[] }

const land = (id: string, en: string, zh: string, group: GroupId, seeds: XY[], zhStanding?: 'editorial'): RegionSeed =>
  ({ id, en, zh, group, kind: 'land', seeds, ...(zhStanding ? { zhStanding } : {}) })
const water = (id: string, en: string, zh: string, seeds: XY[]): RegionSeed => ({ id, en, zh, group: 'seas', kind: 'water', seeds })

export const REGIONS: RegionSeed[] = [
  // The North
  land('icewind-dale', 'Icewind Dale', '冰风谷', 'north', [[0.2, 6.2], [0.8, 5.6], [-0.3, 6.8], [1.5, 6.4]]),
  land('reghed-glacier', 'Reghed Glacier', '雷赫德冰川', 'north', [[3.0, 7.0], [4.5, 7.8], [2.0, 8.4], [6.0, 8.2]]),
  land('spine-of-the-world', 'Spine of the World', '世界之脊', 'north', [[1.8, 4.6], [3.4, 5.0], [0.2, 4.6], [5.0, 5.4], [-0.6, 4.4]]),
  land('luskan', 'Luskan', '路斯坎', 'north', [[-0.5, 2.8], [-0.4, 3.6]]),
  land('mirabar', 'Mirabar', '米拉巴', 'north', [[1.0, 3.4], [1.6, 3.8]]),
  land('neverwinter', 'Neverwinter', '无冬城', 'north', [[-0.1, 1.4], [0.6, 1.5], [0.2, 2.1]]),
  land('waterdeep', 'Waterdeep', '深水城', 'north', [[0.2, 0.1], [0.6, 0.6]]),
  land('dessarin-valley', 'Dessarin Valley', '德萨林河谷', 'north', [[1.3, 1.2], [1.8, 1.9], [1.6, 0.4]]),
  land('high-forest', 'High Forest', '高森林', 'north', [[2.7, 1.0], [3.4, 1.6], [3.4, 0.6], [2.6, 1.7]]),
  land('evermoors', 'Evermoors', '永恒沼原', 'north', [[3.0, 2.6], [2.6, 3.4], [2.0, 2.8]]),
  land('silver-marches', 'Silver Marches', '银色边境', 'north', [[4.2, 2.3], [5.1, 2.7], [4.6, 3.6], [5.6, 2.2], [4.8, 1.4]]),
  land('anauroch', 'Anauroch', '阿纳乌罗克沙漠', 'north', [[7.0, 2.0], [7.6, 3.6], [8.0, 5.0], [6.6, 4.4], [7.4, 0.6], [8.4, 1.6], [6.4, 1.2]]),
  land('high-ice', 'High Ice', '高冰原', 'north', [[8.0, 6.6], [10.0, 6.4], [9.0, 7.8]]),
  // Sword Coast and Western Heartlands
  land('delimbiyr-vale', 'Delimbiyr Vale', '德林比尔河谷', 'sword-coast', [[1.2, -0.3], [2.2, -0.4], [0.6, -0.75]]),
  land('high-moor', 'High Moor', '高沼', 'sword-coast', [[3.2, -0.6], [2.8, -1.2]]),
  land('baldurs-gate', 'Baldur’s Gate & the coast', '博德之门与海岸', 'sword-coast', [[1.3, -2.6], [1.0, -3.4], [1.4, -3.9], [1.0, -1.6]]),
  land('elturgard', 'Elturgard', '埃尔图加德', 'sword-coast', [[2.3, -2.1], [2.2, -2.9]]),
  land('western-heartlands', 'Western Heartlands', '西部腹地', 'sword-coast', [[4.4, -1.8], [3.3, -2.4], [5.4, -2.6], [5.8, -1.2], [6.4, -4.0], [4.6, -3.6]]),
  // Central Heartlands
  land('cormyr', 'Cormyr', '科米尔', 'heartlands', [[9.3, -0.9], [8.7, -1.3], [9.9, -1.0], [9.6, -0.2]]),
  land('dalelands', 'Dalelands', '谷地', 'heartlands', [[10.4, 0.2], [10.5, 1.0], [10.2, 1.8]]),
  land('cormanthor', 'Cormanthor', '寇曼索尔森林', 'heartlands', [[11.4, 0.2], [11.8, -0.4], [11.6, 0.8]]),
  land('sembia', 'Sembia', '森比亚', 'heartlands', [[11.6, -1.1], [12.2, -1.0], [11.0, -1.4]]),
  land('hillsfar', 'Hillsfar', '山丘远城', 'heartlands', [[11.65, 1.25]]),
  land('zhentil-keep', 'Zhentil Keep', '真提尔堡', 'heartlands', [[11.0, 3.0], [10.6, 2.6]]),
  land('moonsea-north', 'Moonsea North', '月海北岸', 'heartlands', [[12.6, 3.6], [13.5, 3.3], [11.8, 3.6]]),
  land('mulmaster', 'Mulmaster', '穆尔马斯特', 'heartlands', [[13.3, 1.8], [12.8, 1.6]]),
  land('the-vast', 'The Vast', '大荒原', 'heartlands', [[13.6, 0.4], [14.0, -0.3], [13.4, 1.0]]),
  // Cold Lands
  land('vaasa', 'Vaasa', '瓦萨', 'cold-lands', [[13.2, 4.6], [12.2, 4.9]]),
  land('damara', 'Damara', '达马拉', 'cold-lands', [[14.6, 4.0], [15.0, 3.2], [14.2, 2.6]]),
  land('narfell', 'Narfell', '纳费尔', 'cold-lands', [[16.4, 3.6], [17.2, 4.2]]),
  land('great-glacier', 'Great Glacier', '大冰川', 'cold-lands', [[16, 7], [18.5, 7.5], [21, 7.6], [13.6, 7.2], [11.8, 8.4]]),
  // Unapproachable East
  land('impiltur', 'Impiltur', '因皮尔图尔', 'unapproachable-east', [[15.2, 0.0], [14.8, 0.6], [15.8, 0.1]]),
  land('great-dale', 'Great Dale', '大谷地', 'unapproachable-east', [[16.6, 1.4], [15.8, 1.6]]),
  land('thesk', 'Thesk', '瑟斯克', 'unapproachable-east', [[16.6, -0.6], [17.4, -1.2], [16.0, -0.5]]),
  land('rashemen', 'Rashemen', '拉什曼', 'unapproachable-east', [[18.4, 1.6], [19.2, 0.8], [18.6, 2.6]]),
  land('aglarond', 'Aglarond', '阿格拉隆德', 'unapproachable-east', [[16.8, -3.2], [17.6, -3.2]]),
  land('thay', 'Thay', '塞尔', 'unapproachable-east', [[18.6, -2.3], [19.4, -3.2], [19.6, -1.6], [18.3, -1.5]]),
  // Old Empires
  land('mulhorand', 'Mulhorand', '穆霍兰', 'old-empires', [[20.0, -6.0], [21.5, -5.0], [20.5, -7.5], [22.0, -6.8], [20.4, -4.4]]),
  land('unther', 'Unther', '安瑟', 'old-empires', [[17.6, -6.4], [18.8, -6.0], [18.0, -7.4]]),
  land('chessenta', 'Chessenta', '切森塔', 'old-empires', [[14.6, -6.0], [15.8, -6.2], [13.8, -6.0]]),
  // Vilhon Reach and Dragon Coast
  land('dragon-coast', 'Dragon Coast', '龙海岸', 'vilhon', [[8.3, -3.7], [9.0, -4.3], [7.6, -2.8]]),
  land('vilhon-reach', 'Vilhon Reach', '维尔洪湾', 'vilhon', [[8.7, -5.2], [8.6, -6.2]]),
  land('chondath', 'Chondath', '琼达斯', 'vilhon', [[9.6, -6.8], [10.4, -6.4]]),
  land('chondalwood', 'Chondalwood', '琼达尔森林', 'vilhon', [[11.0, -6.8], [11.6, -7.4]]),
  land('turmish', 'Turmish', '图尔米什', 'vilhon', [[12.2, -5.3], [12.8, -5.6]]),
  // Lands of Intrigue
  land('amn', 'Amn', '安姆', 'lands-of-intrigue', [[1.8, -5.8], [2.8, -5.4], [3.6, -6.0], [2.0, -5.0]]),
  land('tethyr', 'Tethyr', '提瑟', 'lands-of-intrigue', [[2.4, -7.6], [3.4, -7.9], [2.2, -8.4]]),
  land('erlkazar', 'Erlkazar', '厄尔卡札', 'lands-of-intrigue', [[4.8, -7.2], [4.4, -6.6]]),
  land('calimshan', 'Calimshan', '卡林珊', 'lands-of-intrigue', [[2.6, -9.6], [4.0, -9.6], [5.0, -9.4], [1.8, -9.3]]),
  // Shining South
  land('border-kingdoms', 'Border Kingdoms', '边境诸国', 'shining-south', [[7.4, -8.6], [6.8, -7.2], [7.6, -9.8]]),
  land('the-shaar', 'The Shaar', '沙尔草原', 'shining-south', [[9, -8.5], [11, -8.6], [13, -8.8], [8, -9.2], [6.2, -6.4], [12.0, -9.8]]),
  land('halruaa', 'Halruaa', '哈卢阿', 'shining-south', [[9.8, -13.4], [10.4, -12.6], [9.2, -12.8]]),
  land('dambrath', 'Dambrath', '丹布拉斯', 'shining-south', [[12.2, -14.6], [11.6, -15.2], [12.8, -13.8]]),
  land('great-rift', 'Great Rift', '大裂谷', 'shining-south', [[13.8, -11.5], [14.6, -12.2]]),
  land('luiren', 'Luiren', '路伊伦', 'shining-south', [[14.2, -13.8], [13.6, -13.4]]),
  land('veldorn', 'Veldorn', '维尔多恩', 'shining-south', [[16.0, -11.6], [17.0, -11.0], [15.4, -9.6]]),
  land('estagund', 'Estagund', '埃斯塔贡德', 'shining-south', [[15.8, -13.6]]),
  land('var-the-golden', 'Var the Golden', '黄金瓦尔', 'shining-south', [[17.0, -13.6]]),
  land('durpar', 'Durpar', '杜尔帕', 'shining-south', [[18.6, -13.3], [19.8, -13.5], [18.8, -12.2]]),
  // Chult and the south shore of the Shining Sea
  land('lapaliiya', 'Lapaliiya', '拉帕利亚', 'south-shore', [[7.8, -11.7], [8.2, -12.4], [8.4, -10.8]]),
  land('tashalar', 'Tashalar', '塔沙拉', 'south-shore', [[6.0, -12.5], [5.4, -12.6], [6.8, -13.2]]),
  land('thindol', 'Thindol & Samarach', '辛多与萨马拉', 'south-shore', [[4.4, -12.8], [4.2, -13.6]]),
  land('chult', 'Chult', '丘尔特', 'south-shore', [[2.2, -13.6], [2.8, -14.8], [3.6, -15.4], [1.6, -14.2], [2.6, -12.8]]),
  // Hordelands and the far east of the map
  land('raurin', 'Raurin', '劳林沙漠', 'far-east', [[22.0, -9.5], [23.3, -8.0], [21.0, -11.0], [23.5, -11.5]]),
  land('murghom', 'Murghôm', '穆尔戈姆', 'far-east', [[21.8, -3.5], [23.0, -2.5]]),
  land('semphar', 'Semphar', '森法尔', 'far-east', [[23.2, -0.8], [21.8, -0.4]]),
  land('hordelands', 'Hordelands', '游牧大地', 'far-east', [[22.0, 2.6], [23.5, 4.5], [20.8, 4.6], [20.4, 2.0]]),
  // Isles
  land('moonshae-isles', 'Moonshae Isles', '月影群岛', 'isles', [[-5.9, -0.4], [-5.0, 0.5], [-5.2, -1.55], [-4.05, -2.75]]),
  land('ruathym', 'Ruathym', '鲁阿西姆', 'isles', [[-3.7, 3.25]]),
  land('mintarn', 'Mintarn', '明塔恩', 'isles', [[-1.47, -3.0]]),
  land('nelanther-isles', 'Nelanther Isles', '内兰瑟群岛', 'isles', [[-0.3, -6.8], [-0.78, -7.7]]),
  land('lantan', 'Lantan', '兰坦', 'isles', [[-0.15, -13.3]]),
  land('evermeet', 'Evermeet', '永聚岛', 'isles', [[-9.8, -4.2]]),
  // Seas
  water('sea-of-moving-ice', 'Sea of Moving Ice', '移冰之海', [[-4, 8], [-8, 8]]),
  water('sea-of-swords', 'Sea of Swords', '剑海', [[-2, 1], [-2.5, -2], [-1.2, -4.5], [-2.2, -6.5]]),
  water('trackless-sea', 'Trackless Sea', '无踪之海', [[-7, -2], [-8, -8], [-5, 4], [-9, 3], [-4, -9], [-10, -12]]),
  water('shining-sea', 'Shining Sea', '闪耀海', [[4, -11.2], [6.5, -11.2], [2, -10.8]]),
  water('great-sea', 'Great Sea', '大海', [[6, -17], [12, -17], [20, -17], [0, -16], [-3, -15.5]]),
  water('lake-of-steam', 'Lake of Steam', '蒸汽湖', [[6.1, -8.7]]),
  water('sea-of-fallen-stars', 'Sea of Fallen Stars', '坠星海', [[13, -3], [15, -4.2], [11, -3.2], [16.5, -4.6], [12, -2.4], [14.2, -1.8]]),
  water('lake-of-dragons', 'Lake of Dragons', '龙湖', [[9.3, -2.2]]),
  water('dragon-reach', 'Dragon Reach', '龙湾', [[12.6, -0.3], [12.7, 0.6]]),
  water('vilhon-water', 'Vilhon Reach (waters)', '维尔洪湾水域', [[9.8, -5.4]]),
  water('alamber-sea', 'Alamber Sea', '阿兰伯海', [[17.8, -4.6]]),
  water('moonsea', 'Moonsea', '月海', [[12.4, 2.5]]),
]

export type PlaceType = 'metropolis' | 'city' | 'town' | 'fortress' | 'ruin' | 'landmark'
export interface Place extends Named { type: PlaceType; at: XY; region: string }

const place = (id: string, en: string, zh: string, type: PlaceType, at: XY, region: string): Place => ({ id, en, zh, type, at, region })

export const PLACES: Place[] = [
  place("wd-sea-ward", "Sea Ward", "海区", "landmark", [-0.009, 0.058], "waterdeep"),
  place("wd-north-ward", "North Ward", "北区", "landmark", [0.008, 0.058], "waterdeep"),
  place("wd-castle-ward", "Castle Ward", "城堡区", "landmark", [-0.009, 0.047], "waterdeep"),
  place("wd-trades-ward", "Trades Ward", "商贸区", "landmark", [0.006, 0.045], "waterdeep"),
  place("wd-southern-ward", "Southern Ward", "南区", "landmark", [0.008, 0.034], "waterdeep"),
  place("wd-dock-ward", "Dock Ward", "码头区", "landmark", [-0.006, 0.033], "waterdeep"),
  place("wd-city-of-dead", "City of the Dead", "亡者之城", "landmark", [0.017, 0.05], "waterdeep"),
  place("wd-field-ward", "Field Ward", "田野区", "landmark", [0.003, 0.069], "waterdeep"),
  place("wd-castle", "Castle Waterdeep", "深水城堡", "fortress", [-0.017, 0.043], "waterdeep"),
  place("wd-field-of-triumph", "Field of Triumph", "凯旋竞技场", "landmark", [-0.017, 0.055], "waterdeep"),
  place("wd-waymoot", "Waymoot", "汇道路口", "landmark", [0.004, 0.028], "waterdeep"),
  place("wd-yawning-portal", "Yawning Portal", "哈欠之门", "landmark", [-0.01, 0.041], "waterdeep"),
  place('waterdeep-city', 'Waterdeep', '深水城', 'metropolis', [0.0, 0.05], 'waterdeep'),
  place('neverwinter-city', 'Neverwinter', '无冬城', 'city', [-0.3, 1.25], 'neverwinter'),
  place('luskan-city', 'Luskan', '路斯坎', 'city', [-0.55, 2.5], 'luskan'),
  place('mirabar-city', 'Mirabar', '米拉巴', 'city', [1.0, 3.35], 'mirabar'),
  place('bryn-shander', 'Bryn Shander', '布林山德', 'town', [0.4, 5.9], 'icewind-dale'),
  place('targos', 'Targos', '塔戈斯', 'town', [1.1, 6.3], 'icewind-dale'),
  place('easthaven', 'Easthaven', '伊斯特黑文', 'town', [-0.1, 6.5], 'icewind-dale'),
  place('lonelywood', 'Lonelywood', '孤林镇', 'town', [-0.5, 5.6], 'icewind-dale'),
  place('good-mead', 'Good Mead', '好蜜镇', 'town', [1.4, 5.5], 'icewind-dale'),
  place('termalaine', 'Termalaine', '特尔马莱恩', 'town', [1.5, 7.0], 'icewind-dale'),
  place('silverymoon', 'Silverymoon', '银月城', 'city', [4.3, 2.3], 'silver-marches'),
  place('sundabar', 'Sundabar', '桑达巴', 'city', [5.4, 2.5], 'silver-marches'),
  place('mithral-hall', 'Mithral Hall', '秘银厅', 'fortress', [4.9, 2.9], 'silver-marches'),
  place('everlund', 'Everlund', '埃弗伦德', 'city', [4.6, 1.5], 'silver-marches'),
  place('triboar', 'Triboar', '三猪镇', 'town', [1.3, 1.45], 'dessarin-valley'),
  place('yartar', 'Yartar', '亚塔尔', 'town', [1.8, 1.95], 'dessarin-valley'),
  place('daggerford', 'Daggerford', '匕首津', 'town', [0.5, -0.45], 'delimbiyr-vale'),
  place('secomber', 'Secomber', '塞康伯', 'town', [1.9, -0.25], 'delimbiyr-vale'),
  place('baldurs-gate-city', 'Baldur’s Gate', '博德之门', 'metropolis', [0.95, -2.55], 'baldurs-gate'),
  place('candlekeep', 'Candlekeep', '烛堡', 'landmark', [0.72, -3.42], 'baldurs-gate'),
  place('beregost', 'Beregost', '贝雷戈斯特', 'town', [1.3, -3.65], 'baldurs-gate'),
  place('nashkel', 'Nashkel', '纳什克尔', 'town', [1.55, -4.4], 'baldurs-gate'),
  place('elturel', 'Elturel', '埃尔图雷尔', 'city', [2.3, -2.45], 'elturgard'),
  place('scornubel', 'Scornubel', '斯考努贝尔', 'city', [2.9, -2.5], 'western-heartlands'),
  place('berdusk', 'Berdusk', '贝尔达斯克', 'city', [3.8, -2.0], 'western-heartlands'),
  place('iriaebor', 'Iriaebor', '伊利亚博尔', 'city', [4.7, -2.65], 'western-heartlands'),
  place('evereska', 'Evereska', '埃弗雷斯卡', 'city', [5.9, -0.4], 'western-heartlands'),
  place('suzail', 'Suzail', '苏札尔', 'city', [9.4, -1.6], 'cormyr'),
  place('arabel', 'Arabel', '阿拉贝尔', 'city', [9.6, -0.6], 'cormyr'),
  place('marsember', 'Marsember', '马森伯', 'city', [10.0, -1.68], 'cormyr'),
  place('shadowdale', 'Shadowdale', '阴影谷', 'town', [10.8, 0.75], 'dalelands'),
  place('myth-drannor', 'Myth Drannor', '迈斯·卓诺', 'ruin', [11.45, 0.25], 'cormanthor'),
  place('hillsfar-city', 'Hillsfar', '山丘远城', 'city', [11.72, 1.5], 'hillsfar'),
  place('zhentil-keep-city', 'Zhentil Keep', '真提尔堡', 'fortress', [11.35, 2.6], 'zhentil-keep'),
  place('phlan', 'Phlan', '弗兰', 'city', [12.6, 3.08], 'moonsea-north'),
  place('melvaunt', 'Melvaunt', '梅尔沃恩特', 'city', [13.3, 2.9], 'moonsea-north'),
  place('mulmaster-city', 'Mulmaster', '穆尔马斯特', 'city', [12.8, 2.08], 'mulmaster'),
  place('selgaunt', 'Selgaunt', '塞尔冈特', 'city', [12.0, -1.62], 'sembia'),
  place('ordulin', 'Ordulin', '奥杜林', 'city', [11.3, -1.2], 'sembia'),
  place('westgate', 'Westgate', '西门城', 'city', [8.35, -3.45], 'dragon-coast'),
  place('hlondeth', 'Hlondeth', '赫隆德斯', 'city', [9.35, -5.45], 'vilhon-reach'),
  place('arrabar', 'Arrabar', '阿拉巴尔', 'city', [9.95, -5.75], 'chondath'),
  place('alaghon', 'Alaghôn', '阿拉贡', 'city', [12.0, -5.05], 'turmish'),
  place('cimbar', 'Cimbar', '辛巴', 'city', [13.8, -5.45], 'chessenta'),
  place('messemprar', 'Messemprar', '梅塞姆普拉', 'city', [17.6, -5.6], 'unther'),
  place('unthalass', 'Unthalass', '安塔拉斯', 'city', [17.9, -6.7], 'unther'),
  place('skuld', 'Skuld', '斯库尔德', 'city', [20.4, -5.4], 'mulhorand'),
  place('eltabbar', 'Eltabbar', '埃尔塔巴', 'city', [18.7, -2.4], 'thay'),
  place('velprintalar', 'Velprintalar', '维尔普林塔拉', 'city', [16.85, -2.85], 'aglarond'),
  place('lyrabar', 'Lyrabar', '莱拉巴', 'city', [15.4, -0.6], 'impiltur'),
  place('immilmar', 'Immilmar', '伊米尔马', 'town', [18.6, 1.3], 'rashemen'),
  place('heliogabalus', 'Heliogabalus', '赫利奥加巴卢斯', 'city', [14.6, 3.4], 'damara'),
  place('athkatla', 'Athkatla', '阿斯卡特拉', 'metropolis', [1.42, -5.8], 'amn'),
  place('crimmor', 'Crimmor', '克里莫', 'city', [2.8, -5.2], 'amn'),
  place('darromar', 'Darromar', '达罗玛', 'city', [3.0, -8.0], 'tethyr'),
  place('zazesspur', 'Zazesspur', '扎泽斯普', 'city', [1.85, -7.6], 'tethyr'),
  place('calimport', 'Calimport', '卡林港', 'metropolis', [2.6, -10.0], 'calimshan'),
  place('memnon', 'Memnon', '门农', 'city', [1.6, -9.45], 'calimshan'),
  place('halarahh', 'Halarahh', '哈拉拉', 'city', [9.9, -13.1], 'halruaa'),
  place('port-nyanzaru', 'Port Nyanzaru', '尼安扎鲁港', 'city', [2.8, -12.6], 'chult'),
  place('mezro', 'Mezro', '梅兹罗', 'city', [3.2, -14.4], 'chult'),
  place('caer-callidyrr', 'Caer Callidyrr', '卡利迪尔堡', 'fortress', [-5.2, -1.45], 'moonshae-isles'),
  place('leilon', 'Leilon', '莱隆', 'town', [-0.2, 0.75], 'neverwinter'),
]

/** Long lines drawn over the regions: rivers, roads and ranges as the editors place them. */
export interface Line extends Named { kind: 'river' | 'road' | 'range'; points: XY[] }
export const LINES: Line[] = [
  { id: 'chionthar', en: 'River Chionthar', zh: '奇昂萨河', kind: 'river', points: [[0.55, -2.4], [1.0, -2.55], [1.7, -2.4], [2.3, -2.4], [2.9, -2.45], [3.7, -2.2], [4.6, -2.5]] },
  { id: 'dessarin', en: 'River Dessarin', zh: '德萨林河', kind: 'river', points: [[1.8, 2.6], [1.8, 1.95], [1.35, 1.4], [1.25, 0.6], [1.0, 0.0], [0.55, -0.4]] },
  { id: 'delimbiyr', en: 'River Delimbiyr', zh: '德林比尔河', kind: 'river', points: [[4.4, 2.4], [3.9, 0.9], [2.6, 0.1], [1.9, -0.2], [1.2, -0.4], [0.55, -0.4], [0.0, -0.45]] },
  { id: 'long-road', en: 'Long Road', zh: '长路', kind: 'road', points: [[0.05, 0.1], [1.0, 1.0], [1.3, 1.45], [1.0, 3.35]] },
  { id: 'high-road', en: 'High Road', zh: '高路', kind: 'road', points: [[0.95, -2.55], [0.4, -1.4], [0.0, 0.05], [-0.3, 1.25], [-0.55, 2.5]] },
  { id: 'trade-way', en: 'Trade Way', zh: '贸易之路', kind: 'road', points: [[0.05, -0.05], [0.5, -0.45], [1.0, -1.6], [1.1, -2.5], [1.3, -3.65], [1.55, -4.4], [1.42, -5.8], [1.85, -7.6], [2.6, -10.0]] },
  { id: 'storm-horns', en: 'Storm Horns', zh: '风暴角山脉', kind: 'range', points: [[8.4, -0.3], [8.9, 0.1], [9.5, 0.3], [10.0, 0.1]] },
  { id: 'sunrise-mountains', en: 'Sunrise Mountains', zh: '日出山脉', kind: 'range', points: [[19.9, 1.0], [20.1, -0.6], [20.2, -2.2], [20.0, -3.6]] },
  { id: 'cloud-peaks', en: 'Cloud Peaks', zh: '云峰山脉', kind: 'range', points: [[1.3, -4.6], [2.2, -4.7], [3.0, -4.5]] },
  { id: 'snowflake-mountains', en: 'Snowflake Mountains', zh: '雪花山脉', kind: 'range', points: [[2.0, -6.6], [3.0, -6.8], [3.8, -6.6]] },
  { id: 'walls-of-halruaa', en: 'Walls of Halruaa', zh: '哈卢阿之墙', kind: 'range', points: [[8.8, -12.2], [9.6, -11.8], [10.6, -12.0], [11.0, -12.8]] },
]
