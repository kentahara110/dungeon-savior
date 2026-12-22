import type { Metadata } from 'next'
import Link from 'next/link'
import { Crumbs } from '@/components/ui'
import { maps } from '@/lib/data'

export const metadata: Metadata = { title: 'ダンジョンマップ' }
export default function Page() {
  return (
    <>
      <Crumbs path={[['マップ']]} /><h1>ダンジョンマップ</h1>
      <p className="note">13ダンジョン・全{maps.reduce((n, m) => n + m.floors.length, 0)}フロアの、1周目の配置です。2周目・3周目は配置が変わります。</p>
      <div className="cards">{maps.map((m) => <Link key={m.slug} className="card" href={`/maps/${m.slug}`}><b>{m.name}</b><em>{m.type}</em><span>{m.floors[0].name}{m.floors.length > 1 && `〜${m.floors.at(-1)!.name}`}（{m.floors.length}フロア）</span></Link>)}</div>
    </>
  )
}
