import { useState } from 'react'
import { Copy, Download } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import type { Video } from '@/types/api'

function slug(text: string): string {
  const s = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
  return s || 'video'
}

function extension(key: string, fallback: string): string {
  const match = /\.([a-z0-9]{2,5})$/i.exec(key)
  return match ? match[1].toLowerCase() : fallback
}

// Tries a direct save. If the browser or the storage refuses, opens the file in a new tab instead.
async function saveFile(url: string, filename: string): Promise<void> {
  try {
    const response = await fetch(url)
    if (!response.ok) throw new Error('bad status')
    const blob = await response.blob()
    const objectUrl = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = objectUrl
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
  } catch {
    window.open(url, '_blank', 'noopener')
    toast('Opened in a new tab. If it plays instead of saving, right-click it and choose Save video as.')
  }
}

function DownloadButton({ label, url, filename }: { label: string; url: string; filename: string }) {
  const [busy, setBusy] = useState(false)
  return (
    <Button
      variant="outline"
      size="sm"
      loading={busy}
      onClick={async () => {
        setBusy(true)
        await saveFile(url, filename)
        setBusy(false)
      }}
    >
      <Download className="size-4" />
      {label}
    </Button>
  )
}

function CopyRow({ label, text, limit }: { label: string; text: string; limit?: number }) {
  const over = limit != null && text.length > limit

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      toast.success(label + ' copied.')
    } catch {
      toast.error('Could not copy. Select the text and copy it by hand.')
    }
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium">
          {label}
          {limit != null && (
            <span className={'ml-2 text-xs ' + (over ? 'text-destructive' : 'text-muted-foreground')}>
              {text.length + '/' + limit}
            </span>
          )}
        </p>
        <Button size="sm" variant="outline" disabled={!text} onClick={copy}>
          <Copy className="size-4" />
          Copy
        </Button>
      </div>
      <p className="whitespace-pre-line rounded-md bg-muted px-3 py-2 text-sm">{text || 'Nothing yet'}</p>
    </div>
  )
}

export function PublishKit({ video }: { video: Video }) {
  const base = slug(video.title || video.idea)
  const title = video.title || video.idea

  return (
    <section className="space-y-4">
      <h2 className="text-sm font-medium text-muted-foreground">Publish kit</h2>
      <div className="space-y-4 rounded-lg border border-border bg-card p-4">
        <div className="flex flex-wrap gap-2">
          {video.final_video_url && (
            <DownloadButton
              label="Download video"
              url={video.final_video_url}
              filename={base + '.' + extension(video.final_video_key, 'mp4')}
            />
          )}
          {video.thumbnail_url && (
            <DownloadButton
              label="Download thumbnail"
              url={video.thumbnail_url}
              filename={base + '-thumbnail.' + extension(video.thumbnail_key, 'jpg')}
            />
          )}
          {video.captions_url && (
            <DownloadButton
              label="Download captions"
              url={video.captions_url}
              filename={base + '-captions.' + extension(video.captions_key, 'srt')}
            />
          )}
        </div>
        <CopyRow label="Title" text={title} limit={100} />
        <CopyRow label="Description" text={video.youtube_description} limit={5000} />
        <CopyRow label="Tags" text={video.youtube_tags.join(', ')} limit={500} />
        <p className="text-xs text-muted-foreground">
          Download links last about an hour, so reload this page if one has expired. When you upload to YouTube, set the
          altered or synthetic content label if it asks.
        </p>
      </div>
    </section>
  )
}
