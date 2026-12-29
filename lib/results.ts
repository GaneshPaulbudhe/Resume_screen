import type { SummaryData } from '../components/match-summaries'

export type Suggestion = { original: string; proposed: string }
export type Action = {
  id: string; title: string; label: string; job: string; quotes: string[]; why: string
  rank: number; order: number; suggestion?: string; related?: string
}

export function priorities(data: SummaryData, job: string, reviewed: string, proposals: Suggestion[]) {
  const actions: Action[] = []
  const requirements = data.qualification_summary?.items ?? []
  const skills = data.evidence_summary?.items ?? []
  const position = (quote: string) => {
    const index = job.indexOf(quote)
    return index < 0 ? job.length : index
  }
  const covered = new Set<string>()
  for (const row of requirements) {
    // An alternative is one requirement, even if only one of its skills is present.
    for (const name of [row.requirement, ...(row.alternatives ?? [])]) covered.add(name.toLowerCase())
    if (row.status === 'supported') continue
    const preferred = row.priority === 'preferred'
    const skill = row.kind === 'skill'
    const rank = preferred ? 3 : row.priority === 'required' && !skill ? 0 : 1
    const leadership = row.kind === 'leadership'
    const related = leadership && !row.evidence.length
      ? reviewed.split('\n').find(line => /\bteams?\b/i.test(line) && /\b(helped|supported|assisted)\b/i.test(line))
      : undefined
    const title = leadership ? 'Check the leadership requirement' : skill && row.status === 'review' ? 'Show how you used ' + row.requirement : 'Check ' + row.requirement
    actions.push({ id: 'requirement-' + actions.length, title, rank, order: position(row.job_quote),
      label: preferred ? 'Preferred' : row.priority === 'required' ? 'Required' : 'Needs review',
      job: row.job_quote, quotes: row.evidence, related,
      why: related ? 'Supporting a team does not establish that you led it. Only add leadership if you can describe what you did.' : row.note })
  }
  for (const row of skills) {
    if (row.level === 'applied' || covered.has(row.skill.toLowerCase())) continue
    actions.push({ id: 'skill-' + row.skill, title: 'Check ' + row.skill, label: 'Needs review',
      rank: 1, order: position(row.job_quote), job: row.job_quote,
      quotes: row.quote ? [row.quote] : [], why: row.note })
  }
  const lines = new Set(reviewed.split('\n'))
  for (const proposal of proposals) {
    const match = skills.find(row => row.level === 'applied' && row.quote?.trim() === proposal.original.trim())
    if (!match || !lines.has(proposal.original) || proposal.original === proposal.proposed) continue
    actions.push({ id: 'rewrite-' + match.skill, title: 'Refine your ' + match.skill + ' example',
      label: 'Wording', job: match.job_quote, quotes: [proposal.original], suggestion: proposal.proposed,
      why: 'You already describe using this skill. Review the wording and keep the facts intact.',
      rank: 2, order: position(match.job_quote) })
  }
  const unique = new Map<string, Action>()
  for (const item of actions.sort((a,b) => a.rank - b.rank || a.order - b.order)) {
    if (!unique.has(item.title)) unique.set(item.title, item)
  }
  return Array.from(unique.values())
}

export function sourceBullet(source: string, quotes: string[]) {
  const matches = source.split('\n').flatMap((line, i) =>
    line.length <= 2000 && /^\s*[-•●▪*]\s+/.test(line) && quotes.some(q => q.trim() === line.trim()) ? [i + 1] : [])
  return matches.length === 1 ? matches[0] : null
}
