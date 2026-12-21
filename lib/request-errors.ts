export async function readJson<T>(response: Response): Promise<T> {
  let data: T
  try { data = await response.json() }
  catch { throw new Error(response.ok ? 'The server returned an incomplete response. Please retry.' : `Service unavailable (${response.status}). Your inputs are still here. Please retry shortly.`) }
  if (!response.ok && [408, 429, 502, 503, 504].includes(response.status)) {
    const retry = Number(response.headers.get('Retry-After'))
    throw new Error(response.status === 429 ? `The service is busy. Try again ${retry > 0 ? `in ${retry} seconds` : 'shortly'}.` : 'The request could not finish. Your inputs are still here. Retry or paste text instead of a PDF.')
  }
  return data
}

export function requestError(error: unknown): Error {
  if (error instanceof DOMException && error.name === 'AbortError') return error
  if (error instanceof DOMException && error.name === 'TimeoutError') return new Error('This is taking too long. Your inputs are still here. Please retry, or try a smaller PDF.')
  if (error instanceof TypeError) return new Error('Connection interrupted. Check your connection and retry. Your inputs are still here.')
  return error instanceof Error ? error : new Error('Unable to complete the request. Please retry.')
}
