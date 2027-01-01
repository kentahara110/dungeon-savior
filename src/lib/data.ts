// サーバー側だけで読む。クライアントに渡すときは、必要な項目だけに絞ること。
import unitsJson from '../../data/generated/units.json'
import itemsJson from '../../data/generated/items.json'
import spellsJson from '../../data/generated/spells.json'
import guidesJson from '../../data/generated/guides.json'
import mapsJson from '../../data/generated/maps.json'
import squadsJson from '../../data/generated/squads.json'
import type { DungeonMap, Guide, Item, Spell, SquadStage, Unit } from './types'

export const units = unitsJson as unknown as Unit[]
export const items = itemsJson as unknown as Item[]
export const spells = spellsJson as unknown as Spell[]
export const guides = guidesJson as unknown as Guide[]
export const maps = mapsJson as unknown as DungeonMap[]
export const squadStages = squadsJson as unknown as SquadStage[]

const unitMap = new Map(units.map((u) => [u.id, u]))
const itemMap = new Map(items.map((i) => [i.no, i]))
export const unitById = (id: string) => unitMap.get(id)!
export const itemByNo = (no: number) => itemMap.get(no)!
/** 解説・考察のページの分類。サイドメニュー、トップページ、/guide にこの順で出す。id は /guide の見出しの位置 */
export const guideGroups = [['explain', '解説'], ['study', '考察'], ['other', 'その他']].map(([id, title]) => ({ id, title, list: guides.filter((g) => g.cat === title) }))
/** 解説・考察のページごとの、見出しに付けるユニットの顔（No） */
export const GUIDE_FACE: Record<string, number> = {
  story: 228, compatibility: 72, 'status-effects': 140, terrain: 48, tavern: 203, 'unit-guide': 96, experience: 39, 'growth-fairies': 56, 'level-limit': 134, 'enemy-level': 123, 'true-specs': 198, 'item-guide': 85, 'skill-guide': 226, steal: 215, mimic: 131,
  'ranking-no-doping': 138, ranking: 150, 'strongest-party': 184, 'ten-battles': 120, 'strongest-party-max': 224, 'strongest-party-all': 51, 'tavern-trade': 222, 'battle-data': 129, 'durability-data': 19,
  'class-change': 75, yamigitsune: 218, tips: 84, cheats: 213,
}
