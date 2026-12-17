import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { deleteAsset, fetchAssets, isConflict, uploadAsset } from '@/api/media'
import { errorMessage } from '@/lib/errors'

export function useAssets(projectId: number | undefined) {
  return useQuery({
    queryKey: ['assets', projectId],
    queryFn: () => fetchAssets(projectId as number),
    enabled: projectId != null,
  })
}

export function useUploadAsset() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: uploadAsset,
    onSuccess: () => {
      toast.success('File uploaded.')
      queryClient.invalidateQueries({ queryKey: ['assets'] })
    },
    onError: (error) => toast.error(errorMessage(error)),
  })
}

export function useDeleteAsset() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, force }: { id: number; force: boolean }) => deleteAsset(id, force),
    onSuccess: () => {
      toast.success('File deleted.')
      queryClient.invalidateQueries({ queryKey: ['assets'] })
      queryClient.invalidateQueries({ queryKey: ['videos'] })
    },
    // A 409 is handled on the page (it offers "Delete anyway"), so no toast for it.
    onError: (error) => {
      if (!isConflict(error)) toast.error(errorMessage(error))
    },
  })
}
