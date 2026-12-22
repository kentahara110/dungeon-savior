// 12×12 のドット絵。1文字が1ドットで、色は COLORS で決める
const COLORS: Record<string, string> = { k: '#2a1a12', w: '#ffffff', g: '#b9c0cc', d: '#6f7787', y: '#f2c230', o: '#b8741a', r: '#c62828', b: '#2f62c4', l: '#8fc3f4', n: '#8a5a2b', e: '#2f8a3a', p: '#7a45b0', s: '#f0d9a8' }
const ART = {
  unit: ['....kkkk....', '...krrrrk...', '..krrrrrrk..', '..kggggggk..', '..kgkggkgk..', '..kggggggk..', '...kgddgk...', '..kbkkkkbk..', '.kbbbybbbbk.', '.kbbbybbbbk.', '.kgkbbbbkgk.', '..k.kkkk.k..'],
  item: ['....kkkk....', '....knnk....', '....kggk....', '....kllk....', '...kllllk...', '..krrrrrrk..', '.krrwrrrrrk.', '.krwrrrrrrk.', '.krrrrrrrrk.', '.krrrrrrrrk.', '..krrrrrrk..', '...kkkkkk...'],
  skill: ['.........kkk', '........kggk', '.......kgwgk', '......kgwgk.', '.....kgwgk..', '.kk.kgwgk...', '.kykgwgk....', '..kygkk.....', '..kkyyk.....', '.knkkkyk....', 'knk...kk....', 'kk..........'],
  spell: ['.....kk.....', '....kyyk....', '....kyyk....', '.kkkkyykkkk.', 'kyyyyyyyyyyk', '.kyyyoyoyyk.', '..kyyoyoyk..', '..kyyyyyyk..', '.kyyyyyyyyk.', '.kyyykkyyyk.', '.kykk..kkyk.', '..k......k..'],
  map: ['kkkkkkkkkkkk', 'kssssksssssk', 'ksnssksskssk', 'kssnskssrssk', 'ksssnksssssk', 'kssssnnssssk', 'ksssskssnssk', 'ksbsskssnssk', 'kbbbsksssnsk', 'ksbssksssssk', 'ksssskssssnk', 'kkkkkkkkkkkk'],
  guide: ['.kkkkkkkkkk.', 'kbbbbbbbbbbk', 'kbyyyyyyyybk', 'kbbbbbbbbbbk', 'kbbbyyyybbbk', 'kbbyybbyybbk', 'kbbbbbyybbbk', 'kbbbbyybbbbk', 'kbbbbbbbbbbk', 'kbbbbyybbbbk', 'kwwwwwwwwwwk', '.kkkkkkkkkk.'],
  crown: ['............', 'k....kk....k', 'kk..kyyk..kk', 'kyk.kyyk.kyk', 'kyykyyyykyyk', 'kyyyyyyyyyyk', 'kyyyyyyyyyyk', 'kyryybbyyryk', 'kyyyyyyyyyyk', 'kookooookook', '.kkkkkkkkkk.', '............'],
  chest: ['............', '.kkkkkkkkkk.', 'knnnnnnnnnnk', 'knonnnnnnonk', 'knonnyynnonk', 'kkkkkyykkkkk', 'knonnyynnonk', 'knonnkknnonk', 'knonnnnnnonk', 'knonnnnnnonk', 'knnnnnnnnnnk', '.kkkkkkkkkk.'],
}
export type IconName = keyof typeof ART
export function PixelIcon({ name, size = 24 }: { name: IconName; size?: number }) {
  return (
    <svg className="px" width={size} height={size} viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true">
      {ART[name].flatMap((row, y) => [...row].map((c, x) => COLORS[c] && <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={COLORS[c]} />))}
    </svg>
  )
}
