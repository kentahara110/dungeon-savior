'use client'
import { useEffect, useState } from 'react'

const KEY = 'visitor'
/** 日本時間の今日の日付 */
const today = () => new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10)

/** 今日の番号を返す。今日まだ数えていなければ1つ増やし、番号を日付といっしょにブラウザーに残す */
async function count(): Promise<number | null> {
  const [day, saved] = (localStorage.getItem(KEY) ?? '').split(' ')
  if (day === today() && Number(saved)) return Number(saved)
  const { n } = await (await fetch('/api/visits', { method: 'POST' })).json()
  if (n) localStorage.setItem(KEY, `${today()} ${n}`)
  return n
}

let asked: Promise<number | null> | null = null
/** 同じ人（同じブラウザー）は1日に1回だけ数える。いくつかのタブを同時に開いても増えないように、順番に確かめる */
const visit = () => asked ??= (async () => {
  try { return await (navigator.locks ? navigator.locks.request(KEY, count) : count()) } catch { return null }
})()

/** アクセスカウンター。全ページのメニューの下とフッターに出す（数えるのは1回だけ）。番号を取れないときは何も出さない */
export function VisitCount() {
  const [n, setN] = useState<number | null>(null)
  useEffect(() => { let on = true; visit().then((v) => on && setN(v)); return () => { on = false } }, [])
  if (!n) return null
  return (
    <p className="visits"><span className="nb">あなたは</span>{' '}
      <span className="digits" role="img" aria-label={String(n)}>{[...String(n).padStart(6, '0')].map((d, i) => <span key={i}>{d}</span>)}</span>{' '}
      <span className="nb">人目の訪問者です</span></p>
  )
}
