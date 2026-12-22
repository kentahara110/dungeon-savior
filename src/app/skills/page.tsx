import type { Metadata } from 'next'
import Link from 'next/link'
import { Crumbs } from '@/components/ui'
import { units } from '@/lib/data'
import { norm } from '@/lib/format'
import { SkillList, type SkillRow } from './SkillList'

export const metadata: Metadata = { title: '技一覧' }
export default function Page() {
  const rows: SkillRow[] = units.flatMap((u) => u.skills.map((s) => ({
    unit: u.id, short: u.short, name: s.name, mp: s.mp, target: s.target, pos: s.pos, attr: s.attr, hit: s.hit, power: s.power, effect: s.effect.replace(/\*\*/g, ''), diff: s.diff?.replace(/\*\*/g, '') ?? null,
    hay: norm(`${s.name} ${u.name} ${s.effect} ${s.target ?? ''}`),
  })))
  return <><Crumbs path={[['技']]} /><h1>技一覧</h1><p className="note">ROM解析で分かった実際の仕様です。攻略本の記載は各ユニットのページにあります。<Link href="/guide/skill-guide">命中・ダメージの計算</Link></p><SkillList rows={rows} /></>
}
