import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { deleteVideo } from '@/api/videos'
import { errorMessage } from '@/lib/errors'

export function useDeleteVideo() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteVideo(id),
    onSuccess: () => {
      toast.success('Video deleted.')
      // Mark the lists stale without refetching the page we are leaving.
      queryClient.invalidateQueries({ queryKey: ['videos'], refetchType: 'none' })
    },
    onError: (error) => toast.error(errorMessage(error)),
  })
}
