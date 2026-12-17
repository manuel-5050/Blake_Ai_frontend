import { http } from '@/lib/http'
import { USE_MOCK } from '@/lib/config'
import { withDelay } from '@/lib/delay'
import type { ScannedVideo, TrackedChannel } from '@/types/api'

const now = new Date().toISOString()

let mockChannels: TrackedChannel[] = [
  {
    id: 1,
    project: 1,
    channel_id: 'UCmockownchannel',
    title: 'My Channel',
    handle: '@mychannel',
    uploads_playlist_id: 'UUmockownchannel',
    subscriber_count: 1200,
    average_views: 850,
    is_own_channel: true,
    last_scanned_at: now,
    created_at: now,
    updated_at: now,
    video_count: 2,
    outlier_count: 1,
  },
  {
    id: 2,
    project: 1,
    channel_id: '@competitor',
    title: 'Competitor Channel',
    handle: '@competitor',
    uploads_playlist_id: 'UUmockcompetitor',
    subscriber_count: 48000,
    average_views: 12000,
    is_own_channel: false,
    last_scanned_at: null,
    created_at: now,
    updated_at: now,
    video_count: 0,
    outlier_count: 0,
  },
]

const mockScanned: ScannedVideo[] = [
  {
    id: 1,
    channel: 1,
    channel_title: 'My Channel',
    is_own_channel: true,
    youtube_video_id: 'mock0000001',
    title: 'Why you forget what you just read',
    description: '',
    thumbnail_url: '',
    tags: [],
    published_at: now,
    duration_seconds: 58,
    view_count: 4200,
    like_count: 310,
    comment_count: 22,
    outlier_score: 4.94,
    is_outlier: true,
    fetched_at: now,
  },
  {
    id: 2,
    channel: 1,
    channel_title: 'My Channel',
    is_own_channel: true,
    youtube_video_id: 'mock0000002',
    title: 'Three habits that make mornings easier',
    description: '',
    thumbnail_url: '',
    tags: [],
    published_at: now,
    duration_seconds: 61,
    view_count: 700,
    like_count: 40,
    comment_count: 3,
    outlier_score: 0.82,
    is_outlier: false,
    fetched_at: now,
  },
]

export async function fetchChannels(projectId: number): Promise<TrackedChannel[]> {
  if (USE_MOCK) return withDelay(mockChannels.map((c) => ({ ...c })), 300)
  const { data } = await http.get<TrackedChannel[]>('/tracked-channels/', { params: { project: projectId } })
  return data
}

export async function fetchScannedVideos(
  projectId: number,
  channelId: number | null,
  outliersOnly: boolean,
): Promise<ScannedVideo[]> {
  if (USE_MOCK) {
    const list = mockScanned.filter(
      (v) => (channelId == null || v.channel === channelId) && (!outliersOnly || v.is_outlier),
    )
    return withDelay(list.map((v) => ({ ...v })), 300)
  }
  const params: Record<string, string | number> = { project: projectId }
  if (channelId != null) params.channel = channelId
  if (outliersOnly) params.outliers = 'true'
  const { data } = await http.get<ScannedVideo[]>('/scanned-videos/', { params })
  return data
}

export async function addChannel(input: {
  project: number
  channel_id: string
  is_own_channel: boolean
}): Promise<TrackedChannel> {
  if (USE_MOCK) {
    await withDelay(null, 400)
    if (mockChannels.some((c) => c.channel_id === input.channel_id)) {
      throw new Error('This channel is already tracked.')
    }
    const channel: TrackedChannel = {
      id: Date.now(),
      project: input.project,
      channel_id: input.channel_id,
      title: '',
      handle: '',
      uploads_playlist_id: '',
      subscriber_count: 0,
      average_views: 0,
      is_own_channel: input.is_own_channel,
      last_scanned_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      video_count: 0,
      outlier_count: 0,
    }
    mockChannels = [...mockChannels, channel]
    return channel
  }
  const { data } = await http.post<TrackedChannel>('/tracked-channels/', input)
  return data
}

export async function scanChannel(id: number, force: boolean): Promise<void> {
  if (USE_MOCK) {
    await withDelay(null, 1200)
    mockChannels = mockChannels.map((c) =>
      c.id === id
        ? { ...c, title: c.title || c.channel_id, last_scanned_at: new Date().toISOString() }
        : c,
    )
    return
  }
  await http.post('/tracked-channels/' + id + '/scan/', { force })
}

export async function deleteChannel(id: number): Promise<void> {
  if (USE_MOCK) {
    await withDelay(null, 300)
    mockChannels = mockChannels.filter((c) => c.id !== id)
    return
  }
  await http.delete('/tracked-channels/' + id + '/')
}
