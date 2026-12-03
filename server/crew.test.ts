import { describe, expect, it } from 'vitest'
import { resolveCrew, roleOf } from './crew.js'

describe('crew', () => {
  it('marks which declared profiles actually exist in Hermes', () => {
    const crew = resolveCrew(['default', 'extra'])
    expect(crew.unconfigured).toBe(false)
    expect(crew.members.find((member) => member.profile === 'default')?.exists).toBe(true)
    expect(crew.members.find((member) => member.profile === 'coder')?.exists).toBe(false)
    expect(crew.missing).toContain('coder')
    expect(crew.unmapped).toContain('extra')
  })

  it('looks up the role of a profile', () => {
    const crew = resolveCrew(['default'])
    expect(roleOf('default', crew.members)?.role).toBe('Agen Utama')
    expect(roleOf('nobody', crew.members)).toBeUndefined()
  })
})
