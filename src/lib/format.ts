export const ATTRS = ['火', '水', '森', '風', '光', '闇'] as const
export const ATTR_KEY: Record<string, string> = { 火: 'fire', 水: 'water', 森: 'forest', 風: 'wind', 光: 'light', 闇: 'dark' }
export const RANKS = ['E', 'D', 'C', 'B', 'A', 'S', 'S+']
export const GROWTH_RANGE: Record<string, string> = { E: '1〜3', D: '2〜4', C: '3〜5', B: '4〜6', A: '5〜7', S: '6〜8', 'S+': '7〜9' }

/** 1体を倒したときのドロップ率 */
export const rate = (n: number) => (n === 0 ? '落ちない' : `約${n < 0.1 ? n.toFixed(3) : n < 1 ? n.toFixed(2) : n.toFixed(1)}%`)

/** 一覧に出す効果の文。リンクだけを残して、太字は外す */
export const plainHtml = (html: string | null) => (html ?? '').replace(/<\/?strong>/g, '')

/** 検索用に表記をそろえる（全角半角、ひらがなとカタカナ、大文字小文字、記号の違いを無視する） */
export const norm = (s: string) =>
  s.normalize('NFKC').toLowerCase().replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60)).replace(/[\s・.,、。「」()（）\-'’]/g, '')
export const matches = (hay: string, query: string) => query.split(/[\s　]+/).map(norm).filter(Boolean).every((w) => hay.includes(w))
