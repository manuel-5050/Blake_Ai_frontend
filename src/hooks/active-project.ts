import { useSyncExternalStore } from 'react'
import type { Project } from '@/types/api'

const STORAGE_KEY = 'blake:active-project'
const listeners = new Set<() => void>()

function readSaved(): number | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const id = raw == null ? NaN : Number(raw)
    return Number.isInteger(id) ? id : null
  } catch {
    return null
  }
}

let current: number | null = readSaved()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Choose which project every page works on. It is remembered in this browser. */
export function setActiveProjectId(id: number) {
  current = id
  try {
    window.localStorage.setItem(STORAGE_KEY, String(id))
  } catch {
    // storage is unavailable, so the choice only lasts until the page is reloaded
  }
  listeners.forEach((listener) => listener())
}

/** The project the person chose, or the first project if none was chosen (or it no longer exists). */
export function useActiveProject(projects: Project[] | undefined): Project | undefined {
  const selectedId = useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  )
  if (!projects || projects.length === 0) return undefined
  return projects.find((p) => p.id === selectedId) ?? projects[0]
}