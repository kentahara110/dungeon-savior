import { Cut } from '@/components/Dot'
import { Crumbs } from '@/components/ui'
import { pageMeta } from '@/lib/site'

export const metadata = { ...pageMeta('/links', 'リンク集', 'ダンジョンセイバー攻略データベースのリンク集です。'), robots: { index: false } }
export default function Page() {
  return (
    <><Crumbs path={[['リンク集']]} /><h1>リンク集</h1>
      <div className="under-construction"><p>工事中です。</p><div>{[131, 132, 134, 133, 163].map((no, i) => <Cut key={no} no={no} x={2} className={i % 2 ? 'hop' : 'hop late'} />)}</div></div></>
  )
}
