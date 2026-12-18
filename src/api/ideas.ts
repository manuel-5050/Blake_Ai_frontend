import { http } from '../lib/http'
import { USE_MOCK } from '../lib/config'
import { withDelay } from '../lib/delay'
import { mockIdeas } from '../mock/data'
import { addMockQueuedVideo } from './videos'
import type { IdeaPreview, VideoIdea } from '../types/api'

export type IdeaAction = 'preview' | 'accept' | 'dismiss'

// In mock mode the ideas live in memory until the page is reloaded.
const mockState: VideoIdea[] = structuredClone(mockIdeas)

const SAMPLE_TITLES = [
  'How to stop rereading and start recalling',
  'A simple way to plan your study week',
  'Why explaining a topic to a friend helps you remember it',
]

function mockPreview(title: string): IdeaPreview {
  return {
    title,
    scenes: [
      {
        narration_text: 'Have you ever struggled with this?',
        visual_description: 'A student at a desk looking tired',
        card_text: '',
      },
      {
        narration_text: 'Here is one simple habit that can help.',
        visual_description: 'Hands writing a short plan on paper',
        card_text: 'One simple habit',
      },
      {
        narration_text: 'Try it today and notice the difference.',
        visual_description: 'A student smiling while studying',
        card_text: '',
      },
    ],
  }
}

export async function fetchIdeas(projectId: number): Promise<VideoIdea[]> {
  if (USE_MOCK) return withDelay(mockState)
  const { data } = await http.get<VideoIdea[]>('/ideas/', { params: { project: projectId } })
  return data
}

export async function generateIdeas(projectId: number): Promise<void> {
  if (USE_MOCK) {
    await withDelay(null, 900)
    const now = new Date().toISOString()
    let nextId = Math.max(0, ...mockState.map((i) => i.id)) + 1
    for (const title of SAMPLE_TITLES) {
      mockState.push({
        id: nextId++,
        project: projectId,
        title,
        angle: 'A short, practical idea a student can use today.',
        reason: '',
        status: 'suggested',
        video: null,
        signal_count: 2,
        model_name: 'mock',
        preview: null,
        created_at: now,
        updated_at: now,
      })
    }
    return
  }
  await http.post('/ideas/generate/', { project: projectId })
}

export async function runIdeaAction(id: number, action: IdeaAction): Promise<void> {
  if (USE_MOCK) {
    const idea = mockState.find((i) => i.id === id)
    if (!idea) throw new Error('Idea not found')
    if (idea.status !== 'suggested') throw new Error('Only suggested ideas can be changed')
    await withDelay(null, action === 'preview' ? 900 : 500)
    if (action === 'preview') idea.preview = mockPreview(idea.title)
    if (action === 'accept') {
      idea.status = 'accepted'
      idea.video = addMockQueuedVideo(idea.title, idea.title)
    }
    if (action === 'dismiss') idea.status = 'dismissed'
    return
  }
  await http.post('/ideas/' + id + '/' + action + '/')
}

export async function suggestIdea(projectId: number, text: string): Promise<VideoIdea> {
  if (USE_MOCK) {
    await withDelay(null, 900)
    const now = new Date().toISOString()
    const idea: VideoIdea = {
      id: Math.max(0, ...mockState.map((i) => i.id)) + 1,
      project: projectId,
      title: text.slice(0, 100),
      angle: 'A short, practical take on your idea.',
      reason: 'Mock mode: the real AI tightens the wording.',
      status: 'suggested',
      video: null,
      signal_count: 0,
      model_name: 'mock',
      preview: null,
      created_at: now,
      updated_at: now,
    }
    mockState.push(idea)
    return idea
  }
  const { data } = await http.post<VideoIdea>('/suggest-idea/', { project: projectId, text })
  return data
}

export async function updateIdea(id: number, changes: { title: string; angle: string }): Promise<VideoIdea> {
  if (USE_MOCK) {
    await withDelay(null, 400)
    const idea = mockState.find((i) => i.id === id)
    if (!idea) throw new Error('Idea not found')
    if (idea.status !== 'suggested') throw new Error('Only suggested ideas can be changed')
    idea.title = changes.title
    idea.angle = changes.angle
    idea.preview = null
    return idea
  }
  const { data } = await http.patch<VideoIdea>('/ideas/' + id + '/', changes)
  return data
}