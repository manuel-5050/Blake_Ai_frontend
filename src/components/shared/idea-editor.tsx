import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useUpdateIdea } from '@/hooks/idea-own'
import type { VideoIdea } from '@/types/api'

const MAX_TITLE = 100
const MAX_ANGLE = 400

export function IdeaEditor({ idea, onDone }: { idea: VideoIdea; onDone: () => void }) {
  const update = useUpdateIdea()
  const [title, setTitle] = useState(idea.title)
  const [angle, setAngle] = useState(idea.angle)

  const changed = title.trim() !== idea.title || angle.trim() !== idea.angle
  const valid = title.trim().length > 0 && title.length <= MAX_TITLE && angle.length <= MAX_ANGLE

  function save() {
    update.mutate({ id: idea.id, title: title.trim(), angle: angle.trim() }, { onSuccess: onDone })
  }

  return (
    <div className="space-y-2">
      <div className="space-y-1">
        <label className="text-xs text-muted-foreground" htmlFor={'idea-title-' + idea.id}>
          Title ({title.length} / {MAX_TITLE})
        </label>
        <Input id={'idea-title-' + idea.id} value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div className="space-y-1">
        <label className="text-xs text-muted-foreground" htmlFor={'idea-angle-' + idea.id}>
          Angle ({angle.length} / {MAX_ANGLE})
        </label>
        <textarea
          id={'idea-angle-' + idea.id}
          value={angle}
          onChange={(e) => setAngle(e.target.value)}
          className="min-h-20 w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </div>
      {idea.preview && (
        <p className="text-xs text-muted-foreground">Saving changes clears the current preview. Generate it again afterwards.</p>
      )}
      <div className="flex gap-2">
        <Button loading={update.isPending} disabled={!changed || !valid} onClick={save}>
          Save
        </Button>
        <Button variant="ghost" disabled={update.isPending} onClick={onDone}>
          Cancel
        </Button>
      </div>
    </div>
  )
}