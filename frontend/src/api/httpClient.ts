import type { ApiResponse } from './types'
import { AppError } from '../shared/errors/AppError'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL

export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'X-Request-Id': crypto.randomUUID(),
      ...init.headers,
    },
  })
  const body = (await response.json()) as ApiResponse<T>

  if (!response.ok || !body.success) {
    throw new AppError(body.message, body.code, body.traceId)
  }

  return body.data
}
