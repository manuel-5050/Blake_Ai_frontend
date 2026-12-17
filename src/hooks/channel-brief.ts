import { useMutation } from '@tanstack/react-query'
import { makeChannelBrief } from '@/api/channel-brief'

export function useChannelBrief() {
  return useMutation({
    mutationFn: (channelId: number) => makeChannelBrief(channelId),
  })
}