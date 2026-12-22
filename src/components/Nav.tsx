'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export const NAV: [string, string][] = [['/units', 'ユニット'], ['/items', 'アイテム'], ['/skills', '技'], ['/spells', '魔法'], ['/maps', 'マップ'], ['/guide', '攻略・解説']]

/** variant="side" は左のメニュー、"bar" はスマートフォンで上に出す横並びのメニュー */
export function Nav({ variant }: { variant: 'side' | 'bar' }) {
  const path = usePathname()
  return (
    <nav className={`nav nav-${variant}`} aria-label="メインメニュー">
      {variant === 'side' && <Link href="/" aria-current={path === '/' ? 'page' : undefined}>トップページ</Link>}
      {NAV.map(([href, label]) => <Link key={href} href={href} aria-current={path.startsWith(href) ? 'page' : undefined}>{label}</Link>)}
    </nav>
  )
}
export function GuideNav({ list }: { list: [string, string][] }) {
  const path = usePathname()
  return <ul className="side-list">{list.map(([href, label]) => <li key={href}><Link href={href} prefetch={false} aria-current={path === href ? 'page' : undefined}>{label}</Link></li>)}</ul>
}
