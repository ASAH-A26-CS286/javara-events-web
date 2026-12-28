import { useId, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CalendarDays,
  Eye,
  EyeOff,
  Leaf,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { CheckboxField } from '@/components/ui/field'
import { pesanGalat } from '@/lib/api'
import { GalatLogin, useAuth } from '@/lib/auth'
import { cn } from '@/lib/utils'

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const pakaiDummy = import.meta.env.VITE_USE_DUMMY !== 'false'

const sorotanAdmin = [
  {
    ikon: CalendarDays,
    judul: 'Kelola Event & Kuota',
    sub: 'Atur jadwal, lokasi, dan kapasitas kursi',
  },
  {
    ikon: Sparkles,
    judul: 'Generator Promosi AI',
    sub: 'Draft caption & unduh poster 4:5 / 9:16',
  },
  {
    ikon: BarChart3,
    judul: 'Presensi & Dashboard',
    sub: 'Pantau kehadiran dan tren performa event',
  },
]

export default function Login() {
  const { token, sesiHabis, masuk } = useAuth()
  const navigate = useNavigate()
  const lokasiState = useLocation().state as { dari?: string; sesiHabis?: boolean } | null
  const dari = lokasiState?.dari ?? '/admin'
  const tampilSesiHabis = sesiHabis || !!lokasiState?.sesiHabis

  const [email, setEmail] = useState('')
  const [sandi, setSandi] = useState('')
  const [ingat, setIngat] = useState(false)
  const [lihatSandi, setLihatSandi] = useState(false)
  const [galat, setGalat] = useState<{ email?: string; sandi?: string }>({})
  const [galatServer, setGalatServer] = useState<string | null>(null)
  const [mengirim, setMengirim] = useState(false)
  const [sorotAktif, setSorotAktif] = useState<number | null>(null)
  const pilSorotRef = useRef<HTMLSpanElement>(null)
  const itemSorotRefs = useRef<(HTMLLIElement | null)[]>([])

  const emailId = useId()
  const sandiId = useId()

  if (token) return <Navigate to={dari} replace />

  function arahkanSorot(idx: number) {
    setSorotAktif(idx)
    const pil = pilSorotRef.current
    const target = itemSorotRefs.current[idx]
    if (!pil || !target) return
    pil.style.opacity = '1'
    pil.style.height = `${target.offsetHeight}px`
    pil.style.transform = `translate3d(0, ${target.offsetTop}px, 0)`
  }

  function lepasSorot() {
    setSorotAktif(null)
    if (pilSorotRef.current) pilSorotRef.current.style.opacity = '0'
  }

  async function kirim(e: React.FormEvent) {
    e.preventDefault()
    setGalatServer(null)
    const g: typeof galat = {}
    if (!emailRe.test(email.trim())) g.email = 'Masukkan email admin yang valid, contoh: admin@javara.co.id.'
    if (sandi.length < 8) g.sandi = 'Kata sandi minimal 8 karakter.'
    setGalat(g)
    if (g.email || g.sandi) return
    setMengirim(true)
    try {
      await masuk(email.trim(), sandi, ingat)
      navigate(dari, { replace: true })
    } catch (err) {
      setGalatServer(err instanceof GalatLogin ? err.message : pesanGalat(err))
      setMengirim(false)
    }
  }

  function isiAkunDemo() {
    setEmail('admin@javara.co.id')
    setSandi('javara2026')
    setGalat({})
    setGalatServer(null)
  }

  return (
    <main className="grid min-h-dvh bg-bg-page lg:grid-cols-2">
      {/* Kolom kiri: header navigasi balik + form login bersih bergaya shadcn/Origin UI */}
      <div className="flex flex-col justify-between p-6 md:p-10">
        <header className="flex items-center justify-between gap-4">
          <Link to="/" aria-label="Javara Events, ke beranda" className="flex shrink-0 items-center">
            <img src="/logo-javara.png" alt="Javara — Indigenous Indonesia" className="h-12 w-auto" />
          </Link>
          <Link
            to="/"
            className="group inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-text-secondary transition-colors duration-200 ease-lembut hover:bg-bg-card/80 hover:text-text-primary"
          >
            <ArrowLeft
              aria-hidden
              className="size-4 transition-transform duration-200 ease-lembut group-hover:-translate-x-0.5"
            />
            Kembali ke Beranda
          </Link>
        </header>

        <div className="mx-auto my-auto w-full max-w-[400px] py-10">
          <form onSubmit={kirim} noValidate className="animate-muncul-lembut space-y-6">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border-default bg-bg-card/80 px-3 py-1 text-xs font-semibold text-primary">
                <ShieldCheck aria-hidden className="size-3.5 text-accent" />
                Portal Admin Javara
              </span>
              <h1 className="font-heading text-3xl leading-tight font-bold tracking-tight md:text-[34px]">
                Masuk ke Panel Admin
              </h1>
              <p className="text-sm leading-relaxed text-text-secondary">
                Kelola event Javara Store Kemang, pencatatan hadir, generator promosi AI, dan dashboard performa.
              </p>
            </div>

            {tampilSesiHabis && !galatServer && (
              <Alert gaya="warning" judul="Sesi admin berakhir">
                Token masuk sudah kedaluwarsa. Silakan masuk kembali untuk melanjutkan.
              </Alert>
            )}
            {galatServer && (
              <Alert gaya="error" judul="Belum bisa masuk">
                {galatServer}
              </Alert>
            )}

            <div className="space-y-4">
              {/* Email Admin dengan ikon kiri */}
              <div className="space-y-1.5">
                <label htmlFor={emailId} className="block text-sm font-medium text-text-primary">
                  Email Admin
                </label>
                <div className="relative">
                  <Mail
                    aria-hidden
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-text-secondary"
                  />
                  <input
                    id={emailId}
                    type="email"
                    autoComplete="username"
                    placeholder="admin@javara.co.id"
                    value={email}
                    disabled={mengirim}
                    aria-invalid={!!galat.email}
                    aria-describedby={`${emailId}-pesan`}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      setGalat((g) => ({ ...g, email: undefined }))
                    }}
                    className={cn(
                      'h-11 w-full rounded-lg border bg-white pr-3.5 pl-10 text-sm transition-[border-color,box-shadow] duration-200 ease-lembut placeholder:text-text-secondary/75 focus:outline-none disabled:bg-bg-card disabled:text-text-secondary',
                      galat.email
                        ? 'border-error ring-2 ring-error/20'
                        : 'border-border-input/80 focus:border-primary focus:ring-2 focus:ring-primary/15',
                    )}
                  />
                </div>
                <p
                  id={`${emailId}-pesan`}
                  className={cn('text-xs', galat.email ? 'text-error' : 'text-text-secondary')}
                >
                  {galat.email ?? 'Gunakan akun admin terdaftar.'}
                </p>
              </div>

              {/* Kata Sandi dengan ikon kiri + tombol intip/sembunyikan sandi */}
              <div className="space-y-1.5">
                <label htmlFor={sandiId} className="block text-sm font-medium text-text-primary">
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock
                    aria-hidden
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-text-secondary"
                  />
                  <input
                    id={sandiId}
                    type={lihatSandi ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••••••"
                    value={sandi}
                    disabled={mengirim}
                    aria-invalid={!!galat.sandi}
                    aria-describedby={`${sandiId}-pesan`}
                    onChange={(e) => {
                      setSandi(e.target.value)
                      setGalat((g) => ({ ...g, sandi: undefined }))
                    }}
                    className={cn(
                      'h-11 w-full rounded-lg border bg-white pr-11 pl-10 text-sm transition-[border-color,box-shadow] duration-200 ease-lembut placeholder:text-text-secondary/75 focus:outline-none disabled:bg-bg-card disabled:text-text-secondary',
                      galat.sandi
                        ? 'border-error ring-2 ring-error/20'
                        : 'border-border-input/80 focus:border-primary focus:ring-2 focus:ring-primary/15',
                    )}
                  />
                  <button
                    type="button"
                    disabled={mengirim}
                    aria-label={lihatSandi ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    aria-pressed={lihatSandi}
                    onClick={() => setLihatSandi((v) => !v)}
                    className="absolute top-1/2 right-1 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-text-secondary transition-colors duration-200 ease-lembut hover:bg-bg-card hover:text-text-primary disabled:pointer-events-none disabled:opacity-50"
                  >
                    {lihatSandi ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
                  </button>
                </div>
                <p
                  id={`${sandiId}-pesan`}
                  className={cn('text-xs', galat.sandi ? 'text-error' : 'text-text-secondary')}
                >
                  {galat.sandi ?? 'Minimal 8 karakter.'}
                </p>
              </div>

              <CheckboxField
                label="Ingat saya"
                bantuan="Tetap masuk selama 7 hari di perangkat ini. Jangan aktifkan di perangkat bersama."
                checked={ingat}
                disabled={mengirim}
                onChange={(e) => setIngat(e.target.checked)}
              />
            </div>

            <Button type="submit" size="lg" className="w-full" loading={mengirim}>
              {mengirim ? (
                'Memeriksa...'
              ) : (
                <>
                  Masuk ke Panel
                  <ArrowRight
                    aria-hidden
                    className="size-4 transition-transform duration-200 ease-lembut group-hover/btn:translate-x-1"
                  />
                </>
              )}
            </Button>

            {pakaiDummy && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-default/80 bg-bg-card/65 px-4 py-3 text-xs">
                <div className="space-y-0.5 text-text-secondary">
                  <p className="font-semibold text-text-primary">Mode prototipe lokal</p>
                  <p>
                    <code className="font-mono text-text-primary">admin@javara.co.id</code> ·{' '}
                    <code className="font-mono text-text-primary">javara2026</code>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={isiAkunDemo}
                  className="inline-flex min-h-9 cursor-pointer items-center rounded-lg border border-border-default bg-white px-3 font-semibold text-primary transition-colors hover:bg-bg-page"
                >
                  Isi otomatis
                </button>
              </div>
            )}
          </form>
        </div>

        <footer className="text-xs text-text-secondary">
          Javara Events · Portal Penyelenggara · Prototype Capstone A26-CS286
        </footer>
      </div>

      {/* Kolom kanan (desktop): panel editorial berbingkai ala shadcn login-04 */}
      <aside className="hidden p-4 lg:block">
        <div className="relative isolate flex h-full flex-col justify-between overflow-hidden rounded-2xl bg-text-primary p-10 text-text-on-primary shadow-[0_24px_60px_-24px_rgb(35_28_24/0.45)]">
          <img
            src="/hero-rempah.webp"
            alt=""
            width={1200}
            height={800}
            className="absolute inset-0 -z-20 size-full object-cover"
          />
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-gradient-to-t from-text-primary/95 via-text-primary/65 to-text-primary/40"
          />
          <span aria-hidden className="butir-poster pointer-events-none absolute inset-0 -z-10 opacity-30" />

          <div className="flex items-center justify-between gap-4">
            <img src="/logo-javara-light.png" alt="" aria-hidden className="h-12 w-auto" />
            <span className="inline-flex items-center gap-2 rounded-full border border-text-on-primary/25 bg-text-on-primary/10 px-3 py-1.5 text-xs font-medium backdrop-blur-sm">
              <Leaf className="size-3.5" aria-hidden />
              Javara Culture · Kemang
            </span>
          </div>

          <div className="space-y-6">
            <div className="max-w-lg space-y-3">
              <p className="text-xs font-bold tracking-[0.14em] text-decor-emas uppercase">Ruang Kerja Penyelenggara</p>
              <h2 className="font-heading text-3xl leading-snug font-bold xl:text-4xl">
                Satu tempat untuk mengelola kelas pangan, peserta, dan promosi Nusantara.
              </h2>
            </div>

            <ul onMouseLeave={lepasSorot} className="relative grid gap-2.5">
              {/* Lapisan kaca sorot yang meluncur vertikal mulus mengikuti item yang di-hover */}
              <span
                ref={pilSorotRef}
                aria-hidden
                className="pointer-events-none absolute top-0 left-0 w-full rounded-xl bg-text-on-primary/18 opacity-0 shadow-[0_12px_30px_-10px_rgb(0_0_0/0.45)] ring-1 ring-text-on-primary/40 backdrop-blur-md transition-[transform,height,opacity] duration-300 ease-lembut"
              />
              {sorotanAdmin.map(({ ikon: Ikon, judul, sub }, idx) => {
                const aktif = sorotAktif === idx
                const redup = sorotAktif !== null && !aktif
                return (
                  <li
                    key={judul}
                    ref={(el) => {
                      itemSorotRefs.current[idx] = el
                    }}
                    onMouseEnter={() => arahkanSorot(idx)}
                    className={cn(
                      'relative z-10 flex cursor-default items-center gap-3.5 rounded-xl px-4 py-3.5 transition-[opacity,background-color,border-color] duration-300 ease-lembut',
                      aktif
                        ? 'bg-transparent ring-1 ring-transparent'
                        : 'bg-text-on-primary/8 ring-1 ring-text-on-primary/14 backdrop-blur-sm',
                      redup && 'opacity-60',
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        'grid size-10 shrink-0 place-items-center rounded-lg transition-[background-color,color,scale,box-shadow] duration-300 ease-lembut',
                        aktif
                          ? 'scale-105 bg-bg-page text-primary shadow-sm'
                          : 'bg-text-on-primary/15 text-text-on-primary',
                      )}
                    >
                      <Ikon className="size-5" />
                    </span>
                    <div
                      className={cn(
                        'min-w-0 flex-1 transition-transform duration-300 ease-lembut',
                        aktif && 'translate-x-0.5',
                      )}
                    >
                      <p className="text-sm font-semibold">{judul}</p>
                      <p className="text-xs text-text-on-primary/80">{sub}</p>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </aside>
    </main>
  )
}
