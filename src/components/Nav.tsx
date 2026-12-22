'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV = [['/units', 'ユニット'], ['/items', 'アイテム'], ['/skills', '技'], ['/spells', '魔法'], ['/maps', 'マップ'], ['/guide', '攻略・解説']]
export function Nav() {
  const path = usePathname()
  return (
    <nav className="nav" aria-label="メインメニュー">
      {NAV.map(([href, label]) => <Link key={href} href={href} aria-current={path.startsWith(href) ? 'page' : undefined}>{label}</Link>)}
    </nav>
  )
}
