'use client'
import { ThemedSelect } from '@/components/ui/themed-select'
import { DisclosureSummary } from '@/components/ui/disclosure-summary'
import { useState } from 'react'
import { isCancelled, usePrivateRequests } from '../lib/use-private-requests'
import { AlignLeft, ExternalLink } from 'lucide-react'

const locations = {
  india: 'India · on-site or mixed',
  remote_india: 'Remote · India listed',
  international: 'International',
  unknown: 'Eligibility unclear',
}

type Job = {
  id: string; title: string; company: string; description: string; url?: string
  location: string; source: string; eligibility: keyof typeof locations; description_available: boolean
}

const examples: Job[] = [
  {
    id: 'example-pune', title: 'Reporting analyst', company: 'Example Analytics', location: 'Pune, India',
    eligibility: 'india', source: 'Fictional example', description_available: true,
    description: 'Reporting analyst · Pune, India (hybrid)\nBuild SQL reports and maintain dashboards for internal teams. Check data quality and explain monthly trends to business stakeholders.\nRequired skills: SQL, Excel and data analysis. Power BI is preferred.',
  },
  {
    id: 'example-india', title: 'Backend developer', company: 'Example Systems', location: 'Remote within India',
    eligibility: 'remote_india', source: 'Fictional example', description_available: true,
    description: 'Backend developer · Remote within India\nDevelop Python APIs, maintain PostgreSQL schemas and write automated tests. Collaborate with product teams across India.\nRequired skills: Python, SQL, Git and REST APIs. Docker experience is preferred.',
  },
]

type Props = { onSelect: (description: string) => void; accessToken?: string; wordCount?: number; feedsEnabled?: boolean }

export default function JobBoard({ onSelect, accessToken = '', wordCount, feedsEnabled = true }: Props) {
  const [query, setQuery] = useState('')
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searched, setSearched] = useState(false)
  const [source, setSource] = useState('arbeitnow')
  const [location, setLocation] = useState('all')
  const [imported, setImported] = useState('')
  const offline = !feedsEnabled || source === 'examples'
  const requests = usePrivateRequests()
  const reset = () => {
    requests.cancel()
    setJobs([])
    setSearched(false)
    setError('')
    setImported('')
    setLoading(false)
  }
  const search = async () => {
    if (loading || offline) return
    reset()
    const version = requests.version.current
    setLoading(true)
    try {
      const { response, data } = await requests.json<{ jobs: Job[]; detail?: string }>('/api/jobs', {
        method: 'POST', body: JSON.stringify({ query, source, location, limit: 10 }),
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
  const visible = offline ? examples.filter(job => location === 'all' || location === job.eligibility) : jobs
  const showExamples = () => { reset(); setLocation('all'); setSource('examples') }
  return <details className={wordCount === undefined ? 'border-t border-neutral-200 pt-4 text-sm' : 'document-job-board text-sm'}>
    <DisclosureSummary className={wordCount === undefined ? 'cursor-pointer font-medium' : 'document-job-summary'}>
      {wordCount !== undefined && <span className="document-word-count"><AlignLeft size={13} aria-hidden="true" />{wordCount} words</span>}
      <span>Find a job description</span>
    </DisclosureSummary>
    <div className={wordCount === undefined ? undefined : 'document-job-search'}>
      <p className="mt-3 text-sm leading-relaxed text-slate-600">
        Browse India’s <a className="underline" href="https://ncs.gov.in/job-listing" target="_blank" rel="noreferrer">National Career Service<ExternalLink aria-hidden="true" className="inline ml-1" size={13} /></a> and paste a description you have permission to use.
      </p>
      <div className="mt-3 grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr))]">
        {feedsEnabled && <label className="theme-form-field block min-w-0 text-xs text-slate-600">Source
          <ThemedSelect aria-label="Job board source" value={source} onValueChange={value => { reset(); setSource(value); setLocation('all') }} className="theme-field mt-2 w-full">
            <option value="examples">Fictional India examples</option>
            <option value="arbeitnow">Arbeitnow · Europe</option>
            <option value="remoteok">Remote OK · remote roles</option>
          </ThemedSelect>
        </label>}
        <label className="theme-form-field block min-w-0 text-xs text-slate-600">Location
          <ThemedSelect aria-label="Job location" value={location} onValueChange={value => { reset(); setLocation(value) }} className="theme-field mt-2 w-full">
            <option value="all">All locations</option>
            {Object.entries(locations).map(([key, label]) => (!offline || examples.some(job => job.eligibility === key)) && <option key={key} value={key}>{label}</option>)}
          </ThemedSelect>
        </label>
      </div>
      {!offline && <>
        <div className="flex flex-wrap gap-2 mt-3">
          <input aria-label="Job search keywords" value={query} maxLength={100} onChange={e => { reset(); setQuery(e.target.value) }}
            onKeyDown={event => { if (event.key === 'Enter' && !event.nativeEvent.isComposing) { event.preventDefault(); void search() } }}
            className="theme-field min-w-0 flex-1 basis-40 border border-neutral-200 rounded-md p-2" placeholder="Role or skill" />
          <button type="button" disabled={loading} onClick={search} className="metallic-button min-h-11 px-4 disabled:opacity-40">{loading ? 'Searching…' : error ? 'Retry search' : 'Search'}</button>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-600">Listings refresh every six hours. Check eligibility on the original listing. Your résumé and search terms stay off the job boards.</p>
        {error && <p role="alert" className="mt-3">{error}</p>}
        {searched && !jobs.length && <p role="status" className="text-slate-600 mt-3">No matching listings. Change the filters or paste a description.</p>}
        {(error || (searched && !jobs.length)) && <button type="button" className="min-h-11 underline" onClick={showExamples}>Try fictional India examples</button>}
      </>}
      <p className="text-sm text-slate-600" role="status">{imported || (loading ? 'Searching listings…' : searched && jobs.length ? jobs.length + ' listings found' : '')}</p>
      {visible.map(job => <article key={job.id} className="mt-3 pt-3 border-t border-slate-200 [overflow-wrap:anywhere]">
        <h4 className="font-medium">{job.title}</h4>
        <p className="text-sm text-slate-600">{[job.company, job.location, job.url && locations[job.eligibility]].filter(Boolean).join(' · ')}</p>
        <div className="flex items-center flex-wrap gap-x-4 text-sm">
          {job.url ? <a className="inline-flex items-center min-h-11 underline" href={job.url} target="_blank" rel="noreferrer">View on {job.source}<ExternalLink size={13} className="ml-1" aria-hidden="true" /></a> : <span className="text-slate-600">{job.source}</span>}
          {job.description_available && job.description ? <button type="button" className="min-h-11 underline" aria-label={'Use description for ' + job.title} onClick={() => {
            onSelect(job.description)
            setImported(job.title + ' loaded into the job description field.')
          }}>Use description</button> : <span className="text-slate-600">Import unavailable. Check the original listing.</span>}
        </div>
      </article>)}
    </div>
  </details>
}
