'use client'

import Link from 'next/link'
import { useState } from 'react'
import { usePrivacyConfirmation } from '@/components/privacy-confirmation'
import demo from '@/data/edit_demo.json'
import { usePrivateRequests, isCancelled } from '@/lib/use-private-requests'
import LocalInsights, { type LocalReport } from '../local-insights'

type Rewrite = { original: string; proposed: string; reason: string }
type DemoResult = { provider?: string; baseline?: { coverage: number | null; requirements: { items: {job_quote: string; status: string}[] } }; review?: LocalReport & { reviewers: { persona: string; recommendations: string[] }[] }; proposals?: Rewrite[]; advisory?: Rewrite[]; note?: string }

export default function AiDemo() {
  const requests = usePrivateRequests()
  const privacy = usePrivacyConfirmation()
  const [busy, setBusy] = useState('')
  const [result, setResult] = useState<DemoResult | null>(null)
  const [error, setError] = useState('')

  const run = async (operation: 'review' | 'rewrite') => {
    if (!await privacy.confirm(operation === 'review' ? 'demo-review' : 'demo-rewrite')) return
    setBusy(operation)
    setError('')
    setResult(null)
    try {
      const { response, data } = await requests.json<DemoResult & { detail?: string }>('/api/workspace/ai-demo', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ operation }),
      }, 630000)
      if (!response.ok) throw new Error(data.detail || 'The fictional AI demo is unavailable.')
      setResult(data)
    } catch (failure) {
      if (!isCancelled(failure)) setError(failure instanceof Error ? failure.message : 'The demo could not complete.')
    } finally {
      setBusy('')
    }
  }

  return <main className="mx-auto max-w-4xl space-y-6 px-5 py-12">
    <Link href="/" className="text-sm underline">Back to CareerLens</Link>
    <h1 className="theme-page-title text-3xl">Fictional AI demo</h1>
    <p className="text-sm text-neutral-600">This demo only sends its built-in fictional sample to Google Gemini. CareerLens uses self-hosted AI or evidence checks if Gemini is unavailable. Results stay in this demo. <Link href="/privacy" className="underline">Privacy and AI</Link></p>
    <div className="grid gap-4 sm:grid-cols-2">
      <section className="theme-panel space-y-2 p-5"><h2>Sample résumé</h2><p className="whitespace-pre-wrap break-words text-sm">{demo.resume}</p></section>
      <section className="theme-panel space-y-2 p-5"><h2>Sample job description</h2><p className="whitespace-pre-wrap break-words text-sm">{demo.jd}</p></section>
    </div>
    <div className="flex flex-wrap gap-3">
      <button className="metallic-button px-5 py-3" disabled={!!busy} onClick={() => run('review')}>Run sample AI review</button>
      <button className="theme-secondary px-5 py-3" disabled={!!busy} onClick={() => run('rewrite')}>Generate sample rewrites</button>
    </div>
    {busy && <p role="status">{busy === 'review' ? 'Reviewing the fictional sample…' : 'Checking sample rewrites…'}</p>}
    {error && <p role="alert">{error}</p>}
    {result?.provider && <p role="status">{result.provider === 'baseline' ? 'AI unavailable. Showing evidence checks.' : 'Feedback from ' + result.provider}</p>}
    {result?.baseline && <section className="theme-panel space-y-2 p-5">
      <h2>Skill coverage · {result.baseline.coverage === null ? 'Unavailable' : result.baseline.coverage + '%'}</h2>
      {result.baseline.requirements.items.map((row, i) => <p key={i}>{row.job_quote} · {row.status.replaceAll('_',' ')}</p>)}
    </section>}
    {result?.review && <>
      {result.review.reviewers.map(reviewer => <section className="theme-panel space-y-2 p-5" key={reviewer.persona}><h2>{reviewer.persona}</h2>{reviewer.recommendations.map((tip, i) => <p key={i} className="text-sm">{tip}</p>)}</section>)}
      <LocalInsights report={result.review} />
    </>}
    {result?.note && <p role="status">{result.note}</p>}
    {result?.proposals?.map((edit, i) => <section className="theme-panel space-y-2 p-5" key={i}><h2>Source-supported suggestion</h2><p>{edit.original}</p><p>{edit.proposed}</p><p className="text-sm">{edit.reason}</p></section>)}
    {result?.advisory?.map((edit, i) => <section className="theme-panel space-y-2 p-5" key={i}><h2>Needs human review</h2><p>{edit.original}</p><p>{edit.proposed}</p></section>)}
    {privacy.dialog}
  </main>
}
