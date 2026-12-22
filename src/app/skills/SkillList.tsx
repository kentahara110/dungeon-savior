'use client'
import Link from 'next/link'
import { useState } from 'react'
import { Count, Select, TextFilter } from '@/components/Filter'
import { ATTRS, matches } from '@/lib/format'
import { useFilters } from '@/lib/useFilters'

export type SkillRow = { unit: string; short: string; name: string; mp: string; target: string | null; pos: string; attr: string | null; hit: string | null; power: string | null; effect: string; diff: string | null; hay: string }
const TARGETS: [string, string][] = [['敵全員', '敵全員'], ['敵1体', '敵1体'], ['敵前', '敵前衛・前列'], ['敵縦', '敵縦列'], ['ランダム', 'ランダム'], ['味方', '味方'], ['自分', '自分']]
const STEP = 100

export function SkillList({ rows }: { rows: SkillRow[] }) {
  const { f, set, reset, dirty, sync } = useFilters({ q: '', target: '', attr: '', pos: '', diff: '' })
  const key = JSON.stringify(f)
  const [more, setMore] = useState({ key, n: STEP })
  const n = more.key === key ? more.n : STEP
  const list = rows.filter((r) =>
    matches(r.hay, f.q) && (!f.target || r.target?.includes(f.target)) && (!f.attr || r.attr?.includes(f.attr)) && (!f.pos || r.pos === f.pos) && (!f.diff || !!r.diff))
  return (
    <>
      {sync}
      <div className="filters">
        <TextFilter value={f.q} placeholder="技名・ユニット名・効果で絞り込む" onChange={(q) => set({ q })} />
        <Select label="対象" value={f.target} options={TARGETS} onChange={(target) => set({ target })} />
        <Select label="属性" value={f.attr} options={['物理', ...ATTRS]} onChange={(attr) => set({ attr })} />
        <Select label="位置" value={f.pos} options={[['前衛', '前衛だけ'], ['全', 'どの位置でも']]} onChange={(pos) => set({ pos })} />
        <Select label="本との違い" value={f.diff} options={[['1', '違いがある技だけ']]} onChange={(diff) => set({ diff })} />
      </div>
      <Count n={list.length} total={rows.length} unit="件" dirty={dirty} reset={reset} />
      {list.length === 0 ? <p className="empty">条件に合う技がありません。</p> : (
        <div className="table-wrap" tabIndex={0}><table className="list">
          <thead><tr><th className="sticky">技</th><th>ユニット</th><th>MP</th><th>対象</th><th>位置</th><th>属性</th><th>命中</th><th>倍率</th><th>実際の効果</th></tr></thead>
          <tbody>{list.slice(0, n).map((r) => (
            <tr key={r.unit + r.name}><th scope="row" className="sticky">{r.name}</th><td><Link href={`/units/${r.unit}#skills`} prefetch={false}>{r.short}</Link></td><td className="num">{r.mp}</td><td>{r.target ?? '—'}</td><td>{r.pos}</td><td>{r.attr ?? '—'}</td><td className="num">{r.hit ?? '—'}</td><td className="num">{r.power ?? '—'}</td>
              <td className="wide">{r.effect}{r.diff && <small className="diff-text">本との違い：{r.diff}</small>}</td></tr>
          ))}</tbody></table></div>
      )}
      {list.length > n && <button type="button" className="more" onClick={() => setMore({ key, n: n + STEP })}>続きを表示（残り{list.length - n}件）</button>}
    </>
  )
}
