import { useActiveProject } from '@/hooks/active-project'
import { useState } from 'react'
import { ExternalLink } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { ChannelBrief } from '@/components/shared/channel-brief'
import { AiBrief } from '@/components/shared/ai-brief'
import { useAddChannel, useChannels, useDeleteChannel, useScanChannel, useScannedVideos } from '@/hooks/channels'
import { useProjects } from '@/hooks/queries'
import { formatDateTime } from '@/lib/format'

function count(n: number): string {
  return n.toLocaleString()
}

export function ChannelsPage() {
  const projects = useProjects()
  const project = useActiveProject(projects.data)
  const projectId = project?.id

  const channels = useChannels(projectId)
  const add = useAddChannel()
  const scan = useScanChannel()
  const remove = useDeleteChannel()

  const [newChannel, setNewChannel] = useState('')
  const [own, setOwn] = useState(false)
  const [selected, setSelected] = useState<number | null>(null)
  const [outliersOnly, setOutliersOnly] = useState(false)
  const [confirmId, setConfirmId] = useState<number | null>(null)

  const videos = useScannedVideos(projectId, selected, outliersOnly)
  const allVideos = useScannedVideos(projectId, selected, false)
  const selectedChannel = channels.data?.find((c) => c.id === selected)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const value = newChannel.trim()
    if (!value || projectId == null) return
    add.mutate(
      { project: projectId, channel_id: value, is_own_channel: own },
      {
        onSuccess: () => {
          setNewChannel('')
          setOwn(false)
        },
      },
    )
  }

  function removeChannel(id: number) {
    if (confirmId !== id) {
      setConfirmId(id)
      return
    }
    remove.mutate(id, {
      onSuccess: () => {
        setConfirmId(null)
        if (selected === id) setSelected(null)
      },
    })
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Channels</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Channels you track. A scan reads their recent videos and marks the ones that did much better than usual.
        </p>
      </div>

      <form onSubmit={submit} className="space-y-3 rounded-lg border border-border bg-card p-4">
        <p className="text-sm font-medium">Add a channel</p>
        <div className="flex flex-wrap items-center gap-2">
          <Input
            className="w-full sm:w-80"
            placeholder="Channel ID, @handle or link"
            aria-label="Channel ID, handle or link"
            value={newChannel}
            disabled={add.isPending}
            onChange={(e) => setNewChannel(e.target.value)}
          />
          <Button type="submit" loading={add.isPending} disabled={!newChannel.trim() || projectId == null}>
            Add channel
          </Button>
        </div>
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            className="size-4 accent-primary"
            checked={own}
            onChange={(e) => setOwn(e.target.checked)}
          />
          This is my own channel
        </label>
      </form>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Tracked channels</h2>
        {channels.isLoading || projects.isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : channels.isError ? (
          <p className="text-sm text-destructive">Could not load channels.</p>
        ) : !channels.data || channels.data.length === 0 ? (
          <p className="text-sm text-muted-foreground">No channels yet. Add one above.</p>
        ) : (
          <ul className="space-y-2">
            {channels.data.map((channel) => {
              const scanning = scan.isPending && scan.variables?.id === channel.id
              return (
                <li key={channel.id} className="rounded-lg border border-border bg-card p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium">{channel.title || channel.channel_id}</p>
                        {channel.is_own_channel && (
                          <Badge variant="secondary" className="font-normal">
                            Own channel
                          </Badge>
                        )}
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {channel.handle ? channel.handle + ' - ' : ''}
                        {count(channel.subscriber_count)} subscribers - average {count(Math.round(channel.average_views))} views
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {channel.video_count} videos scanned, {channel.outlier_count} outliers -{' '}
                        {channel.last_scanned_at
                          ? 'last scan ' + formatDateTime(channel.last_scanned_at)
                          : 'not scanned yet'}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant={selected === channel.id ? 'secondary' : 'outline'}
                        onClick={() => setSelected(selected === channel.id ? null : channel.id)}
                      >
                        {selected === channel.id ? 'Showing its videos' : 'View videos'}
                      </Button>
                      <Button
                        size="sm"
                        loading={scanning}
                        disabled={scan.isPending}
                        onClick={() => scan.mutate({ id: channel.id, force: false })}
                      >
                        Scan
                      </Button>
                      <Button
                        size="sm"
                        variant={confirmId === channel.id ? 'destructive' : 'outline'}
                        loading={remove.isPending && remove.variables === channel.id}
                        onClick={() => removeChannel(channel.id)}
                      >
                        {confirmId === channel.id ? 'Confirm remove' : 'Remove'}
                      </Button>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {selectedChannel && allVideos.data && <ChannelBrief channel={selectedChannel} videos={allVideos.data} />}
      {selectedChannel && <AiBrief key={selectedChannel.id} channel={selectedChannel} />}

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-medium">Scanned videos</h2>
          <div className="flex gap-2">
            {selected != null && (
              <Button size="sm" variant="outline" onClick={() => setSelected(null)}>
                All channels
              </Button>
            )}
            <Button size="sm" variant={outliersOnly ? 'secondary' : 'outline'} onClick={() => setOutliersOnly(!outliersOnly)}>
              {outliersOnly ? 'Showing outliers only' : 'Outliers only'}
            </Button>
          </div>
        </div>
        {videos.isLoading ? (
          <Skeleton className="h-24 w-full" />
        ) : videos.isError ? (
          <p className="text-sm text-destructive">Could not load videos.</p>
        ) : !videos.data || videos.data.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {outliersOnly ? 'No outliers found yet.' : 'No scanned videos yet. Scan a channel first.'}
          </p>
        ) : (
          <ul className="space-y-2">
            {videos.data.map((video) => (
              <li key={video.id} className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
                {video.thumbnail_url ? (
                  <img src={video.thumbnail_url} alt="" loading="lazy" className="h-14 w-24 shrink-0 rounded object-cover" />
                ) : (
                  <div className="h-14 w-24 shrink-0 rounded bg-muted" />
                )}
                <div className="min-w-0 flex-1">
                  <a
                    href={'https://www.youtube.com/watch?v=' + video.youtube_video_id}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex max-w-full items-center gap-1 font-medium underline-offset-4 hover:underline"
                  >
                    <span className="truncate">{video.title}</span>
                    <ExternalLink className="size-3 shrink-0" />
                  </a>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {video.channel_title} - {count(video.view_count)} views - {count(video.like_count)} likes
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-sm font-medium">{video.outlier_score.toFixed(1)}x</span>
                  {video.is_outlier && <Badge>Outlier</Badge>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export default ChannelsPage
