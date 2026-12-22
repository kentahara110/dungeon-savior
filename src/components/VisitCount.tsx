'use client'
import { useEffect, useState } from 'react'

/** この端末から何回目の訪問かを表示する。回数はブラウザーの中だけに保存し、どこにも送らない */
export function VisitCount() {
  const [n, setN] = useState<number | null>(null)
  useEffect(() => {
    try {
      let count = Number(localStorage.getItem('visits')) || 0
      if (!sessionStorage.getItem('visited')) { count += 1; localStorage.setItem('visits', String(count)); sessionStorage.setItem('visited', '1') }
      setN(Math.max(count, 1))
    } catch { /* 保存できない設定のブラウザーでは表示しない */ }
  }, [])
  if (n === null) return null
  return <p className="visits">あなたの訪問は<br /><span className="digits">{String(n).padStart(5, '0')}</span> 回目です</p>
}
