import { NavLink } from 'react-router-dom'
import { Bot, Film, Lightbulb, Settings, Tv, Images, Send, LayoutDashboard, SlidersHorizontal } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ProjectSwitcher } from '@/components/layout/project-switcher'

const NAV = [
  { to: '/overview', label: 'Overview', icon: LayoutDashboard },
  { to: '/videos', label: 'Videos', icon: Film },
  { to: '/ideas', label: 'Ideas', icon: Lightbulb },
  { to: '/channels', label: 'Channels', icon: Tv },
  { to: '/media', label: 'Library', icon: Images },
  { to: '/telegram', label: 'Telegram', icon: Send },
  { to: '/project', label: 'Projects', icon: SlidersHorizontal },
  { to: '/settings', label: 'Settings', icon: Settings },
]

// Brand and links. Used by the desktop sidebar and by the mobile drawer.
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      <div className="flex h-14 items-center gap-2 px-4 font-semibold">
        <Bot className="size-5 text-primary" />
        Blake AI
      </div>
      <ProjectSwitcher onNavigate={onNavigate} />
      <nav className="flex flex-col gap-1 p-2">
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors duration-150',
                isActive
                  ? 'bg-sidebar-accent font-medium text-sidebar-accent-foreground'
                  : 'text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground',
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={cn('size-4', isActive && 'text-primary')} />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </>
  )
}
