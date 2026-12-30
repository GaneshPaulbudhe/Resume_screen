import type { ReactNode } from 'react'
import { DisclosureSummary } from '@/components/ui/disclosure-summary'

const levels = { applied: 'Applied', mentioned: 'Mentioned', learning: 'Learning', not_evidenced: 'No evidence' }
const outcomes = { supported: 'Supported', review: 'Needs review', missing: 'No evidence' }
const priorities = { required: 'Required', preferred: 'Preferred', unspecified: 'Priority unspecified' }

type Finding = { job_quote: string; note: string }
type Level = keyof typeof levels
type Priority = keyof typeof priorities
type Outcome = keyof typeof outcomes
export type SummaryData = {
  matching?: { skill_overlap: string[]; missing_skills: string[]; graph_similarity?: number }
  evidence_summary?: {
    counts: Record<Level, number>
    items: (Finding & { skill: string; quote: string | null; level: Level })[]
  }
  qualification_summary?: {
    counts: Record<Priority, Record<Outcome, number>>
    items: (Finding & { kind?: string; alternatives?: string[]; requirement: string; evidence: string[]; priority: Priority; status: Outcome })[]
  }
}

function FindingRow({ title, label, item, quotes, onEdit }: { onEdit: (quotes: string[]) => void; title: string; label: string; item: Finding; quotes: string[] }) {
  return (
    <details className="border-t border-neutral-100 py-3 text-sm">
      <DisclosureSummary className="cursor-pointer">
        <span className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-medium">{title}</span>
          <span className="theme-chip rounded-md px-2 py-1 text-xs">{label}</span>
        </span>
      </DisclosureSummary>
      <p className="mt-3"><strong>Job</strong> · {item.job_quote}</p>
      {!quotes.length && <p className="mt-2">No matching résumé evidence found.</p>}
      {quotes.map((quote, index) => <blockquote key={index} className="theme-evidence mt-2 border-l-2 pl-3">{quote}</blockquote>)}
      <p className="mt-2 text-neutral-600">{item.note}</p>
      <button className="theme-secondary mt-3 px-3 py-2" onClick={() => onEdit(quotes)}>Edit this point</button>
    </details>
  )
}

export function MatchSummaries({ data, children, onEdit }: { data: SummaryData; onEdit: (quotes: string[]) => void; children?: ReactNode }) {
  const { evidence_summary: skills, qualification_summary: qualifications } = data
  if (!skills || !qualifications) return null
  const panel = 'theme-panel min-w-0 rounded-lg border border-neutral-200 p-5 [overflow-wrap:anywhere]'
  return (
    <div className="grid items-start gap-5 lg:grid-cols-2">
      <section className={panel}>
        <h3 tabIndex={-1} data-finding="experience" className="text-lg font-medium">Skill evidence</h3>
        {skills.items.length ? <>
          <p className="mt-2 text-sm text-neutral-600">Your résumé describes using {skills.counts.applied} of {skills.items.length} recognized job skills. Coverage also counts mentions and learning.</p>
          <dl className="my-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {(Object.keys(levels) as Level[]).map(key => (
              <div key={key} className="theme-inset rounded-lg p-2 text-center">
                <dt className="text-xs text-neutral-600">{levels[key]}</dt>
                <dd className="text-xl font-medium">{skills.counts[key]}</dd>
              </div>
            ))}
          </dl>
          {skills.items.map(item => <FindingRow onEdit={onEdit} key={item.skill} title={item.skill} label={levels[item.level]} item={item} quotes={item.quote ? [item.quote] : []} />)}
        </> : <p className="mt-2 text-sm">No job skills recognized. Check the job wording manually.</p>}
      </section>
      <section className={panel}>
        <h3 tabIndex={-1} data-finding="qualifications" className="text-lg font-medium">Qualification Evidence</h3>
        <p className="mt-2 text-sm text-neutral-600">Alternatives count as one requirement. Support comes from your résumé and does not verify credentials.</p>
        {!qualifications.items.length && <p className="my-3 text-sm">No qualifications recognized by the current rules.</p>}
        {(Object.keys(priorities) as Priority[]).map(key => {
          const items = qualifications.items.filter(item => item.priority === key)
          if (!items.length) return null
          const counts = qualifications.counts[key]
          return <div key={key} className="my-4">
            <h4 className="text-sm font-medium">{priorities[key]} ({items.length})</h4>
            <p className="my-2 text-xs text-neutral-600">{counts.supported} supported · {counts.review} to review · {counts.missing} without evidence</p>
            {items.map((item, i) => <FindingRow onEdit={onEdit} key={item.requirement + i} title={item.requirement} label={outcomes[item.status]} item={item} quotes={item.evidence} />)}
          </div>
        })}
        {children}
      </section>
    </div>
  )
}
