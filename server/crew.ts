// The crew: which Hermes profile plays which role in the AI team.
//
// Roles are declared by hand in crew.json (next to this file's project root) because
// Hermes itself only knows about profiles, not about a team's structure. Everything else
// in Mission Control is read from Hermes; this file is the one place a human decides
// what a profile is for. Nothing here writes to Hermes.

import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

export interface CrewMember {
  /** The Hermes profile name, exactly as `hermes profile list` prints it. */
  profile: string
  /** The role in the team, for example "Agen Utama". */
  role: string
  /** True when the profile exists in Hermes, false when it is declared but not created yet. */
  exists: boolean
  /** The profile this one reports to, if any. */
  reportsTo?: string
  /** One line of what this agent is responsible for. */
  responsibility?: string
}

export interface CrewSnapshot {
  members: CrewMember[]
  /** Profiles that exist in Hermes but are not named in crew.json. */
  unmapped: string[]
  /** Roles named in crew.json whose profile does not exist in Hermes. */
  missing: string[]
  /** True when crew.json is missing or unreadable. */
  unconfigured: boolean
  fetchedAt: string
}

/** Roles the mission-control workflow expects, in reporting order. */
export const ROLE_ORDER = ['Agen Utama', 'Insinyur Utama', 'Kode', 'reviewer', 'other'] as const

const crewFile = [new URL('../crew.json', import.meta.url), new URL('../../crew.json', import.meta.url)].map((url) => fileURLToPath(url)).find((path) => existsSync(path))

type DeclaredMember = Omit<CrewMember, 'exists'>

function readCrewFile(): { members: DeclaredMember[]; unconfigured: boolean } {
  if (!crewFile) return { members: [], unconfigured: true }
  try {
    const parsed = JSON.parse(readFileSync(crewFile, 'utf8')) as { members?: unknown }
    const raw = Array.isArray(parsed.members) ? parsed.members : []
    const members = raw.flatMap((item): DeclaredMember[] => {
      if (!item || typeof item !== 'object') return []
      const entry = item as Record<string, unknown>
      const profile = typeof entry.profile === 'string' ? entry.profile.trim() : ''
      const role = typeof entry.role === 'string' ? entry.role.trim() : ''
      if (!profile || !role) return []
      return [{
        profile,
        role,
        ...(typeof entry.reportsTo === 'string' && entry.reportsTo.trim() ? { reportsTo: entry.reportsTo.trim() } : {}),
        ...(typeof entry.responsibility === 'string' && entry.responsibility.trim() ? { responsibility: entry.responsibility.trim() } : {}),
      }]
    })
    return { members, unconfigured: false }
  } catch {
    return { members: [], unconfigured: true }
  }
}

/** Combines the declared crew with the profiles Hermes actually reports. */
export function resolveCrew(profiles: string[]): CrewSnapshot {
  const { members: declared, unconfigured } = readCrewFile()
  const known = new Set(profiles)
  const members = declared.map((member) => ({ ...member, exists: known.has(member.profile) }))
  const missing = members.filter((member) => !member.exists).map((member) => member.profile)
  const unmapped = profiles.filter((profile) => !declared.some((member) => member.profile === profile))
  return { members, unmapped, missing, unconfigured, fetchedAt: new Date().toISOString() }
}

/** The role of one profile, or undefined when the profile is not in crew.json. */
export function roleOf(profile: string, members: CrewMember[]): CrewMember | undefined {
  return members.find((member) => member.profile === profile)
}
