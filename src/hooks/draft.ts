import { useCallback, useState } from 'react'

function read(key: string, fallback: string): string {
  try {
    return window.sessionStorage.getItem(key) ?? fallback
  } catch {
    return fallback
  }
}

/**
 * Like useState for a text field, but the text is also kept in the browser's session storage,
 * so it is still there after you leave the page and come back (or refresh).
 * It is cleared when the browser tab closes, or when clear() is called after a successful send.
 * Do not use it for passwords or API keys.
 */
export function useDraft(key: string, initial = '') {
  const [value, setValue] = useState(() => read(key, initial))

  const update = useCallback(
    (next: string) => {
      setValue(next)
      try {
        window.sessionStorage.setItem(key, next)
      } catch {
        // storage is unavailable, so the draft just will not survive leaving the page
      }
    },
    [key],
  )

  const clear = useCallback(() => {
    setValue(initial)
    try {
      window.sessionStorage.removeItem(key)
    } catch {
      // nothing to remove
    }
  }, [key, initial])

  return [value, update, clear] as const
}