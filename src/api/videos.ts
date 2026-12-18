import { fetchAssets } from '@/api/media'
import { http } from '../lib/http'
import { USE_MOCK } from '../lib/config'
import { withDelay } from '../lib/delay'
import { mockVideos } from '../mock/data'
import type { Video, VideoStatus } from '../types/api'

export type VideoAction = 'start' | 'approve' | 'reject' | 'approve-budget' | 'rebuild' | 'retry-step'
export type RetryStep = 'script' | 'voice' | 'footage' | 'assembly'
export interface ActionPayload {
  feedback?: string
  step?: RetryStep
}

// In mock mode the videos live in memory, so actions change what the screens show until the page is reloaded.
const mockState: Video[] = structuredClone(mockVideos)

export async function fetchVideos(projectId: number): Promise<Video[]> {
  if (USE_MOCK) return withDelay(mockState)
  const { data } = await http.get<Video[]>('/videos/', { params: { project: projectId } })
  return data
}

export async function fetchVideo(id: number): Promise<Video> {
  if (USE_MOCK) {
    const video = mockState.find((v) => v.id === id)
    if (!video) throw new Error('Video not found')
    return withDelay(video)
  }
  const { data } = await http.get<Video>('/videos/' + id + '/')
  return data
}

// Mock mode only: the same rules the real backend applies.
function mockTransition(video: Video, action: VideoAction, payload?: ActionPayload): void {
  const need = (...allowed: VideoStatus[]) => {
    if (!allowed.includes(video.status)) {
      throw new Error('Cannot ' + action.replace('-', ' ') + ' a video that is ' + video.status.replace(/_/g, ' '))
    }
  }
  switch (action) {
    case 'start':
      need('queued')
      video.status = 'running'
      break
    case 'approve':
      need('awaiting_approval')
      video.status = 'approved'
      break
    case 'reject':
      need('awaiting_approval', 'awaiting_budget_approval')
      video.status = 'rejected'
      break
    case 'approve-budget':
      need('awaiting_budget_approval')
      video.status = 'running'
      video.budget_override = true
      break
    case 'rebuild':
      need('awaiting_approval')
      video.status = 'running'
      break
    case 'retry-step':
      if (video.status === 'running') throw new Error('This video is already running. Wait for it to finish.')
      if (!payload?.step) throw new Error('Invalid step.')
      if (payload.step === 'script') video.scenes = []
      video.status = 'running'
      video.error_message = ''
      break
  }
}

export async function runVideoAction(id: number, action: VideoAction, payload?: ActionPayload): Promise<void> {
  if (USE_MOCK) {
    const video = mockState.find((v) => v.id === id)
    if (!video) throw new Error('Video not found')
    await withDelay(null, 600)
    mockTransition(video, action, payload)
    return
  }
  await http.post('/videos/' + id + '/' + action + '/', payload ?? {})
}

// Mock mode only: accepting an idea adds a queued video to the list.
export function addMockQueuedVideo(idea: string, title: string): number {
  const template = structuredClone(mockVideos[mockVideos.length - 1])
  const id = Math.max(0, ...mockState.map((v) => v.id)) + 1
  const now = new Date().toISOString()
  mockState.unshift({
    ...template,
    id,
    idea,
    title,
    status: 'queued',
    current_step: '',
    error_message: '',
    scenes: [],
    step_logs: [],
    final_video_url: null,
    captions_url: null,
    thumbnail_url: null,
    total_cost_usd: '0.0000',
    created_at: now,
    updated_at: now,
  })
  return id
}

// Makes this clip the one used for its scene.
export async function selectClip(clipId: number): Promise<void> {
  if (USE_MOCK) {
    await withDelay(null, 400)
    for (const video of mockState) {
      for (const scene of video.scenes) {
        if (scene.clips.some((c) => c.id === clipId)) {
          scene.clips.forEach((c) => {
            c.is_selected = c.id === clipId
          })
          return
        }
      }
    }
    throw new Error('Clip not found')
  }
  await http.post('/clips/' + clipId + '/select/')
}

// Redraws the text card of a scene that is already a text card.
export async function setCardText(sceneId: number, text: string): Promise<void> {
  if (USE_MOCK) {
    await withDelay(null, 400)
    for (const video of mockState) {
      const scene = video.scenes.find((s) => s.id === sceneId)
      if (scene) {
        if (scene.visual_type !== 'text_card') throw new Error('This scene is not a text card.')
        scene.card_text = text
        return
      }
    }
    throw new Error('Scene not found')
  }
  await http.post('/scenes/' + sceneId + '/make-card/', { text })
}

// Makes a library file the clip used for a scene.
export async function assignAsset(sceneId: number, assetId: number, trimOffsetSeconds: number): Promise<void> {
  if (USE_MOCK) {
    await withDelay(null, 400)
    const assets = await fetchAssets(1)
    const asset = assets.find((a) => a.id === assetId)
    if (!asset) throw new Error('File not found')
    for (const video of mockState) {
      const scene = video.scenes.find((s) => s.id === sceneId)
      if (!scene) continue
      const base = scene.clips[0]
      if (!base) throw new Error('This scene has no clip to copy from in mock mode.')
      scene.clips.forEach((c) => {
        c.is_selected = false
      })
      scene.clips.push({
        ...base,
        id: Date.now(),
        source: 'own_footage' as typeof base.source,
        source_url: '',
        creator_name: 'You',
        duration_seconds: asset.duration_seconds ?? base.duration_seconds,
        width: asset.width ?? base.width,
        height: asset.height ?? base.height,
        is_selected: true,
      })
      return
    }
    throw new Error('Scene not found')
  }
  await http.post('/scenes/' + sceneId + '/assign-asset/', {
    asset_id: assetId,
    trim_offset_seconds: trimOffsetSeconds,
  })
}

// Creates a queued video. Nothing runs until it is started.
export async function createVideo(input: {
  project: number
  idea: string
  title: string
}): Promise<{ id: number }> {
  if (USE_MOCK) {
    await withDelay(null, 500)
    const stamp = new Date().toISOString()
    const video: (typeof mockState)[number] = {
      id: Date.now() % 1000000,
      project: input.project,
      scenes: [],
      step_logs: [],
      final_video_url: null,
      captions_url: null,
      thumbnail_url: null,
      idea: input.idea,
      title: input.title,
      script_text: '',
      status: 'queued',
      current_step: '',
      final_video_key: '',
      captions_key: '',
      thumbnail_key: '',
      youtube_description: '',
      youtube_tags: [],
      total_cost_usd: '0.0000',
      budget_override: false,
      error_message: '',
      created_at: stamp,
      updated_at: stamp,
    }
    mockState.unshift(video)
    return { id: video.id }
  }
  const { data } = await http.post<{ id: number }>('/videos/', input)
  return data
}

// Deletes a video with its scenes, clips and step logs.
export async function deleteVideo(id: number): Promise<void> {
  if (USE_MOCK) {
    await withDelay(null, 400)
    const index = mockState.findIndex((v) => v.id === id)
    if (index === -1) throw new Error('Video not found')
    mockState.splice(index, 1)
    return
  }
  await http.delete('/videos/' + id + '/')
}
