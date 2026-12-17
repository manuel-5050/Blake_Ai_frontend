import { ExternalLink } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { ScannedVideo, TrackedChannel } from '@/types/api'

function median(values: number[]): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

function compact(n: number): string {
  return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n)
}

function duration(seconds: number): string {
  const s = Math.round(seconds)
  if (s < 60) return s + 's'
  const m = Math.floor(s / 60)
  const rest = s % 60
  return rest === 0 ? m + 'm' : m + 'm ' + rest + 's'
}

function Tile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-lg border border-border bg-background px-3 py-2">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-0.5 font-medium">{value}</p>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

export function ChannelBrief({ channel, videos }: { channel: TrackedChannel; videos: ScannedVideo[] }) {
  const name = channel.title || channel.channel_id

  if (videos.length === 0) {
    return (
      <section className="space-y-2 rounded-lg border border-border bg-card p-4">
        <h2 className="text-lg font-medium">Brief: {name}</h2>
        <p className="text-sm text-muted-foreground">No scanned videos yet. Press Scan on this channel first.</p>
      </section>
    )
  }

  const count = videos.length
  const outliers = videos.filter((v) => v.is_outlier).length
  const views = videos.map((v) => v.view_count)
  const typicalViews = median(views)
  const typicalLength = median(videos.map((v) => v.duration_seconds))
  const shortCount = videos.filter((v) => v.duration_seconds > 0 && v.duration_seconds <= 60).length
  const typicalTitle = median(videos.map((v) => v.title.length))

  const totalViews = views.reduce((a, b) => a + b, 0)
  const totalLikes = videos.reduce((a, v) => a + v.like_count, 0)
  const likeRate = totalViews > 0 ? ((totalLikes / totalViews) * 100).toFixed(1) + '%' : '-'

  const times = videos
    .map((v) => (v.published_at ? new Date(v.published_at).getTime() : null))
    .filter((t): t is number => t !== null)
  let perWeek = '-'
  let latest = '-'
  if (times.length > 0) {
    latest = new Date(Math.max(...times)).toLocaleDateString()
  }
  if (times.length >= 3) {
    const spanDays = (Math.max(...times) - Math.min(...times)) / 86400000
    if (spanDays >= 1) perWeek = (((times.length - 1) / spanDays) * 7).toFixed(1)
  }

  const questions = videos.filter((v) => v.title.includes('?')).length
  const withNumbers = videos.filter((v) => /\d/.test(v.title)).length
  const howWhyWhat = videos.filter((v) => /^(how|why|what)\b/i.test(v.title.trim())).length

  const tagCounts = new Map<string, number>()
  for (const video of videos) {
    for (const tag of video.tags ?? []) {
      const key = tag.trim().toLowerCase()
      if (key) tagCounts.set(key, (tagCounts.get(key) ?? 0) + 1)
    }
  }
  const topTags = [...tagCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8)

  const topOutliers = [...videos].sort((a, b) => b.outlier_score - a.outlier_score).slice(0, 5)

  return (
    <section className="space-y-4 rounded-lg border border-border bg-card p-4">
      <div>
        <h2 className="text-lg font-medium">Brief: {name}</h2>
        <p className="text-xs text-muted-foreground">
          Based on the {count} videos scanned, so treat the numbers as signs, not facts.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        <Tile label="Videos scanned" value={String(count)} hint={outliers + ' outliers'} />
        <Tile label="Usual views (channel)" value={compact(Math.round(channel.average_views))} />
        <Tile label="Typical views (scanned)" value={compact(Math.round(typicalViews))} />
        <Tile label="Latest upload" value={latest} />
        <Tile label="Typical length" value={duration(typicalLength)} hint={shortCount + ' of ' + count + ' are 60s or less'} />
        <Tile label="Uploads per week" value={perWeek} />
        <Tile label="Like rate" value={likeRate} hint="likes divided by views" />
        <Tile label="Typical title length" value={Math.round(typicalTitle) + ' characters'} />
      </div>

      <div className="space-y-1 text-sm">
        <p className="font-medium">Title habits</p>
        <p className="text-muted-foreground">
          {questions} of {count} are questions, {withNumbers} contain a number, {howWhyWhat} start with How, Why or What.
        </p>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">Common tags</p>
        {topTags.length === 0 ? (
          <p className="text-sm text-muted-foreground">These videos have no tags.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {topTags.map(([tag, n]) => (
              <Badge key={tag} variant="outline" className="font-normal">
                {tag + ' (' + n + ')'}
              </Badge>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">Top outliers</p>
        <ul className="space-y-1.5">
          {topOutliers.map((video) => (
            <li key={video.id} className="flex items-center justify-between gap-3 text-sm">
              <a
                href={'https://www.youtube.com/watch?v=' + video.youtube_video_id}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-w-0 items-center gap-1 underline-offset-4 hover:underline"
              >
                <span className="truncate">{video.title}</span>
                <ExternalLink className="size-3 shrink-0" />
              </a>
              <span className="shrink-0 text-muted-foreground">
                {video.outlier_score.toFixed(1) + 'x - ' + compact(video.view_count) + ' views'}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
