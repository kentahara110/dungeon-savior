'use client'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

let asked: Promise<number | null> | null = null
/** 同じ人がページを移動しても増えないように、ブラウザーを開いている間は最初の番号を使い続ける */
function visit() {
  return asked ??= (async () => {
    try {
      const saved = Number(sessionStorage.getItem('visitor'))
      if (saved) return saved
      const { n } = await (await fetch('/api/visits', { method: 'POST' })).json()
      if (n) sessionStorage.setItem('visitor', String(n))
      return n
    } catch { return null }
  })()
}

/** アクセスカウンター。HOMEでは本文に、ほかのページではメニューの下に出す。番号を取れないときは何も出さない */
export function VisitCount({ side }: { side?: boolean }) {
  const home = usePathname() === '/'
  const [n, setN] = useState<number | null>(null)
  useEffect(() => { let on = true; visit().then((v) => on && setN(v)); return () => { on = false } }, [])
  if (!n || (side && home)) return null
  return (
    <p className="visits"><span className="nb">あなたは</span>{' '}
      <span className="digits" role="img" aria-label={String(n)}>{[...String(n).padStart(6, '0')].map((d, i) => <span key={i}>{d}</span>)}</span>{' '}
      <span className="nb">人目の訪問者です</span></p>
  )
}
