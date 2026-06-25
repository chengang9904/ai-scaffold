import type { ApiResponse } from './types'
import { AppError } from '../shared/errors/AppError'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'

export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  const requestId = headers.get('X-Request-Id') ?? crypto.randomUUID()
  headers.set('X-Request-Id', requestId)

  if (!headers.has('Content-Type') && !(init.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers,
  })
  const responseRequestId = response.headers.get('X-Request-Id') ?? undefined
  const traceId = responseRequestId ?? requestId
  const responseText = await response.text()
  let body: Partial<ApiResponse<T>> | undefined

  if (responseText.trim().length > 0) {
    try {
      body = JSON.parse(responseText) as Partial<ApiResponse<T>>
    } catch {
      if (!response.ok) {
        throw new AppError(`HTTP ${response.status}`, 'HTTP_ERROR', traceId)
      }

      throw new AppError('Invalid API response', 'INVALID_RESPONSE', requestId)
    }
  }

  if (!response.ok) {
    throw new AppError(
      body?.message ?? `HTTP ${response.status}`,
      body?.code ?? 'HTTP_ERROR',
      body?.traceId ?? traceId,
    )
  }

  if (body?.success !== true) {
    throw new AppError(
      body?.message ?? 'Invalid API response',
      body?.code ?? 'INVALID_RESPONSE',
      body?.traceId ?? traceId,
    )
  }

  return body.data as T
}
