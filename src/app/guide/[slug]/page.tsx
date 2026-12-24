import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Title } from '@/components/Dot'
import { RichText } from '@/components/RichText'
import { Toc } from '@/components/Toc'
import { Crumbs } from '@/components/ui'
import { GUIDE_FACE, guideGroups, guides } from '@/lib/data'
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
      <Crumbs path={[[g.cat, `/guide#${guideGroups.find((x) => x.title === g.cat)!.id}`], [g.title]]} />
      <Title face={GUIDE_FACE[g.slug]}>{g.title}</Title>
      <p className="note">{g.desc}</p>
      {g.dataLink && <p><Link className="chip" href={g.dataLink}>データの一覧を見る</Link></p>}
      <div className={g.toc.length <= 2 ? undefined : g.html.includes('class="stack dense"') ? 'toc-top' : 'with-toc'}>
        {g.toc.length > 2 && <Toc list={g.toc} />}
        <RichText className="prose" html={g.html} />
      </div>
    </>
  )
}
