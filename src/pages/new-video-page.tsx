import { useActiveProject } from '@/hooks/active-project'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { useProjects } from '@/hooks/queries'
import { useCreateVideo } from '@/hooks/video-create'

const schema = z.object({
  idea: z.string().trim().min(5, 'Describe the idea in at least a few words'),
  title: z.string().trim().max(200, 'At most 200 characters'),
  startNow: z.boolean(),
})
type FormValues = z.infer<typeof schema>

const VISUAL: Record<string, string> = {
  stock_footage: 'Stock and licensed footage',
  images: 'Images plus animation',
  ai_video: 'AI video generation',
}
const VOICE: Record<string, string> = {
  google_cloud: 'Google Cloud Text-to-Speech',
  elevenlabs: 'ElevenLabs',
}

export function NewVideoPage() {
  const navigate = useNavigate()
  const projects = useProjects()
  const project = useActiveProject(projects.data)
  const create = useCreateVideo()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { idea: '', title: '', startNow: false },
  })

  function onSubmit(values: FormValues) {
    if (!project) return
    create.mutate(
      { project: project.id, idea: values.idea, title: values.title, startNow: values.startNow },
      { onSuccess: (video) => navigate('/videos/' + video.id) },
    )
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link to="/videos" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
          Back to videos
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">New video</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Describe the idea. The script step turns it into scenes. Nothing runs until you start it.
        </p>
      </div>

      {projects.isLoading ? (
        <Skeleton className="h-24 w-full" />
      ) : project ? (
        <div className="rounded-lg border border-border bg-card p-4 text-sm">
          <p className="font-medium">{project.name}</p>
          <p className="mt-1 text-muted-foreground">
            {(VISUAL[project.visual_method] ?? project.visual_method) +
              ' - ' +
              project.orientation +
              ' - up to ' +
              project.max_length_seconds +
              's - voice: ' +
              (VOICE[project.voice_provider] ?? project.voice_provider)}
          </p>
          <p className="mt-1 text-muted-foreground">
            {'Cost cap per video: $' + String(project.max_cost_per_video_usd) + (project.require_approval ? ' - you approve before it is final' : '')}
          </p>
        </div>
      ) : (
        <p className="text-sm text-destructive">No project found, so a video cannot be created.</p>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="idea">Idea</Label>
          <textarea
            id="idea"
            rows={4}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            placeholder="For example: why most people forget what they read, and one simple fix"
            {...register('idea')}
          />
          {errors.idea && <p className="text-xs text-destructive">{errors.idea.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="title">Title (optional)</Label>
          <Input id="title" placeholder="Leave blank and the script step will write one" {...register('title')} />
          {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
        </div>

        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" className="mt-0.5 size-4 accent-primary" {...register('startNow')} />
          <span>
            Start right away
            <span className="block text-xs text-muted-foreground">
              Runs the pipeline now, which uses your budget. Leave unticked to start it later from the video page.
            </span>
          </span>
        </label>

        <Button type="submit" loading={create.isPending} disabled={!project}>
          Create video
        </Button>
      </form>
    </div>
  )
}

export default NewVideoPage
