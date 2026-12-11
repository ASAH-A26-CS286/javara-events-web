import { useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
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
import { useBahasa, type Bahasa } from '@/lib/bahasa'
import { ambilEvents } from '@/lib/events'
import { labelTema, sisaKuota, temaEvent, type EventData, type Tema } from '@/lib/types'
import { cn, gerakMiring, gerakSorot, jeda, lepasMiring } from '@/lib/utils'

const lebar = 'mx-auto w-full max-w-[1200px] px-4 md:px-6'
const judulBagian = 'font-heading text-3xl font-bold leading-tight md:text-5xl'
const Label = ({ children }: { children: string }) => (
  <p className="mb-3 text-xs font-bold tracking-[0.14em] text-accent uppercase">{children}</p>
)
const BOT = import.meta.env.VITE_TELEGRAM_BOT ?? 'JavaraEventBot'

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
  const en = bahasa === 'en'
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
            baris={
              en
                ? ['Where Indonesian', 'food meets', 'community.']
                : ['Tempat pangan', 'nusantara bertemu', 'komunitas.']
            }
            className="mt-6 font-heading text-[2rem] leading-[1.1] font-bold md:text-6xl xl:text-7xl sm:text-5xl"
          />
          <p className="mt-6 max-w-xl text-base leading-relaxed text-text-on-primary/90 md:text-lg">
            {en
              ? 'Classes, workshops, and food experiences by Javara Culture. Browse events, register in minutes, and ask our Tanya Javara assistant anytime.'
              : 'Kelas, workshop, dan pengalaman pangan dari Javara Culture. Temukan event, daftar dalam beberapa langkah, dan tanya apa saja ke asisten Tanya Javara.'}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="bg-bg-page text-primary hover:bg-bg-page/90">
              <Link to="/#event">
                {en ? 'Explore Events' : 'Jelajahi Event'}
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
              <Link to="/#faq">{en ? 'How to Register' : 'Cara Mendaftar'}</Link>
            </Button>
          </div>
          <ul
            className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-text-on-primary/90"
            aria-label={en ? 'Summary' : 'Ringkasan'}
          >
            {events ? (
              <>
                <li className="flex items-center gap-2">
                  <CalendarCheck className="size-4" aria-hidden />
                  <b className="text-text-on-primary">{events.length}</b> {en ? 'open events' : 'event terbuka'}
                </li>
                <li className="flex items-center gap-2">
                  <Users className="size-4" aria-hidden />
                  <b className="text-text-on-primary">{kursi}</b> {en ? 'seats available' : 'kursi tersedia'}
                </li>
                <li className="flex items-center gap-2">
                  <MapPin className="size-4" aria-hidden />
                  {en ? 'Kemang & partner venues' : 'Kemang & lokasi mitra'}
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

const warisanId = [
  'Rempah Endemik Nusantara',
  'Fermentasi Tradisional',
  'Jamu & Herbal Artisan',
  'Kopi & Gula Aren Organik',
  'Javara Culture Kemang',
  'Komunitas Pangan Lokal',
]
const warisanEn = [
  'Endemic Indonesian Spices',
  'Traditional Fermentation',
  'Artisan Jamu & Botanicals',
  'Organic Palm Sugar & Coffee',
  'Javara Culture Kemang',
  'Local Food Community',
]

/**
 * Pita teks warisan pangan berjalan pelan. Berhenti saat di-hover atau lewat tombol jeda (WCAG 2.2.2,
 * agar pengguna keyboard dan layar sentuh juga bisa menghentikannya), dan diam saat kurangi gerakan aktif.
 */
function PitaWarisan({ bahasa }: { bahasa: Bahasa }) {
  const en = bahasa === 'en'
  const daftar = en ? warisanEn : warisanId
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
              aria-label={salinan === 0 ? (en ? 'Javara food heritage themes' : 'Tema pangan Javara') : undefined}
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
        aria-label={
          dijeda
            ? en
              ? 'Play scrolling banner'
              : 'Putar pita berjalan'
            : en
              ? 'Pause scrolling banner'
              : 'Jeda pita berjalan'
        }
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
  const en = bahasa === 'en'
  const langkah = en
    ? [
        { t: 'Pick an event', d: 'Browse classes and workshops, check schedules, venues, and live seat availability.' },
        {
          t: 'Register without an account',
          d: 'Enter your name and phone number or email. You will receive your registration code right away.',
        },
        {
          t: 'Show up & connect',
          d: 'Join the session in person, meet our culinary hosts, and ask anything. Telegram reminders are optional.',
        },
      ]
    : [
        { t: 'Pilih event', d: 'Jelajahi kelas dan workshop, lihat jadwal, lokasi, dan sisa kursi.' },
        { t: 'Daftar tanpa akun', d: 'Isi nama dan nomor HP atau email. Kode pendaftaran langsung kamu terima.' },
        {
          t: 'Datang dan ngobrol',
          d: 'Hadir di lokasi, bertemu pengisi acara, lalu tanya apa saja. Pengingat Telegram bersifat opsional.',
        },
      ]
  return (
    <section id="langkah" className="scroll-mt-24 py-20 md:py-28">
      <div className={cn(lebar, 'grid items-start gap-12 md:grid-cols-[0.9fr_1.1fr] md:gap-16')}>
        <div data-parallax="18" data-parallax-desktop>
          <Label>{en ? 'Easy to join' : 'Mudah diikuti'}</Label>
          <JudulTirai
            baris={
              en
                ? [
                    'Register. Come. Connect.',
                    <span key="accent" className="text-accent">
                      Zero hassle.
                    </span>,
                  ]
                : [
                    'Daftar. Datang. Ngobrol.',
                    <span key="accent" className="text-accent">
                      Tanpa ribet.
                    </span>,
                  ]
            }
            className={judulBagian}
          />
          <p data-muncul className="mt-5 max-w-md text-text-secondary">
            {en
              ? 'No sign-up or password needed. Just three simple steps, and you can chat with Tanya Javara anytime.'
              : 'Tidak perlu membuat akun. Cukup tiga langkah, dan kamu bisa bertanya ke Tanya Javara kapan saja.'}
          </p>
          <Button asChild size="lg" className="mt-8">
            <Link to="/#event">{en ? 'View Upcoming Events' : 'Lihat Event Mendatang'}</Link>
          </Button>
        </div>
        <ol
          data-parallax="-12"
          data-parallax-desktop
          className="relative space-y-8 before:absolute before:top-6 before:bottom-6 before:left-[1.4rem] before:w-px before:bg-border-default"
        >
          {langkah.map((l, n) => (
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
  const en = bahasa === 'en'
  const pendukung = en
    ? [
        {
          i: Users,
          t: 'Meet our collaborators',
          d: 'Each session brings together chefs, artisans, and local communities for direct conversation.',
        },
        {
          i: BellRing,
          t: 'Telegram reminders',
          d: 'Turn on optional H-1 reminders via Telegram when registering. You can opt out anytime.',
        },
      ]
    : [
        {
          i: Users,
          t: 'Bertemu kolaborator',
          d: 'Setiap event menghadirkan chef, komunitas, atau kedai mitra sehingga kamu bisa berdiskusi langsung.',
        },
        {
          i: BellRing,
          t: 'Pengingat Telegram',
          d: 'Aktifkan pengingat H-1 lewat Telegram saat mendaftar. Opsional dan bisa dihentikan kapan saja.',
        },
      ]
  return (
    <section id="tentang" className="scroll-mt-20 bg-white/50 py-20 md:py-28">
      <div className={lebar}>
        <div className="max-w-3xl">
          <Label>{en ? 'What you get' : 'Yang kamu dapat'}</Label>
          <JudulTirai
            baris={
              en
                ? ['Learn directly from the', 'ingredients and makers.']
                : ['Belajar langsung dari', 'bahan dan pembuatnya.']
            }
            className={judulBagian}
          />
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
            <h3 className="mt-8 font-heading text-2xl font-bold md:text-4xl">
              {en ? 'Hands-on workshops' : 'Kelas praktik'}
            </h3>
            <p className="mt-4 max-w-md leading-relaxed text-text-on-primary/90 md:text-lg">
              {en
                ? 'Craft authentic Indonesian heritage ingredients by hand, guided by experienced culinary hosts. Leave with real skills, not just notes.'
                : 'Mengolah bahan pangan Nusantara langsung dengan tangan sendiri, dipandu pengisi acara yang berpengalaman. Pulang membawa keterampilan, bukan hanya cerita.'}
            </p>
          </div>
          {pendukung.map(({ i: Ikon, t, d }, n) => (
            <div
              key={t}
              data-muncul
              style={jeda(n + 1, 120)}
              onMouseMove={gerakSorot}
              className="group sorot-hangat overflow-hidden rounded-xl border kartu-sorot border-border-default bg-bg-page p-6 md:col-span-2"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-accent/10 text-accent transition-colors duration-300 ease-lembut group-hover:bg-accent group-hover:text-text-on-primary">
                <Ikon className="size-5" aria-hidden />
              </span>
              <h3 className="mt-4 font-heading text-lg font-bold">{t}</h3>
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
  const en = bahasa === 'en'
  return (
    <section id="kolaborator" className="scroll-mt-24 py-20 md:py-28">
      <div className={cn(lebar, 'grid items-center gap-12 md:grid-cols-[0.8fr_1.2fr] md:gap-16')}>
        <div data-parallax="18" data-parallax-desktop>
          <Label>{en ? 'Collaborators' : 'Kolaborator'}</Label>
          <JudulTirai
            baris={
              en
                ? ['Meet the partners and', 'communities we work with.']
                : ['Kenali mitra dan', 'komunitas kolaborasi kami.']
            }
            className={judulBagian}
          />
          <div data-muncul className="mt-8 rounded-xl border border-border-default bg-bg-card p-5">
            <p className="flex items-center gap-2 font-heading text-lg font-bold">
              <Handshake className="size-5 text-accent" aria-hidden />
              {en ? 'Want to collaborate?' : 'Ingin berkolaborasi?'}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-text-secondary">
              {en
                ? 'Have a community, workshop, or partner venue that fits Javara Culture? Reach out via our Telegram bot and our admin will follow up.'
                : 'Punya komunitas, kelas, atau kedai yang cocok dengan Javara Culture? Sampaikan lewat bot Telegram, admin akan membalas di sana.'}
            </p>
            <Button asChild variant="secondary" className="mt-4">
              <a href={`https://t.me/${BOT}`} target="_blank" rel="noreferrer">
                <MessageCircle className="size-4" aria-hidden />
                {en ? 'Contact admin' : 'Hubungi admin'}
              </a>
            </Button>
          </div>
        </div>
        <div data-parallax="-12" data-parallax-desktop>
          <p className="text-xs font-bold tracking-[0.14em] text-text-secondary uppercase">
            {en ? 'Brands & communities we have collaborated with' : 'Brand & komunitas yang pernah berkolaborasi'}
          </p>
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

// Contoh kutipan dari data feedback synthetic tim (lihat dashboard). Bukan ulasan nyata peserta.
const kutipanId = [
  { k: 'Pengajarnya ramah, hasilnya bisa langsung dipraktikkan di rumah.', dari: 'Peserta Kelas Rempah Nusantara' },
  { k: 'Pertama kali bikin tempe sendiri, mudah diikuti.', dari: 'Peserta Dasar Fermentasi Tempe' },
  { k: 'Banyak variasi jamu dan boleh dicicipi semua.', dari: 'Peserta Festival Jamu Nusantara' },
]
const kutipanEn = [
  {
    k: 'The instructor was warm and welcoming, and I could immediately recreate the dishes at home.',
    dari: 'Indonesian Spice Cooking Class Participant',
  },
  {
    k: 'My first time making tempe from scratch—super clear and easy to follow.',
    dari: 'Tempe Fermentation Basics Participant',
  },
  {
    k: 'So many herbal jamu varieties and we got to taste every single one.',
    dari: 'Nusantara Jamu Festival Participant',
  },
]

function Kutipan({ bahasa }: { bahasa: Bahasa }) {
  const en = bahasa === 'en'
  const [utama, ...lain] = en ? kutipanEn : kutipanId
  return (
    <section className="bg-white/50 py-20 md:py-28">
      <div className={lebar}>
        <div className="max-w-3xl">
          <Label>{en ? 'Participant voices' : 'Kata peserta'}</Label>
          <JudulTirai
            baris={
              en
                ? ['Leave with stories and', 'hands-on new skills.']
                : ['Pulang dengan cerita dan', 'keterampilan baru.']
            }
            className={judulBagian}
          />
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
        <p className="mt-6 text-xs text-text-secondary">
          {en
            ? 'Sample quotes sourced from our team synthetic feedback dataset for this prototype, not real participant reviews.'
            : 'Contoh kutipan dari data feedback synthetic untuk prototipe ini, bukan ulasan peserta nyata.'}
        </p>
      </div>
    </section>
  )
}

// Pertanyaan umum peserta. Dulu ada juga di halaman /bantuan; kini hanya di sini dan /bantuan dialihkan ke /#faq.
const pesertaId: ButirAkordeon[] = [
  {
    t: 'Bagaimana cara mendaftar event?',
    j: (
      <p>
        Buka bagian Event, pilih event, tekan Daftar Sekarang, isi nama dan nomor HP atau email, lalu kirim. Kamu akan
        mendapat kode pendaftaran di halaman konfirmasi.
      </p>
    ),
  },
  {
    t: 'Apa gunanya menautkan Telegram?',
    j: (
      <p>
        Telegram dipakai untuk pengingat event dan pesan feedback setelah acara. Menautkan Telegram bersifat opsional.
        Tanpa itu, kamu tetap terdaftar.
      </p>
    ),
  },
  {
    t: 'Kuota event sudah penuh, apa yang bisa dilakukan?',
    j: (
      <p>
        Pendaftaran ditutup otomatis saat kuota habis. Pantau bagian Event untuk melihat sesi lain yang masih dibuka.
      </p>
    ),
  },
  {
    t: 'Siapa yang menjawab di Tanya Javara?',
    j: (
      <p>
        Tanya Javara adalah asisten otomatis yang menjawab dari informasi event. Jawabannya bisa kurang tepat, jadi
        periksa detail penting seperti jam dan lokasi di halaman event.
      </p>
    ),
  },
  {
    t: 'Data apa yang saya berikan, dan untuk apa?',
    j: (
      <p>
        Nama dan kontak hanya dipakai untuk pendaftaran, pengingat, dan menghubungi kamu terkait event yang kamu ikuti.
      </p>
    ),
  },
]
const pesertaEn: ButirAkordeon[] = [
  {
    t: 'How do I register for an event?',
    j: (
      <p>
        Go to the Events section, pick a session, click Register Now, enter your name and phone number or email, then
        submit. You will receive your registration code on the confirmation page.
      </p>
    ),
  },
  {
    t: 'Why link my Telegram account?',
    j: (
      <p>
        Telegram is used for event reminders (D-1) and post-event feedback messages. Linking Telegram is completely
        optional—you are still registered without it.
      </p>
    ),
  },
  {
    t: 'The event is sold out—what can I do?',
    j: (
      <p>
        Registration closes automatically once seats are full. Keep an eye on the Events section for other open
        workshops and upcoming sessions.
      </p>
    ),
  },
  {
    t: 'Who answers in Tanya Javara?',
    j: (
      <p>
        Tanya Javara is an automated assistant powered by Javara event data. Answers may occasionally be imprecise, so
        please verify key details like time and venue on the event page.
      </p>
    ),
  },
  {
    t: 'What personal data do I provide, and how is it used?',
    j: (
      <p>
        Your name and contact details are only used for registration, check-in, optional reminders, and updates about
        the event you joined.
      </p>
    ),
  },
]

function Faq({ bahasa }: { bahasa: Bahasa }) {
  const en = bahasa === 'en'
  return (
    <section id="faq" className="scroll-mt-20 py-20 md:py-28">
      <div className={cn(lebar, 'max-w-3xl')}>
        <div className="text-center">
          <Label>FAQ</Label>
          <JudulTirai baris={[en ? 'Frequently asked questions.' : 'Pertanyaan umum.']} className={judulBagian} />
        </div>
        <div data-muncul style={jeda(1, 120)} className="mt-10">
          <Akordeon
            key={bahasa}
            butir={en ? pesertaEn : pesertaId}
            className="rounded-lg border border-border-default bg-white/70"
          />
        </div>
      </div>
    </section>
  )
}

function Penutup({ bahasa }: { bahasa: Bahasa }) {
  const en = bahasa === 'en'
  return (
    <section className="bg-primary py-20 text-text-on-primary md:py-28">
      <div className={cn(lebar, 'text-center')}>
        <Sprout className="mx-auto mb-4 size-8" aria-hidden />
        <JudulTirai
          baris={[en ? 'Ready for the next session?' : 'Siap ikut event berikutnya?']}
          className={judulBagian}
        />
        <p data-muncul className="mx-auto mt-4 max-w-xl text-text-on-primary/85">
          {en
            ? 'Pick a workshop that sparks your curiosity, register in minutes, and chat with Tanya Javara whenever you have questions.'
            : 'Pilih event yang sesuai, daftar dalam beberapa langkah, dan tanya langsung ke Tanya Javara bila ada yang belum jelas.'}
        </p>
        <div data-muncul style={jeda(1, 100)} className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" className="bg-bg-page text-primary hover:bg-bg-page/90">
            <Link to="/#event">{en ? 'Register Event' : 'Daftar Event'}</Link>
          </Button>
          <Button
            asChild
            variant="secondary"
            size="lg"
            className="border-text-on-primary text-text-on-primary hover:bg-text-on-primary/10"
          >
            <Link to="/#faq">
              <MessageCircle className="size-4" aria-hidden />
              {en ? 'View FAQ' : 'Lihat FAQ'}
            </Link>
          </Button>
        </div>
      </div>
    </section>
  )
}

export default function EventList() {
  const { bahasa } = useBahasa()
  const en = bahasa === 'en'
  const { state, ulangi } = useAsync(ambilEvents, [])
  const [aktif, setAktif] = useState<'Semua' | Tema>('Semua')
  const pilRef = useRef<HTMLSpanElement>(null)
  const chipRefs = useRef<Record<string, HTMLButtonElement | null>>({})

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
          <Label>{en ? 'Events & workshops' : 'Kegiatan & workshop'}</Label>
          <JudulTirai
            id="judul-event"
            baris={en ? ['A food community', 'moving together.'] : ['Komunitas pangan', 'yang bergerak bersama.']}
            className={judulBagian}
          />
          <p className="mt-3 max-w-2xl text-text-secondary">
            {en
              ? 'Choose a session at Javara Store Kemang or our partner venues, and register in just a few steps.'
              : 'Pilih event dari Javara Store Kemang atau lokasi mitra, lalu daftar dalam beberapa langkah.'}
          </p>

          <div
            className="relative mt-8 flex flex-wrap gap-2"
            role="group"
            aria-label={en ? 'Filter by theme' : 'Filter tema'}
          >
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
                onClick={() => setAktif(f)}
                className={cn(
                  'relative z-10 h-11 cursor-pointer rounded-full border px-5 text-sm font-medium transition-[color,background-color,border-color,scale] duration-200 ease-lembut active:scale-95',
                  // Latar accent di chip aktif adalah cadangan; begitu pil terpasang (data-siap), latar diserahkan ke pil.
                  aktif === f
                    ? 'border-transparent bg-accent text-text-on-primary peer-data-[siap=true]/pil:bg-transparent'
                    : 'border-border-default bg-white/70 text-text-primary hover:bg-bg-card',
                )}
              >
                {f === 'Semua' ? (en ? 'All Events' : 'Semua Event') : labelTema(f, bahasa)}
              </button>
            ))}
          </div>

          <div className="mt-8">
            {state.status === 'loading' && (
              <KerangkaMuat
                label={en ? 'Loading events' : 'Memuat daftar event'}
                className="grid gap-5 md:grid-cols-2 xl:grid-cols-3"
              >
                {[0, 1, 2].map((i) => (
                  <KerangkaKartuEvent key={i} />
                ))}
              </KerangkaMuat>
            )}
            {state.status === 'error' && (
              <div className="space-y-3">
                <Alert gaya="error" judul={en ? 'Unable to load events' : 'Daftar event belum bisa dimuat'}>
                  {state.pesan}
                </Alert>
                <Button variant="secondary" onClick={ulangi}>
                  {en ? 'Try again' : 'Coba lagi'}
                </Button>
              </div>
            )}
            {state.status === 'success' &&
              (() => {
                const daftar = state.data.filter((e) => aktif === 'Semua' || temaEvent(e) === aktif)
                if (daftar.length === 0)
                  return (
                    <div className="animate-muncul-lembut space-y-3 rounded-lg border border-border-default bg-bg-card p-8 text-center">
                      <h3 className="text-lg font-semibold">
                        {en ? 'No events for this theme yet' : 'Belum ada event untuk tema ini'}
                      </h3>
                      <p className="text-text-secondary">
                        {en
                          ? 'Try picking another theme, or check our FAQ section.'
                          : 'Coba pilih tema lain, atau lihat jawaban di bagian FAQ.'}
                      </p>
                      <div className="flex flex-wrap justify-center gap-2">
                        <Button variant="secondary" onClick={() => setAktif('Semua')}>
                          {en ? 'View all events' : 'Lihat semua event'}
                        </Button>
                        <Button asChild variant="highlight">
                          <Link to="/#faq">{en ? 'View FAQ' : 'Lihat FAQ'}</Link>
                        </Button>
                      </div>
                    </div>
                  )
                // key = filter aktif, supaya kartu dirender ulang dan animasi muncul diputar lagi saat filter berganti
                return (
                  <div key={aktif} className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {daftar.map((e, n) => (
                      <div key={e.id} data-muncul style={jeda(n % 3, 110)}>
                        <EventCard event={e} />
                      </div>
                    ))}
                  </div>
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
