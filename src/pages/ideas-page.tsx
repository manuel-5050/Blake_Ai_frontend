import { useActiveProject } from '@/hooks/active-project'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { Lightbulb, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/shared/page-header'
import { EmptyState } from '@/components/shared/empty-state'
import { ListSkeleton } from '@/components/shared/list-skeleton'
import { IdeaCard } from '@/components/shared/idea-card'
import { SuggestIdea } from '@/components/shared/suggest-idea'
import { useIdeas, useProjects } from '@/hooks/queries'
import { useGenerateIdeas } from '@/hooks/idea-mutations'
import type { IdeaStatus } from '@/types/api'

const FILTERS: { value: IdeaStatus; label: string }[] = [
  { value: 'suggested', label: 'Suggested' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'dismissed', label: 'Dismissed' },
]

export function IdeasPage() {
  const { data: ideas, isLoading, error } = useIdeas()
  const { data: projects } = useProjects()
  const generate = useGenerateIdeas()
  const [filter, setFilter] = useState<IdeaStatus>('suggested')

  const project = useActiveProject(projects)
  const shown = ideas?.filter((i) => i.status === filter) ?? []
  const count = (status: IdeaStatus) => ideas?.filter((i) => i.status === status).length ?? 0

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ideas"
        description="Suggested video ideas to accept or dismiss."
        actions={
          <Button
            loading={generate.isPending}
            disabled={!project}
            onClick={() => project && generate.mutate(project.id)}
          >
            <Sparkles />
            Generate ideas
          </Button>
        }
      />

      {project && <SuggestIdea projectId={project.id} />}
      <div className="flex gap-1">
        {FILTERS.map((f) => (
          <Button
            key={f.value}
            size="sm"
            variant={filter === f.value ? 'secondary' : 'ghost'}
            onClick={() => setFilter(f.value)}
          >
            {f.label} ({count(f.value)})
          </Button>
        ))}
      </div>

      {isLoading && <ListSkeleton rows={3} />}
      {error && <p className="text-destructive">Could not load ideas.</p>}
      {ideas && shown.length === 0 && (
        <EmptyState
          icon={Lightbulb}
          title={'No ' + filter + ' ideas'}
          description={filter === 'suggested' ? 'Press Generate ideas to get new suggestions.' : undefined}
        />
      )}

      <ul className="space-y-3">
        {shown.map((idea, i) => (
          <motion.li
            key={idea.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: Math.min(i, 8) * 0.04 }}
          >
            <IdeaCard idea={idea} />
          </motion.li>
        ))}
      </ul>
    </div>
  )
}
