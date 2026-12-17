import { authHttp, http } from '../lib/http'
import { USE_MOCK } from '../lib/config'
import { withDelay } from '../lib/delay'

export interface Tokens {
  access: string
  refresh: string
}

export async function login(username: string, password: string): Promise<Tokens> {
  if (USE_MOCK) {
    await withDelay(null, 500)
    return { access: 'mock-access', refresh: 'mock-refresh' }
  }
  const { data } = await authHttp.post<Tokens>('/token/', { username, password })
  return data
}

// Tells the backend to cancel the refresh token. Errors are ignored: we sign out locally either way.
export async function logout(refresh: string | null): Promise<void> {
  if (USE_MOCK || !refresh) return
  try {
    await http.post('/logout/', { refresh })
  } catch {
    // ignore
  }
}
