export type Mention = {
  guide: string; head: string; url: string
  kind: 'rank' | 'row' | 'text'
  rank?: number; cells?: [string, string][]; html?: string
}
export type Skill = {
  name: string; mp: string; pos: string; target: string | null; attr: string | null; judge: string | null; hit: string | null
  calc: string | null; power: string | null; effect: string; diff: string | null; mark: string; effectHtml: string; diffHtml: string | null
  book: { mp: string; range: string | null; attr: string | null; hit: string | null; effect: string }
}
export type UnitDrop = { slot: string; item: number | null; label: string | null; book: number | null; real: number }
export type Compat = Record<'◎' | '○' | '△', string[]>
export type Unit = {
  id: string; no: number; name: string; short: string; title: string | null; group: string; race: string; rank: string
  growth: { hp: string; mp: string; st: string[]; df: string[]; ag: string }
  leader: boolean; physNull: string | null; magicNull: string | null; magicReflect: string | null; attrNull: string[]
  statusImmune: boolean; flying: boolean; aquatic: boolean; hpRegen: string | null; mpRegen: string | null; revive: boolean
  magic: { attr: string; level: number }[]; attrs: string[]
  corrections: { field: string; book: string; actual: string }[]
  hidden: { phys: string | null; magic: string | null; hit: string | null; evade: string | null; air: string | null; ground: string | null } | null
  leaderTrait: string | null; commands: { times: number; units: string[] } | null; commandedBy: { id: string; times: number }[]
  skills: Skill[]; drops: UnitDrop[]; trades: { slot: string; label: string; item: number | null }[]; equip: number[]
  tavern: { map: string | null; condition: string } | null
  compat: { atk: Compat; def: Compat; strong: string[]; weak: string[] }
  relatedItems: number[]; mentions: Mention[]
}
export type Item = {
  no: number; id: string; inBook: boolean; name: string; category: string; sub: string | null; type: string; rarity: string; romRarity: string | null
  stats: { hp: number | null; mp: number | null; st: (number | null)[]; df: (number | null)[]; ag: number | null } | null
  attr: string | null; species: string[]; guardians: string[]; book: string | null; actual: string | null; bookHtml: string | null; actualHtml: string | null
  drops: { unit: string; book: number | null; real: number }[]; trades: string[]; chest: { rank: string; rate: number } | null; lake: boolean
  unobtainable: boolean; equipUnits: string[]; related: number[]; mentions: Mention[]
}
export type Spell = {
  id: string; attr: string; level: number; name: string; mp: string; use: string; kind: string; target: string | null; judge: string | null
  hit: string | null; power: string | null; effect: string; diff: string | null; mark: string; boost: string | null; effectHtml: string; diffHtml: string | null
  book: { mp: string; target: string | null; hit: string | null; effect: string }; units: string[]
}
export type Guide = { slug: string; title: string; cat: string; desc: string; dataLink?: string; html: string; toc: { depth: number; id: string; text: string }[] }
export type DungeonMap = { slug: string; name: string; type: string; master: string | null; info: [string, string][]; tavern: string[]; floors: { name: string; rows: string[][] }[] }
export type SearchEntry = { t: string; n: string; u: string; s: string; k?: string }
