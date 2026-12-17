import { http } from '@/lib/http'
import { USE_MOCK } from '@/lib/config'
import { withDelay } from '@/lib/delay'
import type { MediaAsset } from '@/types/api'

const now = new Date().toISOString()

let mockAssets: MediaAsset[] = [
  {
    id: 1,
    project: 1,
    name: 'desk-timelapse.mp4',
    file_key: 'projects/1/uploads/mock-desk-timelapse.mp4',
    media_type: 'video',
    duration_seconds: 14.2,
    width: 1080,
    height: 1920,
    file_size_bytes: 18400000,
    created_at: now,
    preview_url: '',
  },
  {
    id: 2,
    project: 1,
    name: 'notebook.jpg',
    file_key: 'projects/1/uploads/mock-notebook.jpg',
    media_type: 'image',
    duration_seconds: null,
    width: 3024,
    height: 4032,
    file_size_bytes: 2900000,
    created_at: now,
    preview_url: '',
  },
]
// In mock mode, asset 1 pretends to be used by scenes so the delete warning can be tested.
const mockUsed = new Set<number>([1])

// True when the backend answered 409 (the file is still used by scenes).
export function isConflict(error: unknown): boolean {
  return (error as { response?: { status?: number } }).response?.status === 409
}

export async function fetchAssets(projectId: number): Promise<MediaAsset[]> {
  if (USE_MOCK) return withDelay(mockAssets.map((a) => ({ ...a })), 300)
  const { data } = await http.get<MediaAsset[]>('/media-assets/', { params: { project: projectId } })
  return data
}

export async function uploadAsset(input: {
  project: number
  file: File
  onProgress: (percent: number) => void
}): Promise<MediaAsset> {
  if (USE_MOCK) {
    for (const percent of [20, 40, 60, 80, 100]) {
      await withDelay(null, 250)
      input.onProgress(percent)
    }
    await withDelay(null, 600)
    const isVideo = input.file.type.startsWith('video')
    const asset: MediaAsset = {
      id: Date.now(),
      project: input.project,
      name: input.file.name,
      file_key: 'projects/' + input.project + '/uploads/mock-' + input.file.name,
      media_type: isVideo ? 'video' : 'image',
      duration_seconds: isVideo ? 10 : null,
      width: 1080,
      height: 1920,
      file_size_bytes: input.file.size,
      created_at: new Date().toISOString(),
      preview_url: URL.createObjectURL(input.file),
    }
    mockAssets = [asset, ...mockAssets]
    return asset
  }
  const form = new FormData()
  form.append('project', String(input.project))
  form.append('file', input.file)
  const { data } = await http.post<MediaAsset>('/media-assets/', form, {
    onUploadProgress: (event) => {
      if (event.total) input.onProgress(Math.round((event.loaded / event.total) * 100))
    },
  })
  return data
}

export async function deleteAsset(id: number, force: boolean): Promise<void> {
  if (USE_MOCK) {
    await withDelay(null, 300)
    if (mockUsed.has(id) && !force) {
      const message = 'This file is used by 2 scene clip(s). Delete it anyway to remove those clips as well.'
      throw Object.assign(new Error(message), { response: { status: 409, data: { detail: message } } })
    }
    mockUsed.delete(id)
    mockAssets = mockAssets.filter((a) => a.id !== id)
    return
  }
  await http.delete('/media-assets/' + id + '/', { params: force ? { force: 'true' } : undefined })
}
