import { Link } from 'react-router-dom'
import { useActiveProject } from '@/hooks/active-project'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { useProjects } from '@/hooks/queries'
import { useUpdateProject } from '@/hooks/project-mutations'
import type { Project } from '@/types/api'

const schema = z.object({
  name: z.string().trim().min(1, 'Required').max(120, 'At most 120 characters'),
  niche: z.string().trim().min(1, 'Required').max(200, 'At most 200 characters'),
  visual_method: z.enum(['stock_footage', 'images']),
  orientation: z.enum(['vertical', 'horizontal']),
  max_length_seconds: z
    .string()
    .trim()
    .regex(/^\d+$/, 'Enter whole seconds')
    .refine((v) => Number(v) >= 5 && Number(v) <= 600, 'Between 5 and 600 seconds'),
  framing: z.enum(['blur_fill', 'crop']),
  caption_style: z.enum(['auto', 'burned_in', 'separate_track']),
  image_style_guide: z.string().trim(),
  voice_provider: z.enum(['google_cloud', 'elevenlabs']),
  voice_name: z.string().trim().max(100, 'At most 100 characters'),
  narration_language: z.string().trim().min(2, 'Use a language code such as en').max(10, 'At most 10 characters'),
  post_to_youtube: z.boolean(),
  post_to_telegram: z.boolean(),
  telegram_channel_id: z.string().trim().max(120, 'At most 120 characters'),
  require_approval: z.boolean(),
  max_cost_per_video_usd: z
    .string()
    .trim()
    .refine((v) => Number.isFinite(Number(v)) && Number(v) > 0, 'Must be more than zero'),
})
type FormValues = z.infer<typeof schema>

function toForm(p: Project): FormValues {
  return {
    name: p.name,
    niche: p.niche,
    visual_method: p.visual_method === 'images' ? 'images' : 'stock_footage',
    orientation: p.orientation,
    max_length_seconds: String(p.max_length_seconds),
    framing: p.framing,
    caption_style: p.caption_style,
    image_style_guide: p.image_style_guide,
    voice_provider: p.voice_provider,
    voice_name: p.voice_name,
    narration_language: p.narration_language,
    post_to_youtube: p.post_to_youtube,
    post_to_telegram: p.post_to_telegram,
    telegram_channel_id: p.telegram_channel_id,
    require_approval: p.require_approval,
    max_cost_per_video_usd: String(p.max_cost_per_video_usd),
  }
}

const fieldClass =
  'h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50'

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string
  label: string
  error?: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <p className="text-xs text-destructive">{error}</p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  )
}

function Check({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="flex items-start gap-2 text-sm">
      {children}
      <span>
        {label}
        {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
      </span>
    </label>
  )
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 rounded-lg border border-border bg-card p-4">
      <h2 className="text-base font-medium">{title}</h2>
      {children}
    </section>
  )
}

export function ProjectPage() {
  const projects = useProjects()
  const project = useActiveProject(projects.data)
  const save = useUpdateProject()

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: project ? toForm(project) : undefined,
  })

  function onSubmit(values: FormValues) {
    if (!project) return
    save.mutate({
      id: project.id,
      patch: {
        ...values,
        max_length_seconds: Number(values.max_length_seconds),
      },
    })
  }

  if (projects.isLoading) {
    return (
      <div className="max-w-2xl space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    )
  }
  if (!project) {
    return <p className="text-sm text-destructive">No project found.</p>
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link to="/project" className="text-xs text-primary underline-offset-4 hover:underline">All projects</Link>
        <h1 className="text-2xl font-semibold tracking-tight">Settings for {project.name}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          How your videos are made. Changes apply to videos started after you save.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <Group title="Basics">
          <Field id="name" label="Name" error={errors.name?.message}>
            <Input id="name" {...register('name')} />
          </Field>
          <Field id="niche" label="Niche" error={errors.niche?.message} hint="What your videos are about. Ideas and scripts follow it.">
            <Input id="niche" {...register('niche')} />
          </Field>
        </Group>

        <Group title="Look">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="visual_method" label="Visuals" hint="AI video generation is not available yet.">
              <select id="visual_method" className={fieldClass} {...register('visual_method')}>
                <option value="stock_footage">Stock and licensed footage</option>
                <option value="images">Images plus animation</option>
              </select>
            </Field>
            <Field id="orientation" label="Orientation">
              <select id="orientation" className={fieldClass} {...register('orientation')}>
                <option value="vertical">Vertical</option>
                <option value="horizontal">Horizontal</option>
              </select>
            </Field>
            <Field id="max_length_seconds" label="Longest video (seconds)" error={errors.max_length_seconds?.message}>
              <Input id="max_length_seconds" inputMode="numeric" {...register('max_length_seconds')} />
            </Field>
            <Field id="framing" label="Framing">
              <select id="framing" className={fieldClass} {...register('framing')}>
                <option value="blur_fill">Whole clip over a blurred background</option>
                <option value="crop">Crop to fill the frame</option>
              </select>
            </Field>
            <Field id="caption_style" label="Captions">
              <select id="caption_style" className={fieldClass} {...register('caption_style')}>
                <option value="auto">Automatic (follow orientation)</option>
                <option value="burned_in">Burned into the picture</option>
                <option value="separate_track">Separate caption track</option>
              </select>
            </Field>
          </div>
          <Field id="image_style_guide" label="Image style guide" hint="Used when visuals are images. Describe the look you want.">
            <textarea
              id="image_style_guide"
              rows={3}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              {...register('image_style_guide')}
            />
          </Field>
        </Group>

        <Group title="Voice">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="voice_provider" label="Voice provider">
              <select id="voice_provider" className={fieldClass} {...register('voice_provider')}>
                <option value="elevenlabs">ElevenLabs</option>
                <option value="google_cloud">Google Cloud Text-to-Speech</option>
              </select>
            </Field>
            <Field id="voice_name" label="Voice name" error={errors.voice_name?.message} hint="Blank uses the default voice.">
              <Input id="voice_name" {...register('voice_name')} />
            </Field>
            <Field id="narration_language" label="Language code" error={errors.narration_language?.message}>
              <Input id="narration_language" {...register('narration_language')} />
            </Field>
          </div>
        </Group>

        <Group title="Publishing">
          <Check label="Post to YouTube">
            <input type="checkbox" className="mt-0.5 size-4 accent-primary" {...register('post_to_youtube')} />
          </Check>
          <Check label="Post to Telegram">
            <input type="checkbox" className="mt-0.5 size-4 accent-primary" {...register('post_to_telegram')} />
          </Check>
          <Field
            id="telegram_channel_id"
            label="Telegram channel"
            error={errors.telegram_channel_id?.message}
            hint="A channel @username or ID. Blank uses the default channel."
          >
            <Input id="telegram_channel_id" {...register('telegram_channel_id')} />
          </Field>
        </Group>

        <Group title="Safety and cost">
          <Check label="Ask me before a video becomes final" hint="Keeps the approval step. Recommended while you are testing.">
            <input type="checkbox" className="mt-0.5 size-4 accent-primary" {...register('require_approval')} />
          </Check>
          <Field
            id="max_cost_per_video_usd"
            label="Cost cap per video (USD)"
            error={errors.max_cost_per_video_usd?.message}
            hint="A video that would cost more pauses and waits for you."
          >
            <Input id="max_cost_per_video_usd" inputMode="decimal" className="w-40" {...register('max_cost_per_video_usd')} />
          </Field>
        </Group>

        <Button type="submit" loading={save.isPending} disabled={!isDirty}>
          Save settings
        </Button>
      </form>
    </div>
  )
}

export default ProjectPage
