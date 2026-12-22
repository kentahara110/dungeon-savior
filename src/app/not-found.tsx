import Link from 'next/link'
export default function NotFound() {
  return <><h1>ページが見つかりません</h1><p>上の検索欄から探すか、<Link href="/">トップページ</Link>へ戻ってください。</p></>
}
