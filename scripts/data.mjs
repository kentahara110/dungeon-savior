// 元の資料からデータを作り直す。資料がない環境では、data/generated にあるデータをそのまま使う。
import fs from 'node:fs'

const build = new URL('../local/build-data.mjs', import.meta.url)
if (fs.existsSync(build)) await import(build.href)
else console.log('[data] data/generated のデータを使います')
