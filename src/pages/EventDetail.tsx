import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarDays, Check, Link2, MapPin, Share2, Ticket, Users } from 'lucide-react'
import { ChatWidget } from '@/components/ChatWidget'
import { PosterEvent } from '@/components/PosterEvent'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { KerangkaBaris, KerangkaMuat, Skeleton } from '@/components/ui/skeleton'
import { useAsync } from '@/hooks/useAsync'
import { terjemahEvent, useBahasa } from '@/lib/bahasa'
import { useIndikator } from '@/hooks/useIndikator'
import { ambilEvent } from '@/lib/events'
import { formatTanggal, inisial, labelKolaborator, labelKuota, labelTema, sisaKuota, temaEvent } from '@/lib/types'
import { cn, jeda } from '@/lib/utils'

const tab = ['Tentang', 'Agenda', 'Kolaborator'] as const
type Tab = (typeof tab)[number]
const labelTabEn: Record<Tab, string> = { Tentang: 'About', Agenda: 'Agenda', Kolaborator: 'Collaborator' }

export default function EventDetail() {
  const { id = '' } = useParams()
  const { bahasa } = useBahasa()
  const en = bahasa === 'en'
  const { state, ulangi } = useAsync(() => ambilEvent(id), [id])
  const [aktif, setAktif] = useState<Tab>('Tentang')
  const [tersalin, setTersalin] = useState(false)
  const garisTabRef = useRef<HTMLSpanElement>(null)
  const tombolTabRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  // Geser garis bawah tab aktif; posisi ikut diperbarui saat lebar tab atau bahasa berubah.
  useIndikator(garisTabRef, () => tombolTabRefs.current[aktif], [aktif, state.status, bahasa])

  // Perbarui judul tab browser & pasang JSON-LD Schema.org Event untuk SEO & GEO saat detail event siap.
  useEffect(() => {
    if (state.status !== 'success' || !state.data) return
    const ev = terjemahEvent(state.data, bahasa)
    const judulLama = document.title
    document.title = `${ev.judul} · Javara Culture`

    const skema = document.createElement('script')
    skema.type = 'application/ld+json'
    skema.dataset.javaraEvent = ev.id
    skema.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Event',
      name: ev.judul,
      description: ev.deskripsi,
      startDate: state.data.tanggal,
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      eventStatus: 'https://schema.org/EventScheduled',
      isAccessibleForFree: true,
      location: {
        '@type': 'Place',
        name: ev.tempatNama,
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Jakarta',
          addressCountry: 'ID',
        },
      },
      organizer: {
        '@type': 'Organization',
        name: `Javara Culture · ${labelKolaborator(ev.kolaborator, bahasa)}`,
        url: 'https://javara.co.id/',
      },
      maximumAttendeeCapacity: state.data.kuota,
      remainingAttendeeCapacity: sisaKuota(state.data),
    })
    document.head.appendChild(skema)

    return () => {
      document.title = judulLama
      skema.remove()
    }
  }, [state, bahasa])

  async function salinTautan() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setTersalin(true)
      setTimeout(() => setTersalin(false), 2000)
    } catch {
      /* clipboard tidak tersedia; abaikan */
    }
  }
  async function bagikan(judul: string) {
    if (navigator.share) {
      try {
        await navigator.share({ title: judul, url: window.location.href })
        return
      } catch {
        /* dibatalkan */
      }
    }
    void salinTautan()
  }

  if (state.status === 'loading')
    return (
      <KerangkaMuat label={en ? 'Loading event details' : 'Memuat detail event'} className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Skeleton className="h-4 w-28" />
          <div className="flex gap-2">
            <Skeleton className="h-11 w-28" />
            <Skeleton className="h-11 w-32" />
          </div>
        </div>
        <div className="space-y-3">
          <div className="flex gap-2">
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-6 w-40 rounded-full" />
          </div>
          <Skeleton className="h-9 w-4/5 md:h-12" />
          <Skeleton className="h-44 w-full rounded-lg md:h-80 md:rounded-xl" />
          <div className="flex gap-2">
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-6 w-48 rounded-full" />
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex gap-3 rounded-xl border border-border-default bg-bg-card p-4">
              <Skeleton className="size-10 shrink-0 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-3.5 w-1/3" />
              </div>
            </div>
          ))}
        </div>
        <div className="grid gap-8 lg:grid-cols-[1fr_340px] lg:items-start">
          <div className="space-y-5">
            <div className="flex gap-4 border-b border-border-default pb-3">
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-5 w-16" />
              <Skeleton className="h-5 w-24" />
            </div>
            <Skeleton className="h-14 w-full rounded-lg" />
            <KerangkaBaris baris={4} />
          </div>
          <div className="space-y-4 rounded-xl border border-border-default bg-bg-card p-5">
            <Skeleton className="aspect-[4/3] w-full rounded-lg" />
            <div className="flex justify-between">
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
            <Skeleton className="h-3.5 w-1/2" />
            <Skeleton className="h-13 w-full" />
          </div>
        </div>
      </KerangkaMuat>
    )
  if (state.status === 'error')
    return (
      <div className="space-y-3">
        <Alert gaya="error" judul={en ? 'Unable to load event details' : 'Detail event belum bisa dimuat'}>
          {state.pesan}
        </Alert>
        <Button variant="secondary" onClick={ulangi}>
          {en ? 'Try again' : 'Coba lagi'}
        </Button>
      </div>
    )
  const mentah = state.data
  if (!mentah)
    return (
      <div className="space-y-3">
        <Alert gaya="warning" judul={en ? 'Event not found' : 'Event tidak ditemukan'}>
          {en
            ? 'This event may have been removed or the link is invalid.'
            : 'Event mungkin sudah dihapus atau alamatnya salah.'}
        </Alert>
        <Button asChild variant="secondary">
          <Link to="/">{en ? 'Back to Events' : 'Kembali ke Daftar Event'}</Link>
        </Button>
      </div>
    )

  const tema = temaEvent(mentah)
  const e = terjemahEvent(mentah, bahasa)
  const kuota = labelKuota(mentah, bahasa)
  const penuh = sisaKuota(mentah) === 0
  const info = [
    {
      ikon: CalendarDays,
      judul: en ? 'Date & Time' : 'Tanggal & Waktu',
      utama: formatTanggal(e.tanggal, bahasa),
      sub: e.jam,
    },
    {
      ikon: MapPin,
      judul: en ? 'Location' : 'Lokasi',
      utama: e.tempatNama,
      sub:
        e.lokasi === 'Lokasi Mitra'
          ? en
            ? 'Partner venue'
            : 'Lokasi mitra'
          : en
            ? 'Javara Flagship Store'
            : 'Toko Javara',
    },
    {
      ikon: Users,
      judul: en ? 'Quota & Guests' : 'Kuota & Peserta',
      utama: en ? `${e.terdaftar} registered` : `${e.terdaftar} terdaftar`,
      sub: en ? `${sisaKuota(mentah)} of ${e.kuota} seats left` : `Sisa ${sisaKuota(mentah)} dari ${e.kuota} kursi`,
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/#event"
          className="group inline-flex min-h-11 items-center gap-2 text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
        >
          <ArrowLeft
            className="size-4 transition-transform duration-200 ease-lembut group-hover:-translate-x-1"
            aria-hidden
          />
          {en ? 'All Events' : 'Semua Event'}
        </Link>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => void bagikan(e.judul)}>
            <Share2 className="size-4" aria-hidden />
            {en ? 'Share' : 'Bagikan'}
          </Button>
          <Button variant="secondary" onClick={() => void salinTautan()} aria-live="polite">
            {tersalin ? <Check className="size-4" aria-hidden /> : <Link2 className="size-4" aria-hidden />}
            {tersalin ? (en ? 'Copied' : 'Tersalin') : en ? 'Copy Link' : 'Salin Tautan'}
          </Button>
        </div>
      </div>

      <header className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <Badge gaya="info">
            {e.lokasi === 'Lokasi Mitra'
              ? en
                ? 'Partner venue'
                : 'Di lokasi mitra'
              : en
                ? 'At Javara Store'
                : 'Di Javara'}
          </Badge>
          <Badge gaya={kuota.gaya}>{kuota.teks}</Badge>
        </div>
        <h1 className="font-heading text-[28px] leading-tight font-bold md:text-5xl">{e.judul}</h1>
        <PosterEvent tema={tema} judul={e.judul} className="!aspect-auto h-44 w-full md:h-80 md:!rounded-xl" />
        <ul className="flex flex-wrap gap-2" aria-label={en ? 'Theme and collaborator' : 'Tema dan kolaborator'}>
          <li>
            <Badge>{labelTema(tema, bahasa)}</Badge>
          </li>
          <li>
            <Badge>{en ? 'Free' : 'Gratis'}</Badge>
          </li>
          <li>
            <Badge>
              {e.kolaborator.trim()
                ? en
                  ? `With ${e.kolaborator}`
                  : `Bersama ${e.kolaborator}`
                : labelKolaborator('', bahasa)}
            </Badge>
          </li>
        </ul>
      </header>

      <ul className="grid gap-3 md:grid-cols-3">
        {info.map((i, n) => (
          <li
            key={i.judul}
            data-muncul
            style={jeda(n)}
            className="group flex gap-3 rounded-xl border kartu-sorot border-border-default bg-bg-card p-4"
          >
            <span
              aria-hidden
              className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary transition-colors duration-300 ease-lembut group-hover:bg-primary group-hover:text-text-on-primary"
            >
              <i.ikon className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium tracking-wide text-text-secondary uppercase">{i.judul}</p>
              <p className="font-semibold">{i.utama}</p>
              <p className="text-sm text-text-secondary">{i.sub}</p>
            </div>
          </li>
        ))}
      </ul>

      <div className="grid gap-8 lg:grid-cols-[1fr_340px] lg:items-start">
        <div className="min-w-0 space-y-5">
          <div
            role="tablist"
            aria-label={en ? 'Event content' : 'Isi event'}
            className="relative flex gap-1 overflow-x-auto border-b border-border-default"
          >
            {tab.map((t) => (
              <button
                key={t}
                ref={(el) => {
                  tombolTabRefs.current[t] = el
                }}
                role="tab"
                type="button"
                id={`tab-${t}`}
                aria-selected={aktif === t}
                aria-controls={`panel-${t}`}
                onClick={() => setAktif(t)}
                className={cn(
                  'min-h-11 shrink-0 cursor-pointer px-4 text-sm font-semibold transition-colors duration-200 ease-lembut',
                  aktif === t ? 'text-primary' : 'text-text-secondary hover:text-text-primary',
                )}
              >
                {en ? labelTabEn[t] : t}
              </button>
            ))}
            <span
              ref={garisTabRef}
              aria-hidden
              className="pointer-events-none absolute bottom-0 left-0 h-0.5 rounded-full bg-primary opacity-0 transition-[transform,width,opacity] duration-300 ease-lembut"
            />
          </div>

          <section
            key={aktif}
            role="tabpanel"
            id={`panel-${aktif}`}
            aria-labelledby={`tab-${aktif}`}
            className="animate-muncul-lembut space-y-4"
          >
            {aktif === 'Tentang' && (
              <>
                <p className="rounded-lg border-l-4 border-accent bg-bg-card p-4 font-medium">
                  {en
                    ? `${formatTanggal(e.tanggal, bahasa)} at ${e.tempatNama}. Free admission, limited to ${e.kuota} seats.`
                    : `${formatTanggal(e.tanggal, bahasa)} di ${e.tempatNama}. Pendaftaran gratis, kursi terbatas ${e.kuota} orang.`}
                </p>
                {e.deskripsi.trim() ? (
                  <p className="text-base leading-relaxed">{e.deskripsi}</p>
                ) : (
                  <p className="text-sm text-text-secondary">
                    {en
                      ? 'Further details will be shared on site before the session begins.'
                      : 'Rincian lengkap kegiatan akan disampaikan saat sesi dimulai di lokasi.'}
                  </p>
                )}
              </>
            )}
            {aktif === 'Agenda' &&
              (e.agenda.length > 0 ? (
                <ol className="space-y-3">
                  {e.agenda.map((a, n) => (
                    <li key={a} className="flex gap-3 rounded-lg border border-border-default p-4">
                      <span
                        aria-hidden
                        className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-text-on-primary"
                      >
                        {n + 1}
                      </span>
                      <span className="pt-1 text-sm">{a}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="rounded-lg border border-border-default bg-bg-card/50 p-4 text-sm text-text-secondary">
                  {en
                    ? 'The detailed session rundown will be shared on site at the start of the event.'
                    : 'Susunan sesi lengkap akan disampaikan langsung saat acara dibuka di lokasi.'}
                </p>
              ))}
            {aktif === 'Kolaborator' && (
              <div className="flex items-center gap-4 rounded-lg border border-border-default p-4">
                <span
                  aria-hidden
                  className="grid size-14 place-items-center rounded-full bg-accent font-heading text-lg font-bold text-text-on-primary"
                >
                  {inisial(labelKolaborator(e.kolaborator, bahasa))}
                </span>
                <div>
                  <p className="font-semibold">{labelKolaborator(e.kolaborator, bahasa)}</p>
                  <p className="text-sm text-text-secondary">
                    {e.kolaborator.trim()
                      ? en
                        ? 'Event collaborator'
                        : 'Kolaborator event'
                      : en
                        ? 'Independent Javara Culture session'
                        : 'Acara mandiri Javara Culture'}
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>

        <aside
          id="pendaftaran"
          aria-label={en ? 'Registration' : 'Pendaftaran'}
          className="space-y-4 rounded-xl border border-border-default bg-bg-card p-5 lg:sticky lg:top-24"
        >
          <PosterEvent tema={tema} judul={e.judul} className="!aspect-[4/3]" />
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">{en ? 'Registration Status' : 'Status Pendaftaran'}</h2>
            <Badge gaya={kuota.gaya}>{penuh ? (en ? 'Full' : 'Penuh') : en ? 'Open' : 'Dibuka'}</Badge>
          </div>
          <p className="flex items-center gap-2 text-sm text-text-secondary">
            <Users className="size-4" aria-hidden />
            {en ? `${e.terdaftar} of ${e.kuota} seats filled` : `${e.terdaftar} dari ${e.kuota} kursi terisi`}
          </p>
          {penuh ? (
            <Button disabled className="w-full" size="lg">
              {en ? 'Sold Out' : 'Kuota Penuh'}
            </Button>
          ) : (
            <Button asChild variant="highlight" className="w-full" size="lg">
              <Link to={`/event/${e.id}/daftar`}>
                <Ticket className="size-4" aria-hidden />
                {en ? 'Register Now' : 'Daftar Sekarang'}
              </Link>
            </Button>
          )}
          <p className="text-xs text-text-secondary">
            {en
              ? 'Free registration. Telegram reminders are optional.'
              : 'Pendaftaran gratis. Pengingat lewat Telegram bersifat opsional.'}
          </p>
        </aside>
      </div>

      {!penuh && (
        <div className="fixed inset-x-0 bottom-0 z-20 mb-0 border-t border-border-default bg-bg-page/95 px-4 py-3 backdrop-blur lg:hidden">
          <Button asChild variant="highlight" className="w-full" size="lg">
            <Link to={`/event/${e.id}/daftar`}>{en ? 'Register Now' : 'Daftar Sekarang'}</Link>
          </Button>
        </div>
      )}
      <ChatWidget eventId={e.id} diAtasBilah={!penuh} />
    </div>
  )
}
