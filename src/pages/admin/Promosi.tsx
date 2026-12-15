import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  CalendarDays,
  Check,
  Clock,
  Copy,
  Cpu,
  Download,
  FileText,
  Image as ImageIcon,
  MapPin,
  RefreshCw,
  RotateCcw,
  Save,
  Sparkles,
  Users,
  X,
  ZoomIn,
} from 'lucide-react'
import { PemilihEvent } from '@/components/PemilihEvent'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { KerangkaBaris, KerangkaMuat, Skeleton } from '@/components/ui/skeleton'
import { useAsync } from '@/hooks/useAsync'
import { pesanGalat } from '@/lib/api'
import { adminDaftarEvents } from '@/lib/events'
import {
  ambilDraftTerbaru,
  generatePromo,
  segarkanTautanGambar,
  simpanCaptionPromo,
  ulangiGambar,
  unduhPng,
  type DraftPromo,
} from '@/lib/promo'
import { formatTanggal } from '@/lib/types'
import { cn } from '@/lib/utils'

type RasioPoster = '4:5' | '9:16'

interface DraftTerkait extends DraftPromo {
  eventId: string
}

const MAKS_CAPTION = 2200

const pesan = (e: unknown) => (e instanceof Error && !('isAxiosError' in e) ? e.message : pesanGalat(e))

interface KartuPosterProps {
  rasio: RasioPoster
  labelFormat: string
  url: string
  kelasRasio: string
  judulEvent: string
  mengunduh: boolean
  terunduh: boolean
  onPerbesar: () => void
  onUnduh: () => void
}

function KartuPoster({
  rasio,
  labelFormat,
  url,
  kelasRasio,
  judulEvent,
  mengunduh,
  terunduh,
  onPerbesar,
  onUnduh,
}: KartuPosterProps) {
  const bingkaiRef = useRef<HTMLButtonElement | null>(null)

  function gerakPointer(e: React.PointerEvent<HTMLButtonElement>) {
    if (e.pointerType !== 'mouse') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = bingkaiRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    // Kemiringan mikro maksimal 4 derajat agar poster terasa hidup namun tetap presisi dibaca.
    const rotY = (nx * 8).toFixed(2)
    const rotX = (-ny * 8).toFixed(2)
    el.style.transition = 'transform 120ms ease-out, box-shadow 200ms ease-out'
    el.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale3d(1.01,1.01,1.01)`
  }

  function lepasPointer() {
    const el = bingkaiRef.current
    if (!el) return
    el.style.transition = 'transform 350ms var(--ease-lembut), box-shadow 350ms var(--ease-lembut)'
    el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)'
  }

  return (
    <figure className="flex flex-col gap-2.5">
      <button
        ref={bingkaiRef}
        type="button"
        onClick={onPerbesar}
        onPointerMove={gerakPointer}
        onPointerLeave={lepasPointer}
        onBlur={lepasPointer}
        aria-label={`Perbesar pratinjau poster ${rasio} (${labelFormat})`}
        className={cn(
          'group relative block w-full cursor-zoom-in overflow-hidden rounded-xl border border-border-default bg-bg-card text-left shadow-xs will-change-transform hover:border-primary/40 hover:shadow-[0_18px_38px_-20px_rgb(107_62_38/0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
          kelasRasio,
        )}
      >
        <img
          src={url}
          alt={`Poster promosi ${judulEvent} rasio ${rasio}`}
          className="size-full object-cover transition-transform duration-300 ease-lembut group-hover:scale-[1.02]"
        />
        <Badge gaya="warning" className="absolute top-2.5 left-2.5 shadow-xs">
          Draft AI · {rasio}
        </Badge>
        <span
          aria-hidden
          className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex items-center gap-1.5 rounded-full bg-text-primary/80 px-2.5 py-1 text-[11px] font-medium text-text-on-primary opacity-90 backdrop-blur-xs transition-all duration-200 ease-lembut group-hover:bg-text-primary group-hover:opacity-100 md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100"
        >
          <ZoomIn className="size-3.5" />
          Perbesar
        </span>
      </button>

      <div className="flex items-center justify-between px-0.5 text-xs text-text-secondary">
        <span className="font-medium text-text-primary">{labelFormat}</span>
        <span className="tabular-nums">Rasio {rasio}</span>
      </div>

      <Button
        type="button"
        variant="secondary"
        loading={mengunduh}
        disabled={mengunduh}
        onClick={onUnduh}
        className={cn(
          'w-full transition-colors duration-200 ease-lembut',
          terunduh && 'border-success/50 bg-success-bg text-success hover:bg-success-bg',
        )}
      >
        {!mengunduh &&
          (terunduh ? (
            <>
              <Check className="size-4" aria-hidden />
              Terunduh
            </>
          ) : (
            <>
              <Download className="size-4" aria-hidden />
              Unduh {rasio} (PNG)
            </>
          ))}
        {mengunduh && 'Menyiapkan PNG...'}
      </Button>
    </figure>
  )
}

interface LightboxPosterProps {
  rasio: RasioPoster | null
  judulEvent: string
  gambar: { r45: string | null; r916: string | null } | null
  mengunduh: RasioPoster | null
  terunduh: RasioPoster | null
  onTutup: () => void
  onGantiRasio: (rasio: RasioPoster) => void
  onUnduh: (rasio: RasioPoster, url: string) => void
}

function LightboxPoster({
  rasio,
  judulEvent,
  gambar,
  mengunduh,
  terunduh,
  onTutup,
  onGantiRasio,
  onUnduh,
}: LightboxPosterProps) {
  const url = rasio && gambar ? (rasio === '4:5' ? gambar.r45 : gambar.r916) : null
  const terbuka = Boolean(rasio && url)

  useEffect(() => {
    if (!terbuka || !gambar) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onTutup()
      if (e.key === 'ArrowLeft' && gambar.r45) onGantiRasio('4:5')
      if (e.key === 'ArrowRight' && gambar.r916) onGantiRasio('9:16')
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [terbuka, gambar, onTutup, onGantiRasio])

  if (!terbuka || !rasio || !gambar || !url || typeof document === 'undefined') return null

  const sedangUnduh = mengunduh === rasio
  const baruTerunduh = terunduh === rasio

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Pratinjau penuh poster ${rasio}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      <div
        aria-hidden
        onClick={onTutup}
        className="fixed inset-0 bg-text-primary/75 backdrop-blur-xs transition-opacity duration-200"
      />
      <div className="relative z-10 flex max-h-[92dvh] w-full max-w-2xl animate-panel-naik flex-col overflow-hidden rounded-2xl border border-border-default bg-bg-page shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-border-default bg-bg-card/55 px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge gaya="warning">Draft AI · {rasio}</Badge>
              <span className="text-xs text-text-secondary">
                {rasio === '4:5' ? 'Feed Instagram' : 'Story & Reels'}
              </span>
            </div>
            <p className="mt-0.5 truncate font-heading text-sm font-bold text-text-primary sm:text-base">
              {judulEvent}
            </p>
          </div>
          <button
            type="button"
            aria-label="Tutup pratinjau penuh"
            onClick={onTutup}
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg text-text-secondary transition-colors hover:bg-bg-card hover:text-text-primary"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>

        <div className="flex flex-1 items-center justify-center overflow-auto bg-bg-card/40 p-4 sm:p-6">
          <img
            src={url}
            alt={`Pratinjau penuh poster ${judulEvent} rasio ${rasio}`}
            className="max-h-[64dvh] w-auto rounded-xl border border-border-default object-contain shadow-lg"
          />
        </div>

        <div className="flex flex-col gap-2.5 border-t border-border-default bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div
            role="group"
            aria-label="Pilih rasio poster"
            className="flex w-full items-center gap-1 rounded-xl bg-bg-card/85 p-1 sm:inline-flex sm:w-auto"
          >
            {(['4:5', '9:16'] as const).map((r) => {
              const aktif = rasio === r
              const tersedia = Boolean(r === '4:5' ? gambar.r45 : gambar.r916)
              return (
                <button
                  key={r}
                  type="button"
                  disabled={!tersedia}
                  aria-pressed={aktif}
                  onClick={() => onGantiRasio(r)}
                  className={cn(
                    'h-9 flex-1 cursor-pointer rounded-lg px-3 text-xs font-medium whitespace-nowrap transition-all duration-200 ease-lembut disabled:pointer-events-none disabled:opacity-45 sm:flex-initial',
                    aktif
                      ? 'bg-white font-semibold text-text-primary shadow-xs'
                      : 'text-text-secondary hover:text-text-primary',
                  )}
                >
                  {r === '4:5' ? 'Feed 4:5' : 'Story 9:16'}
                </button>
              )
            })}
          </div>

          <Button
            type="button"
            variant={baruTerunduh ? 'secondary' : 'primary'}
            loading={sedangUnduh}
            disabled={sedangUnduh}
            onClick={() => onUnduh(rasio, url)}
            className={cn(
              'h-10 w-full px-4 sm:w-auto',
              baruTerunduh && 'border-success/50 bg-success-bg text-success hover:bg-success-bg',
            )}
          >
            {!sedangUnduh &&
              (baruTerunduh ? (
                <>
                  <Check className="size-4" aria-hidden />
                  Terunduh
                </>
              ) : (
                <>
                  <Download className="size-4" aria-hidden />
                  Unduh {rasio} (PNG)
                </>
              ))}
            {sedangUnduh && 'Menyiapkan PNG...'}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export default function Promosi() {
  const [searchParams, setSearchParams] = useSearchParams()
  const eventParam = searchParams.get('event') ?? ''
  const events = useAsync(adminDaftarEvents, [])
  const daftar = events.state.status === 'success' ? events.state.data : []
  const event = daftar.find((e) => e.id === eventParam) ?? daftar[0]

  const draftRiwayat = useAsync(() => (event ? ambilDraftTerbaru(event.id) : Promise.resolve(null)), [event?.id])
  const [draft, setDraft] = useState<DraftTerkait | null>(null)
  const [suntingan, setSuntingan] = useState<{ draftId: string; teks: string } | null>(null)
  const [proses, setProses] = useState<'diam' | 'generate' | 'gambar' | 'simpan'>('diam')
  const [mengunduh, setMengunduh] = useState<RasioPoster | null>(null)
  const [terunduh, setTerunduh] = useState<RasioPoster | null>(null)
  const [tersalin, setTersalin] = useState(false)
  const [tersimpan, setTersimpan] = useState(false)
  const [pratinjau, setPratinjau] = useState<RasioPoster | null>(null)
  const [galat, setGalat] = useState<string | null>(null)

  const timerSalinRef = useRef<number | null>(null)
  const timerUnduhRef = useRef<number | null>(null)
  const timerSimpanRef = useRef<number | null>(null)
  const captionRef = useRef<HTMLTextAreaElement | null>(null)
  const selectEventId = useId()
  const captionId = useId()
  const captionGalatId = useId()

  useEffect(() => {
    return () => {
      if (timerSalinRef.current) window.clearTimeout(timerSalinRef.current)
      if (timerUnduhRef.current) window.clearTimeout(timerUnduhRef.current)
      if (timerSimpanRef.current) window.clearTimeout(timerSimpanRef.current)
    }
  }, [])

  // Utamakan draf hasil generate/edit sesi ini; bila belum ada dan BE punya riwayat tersimpan, tampilkan riwayat terbaru.
  const draftDariRiwayat =
    event && draftRiwayat.state.status === 'success' && draftRiwayat.state.data
      ? { ...draftRiwayat.state.data, eventId: event.id }
      : null
  const draftAktif = draft && event && draft.eventId === event.id ? draft : draftDariRiwayat
  const caption = draftAktif
    ? suntingan && suntingan.draftId === draftAktif.draftId
      ? suntingan.teks
      : draftAktif.caption
    : ''

  function gantiEvent(idBaru: string) {
    setSearchParams({ event: idBaru }, { replace: true })
    setDraft(null)
    setSuntingan(null)
    setGalat(null)
    setTersalin(false)
    setTersimpan(false)
    setTerunduh(null)
    setPratinjau(null)
  }

  async function generate() {
    if (!event) return
    setProses('generate')
    setGalat(null)
    setTersalin(false)
    setTersimpan(false)
    setTerunduh(null)
    setPratinjau(null)
    try {
      const d = await generatePromo(event)
      setDraft({ ...d, eventId: event.id })
      setSuntingan(null)
    } catch (e) {
      setGalat(`Draft belum bisa dibuat. ${pesan(e)}`)
    }
    setProses('diam')
  }

  async function simpanCaption() {
    if (!draftAktif) return
    if (!caption.trim()) {
      setTersimpan(false)
      captionRef.current?.focus()
      return
    }
    setProses('simpan')
    setGalat(null)
    try {
      const captionFinal = await simpanCaptionPromo(draftAktif.draftId, caption.trim())
      setDraft({ ...draftAktif, caption: captionFinal })
      setSuntingan(null)
      setTersimpan(true)
      if (timerSimpanRef.current) window.clearTimeout(timerSimpanRef.current)
      timerSimpanRef.current = window.setTimeout(() => setTersimpan(false), 2500)
    } catch (e) {
      setGalat(`Suntingan caption belum bisa disimpan. ${pesan(e)}`)
    }
    setProses('diam')
  }

  async function muatGambar() {
    if (!event || !draftAktif) return
    setProses('gambar')
    setGalat(null)
    try {
      const rasioGagal: RasioPoster[] = []
      if (!draftAktif.gambar.r45) rasioGagal.push('4:5')
      if (!draftAktif.gambar.r916) rasioGagal.push('9:16')
      const gambar = await ulangiGambar(event, draftAktif.draftId, rasioGagal)
      setDraft({ ...draftAktif, gambar })
    } catch (e) {
      setGalat(`Gambar belum bisa dibuat. ${pesan(e)}`)
    }
    setProses('diam')
  }

  async function salin() {
    setGalat(null)
    try {
      await navigator.clipboard.writeText(caption)
      setTersalin(true)
      if (timerSalinRef.current) window.clearTimeout(timerSalinRef.current)
      timerSalinRef.current = window.setTimeout(() => setTersalin(false), 2000)
    } catch {
      setGalat('Caption tidak bisa disalin otomatis. Blok teks pada kolom lalu salin manual.')
    }
  }

  async function unduh(rasio: RasioPoster, url: string) {
    setGalat(null)
    setMengunduh(rasio)
    try {
      const nama = `${event?.id ?? 'event'}-${rasio.replace(':', 'x')}.png`
      await unduhPng(
        url,
        nama,
        draftAktif
          ? async () => {
              const urlBaru = await segarkanTautanGambar(draftAktif.draftId, rasio)
              if (urlBaru) {
                setDraft({
                  ...draftAktif,
                  gambar: {
                    ...draftAktif.gambar,
                    ...(rasio === '4:5' ? { r45: urlBaru } : { r916: urlBaru }),
                  },
                })
              }
              return urlBaru
            }
          : undefined,
      )
      setTerunduh(rasio)
      if (timerUnduhRef.current) window.clearTimeout(timerUnduhRef.current)
      timerUnduhRef.current = window.setTimeout(() => setTerunduh(null), 2000)
    } catch (e) {
      setGalat(pesan(e))
    }
    setMengunduh(null)
  }

  const sibuk = proses !== 'diam'
  const captionKosong = Boolean(draftAktif && !caption.trim())
  const persenCaption = Math.min(100, Math.round((caption.length / MAKS_CAPTION) * 100))
  const jumlahKata = caption.trim() ? caption.trim().split(/\s+/).length : 0
  const captionBerubah = Boolean(draftAktif && caption !== draftAktif.caption)
  const warnaBarCaption = persenCaption >= 95 ? 'bg-error' : persenCaption >= 80 ? 'bg-warning' : 'bg-accent'
  const adaGambar = Boolean(draftAktif && (draftAktif.gambar.r45 || draftAktif.gambar.r916))
  const gambarParsialGagal = Boolean(draftAktif && adaGambar && (!draftAktif.gambar.r45 || !draftAktif.gambar.r916))

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="font-heading text-2xl font-bold tracking-tight md:text-3xl">Generator Konten Promosi AI</h1>
        <p className="text-sm text-text-secondary">
          Susun draf poster Instagram (4:5 &amp; 9:16) dan caption promosi otomatis dari detail event Javara.
        </p>
      </header>

      {/* Alert wajib WBS — dipertahankan utuh agar admin selalu meninjau hasil AI sebelum publikasi */}
      <Alert gaya="warning" judul="Draft AI — wajib ditinjau">
        Periksa akurasi tanggal, lokasi Kemang/mitra, nama kolaborator, dan kesesuaian brand sebelum disalin atau
        diunduh.
      </Alert>

      {events.state.status === 'loading' && (
        <KerangkaMuat label="Memuat daftar event">
          <Card className="bg-white p-5">
            <div className="grid items-end gap-4 lg:grid-cols-[1fr_auto]">
              <div className="space-y-2">
                <Skeleton className="h-3.5 w-32" />
                <Skeleton className="h-11 w-full rounded-md" />
              </div>
              <Skeleton className="h-11 w-full rounded-md lg:w-60" />
            </div>
            <div className="mt-4 flex flex-wrap gap-3 border-t border-border-default/60 pt-3.5">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-4 w-44" />
              <Skeleton className="h-4 w-48" />
            </div>
          </Card>
        </KerangkaMuat>
      )}

      {events.state.status === 'error' && (
        <div className="space-y-3">
          <Alert gaya="error" judul="Daftar event belum bisa dimuat">
            {events.state.pesan}
          </Alert>
          <Button variant="secondary" onClick={events.ulangi}>
            Coba lagi
          </Button>
        </div>
      )}

      {events.state.status === 'success' && daftar.length === 0 && (
        <Alert gaya="info" judul="Belum ada event">
          Buat event lebih dulu di menu Kelola Event.
        </Alert>
      )}

      {event && (
        <>
          {/* Studio Control Bar: pemilih event shadcn + tombol Generate + ringkasan mini event */}
          <Card className="overflow-hidden bg-white">
            <CardContent className="p-0">
              <div className="grid items-end gap-4 p-4 sm:p-5 lg:grid-cols-[1fr_auto]">
                <div className="space-y-1.5">
                  <label htmlFor={selectEventId} className="block text-xs font-medium text-text-secondary">
                    Event Sumber Data
                  </label>
                  <PemilihEvent
                    id={selectEventId}
                    daftar={daftar}
                    nilai={event.id}
                    onUbah={gantiEvent}
                    disabled={sibuk}
                    className="bg-bg-page/55"
                  />
                </div>

                <Button
                  type="button"
                  variant="highlight"
                  loading={proses === 'generate'}
                  disabled={sibuk}
                  onClick={generate}
                  className="h-11 w-full px-5 whitespace-nowrap lg:w-auto"
                >
                  {proses !== 'generate' &&
                    (draftAktif ? (
                      <RefreshCw className="size-4" aria-hidden />
                    ) : (
                      <Sparkles className="size-4" aria-hidden />
                    ))}
                  {proses === 'generate'
                    ? 'Membuat draft...'
                    : draftAktif
                      ? 'Generate Ulang'
                      : 'Generate Caption & Gambar'}
                </Button>
              </div>

              {/* Strip ringkasan mini event terpilih */}
              <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-t border-border-default/70 bg-bg-page/60 px-4 py-3 text-xs text-text-secondary sm:px-5">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                  <Badge gaya={event.status === 'aktif' ? 'success' : 'info'} className="gap-1.5">
                    <span
                      aria-hidden
                      className={cn('size-1.5 rounded-full', event.status === 'aktif' ? 'bg-success' : 'bg-info')}
                    />
                    {event.status === 'aktif' ? 'Aktif' : 'Draft'}
                  </Badge>
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="size-3.5 shrink-0 text-primary/80" aria-hidden />
                    {formatTanggal(event.tanggal)} · {event.jam}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="size-3.5 shrink-0 text-primary/80" aria-hidden />
                    {event.tempatNama}
                  </span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Users className="size-3.5 shrink-0 text-primary/80" aria-hidden />
                    {event.terdaftar}/{event.kuota} peserta
                  </span>
                </div>

                <span className="inline-flex items-center gap-1.5 text-[11px] text-text-secondary">
                  <Cpu className="size-3.5 shrink-0" aria-hidden />
                  Model routing: Gemini (utama) → Claude (cadangan)
                </span>
              </div>
            </CardContent>
          </Card>

          {galat && (
            <Alert gaya="error" judul="Terjadi kendala">
              {galat}
            </Alert>
          )}

          {/* Status Loading Generasi AI */}
          {proses === 'generate' && (
            <KerangkaMuat label="Membuat draft promosi" className="grid gap-6 xl:grid-cols-[1.15fr_1fr] xl:items-start">
              <Card className="bg-white p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="space-y-1.5">
                    <Skeleton className="h-5 w-44" />
                    <Skeleton className="h-3.5 w-60 max-w-full" />
                  </div>
                  <Skeleton className="h-6 w-28 rounded-full" />
                </div>
                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2.5">
                    <Skeleton className="aspect-[4/5] w-full rounded-xl" />
                    <Skeleton className="h-11 w-full rounded-md" />
                  </div>
                  <div className="space-y-2.5">
                    <Skeleton className="aspect-[9/16] w-full rounded-xl" />
                    <Skeleton className="h-11 w-full rounded-md" />
                  </div>
                </div>
              </Card>

              <Card className="bg-white p-5">
                <div className="space-y-1.5">
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-3.5 w-56 max-w-full" />
                </div>
                <div className="mt-5 rounded-lg border border-border-default p-3.5">
                  <KerangkaBaris baris={7} />
                </div>
                <Skeleton className="mt-3 h-2 w-full rounded-full" />
                <div className="mt-4 flex gap-2">
                  <Skeleton className="h-11 w-36 rounded-md" />
                  <Skeleton className="h-11 w-36 rounded-md" />
                </div>
              </Card>
            </KerangkaMuat>
          )}

          {/* Empty / Ready State sebelum Generate */}
          {!draftAktif && proses !== 'generate' && (
            <Card className="bg-white">
              <CardContent className="flex flex-col items-center gap-4 px-6 py-12 text-center">
                <span
                  aria-hidden
                  className="grid size-13 place-items-center rounded-2xl bg-highlight/10 text-highlight"
                >
                  <Sparkles className="size-6" />
                </span>
                <div className="max-w-lg space-y-1.5">
                  <h2 className="font-heading text-xl font-bold">Belum ada draft untuk event ini</h2>
                  <p className="text-sm leading-relaxed text-text-secondary">
                    Tekan <b>Generate Caption &amp; Gambar</b> untuk menyiapkan paket promosi siap tinjau bagi{' '}
                    <span className="font-medium text-text-primary">{event.judul}</span>.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <Badge gaya="neutral" className="gap-1.5">
                    <ImageIcon className="size-3" aria-hidden />
                    Poster Feed 4:5
                  </Badge>
                  <Badge gaya="neutral" className="gap-1.5">
                    <ImageIcon className="size-3" aria-hidden />
                    Poster Story 9:16
                  </Badge>
                  <Badge gaya="neutral" className="gap-1.5">
                    <FileText className="size-3" aria-hidden />
                    Caption Instagram
                  </Badge>
                </div>
                <Button type="button" variant="secondary" onClick={generate} className="mt-1">
                  <Sparkles className="size-4" aria-hidden />
                  Generate Caption &amp; Gambar
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Studio 2 Kolom: Pratinjau Poster Interaktif + Panel Sunting Caption */}
          {draftAktif && proses !== 'generate' && (
            <div className="grid animate-muncul-lembut gap-6 xl:grid-cols-[1.15fr_1fr] xl:items-start">
              {/* Kolom Kiri: Pratinjau Poster 4:5 & 9:16 */}
              <Card className="bg-white" aria-label="Pratinjau poster">
                <CardHeader className="gap-2 border-b border-border-default/70 pb-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <CardTitle className="flex items-center gap-2">
                        <span className="grid size-7 place-items-center rounded-lg bg-primary/10 text-primary">
                          <ImageIcon className="size-4" aria-hidden />
                        </span>
                        Pratinjau Poster
                      </CardTitle>
                      <CardDescription className="text-xs">
                        Klik poster untuk memeriksa detail ukuran penuh sebelum mengunduh PNG.
                      </CardDescription>
                    </div>
                    <Badge gaya="neutral" className="gap-1.5 tabular-nums">
                      <Clock className="size-3" aria-hidden />
                      Tautan berlaku {draftAktif.berlakuMenit} menit
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4 pt-5">
                  {adaGambar ? (
                    <>
                      <div className="grid items-start gap-5 sm:grid-cols-2">
                        {draftAktif.gambar.r45 ? (
                          <KartuPoster
                            rasio="4:5"
                            labelFormat="Feed Instagram"
                            url={draftAktif.gambar.r45}
                            kelasRasio="aspect-[4/5]"
                            judulEvent={event.judul}
                            mengunduh={mengunduh === '4:5'}
                            terunduh={terunduh === '4:5'}
                            onPerbesar={() => setPratinjau('4:5')}
                            onUnduh={() => unduh('4:5', draftAktif.gambar.r45!)}
                          />
                        ) : (
                          <div className="flex aspect-[4/5] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-error/40 bg-error-bg/40 p-4 text-center">
                            <p className="text-sm font-semibold text-error">Poster 4:5 gagal dibuat</p>
                            <p className="text-xs text-text-secondary">Caption dan poster lainnya tetap tersimpan.</p>
                          </div>
                        )}
                        {draftAktif.gambar.r916 ? (
                          <KartuPoster
                            rasio="9:16"
                            labelFormat="Story & Reels"
                            url={draftAktif.gambar.r916}
                            kelasRasio="aspect-[9/16]"
                            judulEvent={event.judul}
                            mengunduh={mengunduh === '9:16'}
                            terunduh={terunduh === '9:16'}
                            onPerbesar={() => setPratinjau('9:16')}
                            onUnduh={() => unduh('9:16', draftAktif.gambar.r916!)}
                          />
                        ) : (
                          <div className="flex aspect-[9/16] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-error/40 bg-error-bg/40 p-4 text-center">
                            <p className="text-sm font-semibold text-error">Poster 9:16 gagal dibuat</p>
                            <p className="text-xs text-text-secondary">Caption dan poster lainnya tetap tersimpan.</p>
                          </div>
                        )}
                      </div>
                      {gambarParsialGagal && (
                        <Button
                          type="button"
                          variant="secondary"
                          loading={proses === 'gambar'}
                          disabled={sibuk}
                          onClick={muatGambar}
                        >
                          {proses !== 'gambar' && <RefreshCw className="size-4" aria-hidden />}
                          {proses === 'gambar' ? 'Membuat ulang gambar...' : 'Ulangi Gambar yang Gagal'}
                        </Button>
                      )}
                    </>
                  ) : (
                    <div className="space-y-4">
                      <Alert gaya="error" judul="Gambar gagal dibuat">
                        Caption tetap tersimpan. Coba buat ulang gambarnya.
                      </Alert>
                      <Button
                        type="button"
                        variant="secondary"
                        loading={proses === 'gambar'}
                        disabled={sibuk}
                        onClick={muatGambar}
                      >
                        {proses !== 'gambar' && <RefreshCw className="size-4" aria-hidden />}
                        {proses === 'gambar' ? 'Membuat gambar...' : 'Ulangi Gambar'}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Kolom Kanan: Sunting Caption Promosi */}
              <Card className="bg-white" aria-label="Sunting caption">
                <CardHeader className="gap-2 border-b border-border-default/70 pb-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <CardTitle className="flex items-center gap-2">
                        <span className="grid size-7 place-items-center rounded-lg bg-accent/15 text-accent">
                          <FileText className="size-4" aria-hidden />
                        </span>
                        Sunting Caption Promosi
                      </CardTitle>
                      <CardDescription className="text-xs">
                        Sesuaikan gaya bahasa, tagar, atau tautan pendaftaran sebelum dibagikan.
                      </CardDescription>
                    </div>
                    <Badge gaya="info" className="gap-1.5">
                      <Cpu className="size-3" aria-hidden />
                      Model: {draftAktif.model}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4 pt-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor={captionId} className="text-sm font-semibold text-text-primary">
                        Caption Instagram
                      </label>
                      {captionBerubah && (
                        <button
                          type="button"
                          onClick={() => setSuntingan(null)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-primary transition-colors hover:bg-bg-card"
                        >
                          <RotateCcw className="size-3" aria-hidden />
                          Reset ke draf AI
                        </button>
                      )}
                    </div>

                    <div>
                      <textarea
                        ref={captionRef}
                        id={captionId}
                        value={caption}
                        required
                        aria-invalid={captionKosong ? 'true' : 'false'}
                        aria-describedby={captionKosong ? captionGalatId : undefined}
                        onChange={(e) => {
                          setSuntingan({ draftId: draftAktif.draftId, teks: e.target.value })
                          if (tersimpan) setTersimpan(false)
                          if (tersalin) setTersalin(false)
                        }}
                        maxLength={MAKS_CAPTION}
                        rows={8}
                        className={cn(
                          'block min-h-48 w-full resize-y rounded-lg border px-3.5 py-3 text-sm leading-relaxed text-text-primary transition-colors placeholder:text-text-secondary/75 focus:bg-white focus:ring-2 focus:outline-none',
                          captionKosong
                            ? 'border-error bg-error-bg/25 focus:border-error focus:ring-error/20'
                            : 'border-border-default bg-bg-page/60 focus:border-primary focus:ring-primary/15',
                        )}
                      />

                      <div id={captionGalatId} aria-live="polite">
                        {captionKosong && (
                          <p className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-error">
                            <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                            <span>Caption tidak boleh kosong. Isi teks promosi atau klik Reset ke draf AI.</span>
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Progress bar kapasitas karakter Instagram (0 / 2.200) */}
                    <div className="space-y-1.5 pt-0.5">
                      <div className="flex items-center justify-between text-xs text-text-secondary">
                        <span className="tabular-nums">{jumlahKata} kata</span>
                        <span
                          className={cn(
                            'font-medium tabular-nums',
                            persenCaption >= 95
                              ? 'text-error'
                              : persenCaption >= 80
                                ? 'text-warning'
                                : 'text-text-secondary',
                          )}
                        >
                          {caption.length.toLocaleString('id-ID')} / {MAKS_CAPTION.toLocaleString('id-ID')} karakter
                        </span>
                      </div>
                      <Progress
                        value={persenCaption}
                        className="h-1.5"
                        indicatorClassName={warnaBarCaption}
                        aria-label={`Kapasitas caption ${persenCaption}% dari ${MAKS_CAPTION} karakter`}
                      />
                    </div>
                  </div>

                  {/* Tombol aksi ramah mobile & desktop */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {captionBerubah && (
                      <Button
                        type="button"
                        variant="highlight"
                        loading={proses === 'simpan'}
                        disabled={sibuk}
                        onClick={simpanCaption}
                        className="flex-1 whitespace-nowrap sm:flex-initial"
                      >
                        {proses !== 'simpan' && <Save className="size-4" aria-hidden />}
                        {proses === 'simpan' ? 'Menyimpan...' : 'Simpan Suntingan'}
                      </Button>
                    )}
                    <Button
                      type="button"
                      onClick={salin}
                      disabled={!caption.trim()}
                      className={cn(
                        'flex-1 whitespace-nowrap sm:flex-initial',
                        tersalin && 'bg-success hover:bg-success/90 active:bg-success/85',
                      )}
                    >
                      {tersalin ? (
                        <>
                          <Check className="size-4" aria-hidden />
                          Tersalin
                        </>
                      ) : (
                        <>
                          <Copy className="size-4" aria-hidden />
                          Salin Caption
                        </>
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={generate}
                      disabled={sibuk}
                      className="flex-1 whitespace-nowrap sm:flex-initial"
                    >
                      <RefreshCw className="size-4" aria-hidden />
                      Generate Ulang
                    </Button>
                  </div>

                  <div aria-live="polite" className="min-h-5">
                    {tersimpan && (
                      <p className="animate-muncul-lembut text-xs font-medium text-success">
                        Suntingan caption tersimpan pada draf promosi.
                      </p>
                    )}
                    {tersalin && !tersimpan && (
                      <p className="animate-muncul-lembut text-xs font-medium text-success">
                        Caption tersalin ke papan klip. Pastikan sudah ditinjau sebelum diposting.
                      </p>
                    )}
                  </div>

                  <p className="border-t border-border-default/60 pt-3 text-xs leading-relaxed text-text-secondary">
                    Tersimpan di riwayat draft AI. Generate ulang membuat draft baru tanpa menghapus versi lama; jika
                    upload gambar gagal, caption tetap tersimpan dan tombol Ulangi Gambar muncul.
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
        </>
      )}

      {/* Modal Lightbox Pratinjau Penuh Poster */}
      <LightboxPoster
        rasio={pratinjau}
        judulEvent={event?.judul ?? ''}
        gambar={draftAktif ? draftAktif.gambar : null}
        mengunduh={mengunduh}
        terunduh={terunduh}
        onTutup={() => setPratinjau(null)}
        onGantiRasio={setPratinjau}
        onUnduh={unduh}
      />
    </div>
  )
}
