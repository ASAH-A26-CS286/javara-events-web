import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarDays, MapPin, MessageSquareText, Sparkles, ThumbsDown, ThumbsUp } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Paginasi } from '@/components/ui/pagination'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { KerangkaBaris, KerangkaMuat, Skeleton } from '@/components/ui/skeleton'
import { useAsync } from '@/hooks/useAsync'
import { pesanGalat } from '@/lib/api'
import {
  ambilFeedbackEvent,
  persen,
  rasio,
  type FeedbackEvent,
  type HasilFeedbackEvent,
  type TabFeedbackEvent,
} from '@/lib/dashboard'
import { adminDaftarEvents } from '@/lib/events'
import { gulirBilaTerlewat } from '@/lib/gulir'
import { formatTanggal, labelKolaborator, labelTema, temaEvent } from '@/lib/types'
import { cn } from '@/lib/utils'

/** Jumlah feedback per halaman daftar. */
const FEEDBACK_PER_HALAMAN = 10

const gayaSentimen = {
  positif: { label: 'Positif', badge: 'success', kartu: 'border-success/30 bg-success-bg/55', teks: 'text-success' },
  negatif: { label: 'Negatif', badge: 'error', kartu: 'border-error/30 bg-error-bg/65', teks: 'text-error' },
  belum: {
    label: 'Belum diklasifikasi',
    badge: 'neutral',
    kartu: 'border-border-default bg-bg-page/70',
    teks: 'text-text-secondary',
  },
} as const

const formatWaktu = (iso?: string) => {
  if (!iso) return null
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return null
  return d.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
  })
}

function ButirFeedback({ f }: { f: FeedbackEvent }) {
  const g = gayaSentimen[f.sentimen ?? 'belum']
  const waktu = formatWaktu(f.dibuatPada)
  return (
    <li className={cn('animate-muncul-lembut rounded-xl border p-3.5 text-sm', g.kartu)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge gaya={g.badge}>{g.label}</Badge>
        {f.sentimen && f.confidence !== null && (
          <span className={cn('text-xs font-medium tabular-nums', g.teks)}>
            Konf. {f.confidence.toFixed(2).replace('.', ',')}
          </span>
        )}
      </div>
      <p className="mt-2 leading-relaxed text-text-primary">“{f.teks}”</p>
      <p className="mt-1.5 text-xs text-text-secondary">
        {f.sumber}
        {waktu && <> · {waktu} WIB</>}
      </p>
    </li>
  )
}

function KerangkaDaftar() {
  return (
    <KerangkaMuat label="Memuat daftar feedback" className="space-y-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="space-y-2 rounded-xl border border-border-default p-3.5">
          <div className="flex items-center justify-between gap-2">
            <Skeleton className="h-5 w-16 rounded-full" />
            <Skeleton className="h-3.5 w-16" />
          </div>
          <KerangkaBaris baris={2} />
          <Skeleton className="h-3 w-44" />
        </div>
      ))}
    </KerangkaMuat>
  )
}

function KartuRingkasan({ ringkasan }: { ringkasan: HasilFeedbackEvent['ringkasan'] | null }) {
  if (!ringkasan) {
    return (
      <KerangkaMuat label="Memuat ringkasan feedback" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Card key={i} className="space-y-3 bg-white p-4">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-8 w-14" />
            <Skeleton className="h-3 w-28" />
          </Card>
        ))}
      </KerangkaMuat>
    )
  }
  const terklasifikasi = ringkasan.positif + ringkasan.negatif
  const rasioPositif = rasio(ringkasan.positif, terklasifikasi)
  return (
    <section aria-label="Ringkasan feedback" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Card className="kartu-sorot bg-white p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-text-secondary">Total Feedback</p>
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <MessageSquareText className="size-4" aria-hidden />
          </span>
        </div>
        <p className="mt-2 font-heading text-2xl font-bold tabular-nums md:text-3xl">{ringkasan.total}</p>
        <p className="mt-0.5 text-xs text-text-secondary">
          {ringkasan.belumKlasifikasi > 0
            ? `${ringkasan.belumKlasifikasi} belum diklasifikasi`
            : 'Masuk lewat Telegram H+1'}
        </p>
      </Card>

      <Card className="kartu-sorot bg-white p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-text-secondary">Positive Feedback</p>
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent">
            <Sparkles className="size-4" aria-hidden />
          </span>
        </div>
        <p className="mt-2 font-heading text-2xl font-bold tabular-nums md:text-3xl">{persen(rasioPositif)}</p>
        <Progress
          value={rasioPositif === null ? 0 : rasioPositif * 100}
          className="mt-2 h-1.5"
          indicatorClassName="bg-accent"
          aria-label={`Feedback positif ${persen(rasioPositif)} dari ${terklasifikasi} feedback terklasifikasi`}
        />
      </Card>

      <Card className="kartu-sorot bg-white p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-text-secondary">Positif</p>
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-success-bg text-success">
            <ThumbsUp className="size-4" aria-hidden />
          </span>
        </div>
        <p className="mt-2 font-heading text-2xl font-bold tabular-nums md:text-3xl">{ringkasan.positif}</p>
        <p className="mt-0.5 text-xs text-text-secondary">Dari {terklasifikasi} terklasifikasi</p>
      </Card>

      <Card className="kartu-sorot bg-white p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-text-secondary">Negatif</p>
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-error-bg text-error">
            <ThumbsDown className="size-4" aria-hidden />
          </span>
        </div>
        <p className="mt-2 font-heading text-2xl font-bold tabular-nums md:text-3xl">{ringkasan.negatif}</p>
        <p className="mt-0.5 text-xs text-text-secondary">Perlu ditinjau tim</p>
      </Card>
    </section>
  )
}

export default function FeedbackEventPage() {
  const { id = '' } = useParams()
  const events = useAsync(adminDaftarEvents, [])
  const event = events.state.status === 'success' ? events.state.data.find((e) => e.id === id) : undefined

  const [tab, setTab] = useState<TabFeedbackEvent>('semua')
  const [halamanState, setHalamanState] = useState<{ kunci: string; halaman: number }>({ kunci: '', halaman: 1 })
  const [cobaLagi, setCobaLagi] = useState(0)
  const [muatan, setMuatan] = useState<
    { kunci: string; hasil: HasilFeedbackEvent } | { kunci: string; galat: string } | null
  >(null)
  // Ringkasan terakhir per event dipertahankan saat pindah tab/halaman agar kartu ringkasan tidak berkedip.
  const [ringkasanTerakhir, setRingkasanTerakhir] = useState<{
    eventId: string
    ringkasan: HasilFeedbackEvent['ringkasan']
  } | null>(null)
  const judulDaftarRef = useRef<HTMLDivElement>(null)

  const kunciTab = `${id}:${tab}`
  // Pindah tab otomatis kembali ke halaman 1 tanpa setState di dalam useEffect.
  const halamanAktif = halamanState.kunci === kunciTab ? halamanState.halaman : 1
  const kunciPermintaan = `${kunciTab}:${halamanAktif}:${cobaLagi}`

  useEffect(() => {
    if (!id) return
    const controller = new AbortController()
    ambilFeedbackEvent(id, tab, halamanAktif, FEEDBACK_PER_HALAMAN, controller.signal)
      .then((hasil) => {
        if (controller.signal.aborted) return
        setMuatan({ kunci: kunciPermintaan, hasil })
        setRingkasanTerakhir({ eventId: id, ringkasan: hasil.ringkasan })
      })
      .catch((err) => {
        if (!controller.signal.aborted) setMuatan({ kunci: kunciPermintaan, galat: pesanGalat(err) })
      })
    return () => controller.abort()
  }, [kunciPermintaan, id, tab, halamanAktif])

  const sedangMuat = muatan?.kunci !== kunciPermintaan
  const hasil = muatan && !sedangMuat && 'hasil' in muatan ? muatan.hasil : null
  const galat = muatan && !sedangMuat && 'galat' in muatan ? muatan.galat : null
  const ringkasan = ringkasanTerakhir?.eventId === id ? ringkasanTerakhir.ringkasan : null

  if (events.state.status === 'success' && !event) {
    return (
      <div className="space-y-4">
        <TautanKembali />
        <Alert gaya="warning" judul="Event tidak ditemukan">
          Event ini mungkin sudah dihapus. Kembali ke Kelola Event untuk memilih event lain.
        </Alert>
      </div>
    )
  }

  const tabs: { id: TabFeedbackEvent; label: string; jumlah?: number }[] = [
    { id: 'semua', label: 'Semua', jumlah: ringkasan?.total },
    { id: 'negatif', label: 'Negatif', jumlah: ringkasan?.negatif },
    { id: 'positif', label: 'Positif', jumlah: ringkasan?.positif },
    // Tab "Belum diklasifikasi" hanya muncul bila memang ada feedback yang gagal diklasifikasi.
    ...(ringkasan && ringkasan.belumKlasifikasi > 0
      ? [{ id: 'belum' as const, label: 'Belum diklasifikasi', jumlah: ringkasan.belumKlasifikasi }]
      : []),
  ]
  const labelTab = tab === 'semua' ? '' : ` ${gayaSentimen[tab].label.toLowerCase()}`

  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <TautanKembali />
        {events.state.status === 'loading' && (
          <KerangkaMuat label="Memuat detail event" className="space-y-2">
            <Skeleton className="h-8 w-72 max-w-full" />
            <Skeleton className="h-4 w-96 max-w-full" />
          </KerangkaMuat>
        )}
        {events.state.status === 'error' && (
          <div className="space-y-3">
            <Alert gaya="error" judul="Detail event belum bisa dimuat">
              {events.state.pesan}
            </Alert>
            <Button variant="secondary" onClick={events.ulangi}>
              Coba lagi
            </Button>
          </div>
        )}
        {event && (
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <p className="text-xs font-semibold tracking-[0.12em] text-text-secondary uppercase">Feedback Event</p>
              <h1 className="font-heading text-2xl font-bold tracking-tight md:text-3xl">{event.judul}</h1>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-text-secondary">
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="size-3.5 shrink-0" aria-hidden />
                  {formatTanggal(event.tanggal)} · {event.jam}
                </span>
                <span className="inline-flex min-w-0 items-center gap-1">
                  <MapPin className="size-3.5 shrink-0" aria-hidden />
                  <span className="truncate">{event.tempatNama}</span>
                </span>
                <span>
                  {labelTema(temaEvent(event))} · {labelKolaborator(event.kolaborator)}
                </span>
              </p>
            </div>
            <Badge gaya="info" className="gap-1.5">
              <Sparkles className="size-3" aria-hidden />
              Hasil klasifikasi model AI
            </Badge>
          </div>
        )}
      </header>

      <KartuRingkasan ringkasan={ringkasan} />

      <Card className="bg-white">
        <CardHeader className="space-y-1.5 border-b border-border-default/70 pb-4">
          <div ref={judulDaftarRef} className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle className="flex items-center gap-2">
              <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-info-bg text-info">
                <MessageSquareText className="size-4" aria-hidden />
              </span>
              <h2>Daftar Feedback Peserta</h2>
            </CardTitle>
            <div
              role="group"
              aria-label="Filter sentimen feedback"
              className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-xl bg-bg-card/85 p-1"
            >
              {tabs.map((t) => {
                const aktif = tab === t.id
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={aktif}
                    onClick={() => setTab(t.id)}
                    className={cn(
                      'inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-all duration-200 ease-lembut',
                      aktif
                        ? 'bg-white font-semibold text-text-primary shadow-xs'
                        : 'text-text-secondary hover:text-text-primary',
                    )}
                  >
                    <span>{t.label}</span>
                    {t.jumlah !== undefined && (
                      <span
                        className={cn(
                          'rounded-full px-1.5 py-0.5 text-[10px] tabular-nums',
                          !aktif
                            ? 'bg-bg-page/70 text-text-secondary'
                            : t.id === 'negatif'
                              ? 'bg-error-bg text-error'
                              : t.id === 'positif'
                                ? 'bg-success-bg text-success'
                                : 'bg-bg-card text-text-primary',
                        )}
                      >
                        {t.jumlah}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
          <CardDescription className="text-xs">
            Pesan peserta yang masuk lewat Telegram H+1 setelah event.
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-5">
          {sedangMuat ? (
            <KerangkaDaftar />
          ) : galat ? (
            <div className="space-y-3">
              <Alert gaya="error" judul="Daftar feedback belum bisa dimuat">
                {galat}
              </Alert>
              <Button variant="secondary" onClick={() => setCobaLagi((n) => n + 1)}>
                Coba lagi
              </Button>
            </div>
          ) : !hasil || hasil.total === 0 ? (
            <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
              <p className="font-heading text-lg font-bold">Belum ada feedback{labelTab}</p>
              <p className="max-w-sm text-sm text-text-secondary">
                {tab === 'semua'
                  ? 'Feedback dikirim peserta lewat Telegram H+1 setelah event selesai, lalu diklasifikasikan otomatis.'
                  : 'Coba pilih tab sentimen lainnya.'}
              </p>
            </div>
          ) : (
            <>
              <ul className="space-y-3">
                {hasil.isi.map((f) => (
                  <ButirFeedback key={f.id} f={f} />
                ))}
              </ul>
              <Paginasi
                halaman={hasil.halaman}
                totalHalaman={hasil.totalHalaman}
                dari={hasil.dari}
                sampai={hasil.sampai}
                total={hasil.total}
                satuan="feedback"
                label={`Halaman feedback${labelTab}`}
                onUbah={(h) => {
                  setHalamanState({ kunci: kunciTab, halaman: h })
                  gulirBilaTerlewat(judulDaftarRef.current)
                }}
                className="mt-4"
              />
            </>
          )}
        </CardContent>

        <Separator />
        <CardFooter className="pt-3">
          <p className="text-xs leading-relaxed text-text-secondary">
            Klasifikasi dibuat otomatis oleh model AI dan bisa keliru. Tinjau teks aslinya sebelum mengambil keputusan.
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}

function TautanKembali() {
  return (
    <Link
      to="/admin"
      className="group inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm font-medium text-primary transition-colors hover:text-primary/80"
    >
      <ArrowLeft
        className="size-4 transition-transform duration-200 ease-lembut group-hover:-translate-x-0.5"
        aria-hidden
      />
      Kembali ke Kelola Event
    </Link>
  )
}
