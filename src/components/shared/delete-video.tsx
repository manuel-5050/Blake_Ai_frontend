import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useDeleteVideo } from '@/hooks/video-delete'
import type { Video } from '@/types/api'

export function DeleteVideo({ video }: { video: Video }) {
  const navigate = useNavigate()
  const remove = useDeleteVideo()
  const [confirming, setConfirming] = useState(false)

  // A running video still has the worker on it, so wait until it stops.
  if (video.status === 'running') return null

  if (!confirming) {
    return (
      <Button variant="outline" onClick={() => setConfirming(true)}>
        Delete video
      </Button>
    )
  }

  return (
    <div className="space-y-3 rounded-lg border border-destructive/40 bg-destructive/10 p-4">
      <p className="text-sm">
        This deletes the video with its script, scenes, clips and progress log. It cannot be undone.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="destructive"
          loading={remove.isPending}
          onClick={() => remove.mutate(video.id, { onSuccess: () => navigate('/videos') })}
        >
          Confirm delete
        </Button>
        <Button variant="outline" disabled={remove.isPending} onClick={() => setConfirming(false)}>
          Cancel
        </Button>
      </div>
    </div>
  )
}
