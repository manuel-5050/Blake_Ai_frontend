import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHeader } from '@/components/shared/page-header'
import { StatusBadge } from '@/components/shared/status-badge'
import { PipelineSteps } from '@/components/shared/pipeline-steps'
import { SceneCard } from '@/components/shared/scene-card'
import { VideoActions } from '@/components/shared/video-actions'
import { DeleteVideo } from '@/components/shared/delete-video'
import { PublishKit } from '@/components/shared/publish-kit'
import { USE_MOCK } from '@/lib/config'
import { useVideo } from '@/hooks/queries'
import { formatCost, formatDateTime } from '@/lib/format'

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-card px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-medium">{value}</p>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-sm font-medium text-muted-foreground">{title}</h2>
      {children}
    </section>
  )
}

export function VideoDetailPage() {
  const { id } = useParams()
  const { data: video, isLoading, error } = useVideo(Number(id))

  return (
    <div className="space-y-6">
      <Link
        to="/videos"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Videos
      </Link>

      {isLoading && (
        <div className="space-y-4">
          <Skeleton className="h-8 w-80" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      )}

      {error && <p className="text-destructive">Could not load this video.</p>}

      {video && (
        <>
          <PageHeader
            title={video.title || video.idea}
            description={'Created ' + formatDateTime(video.created_at)}
            actions={<StatusBadge status={video.status} />}
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Stat label="Cost" value={formatCost(video.total_cost_usd)} />
            <Stat label="Scenes" value={String(video.scenes.length)} />
            <Stat label="Current step" value={video.current_step || '-'} />
          </div>

          <VideoActions video={video} />

          {video.error_message && (
            <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {video.error_message}
            </div>
          )}

          {video.final_video_url && (
            <Section title="Final video">
              {USE_MOCK ? (
                <div className="flex aspect-video items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground">
                  The player appears here with real data.
                </div>
              ) : (
                <video
                  src={video.final_video_url}
                  poster={video.thumbnail_url ?? undefined}
                  controls
                  playsInline
                  className="mx-auto max-h-[28rem] w-auto rounded-lg bg-black"
                />
              )}
            </Section>
          )}
          {video.final_video_url && <PublishKit video={video} />}

          <Section title="Progress">
            <PipelineSteps logs={video.step_logs} />
          </Section>

          <Section title="Script and scenes">
            {video.scenes.length === 0 ? (
              <p className="text-sm text-muted-foreground">No scenes yet.</p>
            ) : (
              <ul className="space-y-3">
                {video.scenes.map((scene, i) => (
                  <motion.li
                    key={scene.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: Math.min(i, 8) * 0.04 }}
                  >
                    <SceneCard scene={scene} editable={video.status === 'awaiting_approval'} />
                  </motion.li>
                ))}
              </ul>
            )}
          </Section>

          {(video.youtube_description || video.youtube_tags.length > 0) && (
            <Section title="YouTube details">
              {video.youtube_description && (
                <p className="whitespace-pre-line text-sm">{video.youtube_description}</p>
              )}
              <div className="flex flex-wrap gap-2">
                {video.youtube_tags.map((tag) => (
                  <Badge key={tag} variant="outline" className="font-normal">
                    {tag}
                  </Badge>
                ))}
              </div>
            </Section>
          )}

          <div className="border-t border-border pt-4">
            <DeleteVideo video={video} />
          </div>
        </>
      )}
    </div>
  )
}
