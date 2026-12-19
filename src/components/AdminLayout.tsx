import { useState } from 'react'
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
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { HalamanTransisi } from '@/components/Transisi'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { useAuth } from '@/lib/auth'
import { cn } from '@/lib/utils'

// `turunan`: awalan rute anak yang ikut menyalakan menu ini (mis. halaman Feedback Event milik Kelola Event).
const menu: { to: string; label: string; ikon: typeof CalendarDays; end?: boolean; turunan?: string }[] = [
  { to: '/admin', label: 'Kelola Event', ikon: CalendarDays, end: true, turunan: '/admin/event/' },
  { to: '/admin/pendaftar', label: 'Pendaftar & Hadir', ikon: Users },
  { to: '/admin/promosi', label: 'Generator Promosi', ikon: Sparkles },
  { to: '/admin/dashboard', label: 'Dashboard & Feedback', ikon: BarChart3 },
  { to: '/admin/bantuan', label: 'Bantuan & Panduan', ikon: CircleHelp },
]

// Desktop: inset sidebar bergaya shadcn sidebar-08 dengan sorotan hover meluncur. Mobile: bilah atas bergulir (dipakai saat check-in).
export function AdminLayout() {
  const { keluar } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const indeksAktif = Math.max(
    0,
    menu.findIndex(
      (m) =>
        (m.end ? pathname === m.to : pathname.startsWith(m.to)) ||
        (m.turunan !== undefined && pathname.startsWith(m.turunan)),
    ),
  )
  const aktif = menu[indeksAktif]
  const [sorot, setSorot] = useState<number | null>(null)
  const tampilSorot = sorot !== null && sorot !== indeksAktif

  return (
    <div className="min-h-dvh bg-bg-card md:grid md:grid-cols-[256px_1fr]">
      <aside className="flex flex-col border-b border-border-default bg-bg-card md:sticky md:top-0 md:h-dvh md:border-b-0">
        <div className="flex items-center justify-between gap-3 px-4 py-3.5 md:px-5 md:py-5">
          <div className="flex min-w-0 items-center gap-3">
            <img src="/logo-javara.png" alt="Javara" className="h-9 w-auto shrink-0" />
            <div className="min-w-0">
              <p className="truncate font-heading text-base leading-tight font-bold text-primary">Javara Admin</p>
              <p className="truncate text-xs text-text-secondary">Event &amp; Promosi AI</p>
            </div>
          </div>
          <Button
            variant="secondary"
            className="h-11 shrink-0 px-3.5 md:hidden"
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
          <nav
            aria-label="Menu admin"
            onMouseLeave={() => setSorot(null)}
            className="relative flex [scrollbar-width:none] gap-1 overflow-x-auto [-ms-overflow-style:none] md:flex-col md:gap-1 md:overflow-visible [&::-webkit-scrollbar]:hidden"
          >
            {/* Latar sorotan meluncur mulus mengikuti item yang diarahkan di sidebar desktop (tinggi 2.75rem + gap 0.25rem = 3rem) */}
            <span
              aria-hidden
              style={{
                transform: `translateY(calc(${sorot ?? indeksAktif} * 3rem))`,
              }}
              className={cn(
                'pointer-events-none absolute inset-x-0 top-0 z-0 hidden h-11 rounded-xl bg-bg-page/85 shadow-[0_1px_2px_rgb(35_28_24/0.05)] transition-[transform,opacity] duration-250 ease-lembut md:block',
                tampilSorot ? 'opacity-100' : 'opacity-0',
              )}
            />
            {menu.map(({ to, label, ikon: Ikon }, indeks) => (
              <Link
                key={to}
                to={to}
                aria-current={indeks === indeksAktif ? 'page' : undefined}
                onMouseEnter={() => setSorot(indeks)}
                onFocus={() => setSorot(indeks)}
                onBlur={() => setSorot(null)}
                className={cn(
                  'group/nav relative z-10 flex h-11 shrink-0 items-center gap-2.5 rounded-xl px-3 text-sm transition-colors duration-200 ease-lembut',
                  indeks === indeksAktif
                    ? 'bg-primary font-semibold text-text-on-primary shadow-xs'
                    : 'text-text-primary/80 hover:bg-bg-page/80 hover:text-text-primary md:hover:bg-transparent',
                )}
              >
                <Ikon
                  className="size-4 shrink-0 transition-transform duration-200 ease-lembut group-hover/nav:scale-105"
                  aria-hidden
                />
                <span>{label}</span>
              </Link>
            ))}
          </nav>
        </div>

        <div className="hidden md:block">
          <Separator className="bg-border-default/70" />
          <div className="space-y-1.5 p-3">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex h-10 items-center justify-between gap-2 rounded-xl px-3 text-xs font-medium text-text-secondary transition-colors duration-200 ease-lembut hover:bg-bg-page/85 hover:text-text-primary"
            >
              <span>
                Lihat Situs Peserta<span className="sr-only"> (buka di tab baru)</span>
              </span>
              <ArrowUpRight
                className="size-3.5 shrink-0 transition-transform duration-200 ease-lembut group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden
              />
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
        <div className="flex min-w-0 flex-1 flex-col bg-bg-page md:rounded-2xl md:border md:border-border-default/80 md:shadow-[0_1px_3px_rgb(35_28_24/0.04),0_14px_34px_-22px_rgb(107_62_38/0.22)]">
          <header className="flex min-h-14 items-center justify-between gap-3 border-b border-border-default/70 px-4 py-2.5 md:px-7">
            <nav aria-label="Posisi halaman" className="flex min-w-0 items-center gap-1.5 text-sm">
              <span className="hidden text-text-secondary sm:inline">Javara Admin</span>
              <ChevronRight className="hidden size-4 shrink-0 text-text-secondary/70 sm:inline" aria-hidden />
              <span className="truncate font-semibold text-text-primary">{aktif.label}</span>
            </nav>
            <div className="flex shrink-0 items-center gap-2">
              <span className="hidden items-center gap-1.5 rounded-full border border-border-default/80 bg-bg-card/70 px-3 py-1 text-xs font-medium text-text-secondary sm:inline-flex">
                <MapPin className="size-3.5 text-accent" aria-hidden />
                Javara Store Kemang
              </span>
              <Link
                to="/"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex h-8 items-center gap-1 rounded-full border border-border-default bg-white px-3 text-xs font-medium whitespace-nowrap text-text-primary transition-colors hover:bg-bg-card/60"
              >
                Situs Peserta
                <span className="sr-only">(buka di tab baru)</span>
                <ArrowUpRight
                  className="size-3.5 transition-transform duration-200 ease-lembut group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden
                />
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
