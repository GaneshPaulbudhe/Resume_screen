'use client'
import { ThemedSelect } from '@/components/ui/themed-select'
import { DisclosureSummary } from '@/components/ui/disclosure-summary'
import {useState,useRef} from 'react'
import {isCancelled, usePrivateRequests} from '../lib/use-private-requests'
import CareerMatchCard, {type CareerMatch} from './career-match-card'

type Reference={id:string;role:string;experience_min:number;experience_max:number;annual_low:number;annual_high:number;currency:string;pay_basis:string;title:string;url:string;as_of:string;geography:string;method:string;granularity:string;user_provided?:boolean}
type SalaryReport={comparison:string;reason?:string;note:string;location_note:string;date_note?:string;boundary_note?:string;experience_note?:string;reference:Reference;offers:{quote:string;valid:boolean;currency?:string;annual_low?:number;annual_high?:number;reason?:string}[]}
type CareerReport={available:boolean;reason?:string;note?:string;semantic_available?:boolean;roles?:CareerMatch[];experience_context?:{activity_excerpt_count:number;reported_tenure:string[];verified:boolean}}
type Role={code:string;title:string}

const field='theme-field block w-full rounded border border-neutral-200 p-3 mt-2 bg-white'

type HeadersForRequest = () => Record<string, string>
type MarketInputs = { resume: string; jobDescription: string; headers: HeadersForRequest }

export default function MarketTools({ resume, jobDescription, headers }: MarketInputs) {
  return <div className="space-y-5">
    <CareerTools key={'career:' + resume} resume={resume} headers={headers} />
    <SalaryTools key={'salary:' + jobDescription} jobDescription={jobDescription} headers={headers} />
  </div>
}

// Each form owns its request revision. File reads and network requests share the same guard.
function useMarketRequest(headers: HeadersForRequest) {
  const requests = usePrivateRequests()
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  function cancel() {
    requests.cancel()
    setBusy('')
    setError('')
  }
  async function request<T>(url: string, body?: unknown) {
    const { response, data } = await requests.json<T & { detail?: string }>(url, {
      method: body ? 'POST' : 'GET',
      headers: { ...headers(), ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    })
    if (!response.ok || !data) throw new Error(typeof data?.detail === 'string' ? data.detail : 'Could not complete this request. Check your inputs and retry.')
    return data
  }
  async function run<T>(name: string, load: () => Promise<T>, apply: (data: T) => void) {
    cancel()
    const revision = requests.version.current
    setBusy(name)
    try {
      const data = await load()
      if (revision === requests.version.current) apply(data)
    } catch (error) {
      if (revision === requests.version.current && !isCancelled(error)) {
        setError(error instanceof Error ? error.message : 'Please try again.')
      }
    } finally {
      if (revision === requests.version.current) setBusy('')
    }
  }
  return { busy, error, cancel, request, run }
}

function CareerTools({ resume, headers }: Pick<MarketInputs, 'resume' | 'headers'>) {
  const [career,setCareer]=useState<CareerReport|null>(null)
  const [roleQuery,setRoleQuery]=useState('')
  const [roles,setRoles]=useState<Role[]>([])
  const [currentRole,setCurrentRole]=useState('')
  const [targetQuery,setTargetQuery]=useState('')
  const [targetRoles,setTargetRoles]=useState<Role[]>([])
  const [targetRole,setTargetRole]=useState('')
  const { busy, error, cancel, request, run } = useMarketRequest(headers)
  function invalidate() {
    cancel()
    setCareer(null)
  }
  function resetRole(target: boolean) {
    invalidate()
    if (target) {
      setTargetRoles([])
      setTargetRole('')
    } else {
      setRoles([])
      setCurrentRole('')
    }
  }
  function findRoles(target: boolean) {
    resetRole(target)
    const query = target ? targetQuery : roleQuery
    return run(target ? 'targets' : 'roles',
      () => request<{ roles: Role[] }>('/api/career-roles', { query }),
      ({ roles }) => {
        if (!roles?.length) throw new Error(target ? 'No matching target occupation in the catalog.' : 'No matching occupation in the catalog.')
        if (target) setTargetRoles(roles)
        else setRoles(roles)
      })
  }
  function match() {
    setCareer(null)
    return run('career', () => request<CareerReport>('/api/career-recommendations', {
      resume, currentRoleCode: currentRole, targetRoleCodes: targetRole ? [targetRole] : [],
    }), setCareer)
  }
  return <section className="theme-panel border border-neutral-200 rounded-lg p-5 space-y-4">
      <h3 className="font-medium">Career Matches From Your Skills</h3>
      <p className="text-sm text-neutral-500">Compare your demonstrated skills with sourced occupation requirements. Current role is optional. This workflow does not use the experimental historical transition ranking.</p>
      <details className="text-sm"><DisclosureSummary className="cursor-pointer">Confirm current occupation (optional)</DisclosureSummary><div className="mt-3 grid min-w-0 gap-3"><label className="block min-w-0">Current role search<input aria-label="Current role search" className={field} value={roleQuery} maxLength={100} onChange={e=>{resetRole(false);setRoleQuery(e.target.value)}}/></label><button disabled={!!busy||roleQuery.trim().length<2} onClick={()=>findRoles(false)} className="theme-secondary justify-self-start px-4 py-2 disabled:opacity-40">Search current roles</button>{roles.length>0&&<label className="theme-form-field block">Current role<ThemedSelect aria-label="Confirmed current role" className={field} value={currentRole} onValueChange={value =>{invalidate();setCurrentRole(value)}}><option value="">No current role selected</option>{roles.map(r=><option key={r.code} value={r.code}>{r.title}</option>)}</ThemedSelect></label>}</div></details>
      <details className="text-sm"><DisclosureSummary className="cursor-pointer">Compare a specific target role (optional)</DisclosureSummary><div className="mt-3 grid min-w-0 gap-3"><label className="block min-w-0">Target role search<input aria-label="Target role search" className={field} value={targetQuery} maxLength={100} onChange={e=>{resetRole(true);setTargetQuery(e.target.value)}}/></label><button disabled={!!busy||targetQuery.trim().length<2} onClick={()=>findRoles(true)} className="theme-secondary justify-self-start px-4 py-2 disabled:opacity-40">Search target roles</button>{targetRoles.length>0&&<label className="theme-form-field block">Target role<ThemedSelect aria-label="Confirmed target role" className={field} value={targetRole} onValueChange={value =>{invalidate();setTargetRole(value)}}><option value="">Find related occupations automatically</option>{targetRoles.map(r=><option key={r.code} value={r.code}>{r.title}</option>)}</ThemedSelect></label>}</div></details>
      <button onClick={match} disabled={!!busy} className="metallic-button bg-black text-white rounded px-4 py-2 text-sm disabled:opacity-40">{busy==='career'?'Matching your evidence…':'Find career matches'}</button>
      {error&&<p role="alert" className="text-sm">{error}</p>}
      {career&&<>
        <p className="text-xs text-neutral-500">{career.available?career.note:career.reason}</p>
        {career.experience_context&&<p className="text-sm text-neutral-600">{career.experience_context.activity_excerpt_count} activity excerpts considered. {career.experience_context.reported_tenure.length?`Reported tenure: ${career.experience_context.reported_tenure.join(' · ')}. `:'No explicit tenure confirmed. '}Experience and credentials require review.</p>}
        {career.roles?.map(role=><CareerMatchCard key={role.code} role={role} semantic={career.semantic_available!==false}/>)}
      </>}
    </section>
}

function SalaryTools({ jobDescription, headers }: Pick<MarketInputs, 'jobDescription' | 'headers'>) {
  const [references,setReferences]=useState<Reference[]>([])
  const [referenceId,setReferenceId]=useState('')
  const [custom,setCustom]=useState<Record<string,unknown>|null>(null)
  const [offer,setOffer]=useState('')
  const [years,setYears]=useState('')
  const [city,setCity]=useState('India')
  const [basis,setBasis]=useState('unspecified')
  const [salary,setSalary]=useState<SalaryReport|null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const { busy, error, cancel, request, run } = useMarketRequest(headers)
  function invalidate() {
    cancel()
    setSalary(null)
  }
  function loadReferences() {
    return run('references', () => request<{ references: Reference[] }>('/api/salary-references'), ({ references }) => {
      if (!references?.length) throw new Error('No salary references are available.')
      setReferences(references)
      setReferenceId(references.find(r => jobDescription.toLowerCase().includes(r.role.toLowerCase()))?.id || references[0].id)
    })
  }
  function compare() {
    setSalary(null)
    return run('salary', () => request<SalaryReport>('/api/salary-compare', {
      offerText: offer.trim() || jobDescription, referenceId, experienceYears: Number(years),
      city, payBasis: basis, ...(custom ? { reference: custom } : {}),
    }), data => {
      if (!data.reference || typeof data.comparison !== 'string' || !Array.isArray(data.offers)) throw new Error('Incomplete salary report. Retry the comparison.')
      setSalary(data)
    })
  }
  function importReference(file: File) {
    setSalary(null)
    return run('import', async () => {
      if (file.size > 30000) throw new Error('Benchmark files must be under 30 KB.')
      const text = await file.text()
      try {
        const data = JSON.parse(text)
        if (typeof data?.role === 'string' && typeof data?.title === 'string') return data
      } catch { /* Avoid displaying a fragment of the imported file. */ }
      throw new Error('Expected one benchmark object with role, source, date and annual INR ranges.')
    }, setCustom)
  }
  const money=(value:number|undefined,currency='INR')=>value===undefined?'Unavailable':new Intl.NumberFormat('en-IN',{style:'currency',currency,maximumFractionDigits:0}).format(value)
  return <section className="theme-panel border border-neutral-200 rounded-lg p-5 space-y-4">
      <h3 className="font-medium">India Salary Comparison</h3>
      <p className="text-sm text-neutral-500">Use published India references or a benchmark you have permission to use. Figures retain their source year, coverage and compensation basis; no foreign-market or city uplift is invented.</p>
      {!references.length&&<button onClick={loadReferences} disabled={!!busy} className="theme-secondary border border-neutral-200 px-4 py-2 rounded text-sm disabled:opacity-40">Load India salary references</button>}
      {references.length>0&&<label className="theme-form-field block text-sm">Salary reference<ThemedSelect aria-label="Salary reference" className={field} value={custom?'custom':referenceId} onValueChange={value =>{setCustom(null);setReferenceId(value);invalidate()}}>{custom&&<option value="custom">User benchmark: {String(custom.role)}</option>}{references.map(r=><option key={r.id} value={r.id}>{r.role} · {r.experience_max===60?`${r.experience_min}+`:`${r.experience_min}–${r.experience_max}`} years · {r.granularity} · {r.as_of}</option>)}</ThemedSelect></label>}
      <div className="grid sm:grid-cols-2 gap-4"><label className="text-sm">Confirmed years of experience<input aria-label="Salary experience years" type="number" min="0" max="60" step="0.5" value={years} onChange={e=>{setYears(e.target.value);invalidate()}} className={field}/></label><label className="text-sm">Indian location<input aria-label="Salary location" value={city} maxLength={100} onChange={e=>{setCity(e.target.value);invalidate()}} className={field}/></label></div>
      <label className="block text-sm">Offer salary text<input aria-label="Offer salary text" value={offer} maxLength={1500} onChange={e=>{setOffer(e.target.value);invalidate()}} className={field} placeholder="For example: INR 8–12 LPA CTC"/><span className="block text-xs text-neutral-500 mt-2">Leave blank to extract salary from the analyzed job description. Enter one range; separate bonus and equity components.</span></label>
      <label className="theme-form-field block text-sm">Compensation basis<ThemedSelect aria-label="Compensation basis" value={basis} onValueChange={value =>{setBasis(value);invalidate()}} className={field}><option value="unspecified">Use explicitly stated basis, otherwise unknown</option><option value="ctc">I confirm this is annual CTC</option><option value="base">I confirm this is base salary</option></ThemedSelect></label>
      <div className="flex flex-wrap gap-3"><button disabled={!!busy||(!referenceId&&!custom)||years===''||Number(years)<0||Number(years)>60} onClick={compare} className="metallic-button bg-black text-white px-4 py-2 rounded text-sm disabled:opacity-40">{busy==='salary'?'Comparing…':'Compare salary'}</button><button onClick={()=>fileInput.current?.click()} className="text-sm underline">Use a local benchmark JSON</button><input ref={fileInput} aria-label="Import salary benchmark" type="file" accept=".json,application/json" className="hidden" onChange={e=>{if(e.target.files?.[0])importReference(e.target.files[0]);e.target.value=''}}/></div>
      {custom&&<p className="text-xs text-neutral-500">Using {String(custom.title)}. User-supplied source values are not independently verified. Import stays in this tab and is not saved.</p>}
      {error&&<p role="alert" className="text-sm">{error}</p>}
      {salary&&<div className="text-sm space-y-3 border-t border-neutral-100 pt-4"><p role="status" className="font-medium">{salary.comparison.replaceAll('_',' ')}</p>{salary.reason&&<p>{salary.reason}</p>}<p>Reference: {money(salary.reference.annual_low)}–{money(salary.reference.annual_high)} annually · {salary.reference.pay_basis.toUpperCase()}</p>{salary.offers.map((o,i)=><p key={i}>{o.valid?`Offer normalized: ${money(o.annual_low,o.currency)}–${money(o.annual_high,o.currency)} annually`:o.reason}<span className="block text-xs text-neutral-500">Extracted: “{o.quote}”</span></p>)}<a href={salary.reference.url} target="_blank" rel="noopener noreferrer" className="underline block">{salary.reference.title} · {salary.reference.as_of}</a><p className="text-xs text-neutral-500">{salary.reference.geography}. {salary.reference.method}. {salary.location_note} {salary.date_note} {salary.boundary_note} {salary.experience_note} {salary.note}</p></div>}
    </section>
}
