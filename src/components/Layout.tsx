import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Menu, Ticket, X } from 'lucide-react'
import { PilihBahasa } from '@/components/PilihBahasa'
import { HalamanTransisi } from '@/components/Transisi'
import { Button } from '@/components/ui/button'
import { useBahasa } from '@/lib/bahasa'
import { cn } from '@/lib/utils'

const menu = [
  { to: '/#event', id: 'event', idLabel: 'Event', enLabel: 'Events' },
  { to: '/#tentang', id: 'tentang', idLabel: 'Tentang', enLabel: 'About' },
  { to: '/#faq', id: 'faq', idLabel: 'FAQ', enLabel: 'FAQ' },
]

// Tinggi navbar (h-[68px]) dan gelombang di dasar hero beranda; dipakai untuk menentukan kapan berubah jadi floating bar.
const TINGGI_NAVBAR = 68
const TINGGI_GELOMBANG = 72

function Logo({ className = 'h-14', terang = false, label }: { className?: string; terang?: boolean; label: string }) {
  return (
    <Link to="/" aria-label={label} className="flex shrink-0 items-center">
      <img
        src={terang ? '/logo-javara-light.png' : '/logo-javara.png'}
        alt="Javara — Indigenous Indonesia"
        className={cn('w-auto transition-[height] duration-300 ease-lembut', className)}
      />
    </Link>
  )
}

// Navbar menempel di atas: melebar penuh di Hero, lalu menjadi floating bar lebar setelah melewati Hero.
export function Layout() {
  const { pathname } = useLocation()
  const { bahasa } = useBahasa()
  const en = bahasa === 'en'
  const beranda = pathname === '/'
  const detail = /^\/event\/[^/]+$/.test(pathname)
  const [buka, setBuka] = useState(false)
  useEffect(() => setBuka(false), [pathname])
  // Navbar beranda punya tiga fase: transparan di puncak, kaca gelap (blur) selama hero masih di bawahnya agar teks
  // yang tergulir tidak bertabrakan dengan menu, lalu floating bar krem lembut saat tepi hero (gelombang) terlewati.
  const [fase, setFase] = useState<'atas' | 'hero' | 'lewat'>('atas')
  const [aktifSeksi, setAktifSeksi] = useState('')
  const garisNavRef = useRef<HTMLSpanElement>(null)
  const navItemRefs = useRef<Record<string, HTMLAnchorElement | null>>({})

  useEffect(() => {
    let raf = 0
    const baca = () => {
      raf = 0
      const hero = document.querySelector<HTMLElement>('[data-hero]')
      const batas = hero ? hero.offsetHeight - TINGGI_NAVBAR - TINGGI_GELOMBANG : 40
      const y = window.scrollY
      setFase(y > Math.max(batas, 40) ? 'lewat' : y > 24 ? 'hero' : 'atas')

      // Scroll-spy bagian aktif Beranda (Event / Tentang / FAQ).
      if (!beranda) {
        setAktifSeksi('')
        return
      }
      const diBawah = y + window.innerHeight >= document.documentElement.scrollHeight - 48
      if (diBawah) {
        setAktifSeksi('faq')
        return
      }
      let terpilih = ''
      const garis = y + TINGGI_NAVBAR + 72
      for (const m of menu) {
        const el = document.getElementById(m.id)
        if (el && el.offsetTop <= garis) terpilih = m.id
      }
      setAktifSeksi((lama) => (lama === terpilih ? lama : terpilih))
    }
    const jadwalkan = () => {
      if (!raf) raf = window.requestAnimationFrame(baca)
    }
    jadwalkan()
    window.addEventListener('scroll', jadwalkan, { passive: true })
    window.addEventListener('resize', jadwalkan)
    return () => {
      if (raf) window.cancelAnimationFrame(raf)
      window.removeEventListener('scroll', jadwalkan)
      window.removeEventListener('resize', jadwalkan)
    }
  }, [pathname, beranda])

  // `melayang` = bentuk floating bar lebar setelah melewati hero (atau di halaman selain beranda);
  // `terang` = menu berwarna putih di atas foto; `kaca` = latar gelap tembus pandang saat hero tergulir.
  const melayang = !beranda || fase === 'lewat'
  const terang = beranda && !melayang && !buka
  const kaca = terang && fase === 'hero'
  const labelLogo = en ? 'Javara Events, go to home' : 'Javara Events, ke beranda'

  // Geser garis indikator menu aktif di navbar desktop (ikut menyesuaikan ulang saat bahasa/mode melayang berubah).
  useEffect(() => {
    const geser = () => {
      const garis = garisNavRef.current
      if (!garis) return
      const target = beranda && aktifSeksi ? navItemRefs.current[aktifSeksi] : null
      if (!target) {
        garis.style.opacity = '0'
        return
      }
      garis.style.opacity = '1'
      garis.style.width = `${target.offsetWidth}px`
      garis.style.transform = `translate3d(${target.offsetLeft}px, 0, 0)`
    }
    geser()
    window.addEventListener('resize', geser)
    return () => window.removeEventListener('resize', geser)
  }, [aktifSeksi, beranda, bahasa, melayang])

  return (
    <div className="flex min-h-dvh flex-col">
      <header
        data-melayang={melayang ? 'true' : 'false'}
        className={cn('nav-wadah pointer-events-none inset-x-0 top-0 z-30', beranda ? 'fixed' : 'sticky')}
      >
        <div
          className={cn(
            'pointer-events-auto w-full overflow-hidden border transition-[border-radius,background-color,border-color,box-shadow,color] duration-400 ease-lembut',
            melayang
              ? 'rounded-2xl border-border-default/75 bg-bg-card/88 text-text-primary shadow-[0_4px_12px_rgb(35_28_24/0.05),0_14px_34px_-12px_rgb(107_62_38/0.22)] backdrop-blur-xl'
              : cn(
                  'rounded-none border-x-transparent border-t-transparent shadow-none',
                  terang
                    ? kaca
                      ? 'border-b-text-on-primary/10 bg-text-primary/70 text-text-on-primary backdrop-blur-md'
                      : 'border-b-transparent bg-transparent text-text-on-primary'
                    : 'border-b-border-default/60 bg-bg-card text-text-primary',
                ),
          )}
        >
          <div
            className={cn(
              'flex w-full items-center gap-4 transition-[height,padding] duration-400 ease-lembut',
              melayang ? 'h-[62px] px-4 md:gap-10 md:px-6' : 'h-[68px] px-4 md:gap-12 md:px-10',
            )}
          >
            <Logo className={melayang ? 'h-12' : 'h-14'} terang={terang} label={labelLogo} />
            <nav
              className="relative hidden flex-1 items-center gap-9 md:flex"
              aria-label={en ? 'Main navigation' : 'Menu utama'}
            >
              {menu.map((m) => {
                const sedangAktif = beranda && aktifSeksi === m.id
                return (
                  <NavLink
                    key={m.to}
                    to={m.to}
                    ref={(el) => {
                      navItemRefs.current[m.id] = el
                    }}
                    aria-current={sedangAktif ? 'location' : undefined}
                    className={({ isActive }) =>
                      cn(
                        'flex min-h-11 items-center text-[15px] font-medium transition-colors duration-200 ease-lembut',
                        terang
                          ? sedangAktif
                            ? 'font-semibold text-text-on-primary'
                            : 'text-text-on-primary/85 hover:text-text-on-primary'
                          : sedangAktif
                            ? 'font-semibold text-primary'
                            : 'text-text-secondary hover:text-text-primary',
                        isActive && !m.to.includes('#') && 'font-semibold text-text-primary',
                      )
                    }
                  >
                    {en ? m.enLabel : m.idLabel}
                  </NavLink>
                )
              })}
              <span
                ref={garisNavRef}
                aria-hidden
                className={cn(
                  'pointer-events-none absolute bottom-1.5 left-0 h-[2px] rounded-full opacity-0 transition-[transform,width,opacity,background-color] duration-300 ease-lembut',
                  terang ? 'bg-text-on-primary' : 'bg-primary',
                )}
              />
            </nav>
            <div className="ml-auto flex items-center gap-2 md:ml-0 md:gap-3">
              <PilihBahasa terang={terang} />
              <Link
                to="/#event"
                className={cn(
                  'hidden h-11 items-center gap-2 rounded-full px-5 text-[15px] font-medium shadow-sm ring-1 transition-colors md:inline-flex',
                  terang
                    ? 'bg-text-primary/40 text-text-on-primary ring-text-on-primary/40 backdrop-blur-sm hover:bg-text-primary/60'
                    : 'bg-bg-page text-text-primary ring-border-default/70 hover:bg-white',
                )}
              >
                <Ticket aria-hidden className={cn('size-4', !terang && 'text-highlight')} />
                {en ? 'Register Event' : 'Daftar Event'}
              </Link>
              <button
                type="button"
                className={cn(
                  'grid size-11 place-items-center rounded-full md:hidden',
                  terang ? 'hover:bg-text-on-primary/15' : 'hover:bg-bg-page',
                )}
                aria-expanded={buka}
                aria-controls="menu-ponsel"
                aria-label={buka ? (en ? 'Close menu' : 'Tutup menu') : en ? 'Open menu' : 'Buka menu'}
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
              aria-label={en ? 'Main navigation' : 'Menu utama'}
            >
              {menu.map((m) => (
                <Link
                  key={m.to}
                  to={m.to}
                  onClick={() => setBuka(false)}
                  className={cn(
                    'flex min-h-11 items-center text-base font-medium',
                    beranda && aktifSeksi === m.id && 'font-semibold text-primary',
                  )}
                >
                  {en ? m.enLabel : m.idLabel}
                </Link>
              ))}
              <Button asChild className="mt-2 w-full">
                <Link to="/#event" onClick={() => setBuka(false)}>
                  {en ? 'Register Event' : 'Daftar Event'}
                </Link>
              </Button>
            </nav>
          )}
        </div>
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
            <Logo className="h-20" label={labelLogo} />
            <p>
              {en
                ? 'Indonesian food classes and culinary experiences by Javara Culture. Capstone prototype A26-CS286.'
                : 'Kelas dan pengalaman pangan dari Javara Culture. Prototype capstone A26-CS286.'}
            </p>
          </div>
          <nav className="flex flex-wrap gap-x-5" aria-label={en ? 'Footer links' : 'Tautan footer'}>
            <Link to="/#event" className="flex min-h-11 items-center hover:text-text-primary">
              {en ? 'Events' : 'Event'}
            </Link>
            <Link to="/#faq" className="flex min-h-11 items-center hover:text-text-primary">
              FAQ
            </Link>
            <Link to="/admin/login" className="flex min-h-11 items-center hover:text-text-primary">
              {en ? 'Admin Login' : 'Masuk Admin'}
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
