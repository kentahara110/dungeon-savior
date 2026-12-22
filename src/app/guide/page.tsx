import Link from 'next/link'
import { Crumbs } from '@/components/ui'
import { guides } from '@/lib/data'
import { pageMeta } from '@/lib/site'

export const metadata = pageMeta('/guide', '攻略・解説', 'ダンジョンセイバーの攻略と解説。属性・種族の相性表、状態異常、最強ユニットランキング、酒場ユニットの条件、小技・バグ技、ダメージの計算式。')
export default function Page() {
  return (
    <><Crumbs path={[['攻略・解説']]} /><h1>攻略・解説</h1>
      {[...new Set(guides.map((g) => g.cat))].map((cat) => (
        <section key={cat} className="section"><h2>{cat}</h2><div className="cards">{guides.filter((g) => g.cat === cat).map((g) => <Link key={g.slug} className="card" href={`/guide/${g.slug}`}><b>{g.title}</b><span>{g.desc}</span></Link>)}</div></section>
      ))}</>
  )
}
