import { useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Bot, LogOut, Menu, Moon, Sun } from 'lucide-react'
import { Toaster } from 'sonner'
import { Button } from '@/components/ui/button'
import { SidebarNav } from '@/components/layout/sidebar-nav'
import { logout } from '@/api/auth'
import { useIsMobile } from '@/hooks/use-mobile'
import { useAuthStore } from '@/stores/auth'
import { useThemeStore } from '@/stores/theme'

export function AppLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { theme, toggle } = useThemeStore()
  const username = useAuthStore((s) => s.username)
  const isMobile = useIsMobile()
  const [menuOpen, setMenuOpen] = useState(false)
  const showDrawer = isMobile && menuOpen

  async function handleLogout() {
    await logout(useAuthStore.getState().refresh)
    useAuthStore.getState().clear()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <aside className="hidden w-56 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex">
        <SidebarNav />
      </aside>

      <AnimatePresence>
        {showDrawer && (
          <motion.div
            key="overlay"
            className="fixed inset-0 z-40 bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setMenuOpen(false)}
          />
        )}
        {showDrawer && (
          <motion.aside
            key="drawer"
            className="fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.2 }}
          >
            <SidebarNav onNavigate={() => setMenuOpen(false)} />
          </motion.aside>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-border px-4 md:justify-end md:px-6">
          <div className="flex items-center gap-2 md:hidden">
            <Button variant="ghost" size="icon" aria-label="Open menu" onClick={() => setMenuOpen(true)}>
              <Menu />
            </Button>
            <span className="flex items-center gap-2 font-semibold">
              <Bot className="size-5 text-primary" />
              Blake AI
            </span>
          </div>
          <div className="flex items-center gap-1">
            {username && <span className="mr-2 hidden text-sm text-muted-foreground sm:inline">{username}</span>}
            <Button variant="ghost" size="icon" aria-label="Toggle theme" onClick={toggle}>
              {theme === 'dark' ? <Sun /> : <Moon />}
            </Button>
            <Button variant="ghost" size="icon" aria-label="Sign out" onClick={handleLogout}>
              <LogOut />
            </Button>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="mx-auto max-w-4xl"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
      <Toaster theme={theme} richColors closeButton position="bottom-right" />
    </div>
  )
}
