import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Face } from '@/components/Dot'
import { Crumbs, Jump, Pager, Section } from '@/components/ui'
import { squadStages, unitById } from '@/lib/data'
import { pageMeta } from '@/lib/site'
import type { Squad } from '@/lib/types'

type Props = { params: Promise<{ slug: string }> }
export const dynamicParams = false
export const generateStaticParams = () => squadStages.map((s) => ({ slug: s.slug }))
const find = async (p: Props['params']) => { const { slug } = await p; return squadStages.findIndex((s) => s.slug === slug) }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = squadStages[await find(params)]
  return s ? pageMeta(`/squads/${s.slug}`, `${s.name}の侵攻部隊と守備部隊`, `ダンジョンセイバーの「${s.name}」（${s.type}）に出てくる敵の侵攻部隊と守備部隊の顔ぶれ。${s.laps.length > 1 ? '1周目・2周目・3周目以降に分けて、' : ''}前列と後列の並びとリーダーも載せています。`) : {}
}

const FREE_ONLY = 'ストーリーには出てこないステージです。フリーで選んだときの部隊を載せています。'
const SPECIAL = 'フリーのスペシャルステージです。どの難易度でも同じ顔ぶれです。ストーリーを3回クリアすると選べます。'
const ABOUT: Record<string, string> = {
  serge: FREE_ONLY, amaryllis: FREE_ONLY, highclass: SPECIAL, guardians: SPECIAL,
  dante: 'ストーリーの最終戦です。サージかアマリリスを選んだときは、最終戦の相手がダイゲンになります。',
  final: 'サージかアマリリスを選んだときの、ストーリーの最終戦です。ふつうのダイゲンとは、侵攻部隊の顔ぶれが違います。',
}
const LAPS = [['1周目', 'フリーの「やさしい」も同じ顔ぶれです。'], ['2周目', 'フリーの「ふつう」も同じ顔ぶれです。'], ['3周目以降', '4周目からも同じ顔ぶれです。フリーの「むずかしい」も同じです。']]
const POS = ['前列1', '前列2', '前列3', '後列1', '後列2', '後列3']

const SquadTable = ({ list }: { list: Squad[] }) => (
  <div className="table-wrap"><table className="stack squads">
    <thead><tr><th>部隊</th>{POS.map((p) => <th key={p}>{p}</th>)}</tr></thead>
    <tbody>{list.map((s) => (
      <tr key={s.no}>
        <th scope="row" className="name">{s.no === 20 ? 'ガーディアン部隊' : `第${s.no}部隊`}</th>
        {s.units.map((id, i) => <td key={i} data-l={POS[i]}>{id ? <><Face no={id} /><Link href={`/units/${id}`}>{unitById(id).short}</Link>{s.leader === i && <small className="lead">リーダー</small>}</> : '—'}</td>)}
      </tr>
    ))}</tbody>
  </table></div>
)

export default async function Page({ params }: Props) {
  const at = await find(params), s = squadStages[at]
  if (!s) notFound()
  const nb = (x?: (typeof squadStages)[number]) => x && { href: `/squads/${x.slug}`, label: x.name }
  const laps = s.laps.map((list, i) => ({ id: `lap${i + 1}`, title: s.laps.length > 1 ? LAPS[i][0] : '部隊の顔ぶれ', note: s.laps.length > 1 && s.slug !== 'final' ? LAPS[i][1] : undefined, attack: list.filter((q) => q.no <= 10), guard: list.filter((q) => q.no > 10) }))
  return (
    <>
      <Crumbs path={[['敵の部隊', '/squads'], [s.name]]} />
      <header className="detail-head"><p className="note">{s.type}</p><h1>{s.name}の侵攻部隊と守備部隊</h1></header>
      {ABOUT[s.slug] && <p>{ABOUT[s.slug]}</p>}
      <p className="chips">
        {s.map && <Link className="chip" href={`/maps/${s.map}`}>ダンジョンマップ</Link>}
        <Link className="chip" href="/guide/enemy-level">敵のレベル</Link>
      </p>
      <Jump list={laps.flatMap(({ id, title, attack, guard }): [string, string][] => { const t = s.laps.length > 1 ? `${title}の` : ''; return [[`${id}-attack`, `${t}侵攻（${attack.length}）`], [`${id}-guard`, `${t}守備（${guard.length}）`]] })} />
      {laps.map(({ id, title, note, attack, guard }) => (
        <Section key={id} id={id} title={title} note={note}>
          <h3 id={`${id}-attack`}>侵攻部隊（{attack.length}部隊）</h3><SquadTable list={attack} />
          <h3 id={`${id}-guard`}>守備部隊（{guard.length}部隊）</h3><SquadTable list={guard} />
        </Section>
      ))}
      <Pager prev={nb(squadStages[at - 1])} next={nb(squadStages[at + 1])} />
    </>
  )
}
