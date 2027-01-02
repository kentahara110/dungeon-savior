import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { RichText } from '@/components/RichText'
import { Attrs, BookNotes, Crumbs, Facts, ItemLink, Jump, Listed, Mentions, Pager, RaceLink, Rank, Section, UnitLink } from '@/components/ui'
import { itemByNo, maps, spells, unitById, units } from '@/lib/data'
import { ATTR_KEY, GROWTH_RANGE, rate } from '@/lib/format'
import type { Compat } from '@/lib/types'
import { pageMeta } from '@/lib/site'

type Props = { params: Promise<{ id: string }> }
export const dynamicParams = false
export const generateStaticParams = () => units.map((u) => ({ id: u.id }))
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const u = unitById((await params).id)
  return u ? pageMeta(`/units/${u.id}`, `${u.name}の能力・技・ドロップ`, `ダンジョンセイバーのユニット「${u.name}」（${u.race}・${u.attrs.join('')}属性・ランク${u.rank}）のデータ。${u.skills.length ? `技は${u.skills.map((s) => s.name).join('、')}。` : ''}${u.drops.length ? 'ドロップアイテムと確率、' : ''}装備できるアイテム、相性も載せています。`) : {}
}

/** ほかのユニットも使う技。名前から、使うユニットの一覧に移れるようにする */
const skillCount = new Map<string, number>()
for (const u of units) for (const s of u.skills) skillCount.set(s.name, (skillCount.get(s.name) ?? 0) + 1)
const sharedSkill = (name: string) => skillCount.get(name)! > 1

const yes = (b: boolean) => (b ? '○' : '×')
const SkillLink = ({ name }: { name: string }) => <Link href={`/skills?q=${encodeURIComponent(name)}`}>{name}</Link>
const SpellLink = ({ name }: { name: string }) => <Link href={`/spells/${spells.find((s) => s.name === name)!.id}`}>{name}</Link>
/** ゲームは状態異常無効と即死無効を同じしるしで判定する（元ROM B8:74D6 など）。種族を見る即死と、約2%の即死（B7:7B2A）だけは、このしるしを見ない */
const PIERCE: Record<string, () => ReactNode> = {
  不死: () => <>不死のユニットを倒す魔法（<SpellLink name="バリーアンデッド" />、<SpellLink name="レクイエム" />）と、</>,
  魔法生物: () => <>魔法生物を倒す技（<SkillLink name="クラッシュ" />）と、</>,
}
const CompatList = ({ c }: { c: Compat }) => (
  <Facts rows={(['◎', '○', '△'] as const).map((m) => [`${m} ${{ '◎': '1.5倍', '○': '1.25倍', '△': '0.75倍' }[m]}`, <Listed key={m} list={c[m].map((r) => <RaceLink key={r} r={r} />)} />])} />
)
const LIMIT: Record<string, string> = { C: '6体', B: '4体', A: '2体', S: '1体' }

export default async function Page({ params }: Props) {
  const u = unitById((await params).id)
  if (!u) notFound()
  const g = u.growth
  const stats: [string, string][] = [['HP', g.hp], ['MP', g.mp], ['ST 物理', g.st[0]], ['ST 魔法', g.st[1]], ['ST 特殊', g.st[2]], ['DF 物理', g.df[0]], ['DF 魔法', g.df[1]], ['DF 特殊', g.df[2]], ['AG', g.ag]]
  const usable = spells.filter((s) => s.units.includes(u.id))
  const lair = maps.find((m) => m.master === u.id)
  const equipGroups = new Map<string, number[]>()
  for (const no of u.equip) { const c = itemByNo(no).category; equipGroups.set(c, [...(equipGroups.get(c) ?? []), no]) }
  const h = u.hidden
  const isNpc = u.no >= 187 && u.id !== '228'
  /** ランクはあっても、ふつうは部隊に入れられないユニット */
  const cannotJoin = u.id === '228' ? '仲間にできない' : u.no <= 12 ? '通常のプレイでは仲間にできない' : null
  const sections: [string, string, ReactNode, ReactNode?][] = [
    ['growth', '能力', (
      <>
        <div className="stats">{stats.map(([k, v]) => <div key={k}><span>{k}</span><Rank r={v} /><small>+{GROWTH_RANGE[v]}</small></div>)}</div>
        <Facts rows={[
          ['リーダー', yes(u.leader)], ['物理無効', u.physNull], ['魔法無効', u.magicNull], ['魔法反射', u.magicReflect],
          ['無効にする属性', u.attrNull.length ? <Attrs key="a" list={u.attrNull} /> : '—'], ['状態異常無効', yes(u.statusImmune)], ['即死無効', yes(u.statusImmune)], ['飛行', yes(u.flying)], ['水中', yes(u.aquatic)],
          ['HP回復（毎ターン）', u.hpRegen], ['MP回復（毎ターン）', u.mpRegen], ['復活', yes(u.revive)],
          ['部隊に入れられる数', cannotJoin ? `—（${cannotJoin}）` : LIMIT[u.rank]],
        ]} />
        {u.statusImmune && <p className="note">即死無効でも、{PIERCE[u.race]?.()}<SkillLink name="ディスカード" />と<SkillLink name="トランプマジック" />の約2%の即死は受けます。</p>}
      </>
    ), <>英字はレベルアップ時の成長率、その下は1レベルごとの上昇値です。<Link href="/guide/unit-guide">くわしい見方</Link></>],
    ['hidden', '隠し能力・リーダー特性', (
      <>
        <Facts rows={[
          ['物理の与ダメージ増加・被ダメージ減少', h?.phys], ['魔法の与ダメージ増加・被ダメージ減少', h?.magic], ['物理の命中', h?.hit], ['物理の回避', h?.evade], ['飛行の相手への与ダメージ増加', h?.air], ['飛行していない相手への与ダメージ増加', h?.ground],
          ['リーダー特性（部隊全員に有効）', u.leaderTrait],
        ]} />
        {u.commands && <><h3>指揮官効果（このユニットがリーダーのとき）</h3><p>下の仲間の能力が、レベルアップ{u.commands.times}回分上がります。</p>
          <details open={u.commands.units.length <= 12}><summary>対象の{u.commands.units.length}体</summary><div className="chips">{u.commands.units.map((id) => <UnitLink key={id} u={unitById(id)} />)}</div></details></>}
        {u.commandedBy.length > 0 && <><h3>指揮官効果を受けられるリーダー</h3><div className="chips">{u.commandedBy.map((c) => <Link key={c.id} className="chip" href={`/units/${c.id}`}>{unitById(c.id).short}<small>{c.times}回分</small></Link>)}</div></>}
      </>
    ), <><Link href="/guide/unit-guide#隠し能力">隠し能力の説明</Link>　<Link href="/guide/unit-guide#リーダー特性">リーダー特性の説明</Link></>],
    ['skills', '技', (
      <div className="skills">
        {u.skills.map((s) => (
          <article key={s.name} className="skill">
            <h3>{sharedSkill(s.name) ? <Link href={`/skills?q=${encodeURIComponent(s.name)}`}>{s.name}</Link> : s.name}<small>MP {s.mp}</small></h3>
            <ul className="meta">
              {([['対象', s.target], ['位置', s.pos], ['属性', s.attr], ['命中', s.hit], ['判定', s.judge], ['計算', s.calc], ['倍率', s.power]] as const).map(([k, v]) => v && <li key={k}><span>{k}</span>{v}</li>)}
            </ul>
            <RichText className="effect" html={s.effectHtml} />
            <div className="say"><span>使ったときのテキスト</span><p>{s.line}</p></div>
          </article>
        ))}
        <details className="how-to"><summary>表の見方</summary>
          <dl>
            <div><dt>対象</dt><dd>技が当たる相手です。「敵前列ランダム」は、回数の分だけ前列の敵から相手を選び直します。後列の敵には当たりません。</dd></div>
            <div><dt>位置</dt><dd>「前列」は、使うユニットが前列にいるときだけ使えます。「全」は、後列からも使えます。</dd></div>
            <div><dt>命中</dt><dd>基本の命中率です。実際の命中率は、これに「判定」の能力の差を足した値です。</dd></div>
            <div><dt>判定</dt><dd>命中を決めるときに比べる能力です。「自分の能力−相手の能力」の順に書いています。例：「AG−AG/2」は、自分のAGから、相手のAGの半分を引きます。「物」「魔」「特」は、物理・魔法・特殊の略です。「固定」は能力に関係なく表の命中率どおり、「必中」は必ず当たります。</dd></div>
            <div><dt>計算</dt><dd>ダメージに使う能力です。「物→物」なら、自分のST（物理）と相手のDF（物理）で計算します。</dd></div>
            <div><dt>倍率</dt><dd>計算したダメージに掛ける数字です。</dd></div>
          </dl>
          <p><Link href="/guide/skill-guide">くわしい計算式</Link></p>
        </details>
      </div>
    ), <Link href="/guide/skill-guide">命中・ダメージの計算</Link>],
    ['magic', '使える魔法', usable.length === 0 ? <p>魔法は使えません。</p> : (
      <>{u.magic.map((m) => (
        <div key={m.attr}><h3><Attrs list={[m.attr]} /> {m.attr}の魔法 レベル{m.level}まで</h3>
          <div className="chips">{usable.filter((s) => s.attr === m.attr).map((s) => <Link key={s.id} className="chip" href={`/spells/${s.id}`} prefetch={false}><small>Lv{s.level}</small>{s.name}</Link>)}</div></div>
      ))}</>
    ), usable.length > 0 && <>ST（魔法）が25上がるごとに、使えるレベルが1上がります。成長率で決まる上限もあります。<Link href="/guide/growth-fairies#使える魔法レベル（まほうのマジカ、まりょくのマジキ）">上限の計算</Link></>],
    [ 'drops', isNpc ? '交換でもらえるアイテム' : 'ドロップアイテム', isNpc ? (
      <div className="table-wrap"><table className="fit"><thead><tr><th>種類</th><th>アイテム</th><th>レア</th></tr></thead>
        <tbody>{u.trades.map((t) => <tr key={t.slot}><td>{t.slot}</td><td>{t.item ? <Link href={`/items/${itemByNo(t.item).id}`}>{itemByNo(t.item).name}</Link> : <>{t.label}<small className="note">（アイテム一覧にない名前です）</small></>}</td><td>{t.item ? <Rank r={itemByNo(t.item).rarity} /> : '—'}</td></tr>)}</tbody></table></div>
    ) : <>{u.drops.length === 0 ? <p>落とすアイテムはありません。</p> : (
      <div className="table-wrap"><table className="fit"><thead><tr><th>種類</th><th>アイテム</th><th>レア</th><th>確率</th></tr></thead>
        <tbody>{[...u.drops].sort((a, b) => b.rate - a.rate).map((d) => { const it = itemByNo(d.item); return <tr key={d.item}><td>{d.slot}</td><td><Link href={`/items/${it.id}`}>{it.name}</Link></td><td><Rank r={it.rarity} /></td><td><b>{rate(d.rate)}</b></td></tr> })}</tbody></table></div>
    )}{u.bugDrops.length > 0 && <>
      <h3>バグで落とさないアイテム（{u.bugDrops.length}種）</h3>
      <p>本来ならこのユニットが落とすはずのアイテムです。ゲームのバグのため、何回倒しても落としません。</p>
      <div className="table-wrap"><table className="fit"><thead><tr><th>種類</th><th>アイテム</th><th>レア</th></tr></thead>
        <tbody>{u.bugDrops.map((d) => { const it = itemByNo(d.item); return <tr key={d.item}><td>{d.slot}</td><td><Link href={`/items/${it.id}`}>{it.name}</Link></td><td><Rank r={it.rarity} /></td></tr> })}</tbody></table></div>
    </>}</>, isNpc ? '酒場でのトレードで手に入ります。敵として倒しても落としません。' : '確率は、敵を1体倒すごとの値です。'],
    ['equip', '装備できるアイテム', u.equip.length === 0 ? <p>装備できるアイテムはありません。</p> : (
      <>{[...equipGroups].map(([c, nos]) => <div key={c}><h3>{c}（{nos.length}種）</h3><div className="chips">{nos.map((no) => <ItemLink key={no} i={itemByNo(no)} />)}</div></div>)}</>
    ), <>武器・兜・鎧・盾・装飾品を1つずつ装備できます。<Link href="/guide/item-guide#装備のしくみ">装備の計算</Link></>],
    ['compat', '相性', (
      <>
        <h3>属性</h3>
        <Facts rows={[['有利な相手の属性', u.compat.strong.length ? <Attrs key="s" list={u.compat.strong} /> : '—'], ['弱点の属性', u.compat.weak.length ? <Attrs key="w" list={u.compat.weak} /> : '—']]} />
        <div className="two"><div><h3>{u.race}が攻撃するとき</h3><CompatList c={u.compat.atk} /></div><div><h3>{u.race}が攻撃を受けるとき</h3><CompatList c={u.compat.def} /></div></div>
      </>
    ), <>有利な属性は1.25倍です。有利な相手は、自分と同じ属性の技で攻撃した場合です。種族の倍率は物理攻撃にかかります。<Link href="/guide/compatibility">相性表の全体</Link></>],
  ]
  if (u.tavern) sections.splice(0, 0, ['tavern', '仲間にする方法', <Facts key="t" rows={[['出現する酒場', u.tavern.map ?? '出現しない'], ['特殊条件', <RichText key="c" inline html={u.tavern.conditionHtml} />]]} />, <>酒場での出現条件です。<Link href="/guide/tavern">条件の補足</Link></>])
  if (u.relatedItems.length) sections.push(['related', '関連するアイテム', <div key="r" className="chips">{u.relatedItems.map((no) => <ItemLink key={no} i={itemByNo(no)} />)}</div>, '説明文にこのユニットが出てくるアイテムです。'])
  if (u.mentions.length) sections.push(['mentions', '解説・ランキングでの登場', <Mentions key="m" list={u.mentions} />])

  const at = u.no - 1
  const nb = (x?: (typeof units)[number]) => x && { href: `/units/${x.id}`, label: x.short }
  return (
    <>
      <Crumbs path={[['ユニット', '/units'], [u.group, `/units?group=${encodeURIComponent(u.group)}`], [u.short]]} />
      <header className="detail-head with-art">
        <img className="art" src={`/dot/unit/${u.id}.png`} width={144} height={168} alt={`${u.short}のドット絵`} />
        <p className="note">No.{u.id}{u.title && `　${u.title}`}</p>
        <h1>{u.short}</h1>
        <p className="tags"><Attrs list={u.attrs} /><Link className="chip" href={`/units?race=${encodeURIComponent(u.race)}`}>{u.race}</Link><span className="chip plain">ランク {u.rank}</span>{cannotJoin && <span className="chip plain">{cannotJoin}</span>}
          {u.magic.map((m) => <a key={m.attr} className={`chip magic-${ATTR_KEY[m.attr]}`} href="#magic">{m.attr}魔法 Lv{m.level}</a>)}
          {lair && <Link className="chip" href={`/maps/${lair.slug}`}>{lair.name}のダンジョンマップ</Link>}</p>
      </header>
      <Jump list={sections.map(([id, t]) => [id, t])} />
      {sections.map(([id, title, body, note]) => <Section key={id} id={id} title={title} note={note}>{body}</Section>)}
      <BookNotes list={u.notes.map((n) => <RichText key={n.on} inline html={`<b>${n.on}</b>：${n.text}`} />)} />
      <Pager prev={nb(units[at - 1])} next={nb(units[at + 1])} />
    </>
  )
}
