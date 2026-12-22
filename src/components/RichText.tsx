'use client'
import { useRouter } from 'next/navigation'
import type { MouseEvent } from 'react'

/** md から作った HTML を表示する。サイト内リンクは、ページを読み直さずに移動する */
export function RichText({ html, inline, className }: { html: string; inline?: boolean; className?: string }) {
  const router = useRouter()
  const onClick = (e: MouseEvent) => {
    const a = (e.target as HTMLElement).closest('a')
    const href = a?.getAttribute('href')
    if (!href?.startsWith('/') || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return
    e.preventDefault()
    router.push(href)
  }
  const Tag = inline ? 'span' : 'div'
  return <Tag className={className} onClick={onClick} dangerouslySetInnerHTML={{ __html: html }} />
}
