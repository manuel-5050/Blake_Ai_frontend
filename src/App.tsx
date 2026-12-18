import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from '@/components/layout/app-layout'
import { RequireAuth } from '@/components/layout/require-auth'
import { LoginPage } from '@/pages/login-page'
import { OverviewPage } from '@/pages/overview-page'
import { NewVideoPage } from '@/pages/new-video-page'
import { VideosPage } from '@/pages/videos-page'
import { VideoDetailPage } from '@/pages/video-detail-page'
import { IdeasPage } from '@/pages/ideas-page'
import { ChannelsPage } from '@/pages/channels-page'
import { MediaPage } from '@/pages/media-page'
import { TelegramPage } from '@/pages/telegram-page'
import { ProjectPage } from '@/pages/project-page'
import { ProjectsListPage } from '@/pages/projects-list-page'
import { NewProjectPage } from '@/pages/new-project-page'
import { SettingsPage } from '@/pages/settings-page'
import { NotFoundPage } from '@/pages/not-found-page'

function App() {
  return (
    <Routes>
      <Route path="login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/overview" replace />} />
          <Route path="overview" element={<OverviewPage />} />
          <Route path="videos" element={<VideosPage />} />
          <Route path="videos/new" element={<NewVideoPage />} />
          <Route path="videos/:id" element={<VideoDetailPage />} />
          <Route path="ideas" element={<IdeasPage />} />
          <Route path="channels" element={<ChannelsPage />} />
          <Route path="media" element={<MediaPage />} />
          <Route path="telegram" element={<TelegramPage />} />
          <Route path="project" element={<ProjectsListPage />} />
          <Route path="project/settings" element={<ProjectPage />} />
          <Route path="project/new" element={<NewProjectPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default App
