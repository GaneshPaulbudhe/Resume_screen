'use client'
import { ThemedSelect } from '@/components/ui/themed-select'
import { DisclosureSummary } from '@/components/ui/disclosure-summary'
import { useState } from 'react'
import { isCancelled, usePrivateRequests } from '../lib/use-private-requests'
import { AlignLeft } from 'lucide-react'

type Job = { id: string; title: string; company: string; description: string; url: string; location: string; source: string }

export default function JobBoard({ onSelect, accessToken = '', wordCount }: { onSelect: (description: string) => void; accessToken?: string; wordCount?: number }) {
  const [query, setQuery] = useState('')
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searched, setSearched] = useState(false)
  const [source, setSource] = useState('arbeitnow')
  const requests = usePrivateRequests()
  const reset = () => {
    requests.cancel()
    setJobs([])
    setSearched(false)
    setError('')
    setLoading(false)
  }
  const search = async () => {
    if (loading) return
    reset()
    const version = requests.version.current
    setLoading(true)
    try {
      const { response, data } = await requests.json<{ jobs: Job[]; detail?: string }>('/api/jobs', {
        method: 'POST', body: JSON.stringify({ query, source, limit: 10 }),
        headers: { 'Content-Type': 'application/json', ...(accessToken ? { Authorization: 'Bearer ' + accessToken } : {}) },
      }, 20000)
      if (version !== requests.version.current) return
      if (!response.ok || !Array.isArray(data?.jobs)) throw new Error(typeof data?.detail === 'string' ? data.detail : 'Job search unavailable.')
      setJobs(data.jobs)
      setSearched(true)
    } catch (e) {
      if (version === requests.version.current && !isCancelled(e)) setError(e instanceof Error ? e.message : 'Job search unavailable.')
    } finally {
      if (version === requests.version.current) setLoading(false)
    }
  }
  return <details className={wordCount === undefined ? 'border-t border-neutral-200 pt-4 text-sm' : 'document-job-board text-sm'}>
    <DisclosureSummary className={wordCount === undefined ? 'cursor-pointer font-medium' : 'document-job-summary'}>{wordCount !== undefined && <span className="document-word-count"><AlignLeft size={13} aria-hidden="true" />{wordCount} words</span>}<span>Find a job description</span></DisclosureSummary>
    <div className={wordCount === undefined ? undefined : 'document-job-search'}>
    <p className="text-xs text-neutral-500 mt-3">Public listings from <a className="underline" href="https://www.arbeitnow.com" target="_blank" rel="noreferrer">Arbeitnow</a> and <a className="underline" href="https://remoteok.com" target="_blank" rel="noreferrer">Remote OK</a>. Your resume is not sent to either board.</p>
    <label className="theme-form-field block mt-3 text-xs text-neutral-600">Source<ThemedSelect aria-label="Job board source" value={source} onValueChange={value => { reset(); setSource(value) }} className="theme-field block mt-2 w-full border border-neutral-200 p-2 rounded-md text-sm"><option value="arbeitnow">Arbeitnow · primarily Europe</option><option value="remoteok">Remote OK · remote roles</option></ThemedSelect></label>
    <div className="flex gap-2 mt-3"><input aria-label="Job search keywords" value={query} maxLength={100} onChange={e => { reset(); setQuery(e.target.value) }} className="theme-field min-w-0 flex-1 border border-neutral-200 rounded-md p-2" placeholder="Role or skill" /><button disabled={loading} onClick={search} className="metallic-button bg-black text-white px-4 rounded-md disabled:opacity-40">{loading ? 'Searching...' : error ? 'Retry search' : 'Search'}</button></div>
    {error && <p role="alert" className="mt-3">{error}</p>}
    {searched && !jobs.length && <p className="text-neutral-500 mt-3">No matches in the cached feed. Try a broader keyword or paste a description.</p>}
    {jobs.map(job => <div key={job.id} className="mt-4 pt-4 border-t border-neutral-100"><p className="font-medium">{job.title}</p><p className="text-xs text-neutral-500">{job.company} · {job.location}</p><div className="flex gap-4 mt-2"><button className="underline" onClick={() => onSelect(job.description)}>Use description</button><a className="underline" href={job.url} target="_blank" rel="noreferrer">View on {job.source}</a></div></div>)}
    </div>
  </details>
}
