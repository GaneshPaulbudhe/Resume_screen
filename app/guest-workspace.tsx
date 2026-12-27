'use client'
import { usePrivateRequests } from '../lib/use-private-requests'
import { checkPermission } from '@/lib/use-private-requests'
import { DocumentPrivacyNotice, usePrivacyConfirmation } from '@/components/privacy-confirmation'
import { ThemedSelect } from '@/components/ui/themed-select'
import { DisclosureSummary } from '@/components/ui/disclosure-summary'
import { requestError } from '../lib/request-errors'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Download, FileText, RotateCcw, ShieldCheck } from 'lucide-react'
import demo from '../data/edit_demo.json'

type Edit = { line: number; original: string; proposed: string }
type Result = { resume: string; sourceResume: string; coverage: number | null; requirements: { items: { requirement: string; status: string; evidence: string[]; job_quote: string; note: string }[] };
  proposals: Edit[]; bullets: { line: number; original: string }[]; warnings: string[]; templates: { id: string; label: string }[] }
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
  const [result, setResult] = useState<Result | null>(null), [edits, setEdits] = useState<Edit[]>([])
  const [template, setTemplate] = useState('original'), [line, setLine] = useState(0), [proposed, setProposed] = useState('')
  const [verdict, setVerdict] = useState<Verdict | null>(null), [busy, setBusy] = useState('')
  const [error, setError] = useState(''), [notice, setNotice] = useState(''), [confirmed, setConfirmed] = useState(false)
  const [inputWarning, setInputWarning] = useState(''), [caps, setCaps] = useState<Caps | null>(null)
  const [topic, setTopic] = useState('evidence'), [tip, setTip] = useState(''), [review, setReview] = useState<Review | null>(null)
  const [aiSuggestions, setAiSuggestions] = useState<Edit[]>([])
  const [aiAdvisory, setAiAdvisory] = useState<Edit[]>([])
  const [aiBusy, setAiBusy] = useState(false), [aiError, setAiError] = useState('')
  const epoch = useRef(0), requests = useRef(new Set<AbortController>())
  const upload = useRef<HTMLInputElement>(null), output = useRef<HTMLDivElement>(null)
  const uploads = usePrivateRequests()
  const privacy = usePrivacyConfirmation(publicDeployment)
  useEffect(() => {
    const controller = new AbortController(), pending = requests.current
    const restore = (event: PageTransitionEvent) => { if (event.persisted) window.location.reload() }
    window.addEventListener('pageshow', restore)
    fetch('/api/workspace/capabilities', { signal: controller.signal, cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(setCaps).catch(() => {})
    return () => { window.removeEventListener('pageshow', restore); controller.abort(); pending.forEach(c => c.abort()) }
  }, [])
  const invalidate = () => {
    privacy.cancel()
    uploads.cancel()
    epoch.current++; requests.current.forEach(c => c.abort()); requests.current.clear()
    setBusy(''); setAiBusy(false); setAiSuggestions([]); setAiAdvisory([]); setReview(null); setTip(''); setAiError(''); setVerdict(null)
  }
  const clearResults = () => {
    invalidate(); setResult(null); setEdits([]); setTemplate('original'); setLine(0); setProposed('')
    setError(''); setInputWarning(''); setConfirmed(false); setNotice('')
  }
  const clearSession = () => {
    privacy.withdraw()
    clearResults(); setResume(''); setJob(''); setPassword(''); if (upload.current) upload.current.value = ''
    setNotice('Session cleared. Start again or load a fictional example.')
  }
  const payload = () => ({ resume, jobDescription: job, edits, template, confirmResume: confirmed })
  const request = async (path: string, body: object | FormData, timeout = 180000) => {
    if (body instanceof FormData) {
      const current = epoch.current
      const { response, data } = await uploads.upload<{ text: string; detail?: string }>(`/api/workspace/${path}`, body, privacy.headers(), (sent, total) => setBusy(total && sent < total ? `Uploading PDF · ${Math.round(sent / total * 100)}%` : 'Reading PDF'))
      if (current !== epoch.current) throw new DOMException('Cancelled', 'AbortError')
      if (!response.ok) throw new Error(data.detail || 'PDF could not be read. Try a smaller PDF or paste text.')
      return data
    }
    const controller = new AbortController(), current = epoch.current
    requests.current.add(controller)
    try {
      const permission = path === 'tips' ? {} : privacy.headers()
      const response = await fetch(`/api/workspace/${path}`, { method: 'POST', cache: 'no-store',
        ...(body instanceof FormData ? { body } : { headers: { 'Content-Type': 'application/json', ...permission, ...(path === 'review' ? { 'X-CareerLens-Action': 'review' } : {}) }, body: JSON.stringify(body) }),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(timeout)]) })
      if (current !== epoch.current) throw new DOMException('Outdated response', 'AbortError')
      checkPermission(response.status, permission)
      if (!response.ok) {
        const data = await response.json().catch(() => null)
        if (data?.detail?.code === 'review_resume_input') { setInputWarning(data.detail.message); throw new Error('Review the input warning before continuing.') }
        throw new Error(typeof data?.detail === 'string' ? data.detail : `Request failed (${response.status}). Check inputs or retry.`)
      }
      const data = path === 'export' ? await response.blob() : await response.json().catch(() => { throw new Error('The response was interrupted. Your inputs are still here. Please retry.') })
      if (current !== epoch.current) throw new DOMException('Outdated response', 'AbortError')
      return data
    } finally { requests.current.delete(controller) }
  }
  const failed = (e: unknown) => { if (!(e instanceof DOMException && e.name === 'AbortError')) setError(requestError(e).message) }
  const selectBullet = (bullet: { line: number; original: string }, data = result) => {
    setLine(bullet.line); setProposed(data?.proposals.find(p => p.line === bullet.line)?.proposed ?? bullet.original); setVerdict(null)
  }
  const analyze = async (nextEdits = edits, nextTemplate = template) => {
    if (!privacy.accepted()) {
      const version = epoch.current
      if (!await privacy.confirm('process') || version !== epoch.current) return
    }
    invalidate(); const current = epoch.current; setError(''); setBusy('Checking evidence'); setInputWarning('')
    try {
      const data: Result = await request('analyze', { ...payload(), edits: nextEdits, template: nextTemplate })
      setResult(data); setResume(data.sourceResume); setEdits(nextEdits); setTemplate(nextTemplate); if (data.bullets.length) selectBullet(data.bullets[0], data)
      setNotice(nextEdits.length ? 'Accepted changes applied and reanalyzed. Coverage may stay the same.' : 'Evidence is ready. Select a bullet and try an edit.')
      setTimeout(() => { if (epoch.current === current) output.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, 50)
    } catch (e) { failed(e) } finally { if (epoch.current === current) setBusy('') }
  }
  const extract = async (file: File) => {
    const version = epoch.current
    if (!await privacy.confirm('extract') || version !== epoch.current) {
      if (upload.current) upload.current.value = ''
      return
    }
    clearResults(); const current = epoch.current; setResume(''); setBusy('Reading PDF')
    const form = new FormData(); form.append('file', file)
    if (!publicDeployment) form.append('pdfPassword', password)
    setPassword('')
    if (upload.current) upload.current.value = ''
    try { const data = await request('extract', form); setResume(data.text); setNotice('Review the extracted reading order and details before analyzing.') }
    catch (e) { failed(e) } finally { if (current === epoch.current) setBusy('') }
  }
  const audit = async () => {
    if (!result) return; setError(''); setVerdict(null); setBusy('Checking edit'); const current = epoch.current
    try { setVerdict(await request('audit', { resume: result.resume, jobDescription: job,
      edit: { line, original: result.bullets.find(b => b.line === line)?.original, proposed } })) }
    catch (e) { failed(e) } finally { if (current === epoch.current) setBusy('') }
  }
  const accept = () => {
    if (!verdict?.can_apply || !result) return
    analyze([...edits.filter(e => e.line !== line), { line, original: resume.split('\n')[line - 1], proposed }])
  }
  const download = async () => {
    setError(''); setBusy('Preparing PDF'); const current = epoch.current
    try { const blob = await request('export', payload()), url = URL.createObjectURL(blob)
      const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'careerlens-resume.pdf'; anchor.click()
      URL.revokeObjectURL(url); setNotice('PDF downloaded from the server-validated revision.') }
    catch (e) { failed(e) } finally { if (current === epoch.current) setBusy('') }
  }
  const getAI = async (operation: 'tips' | 'review' | 'rewrite' = 'tips') => {
    if (operation !== 'tips') {
      const version = epoch.current
      if (!await privacy.confirm(operation) || version !== epoch.current) return
    }
    setAiBusy(true); setAiError(''); const current = epoch.current
    try {
      if (operation === 'review') setReview(await request('review', { resume: result?.resume, jobDescription: job }, 630000))
      else if (operation === 'rewrite' && result) {
        const response = await uploads.json<{ proposals: Edit[]; advisory?: Edit[]; detail?: string }>('/api/rewrite-proposals', {
          method: 'POST', headers: { 'Content-Type': 'application/json', ...privacy.headers(), 'X-CareerLens-Action': 'rewrite' }, body: JSON.stringify({ resume: result.sourceResume, jobDescription: job }),
        }, 630000)
        if (!response.response.ok) throw new Error(response.data.detail || 'AI suggestions unavailable.')
        if (current === epoch.current) {
          setAiSuggestions(response.data.proposals.filter(edit => result.bullets.some(bullet => bullet.line === edit.line && bullet.original === edit.original)))
          setAiAdvisory(response.data.advisory ?? [])
        }
      } else setTip((await request('tips', { topic }, 25000)).text)
    }
    catch (e) { if (current === epoch.current && !(e instanceof DOMException && e.name === 'AbortError')) setAiError(e instanceof Error ? e.message : 'Optional feedback unavailable.') }
    finally { if (current === epoch.current) setAiBusy(false) }
  }
  return <div className="min-h-screen bg-white text-neutral-900">
    <header className="premium-header"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-8">
      <a href="/" className="flex items-center gap-2 text-lg font-semibold"><FileText className="h-5 w-5" />CareerLens</a><button onClick={clearSession} className={secondary}><RotateCcw className="h-4 w-4" />Clear session</button>
    </div></header>
    <main className="mx-auto max-w-6xl space-y-8 px-5 py-10 sm:px-8 sm:py-14">
      <DocumentPrivacyNotice hosted={publicDeployment} />
      <section className="max-w-3xl space-y-4"><h1 className="theme-page-title text-3xl font-semibold tracking-tight sm:text-5xl">Make your experience clear.<br className="hidden sm:block" /> Keep the facts intact.</h1><p className="text-base leading-relaxed text-neutral-600 sm:text-lg">Compare your résumé with a job, inspect the evidence, and check an edit before it reaches your PDF.</p>
        <div className="flex items-start gap-2 text-sm leading-relaxed text-neutral-600"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" /><p>No account or saved history. Documents are processed on this server. Work stays in this tab until you clear or reload; download before leaving. <a href="/privacy" target="_blank" rel="noopener noreferrer" className="underline">Privacy and AI</a></p></div></section>
      <div className="flex flex-wrap gap-3"><button className={secondary} onClick={() => { clearSession(); setResume(demo.resume); setJob(demo.jd); setNotice('Fictional SQL example loaded.') }}>Try the SQL example<ArrowRight className="h-4 w-4" /></button><button className={secondary} onClick={() => { clearSession(); setResume('Asha Rao\nExperience\n- Assisted with patient scheduling for 6 clinics.\nSkills\nExcel'); setJob('Clinic administrator\nRequired: Excel and patient scheduling.'); setNotice('Fictional clinic example loaded.') }}>Try a clinic example</button></div>
      <section className={surface} aria-label="Your documents"><div className="grid gap-6 md:grid-cols-2"><div className="min-w-0 space-y-3"><label htmlFor="resume" className="block font-medium">Your résumé</label><textarea id="resume" className={`${field} h-64 resize-y`} maxLength={50000} value={resume} onChange={e => { clearResults(); setResume(e.target.value) }} placeholder="Paste your résumé or extract a PDF below." />
        <details className="text-sm"><DisclosureSummary className="cursor-pointer underline underline-offset-4">Extract text from a PDF</DisclosureSummary><div className="mt-3 space-y-3"><p className="text-neutral-500">Readable PDFs up to 5 MB. Review extracted text before analysis. Scanned pages are detected and read automatically.</p>{!publicDeployment && <label className="block">PDF password, if needed<input type="password" autoComplete="off" maxLength={200} className={`${field} mt-1`} value={password} onChange={e => setPassword(e.target.value)} /></label>}<input ref={upload} aria-label="Upload PDF résumé" type="file" accept=".pdf,application/pdf" disabled={!!busy} className="block w-full text-sm" onChange={e => { const file = e.target.files?.[0]; if (file) extract(file) }} /></div></details>
      </div><div className="min-w-0 space-y-3"><label htmlFor="job" className="block font-medium">Target job description</label><textarea id="job" className={`${field} h-64 resize-y`} maxLength={50000} value={job} onChange={e => { clearResults(); setJob(e.target.value) }} placeholder="Paste the requirements for your target role." /><p className="text-sm text-neutral-500">A job requirement can reveal a gap. It cannot establish experience missing from your résumé.</p></div></div>
        {inputWarning && <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm"><p>{inputWarning}</p><label className="mt-3 flex gap-2"><input type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} />I reviewed this text and want to analyze it as a résumé.</label></div>}
        <button className={`${primary} mt-5`} disabled={!!busy || !resume.trim() || !job.trim()} onClick={() => analyze()}>Analyze and review evidence<ArrowRight className="h-4 w-4" /></button>
      </section>
      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900">{error}</p>}<p role="status" aria-live="polite" className="text-sm text-neutral-600">{busy || notice}</p>
      {result && <div ref={output} className="scroll-mt-5 space-y-6">
        <section className={surface}><h2 className="text-xl font-semibold">What does the source support?</h2><p className="mt-2 text-sm text-neutral-500">Open a requirement to compare the job wording with the exact résumé evidence.</p><div className="mt-5 divide-y divide-neutral-200">{result.requirements.items.map((item, i) => <details key={i} className="py-4"><DisclosureSummary className="cursor-pointer text-sm font-medium">{item.requirement}<span className="ml-3 inline-block rounded bg-neutral-100 px-2 py-1 text-xs font-normal">{item.status.replaceAll('_', ' ')}</span></DisclosureSummary><p className="mt-3 text-sm text-neutral-600">Job: {item.job_quote}</p>{item.evidence.length ? item.evidence.map((quote, q) => <blockquote key={q} className="theme-evidence mt-3 border-l-2 border-neutral-400 pl-4 text-sm">{quote}</blockquote>) : <p className="mt-3 text-sm">No supporting passage found by the current rules.</p>}<p className="mt-3 text-xs text-neutral-500">{item.note}</p></details>)}</div></section>
        <section className={surface}><h2 className="text-xl font-semibold">Try an edit. Check what changed.</h2><p className="mt-2 text-sm text-neutral-500">Try changing the number or the responsibility. Supported transformations preserve the remaining source text exactly.</p>
          {result.bullets.length > 0 && template === 'original' ? <div className="mt-5 space-y-4"><label className="theme-form-field block text-sm font-medium">Source bullet<ThemedSelect aria-label="Source bullet" className={`${field} mt-2`} value={line} disabled={!!busy} onValueChange={value => { const b = result.bullets.find(b => b.line === Number(value)); if (b) { invalidate(); selectBullet(b) } }}>{result.bullets.map(b => <option key={b.line} value={b.line}>Line {b.line}: {b.original.slice(0, 90)}</option>)}</ThemedSelect></label><blockquote className="theme-evidence whitespace-pre-wrap break-words rounded-lg bg-neutral-50 p-4 text-sm">{result.bullets.find(b => b.line === line)?.original}</blockquote><label className="block text-sm font-medium">Proposed wording<textarea id="guest-proposed-wording" className={`${field} mt-2 min-h-24`} maxLength={2000} value={proposed} onChange={e => { invalidate(); setProposed(e.target.value) }} /></label><button className={primary} disabled={!!busy || !proposed.trim()} onClick={audit}>Check this edit</button>
            {verdict && <div className={`space-y-3 rounded-lg border p-4 ${verdict.status === 'approved' ? 'border-green-300 bg-green-50' : verdict.status === 'blocked' ? 'border-red-200 bg-red-50' : 'border-amber-300 bg-amber-50'}`} role="status"><h3 className="font-semibold">{verdict.status === 'approved' ? 'Supported wording' : verdict.status === 'blocked' ? 'Source facts changed' : 'Needs review'}</h3><p className="text-sm">{verdict.reason}</p>{verdict.changes.map(c => <p key={c.kind} className="text-sm"><strong className="capitalize">{c.kind}</strong>: {c.before.join(', ') || 'absent'} → {c.after.join(', ') || 'absent'}</p>)}<p className="text-xs text-neutral-600">{verdict.limit}</p>{verdict.can_apply ? <button className={primary} disabled={!!busy} onClick={accept}>Accept edit and reanalyze</button> : <button className={secondary} onClick={() => { setProposed(verdict.alternative); setVerdict(null) }}>Use source-preserving alternative</button>}</div>}
          </div> : <p className="mt-4 text-sm">{template !== 'original' ? 'Return to the original section order to edit individual bullets.' : 'No bullet lines found. Use an existing bullet beginning with a dash to review its wording.'}</p>}
          {edits.length > 0 && <button onClick={() => analyze([], 'original')} disabled={!!busy} className={`${secondary} mt-5`}>Undo all accepted edits</button>}
        </section>
        <section className={surface}><div className="flex flex-wrap items-center justify-between gap-4"><h2 className="text-xl font-semibold">Your reviewed résumé</h2><button className={primary} onClick={download} disabled={!!busy}><Download className="h-4 w-4" />Download validated PDF</button></div><label className="theme-form-field mt-5 block max-w-sm text-sm">Section order<ThemedSelect aria-label="Section template" value={template} disabled={!!busy} onValueChange={value => analyze(edits, value)} className={`${field} mt-2`}>{result.templates.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}</ThemedSelect></label><pre className="theme-inset mt-5 whitespace-pre-wrap break-words rounded-lg bg-neutral-50 p-4 text-sm leading-relaxed">{result.resume}</pre><p className="mt-4 text-xs text-neutral-500">Export rechecks selected edits against the original source on the server. It cannot establish that the original claims happened.</p></section>
        <section className="grid gap-5 md:grid-cols-2"><div className={surface}><h2 className="font-semibold">Recognized skill coverage</h2><p className="my-3 text-3xl font-semibold">{result.coverage === null ? '—' : `${result.coverage}%`}</p><p className="text-sm text-neutral-500">Share of recognized job skills found in the résumé. A clearer sentence may leave coverage unchanged. This is not a hiring probability.</p></div><div className={surface}><h2 className="font-semibold">Optional writing guidance</h2><p className="mt-2 text-sm text-neutral-500">Gemini receives a fixed general topic only. Your documents and edits are excluded. Tips cannot approve edits or change coverage.</p><ThemedSelect aria-label="Writing topic" className={`${field} my-3`} value={topic} onValueChange={value => { invalidate(); setTopic(value) }}><option value="evidence">Describe demonstrated skills</option><option value="supporting-role">Describe a supporting role</option><option value="metrics">Keep metrics accurate</option></ThemedSelect><button className={secondary} onClick={() => getAI()} disabled={!caps?.tips || aiBusy}>Get general AI tips</button>{!caps?.tips && <p className="mt-2 text-xs text-neutral-500">AI tips are disabled on this installation. Evidence checks and export remain available.</p>}
          {caps?.ai_review && <div className="mt-5 space-y-3 border-t border-neutral-200 pt-4">
            <p className="text-sm text-neutral-500">These actions send the résumé and job description to CareerLens’s AI service. <a href="/privacy" target="_blank" rel="noopener noreferrer" className="underline">Privacy and AI</a></p>
            <div className="flex flex-wrap gap-2"><button className={secondary} disabled={aiBusy} onClick={() => getAI('review')}>Request detailed AI review</button>
              <button className={secondary} disabled={aiBusy || template !== 'original'} onClick={() => getAI('rewrite')}>Generate AI suggestions</button></div>
            {template !== 'original' && <p className="text-xs">Choose the original section order to check suggested wording against its source line.</p>}
            {aiSuggestions.map(edit => <div key={edit.line} className="theme-evidence space-y-1 p-3 text-sm">
              <p>Original: {edit.original}</p><p>Suggestion: {edit.proposed}</p>
              <button className={secondary} onClick={() => { invalidate(); setLine(edit.line); setProposed(edit.proposed); document.getElementById('guest-proposed-wording')?.focus() }}>Check wording against source</button>
            </div>)}
            {aiAdvisory.map(edit => <p key={edit.line} className="text-sm">Needs human review: {edit.proposed}</p>)}
          </div>}{aiBusy && <p role="status" className="mt-3 text-sm">Optional feedback is running. Editing and export remain available.</p>}{aiError && <p role="alert" className="mt-3 text-sm">{aiError} You can retry.</p>}{tip && <p className="mt-4 whitespace-pre-wrap text-sm">{tip}</p>}{review?.reviewers?.map((r, i) => <div key={i} className="mt-4 text-sm"><h3 className="font-medium">{r.persona}</h3>{r.recommendations.map((text, j) => <p className="mt-2" key={j}>{text}</p>)}</div>)}</div></section>
        {result.warnings.map((warning, i) => <p key={i} className="text-xs text-neutral-500">{warning}</p>)}
      </div>}
    {caps?.ai_demo && <p><a href="/ai-demo" target="_blank" rel="noopener noreferrer" className="underline">Try AI with a fictional sample</a></p>}
    </main><footer className="border-t border-neutral-200 px-5 py-6 text-center text-xs text-neutral-500">CareerLens · Evidence rules support every core step. Optional AI feedback is advisory.{caps && !caps.public && <a className="ml-3 underline" href="/local">Open research tools</a>}</footer>
    {privacy.dialog}
  </div>
}
