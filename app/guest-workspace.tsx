'use client'
import { PdfStudio, defaultAppearance } from '@/components/pdf-studio'
import { isCancelled, usePrivateRequests } from '../lib/use-private-requests'
import { RequestProgress } from '@/components/request-progress'
import { useAutomaticFeedback } from '@/components/automatic-feedback'
import { type PrivacySummary, DocumentPrivacyNotice, usePrivacyConfirmation } from '@/components/privacy-confirmation'
import { RevisionComparison, WordComparison } from './revision-comparison'
import { ThemedSelect } from '@/components/ui/themed-select'
import { type SummaryData } from '@/components/match-summaries'
import { ResultsOverview } from '@/components/results-overview'
import { sourceBullet } from '@/lib/results'
import { DisclosureSummary } from '@/components/ui/disclosure-summary'
import { pdfProblem, requestError } from '../lib/request-errors'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, FileText, RotateCcw, ShieldCheck } from 'lucide-react'
import demo from '../data/edit_demo.json'

type Edit = { line: number; original: string; proposed: string }
type Result = SummaryData & { documentPrivacy?: PrivacySummary; resume: string; sourceResume: string; coverage: number | null; requirements: { items: { requirement: string; status: string; evidence: string[]; job_quote: string; note: string }[] };
  proposals: Edit[]; bullets: { line: number; original: string }[]; warnings: string[]; templates: { id: string; label: string }[] }
type Revision = { resume: string; jobDescription: string; edits: Edit[]; template: string; confirmResume: boolean }
type Failure = { detail?: string | { code: string; message: string } }
type Verdict = { status: string; can_apply: boolean; reason: string; alternative: string; limit: string;
  changes: { kind: string; before: string[]; after: string[]; message: string }[] }
type Caps = { public: boolean; tips: boolean; ai_review: boolean; ai_demo: boolean }
type Review = { reviewers?: { persona: string; recommendations: string[] }[] }
const field = 'theme-field w-full rounded-lg border border-neutral-300 bg-white p-3 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-neutral-800'
const primary = 'metallic-button inline-flex items-center justify-center gap-2 rounded-lg bg-neutral-900 px-5 py-3 text-sm font-medium text-white hover:bg-neutral-700 disabled:opacity-40'
const secondary = 'theme-secondary inline-flex items-center justify-center gap-2 rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm hover:bg-neutral-50 disabled:opacity-40'
const surface = 'theme-panel rounded-xl border border-neutral-200 bg-white p-5 sm:p-7'

export default function CareerLens({ publicDeployment = false }: { publicDeployment?: boolean }) {
  const [resume, setResume] = useState(''), [job, setJob] = useState(''), [password, setPassword] = useState('')
  const [finalView, setFinalView] = useState(false)
  const previewResume = () => {
    setFinalView(true)
    requestAnimationFrame(() => document.getElementById('guest-final')?.scrollIntoView())
  }
  const [revisionId, setRevisionId] = useState(0)
  const [reviewed, setReviewed] = useState<{ result: Result; revision: Revision } | null>(null)
  const result = reviewed?.result
  const edits = reviewed?.revision.edits ?? [], template = reviewed?.revision.template ?? 'original'
  const [line, setLine] = useState(0), [proposed, setProposed] = useState('')
  const [verdict, setVerdict] = useState<Verdict | null>(null), [busy, setBusy] = useState('')
  const [error, setError] = useState(''), [notice, setNotice] = useState(''), [confirmed, setConfirmed] = useState(false)
  const [inputWarning, setInputWarning] = useState(''), [caps, setCaps] = useState<Caps | null>(null)
  const [topic, setTopic] = useState('evidence'), [tip, setTip] = useState(''), [review, setReview] = useState<Review | null>(null)
  const [aiSuggestions, setAiSuggestions] = useState<Edit[]>([])
  const [aiAdvisory, setAiAdvisory] = useState<Edit[]>([])
  const [aiBusy, setAiBusy] = useState(false), [aiError, setAiError] = useState('')
  const upload = useRef<HTMLInputElement>(null), output = useRef<HTMLDivElement>(null)
  const documents = usePrivateRequests(), feedback = usePrivateRequests()
  const privacy = usePrivacyConfirmation(publicDeployment)
  const automatic = useAutomaticFeedback(privacy)
  const sampleLoaded = useRef(false)
  useEffect(() => {
    const controller = new AbortController()
    const restore = (event: PageTransitionEvent) => { if (event.persisted) window.location.reload() }
    window.addEventListener('pageshow', restore)
    fetch('/api/workspace/capabilities', { signal: controller.signal, cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(setCaps).catch(() => {})
    return () => { window.removeEventListener('pageshow', restore); controller.abort() }
  }, [])
  const resetFeedback = () => {
    automatic.reset()
    feedback.cancel()
    setAiBusy(false); setAiSuggestions([]); setAiAdvisory([]); setReview(null); setTip(''); setAiError('')
  }
  const clearResults = () => {
    setFinalView(false)
    sampleLoaded.current = false
    privacy.cancel()
    documents.cancel()
    resetFeedback()
    setBusy(''); setVerdict(null); setReviewed(null); setLine(0); setProposed('')
    setError(''); setInputWarning(''); setConfirmed(false); setNotice('')
  }
  const [appearance, setAppearance] = useState(defaultAppearance)
  const clearSession = () => {
    setAppearance(defaultAppearance)
    privacy.withdraw()
    clearResults(); setResume(''); setJob(''); setPassword(''); if (upload.current) upload.current.value = ''
    setNotice('Session cleared. Start again or load a fictional example.')
  }
  const stopDocument = () => {
    documents.cancel()
    setBusy(''); setNotice('Stopped waiting. The server may still finish processing. Your previous work is unchanged.')
  }
  const changeDraft = () => {
    if (busy === 'Checking edit') { documents.cancel(); setBusy('') }
    setVerdict(null)
  }
  const post = async <T,>(path: string, body: object, action?: 'tips' | 'review' | 'rewrite') => {
    const client = action ? feedback : documents
    const current = client.version.current
    const permission = action === 'tips' ? {} : privacy.headers()
    const { response, data } = await client.json<T & Failure>(path, {
      method: 'POST', headers: { 'Content-Type': 'application/json', ...permission,
        ...(action && action !== 'tips' ? { 'X-CareerLens-Action': action } : {}) },
      body: JSON.stringify(body),
    }, action === 'tips' ? 25000 : action ? 630000 : 180000)
    if (current !== client.version.current) throw new DOMException('Cancelled', 'AbortError')
    if (!response.ok) {
      if (typeof data?.detail === 'object' && data.detail?.code === 'review_resume_input') {
        setInputWarning(data.detail.message)
        throw new Error('Review the input warning before continuing.')
      }
      throw new Error(typeof data?.detail === 'string' ? data.detail : 'The request could not finish. Please retry.')
    }
    return data
  }
  const runDocument = async (label: string, operation: (current: number) => Promise<void>) => {
    if (busy) return
    documents.cancel()
    const current = documents.version.current
    setBusy(label); setError(''); setNotice('')
    try { await operation(current) }
    catch (error) {
      if (current === documents.version.current && !isCancelled(error)) setError(requestError(error).message)
    } finally {
      if (current === documents.version.current) setBusy('')
    }
  }
  const openEditor = (quotes: string[]) => {
    if (!result) return
    const target = sourceBullet(result.sourceResume, quotes)
    const draft = proposed !== result.bullets.find(b => b.line === line)?.original &&
      proposed !== result.proposals.find(p => p.line === line)?.proposed
    const bullet = result.bullets.find(b => b.line === target)
    if (template === 'original' && bullet && !draft && line !== target) {
      changeDraft()
      setLine(bullet.line)
      setProposed(edits.find(edit => edit.line === target)?.proposed ?? bullet.original)
    }
    const field = document.getElementById(bullet && !draft ? 'guest-proposed-wording' : 'guest-source') ?? document.getElementById('guest-editor')
    field?.focus({ preventScroll: true })
    field?.scrollIntoView({ block: 'center' })
  }
  const selectBullet = (bullet: { line: number; original: string }, data = result) => {
    setLine(bullet.line); setProposed(data?.proposals.find(p => p.line === bullet.line)?.proposed ?? bullet.original); setVerdict(null)
  }
  const analyze = async (nextEdits = edits, nextTemplate = template, explicit = false) => {
    if (!privacy.accepted()) {
      const version = documents.version.current
      if (!await privacy.confirm('process') || version !== documents.version.current) return
    }
    await runDocument('Checking evidence', async current => {
      const revision = { resume, jobDescription: job, edits: nextEdits, template: nextTemplate, confirmResume: confirmed }
      const data = await post<Result>('/api/workspace/analyze', revision)
      if (current !== documents.version.current) return
      if (!data?.sourceResume?.trim() || !data.resume?.trim() || !Array.isArray(data.requirements?.items) ||
          !Array.isArray(data.proposals) || !Array.isArray(data.bullets) || !Array.isArray(data.templates) || !Array.isArray(data.warnings)) {
        throw new Error('The analysis was incomplete. Please retry.')
      }
      resetFeedback(); setVerdict(null); setInputWarning('')
      if (explicit) setFinalView(false)
      setRevisionId(id => id + 1)
      setReviewed({ result: data, revision: { ...revision, resume: data.sourceResume } })
      setResume(data.sourceResume)
      if (data.bullets.length) selectBullet(data.bullets[0], data)
      else { setLine(0); setProposed('') }
      if (nextEdits.length) sampleLoaded.current = false
      const sample = caps?.ai_demo !== false && sampleLoaded.current && data.resume === demo.resume && job === demo.jd
      if (explicit && (!caps || caps.ai_review || data.documentPrivacy?.maskedToken || (sample && caps.ai_demo))) {
        void automatic.run({
          resume: data.resume, job, sample, preview: data.documentPrivacy,
          review: setReview,
          rewrite: batch => {
            setAiSuggestions(batch.proposals.filter(edit => data.bullets.some(b => b.line === edit.line && b.original === edit.original)))
            setAiAdvisory(batch.advisory ?? [])
          },
        })
      }
      setNotice(nextEdits.length ? 'Accepted changes applied and reanalyzed. Coverage may stay the same.' : 'Evidence is ready. Select a bullet and try an edit.')
      requestAnimationFrame(() => {
        if (documents.version.current === current) output.current?.scrollIntoView({ block: 'start' })
      })
    })
  }
  const extract = async (file: File) => {
    if (upload.current) upload.current.value = ''
    setPassword('')
    const problem = pdfProblem(file)
    if (problem) { setError(problem); return }
    const version = documents.version.current
    if (!await privacy.confirm('extract') || version !== documents.version.current) return
    await runDocument('Reading PDF', async current => {
      const form = new FormData()
      form.append('file', file)
      if (!publicDeployment) form.append('pdfPassword', password)
      const { response, data } = await documents.upload<{ text: string; detail?: string }>('/api/workspace/extract', form, privacy.headers(), (sent, total) => {
        if (current === documents.version.current) setBusy(total && sent < total ? `Uploading PDF · ${Math.round(sent / total * 100)}%` : 'Reading PDF')
      })
      if (current !== documents.version.current) return
      if (!response.ok || typeof data?.text !== 'string' || !data.text.trim() || data.text.length > 50000) {
        throw new Error(typeof data?.detail === 'string' ? data.detail : 'The PDF did not return usable text. Try another file or paste the text.')
      }
      clearResults()
      setResume(data.text)
      setNotice('Review the extracted reading order and details before analyzing.')
    })
  }
  const audit = async () => {
    if (!result) return
    setVerdict(null)
    await runDocument('Checking edit', async current => {
      const data = await post<Verdict>('/api/workspace/audit', { resume: result.resume, jobDescription: job,
        edit: { line, original: result.bullets.find(b => b.line === line)?.original, proposed } })
      if (current !== documents.version.current) return
      if (!Array.isArray(data?.changes)) throw new Error('The edit check was incomplete. Please retry.')
      setVerdict(data)
    })
  }
  const accept = () => {
    if (!verdict?.can_apply || !result) return
    analyze([...edits.filter(e => e.line !== line), { line, original: result.sourceResume.split('\n')[line - 1], proposed }])
  }
  const getAI = async () => {
    if (aiBusy || !result) return
    feedback.cancel()
    const current = feedback.version.current
    setAiBusy(true); setAiError('')
    try {
      setTip('')
      const data = await post<{ text: string }>('/api/workspace/tips', { topic }, 'tips')
      if (current === feedback.version.current) setTip(data.text)
    }
    catch (e) { if (current === feedback.version.current && !isCancelled(e)) setAiError(requestError(e).message) }
    finally { if (current === feedback.version.current) setAiBusy(false) }
  }
  return <div className="min-h-screen bg-white text-neutral-900">
    <header className="premium-header"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-8">
      <a href="/" className="flex items-center gap-2 text-lg font-semibold"><FileText className="h-5 w-5" />CareerLens</a><button onClick={clearSession} className={secondary}><RotateCcw className="h-4 w-4" />Clear session</button>
    </div></header>
    <main className="mx-auto max-w-6xl space-y-8 px-5 py-10 sm:px-8 sm:py-14">
      <DocumentPrivacyNotice hosted={publicDeployment} />
      <section className="max-w-3xl space-y-4"><h1 className="theme-page-title text-3xl font-semibold tracking-tight sm:text-5xl">Make your experience clear.<br className="hidden sm:block" /> Keep the facts intact.</h1><p className="text-base leading-relaxed text-neutral-600 sm:text-lg">Compare your résumé with a job, inspect the evidence, and check an edit before it reaches your PDF.</p>
        <div className="flex items-start gap-2 text-sm leading-relaxed text-neutral-600"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" /><p>No account or saved history. Documents are processed on this server. Work stays in this tab until you clear or reload; download before leaving. <a href="/privacy" target="_blank" rel="noopener noreferrer" className="underline">Privacy and AI</a></p></div></section>
      <div className="flex flex-wrap gap-3"><button className={secondary} onClick={() => { clearSession(); sampleLoaded.current = true; setResume(demo.resume); setJob(demo.jd); setNotice('Fictional SQL example loaded.') }}>Try the SQL example<ArrowRight className="h-4 w-4" /></button><button className={secondary} onClick={() => { clearSession(); setResume('Asha Rao\nExperience\n- Assisted with patient scheduling for 6 clinics.\nSkills\nExcel'); setJob('Clinic administrator\nRequired: Excel and patient scheduling.'); setNotice('Fictional clinic example loaded.') }}>Try a clinic example</button></div>
      <section className={surface} aria-label="Your documents"><div className="grid gap-6 md:grid-cols-2"><div className="min-w-0 space-y-3"><label htmlFor="resume" className="block font-medium">Your résumé</label><textarea id="resume" className={`${field} h-64 resize-y`} maxLength={50000} value={resume} onChange={e => { clearResults(); setResume(e.target.value) }} placeholder="Paste your résumé or extract a PDF below." />
        <details className="text-sm"><DisclosureSummary className="cursor-pointer underline underline-offset-4">Extract text from a PDF</DisclosureSummary><div className="mt-3 space-y-3"><p className="text-neutral-500">Readable PDFs up to 5 MB. Review extracted text before analysis. Scanned pages are detected and read automatically.</p>{!publicDeployment && <label className="block">PDF password, if needed<input type="password" autoComplete="off" maxLength={200} className={`${field} mt-1`} value={password} onChange={e => setPassword(e.target.value)} /></label>}<input ref={upload} aria-label="Upload PDF résumé" type="file" accept=".pdf,application/pdf" disabled={!!busy} className="block w-full text-sm" onChange={e => { const file = e.target.files?.[0]; if (file) extract(file) }} /></div></details>
      </div><div className="min-w-0 space-y-3"><label htmlFor="job" className="block font-medium">Target job description</label><textarea id="job" className={`${field} h-64 resize-y`} maxLength={50000} value={job} onChange={e => { clearResults(); setJob(e.target.value) }} placeholder="Paste the requirements for your target role." /><p className="text-sm text-neutral-500">A job requirement can reveal a gap. It cannot establish experience missing from your résumé.</p></div></div>
        {inputWarning && <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm"><p>{inputWarning}</p><label className="mt-3 flex gap-2"><input type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} />I reviewed this text and want to analyze it as a résumé.</label></div>}
        <button className={`${primary} mt-5`} disabled={!!busy || !resume.trim() || !job.trim()} onClick={() => analyze(edits, template, true)}>Analyze and review evidence<ArrowRight className="h-4 w-4" /></button>
      </section>
      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900">{error}</p>}{busy ? <RequestProgress label={busy} onCancel={stopDocument} skeleton={!result && busy === 'Checking evidence'} /> : <p role="status" aria-live="polite" className="text-sm text-neutral-600">{notice}</p>}
      {result && <div ref={output} className="scroll-mt-5 space-y-6">
        <div hidden={finalView} className="space-y-6">
        {automatic.progress}
        {result.warnings.filter(w => !/^This (?:is|measures) recognized-skill coverage/.test(w)).map((warning, i) => <p key={i} className="text-xs text-neutral-500">{warning}</p>)}
        {result.evidence_summary && result.qualification_summary ? <ResultsOverview key={revisionId} data={result} guest preview={previewResume}
          score={result.coverage} job={job} reviewed={result.resume} proposals={result.proposals} onEdit={openEditor} /> : (
          <section className={surface}><h2 className="text-xl font-semibold">What does the source support?</h2><p className="mt-2 text-sm text-neutral-500">Open a requirement to compare the job wording with the exact résumé evidence.</p><div className="mt-5 divide-y divide-neutral-200">{result.requirements.items.map((item, i) => <details key={i} className="py-4"><DisclosureSummary className="cursor-pointer text-sm font-medium">{item.requirement}<span className="ml-3 inline-block rounded bg-neutral-100 px-2 py-1 text-xs font-normal">{item.status.replaceAll('_', ' ')}</span></DisclosureSummary><p className="mt-3 text-sm text-neutral-600">Job: {item.job_quote}</p>{item.evidence.length ? item.evidence.map((quote, q) => <blockquote key={q} className="theme-evidence mt-3 border-l-2 border-neutral-400 pl-4 text-sm">{quote}</blockquote>) : <p className="mt-3 text-sm">No supporting passage found by the current rules.</p>}<p className="mt-3 text-xs text-neutral-500">{item.note}</p></details>)}</div></section>
        )}
          {(aiSuggestions.length > 0 || aiAdvisory.length > 0) && <div className={surface}><h2 className="mb-4 text-xl font-semibold">Suggested edits</h2>
            {template !== 'original' && <p className="text-xs">Choose the original section order to check suggested wording against its source line.</p>}
            {aiSuggestions.map(edit => <div key={edit.line} className="theme-evidence space-y-1 p-3 text-sm">
              <WordComparison original={edit.original} proposed={edit.proposed} label="Suggestion" />
              <button className={secondary} disabled={!!busy || template !== 'original'} onClick={() => { changeDraft(); setLine(edit.line); setProposed(edit.proposed); document.getElementById('guest-proposed-wording')?.focus() }}>Check wording against source</button>
            </div>)}
            {aiAdvisory.map(edit => <div key={edit.line} className="mt-3 text-sm"><p>Needs human review</p><WordComparison original={edit.original} proposed={edit.proposed} label="Suggestion" /></div>)}
          </div>}
        <section id="guest-editor" tabIndex={-1} className={surface}><h2 className="text-xl font-semibold">Try an edit. Check what changed.</h2><p className="mt-2 text-sm text-neutral-500">Try changing the number or the responsibility. Supported transformations preserve the remaining source text exactly.</p>
          {result.bullets.length > 0 && template === 'original' ? <div className="mt-5 space-y-4"><label className="theme-form-field block text-sm font-medium">Source bullet<ThemedSelect id="guest-source" aria-label="Source bullet" className={`${field} mt-2`} value={line} disabled={!!busy} onValueChange={value => { const b = result.bullets.find(b => b.line === Number(value)); if (b) { selectBullet(b) } }}>{result.bullets.map(b => <option key={b.line} value={b.line}>Line {b.line}: {b.original.slice(0, 90)}</option>)}</ThemedSelect></label><blockquote className="theme-evidence whitespace-pre-wrap break-words rounded-lg bg-neutral-50 p-4 text-sm">{result.bullets.find(b => b.line === line)?.original}</blockquote><label className="block text-sm font-medium">Proposed wording<textarea id="guest-proposed-wording" className={`${field} mt-2 min-h-24`} maxLength={2000} value={proposed} onChange={e => { changeDraft(); setProposed(e.target.value) }} /></label><button className={primary} disabled={!!busy || !proposed.trim()} onClick={audit}>Check this edit</button>
            {verdict && <div className={`space-y-3 rounded-lg border p-4 ${verdict.status === 'approved' ? 'border-green-300 bg-green-50' : verdict.status === 'blocked' ? 'border-red-200 bg-red-50' : 'border-amber-300 bg-amber-50'}`} role="status"><h3 className="font-semibold">{verdict.status === 'approved' ? 'Supported wording' : verdict.status === 'blocked' ? 'Source facts changed' : 'Needs review'}</h3><WordComparison original={result.bullets.find(b => b.line === line)?.original ?? ''} proposed={proposed} /><p className="text-sm">{verdict.reason}</p>{verdict.changes.map(c => <p key={c.kind} className="text-sm"><strong className="capitalize">{c.kind}</strong>: {c.before.join(', ') || 'absent'} → {c.after.join(', ') || 'absent'}</p>)}<p className="text-xs text-neutral-600">{verdict.limit}</p>{verdict.can_apply ? <button className={primary} disabled={!!busy} onClick={accept}>Accept edit and reanalyze</button> : <button className={secondary} onClick={() => { setProposed(verdict.alternative); setVerdict(null) }}>Use source-preserving alternative</button>} <button className={secondary} disabled={!!busy} onClick={() => { changeDraft(); setProposed(result.bullets.find(b => b.line === line)?.original ?? '') }}>Reject edit</button></div>}
          </div> : <p className="mt-4 text-sm">{template !== 'original' ? 'Return to the original section order to edit individual bullets.' : 'No bullet lines found. Use an existing bullet beginning with a dash to review its wording.'}</p>}
          {edits.length > 0 && <button onClick={() => analyze([], 'original')} disabled={!!busy} className={`${secondary} mt-5`}>Undo all accepted edits</button>}
        </section>
        <RevisionComparison source={result.sourceResume} reviewed={result.resume} edits={edits} disabled={!!busy}
          order={template === 'original' ? 'Original section order' : result.templates.find(item => item.id === template)?.label ?? template}
          onUndo={edit => analyze(edits.filter(item => item.line !== edit.line))} />
        <section className="grid gap-5 md:grid-cols-2"><div className={surface}><h2 className="font-semibold">Recognized skill coverage</h2><p className="my-3 text-3xl font-semibold">{result.coverage === null ? '—' : `${result.coverage}%`}</p><p className="text-sm text-neutral-500">Share of recognized job skills found in the résumé. A clearer sentence may leave coverage unchanged. This is not a hiring probability.</p></div><div className={surface}><h2 className="font-semibold">Optional writing guidance</h2><p className="mt-2 text-sm text-neutral-500">Gemini receives a fixed general topic only. Your documents and edits are excluded. Tips cannot approve edits or change coverage.</p><ThemedSelect aria-label="Writing topic" className={`${field} my-3`} value={topic} disabled={aiBusy} onValueChange={value => { setTip(''); setTopic(value) }}><option value="evidence">Describe demonstrated skills</option><option value="supporting-role">Describe a supporting role</option><option value="metrics">Keep metrics accurate</option></ThemedSelect><button className={secondary} onClick={() => getAI()} disabled={!caps?.tips || aiBusy}>Get general AI tips</button>{!caps?.tips && <p className="mt-2 text-xs text-neutral-500">AI tips are disabled on this installation. Evidence checks and export remain available.</p>}
          {aiBusy && <RequestProgress skeleton={false} label="Optional feedback is running. Editing and export remain available." onCancel={() => {
            feedback.cancel(); setAiBusy(false); setAiError('Stopped waiting. Server processing may still finish.')
          }} />}{aiError && <p role="alert" className="mt-3 text-sm">{aiError} You can retry.</p>}{tip && <p className="mt-4 whitespace-pre-wrap text-sm">{tip}</p>}{review?.reviewers?.map((r, i) => <div key={i} className="mt-4 text-sm"><h3 className="font-medium">{r.persona}</h3>{r.recommendations.map((text, j) => <p className="mt-2" key={j}>{text}</p>)}</div>)}</div></section>
        <button className="metallic-button px-5 py-3" onClick={previewResume}>Preview and export</button>
        </div>
        <section id="guest-final" hidden={!finalView} className={surface}><button className="block mb-4" onClick={() => { setFinalView(false); requestAnimationFrame(() => output.current?.scrollIntoView()) }}>← Back to Results</button><h2 className="text-xl font-semibold mb-4">Your reviewed résumé</h2>
          {reviewed && <PdfStudio revision={reviewed.revision} endpoint="/api/workspace/export" headers={privacy.headers}
            disabled={!!busy} appearance={appearance} onChange={setAppearance} downloadLabel="Download validated PDF"
            pending={template === 'original' && !!line && proposed !== result.bullets.find(b => b.line === line)?.original
              && !edits.some(edit => edit.line === line && edit.proposed === proposed)} active={finalView} text={result.resume} onEdit={() => { setFinalView(false); requestAnimationFrame(() => openEditor([])) }} order={<label className="theme-form-field mt-5 block max-w-sm text-sm">Section order<ThemedSelect aria-label="Section template" value={template} disabled={!!busy} onValueChange={value => analyze(edits, value)} className={`${field} mt-2`}>{result.templates.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}</ThemedSelect></label>} />}
        </section>
      </div>}
    {caps?.ai_demo && <p><a href="/ai-demo" target="_blank" rel="noopener noreferrer" className="underline">Try AI with a fictional sample</a></p>}
    </main><footer className="border-t border-neutral-200 px-5 py-6 text-center text-xs text-neutral-500">CareerLens · Evidence rules support every core step. Optional AI feedback is advisory.{caps && !caps.public && <a className="ml-3 underline" href="/local">Open research tools</a>}</footer>
    {privacy.dialog}
  </div>
}
