import Link from 'next/link'
import type { ReactNode } from 'react'
import { ATTR_KEY } from '@/lib/format'
import type { Item, Mention, Unit } from '@/lib/types'
import { RichText } from './RichText'

export const Attr = ({ a }: { a: string }) => <span className={`attr attr-${ATTR_KEY[a] ?? 'none'}`}>{a}</span>
export const Attrs = ({ list }: { list: string[] }) => (list.length ? <span className="attrs">{list.map((a) => <Attr key={a} a={a} />)}</span> : <>—</>)
export const Rank = ({ r }: { r: string }) => <span className={`rank rank-${r.replace('+', 'p').replace('-', 'none')}`}>{r}</span>

export const UnitLink = ({ u }: { u: Pick<Unit, 'id' | 'short'> }) => <Link className="chip" href={`/units/${u.id}`}>{u.short}</Link>
export const ItemLink = ({ i }: { i: Pick<Item, 'id' | 'name'> }) => <Link className="chip" href={`/items/${i.id}`}>{i.name}</Link>

export function Crumbs({ path }: { path: [string, string?][] }) {
  return (
    <nav className="crumbs" aria-label="現在地">
      <Link href="/">トップ</Link>
      {path.map(([label, href]) => <span key={label}> › {href ? <Link href={href}>{label}</Link> : label}</span>)}
    </nav>
  )
}
export function Section({ id, title, note, children }: { id: string; title: string; note?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="section">
      <h2>{title}</h2>
      {note && <p className="note">{note}</p>}
      {children}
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
      {prev ? <Link href={prev.href}>← {prev.label}</Link> : <span />}
      {next ? <Link href={next.href}>{next.label} →</Link> : <span />}
    </nav>
  )
}
export const MarkLegend = () => <>◎＝動かして確認、○＝プログラムを読んで確認、△＝大筋だけ確認または未調査。 </>

/** 表の行の見出しに使う列。ユニット名の列があれば必ず含める */
const summaryCells = (cells: [string, string][]) => {
  const u = cells.find(([k]) => k === 'ユニット')
  return u && u !== cells[0] ? [cells[0], u] : cells.slice(0, 2)
}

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
              <details key={i}><summary><b>{m.rank}位</b></summary><Facts rows={m.cells!} /></details>
            ) : (
              <details key={i}><summary><RichText inline html={summaryCells(m.cells!).map(([k, v]) => `${k}：${v}`).join('　')} /></summary>
                <Facts rows={m.cells!.map(([k, v]) => [k, <RichText key={k} inline html={v} />])} />
              </details>
            ),
          )}
        </article>
      ))}
    </div>
  )
}
