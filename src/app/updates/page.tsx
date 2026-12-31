import { Crumbs } from '@/components/ui'
import { Updates } from '@/components/Updates'
import { pageMeta } from '@/lib/site'
import { updates } from '@/lib/updates'

export const metadata = pageMeta('/updates', '更新履歴', 'ダンジョンセイバー攻略データベースの更新履歴。追加したページと、直した内容の一覧です。')
export default function Page() {
  return <><Crumbs path={[['更新履歴']]} /><h1>更新履歴</h1><Updates list={updates} /></>
}
