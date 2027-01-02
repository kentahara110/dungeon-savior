'use client'
import Link from 'next/link'
import { Face } from '@/components/Dot'
import { Count, Select, TextFilter } from '@/components/Filter'
import { Attrs, Rank } from '@/components/ui'
import { ATTRS, matches, RANKS } from '@/lib/format'
import { useFilters } from '@/lib/useFilters'

export type UnitRow = { id: string; short: string; title: string | null; race: string; group: string; rank: string; attrs: string[]; attrNull: string[]; g: string[]; traits: string[]; hay: string }
const STATS = ['HP', 'MP', 'ST物', 'ST魔', 'ST特', 'DF物', 'DF魔', 'DF特', 'AG']
const TRAITS: [string, string][] = [
  ['physNull', '物理無効'], ['magicNull', '魔法無効'], ['magicReflect', '魔法反射'], ['statusImmune', '状態異常無効・即死無効'], ['flying', '飛行'], ['aquatic', '水中'],
  ['hpRegen', 'HP回復'], ['mpRegen', 'MP回復'], ['revive', '復活'], ['leader', 'リーダー可'],
]

export function UnitList({ rows }: { rows: UnitRow[] }) {
  const { f, set, reset, dirty, sync } = useFilters({ q: '', group: '', race: '', attr: '', attrNull: '', rank: '', trait: '', sort: '' })
  const uniq = (k: 'group' | 'race') => [...new Set(rows.map((r) => r[k]))]
  const list = rows.filter((r) =>
    matches(r.hay, f.q) && (!f.group || r.group === f.group) && (!f.race || r.race === f.race) && (!f.attr || r.attrs.includes(f.attr)) && (!f.attrNull || r.attrNull.includes(f.attrNull)) && (!f.rank || r.rank === f.rank) && (!f.trait || r.traits.includes(f.trait)))
  const col = STATS.indexOf(f.sort)
  if (col >= 0) list.sort((a, b) => RANKS.indexOf(b.g[col]) - RANKS.indexOf(a.g[col]) || a.id.localeCompare(b.id))
  return (
    <>
      {sync}
      <div className="filters">
        <TextFilter value={f.q} placeholder="名前・技名・ドロップ品で絞り込む" onChange={(q) => set({ q })} />
        <Select label="系統" value={f.group} options={uniq('group').map((g): [string, string] => [g, g === 'その他' ? 'その他（酒場・ボス）' : g])} onChange={(group) => set({ group })} />
        <Select label="種族" value={f.race} options={uniq('race')} onChange={(race) => set({ race })} />
        <Select label="属性" value={f.attr} options={[...ATTRS]} onChange={(attr) => set({ attr })} />
        <Select label="無効にする属性" value={f.attrNull} options={[...ATTRS]} onChange={(attrNull) => set({ attrNull })} />
        <Select label="ランク" value={f.rank} options={['C', 'B', 'A', 'S']} onChange={(rank) => set({ rank })} />
        <Select label="特性" value={f.trait} options={TRAITS} onChange={(trait) => set({ trait })} />
        <label className="field"><span>並び順</span>
          <select value={f.sort} onChange={(e) => set({ sort: e.target.value })}><option value="">No順</option>{STATS.map((s) => <option key={s} value={s}>{s}の成長が高い順</option>)}</select>
        </label>
      </div>
      <Count n={list.length} total={rows.length} unit="体" dirty={dirty} reset={reset} />
      {list.length === 0 ? <p className="empty">条件に合うユニットがいません。</p> : (
        <div className="table-wrap">
          <table className="list stack dense units">
            <thead><tr><th>No</th><th>名前</th><th>種族</th><th>属性</th><th>ランク</th>{STATS.map((s) => <th key={s} className={s === f.sort ? 'sorted' : ''}>{s}</th>)}</tr></thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.id}>
                  <td className="num k" data-l="No">{r.id}</td>
                  <th scope="row" className="name"><Face no={r.id} /><span><Link href={`/units/${r.id}`} prefetch={false}>{r.short}</Link>{r.title && <small>{r.title}</small>}</span></th>
                  <td data-l="種族">{r.race}</td><td data-l="属性"><Attrs list={r.attrs} /></td><td className="c" data-l="ランク">{r.rank}</td>
                  {r.g.map((g, i) => <td key={i} className="c stat" data-l={STATS[i]}><Rank r={g} /></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
