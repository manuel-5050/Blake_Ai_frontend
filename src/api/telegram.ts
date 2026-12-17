import { http } from '@/lib/http'
import { USE_MOCK } from '@/lib/config'
import { withDelay } from '@/lib/delay'
import { mockVideos } from '@/mock/data'
import type { TelegramPost, TelegramTarget } from '@/types/api'

const now = new Date().toISOString()

let mockPosts: TelegramPost[] = [
  {
    id: 1,
    project: 1,
    video: 1,
    target_type: 'channel',
    destination: '',
    text: 'Why you forget what you just read\n\nA short look at how reading sticks.\n\nhttps://youtu.be/example',
    image_key: '',
    image_url: '',
    image_preview_url: '',
    status: 'awaiting_approval',
    sent_count: 0,
    failed_count: 0,
    error_message: '',
    sent_at: null,
    created_at: now,
    updated_at: now,
  },
  {
    id: 2,
    project: 1,
    video: null,
    target_type: 'subscribers',
    destination: '',
    text: 'Three habits that make mornings easier',
    image_key: '',
    image_url: '',
    image_preview_url: '',
    status: 'sent',
    sent_count: 3,
    failed_count: 0,
    error_message: '',
    sent_at: now,
    created_at: now,
    updated_at: now,
  },
]

function setMockStatus(id: number, patch: Partial<TelegramPost>) {
  mockPosts = mockPosts.map((p) => (p.id === id ? { ...p, ...patch, updated_at: new Date().toISOString() } : p))
}

export async function fetchPosts(projectId: number): Promise<TelegramPost[]> {
  if (USE_MOCK) return withDelay(mockPosts.map((p) => ({ ...p })), 300)
  const { data } = await http.get<TelegramPost[]>('/telegram-posts/', { params: { project: projectId } })
  return data
}

export async function fetchActiveSubscriberCount(): Promise<number> {
  if (USE_MOCK) return withDelay(3, 200)
  const { data } = await http.get<unknown[]>('/telegram-subscribers/', { params: { active: 'true' } })
  return data.length
}

export async function draftPost(input: {
  videoId: number
  target_type: TelegramTarget
  destination: string
  youtube_url: string
}): Promise<TelegramPost> {
  if (USE_MOCK) {
    await withDelay(null, 400)
    const video = mockVideos.find((v) => v.id === input.videoId)
    const headline = video ? video.title || video.idea : 'Video ' + input.videoId
    const text = [headline, input.youtube_url].filter(Boolean).join('\n\n')
    const post: TelegramPost = {
      id: Date.now(),
      project: 1,
      video: input.videoId,
      target_type: input.target_type,
      destination: input.destination,
      text,
      image_key: '',
      image_url: '',
      image_preview_url: '',
      status: 'awaiting_approval',
      sent_count: 0,
      failed_count: 0,
      error_message: '',
      sent_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    mockPosts = [post, ...mockPosts]
    return post
  }
  const { data } = await http.post<TelegramPost>('/videos/' + input.videoId + '/draft-telegram-post/', {
    target_type: input.target_type,
    destination: input.destination,
    youtube_url: input.youtube_url,
  })
  return data
}

export async function approvePost(id: number): Promise<void> {
  if (USE_MOCK) {
    await withDelay(null, 300)
    setMockStatus(id, { status: 'approved', error_message: '' })
    setTimeout(() => setMockStatus(id, { status: 'sending' }), 1500)
    setTimeout(() => setMockStatus(id, { status: 'sent', sent_count: 1, sent_at: new Date().toISOString() }), 3500)
    return
  }
  await http.post('/telegram-posts/' + id + '/approve/')
}

export async function rejectPost(id: number, feedback: string): Promise<void> {
  if (USE_MOCK) {
    await withDelay(null, 300)
    setMockStatus(id, { status: 'rejected', error_message: feedback ? 'Rejected: ' + feedback : '' })
    return
  }
  await http.post('/telegram-posts/' + id + '/reject/', feedback ? { feedback } : {})
}

export async function updatePostText(id: number, text: string): Promise<void> {
  if (USE_MOCK) {
    await withDelay(null, 300)
    setMockStatus(id, { text })
    return
  }
  await http.patch('/telegram-posts/' + id + '/', { text })
}
