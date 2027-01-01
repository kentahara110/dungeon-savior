import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { RichText } from '@/components/RichText'
import { Attrs, BookNotes, Crumbs, Facts, ItemLink, Jump, Listed, Mentions, Pager, RaceLink, Rank, Section, UnitLink } from '@/components/ui'
import { itemByNo, items, unitById, units } from '@/lib/data'
import { ATTRS, rate, RANKS } from '@/lib/format'
import { pageMeta } from '@/lib/site'

type Props = { params: Promise<{ id: string }> }
export const dynamicParams = false
export const generateStaticParams = () => items.map((i) => ({ id: i.id }))
const dropText = (i: (typeof items)[number]) => {
  const names = i.drops.map((d) => unitById(d.unit).short)
  const bug = i.bugDrops.map((id) => unitById(id).short).join('、')
  if (!names.length && bug) return `本来は${bug}が落とすはずですが、ゲームのバグで落としません。ほかの入手方法も載せています。`
  if (!names.length) return '宝箱、妖精の湖、酒場での交換で手に入るか、装備できるユニットも載せています。'
  return `落とすユニットは${names.slice(0, 5).join('、')}${names.length > 5 ? `など${names.length}体` : ''}。確率と、ほかの入手方法も載せています。`
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const i = itemByNo(Number((await params).id))
  return i ? pageMeta(`/items/${i.id}`, `${i.name}の効果・入手方法`, `ダンジョンセイバーのアイテム「${i.name}」（${i.type}・レア度${i.rarity}）の効果と入手方法。${dropText(i)}`) : {}
}

/** 装備できる種族の欄。種族のほかに、ユニットの名前が入っていることもある */
const nameOrRace = (n: string) => {
  if (units.some((u) => u.race === n)) return <RaceLink r={n} />
  const u = units.find((x) => x.short === n || x.name === n)
  return u ? <Link href={`/units/${u.id}`}>{n}</Link> : n
}

export default async function Page({ params }: Props) {
  const i = itemByNo(Number((await params).id))
  if (!i) notFound()
  const s = i.stats
  const stats = s ? ([['HP', s.hp], ['MP', s.mp], ['ST 物理', s.st[0]], ['ST 魔法', s.st[1]], ['ST 特殊', s.st[2]], ['DF 物理', s.df[0]], ['DF 魔法', s.df[1]], ['DF 特殊', s.df[2]], ['AG', s.ag]] as [string, number | null][]) : []
  const boosted = stats.filter(([, v]) => v)
  const sign = (n: number) => (n > 0 ? `+${n}` : `${n}`)
  const equipable = i.species.length > 0 || i.guardians.length > 0
  const races = new Map<string, string[]>()
  for (const id of i.equipUnits) { const r = unitById(id).race; races.set(r, [...(races.get(r) ?? []), id]) }

  const sections: [string, string, ReactNode, ReactNode?][] = [
    ['effect', '効果', (
      <>
        <p className="effect-main">{i.effectHtml ? <RichText inline html={i.effectHtml} /> : '特別な効果はありません。'}</p>
        {i.detailHtml && <p><RichText inline html={i.detailHtml} /></p>}
      </>
    )],
  ]
  if (s) sections.push(['stats', '能力値', (
    <>
      {boosted.length === 0 ? <p>能力値は変わりません。</p> : (
        <div className="table-wrap"><table className="fit growth"><thead><tr><th>能力</th><th>表の数値</th>{RANKS.map((r) => <th key={r} className="ta-center"><Rank r={r} /></th>)}</tr></thead>
          <tbody>{boosted.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td><b>{sign(v!)}</b></td>{RANKS.map((r, n) => <td key={r} className="ta-center num">{sign(v! * (n + 1))}</td>)}</tr>)}</tbody></table></div>
      )}
      <Facts rows={[['属性', i.attr ? [...i.attr].every((a) => (ATTRS as readonly string[]).includes(a)) ? <Attrs key="a" list={[...i.attr]} /> : i.attr : '—']]} />
    </>
  ), boosted.length > 0 && <>増える値は、装備するユニットの成長率で変わります。右側は成長率ごとの増加量です。<Link href="/guide/item-guide#装備の数値は成長率と掛け算される">計算のしくみ</Link></>])
  sections.push(['get', '入手方法', (
    <>
      {i.unobtainable && <div className="callout"><b>通常のプレイでは手に入りません。</b><br />ドロップするように直すコードを、<Link href="/guide/cheats">チートコード</Link>のページに載せています。</div>}
      <h3>落とすユニット{i.drops.length > 0 && `（${i.drops.length}体）`}</h3>
      {i.drops.length === 0 ? <p>このアイテムを落とすユニットはいません。</p> : (
        <div className="table-wrap"><table className="fit"><thead><tr><th>No</th><th>ユニット</th><th>種族</th><th>確率</th></tr></thead>
          <tbody>{i.drops.map((d) => { const u = unitById(d.unit); return <tr key={d.unit}><td className="num">{u.id}</td><td><Link href={`/units/${u.id}#drops`}>{u.short}</Link></td><td><RaceLink r={u.race} /></td><td><b>{rate(d.rate)}</b></td></tr> })}</tbody></table></div>
      )}
      {i.bugDrops.length > 0 && <>
        <h3>バグで落とさないユニット（{i.bugDrops.length}体）</h3>
        <p>本来ならこのアイテムを落とすはずのユニットです。ゲームのバグのため、何回倒しても落としません。</p>
        <div className="table-wrap"><table className="fit"><thead><tr><th>No</th><th>ユニット</th><th>種族</th></tr></thead>
          <tbody>{i.bugDrops.map((id) => { const u = unitById(id); return <tr key={id}><td className="num">{u.id}</td><td><Link href={`/units/${u.id}#drops`}>{u.short}</Link></td><td><RaceLink r={u.race} /></td></tr> })}</tbody></table></div>
      </>}
      <h3>そのほかの入手方法</h3>
      <Facts rows={[
        ['宝箱', i.chest ? <>ランク{i.chest.rank}の宝箱（中身の約{i.chest.rate.toFixed(1)}%）</> : '入っていない'],
        ['妖精の湖', i.lake ? '手に入る（約3.4%）' : '手に入らない'],
        ['酒場での交換', i.trades.length ? <span key="t" className="chips">{i.trades.map((id) => <UnitLink key={id} u={unitById(id)} />)}</span> : '持っているNPCはいない'],
      ]} />
    </>
  ), <>確率は、敵を1体倒すごとの値です。<Link href="/guide/item-guide#入手方法">入手方法のくわしい説明</Link></>])
  if (equipable) sections.push(['equip', '装備できるユニット', (
    <>
      <Facts rows={[['種族', <Listed key="s" list={i.species.map(nameOrRace)} />], ['ガーディアン', <Listed key="g" list={i.guardians.map(nameOrRace)} />]]} />
      <details open={i.equipUnits.length <= 40}><summary>装備できる{i.equipUnits.length}体をすべて見る</summary>
        {[...races].map(([r, ids]) => <div key={r}><h3>{r}（{ids.length}体）</h3><div className="chips">{ids.map((id) => <UnitLink key={id} u={unitById(id)} />)}</div></div>)}
      </details>
    </>
  )])
  if (i.related.length) sections.push(['related', '関連するアイテム', <div key="r" className="chips">{i.related.map((no) => <ItemLink key={no} i={itemByNo(no)} />)}</div>])
  if (i.mentions.length) sections.push(['mentions', '解説での登場', <Mentions key="m" list={i.mentions} />])

  const nb = (x?: (typeof items)[number]) => x && { href: `/items/${x.id}`, label: x.name }
  const cat = i.sub ? `${i.category}：${i.sub}` : i.category
  return (
    <>
      <Crumbs path={[['アイテム', '/items'], [cat, `/items?cat=${encodeURIComponent(cat)}`], [i.name]]} />
      <header className="detail-head">
        <p className="note">{i.inBook ? `No.${i.id}` : 'No.なし'}</p>
        <h1>{i.name}</h1>
        <p className="tags"><Rank r={i.rarity} /><span className="chip plain">レア度 {i.rarity}</span><Link className="chip" href={`/items?type=${encodeURIComponent(i.type)}`}>{i.type}</Link></p>
      </header>
      <Jump list={sections.map(([id, t]) => [id, t])} />
      {sections.map(([id, title, body, note]) => <Section key={id} id={id} title={title} note={note}>{body}</Section>)}
      <BookNotes list={i.inBook ? i.notes.map((n) => <RichText key={n} inline html={n} />) : ['攻略本には載っていないアイテムです。']} />
      <Pager prev={nb(items[i.no - 2])} next={nb(items[i.no])} />
    </>
  )
}
