import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useVideoAction } from '@/hooks/mutations'
import type { ActionPayload, RetryStep, VideoAction } from '@/api/videos'
import type { Video } from '@/types/api'

const RETRY_STEPS: { value: RetryStep; label: string; hint: string }[] = [
  { value: 'script', label: 'Script', hint: 'Writes the script again. Deletes all scenes, voice and clips.' },
  { value: 'voice', label: 'Voice', hint: 'Records the voice again for every scene. This uses voice credits.' },
  { value: 'footage', label: 'Footage', hint: 'Finds new footage or images for every scene.' },
  { value: 'assembly', label: 'Assembly', hint: 'Builds the final video again. Keeps the script, voice and clips.' },
]

// Picks the step to redo from where the run stopped.
function guessStep(currentStep: string): RetryStep {
  if (currentStep === 'voice') return 'voice'
  if (currentStep === 'assembly' || currentStep === 'metadata') return 'assembly'
  if (['footage', 'images', 'visuals', 'cards'].includes(currentStep)) return 'footage'
  return 'script'
}

function RetryControl({
  defaultStep,
  loading,
  disabled,
  onRetry,
}: {
  defaultStep: RetryStep
  loading: boolean
  disabled: boolean
  onRetry: (step: RetryStep) => void
}) {
  const [step, setStep] = useState<RetryStep>(defaultStep)
  const [confirming, setConfirming] = useState(false)
  const hint = RETRY_STEPS.find((s) => s.value === step)?.hint

  return (
    <div className="space-y-2 rounded-lg border border-border p-3">
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor="retry-step" className="text-sm text-muted-foreground">
          Redo from step
        </label>
        <select
          id="retry-step"
          value={step}
          disabled={disabled || confirming}
          onChange={(e) => setStep(e.target.value as RetryStep)}
          className="h-8 rounded-lg border border-input bg-background px-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
        >
          {RETRY_STEPS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        {confirming ? (
          <>
            <Button variant="destructive" loading={loading} disabled={disabled} onClick={() => onRetry(step)}>
              Confirm redo
            </Button>
            <Button variant="ghost" disabled={disabled} onClick={() => setConfirming(false)}>
              Cancel
            </Button>
          </>
        ) : (
          <Button variant="outline" disabled={disabled} onClick={() => setConfirming(true)}>
            Redo step
          </Button>
        )}
      </div>
      <p className="text-xs text-muted-foreground">{hint}</p>
    </div>
  )
}

function RejectControl({
  loading,
  disabled,
  onReject,
}: {
  loading: boolean
  disabled: boolean
  onReject: (feedback: string) => void
}) {
  const [confirming, setConfirming] = useState(false)
  const [feedback, setFeedback] = useState('')

  if (!confirming) {
    return (
      <Button variant="outline" disabled={disabled} onClick={() => setConfirming(true)}>
        Reject
      </Button>
    )
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Input
        className="w-full sm:w-64"
        placeholder="Why? (optional)"
        value={feedback}
        disabled={disabled}
        onChange={(e) => setFeedback(e.target.value)}
      />
      <Button variant="destructive" loading={loading} disabled={disabled} onClick={() => onReject(feedback.trim())}>
        Confirm reject
      </Button>
      <Button variant="ghost" disabled={disabled} onClick={() => setConfirming(false)}>
        Cancel
      </Button>
    </div>
  )
}

export function VideoActions({ video }: { video: Video }) {
  const action = useVideoAction(video.id)
  const pending = action.isPending

  const busy = (name: VideoAction) => pending && action.variables?.action === name
  const run = (name: VideoAction, payload?: ActionPayload) => action.mutate({ action: name, payload })

  const retry = (
    <RetryControl
      defaultStep={guessStep(video.current_step)}
      loading={busy('retry-step')}
      disabled={pending}
      onRetry={(step) => run('retry-step', { step })}
    />
  )

  if (video.status === 'queued') {
    return (
      <div className="flex gap-2">
        <Button loading={busy('start')} onClick={() => run('start')}>
          Start
        </Button>
      </div>
    )
  }

  if (video.status === 'awaiting_approval') {
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button loading={busy('approve')} disabled={pending} onClick={() => run('approve')}>
            Approve
          </Button>
          <Button variant="outline" loading={busy('rebuild')} disabled={pending} onClick={() => run('rebuild')}>
            Rebuild
          </Button>
          <RejectControl
            loading={busy('reject')}
            disabled={pending}
            onReject={(feedback) => run('reject', { feedback })}
          />
        </div>
        {retry}
      </div>
    )
  }

  if (video.status === 'awaiting_budget_approval') {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <Button loading={busy('approve-budget')} disabled={pending} onClick={() => run('approve-budget')}>
          Approve extra budget
        </Button>
        <RejectControl loading={busy('reject')} disabled={pending} onReject={(feedback) => run('reject', { feedback })} />
      </div>
    )
  }

  if (video.status === 'running') {
    return <p className="text-sm text-muted-foreground">The agent is working. This page updates by itself.</p>
  }

  if (video.status === 'failed') {
    return (
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">This video failed. Choose the step to redo.</p>
        {retry}
      </div>
    )
  }

  if (video.status === 'rejected') {
    return retry
  }

  return null
}
