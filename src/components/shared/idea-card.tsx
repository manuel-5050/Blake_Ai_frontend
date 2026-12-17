import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Type } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useIdeaAction } from '@/hooks/idea-mutations'
import { IdeaEditor } from '@/components/shared/idea-editor'
import type { IdeaAction } from '@/api/ideas'
import type { VideoIdea } from '@/types/api'

export function IdeaCard({ idea }: { idea: VideoIdea }) {
  const action = useIdeaAction()
  const [showPreview, setShowPreview] = useState(false)
  const [editing, setEditing] = useState(false)

  const busy = (name: IdeaAction) =>
    action.isPending && action.variables?.id === idea.id && action.variables?.action === name
  const run = (name: IdeaAction) => action.mutate({ id: idea.id, action: name })
  const suggested = idea.status === 'suggested'

  return (
    <div className="space-y-3 rounded-lg border border-border bg-card p-4 transition-colors duration-150 hover:border-primary/40">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-medium">{editing ? 'Edit idea' : idea.title}</h3>
        <Badge variant="secondary" className="shrink-0 font-normal capitalize">
          {idea.status}
        </Badge>
      </div>

      {editing ? <IdeaEditor idea={idea} onDone={() => setEditing(false)} /> : idea.angle && <p className="text-sm">{idea.angle}</p>}
      <p className="text-xs text-muted-foreground">
        {idea.signal_count} {idea.signal_count === 1 ? 'signal' : 'signals'}
        {idea.reason ? ' - ' + idea.reason : ''}
      </p>

      {idea.preview && (
        <div className="space-y-2">
          <Button variant="link" size="sm" className="h-auto p-0" onClick={() => setShowPreview(!showPreview)}>
            {showPreview ? 'Hide preview' : 'Show preview (' + idea.preview.scenes.length + ' scenes)'}
          </Button>
          {showPreview && (
            <motion.ol
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
              className="space-y-2 rounded-md bg-muted/50 p-3"
            >
              {idea.preview.scenes.map((scene, i) => (
                <li key={i} className="text-sm">
                  <span className="mr-2 text-xs text-muted-foreground">{i + 1}.</span>
                  {scene.narration_text}
                  {scene.card_text && (
                    <Badge variant="outline" className="ml-2 gap-1 font-normal">
                      <Type className="size-3" />
                      {scene.card_text}
                    </Badge>
                  )}
                </li>
              ))}
            </motion.ol>
          )}
        </div>
      )}

      {suggested && (
        <div className="flex flex-wrap gap-2 pt-1">
          <Button
            variant="outline"
            loading={busy('preview')}
            disabled={action.isPending}
            onClick={() => {
              run('preview')
              setShowPreview(true)
            }}
          >
            {idea.preview ? 'Regenerate preview' : 'Generate preview'}
          </Button>
          <Button loading={busy('accept')} disabled={action.isPending} onClick={() => run('accept')}>
            Accept
          </Button>
          <Button variant="outline" disabled={action.isPending || editing} onClick={() => setEditing(true)}>
            Edit
          </Button>
          <Button variant="ghost" loading={busy('dismiss')} disabled={action.isPending} onClick={() => run('dismiss')}>
            Dismiss
          </Button>
        </div>
      )}

      {idea.status === 'accepted' && idea.video && (
        <Link
          to={'/videos/' + idea.video}
          className="inline-block text-sm text-primary underline-offset-4 hover:underline"
        >
          View video
        </Link>
      )}
    </div>
  )
}
