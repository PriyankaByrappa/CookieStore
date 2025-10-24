export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export interface ApiOptions<TBody = unknown> {
  method?: HttpMethod
  body?: TBody
  headers?: Record<string, string>
  signal?: AbortSignal
}

export interface ApiError extends Error {
  status?: number
  details?: unknown
}

const JSON_HEADERS = {
  'Content-Type': 'application/json',
  Accept: 'application/json',
}

function getAuthToken(): string | null {
  try {
    return localStorage.getItem('auth_token')
  } catch {
    return null
  }
}

export async function apiFetch<TResponse = unknown, TBody = unknown>(
  path: string,
  options: ApiOptions<TBody> = {}
): Promise<TResponse> {
  const { method = 'GET', body, headers, signal } = options

  const authToken = getAuthToken()
  const baseUrl = 'http://localhost:8080'
  const fullPath = path.startsWith('/api') ? `${baseUrl}${path}` : `${baseUrl}/api${path}`
  
  const response = await fetch(fullPath, {
    method,
    headers: {
      ...JSON_HEADERS,
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...(headers || {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal,
  })

  const contentType = response.headers.get('content-type') || ''
  const isJson = contentType.includes('application/json')
  const payload = isJson ? await response.json().catch(() => null) : null

  if (!response.ok) {
    const error: ApiError = new Error(
      (payload && (payload.message as string)) || `Request failed with ${response.status}`
    )
    error.status = response.status
    error.details = payload
    throw error
  }

  return (payload as TResponse) ?? (undefined as unknown as TResponse)
}
