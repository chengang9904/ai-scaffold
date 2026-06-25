import { afterEach, beforeEach, expect, test, vi } from 'vitest'

const originalFetch = globalThis.fetch

beforeEach(() => {
  vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:8080')
  vi.spyOn(globalThis.crypto, 'randomUUID').mockReturnValue('00000000-0000-4000-8000-000000000000')
})

afterEach(() => {
  globalThis.fetch = originalFetch
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

test('unwraps successful API responses and sends default request headers', async () => {
  const { request } = await import('./httpClient')
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(
      JSON.stringify({
        success: true,
        code: 'OK',
        message: 'ok',
        data: { name: 'scaffold' },
        traceId: 'trace-success',
      }),
      { status: 200 },
    ),
  )
  globalThis.fetch = fetchMock

  await expect(
    request<{ name: string }>('/health', { headers: { Authorization: 'Bearer token' } }),
  ).resolves.toEqual({
    name: 'scaffold',
  })

  const [, init] = fetchMock.mock.calls[0] as [string, RequestInit]
  const headers = init.headers as Headers
  expect(headers.get('Content-Type')).toBe('application/json')
  expect(headers.get('X-Request-Id')).toBe('00000000-0000-4000-8000-000000000000')
  expect(headers.get('Authorization')).toBe('Bearer token')
})

test('preserves tuple array headers and existing content type', async () => {
  const { request } = await import('./httpClient')
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(
      JSON.stringify({
        success: true,
        code: 'OK',
        message: 'ok',
        data: { uploaded: true },
        traceId: 'trace-success',
      }),
      { status: 200 },
    ),
  )
  globalThis.fetch = fetchMock

  await request('/upload', {
    method: 'POST',
    body: 'plain text',
    headers: [
      ['Authorization', 'Bearer tuple'],
      ['Content-Type', 'text/plain'],
    ],
  })

  const [, init] = fetchMock.mock.calls[0] as [string, RequestInit]
  const headers = init.headers as Headers
  expect(headers.get('Authorization')).toBe('Bearer tuple')
  expect(headers.get('Content-Type')).toBe('text/plain')
  expect(headers.get('X-Request-Id')).toBe('00000000-0000-4000-8000-000000000000')
})

test('preserves Headers instances and does not force JSON content type for FormData', async () => {
  const { request } = await import('./httpClient')
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(
      JSON.stringify({
        success: true,
        code: 'OK',
        message: 'ok',
        data: { uploaded: true },
        traceId: 'trace-success',
      }),
      { status: 200 },
    ),
  )
  globalThis.fetch = fetchMock
  const formData = new FormData()
  formData.set('file', 'contents')

  await request('/upload', {
    method: 'POST',
    body: formData,
    headers: new Headers([
      ['Authorization', 'Bearer headers-instance'],
      ['X-Request-Id', 'existing-request-id'],
    ]),
  })

  const [, init] = fetchMock.mock.calls[0] as [string, RequestInit]
  const headers = init.headers as Headers
  expect(headers.get('Authorization')).toBe('Bearer headers-instance')
  expect(headers.get('X-Request-Id')).toBe('existing-request-id')
  expect(headers.has('Content-Type')).toBe(false)
})

test('throws an AppError when the API response is unsuccessful', async () => {
  const { AppError } = await import('../shared/errors/AppError')
  const { request } = await import('./httpClient')
  globalThis.fetch = vi.fn().mockResolvedValue(
    new Response(
      JSON.stringify({
        success: false,
        code: 'VALIDATION_ERROR',
        message: 'Invalid input',
        data: null,
        traceId: 'trace-failure',
      }),
      { status: 400 },
    ),
  )

  await expect(request('/bad-request')).rejects.toEqual(
    new AppError('Invalid input', 'VALIDATION_ERROR', 'trace-failure'),
  )
})

test('throws an AppError with HTTP fallback for non-JSON error responses', async () => {
  const { AppError } = await import('../shared/errors/AppError')
  const { request } = await import('./httpClient')
  globalThis.fetch = vi.fn().mockResolvedValue(
    new Response('not json', {
      status: 500,
      headers: { 'X-Request-Id': 'response-request-id' },
    }),
  )

  await expect(request('/server-error')).rejects.toEqual(
    new AppError('HTTP 500', 'HTTP_ERROR', 'response-request-id'),
  )
})

test('throws an AppError when successful responses are malformed', async () => {
  const { AppError } = await import('../shared/errors/AppError')
  const { request } = await import('./httpClient')
  globalThis.fetch = vi.fn().mockResolvedValue(new Response('not json', { status: 200 }))

  await expect(request('/malformed')).rejects.toEqual(
    new AppError(
      'Invalid API response',
      'INVALID_RESPONSE',
      '00000000-0000-4000-8000-000000000000',
    ),
  )
})

test('throws an AppError when successful response envelopes are invalid', async () => {
  const { AppError } = await import('../shared/errors/AppError')
  const { request } = await import('./httpClient')
  globalThis.fetch = vi.fn().mockResolvedValue(
    new Response(
      JSON.stringify({
        success: false,
        code: 'UNEXPECTED_STATE',
        message: 'Unexpected state',
        traceId: 'trace-invalid-success',
      }),
      { status: 200 },
    ),
  )

  await expect(request('/invalid-envelope')).rejects.toEqual(
    new AppError('Unexpected state', 'UNEXPECTED_STATE', 'trace-invalid-success'),
  )
})
