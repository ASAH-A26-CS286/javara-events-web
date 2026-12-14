import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  CalendarDays,
  Check,
  Clock,
  Download,
  Mail,
  MapPin,
  Phone,
  Search,
  Send,
  Sparkles,
  Undo2,
  UserCheck,
  Users,
  X,
} from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Paginasi } from '@/components/ui/pagination'
import { KerangkaMuat, Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useAsync } from '@/hooks/useAsync'
import { usePaginasi } from '@/hooks/usePaginasi'
import { pesanGalat } from '@/lib/api'
import { gulirBilaTerlewat } from '@/lib/gulir'
import { adminDaftarEvents } from '@/lib/events'
import { ambilPendaftar, tandaiHadir, type Pendaftar } from '@/lib/pendaftar'
import { hpRe } from '@/lib/registrasi'
import { formatTanggal, inisial } from '@/lib/types'
import { cn } from '@/lib/utils'

type FilterHadir = 'semua' | 'belum' | 'hadir'

/** Jumlah baris per halaman tabel pendaftar. */
const PENDAFTAR_PER_HALAMAN = 10

const gayaTelegram: Record<
  Pendaftar['telegram'],
  { label: string; gaya: 'info' | 'warning' | 'neutral'; titik?: string }
> = {
  tertaut: { label: 'Tertaut', gaya: 'info', titik: 'bg-info' },
  menunggu: { label: 'Menunggu', gaya: 'warning', titik: 'bg-warning' },
  tidak: { label: 'Tidak opt-in', gaya: 'neutral' },
}

function selCsv(nilai: string): string {
  // Cegah formula injection di Excel/Sheets sekaligus pastikan kutip ganda lolos RFC 4180.
  const aman = /^[=+\-@\t\r]/.test(nilai) ? `'${nilai}` : nilai
  return `"${aman.replace(/"/g, '""')}"`
}

// Nomor HP ditulis dalam format lokal berspasi (0859 2319 045) agar Excel membacanya sebagai teks:
// tanpa spasi Excel menganggapnya angka dan membuang 0 di depan, sedangkan awalan +62 terkena pelindung formula.
// Kontak lain (email, nomor di luar pola) dibiarkan apa adanya.
function kontakCsv(kontak: string): string {
  const bersih = kontak.trim().replace(/[\s-]/g, '')
  if (!hpRe.test(bersih)) return kontak
  const lokal = bersih.replace(/^(?:\+62|62)/, '0')
  return [lokal.slice(0, 4), lokal.slice(4, 8), lokal.slice(8)].filter(Boolean).join(' ')
}

function eksporCsv(namaBerkas: string, baris: Pendaftar[]) {
  const header = ['No', 'Nama', 'Kontak', 'Status Telegram', 'Status Kehadiran'].map(selCsv).join(',')
  const isi = baris.map((p, i) =>
    [String(i + 1), p.nama, kontakCsv(p.kontak), gayaTelegram[p.telegram].label, p.hadir ? 'Sudah Hadir' : 'Terdaftar']
      .map(selCsv)
      .join(','),
  )
  // UTF-8 BOM agar karakter Indonesia terbaca rapi langsung saat dibuka di Microsoft Excel.
  const blob = new Blob(['\uFEFF' + [header, ...isi].join('\r\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = namaBerkas
  a.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function BadgeTelegram({ status }: { status: Pendaftar['telegram'] }) {
  const item = gayaTelegram[status]
  return (
    <Badge gaya={item.gaya} className="gap-1.5">
      {item.titik && <span aria-hidden className={cn('size-1.5 rounded-full', item.titik)} />}
      {item.label}
    </Badge>
  )
}

function BadgeKehadiran({ hadir }: { hadir: boolean }) {
  return (
    <Badge gaya={hadir ? 'success' : 'neutral'} className="gap-1.5">
      {hadir ? (
        <Check className="size-3" aria-hidden />
      ) : (
        <span aria-hidden className="size-1.5 rounded-full bg-text-secondary/60" />
      )}
      {hadir ? 'Sudah Hadir' : 'Terdaftar'}
    </Badge>
  )
}

export default function PendaftarPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const eventParam = searchParams.get('event') ?? ''
  const events = useAsync(adminDaftarEvents, [])
  const daftarEvent = events.state.status === 'success' ? events.state.data : []
  const event = daftarEvent.find((e) => e.id === eventParam) ?? daftarEvent[0]

  const pendaftar = useAsync<Pendaftar[]>(
    () => (event ? ambilPendaftar(event.id, event.terdaftar) : Promise.resolve([])),
    [event?.id],
  )

  // Simpan override status hadir per kombinasi event+peserta agar pindah event aman tanpa perlu setState di useEffect.
  const [ubahan, setUbahan] = useState<Record<string, boolean>>({})
  const [sibuk, setSibuk] = useState<string | null>(null)
  const [galat, setGalat] = useState<string | null>(null)
  const [infoCheckIn, setInfoCheckIn] = useState<{ pesan: string; hadir: boolean } | null>(null)
  const [terunduhCsv, setTerunduhCsv] = useState(false)
  const [cari, setCari] = useState('')
  const [filterHadir, setFilterHadir] = useState<FilterHadir>('semua')
  const timerInfoRef = useRef<number | null>(null)
  const timerCsvRef = useRef<number | null>(null)
  const awalDaftarRef = useRef<HTMLDivElement>(null)
  const selectEventId = useId()

  useEffect(() => {
    return () => {
      if (timerInfoRef.current) window.clearTimeout(timerInfoRef.current)
      if (timerCsvRef.current) window.clearTimeout(timerCsvRef.current)
    }
  }, [])

  function gantiEvent(idBaru: string) {
    setSearchParams({ event: idBaru }, { replace: true })
    setCari('')
    setFilterHadir('semua')
    setGalat(null)
    setInfoCheckIn(null)
    setTerunduhCsv(false)
  }

  const semua = useMemo(
    () =>
      pendaftar.state.status === 'success' && event
        ? pendaftar.state.data.map((p) => {
            const kunci = `${event.id}::${p.id}`
            return { ...p, hadir: ubahan[kunci] ?? p.hadir }
          })
        : [],
    [pendaftar.state, ubahan, event],
  )

  const ringkasan = useMemo(() => {
    const hadir = semua.filter((p) => p.hadir).length
    const belum = semua.length - hadir
    const persenHadir = semua.length > 0 ? Math.round((hadir / semua.length) * 100) : 0
    const telegramTertaut = semua.filter((p) => p.telegram === 'tertaut').length
    const telegramMenunggu = semua.filter((p) => p.telegram === 'menunggu').length
    return { total: semua.length, hadir, belum, persenHadir, telegramTertaut, telegramMenunggu }
  }, [semua])

  const tampil = useMemo(() => {
    const q = cari.trim().toLowerCase()
    return semua.filter((p) => {
      if (filterHadir === 'hadir' && !p.hadir) return false
      if (filterHadir === 'belum' && p.hadir) return false
      if (!q) return true
      return (p.nama + ' ' + p.kontak).toLowerCase().includes(q)
    })
  }, [semua, cari, filterHadir])

  // Halaman kembali ke 1 hanya saat event, filter, atau kata kunci berubah. Check-in tidak memindah halaman
  // walaupun `tampil` dibuat ulang; bila baris terakhir hilang dari filter "Belum Hadir", halaman dijepit otomatis.
  const halamanPendaftar = usePaginasi(
    tampil,
    PENDAFTAR_PER_HALAMAN,
    `${event?.id ?? ''}|${filterHadir}|${cari.trim().toLowerCase()}`,
  )

  async function ubahHadir(p: Pendaftar & { hadir: boolean }) {
    if (!event) return
    const statusBaru = !p.hadir
    setSibuk(p.id)
    setGalat(null)
    try {
      await tandaiHadir(event.id, p.id, statusBaru)
      setUbahan((u) => ({ ...u, [`${event.id}::${p.id}`]: statusBaru }))
      setInfoCheckIn({
        pesan: statusBaru ? `${p.nama} ditandai hadir.` : `Status hadir ${p.nama} dibatalkan.`,
        hadir: statusBaru,
      })
      if (timerInfoRef.current) window.clearTimeout(timerInfoRef.current)
      timerInfoRef.current = window.setTimeout(() => setInfoCheckIn(null), 3200)
    } catch (err) {
      setGalat(
        `Kehadiran ${p.nama} belum tersimpan. ${err instanceof Error && !('isAxiosError' in err) ? err.message : pesanGalat(err)}`,
      )
    }
    setSibuk(null)
  }

  function unduhCsv() {
    if (!event || tampil.length === 0) return
    const sufiks = filterHadir === 'semua' ? '' : `-${filterHadir}`
    eksporCsv(`pendaftar-${event.id}${sufiks}.csv`, tampil)
    setTerunduhCsv(true)
    const labelFilter = filterHadir === 'hadir' ? ' (Sudah Hadir)' : filterHadir === 'belum' ? ' (Belum Hadir)' : ''
    setInfoCheckIn({
      pesan: `${tampil.length} pendaftar${labelFilter} diekspor ke CSV.`,
      hadir: true,
    })
    if (timerCsvRef.current) window.clearTimeout(timerCsvRef.current)
    timerCsvRef.current = window.setTimeout(() => setTerunduhCsv(false), 2000)
    if (timerInfoRef.current) window.clearTimeout(timerInfoRef.current)
    timerInfoRef.current = window.setTimeout(() => setInfoCheckIn(null), 3200)
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-bold tracking-tight md:text-3xl">Pendaftar &amp; Hadir</h1>
          <p className="text-sm text-text-secondary">
            Pilih event, cari nama atau kontak peserta, lalu tandai kehadiran langsung saat check-in.
          </p>
        </div>

        {events.state.status === 'loading' && (
          <div className="w-full space-y-1.5 lg:w-80">
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="h-11 w-full rounded-md" />
          </div>
        )}

        {event && (
          <div className="w-full space-y-1.5 lg:w-80">
            <label htmlFor={selectEventId} className="block text-xs font-medium text-text-secondary">
              Event Aktif
            </label>
            <Select value={event.id} onValueChange={gantiEvent}>
              <SelectTrigger id={selectEventId} className="bg-white">
                <SelectValue placeholder="Pilih event" />
              </SelectTrigger>
              <SelectContent>
                {daftarEvent.map((e) => (
                  <SelectItem key={e.id} value={e.id}>
                    {e.judul}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </header>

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

      {events.state.status === 'success' && daftarEvent.length === 0 && (
        <Alert gaya="info" judul="Belum ada event">
          Buat event lebih dulu di menu Kelola Event.
        </Alert>
      )}

      {event && (
        <>
          {/* 4 Kartu KPI kehadiran (sejajar 1 baris di desktop, konsisten dengan KelolaEvent) */}
          {pendaftar.state.status === 'loading' ? (
            <KerangkaMuat label="Memuat ringkasan kehadiran" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <Card key={i} className="bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <Skeleton className="h-3.5 w-20" />
                    <Skeleton className="size-8 rounded-lg" />
                  </div>
                  <Skeleton className="mt-3 h-7 w-16" />
                  <Skeleton className="mt-1.5 h-3 w-28" />
                </Card>
              ))}
            </KerangkaMuat>
          ) : (
            pendaftar.state.status === 'success' && (
              <section aria-label="Ringkasan kehadiran" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <Card className="kartu-sorot bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-text-secondary">Total Terdaftar</p>
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                      <Users className="size-4" aria-hidden />
                    </span>
                  </div>
                  <p className="mt-2 font-heading text-2xl font-bold tabular-nums md:text-3xl">{ringkasan.total}</p>
                  <p className="mt-0.5 text-xs text-text-secondary">Dari kuota {event.kuota} kursi</p>
                </Card>

                <Card className="kartu-sorot bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-text-secondary">Sudah Hadir</p>
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-success-bg text-success">
                      <UserCheck className="size-4" aria-hidden />
                    </span>
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <p className="font-heading text-2xl font-bold tabular-nums md:text-3xl">{ringkasan.hadir}</p>
                    <span className="text-xs font-semibold text-success tabular-nums">{ringkasan.persenHadir}%</span>
                  </div>
                  <Progress
                    value={ringkasan.persenHadir}
                    className="mt-2 h-1.5"
                    indicatorClassName="bg-success"
                    aria-label={`${ringkasan.persenHadir}% peserta sudah hadir`}
                  />
                </Card>

                <Card className="kartu-sorot bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-text-secondary">Belum Hadir</p>
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-warning-bg text-warning">
                      <Clock className="size-4" aria-hidden />
                    </span>
                  </div>
                  <p className="mt-2 font-heading text-2xl font-bold tabular-nums md:text-3xl">{ringkasan.belum}</p>
                  <p className="mt-0.5 text-xs text-text-secondary">
                    {ringkasan.belum === 0 && ringkasan.total > 0 ? 'Semua peserta sudah hadir' : 'Menunggu check-in'}
                  </p>
                </Card>

                <Card className="kartu-sorot bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-text-secondary">Telegram Tertaut</p>
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-info-bg text-info">
                      <Send className="size-4" aria-hidden />
                    </span>
                  </div>
                  <p className="mt-2 font-heading text-2xl font-bold tabular-nums md:text-3xl">
                    {ringkasan.telegramTertaut}
                  </p>
                  <p className="mt-0.5 text-xs text-text-secondary">{ringkasan.telegramMenunggu} menunggu penautan</p>
                </Card>
              </section>
            )
          )}

          {galat && (
            <Alert gaya="error" judul="Perubahan belum tersimpan">
              {galat}
            </Alert>
          )}

          {/* Kartu utama Daftar Pendaftar & Check-in */}
          <Card className="bg-white">
            <CardHeader className="gap-4 border-b border-border-default/70 pb-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <CardTitle>{event.judul}</CardTitle>
                  <CardDescription className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="size-3.5" aria-hidden />
                      {formatTanggal(event.tanggal)} · {event.jam}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="size-3.5" aria-hidden />
                      {event.tempatNama}
                    </span>
                  </CardDescription>
                </div>

                {/* Tombol ekspor CSV + notifikasi check-in non-intrusif */}
                <div className="flex flex-wrap items-center gap-2">
                  <div aria-live="polite" className="min-h-7">
                    {infoCheckIn && (
                      <span
                        key={infoCheckIn.pesan}
                        className={cn(
                          'inline-flex animate-muncul-lembut items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium',
                          infoCheckIn.hadir ? 'bg-success-bg text-success' : 'bg-bg-card text-text-primary',
                        )}
                      >
                        {infoCheckIn.hadir ? (
                          <Check className="size-3.5" aria-hidden />
                        ) : (
                          <Undo2 className="size-3.5" aria-hidden />
                        )}
                        {infoCheckIn.pesan}
                      </span>
                    )}
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={tampil.length === 0}
                    onClick={unduhCsv}
                    className={cn(
                      'h-9 rounded-lg px-3 text-xs whitespace-nowrap',
                      terunduhCsv && 'border-success/50 bg-success-bg text-success hover:bg-success-bg',
                    )}
                  >
                    {terunduhCsv ? (
                      <>
                        <Check className="size-3.5" aria-hidden />
                        CSV Terunduh
                      </>
                    ) : (
                      <>
                        <Download className="size-3.5" aria-hidden />
                        Unduh CSV
                      </>
                    )}
                  </Button>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                {/* Filter status kehadiran: memudahkan staf menyaring peserta yang belum check-in */}
                <div
                  role="group"
                  aria-label="Filter status kehadiran"
                  className="flex w-full items-center gap-1 rounded-xl bg-bg-card/85 p-1 sm:inline-flex sm:w-fit"
                >
                  {(
                    [
                      { id: 'semua', label: 'Semua', jumlah: ringkasan.total },
                      { id: 'belum', label: 'Belum Hadir', jumlah: ringkasan.belum },
                      { id: 'hadir', label: 'Sudah Hadir', jumlah: ringkasan.hadir },
                    ] as const
                  ).map((tab) => {
                    const aktifTab = filterHadir === tab.id
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        aria-pressed={aktifTab}
                        onClick={() => setFilterHadir(tab.id)}
                        className={cn(
                          'inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg px-2 text-[11px] font-medium whitespace-nowrap transition-all duration-200 ease-lembut sm:flex-initial sm:gap-1.5 sm:px-3 sm:text-xs',
                          aktifTab
                            ? 'bg-white font-semibold text-text-primary shadow-xs'
                            : 'text-text-secondary hover:text-text-primary',
                        )}
                      >
                        <span>{tab.label}</span>
                        <span
                          className={cn(
                            'rounded-full px-1.5 py-0.5 text-[10px] tabular-nums sm:text-[11px]',
                            aktifTab ? 'bg-bg-card text-primary' : 'bg-bg-page/70 text-text-secondary',
                          )}
                        >
                          {tab.jumlah}
                        </span>
                      </button>
                    )
                  })}
                </div>

                {/* Kolom pencarian cepat saat check-in */}
                <div className="relative w-full sm:max-w-xs">
                  <Search
                    aria-hidden
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-text-secondary"
                  />
                  <input
                    type="search"
                    value={cari}
                    onChange={(e) => setCari(e.target.value)}
                    placeholder="Cari nama, no. HP, atau email..."
                    aria-label="Cari pendaftar"
                    className="h-10 w-full rounded-lg border border-border-default bg-bg-page/60 pr-9 pl-9 text-sm transition-colors placeholder:text-text-secondary/80 focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/15 focus:outline-none"
                  />
                  {cari && (
                    <button
                      type="button"
                      aria-label="Hapus pencarian"
                      onClick={() => setCari('')}
                      className="absolute top-1/2 right-1.5 grid size-7 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-text-secondary hover:bg-bg-card hover:text-text-primary"
                    >
                      <X className="size-3.5" aria-hidden />
                    </button>
                  )}
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-0">
              {pendaftar.state.status === 'loading' && (
                <KerangkaMuat label="Memuat pendaftar" className="divide-y divide-border-default/60 p-5">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="flex flex-wrap items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3">
                        <Skeleton className="size-9 rounded-full" />
                        <div className="space-y-1.5">
                          <Skeleton className="h-4 w-36" />
                          <Skeleton className="h-3 w-44" />
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Skeleton className="h-6 w-24 rounded-full" />
                        <Skeleton className="h-9 w-28 rounded-lg" />
                      </div>
                    </div>
                  ))}
                </KerangkaMuat>
              )}

              {pendaftar.state.status === 'error' && (
                <div className="space-y-3 p-5">
                  <Alert gaya="error" judul="Daftar pendaftar belum bisa dimuat">
                    {pendaftar.state.pesan}
                  </Alert>
                  <Button variant="secondary" onClick={pendaftar.ulangi}>
                    Coba lagi
                  </Button>
                </div>
              )}

              {pendaftar.state.status === 'success' && semua.length === 0 && (
                <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
                  <span aria-hidden className="grid size-12 place-items-center rounded-xl bg-bg-card text-primary">
                    <Users className="size-6" />
                  </span>
                  <div className="space-y-1">
                    <h2 className="font-heading text-lg font-bold">Belum ada pendaftar untuk event ini</h2>
                    <p className="max-w-md text-sm text-text-secondary">
                      Pendaftar akan muncul di sini setelah peserta mengisi form. Bagikan materi promosi agar pendaftar
                      mulai masuk.
                    </p>
                  </div>
                  <Button asChild variant="highlight" className="mt-1">
                    <Link to={`/admin/promosi?event=${encodeURIComponent(event.id)}`}>
                      <Sparkles className="size-4" aria-hidden />
                      Buka Generator Promosi
                    </Link>
                  </Button>
                </div>
              )}

              {pendaftar.state.status === 'success' && semua.length > 0 && tampil.length === 0 && (
                <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
                  <p className="font-heading text-lg font-bold">
                    {filterHadir === 'belum' && !cari.trim()
                      ? 'Semua peserta sudah check-in'
                      : 'Tidak ada pendaftar yang cocok'}
                  </p>
                  <p className="max-w-sm text-sm text-text-secondary">
                    {filterHadir === 'belum' && !cari.trim()
                      ? `Seluruh ${ringkasan.total} pendaftar pada event ini sudah ditandai hadir.`
                      : 'Coba ubah kata kunci pencarian atau pilih tab filter lainnya.'}
                  </p>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setCari('')
                      setFilterHadir('semua')
                    }}
                  >
                    Tampilkan semua pendaftar
                  </Button>
                </div>
              )}

              {tampil.length > 0 && (
                <div ref={awalDaftarRef} className="scroll-mt-4">
                  {/* Desktop: Tabel shadcn bersih dengan sorotan baris hadir */}
                  <div className="hidden md:block">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-bg-card/35 hover:bg-bg-card/35">
                          <TableHead className="pl-5">Peserta</TableHead>
                          <TableHead>Kontak</TableHead>
                          <TableHead>Telegram</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="pr-5 text-right">Aksi Check-in</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {halamanPendaftar.isi.map((p) => {
                          const adalahEmail = p.kontak.includes('@')
                          return (
                            <TableRow
                              key={p.id}
                              className={cn(
                                'transition-colors duration-200 ease-lembut',
                                p.hadir && 'bg-success-bg/30 hover:bg-success-bg/45',
                              )}
                            >
                              <TableCell className="py-3 pl-5">
                                <div className="flex items-center gap-3">
                                  <span
                                    aria-hidden
                                    className={cn(
                                      'grid size-9 shrink-0 place-items-center rounded-full text-xs font-bold transition-colors duration-200 ease-lembut',
                                      p.hadir ? 'bg-success text-text-on-primary' : 'bg-bg-card text-primary',
                                    )}
                                  >
                                    {p.hadir ? <Check className="size-4" /> : inisial(p.nama)}
                                  </span>
                                  <span className="font-semibold text-text-primary">{p.nama}</span>
                                </div>
                              </TableCell>

                              <TableCell className="py-3 text-text-secondary">
                                <span className="inline-flex items-center gap-1.5 text-sm">
                                  {adalahEmail ? (
                                    <Mail className="size-3.5 shrink-0" aria-hidden />
                                  ) : (
                                    <Phone className="size-3.5 shrink-0" aria-hidden />
                                  )}
                                  {p.kontak}
                                </span>
                              </TableCell>

                              <TableCell className="py-3">
                                <BadgeTelegram status={p.telegram} />
                              </TableCell>

                              <TableCell className="py-3">
                                <BadgeKehadiran hadir={p.hadir} />
                              </TableCell>

                              <TableCell className="py-3 pr-5 text-right">
                                <Button
                                  variant={p.hadir ? 'secondary' : 'primary'}
                                  className="h-9 rounded-lg px-3 text-xs"
                                  loading={sibuk === p.id}
                                  disabled={sibuk !== null && sibuk !== p.id}
                                  onClick={() => ubahHadir(p)}
                                >
                                  {p.hadir ? (
                                    <>
                                      <Undo2 className="size-3.5" aria-hidden />
                                      Batalkan
                                    </>
                                  ) : (
                                    <>
                                      <Check className="size-3.5" aria-hidden />
                                      Tandai Hadir
                                    </>
                                  )}
                                </Button>
                              </TableCell>
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Mobile: kartu check-in ramah jempol (>= 44px) untuk staf di lokasi */}
                  <ul className="divide-y divide-border-default/70 md:hidden">
                    {halamanPendaftar.isi.map((p) => {
                      const adalahEmail = p.kontak.includes('@')
                      return (
                        <li
                          key={p.id}
                          className={cn(
                            'space-y-3 p-4 transition-colors duration-200 ease-lembut',
                            p.hadir && 'bg-success-bg/30',
                          )}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <span
                                aria-hidden
                                className={cn(
                                  'grid size-10 shrink-0 place-items-center rounded-full text-xs font-bold transition-colors duration-200 ease-lembut',
                                  p.hadir ? 'bg-success text-text-on-primary' : 'bg-bg-card text-primary',
                                )}
                              >
                                {p.hadir ? <Check className="size-4" /> : inisial(p.nama)}
                              </span>
                              <div className="min-w-0">
                                <p className="truncate font-semibold text-text-primary">{p.nama}</p>
                                <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-text-secondary">
                                  {adalahEmail ? (
                                    <Mail className="size-3 shrink-0" aria-hidden />
                                  ) : (
                                    <Phone className="size-3 shrink-0" aria-hidden />
                                  )}
                                  <span className="truncate">{p.kontak}</span>
                                </p>
                              </div>
                            </div>
                            <BadgeKehadiran hadir={p.hadir} />
                          </div>

                          <div className="flex items-center justify-between gap-2 text-xs text-text-secondary">
                            <span>Pengingat Telegram</span>
                            <BadgeTelegram status={p.telegram} />
                          </div>

                          <Button
                            variant={p.hadir ? 'secondary' : 'primary'}
                            className="h-11 w-full"
                            loading={sibuk === p.id}
                            disabled={sibuk !== null && sibuk !== p.id}
                            onClick={() => ubahHadir(p)}
                          >
                            {p.hadir ? (
                              <>
                                <Undo2 className="size-4" aria-hidden />
                                Batalkan Hadir
                              </>
                            ) : (
                              <>
                                <Check className="size-4" aria-hidden />
                                Tandai Hadir
                              </>
                            )}
                          </Button>
                        </li>
                      )
                    })}
                  </ul>

                  <Paginasi
                    {...halamanPendaftar}
                    satuan="pendaftar"
                    label="Halaman daftar pendaftar"
                    onUbah={(h) => {
                      halamanPendaftar.keHalaman(h)
                      gulirBilaTerlewat(awalDaftarRef.current)
                    }}
                    className="border-t border-border-default/70 px-4 py-2 md:px-5"
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
