'use client'
import { useState } from 'react'
import { usePrivateRequests, isCancelled } from '@/lib/use-private-requests'
import type { PrivacySummary, usePrivacyConfirmation } from './privacy-confirmation'
import { RequestProgress } from './request-progress'
import demo from '@/data/edit_demo.json'
import type { LocalReport } from '@/app/local-insights'

type Reviewer = { persona: string; method: string; rubric: string; strengths: { statement: string; evidence: string[] }[]; concerns: { statement: string; evidence: string[] }[]; recommendations: string[] }
type Report = LocalReport & { reviewers: Reviewer[] }
type Proposal = { id: string; line: number; original: string; proposed: string; evidence: string; reason: string }
type Suggestions = { proposals: Proposal[]; advisory?: Proposal[]; proposalToken?: string; note?: string }
type Input = {
  resume: string; job: string; sample: boolean; preview?: PrivacySummary
  auth?: Record<string, string>
  review: (report: Report) => void
  rewrite: (result: Suggestions, sample: boolean) => void
}

export function useAutomaticFeedback(privacy: ReturnType<typeof usePrivacyConfirmation>) {
  const client = usePrivateRequests()
  const [stage, setStage] = useState('')
  const [status, setStatus] = useState('')
  const reset = () => {
    client.cancel()
    setStage('')
    setStatus('')
  }
  const run = async ({ resume, job, preview, auth, sample, review, rewrite }: Input) => {
    reset()
    const revision = client.version.current
    const current = () => revision === client.version.current
    const fixture = sample && resume === demo.resume && job === demo.jd
    if (!await privacy.confirm(fixture ? 'sample' : 'automatic', preview) || !current()) return
    const maskedGeminiConsent = privacy.maskedConsent.current
    const messages: string[] = []
    for (const operation of ['review', 'rewrite'] as const) {
      if (!current()) return
      const reviewing = operation === 'review'
      const label = reviewing ? 'Review' : 'Wording'
      setStage(reviewing ? 'Preparing AI insights…' : 'Checking wording suggestions…')
      try {
        const url = fixture ? '/api/workspace/ai-demo' : reviewing ? '/api/workspace/review' : '/api/rewrite-proposals'
        const { response, data } = await client.json<Report & Suggestions & {review?: Report; provider?: string; fallback_reason?: string}>(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...auth, ...privacy.headers(), 'X-CareerLens-Action': operation },
          body: JSON.stringify(fixture ? { operation } : { resume, jobDescription: job, maskedGeminiConsent }),
        }, 630000)
        if (!current()) return
        if (!response.ok || data.provider === 'baseline') {
          messages.push(label + ' · evidence checks only')
          if ([401,403,429].includes(response.status)) break
        } else {
          if (reviewing) {
            const report = fixture ? data.review : data
            if (!report || !Array.isArray(report.reviewers)) throw new Error()
            review(report)
          } else {
            if (!Array.isArray(data.proposals)) throw new Error()
            rewrite(data, fixture)
          }
          messages.push(label + ' · ' + (data.provider === 'gemini' ? 'Gemini' : data.provider === 'qwen' && data.fallback_reason ? 'Qwen (fallback)' : data.provider === 'qwen' || data.model === 'qwen3:1.7b' ? 'Qwen' : 'self-hosted AI'))
        }
      } catch (error) {
        if (!current() || isCancelled(error)) return
        messages.push(label + ' · evidence checks only')
      }
    }
    if (current()) {
      setStage('')
      setStatus(messages.join(' / '))
    }
  }
  const progress = stage ? <RequestProgress skeleton={false} label={stage + ' Editing and export remain available.'}
    onCancel={() => { reset(); setStatus('Stopped waiting for AI. Server processing may still finish.') }} />
    : status ? <p className="mb-3 text-sm text-neutral-600" role="status">{status}</p> : null
  return { run, reset, progress, busy: Boolean(stage) }
}
