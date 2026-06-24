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

  expect(fetchMock).toHaveBeenCalledWith('http://localhost:8080/health', {
    headers: {
      'Content-Type': 'application/json',
      'X-Request-Id': '00000000-0000-4000-8000-000000000000',
      Authorization: 'Bearer token',
    },
  })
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
