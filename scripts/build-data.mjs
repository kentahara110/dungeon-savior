// Obsidian の md から、サイトが使うデータ（data/generated/*.json）を作る。
// md が見つからない環境（デプロイ先など）では、前回作ったデータをそのまま使う。
//   md の場所を変えるとき： CONTENT_DIR=/path/to/md npm run data
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Marked } from 'marked'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SRC = process.env.CONTENT_DIR ? path.resolve(process.env.CONTENT_DIR) : path.resolve(ROOT, '..')
const OUT = path.join(ROOT, 'data/generated')

const FILES = {
  units: 'ユニット一覧.md',
  items: 'アイテム一覧.md',
  skills: '技・魔法一覧.md',
  spells: '魔法一覧.md',
  maps: 'ダンジョンマップ.md',
  compat: '属性・種族相性.md',
  tavern: '酒場ユニットの出現条件.md',
}

// サイトに載せる解説ページ。ここに無い md（ダンジョンセイバー改良案.md など）は載らない。
const TABLE_SECTION = /（No\.\d+[～〜]\d+）$|^魔法一覧（|^技一覧（|^[火水風森光闇]の魔法$/
const GUIDES = [
  { slug: 'compatibility', file: FILES.compat, title: '属性・種族相性', cat: '基本', desc: '属性と種族の補正倍率、相性表、相性だけで見たランキング。' },
  { slug: 'status-effects', file: '状態異常.md', title: '状態異常', cat: '基本', desc: '状態異常の効果と、治す魔法・アイテム。' },
  { slug: 'terrain', file: '特殊地形.md', title: '特殊地形', cat: '基本', desc: '泉、酒場、宝箱など、ダンジョンに現れる特殊地形。' },
  { slug: 'tavern', file: FILES.tavern, title: '酒場ユニットの出現条件', cat: '攻略', desc: '酒場に現れる41人の出現マップと特殊条件。' },
  { slug: 'ranking', file: '最強ユニット考察.md', title: '最強ユニット考察', cat: '考察', desc: '強化アイテムを使う前提での、総合・打たれ強さランキング。' },
  { slug: 'ranking-no-doping', file: '最強ユニット考察（ドーピングなし）.md', title: '最強ユニット考察（ドーピングなし）', cat: '考察', desc: 'レベルアップと装備だけで戦う場合のランキング。' },
  { slug: 'tips', file: '小技・バグ技.md', title: '小技・バグ技', cat: '攻略', desc: 'アイテム増殖などの小技。' },
  { slug: 'cheats', file: 'チートコード.md', title: 'チートコード', cat: '攻略', desc: 'ドロップ、妖精の泉、酒場、経験値などのコードと解析結果。' },
  { slug: 'unit-guide', file: FILES.units, title: 'ユニットデータの見方と解析結果', cat: 'データの見方', desc: '能力値の読み方、隠し能力、リーダー特性、指揮官効果。', strip: TABLE_SECTION, dataLink: '/units' },
  { slug: 'item-guide', file: FILES.items, title: 'アイテムの仕様と入手方法', cat: 'データの見方', desc: '装備の計算、無効化の注意点、宝箱・妖精の湖などの入手方法。', strip: TABLE_SECTION, dataLink: '/items' },
  { slug: 'skill-guide', file: FILES.skills, title: '技・魔法の計算式', cat: 'データの見方', desc: '命中・ダメージの計算、本と違う技と魔法。', strip: TABLE_SECTION, dataLink: '/skills' },
  { slug: 'spell-guide', file: FILES.spells, title: '魔法データの見方', cat: 'データの見方', desc: '攻略本の魔法データの読み方と、表記の注意点。', strip: TABLE_SECTION, dataLink: '/spells' },
]
const DOC_LINK = {
  ユニット一覧: '/units', アイテム一覧: '/items', '技・魔法一覧': '/skills', 魔法一覧: '/spells', ダンジョンマップ: '/maps',
  ...Object.fromEntries(GUIDES.filter((g) => !g.strip).map((g) => [g.file.replace(/\.md$/, ''), `/guide/${g.slug}`])),
}
// 本の表記ゆれ → アイテム一覧の名称
const ITEM_ALIAS = {
  バルシーキュア: 'バルシーキュアー', ストーンキュア: 'ストーンキュアー', 'ロング・ボウ': 'ロングボウ', ツヴァイハンダー: 'トヴァイハンダー',
  クリスナーガ: 'クリス・ナーガ', スカルアーマ: 'スカルアーマー', アルテミスのゆみ: 'ボウ・アルテミス', バルチザン: 'パルチザン',
  まほうのしゃぼん: 'まほうのシャボン', まほうシャボン: 'まほうのシャボン', アースシールド: 'グリーンシールド',
  Mポーション1: 'M・ポーション1', Mポーション2: 'M・ポーション2', Mポーション3: 'M・ポーション3',
}

const missing = [...new Set([...Object.values(FILES), ...GUIDES.map((g) => g.file)])].filter((f) => !fs.existsSync(path.join(SRC, f)))
if (missing.length) {
  if (fs.existsSync(path.join(OUT, 'units.json')) && fs.existsSync(path.join(ROOT, 'public/search-index.json'))) {
    console.log(`[data] md が見つからないため、前回のデータを使います（${SRC}）: ${missing.join('、')}`)
    process.exit(0)
  }
  console.error(`[data] md が見つかりません（${SRC}）: ${missing.join('、')}`)
  process.exit(1)
}

const warnings = []
const check = (ok, msg) => { if (!ok) warnings.push(msg) }
const read = (f) => fs.readFileSync(path.join(SRC, f), 'utf8').replace(/\r\n/g, '\n')
const cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())
const dash = (s) => (s === undefined || s === '—' || s === '-' || s === '' ? null : s)
const pad = (n) => String(n).padStart(3, '0')

/** md を見出しつきの表の一覧に分ける */
function tables(text) {
  const lines = text.split('\n'), out = [], h = []
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^(#+) (.*)/)
    if (m) { h.length = m[1].length - 1; h.push(m[2]) }
    if (lines[i].startsWith('|') && /^\|[\s:|-]+\|$/.test(lines[i + 1] ?? '')) {
      const head = cells(lines[i]), rows = []
      for (i += 2; lines[i]?.startsWith('|'); i++) {
        const c = cells(lines[i])
        check(c.length === head.length, `表の列数が合いません: ${lines[i].slice(0, 60)}`)
        rows.push(Object.fromEntries(head.map((k, j) => [k, c[j]])))
      }
      i--
      out.push({ h: h.filter(Boolean), head, rows })
    }
  }
  return out
}
const src = Object.fromEntries(Object.entries(FILES).map(([k, f]) => [k, read(f)]))
const T = Object.fromEntries(Object.entries(src).map(([k, t]) => [k, tables(t)]))

// ───────── アイテム ─────────
const triple = (s) => (s ?? '-/-/-').split('/').map((v) => (dash(v) ? Number(v) : null))
const items = []
for (const t of T.items) {
  if (!t.head.includes('名称')) continue
  const sec = t.h.at(-1).replace(/（No.*$/, '')
  for (const r of t.rows) {
    const no = r.No ? Number(r.No) : 237
    const actual = dash(r['実際の仕様'])
    const romRarity = actual?.match(/ROMでは([A-ES]\+?)/)?.[1] ?? null
    items.push({
      no, id: pad(no), inBook: !!r.No, name: r.名称, category: no === 237 ? '道具' : sec.split('：')[0], sub: no === 237 ? 'フィールドアイテム' : sec.split('：')[1] ?? null,
      type: r.分類, rarity: r.レア, romRarity,
      stats: r['ST(物/魔/特)'] ? { hp: dash(r.HP) && Number(r.HP), mp: dash(r.MP) && Number(r.MP), st: triple(r['ST(物/魔/特)']), df: triple(r['DF(物/魔/特)']), ag: dash(r.AG) && Number(r.AG) } : null,
      attr: dash(r.属性), species: dash(r.装備できる種族)?.split('/') ?? [], guardians: dash(r.装備できるガーディアン)?.split('/') ?? [],
      book: dash(r.備考 ?? (no === 237 ? null : r.効果)), actual: no === 237 ? r.効果 : actual,
      drops: [], trades: [], chest: null, lake: false, equipUnits: [],
    })
  }
}
items.sort((a, b) => a.no - b.no)
const itemByName = new Map(items.map((i) => [i.name, i]))
const itemByNo = new Map(items.map((i) => [i.no, i]))
const findItem = (n) => itemByName.get(n) ?? itemByName.get(ITEM_ALIAS[n])

// ───────── ユニット ─────────
const clean = (s) => s?.replace(/※$/, '')
const units = []
const unitById = new Map()
const flag = (s) => clean(s) === '○'
for (const t of T.units.filter((t) => t.head.includes('種族') && t.head.includes('リーダー'))) {
  for (const r of t.rows) {
    const sp = r.名前.split(' ')
    const magic = [...(dash(clean(r.魔法)) ?? '').matchAll(/([火水風森光闇]+)(\d+)/g)].flatMap((m) => [...m[1]].map((a) => ({ attr: a, level: Number(m[2]) })))
    const u = {
      id: r.No, no: Number(r.No), name: r.名前, short: sp.length > 1 ? sp.at(-1) : r.名前, title: sp.length > 1 ? sp.slice(0, -1).join(' ') : null,
      group: t.h[1].replace(/（No.*$/, '').replace(/系?ユニット$/, '').replace('その他の', 'その他'), race: r.種族, rank: r.ランク,
      growth: { hp: r.HP, mp: r.MP, st: r['ST(物/魔/特)'].split('/').map(clean), df: r['DF(物/魔/特)'].split('/').map(clean), ag: r.AG },
      leader: r.リーダー === '—' ? true : flag(r.リーダー),
      physNull: dash(clean(r.物無)), magicNull: dash(clean(r.魔無)), magicReflect: clean(r.魔反) === '×' ? null : dash(clean(r.魔反)),
      attrNull: [...(dash(clean(r.無属)) ?? '')], statusImmune: flag(r.異常), flying: flag(r.飛行), aquatic: flag(r.水中),
      hpRegen: dash(clean(r.H回)), mpRegen: dash(clean(r.M回)), revive: flag(r.復活), magic, attrs: [...clean(r.属性)],
      corrections: [], hidden: null, leaderTrait: null, commands: null, commandedBy: [], skills: [], drops: [], trades: [], equip: [], tavern: null, compat: null,
    }
    units.push(u); unitById.set(u.id, u)
  }
}
const unitByName = new Map(units.flatMap((u) => [[u.name, u], [u.short, u]]))
unitByName.set('魔王ダンテ', unitById.get('228'))
const findUnit = (n) => unitByName.get(n.replace(/Ｐ/g, 'P'))

for (const t of T.units) {
  const sec = t.h.at(-1)
  if (sec === '本と違っていた6体') for (const r of t.rows) unitById.get(r.No).corrections.push({ field: r.項目, book: r.本の値, actual: r.実際の値 })
  if (sec === '隠し能力とリーダー特性') for (const r of t.rows) {
    const u = unitById.get(r.No)
    const hidden = { phys: dash(r.物理), magic: dash(r.魔法), hit: dash(r.命中), evade: dash(r.回避), air: dash(r.対空), ground: dash(r.対地) }
    if (Object.values(hidden).some(Boolean)) u.hidden = hidden
    u.leaderTrait = dash(r.リーダー特性)
  }
  if (sec === '指揮官効果') for (const r of t.rows) {
    const targets = r.対象.replace(/^.*?：/, '').split('、').map((n) => { const u = findUnit(n); check(u, `指揮官効果の対象が不明: ${n}`); return u }).filter(Boolean)
    check(targets.length === Number(r.対象の数), `指揮官効果の対象数が合いません: ${r.リーダー}`)
    for (const m of r.リーダー.matchAll(/([^、（]+)（(\d+)回分）/g)) {
      const l = findUnit(m[1]); check(l, `指揮官が不明: ${m[1]}`)
      l.commands = { times: Number(m[2]), units: targets.map((u) => u.id) }
      for (const u of targets) if (u !== l) u.commandedBy.push({ id: l.id, times: Number(m[2]) })
    }
    const nLeader = [...r.リーダー.matchAll(/回分）/g)].length
    check(nLeader > 0 || findUnit(r.リーダー), `指揮官の表記が不明: ${r.リーダー}`)
  }
}

// 技（攻略本の表と ROM の表を、ユニットごとの並び順で突き合わせる）
const romSkills = T.skills.filter((t) => t.head.includes('技')).flatMap((t) => t.rows)
const bookSkills = T.units.filter((t) => t.head.includes('技名')).flatMap((t) => t.rows)
check(romSkills.length === bookSkills.length, '技の件数が本とROMで違います')
romSkills.forEach((r, i) => {
  const b = bookSkills[i]
  check(b && b.No === r.No && b.技名 === r.技, `技が対応していません: ${r.No} ${r.技} / ${b?.技名}`)
  unitById.get(r.No).skills.push({
    name: r.技, mp: r.MP, pos: r.位置, target: dash(r.対象), attr: dash(r.属性), judge: dash(r.判定), hit: dash(r.命中), calc: dash(r.計算), power: dash(r.倍率),
    effect: r.実際の効果, diff: dash(r.本との違い), mark: r.確認,
    book: b && { mp: b.MP, range: dash(b.範囲), attr: dash(b.属性), hit: dash(b.命中), effect: b.効果 },
  })
})

// ドロップ・交換品。確率は ROM のドロップ表（data/rom-drops.json: [アイテムNo, 下限, 上限)）から計算する
const romDrops = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/rom-drops.json'), 'utf8'))
const realRate = (lo, hi) => (10 / 128) * (Math.max(0, hi - lo) / 128) * 100
for (const t of T.units.filter((t) => t.head.includes('道具'))) for (const r of t.rows) {
  const u = unitById.get(r.No), rom = romDrops[r.No] ?? [], used = new Set()
  for (const slot of ['武器', '防具', '装飾', '道具']) {
    for (const x of (dash(r[slot]) ?? '').split(/[、/]/).filter(Boolean)) {
      const [, label, rate] = x.trim().match(/^(.*?)(?:\((\d+)%\))?$/)
      let item = findItem(label)
      if (rate === undefined) {
        u.trades.push({ slot, label, item: item?.no ?? null })
        item?.trades.push(u.id)
        if (!item) check(label === 'マトック', `交換品がアイテム一覧にありません: ${u.name} ${label}`)
        continue
      }
      // 「Mポーション」のように本の表記だけでは決まらないものは ROM の値で決める
      if (!item) { const rest = rom.filter(([no]) => itemByNo.get(no)?.name.startsWith('M・ポーション')); if (label === 'Mポーション' && rest.length === 1) item = itemByNo.get(rest[0][0]) }
      check(item, `ドロップ品が不明: ${u.name} ${label}`)
      const range = rom.find(([no]) => no === item?.no)
      if (range) used.add(range[0])
      else check(u.id === '070', `ROMのドロップ表にありません: ${u.name} ${label}`)
      const d = { slot, item: item?.no ?? null, label: item && item.name !== label ? label : null, book: Number(rate), real: range ? realRate(range[1], range[2]) : 0 }
      u.drops.push(d)
    }
  }
  for (const [no, lo, hi] of rom) if (!used.has(no) && hi > lo) u.drops.push({ slot: { 武器: '武器', 防具: '防具', 装飾品: '装飾' }[itemByNo.get(no).category] ?? '道具', item: no, label: null, book: null, real: realRate(lo, hi) })
  for (const d of u.drops) if (d.item) itemByNo.get(d.item).drops.push({ unit: u.id, book: d.book, real: d.real })
}
for (const i of items) i.drops.sort((a, b) => b.real - a.real)

// 酒場
for (const t of T.tavern.filter((t) => t.head.includes('特殊条件'))) for (const r of t.rows) unitById.get(pad(r.No)).tavern = { map: dash(r.出現マップ), condition: r.特殊条件 }

// 装備できるユニット
const human = new Set(units.filter((u) => ['ガーディアン', '悪魔', '戦士', '騎士', '天使', '僧侶', '勇者', '魔法使い', '盗賊', '弓兵'].includes(u.race) && u.id !== '228').map((u) => u.id))
for (const r of T.items.find((t) => t.head.includes('装備できない')).rows) for (const n of r.装備できる.split('、')) { const u = findUnit(n); check(u, `人間系の一覧に不明なユニット: ${n}`); if (u) human.add(u.id) }
check(human.size === 153, `人間系の装飾品を装備できるユニットが153体になりません（${human.size}）`)
const races = new Set(units.map((u) => u.race))
for (const i of items) {
  if (!i.species.length && !i.guardians.length) continue
  const set = new Set()
  for (const s of i.species) {
    if (s === '全') units.forEach((u) => set.add(u.id))
    else if (s === '人間系') human.forEach((id) => set.add(id))
    else if (s === 'ウイッチ系') ['ウイッチ', 'ソーサリー'].forEach((n) => set.add(findUnit(n).id))
    else if (races.has(s)) units.filter((u) => u.race === s).forEach((u) => set.add(u.id))
    else { const u = findUnit(s); check(u, `装備できる種族が不明: ${i.name} ${s}`); if (u) set.add(u.id) }
  }
  for (const g of i.guardians) g === '全キャラクター' ? units.slice(0, 12).forEach((u) => set.add(u.id)) : set.add(findUnit(g).id)
  i.equipUnits = [...set].sort()
  for (const id of i.equipUnits) unitById.get(id).equip.push(i.no)
}

// 宝箱・妖精の湖
const lakeNos = [...range(179, 187), ...range(194, 202), ...range(212, 221), 237]
function range(a, b) { return Array.from({ length: b - a + 1 }, (_, k) => a + k) }
const chestRow = T.items.find((t) => t.h.at(-1) === '宝箱').rows[0]
for (const rank of ['E', 'D', 'C', 'B', 'A', 'S']) {
  const list = items.filter((i) => (i.romRarity ?? i.rarity) === rank && !lakeNos.includes(i.no) && i.name !== 'きょじんのよろい')
  check(list.length === Number(chestRow[rank]), `宝箱${rank}の種類数が合いません: ${list.length} / ${chestRow[rank]}`)
  for (const i of list) i.chest = { rank, rate: 100 / list.length }
}
for (const n of lakeNos) itemByNo.get(n).lake = true
for (const i of items) i.unobtainable = !i.chest && !i.lake && !i.trades.length && !i.drops.some((d) => d.real > 0)

// 相性
const matrix = T.compat.find((t) => t.h.at(-1) === '種族相性' && t.rows.length === 20)
const raceNames = matrix.head.slice(1)
const attack = Object.fromEntries(matrix.rows.map((r) => [r['攻撃＼相手'].replace(/\*/g, ''), Object.fromEntries(raceNames.map((n) => [n, r[n]]))]))
const attrRows = Object.fromEntries(T.compat.find((t) => t.h.at(-1) === '属性相性').rows.map((r) => [r['攻撃＼相手'].replace(/\*/g, ''), r]))
const ATTRS = ['火', '水', '森', '風', '光', '闇']
for (const u of units) {
  const pick = (f) => Object.fromEntries(['◎', '○', '△'].map((m) => [m, raceNames.filter((n) => f(n) === m)]))
  u.compat = {
    atk: pick((n) => attack[u.race][n]), def: pick((n) => attack[n][u.race]),
    strong: ATTRS.filter((a) => u.attrs.some((x) => attrRows[x][a] === '1.25倍')), weak: ATTRS.filter((a) => u.attrs.some((x) => attrRows[a][x] === '1.25倍')),
  }
}

// ───────── 魔法 ─────────
const ATTR_KEY = { 火: 'fire', 水: 'water', 森: 'forest', 風: 'wind', 光: 'light', 闇: 'dark' }
const spells = []
const romSpells = T.skills.filter((t) => /の魔法$/.test(t.h.at(-1)))
for (const t of T.spells.filter((t) => t.head.includes('詳細'))) {
  const attr = t.h.at(-1)[0], rom = romSpells.find((x) => x.h.at(-1)[0] === attr).rows, left = [...rom]
  t.rows.forEach((b, i) => {
    const k = left.findIndex((r) => r.Lv === b.Lv && r.名称 === b.名称)
    check(k >= 0, `魔法がROMの表にありません: ${attr}Lv${b.Lv} ${b.名称}`)
    const r = left.splice(k, 1)[0] ?? {}
    spells.push({
      id: `${ATTR_KEY[attr]}-${String(i + 1).padStart(2, '0')}`, attr, level: Number(b.Lv), name: b.名称, mp: r.MP ?? b.MP, use: b.使用, kind: b.系統, target: dash(r.対象), judge: dash(r.判定), hit: dash(r.成功率), power: dash(r.倍率),
      effect: r.実際の効果, diff: dash(r.本との違い), mark: r.確認, boost: dash(b.上昇属性), book: { mp: b.MP, target: dash(b['対象・範囲']), hit: dash(b.成功率), effect: b.詳細 },
      units: units.filter((u) => u.magic.some((m) => m.attr === attr && m.level >= Number(b.Lv))).map((u) => u.id),
    })
  })
}

// ───────── 名前の自動リンク ─────────
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const nameUrl = new Map()
for (const i of items) nameUrl.set(i.name, { url: `/items/${i.id}`, item: i.no })
for (const [n, u] of unitByName) { check(!itemByName.has(n), `ユニットとアイテムが同名: ${n}`); nameUrl.set(n, { url: `/units/${u.id}`, unit: u.id }) }
nameUrl.set('Ｐ・レンジャー', nameUrl.get('P・レンジャー'))
const nameRe = new RegExp([...nameUrl.keys()].sort((a, b) => b.length - a.length).map(esc).join('|'), 'g')
const skillNames = new Set([...romSkills.map((r) => r.技), ...spells.map((s) => s.name)])
const isKata = (c) => !!c && /[ァ-ヺー]/.test(c)
/** 文中のユニット名・アイテム名を探す。短すぎる名前は誤検出しやすいので、文中では3文字以上だけを対象にする */
function findNames(text, { min = 3, noSkill = false } = {}) {
  const out = []
  for (const m of text.matchAll(nameRe)) {
    const n = m[0], prev = text[m.index - 1], next = text[m.index + n.length]
    if (n.length < min || (noSkill && skillNames.has(n))) continue
    if (isKata(n[0]) && isKata(prev)) continue
    if (isKata(n.at(-1)) && isKata(next)) continue
    if (/\d$/.test(n) && /\d/.test(next ?? '')) continue
    if (/^[A-Z]/.test(n) && /[A-Za-z]/.test(prev ?? '')) continue
    out.push({ name: n, index: m.index, ...nameUrl.get(n) })
  }
  return out
}

// ───────── md → HTML ─────────
const htmlEsc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const slugify = (s) => s.replace(/[*`]/g, '').trim().replace(/\s+/g, '-')
const guideHeadings = new Map() // slug → Set(見出し)
const skillGuide = '/guide/skill-guide'
/** [[ウィキリンク]] を通常のリンクにする。base は [[#見出し]] の基準になる解説ページ */
function wiki(md, base) {
  return md
    .replace(/\[\[([^\]#]+)\]\] の「([^」]+)」/g, (m, doc, h) => {
      const g = GUIDES.find((g) => g.file === `${doc}.md`)
      return g && guideHeadings.get(g.slug)?.has(h) ? `[${doc}の「${h}」](/guide/${g.slug}#${encodeURIComponent(slugify(h))})` : m
    })
    .replace(/\[\[([^\]]+)\]\]/g, (m, t) => {
      const [doc, h] = t.split('#')
      if (!doc) return `[${h}](${base ?? ''}#${encodeURIComponent(slugify(h))})`
      check(DOC_LINK[doc], `リンク先のページがありません: ${m}`)
      return DOC_LINK[doc] ? `[${doc}](${DOC_LINK[doc]})` : doc
    })
}
function linkNames(text, opt) {
  let out = '', at = 0
  for (const f of findNames(text, opt)) { out += htmlEsc(text.slice(at, f.index)) + `<a href="${f.url}">${htmlEsc(f.name)}</a>`; at = f.index + f.name.length }
  return out + htmlEsc(text.slice(at))
}
function makeMarked({ shift = 0, noSkill = false, self = null } = {}) {
  let inLink = 0, inHead = 0, inCell = 0
  const used = new Map()
  const m = new Marked({ gfm: true })
  m.use({ renderer: {
    heading({ tokens, depth, text }) {
      inHead++; const body = this.parser.parseInline(tokens); inHead--
      let id = slugify(text); const n = (used.get(id) ?? 0) + 1; used.set(id, n); if (n > 1) id += `-${n}`
      const d = Math.min(6, depth + shift)
      return `<h${d} id="${htmlEsc(id)}">${body}</h${d}>\n`
    },
    link({ href, tokens }) {
      inLink++; const body = this.parser.parseInline(tokens); inLink--
      return `<a href="${htmlEsc(href)}"${/^https?:/.test(href) ? ' target="_blank" rel="noreferrer"' : ''}>${body}</a>`
    },
    text(t) {
      if (t.tokens) return this.parser.parseInline(t.tokens)
      if (inLink || inHead) return htmlEsc(t.raw)
      // 表のセルや「、」区切りの名簿では、2文字の名前（デク、ワイなど）もリンクする
      if (inCell) return t.raw.split(/(、)/).map((p) => linkNames(p, { min: nameUrl.has(p.trim()) ? 1 : 3, noSkill })).join('')
      return linkNames(t.raw, { noSkill })
    },
    table(token) {
      const row = (cs, tag) => '<tr>' + cs.map((c, i) => {
        inCell++; const body = this.parser.parseInline(c.tokens); inCell--
        const al = token.align[i]
        return `<${tag}${al ? ` class="ta-${al}"` : ''}>${body}</${tag}>`
      }).join('') + '</tr>'
      return `<div class="table-wrap" tabindex="0"><table><thead>${row(token.header, 'th')}</thead><tbody>${token.rows.map((r) => row(r, 'td')).join('')}</tbody></table></div>\n`
    },
  } })
  return m
}
const inlineMd = makeMarked()
const inlineSkill = makeMarked({ noSkill: true })
const inline = (s, base) => (s ? inlineMd.parseInline(wiki(s, base)) : s)
const inlineS = (s) => (s ? inlineSkill.parseInline(wiki(s, skillGuide)) : s)

/** 表がそのままページになっている節と、サイト側で作る目次は省く */
function stripSections(text, strip) {
  const out = []; let skip = 0
  for (const l of text.split('\n')) {
    const m = l.match(/^(#+) (.*)/)
    if (m) {
      if (skip && m[1].length <= skip) skip = 0
      if (!skip && (m[2] === '目次' || strip?.test(m[2]))) skip = m[1].length
    }
    if (!skip) out.push(l)
  }
  return out.join('\n')
}
const guides = GUIDES.map((g) => {
  const body = stripSections(read(g.file), g.strip)
  const heads = [...body.replace(/```[\s\S]*?```/g, '').matchAll(/^(#+) (.*)$/gm)].map((m) => ({ depth: m[1].length, text: m[2] }))
  const multi = heads.filter((h) => h.depth === 1).length > 1
  guideHeadings.set(g.slug, new Set(heads.map((h) => h.text)))
  return { ...g, multi, body: multi ? body.replace(/^---$/gm, '') : body.replace(/^# .*\n/, '') }
})

// ───────── 解説ページからの逆引き ─────────
const mentions = { unit: {}, item: {} }
const SKIP_MENTION = new Set(['指揮官効果', '本と違っていた6体', '「人間系」の装飾品を装備できるユニット'])
const SKIP_TABLE = new Set(['一覧'])
const cleanHead = (s) => s.replace(/\*\*/g, '')
for (const g of guides) {
  const url = `/guide/${g.slug}`, noSkill = g.slug === 'skill-guide'
  const lines = g.body.split('\n'); const used = new Map()
  let head = g.title, anchor = '', code = false, table = null
  const add = (names, m) => {
    const seen = new Set()
    for (const f of names) {
      const [k, id] = f.unit ? ['unit', f.unit] : ['item', f.item]
      if (seen.has(k + id)) continue; seen.add(k + id)
      ;(mentions[k][id] ??= []).push({ guide: g.title, head, url: url + (anchor ? `#${encodeURIComponent(anchor)}` : ''), ...m })
    }
  }
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i]
    if (l.startsWith('```')) { code = !code; continue }
    if (code) continue
    const m = l.match(/^(#+) (.*)/)
    if (m) { head = m[2]; anchor = slugify(head); const n = (used.get(anchor) ?? 0) + 1; used.set(anchor, n); if (n > 1) anchor += `-${n}`; table = null; continue }
    if (!l.trim() || SKIP_MENTION.has(head)) { table = null; continue }
    if (l.startsWith('|')) {
      if (!table) { table = cells(l); i++; continue }
      if (SKIP_TABLE.has(head)) continue
      const c = cells(l), plain = c.map((x) => x.replace(/\*\*/g, ''))
      const names = plain.flatMap((x) => x.split('、').flatMap((p) => { const n = nameUrl.get(p.trim()); return n ? [{ name: p.trim(), ...n }] : findNames(p, { noSkill }) }))
      const ui = table.indexOf('ユニット')
      if (table[0] === '順位' && ui > 0) {
        const u = findUnit(plain[ui])
        if (u) { add([{ unit: u.id }], { kind: 'rank', rank: Number(plain[0]), cells: table.map((h, k) => [cleanHead(h), plain[k]]).filter(([h]) => !['順位', 'No', 'ユニット', '種族'].includes(h)) }); const rest = names.filter((n) => n.unit !== u.id); add(rest, { kind: 'row', cells: table.map((h, k) => [cleanHead(h), inline(c[k], url)]) }); continue }
      }
      add(names, { kind: 'row', cells: table.map((h, k) => [cleanHead(h), (noSkill ? inlineS : inline)(c[k], url)]) })
    } else {
      const text = l.replace(/^\s*(?:[-*>]|\d+\.)\s+/, '')
      const names = findNames(text.replace(/\*\*/g, ''), { noSkill })
      // 名前が大量に並ぶ段落は、逆引きしても役に立たないので省く
      if (names.length && names.length <= 25) add(names, { kind: 'text', html: (noSkill ? inlineS : inline)(text, url) })
    }
  }
}
// アイテムの説明に出てくるユニット・アイテム（クラスチェンジなど）
for (const i of items) {
  const found = findNames([i.book, i.actual].filter(Boolean).join(' ').replace(/\*\*/g, ''))
  i.related = [...new Set(found.filter((f) => f.item && f.item !== i.no).map((f) => f.item))]
  for (const f of found) if (f.unit) { const u = unitById.get(f.unit); (u.relatedItems ??= []).includes(i.no) || u.relatedItems.push(i.no) }
}
for (const i of items) for (const r of i.related) { const t = itemByNo.get(r); if (!t.related.includes(i.no)) t.related.push(i.no) }

for (const i of items) { i.mentions = mentions.item[i.no] ?? []; i.bookHtml = inline(i.book, '/guide/item-guide'); i.actualHtml = inline(i.actual, '/guide/item-guide') }
for (const u of units) { u.relatedItems ??= []; u.mentions = mentions.unit[u.id] ?? [] }
for (const s of units.flatMap((u) => u.skills).concat(spells)) { s.effectHtml = inlineS(s.effect); s.diffHtml = inlineS(s.diff) }

const guideOut = guides.map(({ body, file, strip, multi, ...g }) => {
  const m = makeMarked({ shift: multi ? 1 : 0, noSkill: g.slug === 'skill-guide' })
  const html = m.parse(wiki(body, `/guide/${g.slug}`))
  const toc = [...html.matchAll(/<h([23]) id="([^"]*)">([\s\S]*?)<\/h\1>/g)].map((x) => ({ depth: Number(x[1]), id: x[2].replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'), text: x[3].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"') }))
  return { ...g, html, toc }
})

// ───────── マップ ─────────
const maps = []
{
  const SLUG = { ネメシス: 'nemesis', メビウス: 'mebius', クルーガ: 'kruger', クシー: 'xi', アルビオ: 'albio', リュート: 'lute', バッツ: 'batz', マール: 'marl', ダイゲン: 'daigen', ポポロン: 'popolon', サージ: 'serge', アマリリス: 'amaryllis', 魔王ダンテ: 'dante' }
  let cur = null, floor = null
  for (const l of stripSections(src.maps, /^凡例$/).split('\n')) {
    let m
    if ((m = l.match(/^## (.*)/))) {
      const [, name, type] = m[1].match(/^(.*?)(?:（(.*)）)?$/)
      check(SLUG[name], `マップのURL名が未定義: ${name}`)
      cur = { slug: SLUG[name] ?? encodeURIComponent(name), name, type: type ?? '魔王の城', master: findUnit(name)?.id ?? null, info: [], floors: [] }; maps.push(cur)
    } else if ((m = l.match(/^### (.*)/))) { floor = { name: m[1].replace(cur.name, '').trim(), rows: [] }; cur.floors.push(floor) }
    else if ((m = l.match(/^\s*\d+ \|(.*)\|\s*$/)) && floor) floor.rows.push(m[1].match(/.{3}/g).map((c) => c.trim()))
    else if (cur && !floor && (m = l.match(/^- (.*?)：(.*)/))) cur.info.push([m[1], m[2]])
    if (l.startsWith('## ')) floor = null
  }
  for (const d of maps) for (const f of d.floors) check(new Set(f.rows.map((r) => r.length)).size === 1, `マップの行の幅がそろっていません: ${d.name} ${f.name}`)
  for (const d of maps) d.tavern = units.filter((u) => u.tavern?.map && d.type !== '魔王の城' && { タワー: '塔', ダンジョン: '洞窟' }[d.type] === u.tavern.map || u.tavern?.map === d.type).map((u) => u.id)
}

// ───────── 検索 ─────────
function groupBy(list, key) { const m = new Map(); for (const x of list) m.set(key(x), [...(m.get(key(x)) ?? []), x]); return m }
const itemEffect = (i) => (i.book ?? i.actual ?? '').replace(/\*\*|\[\[|\]\]/g, '')
const search = [
  ...units.map((u) => ({ t: 'ユニット', n: u.name, u: `/units/${u.id}`, s: `No.${u.id}・${u.race}・${u.attrs.join('')}属性`, k: u.short })),
  ...items.map((i) => ({ t: 'アイテム', n: i.name, u: `/items/${i.id}`, s: `${i.type}・レア${i.rarity}${itemEffect(i) ? '・' + itemEffect(i).slice(0, 40) : ''}`, k: Object.entries(ITEM_ALIAS).filter(([, v]) => v === i.name).map(([k]) => k).join(' ') })),
  ...spells.map((s) => ({ t: '魔法', n: s.name, u: `/spells/${s.id}`, s: `${s.attr}Lv${s.level}・${s.book.effect.slice(0, 40)}` })),
  ...[...groupBy(units.flatMap((u) => u.skills.map((s) => ({ s, u }))), (x) => x.s.name)].map(([n, l]) => ({ t: '技', n, u: l.length === 1 ? `/units/${l[0].u.id}#skills` : `/skills?q=${encodeURIComponent(n)}`, s: l.slice(0, 4).map((x) => x.u.short).join('、') + (l.length > 4 ? ` ほか${l.length - 4}体` : '') })),
  ...maps.map((m) => ({ t: 'マップ', n: `${m.name}のマップ`, u: `/maps/${m.slug}`, s: `${m.type}・${m.floors.length}フロア` })),
  ...guideOut.flatMap((g) => [{ t: '解説', n: g.title, u: `/guide/${g.slug}`, s: g.desc }, ...g.toc.map((h) => ({ t: '解説', n: h.text, u: `/guide/${g.slug}#${encodeURIComponent(h.id)}`, s: g.title }))]),
]

// 件数の確認
check(units.length === 228 && units.every((u, i) => u.no === i + 1), `ユニットの件数: ${units.length}`)
check(items.length === 237 && items.every((i, k) => i.no === k + 1), `アイテムの件数: ${items.length}`)
check(units.every((u) => u.skills.length > 0), '技のないユニットがあります')
check(spells.length === 180, `魔法の件数: ${spells.length}`)

fs.mkdirSync(OUT, { recursive: true })
const write = (f, d) => fs.writeFileSync(f, JSON.stringify(d))
write(path.join(OUT, 'units.json'), units)
write(path.join(OUT, 'items.json'), items)
write(path.join(OUT, 'spells.json'), spells)
write(path.join(OUT, 'guides.json'), guideOut)
write(path.join(OUT, 'maps.json'), maps)
write(path.join(ROOT, 'public/search-index.json'), search)
for (const w of warnings) console.warn(`[data] 確認してください: ${w}`)
console.log(`[data] ユニット${units.length}・アイテム${items.length}・技${romSkills.length}・魔法${spells.length}・マップ${maps.length}（${maps.reduce((a, m) => a + m.floors.length, 0)}フロア）・解説${guideOut.length}・検索${search.length}件`)
