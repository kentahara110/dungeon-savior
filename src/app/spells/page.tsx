import type { Metadata } from 'next'
import { Crumbs } from '@/components/ui'
import { spells } from '@/lib/data'
import { norm } from '@/lib/format'
import { SpellList, type SpellRow } from './SpellList'

export const metadata: Metadata = { title: '魔法一覧' }
export default function Page() {
  const rows: SpellRow[] = spells.map((s) => ({ id: s.id, attr: s.attr, level: s.level, name: s.name, mp: s.mp, use: s.use, kind: s.kind, target: s.target ?? s.book.target, effect: s.effect.replace(/\*\*/g, ''), diff: !!s.diff, n: s.units.length, hay: norm(`${s.name} ${s.effect} ${s.book.effect} ${s.kind}`) }))
  return <><Crumbs path={[['魔法']]} /><h1>魔法一覧</h1><SpellList rows={rows} /></>
}
