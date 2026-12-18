import { http } from '@/lib/http'
import { USE_MOCK } from '@/lib/config'
import type { Project } from '@/types/api'

export async function createProject(input: Partial<Project>): Promise<Project> {
  if (USE_MOCK) throw new Error('Creating projects is not available in mock mode.')
  const { data } = await http.post<Project>('/projects/', input)
  return data
}