import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Check, Field, Group, fieldClass } from '@/components/shared/form-parts'
import { useActiveProject } from '@/hooks/active-project'
import { useCreateProject } from '@/hooks/project-create'
import { useProjects } from '@/hooks/queries'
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
  voice_provider: z.enum(['google_cloud', 'elevenlabs']),
  voice_name: z.string().trim().max(100, 'At most 100 characters'),
  narration_language: z.string().trim().min(2, 'Use a language code such as en').max(10, 'At most 10 characters'),
  require_approval: z.boolean(),
  max_cost_per_video_usd: z
    .string()
    .trim()
    .refine((v) => Number.isFinite(Number(v)) && Number(v) > 0, 'Must be more than zero'),
})
type FormValues = z.infer<typeof schema>

// Start from the project you are in now, so a new channel begins with the same look and limits.
function startingValues(p: Project | undefined): FormValues {
  return {
    name: '',
    niche: '',
    visual_method: p?.visual_method === 'images' ? 'images' : 'stock_footage',
    orientation: p?.orientation ?? 'vertical',
    max_length_seconds: String(p?.max_length_seconds ?? 60),
    voice_provider: p?.voice_provider ?? 'elevenlabs',
    voice_name: p?.voice_name ?? '',
    narration_language: p?.narration_language ?? 'en',
    require_approval: p?.require_approval ?? true,
    max_cost_per_video_usd: String(p?.max_cost_per_video_usd ?? '1.00'),
  }
}

function NewProjectForm({ start }: { start: Project | undefined }) {
  const navigate = useNavigate()
  const create = useCreateProject()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: startingValues(start),
  })

  function onSubmit(values: FormValues) {
    const copied: Partial<Project> = start
      ? {
          framing: start.framing,
          caption_style: start.caption_style,
          post_to_youtube: start.post_to_youtube,
          post_to_telegram: start.post_to_telegram,
        }
      : {}
    create.mutate(
      { ...copied, ...values, max_length_seconds: Number(values.max_length_seconds) },
      { onSuccess: () => navigate('/overview') },
    )
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">New project</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          A project is one channel with its own niche, videos, ideas and tracked channels. It starts with the settings
          of the project you are in now. Anything else can be changed later on the Project page.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <Group title="Basics">
          <Field id="name" label="Name" error={errors.name?.message}>
            <Input id="name" {...register('name')} />
          </Field>
          <Field
            id="niche"
            label="Niche"
            error={errors.niche?.message}
            hint="What this channel's videos are about. Ideas and scripts follow it."
          >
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
          </div>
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

        <div className="flex gap-2">
          <Button type="submit" loading={create.isPending}>
            Create project
          </Button>
          <Button type="button" variant="ghost" disabled={create.isPending} onClick={() => navigate(-1)}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  )
}

export function NewProjectPage() {
  const projects = useProjects()
  const active = useActiveProject(projects.data)

  if (projects.isLoading) {
    return (
      <div className="max-w-2xl space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    )
  }
  return <NewProjectForm start={active} />
}

export default NewProjectPage