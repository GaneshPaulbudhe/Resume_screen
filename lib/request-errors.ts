export function pdfProblem(file: File): string {
  if (!file.name.toLowerCase().endsWith('.pdf')) return 'Choose a PDF file.'
  if (!file.size) return 'This PDF is empty. Choose another file or paste text.'
  return file.size > 5 * 1024 * 1024 ? 'Choose a PDF of 5 MB or smaller.' : ''
}

export function retryDelay(response: Response) {
  if (response.status !== 429 && response.status !== 503) return 0
  const value = response.headers.get('Retry-After')
  if (!value) return 0
  const seconds = /^\d+$/.test(value) ? Number(value) : Math.ceil((Date.parse(value) - Date.now()) / 1000)
  return Number.isFinite(seconds) && seconds > 0 ? seconds : 0
}

export async function readJson<T>(response: Response): Promise<T> {
  if (response.status === 429 || response.status === 503) {
    const seconds = retryDelay(response)
    if (response.status === 429 || seconds > 0) {
      throw new Error('The service is busy. Try again ' + (seconds > 0 ? 'in ' + seconds + (seconds === 1 ? ' second.' : ' seconds.') : 'shortly.'))
    }
  }
  if ([408, 502, 504].includes(response.status)) throw new Error('The request could not finish. Your inputs are still here. Please retry.')
  try {
    const data = await response.json()
    if (data == null) throw new Error()
    return data
  } catch (error) {
    if (error instanceof DOMException) throw error
    throw new Error(response.ok ? 'The server returned an incomplete response. Please retry.' : 'Service unavailable (' + response.status + '). Your inputs are still here. Please retry shortly.')
  }
}

export function requestError(error: unknown): Error {
  if (error instanceof DOMException && error.name === 'AbortError') return error
  if (error instanceof DOMException && error.name === 'TimeoutError') return new Error('This is taking too long. Your inputs are still here. Please retry, or try a smaller PDF.')
  if (error instanceof TypeError) return new Error('Connection interrupted. Check your connection and retry. Your inputs are still here.')
  return error instanceof Error ? error : new Error('Unable to complete the request. Please retry.')
}
