import { agentLabel } from '../format.ts'
import { usePolling } from '../polling.ts'
import type { CrewSnapshot, DashboardSnapshot } from '../types.ts'
import type { Page } from '../routes.ts'
import { PageTitle } from '../ui.tsx'
import { Stats } from './Stats.tsx'

/** Orders the declared crew by who reports to whom, with the top of the chain first. */
function orderedCrew(crew: CrewSnapshot) {
  const byProfile = new Map(crew.members.map((member) => [member.profile, member]))
  const depth = (profile: string, seen = new Set<string>()): number => {
    const member = byProfile.get(profile)
    if (!member?.reportsTo || seen.has(profile)) return 0
    seen.add(profile)
    return 1 + depth(member.reportsTo, seen)
  }
  return [...crew.members].sort((left, right) => depth(left.profile) - depth(right.profile))
}

function CrewChain({ crew }: { crew: CrewSnapshot | null }) {
  if (!crew) return <p className="muted">Reading the crew structure...</p>
  const members = orderedCrew(crew)
  return <>
    <div className="chain" aria-label="Reporting chain">
      KAU<i>→</i>
      {members.map((member, index) => <span key={member.profile} className={member.exists ? undefined : 'muted'}>{member.role}{!member.exists ? ' (belum dibuat)' : ''}{index < members.length - 1 && <i>→</i>}</span>)}
    </div>
    <dl className="crew-roles">
      {members.map((member) => <div key={member.profile}>
        <dt>{member.role}</dt>
        <dd>{agentLabel(member.profile)}{member.responsibility ? ` · ${member.responsibility}` : ''}</dd>
      </div>)}
    </dl>
    {crew.unmapped.length > 0 && <p className="card-note"><b>{crew.unmapped.length} profil tanpa peran:</b> {crew.unmapped.join(', ')}. Tambahkan ke <code>crew.json</code> untuk menampilkannya di rantai ini.</p>}
    {crew.unconfigured && <p className="card-note">Berkas <code>crew.json</code> tidak terbaca. Struktur peran belum dideklarasikan.</p>}
  </>
}

export function Dashboard({ dashboard, pending = false, onNavigate }: { dashboard: DashboardSnapshot | null; pending?: boolean; onNavigate: (page: Page) => void }) {
  const crew = usePolling<CrewSnapshot>('/api/crew', 60_000)
  return <>
    <PageTitle eyebrow="MISSION CONTROL" title="Dashboard">Satu layar untuk tim AI-mu: siapa bekerja, apa yang dikerjakan, apa yang menunggu, dan apa yang dijadwalkan. Semua angka dibaca langsung dari Hermes.</PageTitle>
    <section className="card crew-card">
      <p className="eyebrow">STRUKTUR KERJA</p>
      <CrewChain crew={crew.status === 'ready' ? crew.data : null}/>
    </section>
    <Stats dashboard={dashboard} pending={pending} onNavigate={onNavigate}/>
  </>
}
