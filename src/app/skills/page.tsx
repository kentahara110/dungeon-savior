import Link from 'next/link'
import { Title } from '@/components/Dot'
import { Crumbs } from '@/components/ui'
import { units } from '@/lib/data'
import { norm } from '@/lib/format'
import { SkillList, type SkillRow } from './SkillList'
import { pageMeta } from '@/lib/site'

export const metadata = pageMeta('/skills', '技一覧', 'ダンジョンセイバーの全ユニットが使う技912件の一覧。威力、命中、対象と、効果を載せています。')
export default function Page() {
  const rows: SkillRow[] = units.flatMap((u) => u.skills.map((s) => ({
    unit: u.id, short: u.short, name: s.name, mp: s.mp, target: s.target, pos: s.pos, attr: s.attr, hit: s.hit, power: s.power, effect: s.effect.replace(/\*\*/g, ''),
    hay: norm(`${s.name} ${u.name} ${s.effect} ${s.target ?? ''}`),
  })))
  return <><Crumbs path={[['技']]} /><Title face={74}>技一覧</Title><p className="note"><Link href="/guide/skill-guide">命中・ダメージの計算</Link></p><SkillList rows={rows} /></>
}
