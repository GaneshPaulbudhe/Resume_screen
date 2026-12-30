'use client'

import { useEffect, useRef, useState, useImperativeHandle, type Ref } from 'react'
import type { PDFDocumentProxy, PDFDocumentLoadingTask, RenderTask } from 'pdfjs-dist'
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react'
import styles from './pdf-studio.module.css'

export function PdfPreview({ file, ref }: { file: Blob; ref: Ref<() => Promise<void>> }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [doc, setDoc] = useState<PDFDocumentProxy>()
  const [page, setPage] = useState(1)
  const [painted, setPainted] = useState(0)
  const [zoom, setZoom] = useState(100)
  const [failed, setFailed] = useState(false)

  const frame = useRef<HTMLIFrameElement | null>(null)
  useEffect(() => () => frame.current?.remove(), [])
  useImperativeHandle(ref, () => async () => {
    if (!doc) throw new Error('Preview unavailable')
    // Use the loaded PDF, including pages the user has not scrolled to.
    frame.current?.remove()
    const host = document.createElement('iframe')
    frame.current = host
    host.title = 'Print résumé'
    host.tabIndex = -1
    host.style.cssText = 'position:fixed;left:-10000px;top:0;width:210mm;height:297mm;border:0'
    document.body.append(host)
    try {
      const target = host.contentDocument!
      const style = target.createElement('style')
      style.textContent = '@page{size:A4;margin:0}body{margin:0}canvas{display:block;width:210mm;height:296.9mm;break-after:page}canvas:last-child{break-after:auto}'
      target.head.append(style)
      for (let i = 1; i <= doc.numPages; i++) {
        const current = await doc.getPage(i)
        const viewport = current.getViewport({scale: 2})
        const surface = target.createElement('canvas')
        surface.width = Math.ceil(viewport.width)
        surface.height = Math.ceil(viewport.height)
        target.body.append(surface)
        await current.render({canvas: surface, viewport}).promise
      }
      if (!host.isConnected) return
      host.contentWindow!.addEventListener('afterprint', () => host.remove(), {once:true})
      host.contentWindow!.print()
    } catch (error) {
      host.remove()
      throw error
    }
  }, [doc])
  useEffect(() => {
    let active = true
    let task: PDFDocumentLoadingTask | undefined
    async function open() {
      const pdf = await import('pdfjs-dist')
      pdf.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString()
      const data = await file.arrayBuffer()
      if (!active) return
      task = pdf.getDocument({ data, useSystemFonts: false })
      const document = await task.promise
      if (active) setDoc(document)
    }
    open().catch(() => { if (active) setFailed(true) })
    return () => { active = false; void task?.destroy() }
  }, [file])

  useEffect(() => {
    if (!doc) return
    let active = true
    let task: RenderTask | undefined
    doc.getPage(page).then(async current => {
      if (!active || !canvas.current) return
      const viewport = current.getViewport({ scale: 2.5 })
      const surface = canvas.current
      surface.parentElement?.scrollTo(0, 0)
      surface.width = Math.ceil(viewport.width)
      surface.height = Math.ceil(viewport.height)
      task = current.render({ canvas: surface, viewport })
      await task.promise
      if (active) setPainted(page)
    }).catch(() => { if (active) setFailed(true) })
    return () => { active = false; task?.cancel() }
  }, [doc, page])

  if (failed) return <p role="alert" className="p-5">This browser couldn’t display the preview. You can still download the PDF.</p>
  const label = 'Page ' + page + ' of ' + doc?.numPages
  return <>
    {doc && <div className={styles.toolbar}>
      <button aria-label="Previous page" disabled={page === 1} onClick={() => setPage(page - 1)}><ChevronLeft /></button>
      <span aria-live="polite">{label}</span>
      <button aria-label="Next page" disabled={page === doc.numPages} onClick={() => setPage(page + 1)}><ChevronRight /></button>
      <button aria-label="Zoom out" disabled={zoom === 100} onClick={() => setZoom(zoom - 25)}><ZoomOut /></button>
      <span>{zoom}%</span>
      <button aria-label="Zoom in" disabled={zoom === 200} onClick={() => setZoom(zoom + 25)}><ZoomIn /></button>
    </div>}
    {painted !== page && <p role="status" className="p-3">Rendering page…</p>}
    <div className={styles.paper} tabIndex={0} aria-label="PDF preview">
      <canvas ref={canvas} hidden={painted !== page} aria-label={painted === page ? label : undefined}
        style={{ width: zoom + '%', maxWidth: 'none' }} />
    </div>
  </>
}
