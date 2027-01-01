import Link from 'next/link'
import { Fragment, type ReactNode } from 'react'
import { ATTR_KEY } from '@/lib/format'
import type { Item, Mention, Unit } from '@/lib/types'
import { abs, jsonLd } from '@/lib/site'
import { RichText } from './RichText'

export const Attr = ({ a }: { a: string }) => <span className={`attr attr-${ATTR_KEY[a] ?? 'none'}`}>{a}</span>
export const Attrs = ({ list }: { list: string[] }) => (list.length ? <span className="attrs">{list.map((a) => <Attr key={a} a={a} />)}</span> : <>—</>)
export const Rank = ({ r }: { r: string }) => <span className={`rank rank-${r.replace('+', 'p').replace('-', 'none')}`}>{r}</span>

export const UnitLink = ({ u }: { u: Pick<Unit, 'id' | 'short'> }) => <Link className="chip" href={`/units/${u.id}`}>{u.short}</Link>
export const ItemLink = ({ i }: { i: Pick<Item, 'id' | 'name'> }) => <Link className="chip" href={`/items/${i.id}`}>{i.name}</Link>

export function Crumbs({ path }: { path: [string, string?][] }) {
  const list: [string, string?][] = [['HOME', '/'], ...path]
  return (
    <nav className="crumbs" aria-label="現在地">
      {abs('/') && <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ '@type': 'BreadcrumbList', itemListElement: list.map(([name, href], i) => ({ '@type': 'ListItem', position: i + 1, name, item: href && abs(href) })) })} />}
      <Link href="/">HOME</Link>
      {path.map(([label, href]) => <span key={label}> &gt; {href ? <Link href={href}>{label}</Link> : label}</span>)}
    </nav>
  )
}
export function Section({ id, title, note, children }: { id: string; title: string; note?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="section">
      <h2>{title}</h2>
      {note && <p className="note">{note}</p>}
      {children}
      <p className="to-top"><a href="#top">▲ページの先頭へ</a></p>
    </section>
  )
}
export const Jump = ({ list }: { list: [string, string][] }) => (
  <nav className="jump" aria-label="ページ内の移動">{list.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}</nav>
)
export function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return <dl className="facts">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v ?? '—'}</dd></div>)}</dl>
}
export function Pager({ prev, next }: { prev?: { href: string; label: string }; next?: { href: string; label: string } }) {
  return (
    <nav className="pager" aria-label="前後のページ">
      {prev ? <Link href={prev.href}>&lt;&lt; {prev.label}</Link> : <span />}
      {next ? <Link href={next.href}>{next.label} &gt;&gt;</Link> : <span />}
    </nav>
  )
}
/** 種族の名前。その種族で絞り込んだユニット一覧に移る */
export const RaceLink = ({ r }: { r: string }) => <Link href={`/units?race=${encodeURIComponent(r)}`}>{r}</Link>
/** 「、」で区切って並べる */
export const Listed = ({ list }: { list: ReactNode[] }) => <>{list.length ? list.map((x, i) => <Fragment key={i}>{i > 0 && '、'}{x}</Fragment>) : '—'}</>

/** 攻略本と違うところ。目立たないように、ページの最後に畳んで置く */
export function BookNotes({ list }: { list: ReactNode[] }) {
  if (!list.length) return null
  return <details className="book-notes"><summary>補足：攻略本と違うところ（{list.length}件）</summary><ul>{list.map((n, i) => <li key={i}>{n}</li>)}</ul></details>
}

/** 表の行の見出しに使う列。ユニット名の列があれば必ず含める */
const summaryCells = (cells: [string, string][]) => {
  const u = cells.find(([k]) => k === 'ユニット')
  const skill = cells.find(([k]) => k === '技')
  if (skill) return [skill]
  return u && u !== cells[0] ? [cells[0], u] : cells.slice(0, 2)
}

const CellFacts = ({ cells }: { cells: [string, string][] }) => <Facts rows={cells.map(([k, v]) => [k, v && <RichText key={k} inline html={v} />])} />

/** 解説ページのうち、このユニット・アイテムに触れている箇所 */
export function Mentions({ list }: { list: Mention[] }) {
  const groups = new Map<string, Mention[]>()
  for (const m of list) groups.set(m.url, [...(groups.get(m.url) ?? []), m])
  return (
    <div className="mentions">
      {[...groups].map(([url, ms]) => (
        <article key={url}>
          <h3><Link href={url}>{ms[0].guide}{ms[0].head !== ms[0].guide && ` › ${ms[0].head}`}</Link></h3>
          {ms.map((m, i) =>
            m.kind === 'text' ? <RichText key={i} html={m.html!} />
            : m.kind === 'rank' ? (
              <details key={i}><summary><b>{m.rank}位</b>{m.cells!.filter(([k]) => k === '技').map(([k, v]) => <RichText key={k} inline html={`　${v}`} />)}</summary><CellFacts cells={m.cells!} /></details>
            ) : (
              <details key={i}><summary><RichText inline html={summaryCells(m.cells!).map(([k, v]) => `${k}：${v}`).join('　')} /></summary>
                <CellFacts cells={m.cells!} />
              </details>
            ),
          )}
        </article>
      ))}
    </div>
  )
}
