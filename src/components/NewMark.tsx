'use client'
import { useSyncExternalStore } from 'react'

const DAYS = 7
const never = () => () => {}
/** 更新から7日のあいだだけ NEW! を付ける。ページは先に作り置きするので、見ている時点の日付で決める */
export function NewMark({ date }: { date: string }) {
  const [y, m, d] = date.split('/').map(Number)
  const isNew = useSyncExternalStore(never, () => Date.now() < Date.UTC(y, m - 1, d + DAYS) - 9 * 3600_000, () => false)
  return isNew ? <em className="new">NEW!</em> : null
}
