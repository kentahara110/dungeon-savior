import type { CSSProperties, ReactNode } from 'react'

/** ユニットの顔（40×40）。public/dot/faces.webp に、No順で横に19体ずつ並んでいる */
export const Face = ({ no }: { no: number | string }) => <span className="face" aria-hidden="true" style={{ '--x': (Number(no) - 1) % 19, '--y': Math.floor((Number(no) - 1) / 19) } as CSSProperties} />
/** ページの見出し。右端に face のユニットの顔が付く */
export const Title = ({ face, children }: { face: number | string; children: ReactNode }) => <h1>{children}<Face no={face} /></h1>

/** 背景が透明の全身の絵。public/dot/cut-番号.png と、その大きさ */
const CUT: Record<number, [number, number]> = { 11: [48, 56], 12: [48, 56], 50: [47, 39], 131: [22, 19], 132: [22, 19], 133: [22, 19], 134: [48, 34], 151: [43, 56], 154: [24, 24], 155: [24, 24], 157: [29, 41], 160: [48, 32], 163: [24, 32], 166: [48, 34], 169: [46, 56], 172: [47, 52], 175: [47, 52], 178: [34, 56], 181: [47, 54], 184: [46, 55], 191: [48, 32], 194: [42, 32], 198: [48, 41] }
export function Cut({ no, x = 1, className }: { no: number; x?: number; className?: string }) {
  const [w, h] = CUT[no]
  return <img className={`dot ${className ?? ''}`} src={`/dot/cut-${no}.png`} width={w * x} height={h * x} alt="" />
}
/** ページの一番下で並んでいるユニットたち */
export const Parade = () => <div className="parade" aria-hidden="true">{[154, 131, 163, 132, 50, 157, 133, 134, 160, 155, 194, 191, 198].map((no, i) => <Cut key={no} no={no} className={i % 3 === 1 ? 'hop' : undefined} />)}</div>
