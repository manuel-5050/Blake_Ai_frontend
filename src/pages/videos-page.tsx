import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Film } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { StatusBadge } from '@/components/shared/status-badge'
import { EmptyState } from '@/components/shared/empty-state'
import { ListSkeleton } from '@/components/shared/list-skeleton'
import { useVideos } from '@/hooks/queries'
import { formatCost, formatDateTime } from '@/lib/format'
import { USE_MOCK } from '@/lib/config'

export function VideosPage() {
  const { data: videos, isLoading, error } = useVideos()

  return (
    <div className="space-y-6">
      <PageHeader title="Videos" description={'Data source: ' + (USE_MOCK ? 'mock data' : 'real API')} />
      <div>
        <Link
          to="/videos/new"
          className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-all duration-150 hover:bg-primary/90 active:scale-[0.97]"
        >
          New video
        </Link>
      </div>

      {isLoading && <ListSkeleton rows={5} />}
      {error && <p className="text-destructive">Could not load videos.</p>}
      {videos && videos.length === 0 && (
        <EmptyState icon={Film} title="No videos yet" description="Accept an idea or start a video to see it here." />
      )}

      <ul className="space-y-2">
        {videos?.map((v, i) => (
          <motion.li
            key={v.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: Math.min(i, 8) * 0.04 }}
          >
            <Link
              to={'/videos/' + v.id}
              className="flex items-center justify-between gap-4 rounded-lg border border-border bg-card px-4 py-3 transition-colors duration-150 hover:border-primary/40 hover:bg-muted/50"
            >
              <div className="min-w-0">
                <p className="truncate font-medium">{v.title || v.idea}</p>
                <p className="text-xs text-muted-foreground">
                  {formatDateTime(v.created_at)} - {formatCost(v.total_cost_usd)}
                </p>
              </div>
              <StatusBadge status={v.status} />
            </Link>
          </motion.li>
        ))}
      </ul>
    </div>
  )
}
