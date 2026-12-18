import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { useProjects } from '@/hooks/queries'
import { setActiveProjectId, useActiveProject } from '@/hooks/active-project'

export function ProjectSwitcher({ onNavigate }: { onNavigate?: () => void }) {
  const projects = useProjects()
  const active = useActiveProject(projects.data)

  const newProjectLink = (
    <Link
      to="/project/new"
      onClick={onNavigate}
      className="mt-1 inline-flex items-center gap-1 text-xs text-primary underline-offset-4 hover:underline"
    >
      <Plus className="size-3" />
      New project
    </Link>
  )

  if (projects.isLoading) {
    return (
      <div className="px-4 pb-2">
        <div className="h-8 animate-pulse rounded-md bg-muted" />
      </div>
    )
  }

  if (!projects.data || projects.data.length === 0 || !active) {
    return (
      <div className="px-4 pb-2">
        <p className="text-xs text-muted-foreground">Project</p>
        <p className="text-sm text-muted-foreground">No project yet</p>
        {newProjectLink}
      </div>
    )
  }

  return (
    <div className="px-4 pb-2">
      <p className="text-xs text-muted-foreground">Project</p>
      {projects.data.length === 1 ? (
        <p className="truncate text-sm font-medium" title={active.name}>
          {active.name}
        </p>
      ) : (
        <select
          aria-label="Active project"
          value={active.id}
          onChange={(e) => setActiveProjectId(Number(e.target.value))}
          className="mt-1 w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {projects.data.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      )}
      {newProjectLink}
    </div>
  )
}