'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { PixelIcon, type IconName } from './PixelIcon'

export const NAV: [string, string, IconName][] = [['/units', 'ユニット', 'unit'], ['/items', 'アイテム', 'item'], ['/skills', '技', 'skill'], ['/spells', '魔法', 'spell'], ['/maps', 'マップ', 'map'], ['/guide', '攻略・解説', 'guide']]

/** variant="side" は左のメニュー、"bar" はスマートフォンで上に出す横並びのメニュー */
export function Nav({ variant }: { variant: 'side' | 'bar' }) {
  const path = usePathname()
  return (
    <nav className={`nav nav-${variant}`} aria-label="メインメニュー">
      {variant === 'side' && <Link href="/" aria-current={path === '/' ? 'page' : undefined}><PixelIcon name="crown" />トップページ</Link>}
      {NAV.map(([href, label, icon]) => <Link key={href} href={href} aria-current={path.startsWith(href) ? 'page' : undefined}>{variant === 'side' && <PixelIcon name={icon} />}{label}</Link>)}
    </nav>
  )
}
export function GuideNav({ list }: { list: [string, string][] }) {
  const path = usePathname()
  return <ul className="side-list">{list.map(([href, label]) => <li key={href}><Link href={href} prefetch={false} aria-current={path === href ? 'page' : undefined}>{label}</Link></li>)}</ul>
}
