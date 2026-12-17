import axios, { type InternalAxiosRequestConfig } from 'axios'
import { API_URL, USE_MOCK } from './config'
import { useAuthStore } from '@/stores/auth'

// Plain client for login and token refresh: no token attached, no retry logic.
export const authHttp = axios.create({ baseURL: API_URL })

// Main client for everything else: sends the access token and refreshes it when it expires.
export const http = axios.create({ baseURL: API_URL })

http.interceptors.request.use((config) => {
  const access = useAuthStore.getState().access
  if (access) config.headers.Authorization = 'Bearer ' + access
  return config
})

type RetryConfig = InternalAxiosRequestConfig & { _retried?: boolean }

// Requests that fail together share one refresh call.
let refreshing: Promise<string> | null = null

async function refreshAccess(): Promise<string> {
  const { refresh, setTokens } = useAuthStore.getState()
  if (!refresh) throw new Error('No refresh token')
  const { data } = await authHttp.post<{ access: string; refresh?: string }>('/token/refresh/', { refresh })
  setTokens(data.access, data.refresh ?? refresh)
  return data.access
}

http.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401 && error.config && !USE_MOCK) {
      const original = error.config as RetryConfig
      if (!original._retried && useAuthStore.getState().refresh) {
        original._retried = true
        try {
          refreshing =
            refreshing ??
            refreshAccess().finally(() => {
              refreshing = null
            })
          const access = await refreshing
          original.headers.Authorization = 'Bearer ' + access
          return http(original)
        } catch {
          useAuthStore.getState().clear()
        }
      }
    }
    return Promise.reject(error)
  },
)
