'use client'
import { useSearchParams } from 'next/navigation'
import { Suspense, useCallback, useEffect, useState } from 'react'

type Filters = Record<string, string>

function Sync({ onUrl }: { onUrl: () => void }) {
  const params = useSearchParams()
  useEffect(onUrl, [params, onUrl])
  return null
}

/** 絞り込みの状態を URL に残す。詳細ページから戻っても条件が消えず、URL の共有もできる */
export function useFilters<T extends Filters>(defaults: T) {
  const [f, setF] = useState<T>(defaults)
  const [init] = useState(defaults)
  const fromUrl = useCallback(() => {
    const p = new URLSearchParams(window.location.search)
    const next = Object.fromEntries(Object.keys(init).map((k) => [k, p.get(k) ?? init[k]])) as T
    setF((cur) => (Object.keys(init).every((k) => cur[k] === next[k]) ? cur : next))
  }, [init])
  const set = (patch: Partial<T>) => {
    const next = { ...f, ...patch }
    setF(next)
    const p = new URLSearchParams()
    for (const k of Object.keys(init)) if (next[k] !== init[k]) p.set(k, next[k])
    window.history.replaceState(null, '', p.size ? `?${p}` : window.location.pathname)
  }
  const dirty = Object.keys(init).some((k) => f[k] !== init[k])
  const sync = <Suspense><Sync onUrl={fromUrl} /></Suspense>
  return { f, set, reset: () => set(init), dirty, sync }
}
