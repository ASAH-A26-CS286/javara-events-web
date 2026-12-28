import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BellRing,
  CalendarCheck,
  ChefHat,
  Handshake,
  Leaf,
  MapPin,
  MessageCircle,
  Pause,
  Play,
  Quote,
  Sprout,
  Users,
} from 'lucide-react'
import { ChatWidget } from '@/components/ChatWidget'
import { EventCard, KerangkaKartuEvent } from '@/components/EventCard'
import { Akordeon, type ButirAkordeon } from '@/components/ui/accordion'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { KerangkaMuat, Skeleton } from '@/components/ui/skeleton'
import { useAsync } from '@/hooks/useAsync'
import { useIndikator } from '@/hooks/useIndikator'
import { useParallax } from '@/hooks/useParallax'
import { useBahasa, useTeks, type Bahasa } from '@/lib/bahasa'
import { ambilTeks } from '@/lib/teks'
import { ambilEvents } from '@/lib/events'
import { labelTema, sisaKuota, temaEvent, type EventData, type Tema } from '@/lib/types'
import { cn, gerakMiring, gerakSorot, jeda, lepasMiring } from '@/lib/utils'

const lebar = 'mx-auto w-full max-w-[1200px] px-4 md:px-6'
const judulBagian = 'font-heading text-3xl font-bold leading-tight md:text-5xl'
const Label = ({ children }: { children: string }) => (
  <p className="mb-3 text-xs font-bold tracking-[0.14em] text-accent uppercase">{children}</p>
)
const BOT = import.meta.env.VITE_TELEGRAM_BOT || 'JavaraEventBot'
/** Jumlah kartu event yang tampil di awal dan yang ditambahkan setiap klik "Muat lebih banyak". */
const EVENT_PER_MUAT = 6

/** Judul dengan efek tirai editorial (text mask reveal) per baris, otomatis mati saat reduced motion. */
function JudulTirai({
  as = 'h2',
  baris,
  hero = false,
  id,
  className,
}: {
  as?: 'h1' | 'h2'
  baris: ReactNode[]
  hero?: boolean
  id?: string
  className?: string
}) {
  const Tag = as
  return (
    <Tag id={id} data-muncul={hero ? undefined : 'tirai'} className={className}>
      {baris.map((b, i) => (
        <span key={i} className="tirai-baris">
          <span
            className={hero ? 'tirai-hero' : 'tirai-isi'}
            style={{ '--jeda-baris': `${i * 110}ms` } as CSSProperties}
          >
            {b}
          </span>
        </span>
      ))}
    </Tag>
  )
}

/** Hero gambar penuh: foto rempah di belakang, lapisan gelap di kiri agar teks putih terbaca. Foto dekoratif (alt kosong). */
function Hero({ events, bahasa }: { events: EventData[] | null; bahasa: Bahasa }) {
  const t = ambilTeks(bahasa).beranda.hero
  const kursi = events?.reduce((a, e) => a + sisaKuota(e), 0)
  return (
    <section
      data-hero
      className="relative isolate flex min-h-[48rem] items-start overflow-hidden bg-text-primary pt-[68px] text-text-on-primary md:min-h-[52rem] md:items-center xl:min-h-[54rem] sm:min-h-[50rem]"
    >
      <picture
        data-parallax="72"
        data-parallax-mode="hero"
        className="absolute inset-x-0 -top-[14%] -z-20 block h-[128%] w-full"
      >
        <source type="image/avif" media="(max-width: 767px)" srcSet="/hero-rempah-mobile.avif" />
        <source type="image/webp" media="(max-width: 767px)" srcSet="/hero-rempah-mobile.webp" />
        <source type="image/avif" srcSet="/hero-rempah.avif" />
        <img
          src="/hero-rempah.webp"
          alt=""
          width={1200}
          height={800}
          fetchPriority="high"
          className="size-full object-cover"
        />
      </picture>
      <div aria-hidden className="lapisan-hero absolute inset-0 -z-10" />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-gradient-to-t from-text-primary/60 to-transparent"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 -z-10 h-32 bg-gradient-to-b from-text-primary/60 to-transparent"
      />
      {/* Tepi bawah bergelombang berwarna latar halaman, agar hero menyatu dengan bagian Event tanpa garis lurus. */}
      <svg
        aria-hidden
        viewBox="0 0 1440 72"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 -bottom-px h-12 w-full text-bg-page md:h-[72px]"
      >
        <path fill="currentColor" d="M0 72V34C180 8 360 0 560 14c200 14 360 40 560 36 130-3 230-16 320-36v58Z" />
      </svg>
      <div className={cn(lebar, 'pt-14 pb-24 md:pt-28 md:pb-36')}>
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-text-on-primary/30 bg-text-on-primary/10 px-3 py-1.5 text-xs font-medium backdrop-blur-sm">
            <Leaf className="size-3.5" aria-hidden />
            Javara Culture · Jakarta
          </span>
          <JudulTirai
            key={bahasa}
            as="h1"
            hero
            baris={t.judul}
            className="mt-6 font-heading text-[2rem] leading-[1.1] font-bold md:text-6xl xl:text-7xl sm:text-5xl"
          />
          <p className="mt-6 max-w-xl text-base leading-relaxed text-text-on-primary/90 md:text-lg">{t.deskripsi}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="bg-bg-page text-primary hover:bg-bg-page/90">
              <Link to="/#event">
                {t.jelajahi}
                <ArrowRight
                  className="size-4 transition-transform duration-200 ease-lembut group-hover/btn:translate-x-1"
                  aria-hidden
                />
              </Link>
            </Button>
            <Button
              asChild
              variant="secondary"
              size="lg"
              className="border-text-on-primary bg-transparent text-text-on-primary hover:bg-text-on-primary/10"
            >
              <Link to="/#faq">{t.caraDaftar}</Link>
            </Button>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-text-on-primary/90" aria-label={t.ringkasan}>
            {events ? (
              <>
                <li className="flex items-center gap-2">
                  <CalendarCheck className="size-4" aria-hidden />
                  <b className="text-text-on-primary">{events.length}</b> {t.eventTerbuka}
                </li>
                <li className="flex items-center gap-2">
                  <Users className="size-4" aria-hidden />
                  <b className="text-text-on-primary">{kursi}</b> {t.kursiTersedia}
                </li>
                <li className="flex items-center gap-2">
                  <MapPin className="size-4" aria-hidden />
                  {t.lokasi}
                </li>
              </>
            ) : (
              ['w-32', 'w-36', 'w-44'].map((w) => (
                <li key={w} aria-hidden>
                  <Skeleton className={cn('h-5 rounded-full bg-text-on-primary/20', w)} />
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </section>
  )
}

/**
 * Pita teks warisan pangan berjalan pelan. Berhenti saat di-hover atau lewat tombol jeda (WCAG 2.2.2,
 * agar pengguna keyboard dan layar sentuh juga bisa menghentikannya), dan diam saat kurangi gerakan aktif.
 */
function PitaWarisan({ bahasa }: { bahasa: Bahasa }) {
  const t = ambilTeks(bahasa).beranda.pita
  const daftar = t.butir
  const [dijeda, setDijeda] = useState(false)
  return (
    <div
      data-jeda={dijeda}
      className="pita-wadah flex items-center overflow-hidden border-y border-border-default/80 bg-bg-card/65 py-1.5"
    >
      <div className="pita-topeng min-w-0 flex-1 overflow-hidden py-2.5">
        <div className="pita-jalur items-center">
          {[0, 1].map((salinan) => (
            <ul
              key={salinan}
              aria-hidden={salinan === 1}
              aria-label={salinan === 0 ? t.label : undefined}
              className="flex shrink-0 items-center"
            >
              {daftar.map((teks) => (
                <li
                  key={teks}
                  className="flex shrink-0 items-center gap-7 pr-7 font-heading text-sm font-medium tracking-wide text-primary/90 md:text-base"
                >
                  <span>{teks}</span>
                  <span aria-hidden className="size-1.5 rotate-45 bg-decor-emas" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <button
        type="button"
        aria-pressed={dijeda}
        aria-label={dijeda ? t.putar : t.jeda}
        onClick={() => setDijeda((j) => !j)}
        className="pita-tombol mx-2 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-primary transition-colors duration-200 ease-lembut hover:bg-bg-page md:mx-4"
      >
        {dijeda ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
      </button>
    </div>
  )
}

/** Tiga langkah bernomor di sisi kanan, judul dan ajakan di kiri: urutan yang jelas, bukan deretan kartu setara. */
function Langkah({ bahasa }: { bahasa: Bahasa }) {
  const t = ambilTeks(bahasa).beranda.langkah
  // Baris terakhir judul diberi warna aksen.
  const judul = t.judul.map((b, i) =>
    i === t.judul.length - 1 ? (
      <span key="aksen" className="text-accent">
        {b}
      </span>
    ) : (
      b
    ),
  )
  return (
    <section id="langkah" className="scroll-mt-24 py-20 md:py-28">
      <div className={cn(lebar, 'grid items-start gap-12 md:grid-cols-[0.9fr_1.1fr] md:gap-16')}>
        <div data-parallax="18" data-parallax-desktop>
          <Label>{t.label}</Label>
          <JudulTirai baris={judul} className={judulBagian} />
          <p data-muncul className="mt-5 max-w-md text-text-secondary">
            {t.deskripsi}
          </p>
          <Button asChild size="lg" className="mt-8">
            <Link to="/#event">{t.tombol}</Link>
          </Button>
        </div>
        <ol
          data-parallax="-12"
          data-parallax-desktop
          className="relative space-y-8 before:absolute before:top-6 before:bottom-6 before:left-[1.4rem] before:w-px before:bg-border-default"
        >
          {t.butir.map((l, n) => (
            <li key={l.t} data-muncul style={jeda(n, 120)} className="relative flex gap-5">
              <span
                aria-hidden
                className="relative grid size-11 shrink-0 place-items-center rounded-full bg-primary font-heading text-lg font-bold text-text-on-primary ring-8 ring-bg-page"
              >
                {n + 1}
              </span>
              <div className="pt-1.5">
                <h3 className="font-heading text-xl font-bold">{l.t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-text-secondary md:text-base">{l.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/** Satu manfaat utama yang besar dan dua pendukung, supaya ada hierarki. */
function Fitur({ bahasa }: { bahasa: Bahasa }) {
  const t = ambilTeks(bahasa).beranda.fitur
  const pendukung = [
    { i: Users, t: t.kolaboratorJudul, d: t.kolaboratorDeskripsi },
    { i: BellRing, t: t.telegramJudul, d: t.telegramDeskripsi },
  ]
  return (
    <section id="tentang" className="scroll-mt-20 bg-white/50 py-20 md:py-28">
      <div className={lebar}>
        <div className="max-w-3xl">
          <Label>{t.label}</Label>
          <JudulTirai baris={t.judul} className={judulBagian} />
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-5">
          <div
            data-muncul
            onMouseMove={gerakSorot}
            className="sorot-hangat-gelap relative isolate overflow-hidden rounded-xl bg-primary p-7 text-text-on-primary md:col-span-3 md:row-span-2 md:p-10"
          >
            <svg
              aria-hidden
              data-parallax="28"
              className="pointer-events-none absolute -right-16 -bottom-16 -z-10 size-72 opacity-20"
              viewBox="0 0 200 200"
              fill="none"
              stroke="#fcf9f4"
              strokeWidth="2"
            >
              {[90, 70, 50, 30, 12].map((r) => (
                <circle key={r} cx="100" cy="100" r={r} />
              ))}
            </svg>
            <span className="grid size-12 place-items-center rounded-xl bg-text-on-primary/15">
              <ChefHat className="size-6" aria-hidden />
            </span>
            <h3 className="mt-8 font-heading text-2xl font-bold md:text-4xl">{t.utamaJudul}</h3>
            <p className="mt-4 max-w-md leading-relaxed text-text-on-primary/90 md:text-lg">{t.utamaDeskripsi}</p>
          </div>
          {pendukung.map(({ i: Ikon, t: judul, d }, n) => (
            <div
              key={judul}
              data-muncul
              style={jeda(n + 1, 120)}
              onMouseMove={gerakSorot}
              className="group sorot-hangat overflow-hidden rounded-xl border kartu-sorot border-border-default bg-bg-page p-6 md:col-span-2"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-accent/10 text-accent transition-colors duration-300 ease-lembut group-hover:bg-accent group-hover:text-text-on-primary">
                <Ikon className="size-5" aria-hidden />
              </span>
              <h3 className="mt-4 font-heading text-lg font-bold">{judul}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// Brand & komunitas nyata yang pernah berkolaborasi bersama Javara Culture.
const mitraTerdahulu: { nama: string; logo: string; latar?: string; pad?: string }[] = [
  { nama: 'Seniman Pangan', logo: '/mitra/seniman-pangan.jpg' },
  { nama: 'Gandeng Pangan', logo: '/mitra/gandeng-pangan.jpeg' },
  { nama: 'Masak.tv', logo: '/mitra/masak-tv.jpg' },
  { nama: 'Tastemade Indonesia', logo: '/mitra/tastemade-indonesia.png' },
  { nama: 'Gastronusa', logo: '/mitra/gastronusa.jpg' },
  { nama: 'Chatime Atealier', logo: '/mitra/chatime-atealier.jpeg' },
  { nama: 'Eco Tourism Bali', logo: '/mitra/eco-tourism-bali.jpeg', latar: 'bg-white', pad: 'p-1' },
  { nama: 'Asa Rén', logo: '/mitra/asa-ren.jpeg', latar: 'bg-[#f8f8f8]', pad: 'p-1.5' },
]

/**
 * Opsi B: Kolaborator menampilkan galeri 8 logo mitra & komunitas nyata Javara di kanan
 * (monokrom halus saat diam di desktop, berwarna penuh saat di-hover); di kiri ajakan berkolaborasi.
 */
function Kolaborator({ bahasa }: { bahasa: Bahasa }) {
  const t = ambilTeks(bahasa).beranda.kolaborator
  return (
    <section id="kolaborator" className="scroll-mt-24 py-20 md:py-28">
      <div className={cn(lebar, 'grid items-center gap-12 md:grid-cols-[0.8fr_1.2fr] md:gap-16')}>
        <div data-parallax="18" data-parallax-desktop>
          <Label>{t.label}</Label>
          <JudulTirai baris={t.judul} className={judulBagian} />
          <div data-muncul className="mt-8 rounded-xl border border-border-default bg-bg-card p-5">
            <p className="flex items-center gap-2 font-heading text-lg font-bold">
              <Handshake className="size-5 text-accent" aria-hidden />
              {t.ajakanJudul}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-text-secondary">{t.ajakanDeskripsi}</p>
            <Button asChild variant="secondary" className="mt-4">
              <a href={`https://t.me/${BOT}`} target="_blank" rel="noreferrer">
                <MessageCircle className="size-4" aria-hidden />
                {t.hubungiAdmin}
              </a>
            </Button>
          </div>
        </div>
        <div data-parallax="-12" data-parallax-desktop>
          <p className="text-xs font-bold tracking-[0.14em] text-text-secondary uppercase">{t.galeri}</p>
          <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {mitraTerdahulu.map((m, n) => (
              <li
                key={m.nama}
                data-muncul
                style={jeda(n, 60)}
                onMouseMove={(e) => gerakMiring(e, 7)}
                onMouseLeave={lepasMiring}
                className="group sorot-hangat kartu-miring flex flex-col items-center gap-3 overflow-hidden rounded-xl bg-white px-3.5 py-5 text-center kartu-mitra"
              >
                <span
                  className={cn(
                    'grid size-20 shrink-0 place-items-center overflow-hidden rounded-xl sm:size-24',
                    m.latar ?? 'bg-white',
                  )}
                >
                  <img
                    src={m.logo}
                    alt={m.nama}
                    width={96}
                    height={96}
                    loading="lazy"
                    decoding="async"
                    className={cn('logo-mitra size-full', m.pad ? cn('object-contain', m.pad) : 'object-cover')}
                  />
                </span>
                <span className="text-xs leading-snug font-medium text-text-secondary transition-colors duration-300 ease-lembut group-hover:text-text-primary">
                  {m.nama}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function Kutipan({ bahasa }: { bahasa: Bahasa }) {
  const t = ambilTeks(bahasa).beranda.kutipan
  const [utama, ...lain] = t.butir
  return (
    <section className="bg-white/50 py-20 md:py-28">
      <div className={lebar}>
        <div className="max-w-3xl">
          <Label>{t.label}</Label>
          <JudulTirai baris={t.judul} className={judulBagian} />
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          <figure
            data-muncul
            onMouseMove={gerakSorot}
            className="sorot-hangat overflow-hidden rounded-xl border border-border-default bg-bg-page p-7 md:col-span-2 md:row-span-2 md:p-10"
          >
            <Quote className="size-8 text-accent" aria-hidden />
            <blockquote className="mt-5 font-heading text-2xl leading-snug font-bold md:text-4xl">
              “{utama.k}”
            </blockquote>
            <figcaption className="mt-6 text-sm text-text-secondary">{utama.dari}</figcaption>
          </figure>
          {lain.map((q, n) => (
            <figure
              key={q.dari}
              data-muncul
              style={jeda(n + 1, 120)}
              className="rounded-xl border kartu-sorot border-border-default bg-bg-page p-6"
            >
              <blockquote className="font-heading text-lg leading-snug font-bold">“{q.k}”</blockquote>
              <figcaption className="mt-4 text-xs text-text-secondary">{q.dari}</figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-6 text-xs text-text-secondary">{t.catatan}</p>
      </div>
    </section>
  )
}

// Pertanyaan umum peserta. Dulu ada juga di halaman /bantuan; kini hanya di sini dan /bantuan dialihkan ke /#faq.
function Faq({ bahasa }: { bahasa: Bahasa }) {
  const t = ambilTeks(bahasa).beranda.faq
  const butir = useMemo<ButirAkordeon[]>(() => t.butir.map(({ t: tanya, j }) => ({ t: tanya, j: <p>{j}</p> })), [t])
  return (
    <section id="faq" className="scroll-mt-20 py-20 md:py-28">
      <div className={cn(lebar, 'max-w-3xl')}>
        <div className="text-center">
          <Label>FAQ</Label>
          <JudulTirai baris={[t.judul]} className={judulBagian} />
        </div>
        <div data-muncul style={jeda(1, 120)} className="mt-10">
          <Akordeon key={bahasa} butir={butir} className="rounded-lg border border-border-default bg-white/70" />
        </div>
      </div>
    </section>
  )
}

function Penutup({ bahasa }: { bahasa: Bahasa }) {
  const { umum, beranda } = ambilTeks(bahasa)
  const t = beranda.penutup
  return (
    <section className="bg-primary py-20 text-text-on-primary md:py-28">
      <div className={cn(lebar, 'text-center')}>
        <Sprout className="mx-auto mb-4 size-8" aria-hidden />
        <JudulTirai baris={[t.judul]} className={judulBagian} />
        <p data-muncul className="mx-auto mt-4 max-w-xl text-text-on-primary/85">
          {t.deskripsi}
        </p>
        <div data-muncul style={jeda(1, 100)} className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" className="bg-bg-page text-primary hover:bg-bg-page/90">
            <Link to="/#event">{umum.daftarEvent}</Link>
          </Button>
          <Button
            asChild
            variant="secondary"
            size="lg"
            className="border-text-on-primary text-text-on-primary hover:bg-text-on-primary/10"
          >
            <Link to="/#faq">
              <MessageCircle className="size-4" aria-hidden />
              {umum.lihatFaq}
            </Link>
          </Button>
        </div>
      </div>
    </section>
  )
}

export default function EventList() {
  const { bahasa } = useBahasa()
  const { umum, beranda, meta } = useTeks()
  const t = beranda.event
  const { state, ulangi } = useAsync(ambilEvents, [])
  const [aktif, setAktif] = useState<'Semua' | Tema>('Semua')
  const [jumlahTampil, setJumlahTampil] = useState(EVENT_PER_MUAT)
  const pilRef = useRef<HTMLSpanElement>(null)
  const chipRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const kartuRefs = useRef<(HTMLDivElement | null)[]>([])
  // Indeks kartu pertama hasil "Muat lebih banyak"; fokus keyboard dipindah ke sana setelah kartu dirender.
  const fokusKeRef = useRef<number | null>(null)

  useEffect(() => {
    document.title = meta.judulDokumen
  }, [meta.judulDokumen])

  useEffect(() => {
    const indeks = fokusKeRef.current
    if (indeks === null) return
    fokusKeRef.current = null
    // Tautan judul kartu (tautan poster memakai tabIndex -1). preventScroll: kartu baru tepat di bawah kartu lama.
    kartuRefs.current[indeks]?.querySelector<HTMLElement>('a:not([tabindex="-1"])')?.focus({ preventScroll: true })
  }, [jumlahTampil])

  const semua = state.status === 'success' ? state.data : null
  const tema = useMemo<('Semua' | Tema)[]>(() => ['Semua', ...new Set((semua ?? []).map(temaEvent))], [semua])
  useParallax([Boolean(semua)])

  // Posisikan indikator pil aktif di chip filter tema (menyesuaikan ulang juga saat bahasa berganti).
  useIndikator(pilRef, () => chipRefs.current[aktif], [aktif, tema, bahasa], { ikutTinggi: true })

  return (
    <>
      <Hero events={semua} bahasa={bahasa} />

      <section id="event" className="scroll-mt-20 py-16 md:py-24" aria-labelledby="judul-event">
        <div className={lebar}>
          <Label>{t.label}</Label>
          <JudulTirai id="judul-event" baris={t.judul} className={judulBagian} />
          <p className="mt-3 max-w-2xl text-text-secondary">{t.deskripsi}</p>

          <div className="relative mt-8 flex flex-wrap gap-2" role="group" aria-label={t.filter}>
            <span
              ref={pilRef}
              aria-hidden
              className="peer/pil pointer-events-none absolute top-0 left-0 z-0 rounded-full bg-accent opacity-0 shadow-xs transition-[transform,width,height,opacity] duration-300 ease-lembut"
            />
            {tema.map((f) => (
              <button
                key={f}
                ref={(el) => {
                  chipRefs.current[f] = el
                }}
                type="button"
                aria-pressed={aktif === f}
                onClick={() => {
                  setAktif(f)
                  setJumlahTampil(EVENT_PER_MUAT)
                }}
                className={cn(
                  'relative z-10 h-11 cursor-pointer rounded-full border px-5 text-sm font-medium transition-[color,background-color,border-color,scale] duration-200 ease-lembut active:scale-95',
                  // Latar accent di chip aktif adalah cadangan; begitu pil terpasang (data-siap), latar diserahkan ke pil.
                  aktif === f
                    ? 'border-transparent bg-accent text-text-on-primary peer-data-[siap=true]/pil:bg-transparent'
                    : 'border-border-default bg-white/70 text-text-primary hover:bg-bg-card',
                )}
              >
                {f === 'Semua' ? t.semua : labelTema(f, bahasa)}
              </button>
            ))}
          </div>

          <div className="mt-8">
            {state.status === 'loading' && (
              <KerangkaMuat label={t.memuat} className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <KerangkaKartuEvent key={i} />
                ))}
              </KerangkaMuat>
            )}
            {state.status === 'error' && (
              <div className="space-y-3">
                <Alert gaya="error" judul={t.galatMuat}>
                  {state.pesan}
                </Alert>
                <Button variant="secondary" onClick={ulangi}>
                  {umum.cobaLagi}
                </Button>
              </div>
            )}
            {state.status === 'success' &&
              (() => {
                const daftar = state.data.filter((e) => aktif === 'Semua' || temaEvent(e) === aktif)
                if (daftar.length === 0)
                  return (
                    <div className="animate-muncul-lembut space-y-3 rounded-lg border border-border-default bg-bg-card p-8 text-center">
                      <h3 className="text-lg font-semibold">{t.kosongJudul}</h3>
                      <p className="text-text-secondary">{t.kosongDeskripsi}</p>
                      <div className="flex flex-wrap justify-center gap-2">
                        <Button
                          variant="secondary"
                          onClick={() => {
                            setAktif('Semua')
                            setJumlahTampil(EVENT_PER_MUAT)
                          }}
                        >
                          {t.lihatSemua}
                        </Button>
                        <Button asChild variant="highlight">
                          <Link to="/#faq">{umum.lihatFaq}</Link>
                        </Button>
                      </div>
                    </div>
                  )
                // Data tetap diambil utuh (filter tema & Hero dihitung di klien); yang dibatasi hanya kartu yang dirender.
                const terlihat = daftar.slice(0, jumlahTampil)
                const masihAda = terlihat.length < daftar.length
                return (
                  <>
                    {/* key = filter aktif, supaya kartu dirender ulang dan animasi muncul diputar lagi saat filter berganti.
                        Kartu hasil "Muat lebih banyak" ditambahkan tanpa merender ulang kartu lama. */}
                    <div key={aktif} className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                      {terlihat.map((e, n) => (
                        <div
                          key={e.id}
                          ref={(el) => {
                            kartuRefs.current[n] = el
                          }}
                          data-muncul
                          style={jeda(n % 3, 110)}
                        >
                          <EventCard event={e} />
                        </div>
                      ))}
                    </div>

                    {daftar.length > EVENT_PER_MUAT && (
                      <div className="mt-10 flex flex-col items-center gap-3 text-center">
                        <p className="text-sm text-text-secondary tabular-nums" aria-live="polite">
                          {t.ringkasJumlah(terlihat.length, daftar.length)}
                        </p>
                        {masihAda && (
                          <Button
                            variant="secondary"
                            className="w-full sm:w-auto"
                            onClick={() => {
                              fokusKeRef.current = terlihat.length
                              setJumlahTampil((j) => j + EVENT_PER_MUAT)
                            }}
                          >
                            {t.muatLagi}
                          </Button>
                        )}
                      </div>
                    )}
                  </>
                )
              })()}
          </div>
        </div>
      </section>

      <PitaWarisan bahasa={bahasa} />
      <Langkah bahasa={bahasa} />
      <Fitur bahasa={bahasa} />
      <Kolaborator bahasa={bahasa} />
      <Kutipan bahasa={bahasa} />
      <Faq bahasa={bahasa} />
      <Penutup bahasa={bahasa} />
      <ChatWidget />
    </>
  )
}
