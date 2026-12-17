import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { updateProject } from '@/api/project-settings'
import { errorMessage } from '@/lib/errors'
import type { Project } from '@/types/api'

// The backend answers validation problems as { field: ["message"] }.
function fieldMessage(error: unknown): string {
  const data = (error as { response?: { data?: unknown } }).response?.data
  if (data && typeof data === 'object' && !('detail' in data)) {
    const parts = Object.entries(data as Record<string, unknown>).map(
      ([key, value]) => key.replace(/_/g, ' ') + ': ' + (Array.isArray(value) ? value.join(' ') : String(value)),
    )
    if (parts.length > 0) return parts.join(' | ')
  }
  return errorMessage(error)
}

export function useUpdateProject() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, patch }: { id: number; patch: Partial<Project> }) => updateProject(id, patch),
    onSuccess: () => {
      toast.success('Project settings saved. New videos will use them.')
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
    onError: (error) => toast.error(fieldMessage(error)),
  })
}
