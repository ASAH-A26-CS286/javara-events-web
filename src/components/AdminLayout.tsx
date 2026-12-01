import { BarChart3, CalendarDays, CircleHelp, LogOut, Sparkles, Users } from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { HalamanTransisi } from '@/components/Transisi'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { useAuth } from '@/lib/auth'
import { cn } from '@/lib/utils'

const menu = [
  { to: '/admin', label: 'Kelola Event', ikon: CalendarDays, end: true },
  { to: '/admin/pendaftar', label: 'Pendaftar & Hadir', ikon: Users },
  { to: '/admin/promosi', label: 'Generator Promosi', ikon: Sparkles },
  { to: '/admin/dashboard', label: 'Dashboard & Feedback', ikon: BarChart3 },
  { to: '/admin/bantuan', label: 'Bantuan & Panduan', ikon: CircleHelp },
]

// Desktop: sidebar kiri bergaya shadcn dengan palet Javara. Mobile: bilah atas bergulir (dipakai saat check-in).
export function AdminLayout() {
  const { keluar } = useAuth()
  const navigate = useNavigate()
  return (
    <div className="min-h-dvh bg-bg-page md:grid md:grid-cols-[260px_1fr]">
      <aside className="flex flex-col border-b border-border-default bg-bg-card md:sticky md:top-0 md:h-dvh md:border-r md:border-b-0">
        <div className="flex items-center justify-between gap-3 px-4 py-4 md:block">
          <div className="flex items-center gap-3">
            <img src="/logo-javara.png" alt="Javara" className="h-9 w-auto shrink-0" />
            <div className="min-w-0">
              <p className="font-heading text-base leading-tight font-bold text-primary">Javara Admin</p>
              <p className="truncate text-xs text-text-secondary">Event &amp; Promosi AI</p>
            </div>
          </div>
          <Button
            variant="secondary"
            className="h-11 md:hidden"
            onClick={() => {
              keluar()
              navigate('/admin/login')
            }}
          >
            <LogOut className="size-4" aria-hidden />
            Keluar
          </Button>
        </div>

        <Separator className="hidden md:block" />

        <div className="px-3 pb-3 md:flex-1 md:overflow-y-auto md:py-4" data-lenis-prevent>
          <p className="mb-2 hidden px-3 text-[11px] font-semibold tracking-[0.12em] text-text-secondary uppercase md:block">
            Menu Utama
          </p>
          <nav aria-label="Menu admin" className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
            {menu.map(({ to, label, ikon: Ikon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    'flex h-11 shrink-0 items-center gap-2.5 rounded-lg px-3 text-sm transition-colors duration-200 ease-lembut',
                    isActive
                      ? 'bg-primary font-semibold text-text-on-primary shadow-xs'
                      : 'text-text-primary/85 hover:bg-bg-page hover:text-text-primary',
                  )
                }
              >
                <Ikon className="size-4 shrink-0" aria-hidden />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="hidden md:block">
          <Separator />
          <div className="p-3">
            <Button
              variant="secondary"
              className="h-11 w-full justify-start"
              onClick={() => {
                keluar()
                navigate('/admin/login')
              }}
            >
              <LogOut className="size-4" aria-hidden />
              Keluar dari Admin
            </Button>
          </div>
        </div>
      </aside>
      <main className="min-w-0 p-4 md:p-8">
        <HalamanTransisi>
          <Outlet />
        </HalamanTransisi>
      </main>
    </div>
  )
}
