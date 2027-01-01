// 検索結果とブラウザのタブに出す、解説・考察ページのタイトルと説明。
// ページの見出し（guides の title）は短いまま、検索する人が使う言葉をここで補う。書いていないページは、見出しと desc をそのまま使う。
export const GUIDE_SEO: Record<string, { title?: string; desc?: string }> = {
  'class-change': { title: 'クラスチェンジの条件と専用アイテム一覧', desc: 'ゲームボーイカラー「ダンジョンセイバー」のクラスチェンジの解説。レベル15・30で起きる通常のクラスチェンジの条件と、クラスチェンジアイテム9種の対象ユニット、バグでドロップしない原因を載せています。' },
  tips: { title: 'バグ技・裏技・小技まとめ', desc: 'ゲームボーイカラー「ダンジョンセイバー」のバグ技と裏技。アイテム増殖のやり方、部隊のランク制限を無視する編成の手順、ゲームに残っているバグのまとめです。' },
  yamigitsune: { title: 'ヤミギツネを仲間にする方法と、出現しないバグ' },
  cheats: { title: 'チートコード（バグの修正コード）' },
  'true-specs': { title: '説明と違う実際の仕様・バグまとめ' },
  story: { title: 'ストーリーのあらすじとキャラクター解説' },
  compatibility: { title: '属性・種族の相性表' },
  'status-effects': { title: '状態異常の効果と治し方' },
  terrain: { title: '特殊地形（泉・酒場・宝箱）の出現条件' },
  tavern: { title: '酒場で仲間になるユニットの出現条件' },
  'ranking-no-doping': { title: '最強ユニットランキング' },
  ranking: { title: '理論値の最強ユニットランキング' },
  'strongest-party': { title: '最強部隊・おすすめ編成の考察' },
  experience: { title: 'ランク別の取得経験値とレベル上げ' },
  steal: { title: '盗む技（ぬすみまくり・スリ）の判定と、盗めるアイテム一覧' },
  mimic: { title: 'ものまね（ローパー）の仕様と、おすすめの変身相手' },
  'growth-fairies': { title: '能力ランクアップ妖精の効果と使いどき' },
}
