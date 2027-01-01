'use client'
import Link from 'next/link'
import { Count, Select, TextFilter } from '@/components/Filter'
import { RichText } from '@/components/RichText'
import { Attr } from '@/components/ui'
import { ATTRS, matches } from '@/lib/format'
import { useFilters } from '@/lib/useFilters'

export type SpellRow = { id: string; attr: string; level: number; name: string; mp: string; use: string; kind: string; target: string | null; effect: string; n: number; hay: string }
export function SpellList({ rows }: { rows: SpellRow[] }) {
  const { f, set, reset, dirty, sync } = useFilters({ q: '', attr: '', lv: '', kind: '', use: '' })
  const list = rows.filter((r) => matches(r.hay, f.q) && (!f.attr || r.attr === f.attr) && (!f.lv || r.level === Number(f.lv)) && (!f.kind || r.kind === f.kind) && (!f.use || (f.use === 'field' ? r.use !== '×' : r.use !== '○')))
  return (
    <>
      {sync}
      <div className="filters">
        <TextFilter value={f.q} placeholder="魔法名・効果で絞り込む" onChange={(q) => set({ q })} />
        <Select label="属性" value={f.attr} options={[...ATTRS]} onChange={(attr) => set({ attr })} />
        <Select label="レベル" value={f.lv} options={Array.from({ length: 10 }, (_, i) => String(i + 1))} onChange={(lv) => set({ lv })} />
        <Select label="系統" value={f.kind} options={[...new Set(rows.map((r) => r.kind))]} onChange={(kind) => set({ kind })} />
        <Select label="使える場所" value={f.use} options={[['battle', '戦闘'], ['field', 'フィールド']]} onChange={(use) => set({ use })} />
      </div>
      <Count n={list.length} total={rows.length} unit="種" dirty={dirty} reset={reset} />
      {list.length === 0 ? <p className="empty">条件に合う魔法がありません。</p> : (
        <div className="table-wrap"><table className="list stack">
          <thead><tr><th>属性</th><th>Lv</th><th>名前</th><th>MP</th><th>系統</th><th>対象</th><th>効果</th><th>使えるユニット</th></tr></thead>
          <tbody>{list.map((r) => <tr key={r.id}><td className="k"><Attr a={r.attr} /></td><td className="num k" data-l="Lv">{r.level}</td><th scope="row" className="name"><Link href={`/spells/${r.id}`} prefetch={false}>{r.name}</Link></th><td className="num" data-l="MP">{r.mp}</td><td data-l="系統">{r.kind}</td><td data-l="対象">{r.target ?? '—'}</td><td className="wide long" data-l="効果"><RichText inline html={r.effect} /></td><td className="num" data-l="使えるユニット">{r.n}体</td></tr>)}</tbody></table></div>
      )}
    </>
  )
}
