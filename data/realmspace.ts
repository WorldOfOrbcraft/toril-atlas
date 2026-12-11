// Realmspace, the crystal sphere that holds Toril's sun, as the Spelljammer material describes it. Only the order
// of the bodies from the sun is taken from the setting; the drawn distances and sizes are ranks, not measurements.
import type { Named } from './geography'

export interface Body extends Named { kind: 'star' | 'planet' | 'moon' | 'asteroids' | 'sphere'; orbit: number; parent?: string; shape?: string }

export const REALMSPACE: Body[] = [
  { id: 'realmspace', en: 'Realmspace', zh: '国度空间', kind: 'sphere', orbit: 9 },
  { id: 'the-sun', en: 'The Sun of Realmspace', zh: '国度空间的太阳', kind: 'star', orbit: 0 },
  { id: 'anadia', en: 'Anadia', zh: '阿纳迪亚', kind: 'planet', orbit: 1 },
  { id: 'coliar', en: 'Coliar', zh: '科利亚', kind: 'planet', orbit: 2 },
  { id: 'toril', en: 'Toril', zh: '托瑞尔', kind: 'planet', orbit: 3 },
  { id: 'selune', en: 'Selûne', zh: '瑟兰妮', kind: 'moon', orbit: 3, parent: 'toril' },
  { id: 'tears-of-selune', en: 'Tears of Selûne', zh: '瑟兰妮之泪', kind: 'asteroids', orbit: 3, parent: 'toril' },
  { id: 'karpri', en: 'Karpri', zh: '卡普里', kind: 'planet', orbit: 4 },
  { id: 'chandos', en: 'Chandos', zh: '钱多斯', kind: 'planet', orbit: 5 },
  { id: 'glyth', en: 'Glyth', zh: '格利斯', kind: 'planet', orbit: 6 },
  { id: 'garden', en: 'Garden', zh: '花园', kind: 'planet', orbit: 7 },
  { id: 'hcatha', en: 'H’Catha', zh: '赫卡萨', kind: 'planet', orbit: 8 },
]
