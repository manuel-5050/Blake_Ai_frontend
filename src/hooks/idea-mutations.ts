import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { generateIdeas, runIdeaAction, type IdeaAction } from '@/api/ideas'
import { errorMessage } from '@/lib/errors'

const DONE: Record<IdeaAction, string> = {
  preview: 'Preview ready',
  accept: 'Idea accepted. A video was added to the queue.',
  dismiss: 'Idea dismissed',
}

export function useIdeaAction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, action }: { id: number; action: IdeaAction }) => runIdeaAction(id, action),
    onSuccess: (_data, { action }) => {
      toast.success(DONE[action])
      queryClient.invalidateQueries({ queryKey: ['ideas'] })
      if (action === 'accept') queryClient.invalidateQueries({ queryKey: ['videos'] })
    },
    onError: (error) => toast.error(errorMessage(error)),
  })
}

export function useGenerateIdeas() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (projectId: number) => generateIdeas(projectId),
    onSuccess: () => {
      toast.success('New ideas added')
      queryClient.invalidateQueries({ queryKey: ['ideas'] })
    },
    onError: (error) => toast.error(errorMessage(error)),
  })
}
