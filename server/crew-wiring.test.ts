// Guards for two wiring mistakes that unit tests of `crew.ts` cannot see: where the route is
// mounted relative to the access-code middleware, and whether `crew.json` ships in the package.

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const indexSource = readFileSync(fileURLToPath(new URL('./index.ts', import.meta.url)), 'utf8')
const packageJson = JSON.parse(readFileSync(fileURLToPath(new URL('../package.json', import.meta.url)), 'utf8')) as { files?: string[] }

describe('crew wiring', () => {
  it('mounts /api/crew after the access code, so the code locks it too', () => {
    const accessAt = indexSource.indexOf('installAccess(app)')
    const crewAt = indexSource.indexOf("app.get('/api/crew'")
    expect(accessAt).toBeGreaterThan(-1)
    expect(crewAt).toBeGreaterThan(-1)
    expect(crewAt).toBeGreaterThan(accessAt)
  })

  it('ships crew.json in the published package', () => {
    expect(packageJson.files).toContain('crew.json')
  })
})
