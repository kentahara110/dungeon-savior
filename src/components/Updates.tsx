import Link from 'next/link'
import type { updates } from '@/lib/updates'
import { NewMark } from './NewMark'

export const Updates = ({ list }: { list: typeof updates }) => (
  <dl className="updates">{list.map((x) => <div key={x.text}><dt>{x.date}<NewMark date={x.date} /></dt><dd>{x.href ? <Link href={x.href}>{x.text}</Link> : x.text}</dd></div>)}</dl>
)
