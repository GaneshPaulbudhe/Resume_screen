'use client'

import { Fragment, useRef, useState, type ReactNode } from 'react'
import { ArrowUpRight, BookOpenCheck, BriefcaseBusiness, ChevronRight, FileText, ListChecks, ScanText, SlidersHorizontal } from 'lucide-react'
import { priorities, type Action, type Suggestion } from '@/lib/results'
import { DisclosureSummary } from './ui/disclosure-summary'
import { MatchSummaries, type SummaryData } from './match-summaries'
import css from './results-overview.module.css'

type Props = {
  data: SummaryData
  score: number | null
  job: string
  reviewed: string
  proposals: Suggestion[]
  onEdit: (quotes: string[]) => void
  skills?: ReactNode
  feedback?: ReactNode
  wording?: ReactNode
  career?: ReactNode
  advancedStatus?: ReactNode
  advanced?: ReactNode
  guide?: ReactNode
  progress?: ReactNode
  edits?: ReactNode
  editing?: boolean
  showEdits?: () => void
  showFindings?: () => void
  preview: () => void
  guest?: boolean
}

function highlight(text: string, words: RegExp) {
  const match = words.exec(text)
  return match ? <>{text.slice(0, match.index)}<mark>{match[0]}</mark>{text.slice(match.index + match[0].length)}</> : text
}

function Evidence({ action, edit }: { action: Action; edit: Props['onEdit'] }) {
  return <div className={css.evidence}>
    <div className={css.line}><h3>{action.title}</h3><span className={css.badge}>{action.label}</span></div>
    <blockquote><span>Job description</span>{action.related ? highlight(action.job, /\b(lead|leading|manage|supervise)\b/i) : action.job}</blockquote>
    <blockquote><span>Your résumé</span>{action.quotes.length ?
      action.quotes.map((q, i) => <p key={i}>{q}</p>) : action.related ?
        <><p>{highlight(action.related, /\b(helped|supported|assisted)\b/i)}</p><small>Related passage only. No direct evidence found.</small></> : 'No matching evidence found.'}</blockquote>
    <p>{action.why}</p>
    {action.suggestion && <p><strong>Suggested wording</strong> · {action.suggestion}</p>}
    <button className="metallic-button inline-flex items-center gap-2 px-5 py-3" onClick={() => edit(action.related ? [action.related] : action.quotes)}>Edit this point <ArrowUpRight size={16}/></button>
  </div>
}

export function ResultsOverview({ data, score, job, reviewed, proposals, onEdit, skills, feedback,
  wording, career, advanced, advancedStatus, guide, progress, edits, editing, showEdits, showFindings, preview }: Props) {
  const [chosen, setChosen] = useState<string>()
  const details = useRef<HTMLDetailsElement>(null)
  const origin = useRef<HTMLElement | null>(null)
  const firstLine = job.split('\n')[0].trim()
  const role = firstLine.length <= 72 && /\s(at|[|·])\s/i.test(firstLine) ? firstLine : ''
  const actions = priorities(data, job, reviewed, proposals)
  const active = actions.find(a => a.id === chosen) ?? actions[0]
  const evidence = data.evidence_summary
  const qualifications = data.qualification_summary
  const matches = data.matching?.skill_overlap.length
  const total = data.matching ? data.matching.skill_overlap.length + data.matching.missing_skills.length : 0
  const supported = qualifications?.items.filter(q => q.status === 'supported').length
  const metrics = [
    { title: 'Skill coverage', count: matches, total, text: 'skills found', target: 'coverage' },
    { title: 'Experience evidence', count: evidence?.counts.applied, total: evidence?.items.length, text: 'skills demonstrated', target: 'experience' },
    { title: 'Qualifications', count: supported, total: qualifications?.items.length, text: 'requirements supported', target: 'qualifications' },
  ]
  function reveal(target: string, from: HTMLElement) {
    const panel = details.current
    if (!panel) return
    origin.current = from
    panel.open = true
    const heading = panel.querySelector<HTMLElement>('[data-finding="' + target + '"]') ?? panel.querySelector('summary')
    heading?.focus({preventScroll:true})
    heading?.scrollIntoView({block:'start'})
  }
  const groups = [
    { name: 'Skills and qualifications', icon: ListChecks, content: <>
      <button className={css.back} onClick={() => {
        const target = origin.current ?? document.getElementById('results-title')
        target?.focus({preventScroll:true})
        target?.scrollIntoView({block:'center'})
      }}>Back to overview ↑</button>
      <div data-finding="coverage" tabIndex={-1}>
        <h3>Recognized skill coverage · {score == null ? 'Unavailable' : score + '%'}</h3>
        {data.matching && <div className="space-y-2 mt-2 text-sm">
          <p>Matched skills · {data.matching.skill_overlap.join(', ') || 'None'}</p>
          <p>Skill gaps · {data.matching.missing_skills.join(', ') || 'None'}</p>
          {data.matching.graph_similarity != null && <p>Skill-set similarity · {Math.round(100 * data.matching.graph_similarity)}%</p>}
        </div>}
      </div>
      <MatchSummaries data={data} onEdit={onEdit} />
      {skills}
    </> },
    { name: 'Résumé feedback', icon: FileText, content: feedback },
    { name: 'Job wording', icon: ScanText, content: wording },
    { name: 'Career and salary', icon: BriefcaseBusiness, content: career },
    { name: 'Advanced analysis', icon: SlidersHorizontal, status: advancedStatus, content: advanced },
  ]
  return <div className={css.root}>
    <div className={css.line}>
      <div className={css.title}><h2 id="results-title" tabIndex={-1}>Results</h2>{role && <span>{role}</span>}</div>
      <button className="metallic-button inline-flex items-center gap-2 px-5 py-3 text-sm" onClick={preview}>Preview résumé <ArrowUpRight size={15} /></button>
    </div>
    <p role="status" className="sr-only">Results ready. {score == null ? 'Skill coverage unavailable.' : score + '% skill coverage.'} {actions[0]?.title}</p>
    <div className={`theme-panel ${css.metrics}`}>
      {metrics.map(({title, count, total, text, target}) => {
        const known = !!total && count != null && (target !== 'coverage' || score != null)
        const fraction = known ? count / total : 0
        return <h3 key={title}><button onClick={event => reveal(target, event.currentTarget)}>
          <span className={css.ring} aria-hidden="true">
            <svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="22" /><circle cx="26" cy="26" r="22" pathLength="100"
              strokeDasharray={fraction * 100 + ' 100'} style={{stroke: fraction >= .75 ? '#48816c' : '#b87e29'}} /></svg>
            {known ? (target === 'coverage' ? score : Math.round(fraction * 100)) + '%' : '–'}
          </span>
          <span className={css.metricLabel}>{title}<small>{known ? count + ' of ' + total + ' ' + text : 'Unavailable'}</small>
            {known && <span className={css.bar} aria-hidden="true"><span style={{width: (fraction * 100) + '%'}}/></span>}
          </span>
          <ChevronRight size={16} />
        </button></h3>
      })}
    </div>
    <p className={css.note}>Coverage counts recognized job skills, including mentions. It cannot predict hiring.</p>
    {progress}
    {edits && <div className="mb-4 flex gap-5 scroll-mt-28" id="edit-switch">
      <button className="py-2 aria-pressed:border-b-2 aria-pressed:border-black aria-pressed:font-semibold" aria-pressed={!editing} onClick={showFindings}>Findings</button>
      <button className="py-2 aria-pressed:border-b-2 aria-pressed:border-black aria-pressed:font-semibold" aria-pressed={!!editing} onClick={showEdits}>Edits</button>
    </div>}
    {edits}
    <div hidden={editing}>{active ? <div className={css.split}>
      <section className={`theme-panel ${css.list}`}>
        <h3>What to improve next</h3>
        {actions.slice(0,3).map((a,i) => <div key={a.id} className={css.row}>
          <button className={css.desktopAction} aria-pressed={active.id === a.id} onClick={() => setChosen(a.id)}>
            <BookOpenCheck size={18}/><span>{a.title}<small>{a.label}</small></span><ChevronRight size={16}/>
          </button>
          <details className={css.mobileAction}>
            <DisclosureSummary>
              <span className={css.step}><b>{i + 1}</b><span>{a.title}<small>{a.label} · {a.why}</small></span></span>
            </DisclosureSummary>
            <Evidence action={a} edit={onEdit}/>
          </details>
        </div>)}
        <button className={css.back} onClick={event => reveal('coverage', event.currentTarget)}>View all findings <ArrowUpRight size={15}/></button>
      </section>
      <div aria-live="polite" className={`theme-panel ${css.desktopEvidence}`}><Evidence action={active} edit={onEdit}/></div>
    </div> : <div className={`theme-panel ${css.empty}`}><h3>{total || qualifications?.items.length ? 'Ready for your review' : 'Check the job description'}</h3>
      <p>{total || qualifications?.items.length ? 'No further priorities surfaced. Check the evidence before exporting.' : 'No requirements recognized. Review both documents manually.'}</p>
      <button className="metallic-button inline-flex items-center gap-2 px-5 py-3" onClick={() => onEdit([])}>Review résumé <ArrowUpRight size={16}/></button>
    </div>}</div>
    {guide}
    <div className={css.groups}>
      {groups.map(({name,icon: Icon,content,status},i) => content && <Fragment key={name}>{status}<details className="theme-panel" ref={i === 0 ? details : undefined}>
        <DisclosureSummary><span className="flex items-center gap-3"><Icon size={18}/>{name}</span></DisclosureSummary>
        <div className={css.body}>{content}</div>
      </details></Fragment>)}
    </div>
  </div>
}
