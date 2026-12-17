// Shapes returned by the Blake AI backend (Django REST framework).
// Money fields are strings such as "0.0420". Convert with Number() when showing them.

export type Orientation = 'vertical' | 'horizontal'
export type VisualMethod = 'stock_footage' | 'images' | 'ai_video'

export type VideoStatus =
  | 'queued'
  | 'running'
  | 'awaiting_budget_approval'
  | 'awaiting_approval'
  | 'approved'
  | 'rejected'
  | 'failed'

export type StepStatus = 'started' | 'finished' | 'paused' | 'failed'
export type SceneVisualType = 'footage' | 'text_card'
export type IdeaStatus = 'suggested' | 'accepted' | 'dismissed'

export type ClipSource =
  | 'pexels'
  | 'pixabay'
  | 'mixkit'
  | 'coverr'
  | 'creative_commons'
  | 'public_domain'
  | 'own_footage'
  | 'ai_generated'
  | 'ai_image'
  | 'text_card'

export interface Project {
  id: number
  name: string
  niche: string
  visual_method: VisualMethod
  orientation: Orientation
  max_length_seconds: number
  post_to_youtube: boolean
  post_to_telegram: boolean
  telegram_channel_id: string
  image_style_guide: string
  voice_provider: 'google_cloud' | 'elevenlabs'
  voice_name: string
  narration_language: string
  caption_style: 'auto' | 'burned_in' | 'separate_track'
  framing: 'blur_fill' | 'crop'
  require_approval: boolean
  max_cost_per_video_usd: string
  created_at: string
  updated_at: string
}

export interface Clip {
  id: number
  scene: number
  source: ClipSource
  external_id: string
  source_url: string
  download_url: string
  creator_name: string
  license_name: string
  license_url: string
  attribution_text: string
  file_key: string
  duration_seconds: number
  width: number
  height: number
  trim_offset_seconds: number
  is_selected: boolean
  created_at: string
}

export interface Scene {
  id: number
  video: number
  order: number
  narration_text: string
  visual_description: string
  image_prompt: string
  search_queries: string[]
  visual_type: SceneVisualType
  card_text: string
  audio_key: string
  audio_duration_seconds: number | null
  clips: Clip[]
}

export interface StepLog {
  id: number
  video: number
  step: string
  status: StepStatus
  message: string
  cost_usd: string
  started_at: string
  finished_at: string | null
}

export interface Video {
  id: number
  project: number
  scenes: Scene[]
  step_logs: StepLog[]
  final_video_url: string | null
  captions_url: string | null
  thumbnail_url: string | null
  idea: string
  title: string
  script_text: string
  status: VideoStatus
  current_step: string
  final_video_key: string
  captions_key: string
  thumbnail_key: string
  youtube_description: string
  youtube_tags: string[]
  total_cost_usd: string
  budget_override: boolean
  error_message: string
  created_at: string
  updated_at: string
}

// Idea shapes come from the backend code, not from a real sample yet. Confirm when connecting.
export interface IdeaPreviewScene {
  narration_text: string
  visual_description: string
  card_text: string
}

export interface IdeaPreview {
  title?: string
  scenes: IdeaPreviewScene[]
  [key: string]: unknown
}

export interface VideoIdea {
  id: number
  project: number
  title: string
  angle: string
  reason: string
  status: IdeaStatus
  video: number | null
  signal_count: number
  model_name: string
  preview: IdeaPreview | null
  created_at: string
  updated_at: string
}

export interface GlobalSettings {
  id: number
  monthly_spending_limit_usd: string
  gemini_model: string
  active_gemini_model: string
  alert_on_failure: boolean
  alert_on_budget_pause: boolean
  alert_on_ready: boolean
  current_month_spend_usd: string | number
  remaining_monthly_budget_usd: string | number | null
  configured_keys: Record<string, boolean>
  updated_at: string
}

export interface TrackedChannel {
  id: number
  project: number
  channel_id: string
  title: string
  handle: string
  uploads_playlist_id: string
  subscriber_count: number
  average_views: number
  is_own_channel: boolean
  last_scanned_at: string | null
  created_at: string
  updated_at: string
  video_count: number
  outlier_count: number
}

export interface ScannedVideo {
  id: number
  channel: number
  channel_title: string
  is_own_channel: boolean
  youtube_video_id: string
  title: string
  description: string
  thumbnail_url: string
  tags: string[]
  published_at: string | null
  duration_seconds: number
  view_count: number
  like_count: number
  comment_count: number
  outlier_score: number
  is_outlier: boolean
  fetched_at: string
}

export interface MediaAsset {
  id: number
  project: number
  name: string
  file_key: string
  media_type: string
  duration_seconds: number | null
  width: number | null
  height: number | null
  file_size_bytes: number
  created_at: string
  preview_url: string
}

export type TelegramTarget = 'channel' | 'subscribers' | 'direct'
export type TelegramPostStatus = 'awaiting_approval' | 'approved' | 'sending' | 'sent' | 'rejected' | 'failed'

export interface TelegramPost {
  id: number
  project: number | null
  video: number | null
  target_type: TelegramTarget
  destination: string
  text: string
  image_key: string
  image_url: string
  image_preview_url: string
  status: TelegramPostStatus
  sent_count: number
  failed_count: number
  error_message: string
  sent_at: string | null
  created_at: string
  updated_at: string
}
