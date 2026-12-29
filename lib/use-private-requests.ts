'use client'
import { useCallback, useEffect, useRef } from 'react'
import { readJson, requestError, retryDelay } from './request-errors'

export function checkPermission(status: number, headers?: HeadersInit) {
  if (status !== 403) return
  const token = new Headers(headers).get('X-CareerLens-Consent')
  if (token) window.dispatchEvent(new CustomEvent('careerlens-permission-expired', { detail: token }))
}

export const isCancelled = (error: unknown) => error instanceof DOMException && error.name === 'AbortError'

/** Requests are cancelled on unmount and stale responses cannot outlive their input revision. */
export function usePrivateRequests() {
  const version = useRef(0)
  const controllers = useRef(new Set<AbortController>())
  const retryAt = useRef(new Map<string, number>())
  const checkDelay = useCallback((url: string) => {
    const seconds = Math.ceil(((retryAt.current.get(url) ?? 0) - Date.now()) / 1000)
    if (seconds > 0) throw new Error('The service is busy. Try again in ' + seconds + (seconds === 1 ? ' second.' : ' seconds.'))
    retryAt.current.delete(url)
  }, [])
  const inspect = useCallback((url: string, response: Response, revision: number, headers?: HeadersInit) => {
    if (revision !== version.current) throw new DOMException('Cancelled', 'AbortError')
    checkPermission(response.status, headers)
    const seconds = retryDelay(response)
    if (seconds) retryAt.current.set(url, Date.now() + seconds * 1000)
  }, [])
  const cancel = useCallback(() => {
    version.current++
    controllers.current.forEach(controller => controller.abort())
    controllers.current.clear()
  }, [])
  useEffect(() => cancel, [cancel])
  const json = useCallback(async <T,>(url: string, init: RequestInit = {}, timeout = 90000) => {
    const revision = version.current, controller = new AbortController()
    controllers.current.add(controller)
    try {
      checkDelay(url)
      const response = await fetch(url, { ...init, cache: 'no-store',
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(timeout), ...(init.signal ? [init.signal] : [])]) })
      inspect(url, response, revision, init.headers)
      const data = await readJson<T>(response)
      if (revision !== version.current) throw new DOMException('Discarded stale response', 'AbortError')
      return { response, data }
    } catch (error) {
      if (revision !== version.current) throw new DOMException('Cancelled', 'AbortError')
      throw requestError(error)
    } finally { controllers.current.delete(controller) }
  }, [checkDelay, inspect])
  const blob = useCallback(async (url: string, init: RequestInit = {}, format: 'pdf' | 'docx' = 'pdf') => {
    const revision = version.current, controller = new AbortController()
    controllers.current.add(controller)
    try {
      checkDelay(url)
      const response = await fetch(url, { ...init, cache: 'no-store', signal: AbortSignal.any([controller.signal, AbortSignal.timeout(60000)]) })
      inspect(url, response, revision, init.headers)
      if (!response.ok) {
        const data = await readJson<{ detail?: string }>(response)
        throw new Error(typeof data?.detail === 'string' ? data.detail : `Download failed (${response.status}).`)
      }
      const data = await response.blob()
      if (format === 'docx') {
        if (data.type !== 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
            await data.slice(0, 4).text() !== 'PK\x03\x04') {
          throw new Error('The server did not return a Word document. Please retry.')
        }
      } else if (data.type !== 'application/pdf' || await data.slice(0, 5).text() !== '%PDF-') {
        throw new Error('The server did not return a PDF. Your reviewed document is still available. Please retry.')
      }
      if (revision !== version.current) throw new DOMException('Discarded stale download', 'AbortError')
      return data
    } catch (error) {
      if (revision !== version.current) throw new DOMException('Cancelled', 'AbortError')
      throw requestError(error)
    } finally { controllers.current.delete(controller) }
  }, [checkDelay, inspect])
  const bufferedFetch = useCallback(async (url: string, init: RequestInit = {}) => {
    const controller = new AbortController(), revision = version.current
    controllers.current.add(controller)
    try {
      checkDelay(url)
      const response = await fetch(url, { ...init, cache: 'no-store', signal: AbortSignal.any([
        controller.signal, AbortSignal.timeout(90000), ...(init.signal ? [init.signal] : [])]) })
      inspect(url, response, revision, init.headers)
      const bytes = await response.arrayBuffer()
      if (revision !== version.current || controller.signal.aborted) throw new DOMException('Discarded stale response', 'AbortError')
      const buffered = new Response(bytes, { status: response.status, statusText: response.statusText, headers: response.headers })
      if (!response.ok) await readJson(buffered.clone())
      return buffered
    } catch (error) {
      if (revision !== version.current) throw new DOMException('Cancelled', 'AbortError')
      throw requestError(error)
    } finally { controllers.current.delete(controller) }
  }, [checkDelay, inspect])
  const upload = useCallback(async <T,>(url: string, body: FormData, headers: Record<string, string>, progress: (sent: number, total: number) => void) => {
    checkDelay(url)
    const revision = version.current, controller = new AbortController()
    controllers.current.add(controller)
    return new Promise<{ response: Response; data: T }>((resolve, reject) => {
      const xhr = new XMLHttpRequest()
      const finish = () => { controllers.current.delete(controller); controller.signal.removeEventListener('abort', abort) }
      const abort = () => xhr.abort()
      controller.signal.addEventListener('abort', abort)
      xhr.open('POST', url); xhr.timeout = 180000
      Object.entries(headers).forEach(([name, value]) => xhr.setRequestHeader(name, value))
      xhr.upload.onprogress = e => revision === version.current && progress(e.loaded, e.lengthComputable ? e.total : 0)
      xhr.onload = async () => {
        finish()
        if (revision !== version.current) { reject(new DOMException('Cancelled', 'AbortError')); return }
        try {
          const response = new Response(xhr.responseText, { status: xhr.status, headers: { 'Content-Type': xhr.getResponseHeader('Content-Type') || '', 'Retry-After': xhr.getResponseHeader('Retry-After') || '' } })
          inspect(url, response, revision, headers)
          const data = await readJson<T>(response)
          if (revision !== version.current) throw new DOMException('Cancelled', 'AbortError')
          resolve({ response, data })
        } catch (e) { reject(revision === version.current ? requestError(e) : new DOMException('Cancelled', 'AbortError')) }
      }
      xhr.onerror = () => { finish(); reject(requestError(new TypeError('Upload interrupted'))) }
      xhr.ontimeout = () => { finish(); reject(requestError(new DOMException('Timeout', 'TimeoutError'))) }
      xhr.onabort = () => { finish(); reject(new DOMException('Cancelled', 'AbortError')) }
      xhr.send(body)
    })
  }, [checkDelay, inspect])
  return { version, cancel, json, blob, upload, fetch: bufferedFetch }
}
