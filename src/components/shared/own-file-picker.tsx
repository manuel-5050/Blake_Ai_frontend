import { useActiveProject } from '@/hooks/active-project'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Film, Image as ImageIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAssets } from '@/hooks/media'
import { useProjects } from '@/hooks/queries'
import { useAssignAsset } from '@/hooks/scene-mutations'
import type { MediaAsset } from '@/types/api'

// Same rule as the backend: the start must be 0 or more and not within 0.5s of the end.
function trimError(asset: MediaAsset, trim: number): string | null {
  if (asset.media_type !== 'video') return null
  if (Number.isNaN(trim) || trim < 0) return 'Start time must be 0 or more'
  if (asset.duration_seconds != null && trim >= asset.duration_seconds - 0.5) return 'Starts too close to the end'
  return null
}

export function OwnFilePicker({ sceneId }: { sceneId: number }) {
  const [open, setOpen] = useState(false)
  const [startText, setStartText] = useState('0')
  const projects = useProjects()
  const assets = useAssets(useActiveProject(projects.data)?.id)
  const assign = useAssignAsset()
  const trim = startText.trim() === '' ? 0 : Number(startText)

  return (
    <div className="mt-3 space-y-2">
      <Button variant="link" size="sm" className="h-auto p-0" onClick={() => setOpen(!open)}>
        {open ? 'Hide my files' : 'Use my own file'}
      </Button>
      {open && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <label htmlFor={'start-' + sceneId} className="text-muted-foreground">
              Start at (seconds, videos only)
            </label>
            <Input
              id={'start-' + sceneId}
              type="number"
              min={0}
              step={0.5}
              className="w-24"
              value={startText}
              onChange={(e) => setStartText(e.target.value)}
            />
          </div>
          {assets.isLoading ? (
            <p className="text-sm text-muted-foreground">Loading your files...</p>
          ) : !assets.data || assets.data.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No files yet.{' '}
              <Link to="/media" className="text-primary underline-offset-4 hover:underline">
                Upload some in the Library
              </Link>
              .
            </p>
          ) : (
            <ul className="space-y-2">
              {assets.data.map((asset) => {
                const isVideo = asset.media_type === 'video'
                const error = trimError(asset, trim)
                const busy = assign.isPending && assign.variables?.sceneId === sceneId && assign.variables?.assetId === asset.id
                return (
                  <li
                    key={asset.id}
                    className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2 text-sm"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      {isVideo ? <Film className="size-4 shrink-0" /> : <ImageIcon className="size-4 shrink-0" />}
                      <div className="min-w-0">
                        <p className="truncate">{asset.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {error ??
                            (isVideo && asset.duration_seconds != null
                              ? asset.duration_seconds.toFixed(1) + 's'
                              : 'Image')}
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      loading={busy}
                      disabled={Boolean(error) || assign.isPending}
                      onClick={() =>
                        assign.mutate(
                          { sceneId, assetId: asset.id, trim: isVideo ? trim : 0 },
                          { onSuccess: () => setOpen(false) },
                        )
                      }
                    >
                      Use this
                    </Button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
