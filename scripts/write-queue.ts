// Lists the entries the writers draft, in batches: bun scripts/write-queue.ts > content-drafts/queue.json
import { GROUPS, PLACES, REGIONS } from '../data/geography'
import { REALMSPACE } from '../data/realmspace'
const items = [
  ...GROUPS.map(g => ({ id: g.id, en: g.en, zh: g.zh, type: 'macro-region' })),
  ...REGIONS.map(r => ({ id: r.id, en: r.en, zh: r.zh, type: r.kind === 'water' ? 'sea' : 'region', group: r.group })),
  ...PLACES.map(p => ({ id: p.id, en: p.en, zh: p.zh, type: p.type, region: p.region })),
  ...REALMSPACE.map(b => ({ id: b.id, en: b.en, zh: b.zh, type: b.kind, parent: b.parent })),
]
const size = Math.ceil(items.length / 8)
console.log(JSON.stringify(Array.from({ length: 8 }, (_, i) => items.slice(i * size, (i + 1) * size)), null, 1))
