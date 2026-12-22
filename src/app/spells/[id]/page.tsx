import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { RichText } from '@/components/RichText'
import { Attrs, Crumbs, Facts, MarkLegend, Pager, Section } from '@/components/ui'
import { spells, unitById } from '@/lib/data'

type Props = { params: Promise<{ id: string }> }
export const dynamicParams = false
export const generateStaticParams = () => spells.map((s) => ({ id: s.id }))
const find = async (p: Props['params']) => { const { id } = await p; return spells.findIndex((s) => s.id === id) }
export async function generateMetadata({ params }: Props): Promise<Metadata> { const s = spells[await find(params)]; return s ? { title: `${s.name}（${s.attr}の魔法 Lv${s.level}）` } : {} }

const USE: Record<string, string> = { '◎': '戦闘・フィールドの両方', '○': 'フィールドだけ', '×': '戦闘だけ' }
export default async function Page({ params }: Props) {
  const at = await find(params), s = spells[at]
  if (!s) notFound()
  const nb = (x?: (typeof spells)[number]) => x && { href: `/spells/${x.id}`, label: x.name }
  return (
    <>
      <Crumbs path={[['魔法', '/spells'], [`${s.attr}の魔法`, `/spells?attr=${encodeURIComponent(s.attr)}`], [s.name]]} />
      <header className="detail-head"><p className="note">{s.attr}の魔法 レベル{s.level}</p><h1>{s.name}</h1><p className="tags"><Attrs list={[s.attr]} /><span className="chip plain">MP {s.mp}</span><span className="chip plain">{s.kind}</span></p></header>
      <Section id="actual" title="実際の仕様" note={<><MarkLegend /><Link href="/guide/skill-guide">命中・ダメージの計算</Link></>}>
        <div className="info"><RichText inline html={`${s.effectHtml} <span class="mark">${s.mark}</span>`} /></div>
        {s.diffHtml && <div className="callout"><b>本との違い</b><br /><RichText inline html={s.diffHtml} /></div>}
        <Facts rows={[['使える場所', USE[s.use] ?? s.use], ['対象', s.target], ['判定', s.judge], ['成功率', s.hit], ['倍率', s.power], ['効果が上がる地形の属性', s.boost]]} />
      </Section>
      <Section id="book" title="攻略本の記載"><Facts rows={[['説明', s.book.effect], ['MP', s.book.mp], ['対象・範囲', s.book.target], ['成功率', s.book.hit]]} /></Section>
      <Section id="units" title={`使えるユニット（${s.units.length}体）`}>
        {s.units.length === 0 ? <p>この魔法を使えるユニットはいません。</p> : <div className="chips">{s.units.map((id) => <Link key={id} className="chip" href={`/units/${id}`} prefetch={false}>{unitById(id).short}</Link>)}</div>}
      </Section>
      <Pager prev={nb(spells[at - 1])} next={nb(spells[at + 1])} />
    </>
  )
}
