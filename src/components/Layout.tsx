import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Menu, Ticket, X } from 'lucide-react'
import { HalamanTransisi } from '@/components/Transisi'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const menu = [
  { to: '/#event', label: 'Event' },
  { to: '/#tentang', label: 'Tentang' },
  { to: '/#faq', label: 'FAQ' },
]

// Tinggi navbar (h-[68px]) dan gelombang di dasar hero beranda; dipakai untuk menentukan kapan navbar menjadi solid.
const TINGGI_NAVBAR = 68
const TINGGI_GELOMBANG = 72

function Logo({ className = 'h-14', terang = false }: { className?: string; terang?: boolean }) {
  return (
    <Link to="/" aria-label="Javara Events, ke beranda" className="flex items-center">
      <img
        src={terang ? '/logo-javara-light.png' : '/logo-javara.png'}
        alt="Javara — Indigenous Indonesia"
        className={cn('w-auto', className)}
      />
    </Link>
  )
}

// Navbar menempel di atas, melebar penuh; konten halaman beranda mengatur lebarnya sendiri.
export function Layout() {
  const { pathname } = useLocation()
  const beranda = pathname === '/'
  const detail = /^\/event\/[^/]+$/.test(pathname)
  const [buka, setBuka] = useState(false)
  useEffect(() => setBuka(false), [pathname])
  // Navbar beranda punya tiga fase: transparan di puncak, kaca gelap (blur) selama hero masih di bawahnya agar teks
  // yang tergulir tidak bertabrakan dengan menu, lalu krem solid saat tepi hero (gelombang) mendekati navbar.
  const [fase, setFase] = useState<'atas' | 'hero' | 'lewat'>('atas')
  useEffect(() => {
    const baca = () => {
      const hero = document.querySelector<HTMLElement>('[data-hero]')
      const batas = hero ? hero.offsetHeight - TINGGI_NAVBAR - TINGGI_GELOMBANG : 40
      const y = window.scrollY
      setFase(y > Math.max(batas, 40) ? 'lewat' : y > 24 ? 'hero' : 'atas')
    }
    baca()
    window.addEventListener('scroll', baca, { passive: true })
    window.addEventListener('resize', baca)
    return () => {
      window.removeEventListener('scroll', baca)
      window.removeEventListener('resize', baca)
    }
  }, [pathname])
  // `terang` = menu berwarna putih di atas foto; `kaca` = latar gelap tembus pandang saat hero tergulir.
  const terang = beranda && fase !== 'lewat' && !buka
  const kaca = terang && fase === 'hero'

  return (
    <div className="flex min-h-dvh flex-col">
      <header
        className={cn(
          'inset-x-0 top-0 z-30 border-b transition-colors duration-300 ease-lembut',
          beranda ? 'fixed' : 'sticky',
          terang
            ? kaca
              ? 'border-text-on-primary/10 bg-text-primary/70 text-text-on-primary backdrop-blur-md'
              : 'border-transparent bg-transparent text-text-on-primary'
            : 'border-border-default/60 bg-bg-card',
        )}
      >
        <div className="flex h-[68px] w-full items-center gap-12 px-4 md:px-10">
          <Logo terang={terang} />
          <nav className="hidden flex-1 items-center gap-10 md:flex" aria-label="Menu utama">
            {menu.map((m) => (
              <NavLink
                key={m.to}
                to={m.to}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-11 items-center text-base font-medium transition-colors',
                    terang
                      ? 'text-text-on-primary/90 hover:text-text-on-primary'
                      : 'text-text-secondary hover:text-text-primary',
                    isActive && !m.to.includes('#') && 'font-semibold text-text-primary',
                  )
                }
              >
                {m.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <Link
              to="/#event"
              className={cn(
                'hidden h-12 items-center gap-2.5 rounded-full px-6 text-base font-medium shadow-sm ring-1 transition-colors md:inline-flex',
                terang
                  ? 'bg-text-primary/40 text-text-on-primary ring-text-on-primary/40 backdrop-blur-sm hover:bg-text-primary/60'
                  : 'bg-bg-page text-text-primary ring-border-default/60 hover:bg-white',
              )}
            >
              <Ticket aria-hidden className={cn('size-5', !terang && 'text-highlight')} />
              Daftar Event
            </Link>
            <button
              type="button"
              className={cn(
                'grid size-11 place-items-center rounded-full md:hidden',
                terang ? 'hover:bg-text-on-primary/15' : 'hover:bg-bg-page',
              )}
              aria-expanded={buka}
              aria-controls="menu-ponsel"
              aria-label={buka ? 'Tutup menu' : 'Buka menu'}
              onClick={() => setBuka((b) => !b)}
            >
              {buka ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
            </button>
          </div>
        </div>
        {buka && (
          <nav
            id="menu-ponsel"
            className="animate-turun border-t border-border-default/70 px-4 pt-2 pb-4 md:hidden"
            aria-label="Menu utama"
          >
            {menu.map((m) => (
              <Link key={m.to} to={m.to} className="flex min-h-11 items-center text-base font-medium">
                {m.label}
              </Link>
            ))}
            <Button asChild className="mt-2 w-full">
              <Link to="/#event">Daftar Event</Link>
            </Button>
          </nav>
        )}
      </header>

      <main
        className={cn(
          'flex-1',
          !beranda &&
            (detail ? 'mx-auto w-full max-w-[1200px] px-4 py-8 md:px-6' : 'mx-auto w-full max-w-[1030px] px-4 py-8'),
        )}
      >
        <HalamanTransisi>
          <Outlet />
        </HalamanTransisi>
      </main>

      <footer className="border-t border-border-default bg-bg-card/60">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-4 pt-8 pb-24 text-sm text-text-secondary md:flex-row md:items-center md:justify-between md:px-6 md:pb-8">
          <div className="space-y-1">
            <Logo className="h-20" />
            <p>Kelas dan pengalaman pangan dari Javara Culture. Prototype capstone A26-CS286.</p>
          </div>
          <nav className="flex flex-wrap gap-x-5" aria-label="Tautan footer">
            <Link to="/#event" className="flex min-h-11 items-center hover:text-text-primary">
              Event
            </Link>
            <Link to="/#faq" className="flex min-h-11 items-center hover:text-text-primary">
              FAQ
            </Link>
            <Link to="/admin/login" className="flex min-h-11 items-center hover:text-text-primary">
              Masuk Admin
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
