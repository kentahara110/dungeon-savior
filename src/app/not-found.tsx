import Link from 'next/link'
import { Cut } from '@/components/Dot'
export default function NotFound() {
  return <><h1>ページが見つかりません</h1><p>上の検索欄から探すか、<Link href="/">HOME</Link>へ戻ってください。</p><p><Cut no={198} x={3} /></p></>
}
