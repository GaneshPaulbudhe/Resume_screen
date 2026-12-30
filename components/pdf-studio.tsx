'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import Image from 'next/image'
import { Printer, ChevronDown, Download, LayoutTemplate, RotateCcw } from 'lucide-react'
import { usePrivateRequests, isCancelled } from '@/lib/use-private-requests'
import { ThemedSelect } from './ui/themed-select'
import { PdfPreview } from './pdf-preview'
import styles from './pdf-studio.module.css'

const designs = {
  classic: { name: 'Classic', description: 'Clean lines for everyday applications.', accent: 'ink', headingFont: 'sans', spacing: 'standard' },
  professional: { name: 'Professional', description: 'Serif headings and fine rules for formal roles.', accent: 'navy', headingFont: 'serif', spacing: 'standard' },
  modern: { name: 'Modern', description: 'Open spacing for project highlights.', accent: 'teal', headingFont: 'sans', spacing: 'comfortable' },
  compact: { name: 'Compact', description: 'Tighter spacing for longer work histories.', accent: 'ink', headingFont: 'sans', spacing: 'compact' },
}
const fields = {
  accent: { label: 'Accent colour', options: ['ink', 'navy', 'teal'] },
  headingFont: { label: 'Heading font', options: ['sans', 'serif'] },
  spacing: { label: 'Spacing', options: ['compact', 'standard', 'comfortable'] },
}
type Style = keyof typeof designs
function defaults(pdfStyle: Style) {
  const { accent, headingFont, spacing } = designs[pdfStyle]
  return { pdfStyle, pdfOptions: { accent, headingFont, spacing } }
}
export const defaultAppearance = defaults('classic')
type Appearance = typeof defaultAppearance
type Props = {
  revision: object
  endpoint: string
  headers: () => Record<string, string>
  disabled: boolean
  pending: boolean
  active?: boolean
  onEdit: () => void
  order: ReactNode
  text: string
  appearance: Appearance
  onChange: (next: Appearance) => void
  children?: ReactNode
  downloadLabel?: string
}

function save(file: Blob, extension = 'pdf') {
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = 'careerlens-resume.' + extension
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}

function WordDownload({ revision, appearance, endpoint, headers, disabled }: Pick<Props, 'revision' | 'appearance' | 'endpoint' | 'headers' | 'disabled'>) {
  const { blob, cancel, version } = usePrivateRequests()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useLayoutEffect(() => {
    setBusy(false)
    setError('')
    return cancel
  }, [revision, appearance, disabled, cancel])

  async function download() {
    const start = version.current
    setBusy(true)
    setError('')
    try {
      const file = await blob(endpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json', ...headers() },
        body: JSON.stringify({ ...revision, ...appearance, exportFormat: 'docx' }),
      }, 'docx')
      if (start === version.current) save(file, 'docx')
    } catch (e) {
      if (start === version.current && !isCancelled(e)) setError(e instanceof Error ? e.message : 'Word export failed. Try again.')
    } finally {
      if (start === version.current) setBusy(false)
    }
  }

  return <>
    <button className="theme-secondary inline-flex items-center gap-2 px-4 py-3 disabled:opacity-50"
      disabled={disabled || busy} onClick={download}>
      <Download size={16} />{busy ? 'Preparing Word…' : 'Download Word (.docx)'}
    </button>
    {error && <p role="alert" className="basis-full">{error}</p>}
  </>
}

export function PdfStudio({ revision, endpoint, headers, disabled, pending, active = true, onEdit, order, text, appearance, onChange, children, downloadLabel = 'Download as PDF' }: Props) {
  const [open, setOpen] = useState(false)
  const [desktop, setDesktop] = useState(false)
  const printPdf = useRef<() => Promise<void>>(null)
  const [printing, setPrinting] = useState(false)
  const [printError, setPrintError] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const [output, setOutput] = useState<{revision: object; appearance: Appearance; file?: Blob; error?: string; busy?: boolean}>()
  const { blob, cancel, version } = usePrivateRequests()
  const current = output?.revision === revision && output.appearance === appearance ? output : undefined
  const { pdfStyle, pdfOptions } = appearance
  const selection = designs[pdfStyle]
  const getHeaders = useRef(headers)
  useLayoutEffect(() => { getHeaders.current = headers })
  useEffect(() => {
    const query = matchMedia('(min-width: 800px)')
    const update = () => setDesktop(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  useLayoutEffect(() => {
    if (output && (!current || (disabled && output.busy))) setOutput(undefined)
  }, [output, current, disabled])
  useLayoutEffect(() => {
    if (!desktop && open && active) dialog.current?.showModal()
    else dialog.current?.close()
  }, [desktop, open, active])
  useLayoutEffect(() => cancel, [revision, appearance, disabled, cancel])

  const prepare = useCallback(async (download: boolean) => {
    const start = version.current
    const key = { revision, appearance }
    setOutput({ ...key, busy: true })
    try {
      const file = await blob(endpoint, { method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getHeaders.current() },
        body: JSON.stringify({ ...revision, ...appearance }) })
      if (version.current !== start) return
      setOutput({ ...key, file })
      if (download) save(file)
    } catch (error) {
      if (version.current === start && !isCancelled(error)) {
        setOutput({ ...key, error: error instanceof Error ? error.message : 'Could not prepare the PDF.' })
      }
    }
  }, [appearance, revision, blob, endpoint, version])

  useEffect(() => {
    if (!active || current || disabled) return
    const timer = setTimeout(() => void prepare(false), 250)
    return () => clearTimeout(timer)
  }, [active, current, disabled, prepare])

  const pdf = current?.file
  const print = async () => {
    setPrinting(true)
    setPrintError(false)
    try { await printPdf.current?.() }
    catch { setPrintError(true) }
    finally { setPrinting(false) }
  }
  const download = <button className="metallic-button inline-flex items-center gap-2 px-5 py-3 text-sm disabled:opacity-50"
    disabled={disabled || current?.busy} onClick={() => current?.file ? save(current.file) : void prepare(true)}>
    <Download size={16} />{downloadLabel}
  </button>
  const status = current?.error ? <div role="alert" className="p-4 space-y-3">
    <p>{selection.name} PDF unavailable. {current.error}</p>
    <button className="theme-secondary px-4 py-2" disabled={disabled} onClick={() => void prepare(false)}>Retry preview</button>
  </div> : <p role="status" className="p-4 min-h-80 motion-safe:animate-pulse">{disabled ? 'Waiting for the reviewed revision…' : 'Preparing reviewed PDF…'}</p>
  const preview = <div className={styles.preview}>{current?.file ? <PdfPreview ref={printPdf} file={current.file} /> : status}</div>
  const controls = <div className={styles.controls}>
        <div className="flex items-center justify-between"><h3 className="text-xl font-medium">Customize</h3>
          <button className="theme-secondary" onClick={() => { setOpen(false); dialog.current?.close() }}>Done</button>
        </div>
        <fieldset>
          <legend className="font-semibold mb-3">Résumé template</legend>
          <div className={styles.grid}>
            {(Object.keys(designs) as Style[]).map(id => <label key={id}>
              <Image unoptimized src={'/templates/' + id + '.png'} width={360} height={509} alt="" />
              <span><input type="radio" name="pdfStyle" checked={pdfStyle === id}
                onChange={() => onChange(defaults(id))} />{designs[id].name}</span>
            </label>)}
          </div>
        </fieldset>
        <p className="text-neutral-600">{selection.description}</p>
        <p className="text-xs text-neutral-500">The preview shows the PDF. Fonts and page breaks may vary in Word.</p>
        {(Object.keys(fields) as (keyof typeof fields)[]).map(key => <div className={styles.field} key={key}>
          <span>{fields[key].label}</span>
          <ThemedSelect aria-label={fields[key].label} value={pdfOptions[key]}
            onValueChange={value => onChange({ pdfStyle, pdfOptions: { ...pdfOptions, [key]: value } })}>
            {fields[key].options.map(value => <option key={value} value={value}>{value[0].toUpperCase() + value.slice(1)}</option>)}
          </ThemedSelect>
        </div>)}
        <button className="flex items-center gap-2 underline underline-offset-4 py-2" onClick={() => onChange(defaults(pdfStyle))}><RotateCcw size={14} />Reset appearance</button>
        {order}
      </div>
  return <section aria-label="Résumé appearance" className={styles.studio}>
    {pending && <p role="status" className="mb-3">Only applied changes appear here. <button className="underline" onClick={onEdit}>Review pending edits</button></p>}
    <div className={styles.actions}>
      <button className="theme-secondary" aria-expanded={open}
        onClick={() => setOpen(!open)}><LayoutTemplate size={16} />Customize</button>
      <button className="theme-secondary" disabled={disabled || !pdf || printing} onClick={print}><Printer size={16}/>{printing ? 'Preparing…' : 'Print'}</button>
      <details className={styles.formats} onKeyDown={e => {
        if (e.key === 'Escape') { e.currentTarget.open = false; e.currentTarget.querySelector('summary')?.focus() }
      }} onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false }}>
        <summary className="theme-secondary cursor-pointer">More formats <ChevronDown size={15}/></summary>
        <div className="theme-panel grid gap-3 p-3">
          <WordDownload {...{ revision, appearance, endpoint, headers, disabled }} />
          {children ?? <button className="theme-secondary" disabled={disabled} onClick={() => save(new Blob([text], {type:'text/plain;charset=utf-8'}),'txt')}>Download text</button>}
        </div>
      </details>
      {download}
    </div>
    <div className={open && desktop ? styles.layout : 'mt-5'}>
      {desktop && open && controls}
      {preview}
    </div>
    {!desktop && <dialog className={styles.dialog} aria-label="Customize résumé" ref={dialog} onClose={() => setOpen(false)}>
      {open && controls}
    </dialog>}
    <details className="mt-5"><summary className="cursor-pointer py-3">View plain text</summary>
      <pre className="theme-inset whitespace-pre-wrap break-words p-4">{text}</pre>
    </details>
    {printError && <p role="alert">Could not print the preview. Download the PDF and print it from your PDF viewer.</p>}
  </section>
}
