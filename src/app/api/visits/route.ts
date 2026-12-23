/**
 * アクセスカウンター。来た人の数を1つ増やして返す。
 * 数は Vercel につないだ Redis（Upstash）に1つの数字としてだけ保存し、訪問者の情報は送らない。
 * 接続先の環境変数は、Vercel の Storage で Redis をつなぐと自動で入る。
 */
const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
const reply = (n: number | null, status = 200) => Response.json({ n }, { status, headers: { 'Cache-Control': 'no-store' } })

export async function POST(req: Request) {
  if (!url || !token) return reply(null)
  // ほかのサイトからの呼び出しと検索ロボットは数えない
  if (req.headers.get('sec-fetch-site') !== 'same-origin' || /bot|crawl|spider|headless/i.test(req.headers.get('user-agent') ?? '')) return reply(null)
  try {
    const res = await fetch(`${url}/incr/visits`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, cache: 'no-store', signal: AbortSignal.timeout(4000) })
    const { result } = await res.json()
    return reply(res.ok && Number.isInteger(result) ? result : null)
  } catch { return reply(null) }
}
