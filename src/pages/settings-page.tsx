import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHeader } from '@/components/shared/page-header'
import { useSettings } from '@/hooks/queries'
import { useUpdateSettings } from '@/hooks/settings-mutations'
import { formatUsd } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { SettingsPatch } from '@/api/settings'

const schema = z.object({
  monthly_spending_limit_usd: z.string().regex(/^\d+(\.\d{1,2})?$/, 'Enter an amount like 25 or 25.50'),
})
type FormValues = z.infer<typeof schema>

const ALERTS = [
  { key: 'alert_on_failure', label: 'A video fails' },
  { key: 'alert_on_budget_pause', label: 'A video pauses and needs budget approval' },
  { key: 'alert_on_ready', label: 'A video is ready for your approval' },
] as const

// The backend says which keys are set. Accept either a list of names or a name -> set/not set map.
function keyList(value: unknown): { name: string; ok: boolean }[] {
  if (Array.isArray(value)) return value.map((v) => ({ name: String(v), ok: true }))
  if (value && typeof value === 'object') {
    return Object.entries(value).map(([name, ok]) => ({ name, ok: Boolean(ok) }))
  }
  return []
}

export function SettingsPage() {
  const { data: settings, isLoading, error } = useSettings()
  const update = useUpdateSettings()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: settings ? { monthly_spending_limit_usd: settings.monthly_spending_limit_usd } : undefined,
  })

  const limit = Number(settings?.monthly_spending_limit_usd ?? 0)
  const spent = Number(settings?.current_month_spend_usd ?? 0)
  const percent = limit > 0 ? Math.min(100, (spent / limit) * 100) : 0
  const barColor = percent >= 100 ? 'bg-red-500' : percent >= 80 ? 'bg-amber-500' : 'bg-primary'

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Monthly spending, alerts and connected services." />

      {isLoading && (
        <div className="space-y-4">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      )}
      {error && <p className="text-destructive">Could not load settings.</p>}

      {settings && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Monthly spending</CardTitle>
              <CardDescription>The agent pauses videos for your approval when this limit is reached.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-baseline justify-between text-sm">
                  <span>
                    {formatUsd(spent)} of {formatUsd(limit)} used
                  </span>
                  <span className="text-muted-foreground">{formatUsd(settings.remaining_monthly_budget_usd)} left</span>
                </div>
                <div
                  className="h-2 overflow-hidden rounded-full bg-muted"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(percent)}
                >
                  <div className={cn('h-full rounded-full transition-all duration-300', barColor)} style={{ width: percent + '%' }} />
                </div>
              </div>

              <form
                onSubmit={handleSubmit((values) => update.mutate(values))}
                className="flex flex-wrap items-start gap-2"
                noValidate
              >
                <div className="space-y-1.5">
                  <Label htmlFor="limit">Monthly limit (USD)</Label>
                  <Input id="limit" inputMode="decimal" className="w-40" {...register('monthly_spending_limit_usd')} />
                  {errors.monthly_spending_limit_usd && (
                    <p className="text-xs text-destructive">{errors.monthly_spending_limit_usd.message}</p>
                  )}
                </div>
                <Button type="submit" className="mt-[1.65rem]" loading={update.isPending}>
                  Save limit
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Alerts</CardTitle>
              <CardDescription>Choose when the agent should message you.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {ALERTS.map((item) => (
                <label key={item.key} className="flex cursor-pointer items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    className="size-4 accent-primary"
                    checked={settings[item.key]}
                    disabled={update.isPending}
                    onChange={(e) => {
                      const patch: SettingsPatch = {}
                      patch[item.key] = e.target.checked
                      update.mutate(patch)
                    }}
                  />
                  {item.label}
                </label>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Language model</CardTitle>
              <CardDescription>Set in the backend .env file (LLM_MODEL), so it cannot be changed here.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="font-mono text-sm">{settings.active_gemini_model}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Connected services</CardTitle>
              <CardDescription>Only the names are shown. The keys themselves never leave the backend.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {keyList(settings.configured_keys).map((k) => (
                <Badge key={k.name} variant="outline" className="gap-1.5 font-normal">
                  <span className={cn('size-2 rounded-full', k.ok ? 'bg-emerald-500' : 'bg-red-500')} />
                  {k.name}
                </Badge>
              ))}
              {keyList(settings.configured_keys).length === 0 && (
                <p className="text-sm text-muted-foreground">No information about keys.</p>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
