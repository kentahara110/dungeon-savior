import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { FloorMap, Legend } from '@/components/FloorMap'
import { RichText } from '@/components/RichText'
import { Crumbs, Facts, Pager, UnitLink } from '@/components/ui'
import { maps, unitById } from '@/lib/data'
import { pageMeta } from '@/lib/site'

type Props = { params: Promise<{ slug: string }> }
export const dynamicParams = false
export const generateStaticParams = () => maps.map((m) => ({ slug: m.slug }))
const find = async (p: Props['params']) => { const { slug } = await p; return maps.findIndex((m) => m.slug === slug) }
export async function generateMetadata({ params }: Props): Promise<Metadata> { const m = maps[await find(params)]; return m ? pageMeta(`/maps/${m.slug}`, `${m.name}（${m.type}）のダンジョンマップ`, `ダンジョンセイバーの${m.type}「${m.name}」の全${m.floors.length}フロアのマップ。階段、扉、トラップ、ガーディアン部隊の位置を載せています。`) : {} }

export default async function Page({ params }: Props) {
  const at = await find(params), m = maps[at]
  if (!m) notFound()
  const nb = (x?: (typeof maps)[number]) => x && { href: `/maps/${x.slug}`, label: x.name }
  return (
    <>
      <Crumbs path={[['マップ', '/maps'], [m.name]]} />
      <header className="detail-head"><p className="note">{m.type}</p><h1>{m.name}のダンジョンマップ</h1></header>
      <Facts rows={[
        ...m.info.map(([k, v]): [string, React.ReactNode] => [k, k === '主' && m.master ? <Link key="m" href={`/units/${m.master}`}>{v}</Link> : <RichText key={k} inline html={v} />]),
        ...(m.tavern.length ? [['この種類の酒場だけに出るユニット', <span key="t" className="chips">{m.tavern.map((id) => <UnitLink key={id} u={unitById(id)} />)}</span>] as [string, React.ReactNode]] : []),
      ]} />
      <p><Link className="chip" href={`/squads/${m.slug}`}>侵攻部隊と守備部隊の顔ぶれを見る</Link></p>
      <Legend cells={new Set(m.floors.flatMap((f) => f.rows.flat()))} />
      <nav className="jump" aria-label="フロア">{m.floors.map((f) => <a key={f.name} href={`#${f.name}`}>{f.name}</a>)}</nav>
      <div className="floors">{m.floors.map((f) => <section key={f.name} id={f.name}><h2>{f.name}</h2><FloorMap rows={f.rows} /></section>)}</div>
      <Pager prev={nb(maps[at - 1])} next={nb(maps[at + 1])} />
    </>
  )
}
