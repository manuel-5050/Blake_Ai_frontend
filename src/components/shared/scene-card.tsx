import { useState } from 'react'
import { Film, Type } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useSelectClip, useSetCardText } from '@/hooks/scene-mutations'
import { OwnFilePicker } from '@/components/shared/own-file-picker'
import type { Clip, Scene } from '@/types/api'

function clipLabel(clip: Clip): string {
  if (clip.source === 'text_card') return 'Made by this app'
  const source = clip.source.replace('_', ' ')
  const creator = clip.creator_name ? ' by ' + clip.creator_name : ''
  return source + creator + ' - ' + clip.duration_seconds + 's - ' + clip.width + 'x' + clip.height
}

// Same limits as the backend: at most 8 words and 60 characters.
function cardTextError(text: string): string | null {
  const t = text.trim()
  if (!t) return 'Enter the card text'
  if (t.length > 60) return 'At most 60 characters'
  if (t.split(/\s+/).length > 8) return 'At most 8 words'
  return null
}

function ClipChooser({ clips }: { clips: Clip[] }) {
  const select = useSelectClip()
  const [open, setOpen] = useState(false)

  return (
    <div className="mt-3 space-y-2">
      <Button variant="link" size="sm" className="h-auto p-0" onClick={() => setOpen(!open)}>
        {open ? 'Hide clips' : 'Choose another clip (' + clips.length + ')'}
      </Button>
      {open && (
        <ul className="space-y-2">
          {clips.map((clip) => (
            <li
              key={clip.id}
              className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2 text-sm"
            >
              <div className="min-w-0">
                <p className="truncate">{clipLabel(clip)}</p>
                {clip.source_url && (
                  <a
                    href={clip.source_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-primary underline-offset-4 hover:underline"
                  >
                    Open source page
                  </a>
                )}
              </div>
              {clip.is_selected ? (
                <Badge variant="secondary" className="shrink-0 font-normal">
                  In use
                </Badge>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  loading={select.isPending && select.variables === clip.id}
                  disabled={select.isPending}
                  onClick={() => select.mutate(clip.id)}
                >
                  Use this
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function CardEditor({ scene }: { scene: Scene }) {
  const save = useSetCardText()
  const [text, setText] = useState(scene.card_text)
  const error = cardTextError(text)
  const unchanged = text.trim() === scene.card_text

  return (
    <div className="mt-3 space-y-1.5">
      <div className="flex flex-wrap items-center gap-2">
        <Input
          className="w-full sm:w-72"
          value={text}
          aria-label="Card text"
          disabled={save.isPending}
          onChange={(e) => setText(e.target.value)}
        />
        <Button
          variant="outline"
          loading={save.isPending}
          disabled={Boolean(error) || unchanged}
          onClick={() => save.mutate({ sceneId: scene.id, text: text.trim() })}
        >
          Save card
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">{error ?? 'Up to 8 words and 60 characters.'}</p>
    </div>
  )
}

export function SceneCard({ scene, editable = false }: { scene: Scene; editable?: boolean }) {
  const clip = scene.clips.find((c) => c.is_selected)
  const isCard = scene.visual_type === 'text_card'
  const voice =
    scene.audio_duration_seconds != null ? ' - voice ' + scene.audio_duration_seconds.toFixed(1) + 's' : ''

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">Scene {scene.order}</span>
        <Badge variant="secondary" className="gap-1 font-normal">
          {isCard ? <Type className="size-3" /> : <Film className="size-3" />}
          {isCard ? 'Text card' : 'Footage'}
        </Badge>
      </div>
      <p className="mt-2">{scene.narration_text}</p>
      {isCard ? (
        <p className="mt-2 rounded-md bg-muted px-3 py-2 text-sm font-medium">Card: {scene.card_text}</p>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">Visual: {scene.visual_description}</p>
      )}
      <p className="mt-2 text-xs text-muted-foreground">
        {(clip ? clipLabel(clip) : 'No clip selected yet') + voice}
      </p>

      {editable && isCard && <CardEditor key={scene.card_text} scene={scene} />}
      {editable && !isCard && scene.clips.length > 1 && <ClipChooser clips={scene.clips} />}
      {editable && !isCard && <OwnFilePicker sceneId={scene.id} />}
    </div>
  )
}
