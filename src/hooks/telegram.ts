import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  approvePost,
  draftPost,
  fetchActiveSubscriberCount,
  fetchPosts,
  rejectPost,
  updatePostText,
} from '@/api/telegram'
import { errorMessage } from '@/lib/errors'

export function usePosts(projectId: number | undefined) {
  return useQuery({
    queryKey: ['telegram', 'posts', projectId],
    queryFn: () => fetchPosts(projectId as number),
    enabled: projectId != null,
    // Check again every 3 seconds while a post is on its way out.
    refetchInterval: (query) =>
      query.state.data?.some((p) => p.status === 'approved' || p.status === 'sending') ? 3000 : false,
  })
}

export function useSubscriberCount() {
  return useQuery({ queryKey: ['telegram', 'subscribers'], queryFn: fetchActiveSubscriberCount })
}

function useRefreshPosts() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: ['telegram', 'posts'] })
}

export function useDraftPost() {
  const refresh = useRefreshPosts()
  return useMutation({
    mutationFn: draftPost,
    onSuccess: () => {
      toast.success('Draft created. Check it below, then approve.')
      refresh()
    },
    onError: (error) => toast.error(errorMessage(error)),
  })
}

export function useApprovePost() {
  const refresh = useRefreshPosts()
  return useMutation({
    mutationFn: (id: number) => approvePost(id),
    onSuccess: () => {
      toast.success('Approved. It is being sent.')
      refresh()
    },
    onError: (error) => toast.error(errorMessage(error)),
  })
}

export function useRejectPost() {
  const refresh = useRefreshPosts()
  return useMutation({
    mutationFn: ({ id, feedback }: { id: number; feedback: string }) => rejectPost(id, feedback),
    onSuccess: () => {
      toast.success('Post rejected.')
      refresh()
    },
    onError: (error) => toast.error(errorMessage(error)),
  })
}

export function useUpdatePostText() {
  const refresh = useRefreshPosts()
  return useMutation({
    mutationFn: ({ id, text }: { id: number; text: string }) => updatePostText(id, text),
    onSuccess: () => {
      toast.success('Text saved.')
      refresh()
    },
    onError: (error) => toast.error(errorMessage(error)),
  })
}
