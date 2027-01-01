import Link from 'next/link'
import { Cut, Face } from '@/components/Dot'
import { RichText } from '@/components/RichText'
import { Search } from '@/components/Search'
import { Updates } from '@/components/Updates'
import { Attrs, Section } from '@/components/ui'
import { Walkers } from '@/components/Walkers'
import { guideGroups, guides, items, maps, spells, squadStages, units } from '@/lib/data'
import { GAME, HOME_TITLE, jsonLd, pageMeta, SITE_DESC, SITE_NAME, SITE_URL } from '@/lib/site'
import { updates } from '@/lib/updates'

export const metadata = pageMeta('/', HOME_TITLE, SITE_DESC)

const RANKING = '/guide/ranking-no-doping'
export default function Home() {
  const floors = maps.reduce((n, m) => n + m.floors.length, 0)
  const main: [string, string, string, string, string, number][] = [
    ['/units', 'ユニット一覧', `${units.length}体`, '能力、技、ドロップ、装備、仲間にする方法', '/dot/icon-roper.png', 36],
    ['/items', 'アイテム一覧', `${items.length}種`, '効果、落とすユニットと確率、宝箱、装備できるユニット', '/dot/icon-potion.png', 32],
    ['/skills', '技一覧', `${units.reduce((n, u) => n + u.skills.length, 0)}件`, '威力、命中、効果、使うユニット', '/dot/icon-sword.png', 32],
    ['/spells', '魔法一覧', `${spells.length}種`, '6属性の全魔法と、使えるユニット', '/dot/icon-bubble.png', 32],
    ['/maps', 'ダンジョンマップ', `${floors}フロア`, `${maps.length}マップの全フロア`, '/dot/icon-cave.png', 40],
    ['/squads', '敵の部隊', `${squadStages.length}ステージ`, '1〜3周目の侵攻部隊と守備部隊の顔ぶれ', '/dot/cut-116.png', 32],
    ['/guide', '解説・考察', `${guides.length}ページ`, '相性、状態異常、ランキング、計算式', '/dot/icon-serge.png', 32],
  ]
  const want: [string, string][] = [
    ['/items?get=drop', '敵が落とすアイテム'], ['/items?get=lake', '妖精の湖で手に入るアイテム'], ['/items?get=chest', '宝箱に入っているアイテム'], ['/guide/terrain', '泉、酒場、宝箱などが現れる条件'], ['/guide/tavern', '酒場で仲間になるユニットの条件'], ['/guide/tavern-trade', '酒場で交換したいアイテム'], ['/guide/strongest-party', '最強の部隊の組み合わせ'], ['/guide/ten-battles', '6周目の侵攻部隊を1部隊で全部倒す部隊'],
    ['/guide/story', 'ストーリーとキャラクターの解説'], ['/units?trait=magicNull', '魔法を無効化するユニット'], ['/units?trait=physNull', '物理を無効化するユニット'], ['/guide/item-guide', '装備の注意点（無効化100%超え）'],
    ['/guide/compatibility', '属性・種族の相性表'], ['/guide/true-specs', '説明と実際の働きが違う技やアイテム'], ['/squads', '敵の侵攻部隊と守備部隊の顔ぶれ'], ['/guide/enemy-level', '周回数や難易度ごとの敵のレベル'], ['/guide/experience', 'ランクごとの、もらえる経験値の違い'], ['/guide/steal', '盗む技の命中率と、盗めるアイテム'], ['/guide/mimic', 'ローパーの「ものまね」の詳しい仕様'], ['/guide/growth-fairies', '能力ランクアップ妖精の効果と使いどき'], ['/guide/class-change', 'クラスチェンジの条件と、専用アイテム'], ['/guide/tips', 'アイテム増殖やランク制限の無視などの小技・バグ技'], ['/guide/cheats', 'チートコード'],
  ]
  const top = units.flatMap((u) => u.mentions.filter((m) => m.kind === 'rank' && m.head === '総合最強ランキング' && m.url.startsWith(`${RANKING}#`)).map((m) => ({ u, rank: m.rank! }))).sort((a, b) => a.rank - b.rank).slice(0, 10)
  return (
    <>
      {SITE_URL && <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
        '@type': 'WebSite', name: SITE_NAME, alternateName: ['ダンジョンセイバー攻略', 'ダンジョンセイバー'], url: `${SITE_URL}/`, inLanguage: 'ja', description: SITE_DESC,
        about: { '@type': 'VideoGame', name: GAME, alternateName: 'DUNGEON SAVIOR', gamePlatform: 'Game Boy Color', genre: 'ロールプレイングゲーム', datePublished: '2000-08-04', publisher: { '@type': 'Organization', name: 'J・ウイング' } },
      })} />}
      <h1><span className="nb">ダンジョンセイバー</span><span className="nb">攻略データベース</span></h1>
      <div className="welcome">
        <Cut no={12} x={2} />
        <p>ゲームボーイカラーのRPG「<strong>ダンジョンセイバー</strong>」の攻略サイトへようこそ。全ユニット・全アイテムのデータを検索できます。</p>
        <Search variant="hero" />
        <Cut no={11} x={2} />
      </div>
      <Walkers />
      <Section id="about" title="ダンジョンセイバーとは">
        <p>「ダンジョンセイバー」（DUNGEON SAVIOR）は、2000年8月4日にJ・ウイングから発売された、ゲームボーイカラー用のロールプレイングゲームです。属性や種族の違うユニットを集めて部隊を作り、レベルを上げて戦います。</p>
      </Section>
      <Section id="update" title="更新履歴"><Updates list={updates.slice(0, 5)} /><p><Link href="/updates">これまでの更新をすべて見る</Link></p></Section>
      <Section id="contents" title="コンテンツ">
        <div className="table-wrap"><table className="contents fit"><tbody>{main.map(([href, name, count, desc, icon, size]) => <tr key={href}><th scope="row"><Link href={href}><span className="icon"><img className="dot" src={icon} width={size} height={size} alt="" /></span>{name}</Link></th><td className="num">{count}</td><td>{desc}</td></tr>)}</tbody></table></div>
      </Section>
      <Section id="want" title="目的から探す"><ul className="links cols">{want.map(([href, label]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul></Section>
      <Section id="ranking" title="最強ユニット TOP10" note={<>レベルアップと装備だけで戦う場合の総合ランキングです（ガーディアンは除く）。<Link href={RANKING}>採点の基準と11位以下</Link></>}>
        <div className="table-wrap"><table className="fit"><thead><tr><th>順位</th><th>ユニット</th><th>種族</th><th>属性</th></tr></thead><tbody>{top.map(({ u, rank }) => <tr key={u.id}><td className="num">{rank}位</td><th scope="row" className="with-face"><Face no={u.id} /><Link href={`/units/${u.id}`}>{u.short}</Link></th><td>{u.race}</td><td><Attrs list={u.attrs} /></td></tr>)}</tbody></table></div>
      </Section>
      {guideGroups.map(({ id, title, list }) => <Section key={id} id={id} title={title}><dl className="guide-list">{list.map((g) => <div key={g.slug}><dt><Link href={`/guide/${g.slug}`}>{g.title}</Link></dt><dd><RichText inline html={g.descHtml} /></dd></div>)}</dl></Section>)}
      <Section id="maps" title="ダンジョンマップ"><ul className="links cols">{maps.map((m) => <li key={m.slug}><Link href={`/maps/${m.slug}`}>{m.name}</Link>（{m.type}）</li>)}</ul></Section>
    </>
  )
}
