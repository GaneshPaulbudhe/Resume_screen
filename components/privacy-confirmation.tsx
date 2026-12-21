'use client'

import { useEffect, useId, useRef, useState } from 'react'

type Action = 'process' | 'extract' | 'review' | 'rewrite' | 'demo-review' | 'demo-rewrite'
const notices: Record<Action, { title: string; text: string; label: string }> = {
  process: { title: 'Process your documents?', text: 'Your résumé and job description will be sent to the CareerLens server to check skills and evidence. PDF uploads may be read with automatic OCR; a PDF password, if supplied, is used for extraction. This step does not send your documents to Google Gemini or request generative AI.', label: 'Continue to analysis' },
  extract: { title: 'Upload this PDF?', text: 'Your PDF and its password, if supplied, will be sent to the CareerLens server to extract text. Scanned pages use automatic OCR. Review the extracted text before analysis. This step does not send your PDF to Google Gemini.', label: 'Upload and extract' },
  review: { title: 'Send documents for AI review?', text: 'Your current résumé and the analyzed job description will be sent to CareerLens’s self-hosted AI service for structure, technical and recruiter feedback. Google Gemini will not receive these documents. AI feedback can be inaccurate; check it against your source.', label: 'Confirm AI review' },
  rewrite: { title: 'Send documents for AI rewriting?', text: 'Your source résumé and the analyzed job description will be sent to CareerLens’s self-hosted AI service for wording suggestions. Google Gemini will not receive these documents. Suggestions do not change your résumé until you review and accept them.', label: 'Confirm AI suggestions' },
  'demo-review': { title: 'Send the fictional sample to Google?', text: 'Google Gemini will receive only the built-in fictional résumé and job description for a sample AI review. Your uploads and edits are excluded. Google processes this request under its own terms.', label: 'Confirm sample review' },
  'demo-rewrite': { title: 'Send the fictional sample to Google?', text: 'Google Gemini will receive only the built-in fictional résumé and job description for sample rewrites. Your uploads and edits are excluded. Google processes this request under its own terms.', label: 'Confirm sample rewrites' },
}

function Confirmation({ action, decide }: { action: Action; decide: (accepted: boolean) => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  const notice = notices[action]
  useEffect(() => {
    const dialog = ref.current!
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    dialog.showModal()
    dialog.querySelector('button')?.focus()
    return () => {
      dialog.close()
      if (opener?.isConnected) opener.focus({ preventScroll: true })
    }
  }, [])
  return <dialog ref={ref} aria-labelledby={`${id}-title`} aria-describedby={`${id}-description`}
    onKeyDown={event => {
      if (event.key !== 'Tab') return
      const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'))
      const first = controls[0], last = controls[controls.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
    }}
    onCancel={event => { event.preventDefault(); decide(false) }}
    onClick={event => { if (event.target === event.currentTarget) decide(false) }}
    className="theme-panel fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-3xl border border-neutral-200 bg-white p-6 text-neutral-800 shadow-xl backdrop:bg-neutral-900/30 sm:p-8">
    <div className="space-y-5" onClick={event => event.stopPropagation()}>
      <h2 id={`${id}-title`} className="theme-page-title text-2xl">{notice.title}</h2>
      <div id={`${id}-description`} className="space-y-3 text-sm leading-relaxed text-neutral-600">
        <p>{notice.text}</p>
        <p>CareerLens has no saved document history. Processing uses server memory and may use temporary files; browser and AI memory can persist briefly. Cancel before sending, or clear the session afterward. Clearing cannot recall a request already sent.</p>
      </div>
      <a href="/privacy" target="_blank" rel="noopener noreferrer" className="inline-block text-sm underline">Read Privacy and AI</a>
      <div className="flex flex-wrap justify-end gap-3 pt-1">
        <button type="button" className="theme-secondary px-5 py-3" onClick={() => decide(false)}>Cancel</button>
        <button type="button" className="metallic-button px-5 py-3 text-sm" onClick={() => decide(true)}>{notice.label}</button>
      </div>
    </div>
  </dialog>
}

/** In-tab permission only. No cookies, storage, analytics, or uploaded consent records. */
export function usePrivacyConfirmation() {
  const [action, setAction] = useState<Action | null>(null)
  const pending = useRef<((accepted: boolean) => void) | null>(null)
  const decide = (accepted: boolean) => {
    const resolve = pending.current
    pending.current = null
    setAction(null)
    resolve?.(accepted)
  }
  useEffect(() => () => { pending.current?.(false); pending.current = null }, [])
  return {
    confirm: (next: Action) => new Promise<boolean>(resolve => {
      pending.current?.(false)
      pending.current = resolve
      setAction(next)
    }),
    cancel: () => decide(false),
    dialog: action ? <Confirmation action={action} decide={decide} /> : null,
  }
}

export function DocumentPrivacyNotice() {
  return <aside aria-label="Before you upload" className="theme-evidence space-y-2 rounded-xl border border-neutral-200 p-4 text-sm leading-relaxed text-neutral-600">
    <p className="font-medium text-neutral-800">Before you add your documents</p>
    <p>Analysis and PDF extraction send your documents to this server. Remove details you do not need to share, such as identity numbers, home addresses or sensitive information. Use only documents you are allowed to share.</p>
    <p>No saved document history. Optional AI review and rewriting require separate confirmation. <a href="/privacy" target="_blank" rel="noopener noreferrer" className="underline">How your data is handled and privacy contact</a></p>
  </aside>
}
