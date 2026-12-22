import type { Metadata } from 'next'
import Link from 'next/link'
import { Crumbs } from '@/components/ui'
import { guides } from '@/lib/data'

export const metadata: Metadata = { title: '攻略・解説' }
export default function Page() {
  return (
    <><Crumbs path={[['攻略・解説']]} /><h1>攻略・解説</h1>
      {[...new Set(guides.map((g) => g.cat))].map((cat) => (
        <section key={cat} className="section"><h2>{cat}</h2><div className="cards">{guides.filter((g) => g.cat === cat).map((g) => <Link key={g.slug} className="card" href={`/guide/${g.slug}`}><b>{g.title}</b><span>{g.desc}</span></Link>)}</div></section>
      ))}</>
  )
}
