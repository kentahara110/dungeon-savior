'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { matches, norm } from '@/lib/format'
import type { SearchEntry } from '@/lib/types'

type Entry = SearchEntry & { nn: string; hay: string }
let cache: Promise<Entry[]> | null = null
const load = () =>
  (cache ??= fetch('/search-index.json')
    .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<SearchEntry[]> })
    .then((l) => l.map((e) => ({ ...e, nn: norm(e.n), hay: norm(`${e.n} ${e.k ?? ''} ${e.s}`) })))
    .catch((e) => { cache = null; throw e }))

const TYPES = ['ユニット', 'アイテム', '技', '魔法', 'マップ', '解説']

/** サイト全体の検索。variant="header" は開閉式、"hero" はトップページの大きな検索欄 */
export function Search({ variant }: { variant: 'header' | 'hero' }) {
  const router = useRouter()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState<Entry[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [sel, setSel] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)

  const prepare = () => { setOpen(true); setFailed(false); load().then(setIndex, () => setFailed(true)) }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName)
      if (variant === 'header' && ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing))) { e.preventDefault(); input.current?.focus() }
    }
    const onDown = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('keydown', onKey); document.addEventListener('pointerdown', onDown)
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onDown) }
  }, [variant])

  const hits = useMemo(() => {
    const n = norm(q)
    if (!index || !n) return []
    const score = (e: Entry) => (e.nn === n ? 0 : e.nn.startsWith(n) ? 1 : e.nn.includes(n) ? 2 : 3)
    const found = index.filter((e) => matches(e.hay, q)).map((e) => ({ e, s: score(e) }))
    found.sort((a, b) => a.s - b.s || TYPES.indexOf(a.e.t) - TYPES.indexOf(b.e.t))
    return found.slice(0, 30).map((x) => x.e)
  }, [q, index])

  const go = (e: Entry) => { setOpen(false); setQ(''); input.current?.blur(); router.push(e.u) }
  const listId = `search-${variant}`
  return (
    <div className={`search search-${variant}`} ref={box}>
      <input
        ref={input} type="search" value={q} placeholder="ユニット・アイテム・技を検索" aria-label="サイト内検索" role="combobox" autoComplete="off"
        aria-expanded={open && !!q} aria-controls={listId} aria-activedescendant={hits[sel] ? `${listId}-${sel}` : undefined}
        onFocus={prepare} onChange={(e) => { setQ(e.target.value); setSel(0); setOpen(true) }}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return
          if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, hits.length - 1)) }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)) }
          else if (e.key === 'Enter' && hits[sel]) go(hits[sel])
          else if (e.key === 'Escape') { setOpen(false); input.current?.blur() }
        }}
      />
      {open && norm(q) && (
        <ul className="results" id={listId} role="listbox">
          {failed ? <li className="empty">検索データを読み込めませんでした。もう一度お試しください。</li>
            : !index ? <li className="empty">読み込み中…</li>
            : hits.length === 0 ? <li className="empty">「{q}」は見つかりませんでした</li>
            : hits.map((e, i) => (
              <li key={`${e.t}${e.u}${e.n}`} id={`${listId}-${i}`} role="option" aria-selected={i === sel}
                ref={(el) => { if (el && i === sel) el.scrollIntoView({ block: 'nearest' }) }}>
                <a href={e.u} tabIndex={-1} onClick={(ev) => { if (ev.metaKey || ev.ctrlKey) return; ev.preventDefault(); go(e) }}>
                  <span className="type">{e.t}</span><span><b>{e.n}</b><small>{e.s}</small></span>
                </a>
              </li>
            ))}
        </ul>
      )}
    </div>
  )
}
