import type { NextConfig } from 'next'

const config: NextConfig = {
  // このフォルダを基準にする（上の階層に別の package-lock.json があっても影響を受けない）
  turbopack: { root: import.meta.dirname },
}
export default config
