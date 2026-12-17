import { Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Skeleton } from '@/components/ui/skeleton'
import { useSettings, useVideos } from '@/hooks/queries'

interface Row {
  label: string
  value: number
  detail?: string
}

function toNumber(value: string | number | null | undefined): number {
  const n = Number(value ?? 0)
  return Number.isFinite(n) ? n : 0
}

function money(value: number): string {
  return '$' + value.toFixed(4)
}

function capitalize(text: string): string {
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : text
}

const axisTick = { fill: 'var(--muted-foreground)', fontSize: 12 }

function CostChart({ title, description, rows }: { title: string; description: string; rows: Row[] }) {
  const hasData = rows.some((r) => r.value > 0)
  return (
    <div className="min-w-0 rounded-lg border border-border bg-card p-4">
      <h2 className="text-base font-medium">{title}</h2>
      <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
      {!hasData ? (
        <p className="mt-6 text-sm text-muted-foreground">No cost recorded yet.</p>
      ) : (
        <>
          <div className="mt-4" role="img" aria-label={title}>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={rows} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={axisTick} />
                <YAxis
                  width={56}
                  tickLine={false}
                  axisLine={false}
                  tick={axisTick}
                  tickFormatter={(v: number) => '$' + v}
                />
                <Tooltip
                  cursor={{ fill: 'var(--muted)', opacity: 0.6 }}
                  content={({ active, payload }) => {
                    if (!active || !payload || payload.length === 0) return null
                    const row = payload[0].payload as Row
                    return (
                      <div className="rounded-md border border-border bg-popover px-3 py-2 text-xs shadow-md">
                        <p className="font-medium">{row.detail ?? row.label}</p>
                        <p className="text-muted-foreground">{money(row.value)}</p>
                      </div>
                    )
                  }}
                />
                <Bar dataKey="value" fill="var(--viz-1)" radius={[4, 4, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <details className="mt-3 text-xs">
            <summary className="cursor-pointer text-muted-foreground">View as table</summary>
            <table className="mt-2 w-full">
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label} className="border-t border-border">
                    <td className="py-1 pr-3">{row.detail ?? row.label}</td>
                    <td className="py-1 text-right tabular-nums">{money(row.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}
    </div>
  )
}

function Tile({ label, value }: { label: string; value: number }) {
  return (
    <Link
      to="/videos"
      className="rounded-lg border border-border bg-card p-4 transition-colors duration-150 hover:bg-muted"
    >
      <p className="text-3xl font-semibold tabular-nums">{value}</p>
      <p className="mt-1 text-sm text-muted-foreground">{label}</p>
    </Link>
  )
}

export function OverviewPage() {
  const videos = useVideos()
  const settings = useSettings()

  if (videos.isLoading || settings.isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-40" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
        <Skeleton className="h-72 w-full" />
      </div>
    )
  }

  const list = videos.data ?? []
  const count = (...statuses: string[]) => list.filter((v) => statuses.includes(v.status)).length

  const perVideo: Row[] = [...list]
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .slice(-10)
    .map((v) => ({
      label: '#' + v.id,
      value: toNumber(v.total_cost_usd),
      detail: '#' + v.id + ' ' + (v.title || v.idea),
    }))

  const stepTotals = new Map<string, number>()
  for (const video of list) {
    for (const log of video.step_logs) {
      stepTotals.set(log.step, (stepTotals.get(log.step) ?? 0) + toNumber(log.cost_usd))
    }
  }
  const perStep: Row[] = [...stepTotals.entries()]
    .map(([step, value]) => ({ label: capitalize(step), value }))
    .sort((a, b) => b.value - a.value)

  const s = settings.data
  const spend = toNumber(s?.current_month_spend_usd)
  const limit = toNumber(s?.monthly_spending_limit_usd)
  const percent = limit > 0 ? Math.min(100, (spend / limit) * 100) : 0

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
        <p className="mt-1 text-sm text-muted-foreground">What needs you, and where the money goes.</p>
        <Link
          to="/videos/new"
          className="mt-3 inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-all duration-150 hover:bg-primary/90 active:scale-[0.97]"
        >
          New video
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Tile label="Waiting for you" value={count('awaiting_approval', 'awaiting_budget_approval')} />
        <Tile label="Running or queued" value={count('running', 'queued')} />
        <Tile label="Failed" value={count('failed')} />
        <Tile label="Approved" value={count('approved')} />
      </div>

      {s && (
        <div className="space-y-2 rounded-lg border border-border bg-card p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm font-medium">This month</p>
            <p className="text-sm text-muted-foreground">
              ${spend.toFixed(2)} of ${limit.toFixed(2)}
              {s.remaining_monthly_budget_usd != null
                ? ' - $' + toNumber(s.remaining_monthly_budget_usd).toFixed(2) + ' left'
                : ''}
            </p>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full" style={{ width: percent + '%', background: 'var(--viz-1)' }} />
          </div>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <CostChart
          title="Cost of recent videos"
          description="Your last ten videos, oldest on the left."
          rows={perVideo}
        />
        <CostChart title="Cost by step" description="Where the money goes, across all videos." rows={perStep} />
      </div>
    </div>
  )
}

export default OverviewPage
