// サーバー側だけで読む。クライアントに渡すときは、必要な項目だけに絞ること。
import unitsJson from '../../data/generated/units.json'
import itemsJson from '../../data/generated/items.json'
import spellsJson from '../../data/generated/spells.json'
import guidesJson from '../../data/generated/guides.json'
import mapsJson from '../../data/generated/maps.json'
import type { DungeonMap, Guide, Item, Spell, Unit } from './types'

export const units = unitsJson as unknown as Unit[]
export const items = itemsJson as unknown as Item[]
export const spells = spellsJson as unknown as Spell[]
export const guides = guidesJson as unknown as Guide[]
export const maps = mapsJson as unknown as DungeonMap[]

const unitMap = new Map(units.map((u) => [u.id, u]))
const itemMap = new Map(items.map((i) => [i.no, i]))
export const unitById = (id: string) => unitMap.get(id)!
export const itemByNo = (no: number) => itemMap.get(no)!
/** 解説・考察のページの分類。サイドメニュー、トップページ、/guide にこの順で出す。id は /guide の見出しの位置 */
export const guideGroups = [['explain', '解説'], ['study', '考察'], ['other', 'その他']].map(([id, title]) => ({ id, title, list: guides.filter((g) => g.cat === title) }))
