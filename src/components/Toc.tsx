'use client'
import { useEffect, useRef } from 'react'
import type { Guide } from '@/lib/types'

/** 目次。狭い画面では本文が遠くならないように閉じておき、広い画面でだけ開く */
export function Toc({ list }: { list: Guide['toc'] }) {
  const ref = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    if (ref.current && matchMedia('(min-width: 1081px)').matches) ref.current.open = true
  }, [])
  return <details ref={ref} className="toc"><summary>目次</summary><ul>{list.map((h) => <li key={h.id} className={`d${h.depth}`}><a href={`#${encodeURIComponent(h.id)}`}>{h.text}</a></li>)}</ul></details>
}
