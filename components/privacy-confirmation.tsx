'use client'

import { useEffect, useId, useRef, useState } from 'react'

export type PrivacySummary = { maskedToken?: string; counts: Record<string, number>; uncertain: boolean; resumePreview: string; jobPreview: string }
type Action = 'automatic' | 'sample' | 'renew' | 'process' | 'extract' | 'review' | 'rewrite' | 'demo-review' | 'demo-rewrite'
const notices: Record<Action, { title: string; text: string; label: string }> = {
  automatic: { title: 'Review and refine your résumé?', text: 'CareerLens will send the full résumé and job description to its self-hosted AI for feedback and wording suggestions. Neither document goes to Google. Check suggestions before applying them.', label: 'Continue with AI' },
  sample: { title: 'Review the fictional sample?', text: 'This request sends the built-in fictional résumé and role to Google Gemini when enabled. If unavailable, CareerLens uses its self-hosted model or existing evidence checks. Your documents and changes stay out of the Google request.', label: 'Continue with AI' },
  renew: { title: 'Renew permission?', text: '', label: 'Renew for 30 minutes' },
  process: { title: 'Process your documents?', text: 'Your résumé and job description will be sent to the CareerLens server to check skills and evidence. PDF uploads may be read with automatic OCR; a PDF password, if supplied, is used for extraction. This step does not send your documents to Google Gemini or request generative AI.', label: 'Continue to analysis' },
  extract: { title: 'Upload this PDF?', text: 'Your PDF and its password, if supplied, will be sent to the CareerLens server to extract text. Scanned pages use automatic OCR. Review the extracted text before analysis. This step does not send your PDF to Google Gemini.', label: 'Upload and extract' },
  review: { title: 'Send documents for AI review?', text: 'Your current résumé and the analyzed job description will be sent to CareerLens’s self-hosted AI service for structure, technical and recruiter feedback. Google Gemini will not receive these documents. AI feedback can be inaccurate; check it against your source.', label: 'Confirm AI review' },
  rewrite: { title: 'Send documents for AI rewriting?', text: 'Your source résumé and the analyzed job description will be sent to CareerLens’s self-hosted AI service for wording suggestions. Google Gemini will not receive these documents. Suggestions do not change your résumé until you review and accept them.', label: 'Confirm AI suggestions' },
  'demo-review': { title: 'Send the fictional sample to Google?', text: 'When enabled, Google Gemini can receive only the built-in fictional résumé and job description for a sample AI review. Your uploads and edits are excluded. CareerLens may use its self-hosted model if Gemini is unavailable.', label: 'Confirm sample review' },
  'demo-rewrite': { title: 'Send the fictional sample to Google?', text: 'When enabled, Google Gemini can receive only the built-in fictional résumé and job description for sample rewrites. Your uploads and edits are excluded. CareerLens may use its self-hosted model if Gemini is unavailable.', label: 'Confirm sample rewrites' },
}

function Confirmation({ preview, action, decide, hosted, busy, problem }: { preview?: PrivacySummary; action: Action; hosted: boolean; busy: boolean; problem: string; decide: (accepted: boolean, masked?: boolean) => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  const notice = notices[action]
  const [eligible, setEligible] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const hybrid = action === 'automatic' && Boolean(preview?.maskedToken)
  const permission = hosted && (action === 'process' || action === 'extract' || action === 'renew')
  useEffect(() => {
    const dialog = ref.current!
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    dialog.showModal()
    if (hybrid) {
      dialog.querySelector('h2')?.focus()
      dialog.scrollTop = 0
    } else {
      dialog.querySelector('button')?.focus()
    }
    return () => {
      dialog.close()
      if (opener?.isConnected) opener.focus({ preventScroll: true })
    }
  }, [hybrid])
  return <dialog ref={ref} aria-labelledby={`${id}-title`} aria-describedby={`${id}-description`}
    onKeyDown={event => {
      if (event.key !== 'Tab') return
      const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('a[href], input, summary, [tabindex="0"], button:not([disabled])'))
      const first = controls[0], last = controls[controls.length - 1]
      if (event.shiftKey && (document.activeElement === first || document.activeElement?.tagName === 'H2')) { event.preventDefault(); last?.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
    }}
    onCancel={event => { event.preventDefault(); decide(false) }}
    onClick={event => { if (event.target === event.currentTarget) decide(false) }}
    className="theme-panel fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-3xl border border-neutral-200 bg-white p-6 text-neutral-800 shadow-xl backdrop:bg-neutral-900/30 sm:p-8">
    <div className="space-y-5" onClick={event => event.stopPropagation()}>
      <h2 tabIndex={-1} id={`${id}-title`} className="theme-page-title text-2xl">{notice.title}</h2>
      <div id={`${id}-description`} className="space-y-3 text-sm leading-relaxed text-neutral-600">
        <p>{permission ? (action === 'extract'
          ? 'Upload an unlocked PDF for text extraction and automatic OCR. This permission also covers analysis, editing and export when you request them. Check the text before analysis.'
          : 'Send your résumé and job description to CareerLens for skills and evidence checks. Editing, salary and career tools and PDF export process your inputs when used.') : hybrid ? 'Choose how to review and rewrite. Qwen runs on the CareerLens server with the original documents. Gemini receives the masked text below. If Gemini fails, Qwen takes over.' : notice.text}</p>
        {permission && <p>Leave out sensitive details and other people’s personal data. AI review and rewriting require separate confirmation. Clear session withdraws permission for future requests. It expires after 30 minutes.</p>}
        {preview && <details open={hybrid} className="rounded-xl border border-slate-200 p-3">
          <summary className="cursor-pointer">Privacy preview · {Object.values(preview.counts).reduce((sum, count) => sum + count, 0)} possible identifiers</summary>
          <p className="my-2">{Object.entries(preview.counts).map(([name,count]) => name + ' (' + count + ')').join(', ')}</p>
          {preview.uncertain && <p>Some details could not be classified confidently. Check both documents.</p>}
          <p>Masking can miss identifying details. {action === 'sample' ? 'The demo uses the original fictional example.' : 'Self-hosted AI sees the original text.'}</p>
          <div tabIndex={0} role="region" aria-label="Masked documents" className="mt-2 max-h-44 overflow-auto whitespace-pre-wrap break-words text-sm"><strong>Résumé</strong><p>{preview.resumePreview}</p><strong>Job description</strong><p>{preview.jobPreview}</p></div>
        </details>}
        {hybrid && <p>Check names in bullets, references and addresses. Masking can miss details. Google may retain submissions and use human reviewers. If either preview contains personal, sensitive or confidential information, use Qwen only.</p>}
        <p>CareerLens has no saved document history. Processing uses server memory and may use temporary files; browser and AI memory can persist briefly. Cancel before sending, or clear the session afterward. Clearing cannot recall a request already sent.</p>
      </div>
      <a href="/privacy" target="_blank" rel="noopener noreferrer" className="inline-block text-sm underline">Read Privacy and AI</a>
      {permission && <div className="space-y-3 text-sm leading-relaxed">
        <label className="flex items-start gap-3"><input type="checkbox" className="mt-1 shrink-0 accent-neutral-900" checked={eligible} onChange={e => setEligible(e.target.checked)} />I am at least 18 and have permission to share these documents.</label>
        <label className="flex items-start gap-3"><input type="checkbox" className="mt-1 shrink-0 accent-neutral-900" checked={agreed} onChange={e => setAgreed(e.target.checked)} /><span>I accept the <a className="underline" href="/terms" target="_blank" rel="noopener noreferrer">terms</a> and consent to the processing described in the privacy notice.</span></label>
      </div>}
      {hybrid && <label className="flex items-start gap-3 text-sm leading-relaxed">
        <input type="checkbox" className="mt-1 shrink-0" checked={agreed} onChange={e => setAgreed(e.target.checked)} />
        I’m 18 or older. I checked both previews, found no personal, sensitive or confidential information, and authorize sending them to Google Gemini for review and rewriting.
      </label>}
      {problem && <p role="alert" className="text-sm text-red-800">{problem}</p>}
      <div className="flex flex-wrap justify-end gap-3 pt-1">
        <button type="button" className="theme-secondary px-5 py-3" onClick={() => decide(false)}>{action === 'automatic' || action === 'sample' ? 'Use evidence only' : 'Cancel'}</button>
        <button type="button" disabled={busy || (permission && !(eligible && agreed))} className="metallic-button px-5 py-3 text-sm disabled:opacity-50" onClick={() => decide(true)}>{busy ? 'Confirming…' : hybrid ? 'Use Qwen only' : notice.label}</button>
        {hybrid && <button type="button" className="metallic-button px-5 py-3 text-sm disabled:opacity-50" disabled={!agreed || busy} onClick={() => decide(true, true)}>Send masked text to Gemini</button>}
      </div>
    </div>
  </dialog>
}

function revoke(token: string) {
  if (token) void fetch('/api/consent', {
    method: 'DELETE', headers: { 'X-CareerLens-Consent': token }, keepalive: true,
  }).catch(() => {}) // Expiry also bounds disconnected sessions.
}

export function usePrivacyConfirmation(hosted = false) {
  const [preview, setPreview] = useState<PrivacySummary>()
  const [action, setAction] = useState<Action | null>(null)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const pending = useRef<((accepted: boolean) => void) | null>(null)
  const session = useRef({ token: '', until: 0 })
  const [expired, setExpired] = useState(false)
  const headers = (): Record<string, string> => {
    if (!hosted) return {}
    if (!session.current.token || Date.now() >= session.current.until) {
      setExpired(true)
      throw new Error('Renew permission and retry. Your work is still here.')
    }
    return { 'X-CareerLens-Consent': session.current.token }
  }
  useEffect(() => {
    const rejected = (event: Event) => {
      if (hosted && session.current.token && (event as CustomEvent).detail === session.current.token) {
        session.current.until = 0
        setExpired(true)
      }
    }
    window.addEventListener('careerlens-permission-expired', rejected)
    return () => window.removeEventListener('careerlens-permission-expired', rejected)
  }, [hosted])
  const maskedConsent = useRef<string | undefined>(undefined)
  const decide = async (accepted: boolean, masked = false) => {
    maskedConsent.current = accepted && masked && action === 'automatic' ? preview?.maskedToken : undefined
    const resolve = pending.current
    if (accepted && hosted && (action === 'process' || action === 'extract' || action === 'renew')) {
      if (busy || !resolve) return
      setBusy(true)
      setProblem('')
      try {
        const start = Date.now()
        const response = await fetch('/api/consent', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ adult: true, authorized: true, agreed: true, version: '2027-01-01' }),
          signal: AbortSignal.timeout(15000),
        })
        if (!response.ok) throw new Error()
        const receipt = await response.json()
        if (!receipt.token || !receipt.expiresIn) throw new Error()
        if (pending.current !== resolve) return revoke(receipt.token)
        revoke(session.current.token)
        session.current = { token: receipt.token, until: start + receipt.expiresIn * 1000 }
        setExpired(false)
      } catch {
        if (pending.current === resolve) {
          setProblem('Could not confirm permission. No document was sent. Retry in a minute or reload to check for updated terms.')
          setBusy(false)
        }
        return
      }
    } else if (accepted && !hosted && action === 'process') {
      session.current.until = Infinity
    }
    pending.current = null
    setBusy(false)
    setAction(null)
    setPreview(undefined)
    setProblem('')
    resolve?.(accepted)
  }
  useEffect(() => () => { pending.current?.(false); pending.current = null; revoke(session.current.token) }, [])
  const confirm = (next: Action, summary?: PrivacySummary) => new Promise<boolean>(resolve => {
    pending.current?.(false)
    pending.current = resolve
    setProblem('')
    setBusy(false)
    setPreview(summary)
    setAction(next)
  })
  return {
    headers, maskedConsent,
    accepted: () => Date.now() < session.current.until,
    withdraw: () => {
      revoke(session.current.token)
      session.current = { token: '', until: 0 }
      setExpired(false)
    },
    confirm,
    cancel: () => decide(false),
    dialog: expired && !action ? <aside role="alert" className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-xl flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-4 shadow-lg">
      <span className="text-sm">Permission expired. Renew it, then retry your last action.</span>
      <button className="theme-secondary" onClick={() => void confirm('renew')}>Renew permission</button>
      <button className="underline" onClick={() => setExpired(false)}>Dismiss</button>
    </aside> : action ? <Confirmation preview={preview} key={action} action={action} hosted={hosted} busy={busy} problem={problem} decide={decide} /> : null,
  }
}

export function DocumentPrivacyNotice({ hosted = false }: { hosted?: boolean }) {
  return <aside aria-label="Before you upload" className="theme-evidence space-y-2 rounded-xl border border-neutral-200 p-4 text-sm leading-relaxed text-neutral-600">
    <p className="font-medium text-neutral-800">Before you add your documents</p>
    <p>Analysis and PDF extraction send your documents to this server. Remove details you do not need to share, such as identity numbers, home addresses or sensitive information. Use only documents you are allowed to share.</p>
    {hosted && <p>For adults aged 18 or older. Upload unlocked PDFs only. Remove references, financial or health details and confidential employer information. Try a fictional example instead if unsure.</p>}
    <p>No saved document history. Review and rewriting require confirmation. When available, you can share a masked preview with Google Gemini. <a href="/privacy" target="_blank" rel="noopener noreferrer" className="underline">How your data is handled and privacy contact</a></p>
    <nav className="flex flex-wrap gap-x-4 gap-y-2 underline" aria-label="About this service">{[["/terms", "Terms"], ["/ai-transparency", "How AI works"], ["/credits", "Credits"]].map(([url, label]) => <a key={url} href={url} target="_blank" rel="noopener noreferrer">{label}</a>)}</nav>
  </aside>
}
