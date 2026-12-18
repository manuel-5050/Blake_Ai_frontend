import { useActiveProject } from '@/hooks/active-project'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { useProjects, useVideos } from '@/hooks/queries'
import {
  useApprovePost,
  useDraftPost,
  usePosts,
  useRejectPost,
  useSubscriberCount,
  useUpdatePostText,
} from '@/hooks/telegram'
import { formatDateTime } from '@/lib/format'
import type { TelegramPost, TelegramPostStatus, TelegramTarget } from '@/types/api'

const STATUS_LABEL: Record<TelegramPostStatus, string> = {
  awaiting_approval: 'Awaiting approval',
  approved: 'Approved',
  sending: 'Sending',
  sent: 'Sent',
  rejected: 'Rejected',
  failed: 'Failed',
}

const FILTERS: Array<'all' | TelegramPostStatus> = [
  'all',
  'awaiting_approval',
  'approved',
  'sending',
  'sent',
  'rejected',
  'failed',
]

const TARGET_LABEL: Record<TelegramTarget, string> = {
  channel: 'Channel',
  subscribers: 'All active subscribers',
  direct: 'Single chat',
}

const fieldClass =
  'h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50'

function targetText(post: TelegramPost): string {
  if (post.target_type === 'channel') return 'Channel ' + (post.destination || '(default channel)')
  if (post.target_type === 'direct') return 'Chat ' + post.destination
  return 'All active subscribers'
}

function statusVariant(status: TelegramPostStatus): 'default' | 'secondary' | 'destructive' | 'outline' {
  if (status === 'failed') return 'destructive'
  if (status === 'sent') return 'default'
  if (status === 'awaiting_approval') return 'outline'
  return 'secondary'
}

function DraftForm() {
  const videos = useVideos()
  const draft = useDraftPost()
  const [videoId, setVideoId] = useState('')
  const [target, setTarget] = useState<TelegramTarget>('channel')
  const [destination, setDestination] = useState('')
  const [youtubeUrl, setYoutubeUrl] = useState('')

  const needsDestination = target === 'direct' && !destination.trim()
  const disabled = !videoId || needsDestination

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (disabled) return
    draft.mutate(
      {
        videoId: Number(videoId),
        target_type: target,
        destination: target === 'subscribers' ? '' : destination.trim(),
        youtube_url: youtubeUrl.trim(),
      },
      { onSuccess: () => setYoutubeUrl('') },
    )
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-lg border border-border bg-card p-4">
      <p className="text-sm font-medium">Draft a post</p>
      <div className="flex flex-wrap gap-2">
        <select
          aria-label="Video"
          className={fieldClass + ' w-full sm:w-64'}
          value={videoId}
          onChange={(e) => setVideoId(e.target.value)}
        >
          <option value="">Choose a video</option>
          {videos.data?.map((video) => (
            <option key={video.id} value={video.id}>
              {'#' + video.id + ' ' + (video.title || video.idea)}
            </option>
          ))}
        </select>
        <select
          aria-label="Send to"
          className={fieldClass}
          value={target}
          onChange={(e) => setTarget(e.target.value as TelegramTarget)}
        >
          {(Object.keys(TARGET_LABEL) as TelegramTarget[]).map((key) => (
            <option key={key} value={key}>
              {TARGET_LABEL[key]}
            </option>
          ))}
        </select>
        {target !== 'subscribers' && (
          <Input
            className="w-full sm:w-56"
            aria-label="Destination"
            placeholder={target === 'channel' ? '@channel (blank = default)' : 'Chat ID'}
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
          />
        )}
      </div>
      <Input
        aria-label="YouTube link"
        placeholder="YouTube link to include (optional)"
        value={youtubeUrl}
        onChange={(e) => setYoutubeUrl(e.target.value)}
      />
      <Button type="submit" loading={draft.isPending} disabled={disabled}>
        Create draft
      </Button>
      <p className="text-xs text-muted-foreground">
        A draft is not sent. It waits below until you approve it.
      </p>
    </form>
  )
}

function PostCard({ post }: { post: TelegramPost }) {
  const approve = useApprovePost()
  const reject = useRejectPost()
  const update = useUpdatePostText()
  const [confirmSend, setConfirmSend] = useState(false)
  const [rejecting, setRejecting] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState(post.text)

  const canEdit = post.status === 'awaiting_approval' || post.status === 'failed'
  const canSend = post.status === 'awaiting_approval' || post.status === 'failed'

  return (
    <li className="space-y-3 rounded-lg border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge variant={statusVariant(post.status)}>{STATUS_LABEL[post.status]}</Badge>
          <span className="text-sm text-muted-foreground">{targetText(post)}</span>
        </div>
        <span className="text-xs text-muted-foreground">{formatDateTime(post.created_at)}</span>
      </div>

      <div className="flex gap-3">
        {post.image_preview_url && (
          <img src={post.image_preview_url} alt="" className="h-24 w-24 shrink-0 rounded object-cover" />
        )}
        {editing ? (
          <div className="min-w-0 flex-1 space-y-2">
            <textarea
              aria-label="Post text"
              className="min-h-32 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <div className="flex gap-2">
              <Button
                size="sm"
                loading={update.isPending}
                disabled={!text.trim() || text === post.text}
                onClick={() =>
                  update.mutate({ id: post.id, text: text.trim() }, { onSuccess: () => setEditing(false) })
                }
              >
                Save text
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={update.isPending}
                onClick={() => {
                  setText(post.text)
                  setEditing(false)
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <p className="min-w-0 flex-1 whitespace-pre-wrap text-sm">{post.text}</p>
        )}
      </div>

      {post.status === 'sent' && (
        <p className="text-xs text-muted-foreground">
          Delivered to {post.sent_count}
          {post.failed_count > 0 ? ', failed for ' + post.failed_count : ''}
          {post.sent_at ? ' - ' + formatDateTime(post.sent_at) : ''}
        </p>
      )}
      {post.error_message && <p className="text-sm text-destructive">{post.error_message}</p>}
      {post.video != null && (
        <Link to={'/videos/' + post.video} className="text-xs text-primary underline-offset-4 hover:underline">
          Open video #{post.video}
        </Link>
      )}

      {canSend && !editing && (
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant={confirmSend ? 'destructive' : 'default'}
            loading={approve.isPending}
            onClick={() =>
              confirmSend
                ? approve.mutate(post.id, { onSuccess: () => setConfirmSend(false) })
                : setConfirmSend(true)
            }
          >
            {confirmSend
              ? 'Confirm send to ' + targetText(post)
              : post.status === 'failed'
                ? 'Retry send'
                : 'Approve and send'}
          </Button>
          {confirmSend && (
            <Button size="sm" variant="outline" disabled={approve.isPending} onClick={() => setConfirmSend(false)}>
              Cancel
            </Button>
          )}
          {canEdit && !confirmSend && (
            <Button size="sm" variant="outline" onClick={() => setEditing(true)}>
              Edit text
            </Button>
          )}
          {post.status === 'awaiting_approval' && !confirmSend && !rejecting && (
            <Button size="sm" variant="outline" onClick={() => setRejecting(true)}>
              Reject
            </Button>
          )}
        </div>
      )}

      {rejecting && post.status === 'awaiting_approval' && (
        <div className="flex flex-wrap items-center gap-2">
          <Input
            className="w-64"
            aria-label="Reason (optional)"
            placeholder="Reason (optional)"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
          />
          <Button
            size="sm"
            variant="destructive"
            loading={reject.isPending}
            onClick={() =>
              reject.mutate(
                { id: post.id, feedback: feedback.trim() },
                { onSuccess: () => setRejecting(false) },
              )
            }
          >
            Confirm reject
          </Button>
          <Button size="sm" variant="outline" disabled={reject.isPending} onClick={() => setRejecting(false)}>
            Cancel
          </Button>
        </div>
      )}
    </li>
  )
}

export function TelegramPage() {
  const projects = useProjects()
  const projectId = useActiveProject(projects.data)?.id
  const posts = usePosts(projectId)
  const subscribers = useSubscriberCount()
  const [filter, setFilter] = useState<'all' | TelegramPostStatus>('all')

  const shown = posts.data?.filter((p) => filter === 'all' || p.status === filter)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Telegram</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Posts about your videos. Nothing is sent until you approve it.
          {subscribers.data != null ? ' ' + subscribers.data + ' active subscribers.' : ''}
        </p>
      </div>

      <DraftForm />

      <section className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((key) => (
            <Button key={key} size="sm" variant={filter === key ? 'secondary' : 'outline'} onClick={() => setFilter(key)}>
              {key === 'all' ? 'All' : STATUS_LABEL[key]}
            </Button>
          ))}
        </div>
        {posts.isLoading || projects.isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
        ) : posts.isError ? (
          <p className="text-sm text-destructive">Could not load posts.</p>
        ) : !shown || shown.length === 0 ? (
          <p className="text-sm text-muted-foreground">No posts here yet.</p>
        ) : (
          <ul className="space-y-3">
            {shown.map((post) => (
              <PostCard key={post.id + '-' + post.updated_at} post={post} />
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export default TelegramPage
