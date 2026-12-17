import { useSyncExternalStore } from 'react'

const MOBILE_BREAKPOINT = 768 // same as Tailwind's md
const QUERY = '(max-width: ' + (MOBILE_BREAKPOINT - 1) + 'px)'

function subscribe(callback: () => void) {
  const mql = window.matchMedia(QUERY)
  mql.addEventListener('change', callback)
  return () => mql.removeEventListener('change', callback)
}

// true when the screen is narrower than 768px; updates when the window is resized.
export function useIsMobile(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  )
}
