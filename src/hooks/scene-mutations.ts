import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { assignAsset, selectClip, setCardText } from '@/api/videos'
import { errorMessage } from '@/lib/errors'

export function useSelectClip() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (clipId: number) => selectClip(clipId),
    onSuccess: () => {
      toast.success('Clip changed. Rebuild the video to use it.')
      queryClient.invalidateQueries({ queryKey: ['videos'] })
    },
    onError: (error) => toast.error(errorMessage(error)),
  })
}

export function useSetCardText() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ sceneId, text }: { sceneId: number; text: string }) => setCardText(sceneId, text),
    onSuccess: () => {
      toast.success('Card saved. Rebuild the video to use it.')
      queryClient.invalidateQueries({ queryKey: ['videos'] })
    },
    onError: (error) => toast.error(errorMessage(error)),
  })
}

export function useAssignAsset() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ sceneId, assetId, trim }: { sceneId: number; assetId: number; trim: number }) =>
      assignAsset(sceneId, assetId, trim),
    onSuccess: () => {
      toast.success('Your file is now the clip for this scene. Rebuild the video to use it.')
      queryClient.invalidateQueries({ queryKey: ['videos'] })
    },
    onError: (error) => toast.error(errorMessage(error)),
  })
}
