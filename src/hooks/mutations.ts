import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { runVideoAction, type ActionPayload, type VideoAction } from '@/api/videos'
import { errorMessage } from '@/lib/errors'

const DONE: Record<VideoAction, string> = {
  start: 'Video started',
  approve: 'Video approved',
  reject: 'Video rejected',
  'approve-budget': 'Extra budget approved',
  rebuild: 'Rebuild started',
  'retry-step': 'Step restarted. The agent is working.',
}

export function useVideoAction(id: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ action, payload }: { action: VideoAction; payload?: ActionPayload }) =>
      runVideoAction(id, action, payload),
    onSuccess: (_data, { action }) => {
      toast.success(DONE[action])
      queryClient.invalidateQueries({ queryKey: ['videos'] })
    },
    onError: (error) => toast.error(errorMessage(error)),
  })
}
