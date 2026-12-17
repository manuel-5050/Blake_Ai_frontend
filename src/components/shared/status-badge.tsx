import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { VideoStatus } from '@/types/api'

// One place to change how each status looks.
const STATUS: Record<VideoStatus, { label: string; dot: string; pulse: boolean }> = {
  queued: { label: 'Queued', dot: 'bg-zinc-400', pulse: false },
  running: { label: 'Running', dot: 'bg-sky-500', pulse: true },
  awaiting_budget_approval: { label: 'Needs budget approval', dot: 'bg-orange-500', pulse: false },
  awaiting_approval: { label: 'Awaiting approval', dot: 'bg-amber-500', pulse: false },
  approved: { label: 'Approved', dot: 'bg-emerald-500', pulse: false },
  rejected: { label: 'Rejected', dot: 'bg-zinc-500', pulse: false },
  failed: { label: 'Failed', dot: 'bg-red-500', pulse: false },
}

export function StatusBadge({ status, className }: { status: VideoStatus; className?: string }) {
  const { label, dot, pulse } = STATUS[status]
  return (
    <Badge variant="outline" className={cn('gap-1.5 font-normal', className)}>
      <span className="relative flex size-2">
        {pulse && (
          <span
            className={cn('absolute inline-flex h-full w-full rounded-full opacity-60 motion-safe:animate-ping', dot)}
          />
        )}
        <span className={cn('relative inline-flex size-2 rounded-full', dot)} />
      </span>
      {label}
    </Badge>
  )
}
