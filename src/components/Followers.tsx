'use client'
import { useEffect, useState } from 'react'
import { Cut } from './Dot'

/** サージとアマリリスが召喚できるユニットの番号と、表示倍率、右向きにするための左右反転 */
const UNITS: [no: number, x: number, flip?: boolean][] = [[151, 1], [154, 2], [157, 1], [160, 2], [163, 2], [166, 2], [169, 1, true], [172, 1, true], [175, 1, true], [178, 1, true], [181, 1], [184, 1, true]]

/** ページを開くたびに、重複なしで4体を選ぶ。サーバーの表示と食い違わないよう、開いたあとに選ぶ */
export function Followers() {
  const [list, setList] = useState<typeof UNITS>([])
  useEffect(() => {
    const rest = [...UNITS]
    setList(Array.from({ length: 4 }, () => rest.splice(Math.floor(Math.random() * rest.length), 1)[0]))
  }, [])
  return list.map(([no, x, flip], i) => <Cut key={no} no={no} x={x} className={`hop${i % 2 ? ' late' : ''}${flip ? ' flip' : ''}`} />)
}
