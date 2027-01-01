import Link from 'next/link'
import { Face } from '@/components/Dot'
import { Crumbs } from '@/components/ui'
import { squadStages } from '@/lib/data'
import { pageMeta } from '@/lib/site'
import type { SquadStage } from '@/lib/types'

export const metadata = pageMeta('/squads', '敵の部隊一覧（侵攻部隊・守備部隊）', 'ダンジョンセイバーの敵の侵攻部隊と守備部隊の顔ぶれを、1周目・2周目・3周目以降に分けて全ステージ分掲載。フリーモードのハイクラスとガーディアンズも載せています。')

const count = (s: SquadStage) => {
  const n = s.laps.map((l) => l.length)
  return `部隊数 ${n.join('・')}`
}
export default function Page() {
  return (
    <>
      <Crumbs path={[['敵の部隊']]} /><h1>敵の部隊</h1>
      <p>侵攻してくる部隊と、ダンジョンを守っている部隊の顔ぶれです。見たいステージを選んでください。</p>
      <ul>
        <li>ストーリーの部隊は、<strong>1周目・2周目・3周目以降の3種類</strong>です。4周目からは、3周目と同じ顔ぶれでレベルだけが上がります。</li>
        <li>フリーの「やさしい」は1周目、「ふつう」は2周目、「むずかしい」は3周目と同じ顔ぶれです。</li>
        <li>下の「部隊数」は、侵攻と守備を合わせた数で、左から1周目・2周目・3周目以降です。</li>
        <li>敵のレベルは、<Link href="/guide/enemy-level">敵のレベルについて</Link>で解説しています。</li>
      </ul>
      <div className="cards">{squadStages.map((s) => <Link key={s.slug} className="card" href={`/squads/${s.slug}`}><b>{s.name}<em>{s.type}</em></b><Face no={s.face} /><span>{count(s)}</span></Link>)}</div>
    </>
  )
}
