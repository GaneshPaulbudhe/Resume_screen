import { memo } from 'react'
import { DisclosureSummary } from '@/components/ui/disclosure-summary'
import { compareWords } from '../lib/word-comparison.mjs'
import styles from './revision-comparison.module.css'

type Edit = { original: string; proposed: string; line: number; id?: string }

export const WordComparison = memo(function WordComparison({ original, proposed, label = 'Proposed' }: {
  original: string; proposed: string; label?: string
}) {
  const { before, after } = compareWords(original, proposed)
  return <div className={styles.columns}>
    <div><strong>Original</strong>{before.map((part, index) => part.changed ? <del key={index}>{part.text}</del> : part.text)}</div>
    <div><strong>{label}</strong>{after.map((part, index) => part.changed ? <ins key={index}>{part.text}</ins> : part.text)}</div>
  </div>
})

export function RevisionComparison({ source, reviewed, edits, order, onUndo, disabled }: {
  source: string; reviewed: string; edits: Edit[]; order: string; onUndo: (edit: Edit) => void; disabled: boolean
}) {
  return <section className={`theme-panel space-y-4 p-5 ${styles.comparison}`} id="reviewed-comparison" tabIndex={-1} aria-label="Revision comparison">
    <h3 className="font-medium">Compare revisions</h3>
    <p className="text-sm text-neutral-600" role="status">{edits.length} accepted {edits.length === 1 ? 'edit' : 'edits'} · {order}. Downloads use the reviewed version.</p>
    {edits.map(edit => <div className="space-y-2" key={edit.line}>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span>Source line {edit.line}</span>
        <button type="button" disabled={disabled} className="theme-secondary px-4 py-2 disabled:opacity-40"
          onClick={() => onUndo(edit)}>{edit.id ? 'Undo this suggestion' : 'Undo this typed edit'}</button>
      </div>
      <WordComparison original={edit.original} proposed={edit.proposed} label="Reviewed" />
    </div>)}
    <details>
      <DisclosureSummary>Compare full documents</DisclosureSummary>
      <div className={styles.columns}>
        <div><strong>Original</strong>{source}</div>
        <div><strong>Reviewed</strong>{reviewed}</div>
      </div>
    </details>
  </section>
}
