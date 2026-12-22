import type { Metadata } from 'next'
import { Crumbs } from '@/components/ui'
import { items, unitById, units } from '@/lib/data'
import { norm } from '@/lib/format'
import { ItemList, type ItemRow } from './ItemList'

export const metadata: Metadata = { title: 'アイテム一覧' }
export default function Page() {
  const rows: ItemRow[] = items.map((i) => {
    const drops = i.drops.filter((d) => d.real > 0).map((d) => unitById(d.unit).short)
    const get = [drops.length && 'drop', i.chest && 'chest', i.lake && 'lake', i.trades.length && 'trade', i.unobtainable && 'none'].filter((x) => typeof x === 'string')
    return {
      id: i.id, inBook: i.inBook, name: i.name, cat: i.sub ? `${i.category}：${i.sub}` : i.category, type: i.type, rarity: i.rarity, get,
      effect: (i.book ?? i.actual ?? '').replace(/\*\*/g, ''),
      stats: i.stats ? ([['HP', i.stats.hp], ['MP', i.stats.mp], ['ST物', i.stats.st[0]], ['ST魔', i.stats.st[1]], ['ST特', i.stats.st[2]], ['DF物', i.stats.df[0]], ['DF魔', i.stats.df[1]], ['DF特', i.stats.df[2]], ['AG', i.stats.ag]] as [string, number | null][]).filter(([, v]) => v).map(([k, v]) => `${k}${v! > 0 ? '+' : ''}${v}`).join(' ') : '',
      drops, eq: i.equipUnits.map(Number), hay: norm([i.inBook ? i.id : '', i.name, i.type, i.book, i.actual, ...drops, ...i.trades.map((t) => unitById(t).short)].join(' ')),
    }
  })
  return <><Crumbs path={[['アイテム']]} /><h1>アイテム一覧</h1><ItemList rows={rows} units={units.map((u) => [String(u.no), `${u.id} ${u.short}`])} /></>
}
