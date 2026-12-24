import { Title } from '@/components/Dot'
import { Crumbs } from '@/components/ui'
import { itemByNo, units } from '@/lib/data'
import { norm } from '@/lib/format'
import { UnitList, type UnitRow } from './UnitList'
import { pageMeta } from '@/lib/site'

export const metadata = pageMeta('/units', 'ユニット一覧', 'ダンジョンセイバーの全228ユニットの一覧。種族、属性、ランク、成長率で絞り込みと並べ替えができます。各ページに技、ドロップアイテム、装備、仲間にする方法を載せています。')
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
  return <><Crumbs path={[['ユニット']]} /><Title face={148}>ユニット一覧</Title><UnitList rows={rows} /></>
}
