// Works the atlas's statements rest on. The atlas quotes none of them; entries are written in the editors' words.
import type { SourceRecord } from '@dajiaohuang/orbcraft/content'

export const SOURCES: SourceRecord[] = [
  { id: 'fcp', title: 'Fan Content Policy', publisher: 'Wizards of the Coast', url: 'https://company.wizards.com/en/legal/fancontentpolicy', accessed: '2026-12-11' },
  { id: 'frcs-1987', title: 'Forgotten Realms Campaign Set', publisher: 'TSR', year: 1987 },
  { id: 'frcs-2001', title: 'Forgotten Realms Campaign Setting (3rd edition)', publisher: 'Wizards of the Coast', year: 2001 },
  { id: 'ghr-2007', title: 'Grand History of the Realms', publisher: 'Wizards of the Coast', year: 2007 },
  { id: 'frcg-2008', title: 'Forgotten Realms Campaign Guide', publisher: 'Wizards of the Coast', year: 2008 },
  { id: 'scag-2015', title: 'Sword Coast Adventurer’s Guide', publisher: 'Wizards of the Coast', year: 2015 },
  { id: 'toa-2017', title: 'Tomb of Annihilation', publisher: 'Wizards of the Coast', year: 2017 },
  { id: 'bgdia-2019', title: 'Baldur’s Gate: Descent into Avernus', publisher: 'Wizards of the Coast', year: 2019 },
  { id: 'realmspace-1991', title: 'Realmspace (Spelljammer accessory)', publisher: 'TSR', year: 1991 },
  { id: 'sjaais-2022', title: 'Spelljammer: Adventures in Space', publisher: 'Wizards of the Coast', year: 2022 },
  { id: 'fr-wiki', title: 'Forgotten Realms Wiki', publisher: 'Fandom (fan wiki)', url: 'https://forgottenrealms.fandom.com/', accessed: '2026-12-11' },
]
export const SOURCE_IDS = new Set(SOURCES.map(source => source.id))
