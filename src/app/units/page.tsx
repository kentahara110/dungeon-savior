import type { Metadata } from 'next'
import { Crumbs } from '@/components/ui'
import { itemByNo, units } from '@/lib/data'
import { norm } from '@/lib/format'
import { UnitList, type UnitRow } from './UnitList'

export const metadata: Metadata = { title: 'ユニット一覧' }
export default function Page() {
  const rows: UnitRow[] = units.map((u) => ({
    id: u.id, short: u.short, title: u.title, race: u.race, group: u.group, rank: u.rank, attrs: u.attrs,
    g: [u.growth.hp, u.growth.mp, ...u.growth.st, ...u.growth.df, u.growth.ag],
    traits: [
      u.leader && 'leader', u.physNull && 'physNull', u.magicNull && 'magicNull', u.magicReflect && 'magicReflect', u.statusImmune && 'statusImmune',
      u.flying && 'flying', u.aquatic && 'aquatic', u.hpRegen && 'hpRegen', u.mpRegen && 'mpRegen', u.revive && 'revive',
    ].filter((t) => typeof t === 'string'),
    hay: norm([u.id, u.name, u.race, ...u.skills.map((s) => s.name), ...[...u.drops, ...u.trades].map((d) => (d.item ? itemByNo(d.item).name : ''))].join(' ')),
  }))
  return <><Crumbs path={[['ユニット']]} /><h1>ユニット一覧</h1><UnitList rows={rows} /></>
}
