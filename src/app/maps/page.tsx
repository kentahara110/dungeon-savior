import Link from 'next/link'
import { Title, Face } from '@/components/Dot'
import { Crumbs } from '@/components/ui'
import { maps } from '@/lib/data'
import { pageMeta } from '@/lib/site'

export const metadata = pageMeta('/maps', 'ダンジョンマップ一覧', 'ダンジョンセイバーの全13マップ・92フロア。階段、扉、トラップ、ガーディアン部隊の位置を載せています。')
export default function Page() {
  return (
    <>
      <Crumbs path={[['マップ']]} /><Title face={187}>ダンジョンマップ</Title>
      <p className="note">13マップ・全{maps.reduce((n, m) => n + m.floors.length, 0)}フロアの、1周目の配置です。2周目・3周目は配置が変わります。</p>
      <div className="cards">{maps.map((m) => <Link key={m.slug} className="card" href={`/maps/${m.slug}`}><b>{m.name}<em>{m.type}</em></b>{m.master && <Face no={m.master} />}<span>{m.floors[0].name}{m.floors.length > 1 && `〜${m.floors.at(-1)!.name}`}（{m.floors.length}フロア）</span></Link>)}</div>
    </>
  )
}
