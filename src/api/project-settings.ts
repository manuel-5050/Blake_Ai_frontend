import { http } from '@/lib/http'
import { USE_MOCK } from '@/lib/config'
import { withDelay } from '@/lib/delay'
import { mockProject } from '@/mock/data'
import type { Project } from '@/types/api'

export async function updateProject(id: number, patch: Partial<Project>): Promise<void> {
  if (USE_MOCK) {
    await withDelay(null, 500)
    Object.assign(mockProject, patch)
    return
  }
  await http.patch('/projects/' + id + '/', patch)
}
