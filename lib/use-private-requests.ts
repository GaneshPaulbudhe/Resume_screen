'use client'
import { useCallback, useEffect, useRef } from 'react'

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
      const data: T = await response.json()
      if (revision !== version.current) throw new DOMException('Discarded stale response', 'AbortError')
      return { response, data }
    } finally { controllers.current.delete(controller) }
  }, [])
  const blob = useCallback(async (url: string, init: RequestInit = {}) => {
    const revision = version.current, controller = new AbortController()
    controllers.current.add(controller)
    try {
      const response = await fetch(url, { ...init, cache: 'no-store', signal: AbortSignal.any([controller.signal, AbortSignal.timeout(60000)]) })
      if (!response.ok) {
        const data = await response.json().catch(() => null)
        throw new Error(typeof data?.detail === 'string' ? data.detail : `Download failed (${response.status}).`)
      }
      const data = await response.blob()
      if (revision !== version.current) throw new DOMException('Discarded stale download', 'AbortError')
      return data
    } finally { controllers.current.delete(controller) }
  }, [])
  const bufferedFetch = useCallback(async (url: string, init: RequestInit = {}) => {
    const controller = new AbortController(), revision = version.current
    controllers.current.add(controller)
    try {
      const response = await fetch(url, { ...init, cache: 'no-store', signal: AbortSignal.any([
        controller.signal, AbortSignal.timeout(90000), ...(init.signal ? [init.signal] : [])]) })
      const bytes = await response.arrayBuffer()
      if (revision !== version.current || controller.signal.aborted) throw new DOMException('Discarded stale response', 'AbortError')
      return new Response(bytes, { status: response.status, statusText: response.statusText, headers: response.headers })
    } finally { controllers.current.delete(controller) }
  }, [])
  return { version, cancel, json, blob, fetch: bufferedFetch }
}
