import { Crumbs } from '@/components/ui'
import { spells } from '@/lib/data'
import { norm, plainHtml } from '@/lib/format'
import { SpellList, type SpellRow } from './SpellList'
import { pageMeta } from '@/lib/site'

export const metadata = pageMeta('/spells', '魔法一覧', 'ダンジョンセイバーの全180種の魔法の一覧。火、水、森、風、光、闇の6属性のレベル、消費MP、効果、使えるユニットを調べられます。')
export default function Page() {
  const rows: SpellRow[] = spells.map((s) => ({ id: s.id, attr: s.attr, level: s.level, name: s.label, mp: s.mp, use: s.use, kind: s.kind, target: s.target, effect: plainHtml(s.effectHtml), n: s.units.length, hay: norm(`${s.label} ${s.effect} ${s.kind}`) }))
  return <><Crumbs path={[['魔法']]} /><h1>魔法一覧</h1><SpellList rows={rows} /></>
}
