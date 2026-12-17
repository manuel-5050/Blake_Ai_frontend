import { CircleCheck, CirclePause, CircleX, LoaderCircle, type LucideIcon } from 'lucide-react'
import { formatCost } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { StepLog, StepStatus } from '@/types/api'

const ICON: Record<StepStatus, { icon: LucideIcon; className: string }> = {
  finished: { icon: CircleCheck, className: 'text-emerald-500' },
  started: { icon: LoaderCircle, className: 'text-sky-500 motion-safe:animate-spin' },
  paused: { icon: CirclePause, className: 'text-amber-500' },
  failed: { icon: CircleX, className: 'text-red-500' },
}

function stepName(step: string): string {
  return step.charAt(0).toUpperCase() + step.slice(1)
}

export function PipelineSteps({ logs }: { logs: StepLog[] }) {
  if (logs.length === 0) {
    return <p className="text-sm text-muted-foreground">Nothing has run yet.</p>
  }
  return (
    <ol className="space-y-3">
      {logs.map((log) => {
        const { icon: Icon, className } = ICON[log.status]
        return (
          <li key={log.id} className="flex items-start gap-3">
            <Icon className={cn('mt-0.5 size-4 shrink-0', className)} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{stepName(log.step)}</p>
              <p className="text-sm text-muted-foreground">{log.message}</p>
            </div>
            <span className="shrink-0 text-xs text-muted-foreground">{formatCost(log.cost_usd)}</span>
          </li>
        )
      })}
    </ol>
  )
}
