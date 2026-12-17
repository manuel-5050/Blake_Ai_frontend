import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { createVideo, runVideoAction } from '@/api/videos'
import { errorMessage } from '@/lib/errors'

export function useCreateVideo() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: { project: number; idea: string; title: string; startNow: boolean }) => {
      const video = await createVideo({ project: input.project, idea: input.idea, title: input.title })
      if (input.startNow) {
        try {
          await runVideoAction(video.id, 'start')
        } catch (error) {
          // The video exists, so keep going and say why it did not start.
          toast.error('Video created, but it could not start: ' + errorMessage(error))
        }
      }
      return video
    },
    onSuccess: () => {
      toast.success('Video created.')
      queryClient.invalidateQueries({ queryKey: ['videos'] })
    },
    onError: (error) => toast.error(errorMessage(error)),
  })
}
