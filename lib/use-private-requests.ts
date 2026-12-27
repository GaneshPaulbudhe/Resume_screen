'use client'
import { useCallback, useEffect, useRef } from 'react'
import { readJson, requestError } from './request-errors'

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
      const response = await fetch(url, { ...init, cache: 'no-store',
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(timeout), ...(init.signal ? [init.signal] : [])]) })
      checkPermission(response.status, init.headers)
      const data = await readJson<T>(response)
      if (revision !== version.current) throw new DOMException('Discarded stale response', 'AbortError')
      return { response, data }
    } catch (error) { throw requestError(error) } finally { controllers.current.delete(controller) }
  }, [])
  const blob = useCallback(async (url: string, init: RequestInit = {}) => {
    const revision = version.current, controller = new AbortController()
    controllers.current.add(controller)
    try {
      const response = await fetch(url, { ...init, cache: 'no-store', signal: AbortSignal.any([controller.signal, AbortSignal.timeout(60000)]) })
      checkPermission(response.status, init.headers)
      if (!response.ok) {
        const data = await response.json().catch(() => null)
        throw new Error(typeof data?.detail === 'string' ? data.detail : `Download failed (${response.status}).`)
      }
      const data = await response.blob()
      if (revision !== version.current) throw new DOMException('Discarded stale download', 'AbortError')
      return data
    } catch (error) { throw requestError(error) } finally { controllers.current.delete(controller) }
  }, [])
  const bufferedFetch = useCallback(async (url: string, init: RequestInit = {}) => {
    const controller = new AbortController(), revision = version.current
    controllers.current.add(controller)
    try {
      const response = await fetch(url, { ...init, cache: 'no-store', signal: AbortSignal.any([
        controller.signal, AbortSignal.timeout(90000), ...(init.signal ? [init.signal] : [])]) })
      checkPermission(response.status, init.headers)
      const bytes = await response.arrayBuffer()
      if (revision !== version.current || controller.signal.aborted) throw new DOMException('Discarded stale response', 'AbortError')
      const buffered = new Response(bytes, { status: response.status, statusText: response.statusText, headers: response.headers })
      if (!response.ok) await readJson(buffered.clone())
      return buffered
    } catch (error) { throw requestError(error) } finally { controllers.current.delete(controller) }
  }, [])
  const upload = useCallback(<T,>(url: string, body: FormData, headers: Record<string, string>, progress: (sent: number, total: number) => void) => {
    const revision = version.current, controller = new AbortController()
    controllers.current.add(controller)
    return new Promise<{ response: Response; data: T }>((resolve, reject) => {
      const xhr = new XMLHttpRequest()
      const finish = () => { controllers.current.delete(controller); controller.signal.removeEventListener('abort', abort) }
      const abort = () => xhr.abort()
      controller.signal.addEventListener('abort', abort)
      xhr.open('POST', url); xhr.timeout = 180000
      Object.entries(headers).forEach(([name, value]) => xhr.setRequestHeader(name, value))
      xhr.upload.onprogress = e => progress(e.loaded, e.lengthComputable ? e.total : 0)
      xhr.onload = async () => {
        finish()
        if (revision !== version.current) { reject(new DOMException('Cancelled', 'AbortError')); return }
        try {
          checkPermission(xhr.status, headers)
          const response = new Response(xhr.responseText, { status: xhr.status, headers: { 'Content-Type': xhr.getResponseHeader('Content-Type') || '', 'Retry-After': xhr.getResponseHeader('Retry-After') || '' } })
          const data = await readJson<T>(response)
          if (revision !== version.current) throw new DOMException('Cancelled', 'AbortError')
          resolve({ response, data })
        } catch (e) { reject(requestError(e)) }
      }
      xhr.onerror = () => { finish(); reject(requestError(new TypeError('Upload interrupted'))) }
      xhr.ontimeout = () => { finish(); reject(requestError(new DOMException('Timeout', 'TimeoutError'))) }
      xhr.onabort = () => { finish(); reject(new DOMException('Cancelled', 'AbortError')) }
      xhr.send(body)
    })
  }, [])
  return { version, cancel, json, blob, upload, fetch: bufferedFetch }
}
