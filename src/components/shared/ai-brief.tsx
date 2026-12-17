import { Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useChannelBrief } from '@/hooks/channel-brief'
import { errorMessage } from '@/lib/errors'
import type { TrackedChannel } from '@/types/api'

function BriefList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null
  return (
    <div className="space-y-1">
      <h3 className="text-sm font-medium">{title}</h3>
      <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  )
}

export function AiBrief({ channel }: { channel: TrackedChannel }) {
  const brief = useChannelBrief()
  const result = brief.data
  const hasVideos = channel.video_count > 0

  return (
    <section className="space-y-3 rounded-lg border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-medium">AI brief</h2>
          <p className="text-xs text-muted-foreground">
            Written only from titles, tags, view counts, lengths and dates. It cannot see thumbnails or
            video content, so treat it as a starting point. Each press makes one AI call.
          </p>
        </div>
        <Button
          variant="outline"
          loading={brief.isPending}
          disabled={!hasVideos}
          onClick={() => brief.mutate(channel.id)}
        >
          <Sparkles className="size-4" />
          {result ? 'Write it again' : 'Write AI brief'}
        </Button>
      </div>

      {!hasVideos && (
        <p className="text-sm text-muted-foreground">Scan this channel first so there are videos to read.</p>
      )}

      {brief.isError && (
        <p role="alert" className="text-sm text-destructive">
          {errorMessage(brief.error)}
        </p>
      )}

      {result && (
        <div className="space-y-4">
          <p className="text-xs text-muted-foreground">Based on {result.videos_used} videos.</p>
          <p className="text-sm">{result.brief.summary}</p>
          <BriefList title="Themes" items={result.brief.themes} />
          <BriefList title="Formats" items={result.brief.formats} />
          <BriefList title="Outlier patterns" items={result.brief.outlier_patterns} />
          <BriefList title="Ideas for your channel" items={result.brief.opportunities} />
        </div>
      )}
    </section>
  )
}