import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Title } from '@/components/Dot'
import { RichText } from '@/components/RichText'
import type { Guide } from '@/lib/types'
import { Toc } from '@/components/Toc'
import { Crumbs } from '@/components/ui'
import { GUIDE_FACE, guideGroups, guides } from '@/lib/data'
import { GUIDE_SEO } from '@/lib/seo'
import { abs, GAME, jsonLd, pageMeta, SITE_NAME, SITE_URL } from '@/lib/site'
import { updatedOn } from '@/lib/updates'

type Props = { params: Promise<{ slug: string }> }
export const dynamicParams = false
export const generateStaticParams = () => guides.map((g) => ({ slug: g.slug }))
const find = async (p: Props['params']) => { const { slug } = await p; return guides.find((g) => g.slug === slug) }
const seoTitle = (g: Guide) => GUIDE_SEO[g.slug]?.title ?? g.title
const seoDesc = (g: Guide) => GUIDE_SEO[g.slug]?.desc ?? `ダンジョンセイバーの${g.title}。${g.desc}`
export async function generateMetadata({ params }: Props): Promise<Metadata> { const g = await find(params); return g ? pageMeta(`/guide/${g.slug}`, seoTitle(g), seoDesc(g)) : {} }

export default async function Page({ params }: Props) {
  const g = await find(params)
  if (!g) notFound()
  const url = `/guide/${g.slug}`, modified = updatedOn(url)
  return (
    <>
      {SITE_URL && <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
        '@type': 'Article', headline: `${GAME} ${seoTitle(g)}`, description: seoDesc(g), url: abs(url), mainEntityOfPage: abs(url), inLanguage: 'ja', image: `${SITE_URL}/og.png?v=2`, dateModified: modified,
        author: { '@type': 'Person', name: 'マリリスのおにいちゃん' }, isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: `${SITE_URL}/` }, about: { '@type': 'VideoGame', name: GAME, gamePlatform: 'Game Boy Color' },
      })} />}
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
