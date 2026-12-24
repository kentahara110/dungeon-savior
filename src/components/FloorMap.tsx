import Link from 'next/link'
import type { CSSProperties } from 'react'

type Cell = { cls: string; icon: string; label: string }
const FIXED: Record<string, Cell> = {
  '.': { cls: 'floor', icon: '', label: '床' }, '###': { cls: 'wall', icon: '', label: '壁' }, '~~~': { cls: 'river', icon: '', label: '川・水' }, '%%%': { cls: 'dark', icon: '', label: 'ダークゾーン' },
  '@': { cls: 'start', icon: '始', label: 'スタート地点' }, '<': { cls: 'stair', icon: '▲', label: '上り階段' }, '>': { cls: 'stair', icon: '▼', label: '下り階段' },
  '[ ]': { cls: 'door', icon: '扉', label: '扉' }, '[*]': { cls: 'door', icon: '鍵', label: '鍵付きの扉' }, G: { cls: 'boss', icon: 'G', label: 'ガーディアン部隊' },
  '(O)': { cls: 'trap', icon: '穴', label: 'シュート（落とし穴）' }, '(^)': { cls: 'trap', icon: '棘', label: 'ピット（トゲ付きの穴）' }, '(_)': { cls: 'trap', icon: '盥', label: 'たらい' }, '(*)': { cls: 'trap', icon: '爆', label: '爆弾' },
  '(!)': { cls: 'trap', icon: '！', label: 'アラーム' }, '(=)': { cls: 'trap', icon: '跳', label: 'トランポリン' },
  '[V]': { cls: 'object', icon: '闇', label: 'じゃしんぞう（置物。闇の地形効果）' }, '[W]': { cls: 'object', icon: '光', label: 'めがみぞう（置物。光の地形効果）' }, '[R]': { cls: 'object', icon: '火', label: 'ほのおのさいだん（置物。火の地形効果）' },
}
const TRAP: Record<string, [string, string]> = { A: ['矢', '矢'], G: ['毒', 'ガス'], M: ['陣', '魔法陣'], S: ['槍', '槍'] }
function cell(c: string): Cell {
  if (FIXED[c]) return FIXED[c]
  if (/^1[1-4]$/.test(c)) return { cls: 'guard', icon: c, label: `第${c}部隊（守備部隊の初期位置）` }
  const t = c.match(/^([AGMS]):([DCB])$/)
  if (t) return { cls: t[1] === 'M' ? 'warp' : 'trap', icon: TRAP[t[1]][0], label: `${TRAP[t[1]][1]}（${t[2]}）` }
  return { cls: 'object', icon: '?', label: c }
}
const ORDER = [...Object.keys(FIXED)]
export function Legend({ cells }: { cells: Set<string> }) {
  const terrain = ['[V]', '[W]', '[R]'].some((c) => cells.has(c))
  const list = [...cells].sort((a, b) => (ORDER.indexOf(a) + 1 || 99) - (ORDER.indexOf(b) + 1 || 99) || a.localeCompare(b))
  return (
    <details className="legend" open><summary>記号の見方</summary>
      <ul>{list.map((c) => { const x = cell(c); return <li key={c}><span className={`cell ${x.cls}`}>{x.icon}</span>{x.label}</li> })}</ul>
      {terrain && <p className="note">地形効果と同じ属性のユニットは、受けるダメージが0.75倍になります。<Link href="/guide/terrain#地形効果のある置物">地形効果のある置物</Link></p>}
    </details>
  )
}
export function FloorMap({ rows }: { rows: string[][] }) {
  return (
    <div className="map-wrap">
      <table className="floormap" style={{ '--cols': rows[0].length } as CSSProperties}>
        <thead><tr><td />{rows[0].map((_, i) => <th key={i} scope="col">{i + 1}</th>)}</tr></thead>
        <tbody>{rows.map((r, y) => <tr key={y}><th scope="row">{y + 1}</th>{r.map((c, x) => { const v = cell(c); return <td key={x} className={`cell ${v.cls}`} title={v.cls === 'floor' || v.cls === 'wall' ? undefined : v.label}>{v.icon}</td> })}</tr>)}</tbody>
      </table>
    </div>
  )
}
