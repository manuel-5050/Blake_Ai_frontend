import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { addChannel, deleteChannel, fetchChannels, fetchScannedVideos, scanChannel } from '@/api/channels'
import { errorMessage } from '@/lib/errors'

export function useChannels(projectId: number | undefined) {
  return useQuery({
    queryKey: ['channels', projectId],
    queryFn: () => fetchChannels(projectId as number),
    enabled: projectId != null,
  })
}

export function useScannedVideos(projectId: number | undefined, channelId: number | null, outliersOnly: boolean) {
  return useQuery({
    queryKey: ['scanned', projectId, channelId, outliersOnly],
    queryFn: () => fetchScannedVideos(projectId as number, channelId, outliersOnly),
    enabled: projectId != null,
  })
}

function useRefreshChannels() {
  const queryClient = useQueryClient()
  return () => {
    queryClient.invalidateQueries({ queryKey: ['channels'] })
    queryClient.invalidateQueries({ queryKey: ['scanned'] })
  }
}

export function useAddChannel() {
  const refresh = useRefreshChannels()
  return useMutation({
    mutationFn: addChannel,
    onSuccess: () => {
      toast.success('Channel added. Press Scan to load its videos.')
      refresh()
    },
    onError: (error) => toast.error(errorMessage(error)),
  })
}

export function useScanChannel() {
  const refresh = useRefreshChannels()
  return useMutation({
    mutationFn: ({ id, force }: { id: number; force: boolean }) => scanChannel(id, force),
    onSuccess: () => {
      toast.success('Scan finished.')
      refresh()
    },
    onError: (error) => toast.error(errorMessage(error)),
  })
}

export function useDeleteChannel() {
  const refresh = useRefreshChannels()
  return useMutation({
    mutationFn: (id: number) => deleteChannel(id),
    onSuccess: () => {
      toast.success('Channel removed.')
      refresh()
    },
    onError: (error) => toast.error(errorMessage(error)),
  })
}
