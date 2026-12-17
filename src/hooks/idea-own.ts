import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { suggestIdea, updateIdea } from '@/api/ideas'
import { errorMessage } from '@/lib/errors'

export function useSuggestIdea() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ projectId, text }: { projectId: number; text: string }) => suggestIdea(projectId, text),
    onSuccess: () => {
      toast.success('Your idea was tightened up and added to Suggested.')
      queryClient.invalidateQueries({ queryKey: ['ideas'] })
    },
    onError: (error) => toast.error(errorMessage(error)),
  })
}

export function useUpdateIdea() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, title, angle }: { id: number; title: string; angle: string }) =>
      updateIdea(id, { title, angle }),
    onSuccess: () => {
      toast.success('Idea saved.')
      queryClient.invalidateQueries({ queryKey: ['ideas'] })
    },
    onError: (error) => toast.error(errorMessage(error)),
  })
}