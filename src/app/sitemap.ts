import type { MetadataRoute } from 'next'
import { guides, items, maps, spells, squadStages, units } from '@/lib/data'
import { abs, SITE_URL } from '@/lib/site'
import { updatedOn } from '@/lib/updates'

export const dynamic = 'force-static'
export default function sitemap(): MetadataRoute.Sitemap {
  if (!SITE_URL) return []
  return [
    '/', '/units', '/items', '/skills', '/spells', '/maps', '/squads', '/guide', '/updates',
    ...guides.map((g) => `/guide/${g.slug}`), ...units.map((u) => `/units/${u.id}`), ...items.map((i) => `/items/${i.id}`),
    ...maps.map((m) => `/maps/${m.slug}`), ...squadStages.map((s) => `/squads/${s.slug}`), ...spells.map((s) => `/spells/${s.id}`),
  ].map((p) => ({ url: abs(p)!, lastModified: updatedOn(p) }))
}
