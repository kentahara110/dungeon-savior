import type { Metadata } from 'next'

/**
 * サイトの名前とURLは、このファイルだけで決める。
 * 公開URLは次の順に決まる。どれもなければ、canonical・sitemap の行を出さない（間違ったURLを検索サイトに伝えないため）。
 *   1. 環境変数 NEXT_PUBLIC_SITE_URL（独自ドメインを使うときに設定する。例 https://example.com）
 *   2. Vercel が自動で入れる本番ドメイン
 */
const raw = process.env.NEXT_PUBLIC_SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL
export const SITE_URL = raw ? new URL(/^https?:\/\//.test(raw) ? raw : `https://${raw}`).origin : null

export const GAME = 'ダンジョンセイバー'
export const SITE_NAME = 'ダンジョンセイバー攻略データベース'
/** トップページのタイトル。機種名でも探せるようにする */
export const HOME_TITLE = `${SITE_NAME}｜ゲームボーイカラー`
export const SITE_DESC = 'ゲームボーイカラー「ダンジョンセイバー」（DUNGEON SAVIOR）の攻略サイト。全ユニットと全アイテムのデータ、敵が落とすアイテムと確率、技・魔法の効果、クラスチェンジの条件、相性表、全ダンジョンマップ、裏技・バグ技を掲載しています。'
export const abs = (path: string) => (SITE_URL ? `${SITE_URL}${path === '/' ? '' : path}` : undefined)

/** 各ページのタイトル・説明・正規URL・SNS用の情報をまとめて作る */
export function pageMeta(path: string, title: string, description: string): Metadata {
  const url = abs(path)
  const full = path === '/' ? title : `${title}｜${GAME}攻略`
  return {
    title: { absolute: full },
    description,
    alternates: url ? { canonical: url } : undefined,
    openGraph: { type: path === '/' ? 'website' : 'article', siteName: SITE_NAME, locale: 'ja_JP', title: full, description, url, images: SITE_URL ? [{ url: `${SITE_URL}/og.png?v=2`, width: 1200, height: 630, alt: SITE_NAME }] : undefined },
    twitter: { card: 'summary_large_image', title: full, description, images: SITE_URL ? [`${SITE_URL}/og.png?v=2`] : undefined },
  }
}

/** 検索サイト向けの構造化データ */
export const jsonLd = (data: object) => ({ __html: JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c') })
