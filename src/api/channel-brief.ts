import { http } from '@/lib/http'
import { USE_MOCK } from '@/lib/config'
import { withDelay } from '@/lib/delay'

export interface ChannelBriefResult {
  channel: string
  videos_used: number
  brief: {
    summary: string
    themes: string[]
    formats: string[]
    outlier_patterns: string[]
    opportunities: string[]
  }
  estimated_cost_usd: number | string
  model: string
}

export async function makeChannelBrief(channelId: number): Promise<ChannelBriefResult> {
  if (USE_MOCK) {
    await withDelay(null, 1500)
    return {
      channel: 'Mock channel',
      videos_used: 2,
      brief: {
        summary: 'This is a sample brief shown in mock mode. It has two videos to look at.',
        themes: ['Memory and learning tips', 'Everyday habits'],
        formats: ['Short videos of about one minute'],
        outlier_patterns: ['The video with the question in its title did best in this small sample.'],
        opportunities: ['Try a title that asks a question about a common memory problem.'],
      },
      estimated_cost_usd: 0,
      model: 'mock',
    }
  }
  const { data } = await http.post<ChannelBriefResult>('/tracked-channels/' + channelId + '/brief/')
  return data
}