import { useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHeader } from '@/components/shared/page-header'
import { setActiveProjectId, useActiveProject } from '@/hooks/active-project'
import { useProjects } from '@/hooks/queries'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'

export function ProjectsListPage() {
  const navigate = useNavigate()
  const projects = useProjects()
  const active = useActiveProject(projects.data)

  function enter(id: number, destination: string) {
    setActiveProjectId(id)
    navigate(destination)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projects"
        description="Each project is one channel, with its own niche, videos, ideas and tracked channels."
        actions={
          <Button onClick={() => navigate('/project/new')}>
            <Plus />
            New project
          </Button>
        }
      />

      {projects.isLoading && (
        <div className="space-y-3">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      )}
      {projects.isError && <p className="text-sm text-destructive">Could not load projects.</p>}
      {projects.data && projects.data.length === 0 && (
        <p className="text-sm text-muted-foreground">No projects yet. Press New project to create your first one.</p>
      )}

      <ul className="space-y-3">
        {projects.data?.map((p) => {
          const isActive = active?.id === p.id
          return (
            <li
              key={p.id}
              className={cn(
                'space-y-3 rounded-lg border bg-card p-4 transition-colors duration-150',
                isActive ? 'border-primary/50' : 'border-border hover:border-primary/40',
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-medium">{p.name}</h3>
                {isActive && (
                  <Badge variant="secondary" className="shrink-0 font-normal">
                    Current
                  </Badge>
                )}
              </div>
              <p className="text-sm">{p.niche}</p>
              <p className="text-xs text-muted-foreground">
                {p.orientation}, up to {p.max_length_seconds}s, language {p.narration_language},{' '}
                {p.voice_provider === 'elevenlabs' ? 'ElevenLabs' : 'Google'} voice. Created {formatDateTime(p.created_at)}.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => enter(p.id, '/overview')}>Open</Button>
                <Button variant="outline" onClick={() => enter(p.id, '/project/settings')}>
                  Settings
                </Button>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default ProjectsListPage