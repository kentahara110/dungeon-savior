'use client'
import { useCallback, useEffect, useState } from 'react'
import { cuts } from '@/lib/cuts'
import { Cut } from './Dot'

/** 絵が左を向いているユニット。歩く向きに合わせて左右を反転する */
const LEFT = new Set([2, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 31, 32, 33, 36, 40, 41, 42, 49, 50, 52, 53, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 68, 69, 74, 75, 76, 84, 85, 86, 87, 88, 90, 91, 92, 96, 97, 98, 100, 101, 113, 114, 115, 116, 117, 118, 119, 120, 124, 125, 126, 127, 128, 135, 136, 138, 142, 143, 144, 145, 146, 148, 149, 169, 170, 171, 172, 173, 174, 175, 176, 177, 178, 179, 180, 184, 185, 186, 190, 191, 198, 200, 203, 204, 205, 212, 223])

/** トップページを左から右へ歩くサージたち。後ろの4体は全ユニットから重複なしで選び、歩ききって左に戻るたびに入れ替える */
export function Walkers() {
  const [list, setList] = useState<number[]>([])
  const pick = useCallback(() => setList((last) => {
    const rest = cuts.map((_, i) => i + 1).filter((no) => !last.includes(no))
    return Array.from({ length: 4 }, () => rest.splice(Math.floor(Math.random() * rest.length), 1)[0])
  }), [])
  // サーバーの表示と食い違わないよう、最初の4体もページを開いたあとに選ぶ
  useEffect(pick, [pick])
  return (
    <div className="walk"><div className="walkers" onAnimationIteration={(e) => { if (e.target === e.currentTarget) pick() }}>
      {list.map((no, i) => <Cut key={no} no={no} x={cuts[no - 1][1] < 35 ? 2 : 1} className={`hop${i % 2 ? ' late' : ''}${LEFT.has(no) ? ' flip' : ''}`} />)}
      {([['maryllis', 'マリリス'], ['serge', 'サージ']] as const).map(([file, name]) => <img key={file} src={`/walk/${file}-right-x4.gif`} width={64} height={64} alt={`歩く${name}`} title={name} />)}
    </div></div>
  )
}
