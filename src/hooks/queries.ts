import { useQuery } from '@tanstack/react-query'
import { fetchVideo, fetchVideos } from '../api/videos'
import { fetchIdeas } from '../api/ideas'
import { fetchProjects } from '../api/projects'
import { fetchSettings } from '../api/settings'
import { useActiveProject } from './active-project'
import type { Video } from '../types/api'

const POLL_MS = 3000

// A video is still being worked on while it is queued or running.
function isBusy(video: Video): boolean {
  return video.status === 'queued' || video.status === 'running'
}

// The list keys start with 'videos' / 'ideas', so refreshing ['videos'] or ['ideas'] still reaches them.
export function useVideos() {
  const projects = useProjects()
  const projectId = useActiveProject(projects.data)?.id
  return useQuery({
    queryKey: ['videos', 'list', projectId],
    queryFn: () => fetchVideos(projectId as number),
    enabled: projectId != null,
    refetchInterval: (query) => (query.state.data?.some(isBusy) ? POLL_MS : false),
  })
}

export function useVideo(id: number) {
  return useQuery({
    queryKey: ['videos', id],
    queryFn: () => fetchVideo(id),
    refetchInterval: (query) => (query.state.data && isBusy(query.state.data) ? POLL_MS : false),
  })
}

export function useIdeas() {
  const projects = useProjects()
  const projectId = useActiveProject(projects.data)?.id
  return useQuery({
    queryKey: ['ideas', projectId],
    queryFn: () => fetchIdeas(projectId as number),
    enabled: projectId != null,
  })
}

export function useProjects() {
  return useQuery({ queryKey: ['projects'], queryFn: fetchProjects })
}

export function useSettings() {
  return useQuery({ queryKey: ['settings'], queryFn: fetchSettings })
}