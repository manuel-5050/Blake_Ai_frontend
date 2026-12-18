import { useActiveProject } from '@/hooks/active-project'
import { useRef, useState } from 'react'
import { Film, Image as ImageIcon, Upload } from 'lucide-react'
import { isConflict } from '@/api/media'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useAssets, useDeleteAsset, useUploadAsset } from '@/hooks/media'
import { useProjects } from '@/hooks/queries'
import { errorMessage } from '@/lib/errors'
import { formatDateTime } from '@/lib/format'
import type { MediaAsset } from '@/types/api'

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return Math.max(1, Math.round(bytes / 1024)) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

function AssetPreview({ asset }: { asset: MediaAsset }) {
  const isVideo = asset.media_type === 'video'
  if (!asset.preview_url) {
    return (
      <div className="flex h-40 w-full items-center justify-center rounded-md bg-muted text-muted-foreground">
        {isVideo ? <Film className="size-8" /> : <ImageIcon className="size-8" />}
      </div>
    )
  }
  if (isVideo) {
    return (
      <video
        src={asset.preview_url}
        preload="metadata"
        controls
        muted
        className="h-40 w-full rounded-md bg-muted object-cover"
      />
    )
  }
  return <img src={asset.preview_url} alt={asset.name} loading="lazy" className="h-40 w-full rounded-md bg-muted object-cover" />
}

export function MediaPage() {
  const projects = useProjects()
  const projectId = useActiveProject(projects.data)?.id
  const assets = useAssets(projectId)
  const upload = useUploadAsset()
  const remove = useDeleteAsset()

  const inputRef = useRef<HTMLInputElement>(null)
  const [percent, setPercent] = useState(0)
  const [confirmId, setConfirmId] = useState<number | null>(null)
  const [conflict, setConflict] = useState<{ id: number; message: string } | null>(null)

  function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || projectId == null) return
    setPercent(0)
    upload.mutate({ project: projectId, file, onProgress: setPercent })
  }

  function runDelete(id: number, force: boolean) {
    remove.mutate(
      { id, force },
      {
        onSuccess: () => {
          setConfirmId(null)
          setConflict(null)
        },
        onError: (error) => {
          if (isConflict(error)) {
            setConfirmId(null)
            setConflict({ id, message: errorMessage(error) })
          }
        },
      },
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Library</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your own clips and images. Upload them here, then use them in a scene.
        </p>
      </div>

      <div className="space-y-3 rounded-lg border border-border bg-card p-4">
        <div className="flex flex-wrap items-center gap-3">
          <input ref={inputRef} type="file" accept="video/*,image/*" className="hidden" onChange={onPick} />
          <Button loading={upload.isPending} disabled={projectId == null} onClick={() => inputRef.current?.click()}>
            <Upload className="size-4" />
            Upload a file
          </Button>
          <p className="text-sm text-muted-foreground">Videos and images. The server checks the type and size.</p>
        </div>
        {upload.isPending && (
          <div className="space-y-1">
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div className="h-full bg-primary transition-all duration-200" style={{ width: percent + '%' }} />
            </div>
            <p className="text-xs text-muted-foreground">
              {percent < 100 ? 'Uploading ' + percent + '%' : 'Processing the file...'}
            </p>
          </div>
        )}
      </div>

      {assets.isLoading || projects.isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : assets.isError ? (
        <p className="text-sm text-destructive">Could not load the library.</p>
      ) : !assets.data || assets.data.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nothing here yet. Upload your first file above.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {assets.data.map((asset) => {
            const isVideo = asset.media_type === 'video'
            const deleting = remove.isPending && remove.variables?.id === asset.id
            return (
              <li key={asset.id} className="space-y-3 rounded-lg border border-border bg-card p-3">
                <AssetPreview asset={asset} />
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium">{asset.name}</p>
                    <Badge variant="secondary" className="shrink-0 font-normal">
                      {isVideo ? 'Video' : 'Image'}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {asset.width && asset.height ? asset.width + 'x' + asset.height + ' - ' : ''}
                    {isVideo && asset.duration_seconds != null ? asset.duration_seconds.toFixed(1) + 's - ' : ''}
                    {formatBytes(asset.file_size_bytes)}
                  </p>
                  <p className="text-xs text-muted-foreground">Added {formatDateTime(asset.created_at)}</p>
                </div>

                {conflict?.id === asset.id ? (
                  <div className="space-y-2 rounded-md border border-border bg-muted p-2">
                    <p className="text-xs">{conflict.message}</p>
                    <div className="flex gap-2">
                      <Button size="sm" variant="destructive" loading={deleting} onClick={() => runDelete(asset.id, true)}>
                        Delete anyway
                      </Button>
                      <Button size="sm" variant="outline" disabled={deleting} onClick={() => setConflict(null)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button
                    size="sm"
                    variant={confirmId === asset.id ? 'destructive' : 'outline'}
                    loading={deleting}
                    onClick={() => (confirmId === asset.id ? runDelete(asset.id, false) : setConfirmId(asset.id))}
                  >
                    {confirmId === asset.id ? 'Confirm delete' : 'Delete'}
                  </Button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export default MediaPage
