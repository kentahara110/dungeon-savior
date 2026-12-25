import Link from 'next/link'
import { Title, Face } from '@/components/Dot'
import { Crumbs } from '@/components/ui'
import { GUIDE_FACE, guideGroups, guides } from '@/lib/data'
import { pageMeta } from '@/lib/site'

export const metadata = pageMeta('/guide', '解説・考察', 'ダンジョンセイバーの解説と考察。ストーリー、属性・種族の相性表、状態異常、最強ユニットランキング、酒場ユニットの条件、小技・バグ技、ダメージの計算式。')
/** 名前の似た「最強」のページを、読む人の目的で選べるようにする */
const PURPOSE: [string, [string, string][]][] = [
  ['普通に遊んでいて、育てるユニットを決めたい', [['ranking-no-doping', 'レベルアップと装備だけで戦う場合の順位']]],
  ['普通に遊んでいて、6体の部隊を決めたい', [['strongest-party', '1回ずつの戦闘でいちばん強い部隊']]],
  ['1部隊だけで侵攻を止めたい', [['ten-battles', '回復なしの連戦を勝ち抜く部隊']]],
  ['能力を最大まで上げきった', [['ranking', 'ユニットの順位'], ['strongest-party-max', '6体の部隊']]],
  ['手に入らない装備やガーディアンも使った、最強の形を見たい', [['strongest-party-all', 'すべての制限を外したおまけ']]],
]
export default function Page() {
  return (
    <><Crumbs path={[['解説・考察']]} /><Title face={9}>解説・考察</Title>
      <section id="purpose" className="section"><h2>「最強」のページの選び方</h2>
        <dl className="guide-list">{PURPOSE.map(([who, list]) => <div key={who}><dt>{who}</dt>{list.map(([slug, what]) => <dd key={slug}><Link href={`/guide/${slug}`}>{guides.find((g) => g.slug === slug)!.title}</Link>：{what}</dd>)}</div>)}</dl></section>
      {guideGroups.map(({ id, title, list }) => (
        <section key={id} id={id} className="section"><h2>{title}</h2><div className="cards">{list.map((g) => <Link key={g.slug} className="card" href={`/guide/${g.slug}`}><b>{g.title}</b><Face no={GUIDE_FACE[g.slug]} /><span>{g.desc}</span></Link>)}</div></section>
      ))}</>
  )
}
