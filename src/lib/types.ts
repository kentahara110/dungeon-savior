export type Mention = {
  guide: string; head: string; url: string
  kind: 'rank' | 'row' | 'text'
  rank?: number
  /** 値はリンクつきの HTML */
  cells?: [string, string][]; html?: string
}
export type Skill = {
  name: string; mp: string; pos: string; target: string | null; attr: string | null; judge: string | null; hit: string | null
  calc: string | null; power: string | null; effect: string; effectHtml: string
  /** 使ったときに戦闘画面に出る文章。改行もゲームのとおり */
  line: string
}
export type UnitDrop = { slot: string; item: number; rate: number }
export type Compat = Record<'◎' | '○' | '△', string[]>
export type Unit = {
  id: string; no: number; name: string; short: string; title: string | null; group: string; race: string; rank: string
  growth: { hp: string; mp: string; st: string[]; df: string[]; ag: string }
  leader: boolean; physNull: string | null; magicNull: string | null; magicReflect: string | null; attrNull: string[]
  statusImmune: boolean; flying: boolean; aquatic: boolean; hpRegen: string | null; mpRegen: string | null; revive: boolean
  magic: { attr: string; level: number }[]; attrs: string[]
  /** 攻略本と違うところ。ページの下に小さく載せる。中身はリンクつきの HTML */
  notes: { on: string; text: string }[]
  hidden: { phys: string | null; magic: string | null; hit: string | null; evade: string | null; air: string | null; ground: string | null } | null
  leaderTrait: string | null; commands: { times: number; units: string[] } | null; commandedBy: { id: string; times: number }[]
  /** 本来は落とすのに、ゲームのバグで落とさないアイテム */
  bugDrops: { slot: string; item: number }[]
  skills: Skill[]; drops: UnitDrop[]; trades: { slot: string; label: string; item: number | null }[]; equip: number[]
  tavern: { map: string | null; condition: string; conditionHtml: string } | null
  compat: { atk: Compat; def: Compat; strong: string[]; weak: string[] }
  relatedItems: number[]; mentions: Mention[]
}
export type Item = {
  no: number; id: string; inBook: boolean; name: string; category: string; sub: string | null; type: string; rarity: string
  stats: { hp: number | null; mp: number | null; st: (number | null)[]; df: (number | null)[]; ag: number | null } | null
  attr: string | null; species: string[]; guardians: string[]; effect: string | null; detail: string | null; effectHtml: string | null; detailHtml: string | null; notes: string[]
  /** 本来は落とすのに、ゲームのバグで落とさないユニット */
  bugDrops: string[]
  drops: { unit: string; rate: number }[]; trades: string[]; chest: { rank: string; rate: number } | null; lake: boolean
  unobtainable: boolean; equipUnits: string[]; related: number[]; mentions: Mention[]
}
export type Spell = {
  /** label は、同じ名前の魔法がほかにあるときだけ「（森レベル5）」を添えた名前 */
  id: string; attr: string; level: number; name: string; label: string; mp: string; use: string; kind: string; target: string | null; judge: string | null
  hit: string | null; power: string | null; effect: string; effectHtml: string; notes: string[]; boost: string | null; units: string[]
}
export type Guide = { slug: string; title: string; cat: string; desc: string; descHtml: string; dataLink?: string; html: string; toc: { depth: number; id: string; text: string }[] }
export type DungeonMap = { slug: string; name: string; type: string; master: string | null; info: [string, string][]; tavern: string[]; floors: { name: string; rows: string[][] }[] }
/** 敵の部隊。units は前列1〜3、後列1〜3のユニットの id。leader はその中の何番目か。no は 1〜10 が侵攻、11〜19 が守備、20 がガーディアン部隊 */
export type Squad = { no: number; leader: number; units: (string | null)[] }
/** laps は1周目・2周目・3周目以降。どの周回でも同じ顔ぶれなら1つだけ */
export type SquadStage = { slug: string; name: string; type: string; master: string | null; face: string; map: string | null; laps: Squad[][] }
export type SearchEntry = { t: string; n: string; u: string; s: string; k?: string }
