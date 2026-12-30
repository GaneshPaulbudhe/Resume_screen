'use client'
import { useEffect, useState } from 'react'

export function RequestProgress({ label, onCancel, skeleton = true }: { label: string; onCancel?: () => void; skeleton?: boolean }) {
  const [visible, setVisible] = useState(false)
  const [slow, setSlow] = useState(false)
  useEffect(() => { const a = setTimeout(() => setVisible(true), 200), b = setTimeout(() => setSlow(true), 8000)
    return () => { clearTimeout(a); clearTimeout(b) } }, [])
  return <section className="theme-panel request-progress p-5 space-y-4" aria-busy="true">
    <p role="status" aria-live="polite">{label}</p>
    {slow && <p className="text-sm text-neutral-500">Still working. You can change tabs while this finishes. Stopping the wait may leave processing running on the server.</p>}
    {visible && skeleton && <div className="skeleton-grid" aria-hidden="true">{[0, 1, 2].map(i => <div className="skeleton-card" key={i}><div /><div /><div /></div>)}</div>}
    {onCancel && <button type="button" className="theme-secondary px-4 py-2 text-sm" onClick={onCancel}>Stop waiting</button>}
  </section>
}
