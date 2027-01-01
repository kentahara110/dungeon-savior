import { Crumbs } from '@/components/ui'
import { items, unitById, units } from '@/lib/data'
import { norm, plainHtml } from '@/lib/format'
import { ItemList, type ItemRow } from './ItemList'
import { pageMeta } from '@/lib/site'

export const metadata = pageMeta('/items', 'アイテム一覧', 'ダンジョンセイバーの全アイテムの一覧。武器、防具、装飾品、道具の効果と、落とすユニット、宝箱、妖精の湖などの入手方法を調べられます。')
export default function Page() {
  const rows: ItemRow[] = items.map((i) => {
    const names = (ids: string[]) => ids.map((id): [string, string] => [id, unitById(id).short])
    const drops = names(i.drops.map((d) => d.unit)), bug = names(i.bugDrops)
    const get = [drops.length && 'drop', bug.length && 'bug', i.chest && 'chest', i.lake && 'lake', i.trades.length && 'trade', i.unobtainable && 'none'].filter((x) => typeof x === 'string')
    return {
      id: i.id, inBook: i.inBook, name: i.name, cat: i.sub ? `${i.category}：${i.sub}` : i.category, type: i.type, rarity: i.rarity, get,
      effect: plainHtml(i.effectHtml),
      stats: i.stats ? ([['HP', i.stats.hp], ['MP', i.stats.mp], ['ST物', i.stats.st[0]], ['ST魔', i.stats.st[1]], ['ST特', i.stats.st[2]], ['DF物', i.stats.df[0]], ['DF魔', i.stats.df[1]], ['DF特', i.stats.df[2]], ['AG', i.stats.ag]] as [string, number | null][]).filter(([, v]) => v).map(([k, v]) => `${k}${v! > 0 ? '+' : ''}${v}`).join(' ') : '',
      drops, bug, eq: i.equipUnits.map(Number), hay: norm([i.inBook ? i.id : '', i.name, i.type, i.effect, i.detail, ...[...drops, ...bug].map(([, n]) => n), ...i.trades.map((t) => unitById(t).short)].join(' ')),
    }
  })
  return <><Crumbs path={[['アイテム']]} /><h1>アイテム一覧</h1><ItemList rows={rows} units={units.map((u) => [String(u.no), `${u.id} ${u.short}`])} /></>
}
