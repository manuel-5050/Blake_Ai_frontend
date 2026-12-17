import { http } from '../lib/http'
import { USE_MOCK } from '../lib/config'
import { withDelay } from '../lib/delay'
import { mockProject } from '../mock/data'
import type { Project } from '../types/api'

export async function fetchProjects(): Promise<Project[]> {
  if (USE_MOCK) return withDelay([mockProject])
  const { data } = await http.get<Project[]>('/projects/')
  return data
}
