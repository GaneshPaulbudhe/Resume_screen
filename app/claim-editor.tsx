'use client'
import editDemo from '../data/edit_demo.json'
import { WordComparison } from './revision-comparison'
import { ThemedSelect } from '@/components/ui/themed-select'
import { useImperativeHandle, useState, type Ref } from 'react'
import { usePrivateRequests, isCancelled } from '../lib/use-private-requests'

export type TypedEdit = { line: number; original: string; proposed: string }
type Verdict = { status: string; can_apply: boolean; reason: string; alternative: string; limit: string;
  changes: { kind: string; before: string[]; after: string[] }[] }

export default function ClaimEditor({ ref, guided, resume, job, headers, onAccept, disabled, onDraftChange }: {
  ref?: Ref<(line: number | null) => void>; guided?: boolean; resume: string; job: string; headers: () => Record<string, string>; onAccept: (edit: TypedEdit) => void; disabled: boolean; onDraftChange: (pending: boolean) => void
}) {
  const bullets = resume.split('\n').map((original, index) => ({ line: index + 1, original }))
    .filter(item => /^\s*[-•●▪*]\s+/.test(item.original) && item.original.length <= 2000)
  const [line, setLine] = useState(bullets[0]?.line ?? 0)
  const [proposed, setProposed] = useState(bullets[0]?.original ?? '')
  const [verdict, setVerdict] = useState<Verdict | null>(null)
  const [busy, setBusy] = useState(false), [error, setError] = useState('')
  const requests = usePrivateRequests()
  const reset = (pending = false) => { requests.cancel(); onDraftChange(pending); setVerdict(null); setBusy(false); setError('') }
  useImperativeHandle(ref, () => target => {
    const selected = bullets.find(item => item.line === target)
    if (selected && selected.line !== line) {
      reset()
      setLine(selected.line)
      setProposed(selected.original)
    }
    const field = document.getElementById(selected ? 'typed-proposal' : 'claim-source') ?? document.getElementById('claim-editor')
    field?.focus({ preventScroll: true })
    field?.scrollIntoView({ block: 'center' })
  })
  const audit = async () => {
    setBusy(true); setError(''); setVerdict(null); const version = requests.version.current
    try {
      const { response, data } = await requests.json<Verdict & { detail?: string }>('/api/workspace/audit', {
        method: 'POST', headers: { 'Content-Type': 'application/json', ...headers() },
        body: JSON.stringify({ resume, jobDescription: job, edit: { line, original: bullets.find(b => b.line === line)?.original, proposed } }) })
      if (!response.ok) throw new Error(data.detail || 'Edit check failed. Retry with the current source.')
      setVerdict(data)
    } catch (e) { if (!isCancelled(e)) setError(e instanceof Error ? e.message : 'Edit check failed.') }
    finally { if (version === requests.version.current) setBusy(false) }
  }
  return <section id="claim-editor" tabIndex={-1} className="theme-panel border border-neutral-200 rounded-lg p-5 space-y-4">
    <h3 className="font-medium">Check Your Own Edit</h3><p className="text-sm text-neutral-500">The draft starts with your original bullet. Edit it below to check numbers, responsibility, skills and qualifiers.</p>
    {bullets.length ? <><label className="theme-form-field block text-sm">Source bullet<ThemedSelect id="claim-source" aria-label="Claim source bullet" value={line} disabled={disabled} onValueChange={value => { reset(); const index = Number(value); setLine(index); setProposed(bullets.find(b => b.line === index)?.original ?? '') }} className="theme-field w-full border border-neutral-200 rounded-md p-3 mt-2">{bullets.map(b => <option key={b.line} value={b.line}>Line {b.line}: {b.original.slice(0, 100)}</option>)}</ThemedSelect></label>
      <label className="block text-sm">Your draft<textarea id="typed-proposal" aria-label="Your proposed wording" value={proposed} maxLength={2000} disabled={disabled} onChange={e => { reset(e.target.value !== bullets.find(b => b.line === line)?.original); setProposed(e.target.value) }} className="theme-field w-full min-h-24 border border-neutral-200 rounded-md p-3 mt-2" /></label>
      {!verdict && proposed !== bullets.find(b => b.line === line)?.original &&
        <WordComparison original={bullets.find(b => b.line === line)?.original ?? ''} proposed={proposed} label="Your draft" />}
      {guided && bullets.find(b => b.line === line)?.original === editDemo.source && proposed === editDemo.source &&
        <button type="button" disabled={disabled || busy} className="theme-secondary mr-3 px-4 py-3 text-sm" onClick={() => {
          reset(true); setProposed(editDemo.exaggeration)
          document.getElementById('check-edit')?.focus()
        }}>Try an exaggerated claim</button>}
      <button id="check-edit" onClick={audit} disabled={disabled || busy || !proposed.trim() || proposed === bullets.find(b => b.line === line)?.original} className="metallic-button bg-black text-white rounded-md px-4 py-2 text-sm disabled:opacity-40">{busy ? 'Checking…' : 'Check this edit'}</button>
      {verdict && <div role="status" className={`border rounded-md p-4 space-y-3 ${verdict.can_apply ? 'border-green-300 bg-green-50' : verdict.status === 'blocked' ? 'border-red-200 bg-red-50' : 'border-amber-300 bg-amber-50'}`}>
        <h4 className="font-medium">{verdict.can_apply ? 'Supported wording' : verdict.status === 'blocked' ? 'Source facts changed' : 'Needs review'}</h4><p className="text-sm">{verdict.reason}</p>{verdict.changes.map(c => <p key={c.kind} className="text-sm"><strong className="capitalize">{c.kind}</strong>: {c.before.join(', ') || 'absent'} → {c.after.join(', ') || 'absent'}</p>)}<p className="text-xs text-neutral-500">{verdict.limit}</p>
        <WordComparison original={bullets.find(b => b.line === line)?.original ?? ''} proposed={proposed} />
        <div className="flex flex-wrap gap-3">
        {verdict.can_apply ? <button className="metallic-button bg-black text-white rounded-md px-4 py-2 text-sm disabled:opacity-40" disabled={disabled} onClick={() => onAccept({ line, original: bullets.find(b => b.line === line)!.original, proposed })}>Accept typed edit & reanalyze</button> : <button className="theme-secondary border border-neutral-300 bg-white rounded-md px-4 py-2 text-sm" onClick={() => { reset(true); setProposed(verdict.alternative); document.getElementById('check-edit')?.focus() }}>Use source-preserving alternative</button>}
        <button type="button" disabled={disabled} className="theme-secondary px-4 py-2 text-sm" onClick={() => {
          reset(); setProposed(bullets.find(b => b.line === line)?.original ?? '')
          document.getElementById('check-edit')?.focus()
        }}>Reject edit</button>
        </div>
      </div>}
    </> : <p className="text-sm text-neutral-500">No existing bullet lines found. The original résumé can still be formatted and exported.</p>}
    {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
  </section>
}
