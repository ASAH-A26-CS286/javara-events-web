import {
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  ChevronRight,
  CircleHelp,
  LogOut,
  MapPin,
  Sparkles,
  Users,
} from 'lucide-react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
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

// Desktop: inset sidebar bergaya shadcn sidebar-08 dengan palet Javara. Mobile: bilah atas bergulir (dipakai saat check-in).
export function AdminLayout() {
  const { keluar } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const aktif = menu.find((m) => (m.end ? pathname === m.to : pathname.startsWith(m.to))) ?? menu[0]

  return (
    <div className="min-h-dvh bg-bg-card md:grid md:grid-cols-[256px_1fr]">
      <aside className="flex flex-col border-b border-border-default bg-bg-card md:sticky md:top-0 md:h-dvh md:border-b-0">
        <div className="flex items-center justify-between gap-3 px-4 py-4 md:px-5 md:py-5">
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

        <Separator className="hidden bg-border-default/70 md:block" />

        <div className="px-3 pb-3 md:flex-1 md:overflow-y-auto md:py-4" data-lenis-prevent>
          <p className="mb-2 hidden px-3 text-[11px] font-semibold tracking-[0.12em] text-text-secondary uppercase md:block">
            Menu Utama
          </p>
          <nav aria-label="Menu admin" className="flex gap-1 overflow-x-auto md:flex-col md:gap-1 md:overflow-visible">
            {menu.map(({ to, label, ikon: Ikon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    'flex h-11 shrink-0 items-center gap-2.5 rounded-xl px-3 text-sm transition-colors duration-200 ease-lembut',
                    isActive
                      ? 'bg-primary font-semibold text-text-on-primary shadow-xs'
                      : 'text-text-primary/80 hover:bg-bg-page/80 hover:text-text-primary',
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
          <Separator className="bg-border-default/70" />
          <div className="space-y-1.5 p-3">
            <Link
              to="/"
              className="flex h-10 items-center justify-between gap-2 rounded-xl px-3 text-xs font-medium text-text-secondary transition-colors duration-200 ease-lembut hover:bg-bg-page/80 hover:text-text-primary"
            >
              <span>Lihat Situs Peserta</span>
              <ArrowUpRight className="size-3.5 shrink-0" aria-hidden />
            </Link>
            <Button
              variant="secondary"
              className="h-11 w-full justify-start bg-bg-page/85 hover:bg-white"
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

      {/* Kanvas utama inset membulat ala shadcn sidebar-08 */}
      <div className="flex min-w-0 flex-col md:py-3 md:pr-3">
        <div className="flex flex-1 flex-col bg-bg-page md:rounded-2xl md:border md:border-border-default/80 md:shadow-[0_1px_3px_rgb(35_28_24/0.04),0_14px_34px_-22px_rgb(107_62_38/0.22)]">
          <header className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-border-default/70 px-4 py-2.5 md:px-7">
            <nav aria-label="Posisi halaman" className="flex items-center gap-1.5 text-sm">
              <span className="text-text-secondary">Javara Admin</span>
              <ChevronRight className="size-4 text-text-secondary/70" aria-hidden />
              <span className="font-semibold text-text-primary">{aktif.label}</span>
            </nav>
            <div className="hidden items-center gap-2 sm:flex">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border-default/80 bg-bg-card/70 px-3 py-1 text-xs font-medium text-text-secondary">
                <MapPin className="size-3.5 text-accent" aria-hidden />
                Javara Store Kemang
              </span>
              <Link
                to="/"
                className="inline-flex h-8 items-center gap-1 rounded-full border border-border-default bg-white px-3 text-xs font-medium text-text-primary transition-colors hover:bg-bg-card/60"
              >
                Situs Peserta
                <ArrowUpRight className="size-3.5" aria-hidden />
              </Link>
            </div>
          </header>

          <main className="min-w-0 flex-1 p-4 md:p-7">
            <HalamanTransisi>
              <Outlet />
            </HalamanTransisi>
          </main>
        </div>
      </div>
    </div>
  )
}
