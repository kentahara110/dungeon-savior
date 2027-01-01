'use client'
import Link from 'next/link'
import { Fragment } from 'react'
import { Count, Select, TextFilter } from '@/components/Filter'
import { RichText } from '@/components/RichText'
import { Rank } from '@/components/ui'
import { matches, RANKS } from '@/lib/format'
import { useFilters } from '@/lib/useFilters'

export type ItemRow = { id: string; inBook: boolean; name: string; cat: string; type: string; rarity: string; get: string[]; effect: string; stats: string; drops: [string, string][]; bug: [string, string][]; eq: number[]; hay: string }
const GET: [string, string][] = [['drop', '敵が落とす'], ['bug', 'バグで敵が落とさない'], ['chest', '宝箱'], ['lake', '妖精の湖'], ['trade', '酒場で交換'], ['none', '通常は手に入らない']]

const Units = ({ list }: { list: [string, string][] }) => list.map(([id, name], i) => <Fragment key={id}>{i > 0 && '、'}<Link href={`/units/${id}#drops`} prefetch={false}>{name}</Link></Fragment>)

export function ItemList({ rows, units }: { rows: ItemRow[]; units: [string, string][] }) {
  const { f, set, reset, dirty, sync } = useFilters({ q: '', cat: '', type: '', rarity: '', get: '', eq: '', sort: '' })
  const cats = [...new Set(rows.map((r) => r.cat))]
  const types = [...new Set(rows.filter((r) => !f.cat || r.cat === f.cat).map((r) => r.type))]
  const list = rows.filter((r) =>
    matches(r.hay, f.q) && (!f.cat || r.cat === f.cat) && (!f.type || r.type === f.type) && (!f.rarity || r.rarity === f.rarity) && (!f.get || r.get.includes(f.get)) && (!f.eq || r.eq.includes(Number(f.eq))))
  if (f.sort === 'rare') list.sort((a, b) => RANKS.indexOf(b.rarity) - RANKS.indexOf(a.rarity) || a.id.localeCompare(b.id))
  return (
    <>
      {sync}
      <div className="filters">
        <TextFilter value={f.q} placeholder="名前・効果・落とすユニットで絞り込む" onChange={(q) => set({ q })} />
        <Select label="分類" value={f.cat} options={cats} onChange={(cat) => set({ cat, type: '' })} />
        <Select label="種類" value={f.type} options={types} onChange={(type) => set({ type })} />
        <Select label="レア度" value={f.rarity} options={RANKS} onChange={(rarity) => set({ rarity })} />
        <Select label="入手方法" value={f.get} options={GET} onChange={(get) => set({ get })} />
        <Select label="装備できるユニット" value={f.eq} options={units} onChange={(eq) => set({ eq })} />
        <label className="field"><span>並び順</span><select value={f.sort} onChange={(e) => set({ sort: e.target.value })}><option value="">No順</option><option value="rare">レア度が高い順</option></select></label>
      </div>
      <Count n={list.length} total={rows.length} unit="種" dirty={dirty} reset={reset} />
      {list.length === 0 ? <p className="empty">条件に合うアイテムがありません。</p> : (
        <div className="table-wrap">
          <table className="list stack">
            <thead><tr><th>No</th><th>名前</th><th>種類</th><th>レア</th><th>能力値・効果</th><th>落とすユニット</th><th>そのほかの入手方法</th></tr></thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.id}>
                  <td className="num k" data-l="No">{r.inBook ? r.id : '—'}</td>
                  <th scope="row" className="name"><Link href={`/items/${r.id}`} prefetch={false}>{r.name}</Link></th>
                  <td className="kind" data-l="種類">{r.type}</td><td className="c" data-l="レア"><Rank r={r.rarity} /></td>
                  <td className="wide long" data-l="効果">{r.stats && <span className="num">{r.stats}</span>}{r.stats && r.effect && <br />}{r.effect ? <RichText inline html={r.effect} /> : !r.stats && '—'}</td>
                  <td className="wide long" data-l="落とすユニット">{r.drops.length > 0 ? <Units list={r.drops.slice(0, 3)} /> : r.bug.length === 0 && '—'}{r.drops.length > 3 && ` ほか${r.drops.length - 3}体`}{r.bug.length > 0 && <span className="bug">{r.drops.length ? <>本来は<Units list={r.bug} />も落とすが、<b>バグで落とさない</b></> : <><b>バグで落とさない</b><br />本来は<Units list={r.bug} />が落とす</>}</span>}</td>
                  <td className="long get" data-l="そのほか">{GET.filter(([k]) => k !== 'drop' && k !== 'bug' && r.get.includes(k)).map(([, l]) => l).join('、') || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
