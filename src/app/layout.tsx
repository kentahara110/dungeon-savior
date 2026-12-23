import type { Metadata, Viewport } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { GuideNav, Nav } from '@/components/Nav'
import { Search } from '@/components/Search'
import { VisitCount } from '@/components/VisitCount'
import { articles, others } from '@/lib/data'
import { SITE_DESC, SITE_NAME, SITE_URL } from '@/lib/site'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: SITE_URL ? new URL(SITE_URL) : undefined,
  title: SITE_NAME,
  description: SITE_DESC,
  applicationName: SITE_NAME,
  // Google Search Console の「HTMLタグ」で所有権を確認するときに使う
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
  formatDetection: { telephone: false },
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, colorScheme: 'light', themeColor: '#1c2452' }

const links = (list: typeof articles) => list.map((g): [string, string] => [`/guide/${g.slug}`, g.title])

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja" data-scroll-behavior="smooth">
      <body id="top">
        <a className="skip" href="#main">本文へ移動</a>
        <div className="page">
          <header className="toolbar"><div className="toolbar-row"><Link className="home" href="/" aria-label={`${SITE_NAME} HOME`}><span className="wide">{SITE_NAME}</span><span className="narrow">HOME</span></Link><Search variant="header" /></div><Nav variant="bar" /></header>
          <div className="frame">
            <aside className="side">
              <p className="side-title">データベース</p>
              <Nav variant="side" />
              <p className="side-title"><Link href="/guide">解説・考察</Link></p>
              <GuideNav list={links(articles)} />
              <p className="side-title">その他</p>
              <GuideNav list={links(others)} />
              <VisitCount />
            </aside>
            <main id="main">{children}</main>
          </div>
          <footer className="site-footer">
            <VisitCount />
            <p><a href="#top">▲ページの先頭へ</a>　｜　<Link href="/">HOMEに戻る</Link></p>
            <p>「ダンジョンセイバー」の非公式ファンサイトです。</p>
            <p className="copyright">管理人：マリリスのおにいちゃん<br />© 2026 マリリスのおにいちゃん All rights reserved.</p>
          </footer>
        </div>
      </body>
    </html>
  )
}
