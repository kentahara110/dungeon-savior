import type { Metadata, Viewport } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { Nav } from '@/components/Nav'
import { Search } from '@/components/Search'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'ダンジョンセイバー 攻略データベース', template: '%s | ダンジョンセイバー 攻略データベース' },
  description: 'ゲームボーイカラー「ダンジョンセイバー」の全ユニット・全アイテム・技・魔法・マップのデータベース。攻略本の記載と、ROM解析で分かった実際の仕様をまとめています。',
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, colorScheme: 'light dark' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja" data-scroll-behavior="smooth">
      <body>
        <a className="skip" href="#main">本文へ移動</a>
        <header className="site-header">
          <div className="bar">
            <Link className="logo" href="/">ダンジョンセイバー<small>攻略データベース</small></Link>
            <Search variant="header" />
          </div>
          <Nav />
        </header>
        <main id="main">{children}</main>
        <footer className="site-footer">
          <p>攻略本の記載と、ゲームのROMを調べて分かった実際の仕様をまとめた非公式のデータベースです。</p>
        </footer>
      </body>
    </html>
  )
}
