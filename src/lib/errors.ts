import axios from 'axios'

// Turns any failed request into a short readable message.
export function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 429) return 'Too many attempts. Wait a minute and try again.'
    const data: unknown = error.response?.data
    if (data && typeof data === 'object' && 'detail' in data && typeof data.detail === 'string') {
      return data.detail
    }
    return error.message
  }
  return error instanceof Error ? error.message : 'Something went wrong'
}
