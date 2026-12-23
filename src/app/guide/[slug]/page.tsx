import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { RichText } from '@/components/RichText'
import { Crumbs } from '@/components/ui'
import { guides, OTHER } from '@/lib/data'
import { pageMeta } from '@/lib/site'

type Props = { params: Promise<{ slug: string }> }
export const dynamicParams = false
export const generateStaticParams = () => guides.map((g) => ({ slug: g.slug }))
const find = async (p: Props['params']) => { const { slug } = await p; return guides.find((g) => g.slug === slug) }
export async function generateMetadata({ params }: Props): Promise<Metadata> { const g = await find(params); return g ? pageMeta(`/guide/${g.slug}`, g.title, `ダンジョンセイバーの${g.title}。${g.desc}`) : {} }

export default async function Page({ params }: Props) {
  const g = await find(params)
  if (!g) notFound()
  return (
    <>
      <Crumbs path={[g.cat === OTHER ? [OTHER, '/guide#other'] : ['解説・考察', '/guide'], [g.title]]} />
      <h1>{g.title}</h1>
      <p className="note">{g.desc}</p>
      {g.dataLink && <p><Link className="chip" href={g.dataLink}>データの一覧を見る</Link></p>}
      <div className={g.toc.length <= 2 ? undefined : g.html.includes('class="stack dense"') ? 'toc-top' : 'with-toc'}>
        {g.toc.length > 2 && <details className="toc" open><summary>目次</summary><ul>{g.toc.map((h) => <li key={h.id} className={`d${h.depth}`}><a href={`#${encodeURIComponent(h.id)}`}>{h.text}</a></li>)}</ul></details>}
        <RichText className="prose" html={g.html} />
      </div>
    </>
  )
}
