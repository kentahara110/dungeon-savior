import Link from 'next/link'
import { Search } from '@/components/Search'
import { guides, items, maps, spells, units } from '@/lib/data'

export default function Home() {
  const main = [
    ['/units', 'ユニット', `${units.length}体`, '能力、技、ドロップ、装備、出現条件'],
    ['/items', 'アイテム', `${items.length}種`, '効果、落とすユニット、宝箱、装備できるユニット'],
    ['/skills', '技', `${units.reduce((n, u) => n + u.skills.length, 0)}件`, '威力、命中、実際の効果、使うユニット'],
    ['/spells', '魔法', `${spells.length}種`, '6属性の全魔法と、使えるユニット'],
    ['/maps', 'ダンジョンマップ', `${maps.reduce((n, m) => n + m.floors.length, 0)}フロア`, '13ダンジョンの全フロア'],
  ]
  const want = [
    ['/items?get=drop', '敵が落とすアイテム'], ['/items?get=lake', '妖精の湖で手に入るアイテム'], ['/units?group=その他', '酒場で仲間になるユニット'],
    ['/units?trait=magicNull', '魔法を無効化するユニット'], ['/units?trait=physNull', '物理を無効化するユニット'], ['/guide/item-guide', '装備の注意点（無効化100%超え）'],
    ['/guide/compatibility', '属性・種族の相性表'], ['/guide/ranking', '最強ユニットランキング'],
  ]
  return (
    <>
      <section className="hero">
        <h1>ダンジョンセイバー 攻略データベース</h1>
        <p>全ユニット・全アイテムのデータを、攻略本の記載とROM解析で分かった実際の仕様の両方で調べられます。</p>
        <Search variant="hero" />
      </section>
      <section className="section">
        <h2>データベース</h2>
        <div className="cards">{main.map(([href, name, count, desc]) => <Link key={href} href={href} className="card"><b>{name}</b><em>{count}</em><span>{desc}</span></Link>)}</div>
      </section>
      <section className="section">
        <h2>目的から探す</h2>
        <div className="chips">{want.map(([href, label]) => <Link key={href} className="chip" href={href}>{label}</Link>)}</div>
      </section>
      <section className="section">
        <h2>攻略・解説</h2>
        <div className="cards">{guides.map((g) => <Link key={g.slug} href={`/guide/${g.slug}`} className="card"><b>{g.title}</b><span>{g.desc}</span></Link>)}</div>
      </section>
    </>
  )
}
