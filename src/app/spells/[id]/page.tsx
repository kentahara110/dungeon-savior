import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Title } from '@/components/Dot'
import { RichText } from '@/components/RichText'
import { Attrs, BookNotes, Crumbs, Facts, Pager, Section } from '@/components/ui'
import { spells, unitById } from '@/lib/data'
import { pageMeta } from '@/lib/site'

type Props = { params: Promise<{ id: string }> }
export const dynamicParams = false
export const generateStaticParams = () => spells.map((s) => ({ id: s.id }))
const find = async (p: Props['params']) => { const { id } = await p; return spells.findIndex((s) => s.id === id) }
export async function generateMetadata({ params }: Props): Promise<Metadata> { const s = spells[await find(params)]; return s ? pageMeta(`/spells/${s.id}`, `${s.name}（${s.attr}の魔法 Lv${s.level}）`, `ダンジョンセイバーの魔法「${s.name}」（${s.attr}属性・レベル${s.level}・消費MP${s.mp}）の効果、対象、成功率と、使えるユニット${s.units.length}体を載せています。`) : {} }

const USE: Record<string, string> = { '◎': '戦闘・フィールドの両方', '○': 'フィールドだけ', '×': '戦闘だけ' }
export default async function Page({ params }: Props) {
  const at = await find(params), s = spells[at]
  if (!s) notFound()
  const nb = (x?: (typeof spells)[number]) => x && { href: `/spells/${x.id}`, label: x.label }
  return (
    <>
      <Crumbs path={[['魔法', '/spells'], [`${s.attr}の魔法`, `/spells?attr=${encodeURIComponent(s.attr)}`], [s.label]]} />
      <header className="detail-head"><p className="note">{s.attr}の魔法 レベル{s.level}</p><Title face={127}>{s.label}</Title><p className="tags"><Attrs list={[s.attr]} /><span className="chip plain">MP {s.mp}</span><span className="chip plain">{s.kind}</span></p></header>
      <Section id="effect" title="効果" note={<Link href="/guide/skill-guide">命中・ダメージの計算</Link>}>
        <p className="effect-main"><RichText inline html={s.effectHtml} /></p>
        <Facts rows={[['使える場所', USE[s.use] ?? s.use], ['対象', s.target], ['判定', s.judge], ['成功率', s.hit], ['倍率', s.power], ['効果が上がる地形の属性', s.boost]]} />
      </Section>
      <Section id="units" title={`使えるユニット（${s.units.length}体）`}>
        {s.units.length === 0 ? <p>この魔法を使えるユニットはいません。</p> : <div className="chips">{s.units.map((id) => <Link key={id} className="chip" href={`/units/${id}`} prefetch={false}>{unitById(id).short}</Link>)}</div>}
      </Section>
      <BookNotes list={s.notes} />
      <Pager prev={nb(spells[at - 1])} next={nb(spells[at + 1])} />
    </>
  )
}
