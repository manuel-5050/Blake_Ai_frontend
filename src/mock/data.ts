// Fake data in the same shapes as the real API. Used to build screens before connecting.
import type { Clip, Project, Scene, StepLog, Video, VideoIdea } from '../types/api'

const now = '2026-12-16T10:00:00Z'

export const mockProject: Project = {
  id: 1,
  name: 'Test',
  niche: 'learning and memory',
  visual_method: 'stock_footage',
  orientation: 'vertical',
  max_length_seconds: 60,
  post_to_youtube: true,
  post_to_telegram: false,
  telegram_channel_id: '',
  image_style_guide: '',
  voice_provider: 'elevenlabs',
  voice_name: '',
  narration_language: 'en',
  caption_style: 'auto',
  framing: 'blur_fill',
  require_approval: true,
  max_cost_per_video_usd: '1.00',
  created_at: now,
  updated_at: now,
}

function stockClip(id: number, scene: number, selected: boolean, creator: string): Clip {
  return {
    id,
    scene,
    source: 'pixabay',
    external_id: String(id * 11),
    source_url: `https://pixabay.com/videos/id-${id * 11}/`,
    download_url: '',
    creator_name: creator,
    license_name: 'Pixabay Content License',
    license_url: 'https://pixabay.com/service/license-summary/',
    attribution_text: `Video by ${creator} on Pixabay`,
    file_key: selected ? `videos/1/clips/scene-${scene}-${id}.mp4` : '',
    duration_seconds: 7,
    width: 1080,
    height: 1920,
    trim_offset_seconds: 0,
    is_selected: selected,
    created_at: now,
  }
}

function cardClip(id: number, scene: number): Clip {
  return {
    id,
    scene,
    source: 'text_card',
    external_id: '',
    source_url: '',
    download_url: '',
    creator_name: '',
    license_name: 'Made by this app (no third-party material)',
    license_url: '',
    attribution_text: '',
    file_key: `videos/1/cards/scene-${scene}.png`,
    duration_seconds: 0,
    width: 1080,
    height: 1920,
    trim_offset_seconds: 0,
    is_selected: true,
    created_at: now,
  }
}

function makeScene(
  video: number,
  order: number,
  narration: string,
  visual: string,
  card = '',
): Scene {
  const id = video * 100 + order
  const isCard = card !== ''
  return {
    id,
    video,
    order,
    narration_text: narration,
    visual_description: visual,
    image_prompt: '',
    search_queries: [visual.toLowerCase()],
    visual_type: isCard ? 'text_card' : 'footage',
    card_text: card,
    audio_key: `videos/${video}/scene-${order}.wav`,
    audio_duration_seconds: 3.2,
    clips: isCard
      ? [cardClip(id * 10 + 1, id)]
      : [stockClip(id * 10 + 1, id, true, 'creator_a'), stockClip(id * 10 + 2, id, false, 'creator_b')],
  }
}

function makeLog(
  id: number,
  video: number,
  step: string,
  status: StepLog['status'],
  message: string,
  cost: string,
): StepLog {
  return {
    id,
    video,
    step,
    status,
    message,
    cost_usd: cost,
    started_at: now,
    finished_at: status === 'started' ? null : now,
  }
}

function makeVideo(id: number, partial: Partial<Video>): Video {
  return {
    id,
    project: 1,
    scenes: [],
    step_logs: [],
    final_video_url: null,
    captions_url: null,
    thumbnail_url: null,
    idea: '',
    title: '',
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
    created_at: now,
    updated_at: now,
    ...partial,
  }
}

const approvalScenes = [
  makeScene(1, 1, 'Do you often delay simple tasks until they pile up?', 'A person at a cluttered desk staring at a laptop'),
  makeScene(1, 2, 'Try the two-minute rule: if it takes less than two minutes, do it now.', 'Hands quickly tidying a desk'),
  makeScene(1, 3, 'Small wins build momentum for bigger tasks.', 'A person ticking items off a list', 'Small wins build momentum'),
]

export const mockVideos: Video[] = [
  makeVideo(1, {
    title: 'The 2-Minute Rule: Stop Procrastination',
    idea: 'How doing tiny tasks immediately stops procrastination',
    status: 'awaiting_approval',
    current_step: 'awaiting_approval',
    scenes: approvalScenes,
    script_text: approvalScenes.map((s) => s.narration_text).join('\n\n'),
    step_logs: [
      makeLog(1, 1, 'script', 'finished', '3 scenes, 38 words (limit 150).', '0.0000'),
      makeLog(2, 1, 'voice', 'finished', '3 scenes, 10 seconds of speech.', '0.0420'),
      makeLog(3, 1, 'assembly', 'finished', 'Video built, 11.2 seconds.', '0.0000'),
    ],
    final_video_url: '/mock/final.mp4',
    captions_url: '/mock/captions.srt',
    thumbnail_url: '/mock/thumbnail.jpg',
    final_video_key: 'videos/1/final.mp4',
    youtube_description: 'A simple rule that helps you start tiny tasks right away.',
    youtube_tags: ['2 minute rule', 'procrastination', 'study tips'],
    total_cost_usd: '0.0420',
  }),
  makeVideo(2, {
    title: 'Why spaced repetition works',
    idea: 'Spaced repetition in plain words',
    status: 'running',
    current_step: 'visuals',
    step_logs: [
      makeLog(4, 2, 'script', 'finished', '9 scenes, 112 words (limit 150).', '0.0000'),
      makeLog(5, 2, 'voice', 'finished', '9 scenes, 31 seconds of speech.', '0.0420'),
      makeLog(6, 2, 'visuals', 'started', 'Searching footage for scene 4 of 9.', '0.0000'),
    ],
    total_cost_usd: '0.0420',
  }),
  makeVideo(3, {
    title: 'A calm way to review notes before an exam',
    idea: 'Reviewing notes before an exam',
    status: 'awaiting_budget_approval',
    current_step: 'assembly',
    step_logs: [makeLog(7, 3, 'voice', 'paused', 'Cost 1.02 is over the 1.00 limit. Approval needed.', '1.0200')],
    total_cost_usd: '1.0200',
  }),
  makeVideo(4, {
    title: 'Why highlighting everything backfires',
    idea: 'Why highlighting everything backfires',
    status: 'failed',
    current_step: 'voice',
    error_message: 'ElevenLabs returned 401: invalid API key.',
    step_logs: [makeLog(8, 4, 'voice', 'failed', 'ElevenLabs returned 401: invalid API key.', '0.0000')],
  }),
  makeVideo(5, {
    idea: 'Sleep and memory in plain words',
    status: 'queued',
  }),
]

export const mockIdeas: VideoIdea[] = [
  {
    id: 1,
    project: 1,
    title: 'Why cramming before sleep hurts recall',
    angle: 'Explains why last-minute study is less effective than spaced review.',
    reason: 'Several competitor videos about cramming did well.',
    status: 'suggested',
    video: null,
    signal_count: 3,
    model_name: 'openai/gpt-oss-120b',
    preview: {
      title: 'Why cramming before sleep hurts recall',
      scenes: [
        { narration_text: 'Ever stay up all night before an exam?', visual_description: 'A student studying late at a desk', card_text: '' },
        { narration_text: 'Spread your study over several days instead.', visual_description: 'A calendar with study days marked', card_text: 'Spread it over days' },
      ],
    },
    created_at: now,
    updated_at: now,
  },
  {
    id: 2,
    project: 1,
    title: 'Three small habits for better focus while studying',
    angle: 'Short, practical habits a student can start today.',
    reason: 'Focus and habit videos are common in your niche.',
    status: 'suggested',
    video: null,
    signal_count: 2,
    model_name: 'openai/gpt-oss-120b',
    preview: null,
    created_at: now,
    updated_at: now,
  },
]
