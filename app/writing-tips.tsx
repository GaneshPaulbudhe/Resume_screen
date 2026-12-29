'use client'
import { ThemedSelect } from '@/components/ui/themed-select'
import { useEffect, useState } from 'react'
import { usePrivateRequests, isCancelled } from '../lib/use-private-requests'

export default function WritingTips({ headers }: { headers: Record<string, string> }) {
  const [available, setAvailable] = useState(false), [topic, setTopic] = useState('evidence')
  const [connection, setConnection] = useState('Checking availability…')
  const [text, setText] = useState(''), [error, setError] = useState(''), [busy, setBusy] = useState(false)
  const requests = usePrivateRequests(), json = requests.json
  useEffect(() => {
    json<{tips: boolean}>('/api/workspace/capabilities?tips_only=true', { headers }).then(({data}) => { setAvailable(data.tips); setConnection(data.tips ? '' : 'Optional tips are unavailable. Core tools remain available.') }).catch(() => setConnection('Unable to check optional tips. Recheck your connection and try again.'))
    // The parent remounts this component when the document or revision changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [json])
  const generate = async () => {
    setBusy(true); setError(''); const version = requests.version.current
    try {
      const { response, data } = await json<{text?: string; detail?: string}>('/api/workspace/tips', { method:'POST',
        headers: { 'Content-Type':'application/json', ...headers }, body: JSON.stringify({topic}) }, 25000)
      if (!response.ok || !data.text) throw new Error(data.detail || 'General writing guidance is unavailable.')
      setText(data.text)
    } catch(e) { if (!isCancelled(e)) setError(e instanceof Error ? e.message : 'Optional tips failed.') }
    finally { if (version === requests.version.current) setBusy(false) }
  }
  return <section className="theme-panel border border-neutral-200 rounded-lg p-5 space-y-3 text-sm">
    <h3 className="font-medium">General AI Writing Tips</h3><p className="text-neutral-500">Optional Gemini tips use fixed general prompts. Your résumé, job description and edits are excluded. Tips cannot approve changes or alter coverage.</p>
    <div className="theme-form-row">
      <label className="theme-form-field block">Writing topic<ThemedSelect aria-label="Writing topic" value={topic} onValueChange={value => { requests.cancel(); setBusy(false); setText(''); setError(''); setTopic(value) }} className="theme-field block w-full border border-neutral-200 rounded-md p-2 mt-2"><option value="evidence">Describe demonstrated skills</option><option value="supporting-role">Describe a supporting contribution</option><option value="metrics">Preserve metrics and qualifiers</option></ThemedSelect></label>
      <div className="theme-form-actions"><button className="theme-secondary border border-neutral-200 rounded-md px-4 py-2 disabled:opacity-40" disabled={!available || busy} onClick={generate}>{busy ? 'Requesting guidance…' : 'Get general AI tips'}</button></div>
    </div>
    {!available && <p className="text-xs text-neutral-500">{connection}</p>}
    {text && <p className="whitespace-pre-wrap">{text}</p>}{error && <p role="alert">{error} You can retry.</p>}
  </section>
}
