import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { createProject } from '@/api/project-create'
import { setActiveProjectId } from '@/hooks/active-project'
import { errorMessage } from '@/lib/errors'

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

export function useCreateProject() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createProject,
    onSuccess: async (project) => {
      // Wait for the project list to include the new project, then switch to it.
      await queryClient.invalidateQueries({ queryKey: ['projects'] })
      setActiveProjectId(project.id)
      toast.success('Project created. You are now working in it.')
    },
    onError: (error) => toast.error(fieldMessage(error)),
  })
}