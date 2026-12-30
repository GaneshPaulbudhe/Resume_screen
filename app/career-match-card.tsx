import { DisclosureSummary } from '@/components/ui/disclosure-summary'
export type CareerSkill = {
  name: string; uri: string; priority: string; evidence: string[]; status: string
  learning_evidence?: string[]
}
export type CareerMatch = {
  code: string; role: string; source_uri: string; relatedness: number
  matched_skills: CareerSkill[]; development: CareerSkill[]; optional_skills: CareerSkill[]
  essential_count: number; matched_essential_count: number
  applied_essential_count?: number; mentioned_essential_count?: number
  learning_skills?: CareerSkill[]; explanation?: string[]
  development_path?: (Pick<CareerSkill, 'name' | 'uri' | 'priority' | 'status'> & {
    practice: string; artifact: string
  })[]
}

export default function CareerMatchCard({ role, semantic }: { role: CareerMatch; semantic: boolean }) {
  return <details className="theme-panel min-w-0 p-4 text-sm leading-relaxed [overflow-wrap:anywhere]">
    <DisclosureSummary className="font-medium cursor-pointer">{role.role} · {role.matched_essential_count}/{role.essential_count} essential skills with evidence</DisclosureSummary>
    <p className="mt-3 text-xs text-neutral-600">Source: European Commission ESCO v1.1.2 · {semantic ? `Text relatedness ${role.relatedness.toFixed(3)}` : 'Text and skill matching'} · ESCO {role.code}. Scores describe retrieval, not readiness or hiring probability.</p>
    <p className="mt-3">{role.applied_essential_count ?? 0} essential skills described in activities · {role.mentioned_essential_count ?? role.matched_essential_count} only mentioned</p>
    <h4 className="mt-4 font-medium">Why this role appeared</h4>
    {role.explanation && <ul className="list-disc pl-5 mt-3 space-y-1">{role.explanation.map(reason => <li key={reason}>{reason}</li>)}</ul>}
    {!!role.development_path?.length && <section className="theme-inset mt-4 rounded-xl p-4">
      <h4 className="font-medium">What to practise next for {role.role}</h4>
      <p className="mt-1 text-xs text-neutral-600">Future exercises only. Describe completed work accurately and check any required qualifications.</p>
      <ol className="mt-3 list-decimal space-y-4 pl-5">
        {role.development_path.map(step => <li key={step.uri}>
          <a href={`https://esco.ec.europa.eu/en/classification/skill?uri=${encodeURIComponent(step.uri)}`} target="_blank" rel="noopener noreferrer" className="underline break-words">{step.name}</a>
          <span className="text-neutral-600"> · {step.priority} · {step.status === 'learning' ? 'learning only' : 'verify evidence'}</span>
          <p className="mt-1">{step.practice}</p>
          <p className="mt-1 text-neutral-600">Evidence to prepare: {step.artifact}</p>
        </li>)}
      </ol>
    </section>}
    <h4 className="mt-4 font-medium">Evidence in your resume</h4>
    {role.matched_skills.length ? role.matched_skills.map(skill => <div key={`${skill.priority}-${skill.uri}`} className="mt-3">
      <p>{skill.name} · {skill.priority} · {skill.status === 'applied' ? 'activity described' : 'mentioned only'}</p>
      {skill.evidence.map((quote, i) => <blockquote key={i} className="theme-evidence border-l-2 pl-3 text-neutral-600 mt-1 break-words">{quote}</blockquote>)}
    </div>) : <p className="mt-2 text-neutral-600">No direct taxonomy skill matches; inspect the role before pursuing it.</p>}
    <a href={`https://esco.ec.europa.eu/en/classification/occupation?uri=${encodeURIComponent(role.source_uri)}`} target="_blank" rel="noopener noreferrer" className="block underline mt-3">Occupation requirements source</a>
    <h4 className="mt-4 font-medium">Requirements to verify or develop</h4>
    {role.development.length ? <ul className="list-disc pl-5 mt-2 space-y-1">{role.development.map(skill => <li key={skill.uri}>{skill.name}{skill.status === 'learning' ? ' · learning only' : ''}</li>)}</ul> : <p className="mt-2">Each essential skill has a source mention or activity. Confirm depth, tenure and credentials separately.</p>}
    {!!role.learning_skills?.length && <details className="mt-4">
      <DisclosureSummary className="cursor-pointer">Learning interests — excluded from positive skill evidence</DisclosureSummary>
      {role.learning_skills.map(skill => <div key={`${skill.priority}-${skill.uri}`} className="mt-3"><p>{skill.name}</p>{skill.learning_evidence?.map((quote, i) => <blockquote key={i} className="theme-evidence border-l-2 pl-3 text-neutral-600 mt-1">{quote}</blockquote>)}</div>)}
    </details>}
    {role.optional_skills.length > 0 && <details className="mt-4"><DisclosureSummary className="cursor-pointer">Optional skills</DisclosureSummary><ul className="list-disc pl-5 mt-2">{role.optional_skills.map(skill => <li key={skill.uri}>{skill.name}</li>)}</ul></details>}
  </details>
}
