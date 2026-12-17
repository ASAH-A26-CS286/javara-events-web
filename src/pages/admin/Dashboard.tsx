import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts'
import {
  BarChart3,
  ChevronDown,
  Database,
  Info,
  MessageSquareText,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Target,
  ThumbsUp,
  TrendingUp,
  UserCheck,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { Paginasi } from '@/components/ui/pagination'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { KerangkaBaris, KerangkaMuat, Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useAsync } from '@/hooks/useAsync'
import { usePaginasi } from '@/hooks/usePaginasi'
import {
  DEFINISI,
  PERIODE_KUSTOM,
  ambilDashboard,
  ambilHalamanFeedback,
  jumlahkan,
  jumlahkanFeedback,
  labelBulan,
  opsiKolaborator,
  opsiPeriode,
  persen,
  positifPerEvent,
  rasio,
  terapkanFilter,
  tren,
  validasiRentangTanggal,
  type BarisEvent,
  type DataDashboard,
  type Filter,
  type HasilHalamanFeedback,
  type Lokasi,
  type RingkasanFeedback,
} from '@/lib/dashboard'
import { pesanGalat } from '@/lib/galat'
import { gulirBilaTerlewat } from '@/lib/gulir'
import { labelTema } from '@/lib/types'
import { cn } from '@/lib/utils'

const FILTER_AWAL: Filter = {
  lokasi: 'semua',
  periode: 'semua',
  tanggalAwal: '',
  tanggalAkhir: '',
  tema: 'semua',
  kolaborator: 'semua',
}

const configLokasi = {
  target: { label: 'Target', color: 'var(--color-decor-emas)' },
  pendaftar: { label: 'Pendaftar', color: 'var(--color-primary)' },
  hadir: { label: 'Hadir', color: 'var(--color-accent)' },
} satisfies ChartConfig

const configTren = {
  fill: { label: 'Fill Rate', color: 'var(--color-primary)' },
  attendance: { label: 'Attendance Rate', color: 'var(--color-accent)' },
} satisfies ChartConfig

/** Jumlah butir per halaman di Panel Feedback. */
const FEEDBACK_PER_HALAMAN = 5
const EVENT_PER_HALAMAN = 5

const kurangiGerak = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Tooltip definisi metrik memakai shadcn Tooltip (Radix). Hover/fokus di desktop, dan tap stabil di layar sentuh. */
function Definisi({ kunci }: { kunci: keyof typeof DEFINISI }) {
  const d = DEFINISI[kunci]
  const [buka, setBuka] = useState(false)
  const dipicuSentuh = useRef(false)
  const tombolRef = useRef<HTMLButtonElement>(null)

  // Tutup tooltip saat pengguna mengetuk area lain pada layar sentuh.
  useEffect(() => {
    if (!buka) return
    const tutupLuar = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return
      if (tombolRef.current?.contains(e.target as Node)) return
      setBuka(false)
    }
    document.addEventListener('pointerdown', tutupLuar)
    return () => document.removeEventListener('pointerdown', tutupLuar)
  }, [buka])

  return (
    <Tooltip
      open={buka}
      onOpenChange={(next) => {
        // Pada layar sentuh, buka/tutup dikendalikan lewat tap agar fokus/pointerdown Radix tidak langsung menutupnya kembali.
        if (dipicuSentuh.current) return
        setBuka(next)
      }}
    >
      <TooltipTrigger asChild>
        <button
          ref={tombolRef}
          type="button"
          aria-label={`Arti ${d.nama}`}
          aria-expanded={buka}
          onPointerDown={(e) => {
            if (e.pointerType === 'touch') {
              dipicuSentuh.current = true
              e.preventDefault()
              setBuka((v) => !v)
            } else {
              dipicuSentuh.current = false
            }
          }}
          onClick={(e) => {
            if (dipicuSentuh.current) {
              e.preventDefault()
              return
            }
            if (e.detail === 0) setBuka((v) => !v)
          }}
          onBlur={() => {
            dipicuSentuh.current = false
            setBuka(false)
          }}
          className="-mt-2 -mr-2 flex size-11 cursor-pointer items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-bg-card hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary"
        >
          <Info className="size-4" aria-hidden />
        </button>
      </TooltipTrigger>
      <TooltipContent align="end">
        <p className="font-semibold text-text-primary">
          {d.nama} = {d.rumus}
        </p>
        <p className="mt-1 text-text-secondary">{d.arti}</p>
      </TooltipContent>
    </Tooltip>
  )
}

function KartuMetrik({
  kunci,
  rasioNilai,
  rincian,
  gaya,
  ikon: Ikon,
  warnaIkon,
  warnaBar,
}: {
  kunci: keyof typeof DEFINISI
  rasioNilai: number | null
  rincian: string
  gaya: 'info' | 'success'
  ikon: LucideIcon
  warnaIkon: string
  warnaBar: string
}) {
  const d = DEFINISI[kunci]
  const nilai = persen(rasioNilai)
  const progres = rasioNilai === null ? 0 : Math.min(100, Math.round(rasioNilai * 100))

  return (
    <li className="min-w-0">
      <Card className="flex h-full flex-col kartu-sorot bg-white p-4">
        <div className="flex items-center justify-between gap-2">
          <span className={cn('grid size-8 shrink-0 place-items-center rounded-lg', warnaIkon)}>
            <Ikon className="size-4" aria-hidden />
          </span>
          <Definisi kunci={kunci} />
        </div>

        <p className="mt-2.5 text-xs font-medium text-text-secondary">{d.nama}</p>
        <p className="mt-1 font-heading text-2xl font-bold tracking-tight text-text-primary tabular-nums md:text-3xl">
          {nilai}
        </p>

        <Progress
          value={progres}
          className="mt-2 h-1.5"
          indicatorClassName={warnaBar}
          aria-label={`${d.nama}: ${nilai}`}
        />

        <p className="mt-2 text-xs text-text-secondary">{rincian}</p>

        <div className="mt-auto pt-3">
          <Badge gaya={gaya} className="w-fit max-w-full rounded-md px-2 py-0.5 text-[11px] leading-snug">
            {d.rumus}
          </Badge>
        </div>
      </Card>
    </li>
  )
}

function FilterSelect({
  label,
  bantuan,
  value,
  onValueChange,
  children,
}: {
  label: string
  bantuan: string
  value: string
  onValueChange: (v: string) => void
  children: React.ReactNode
}) {
  const id = useId()
  return (
    <div className="min-w-0 space-y-1.5">
      <label htmlFor={id} className="block text-xs font-medium text-text-secondary">
        {label}
      </label>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger id={id} aria-describedby={`${id}-bantuan`} className="bg-bg-page/55">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>{children}</SelectContent>
      </Select>
      <p id={`${id}-bantuan`} className="text-xs text-text-secondary">
        {bantuan}
      </p>
    </div>
  )
}

function GrafikLokasi({ events }: { events: BarisEvent[] }) {
  const animasi = !kurangiGerak()
  const kelompok: { nama: string; singkat: string; lokasi: Lokasi }[] = [
    { nama: 'Javara Store Kemang', singkat: 'Store Kemang', lokasi: 'Javara Store Kemang' },
    { nama: 'Lokasi Mitra (Restoran/Komunitas)', singkat: 'Lokasi Mitra', lokasi: 'Lokasi Mitra' },
  ]
  const ringkas = kelompok.map((k) => {
    const cocok = events.filter((e) => e.lokasi === k.lokasi)
    return { ...k, ...jumlahkan(cocok), jumlah: cocok.length }
  })
  const adaData = ringkas.some((r) => r.jumlah > 0)

  return (
    <Card className="bg-white">
      <CardHeader className="border-b border-border-default/70 pb-4">
        <CardTitle className="flex items-center gap-2">
          <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <BarChart3 className="size-4" aria-hidden />
          </span>
          <h2 id="gr-lokasi">Target vs Pendaftar vs Hadir</h2>
        </CardTitle>
        <CardDescription className="text-xs">
          Perbandingan performa peserta antara Javara Store Kemang dan Lokasi Mitra.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-5">
        {!adaData ? (
          <p className="text-sm text-text-secondary">Belum ada event pada filter ini.</p>
        ) : (
          <ChartContainer
            config={configLokasi}
            className="h-[250px]"
            aria-label="Grafik perbandingan Target, Pendaftar, dan Hadir per lokasi"
          >
            <BarChart data={ringkas} margin={{ top: 8, right: 12, left: -8, bottom: 0 }} barGap={6}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="singkat" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis tickLine={false} axisLine={false} allowDecimals={false} />
              <ChartTooltip
                cursor={{ fill: 'var(--color-bg-card)', opacity: 0.6 }}
                content={
                  <ChartTooltipContent
                    labelFormatter={(lbl) => ringkas.find((r) => r.singkat === lbl)?.nama ?? lbl}
                    valueFormatter={(v) => `${v} orang`}
                  />
                }
              />
              <ChartLegend content={<ChartLegendContent />} />
              <Bar
                dataKey="target"
                fill="var(--color-target)"
                radius={[6, 6, 0, 0]}
                maxBarSize={36}
                isAnimationActive={animasi}
              />
              <Bar
                dataKey="pendaftar"
                fill="var(--color-pendaftar)"
                radius={[6, 6, 0, 0]}
                maxBarSize={36}
                isAnimationActive={animasi}
              />
              <Bar
                dataKey="hadir"
                fill="var(--color-hadir)"
                radius={[6, 6, 0, 0]}
                maxBarSize={36}
                isAnimationActive={animasi}
              />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
      <Separator />
      <CardFooter className="flex flex-wrap justify-between gap-2 pt-3 text-xs text-text-secondary">
        {ringkas.map((r) => (
          <span key={r.lokasi} className="tabular-nums">
            <strong className="font-semibold text-text-primary">{r.singkat}:</strong> {r.jumlah} event ({r.hadir}/
            {r.target} hadir dari target)
          </span>
        ))}
      </CardFooter>
    </Card>
  )
}

function GrafikTren({ events }: { events: BarisEvent[] }) {
  const animasi = !kurangiGerak()
  const [rincianBuka, setRincianBuka] = useState(false)
  const panelRincianId = useId()

  const data = useMemo(
    () =>
      tren(events).map((d) => ({
        bulan: d.bulan,
        label: labelBulan(d.bulan),
        fillRasio: d.fill,
        attendanceRasio: d.attendance,
        fill: d.fill === null ? null : Number((d.fill * 100).toFixed(1)),
        attendance: d.attendance === null ? null : Number((d.attendance * 100).toFixed(1)),
        jumlahEvent: events.filter((e) => e.bulan === d.bulan).length,
      })),
    [events],
  )

  return (
    <Card className="bg-white">
      <CardHeader className="border-b border-border-default/70 pb-4">
        <CardTitle className="flex items-center gap-2">
          <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-accent/15 text-accent">
            <TrendingUp className="size-4" aria-hidden />
          </span>
          <h2 id="gr-tren">Tren Bulanan</h2>
        </CardTitle>
        <CardDescription className="text-xs">
          Pergerakan Fill Rate dan Attendance Rate tiap bulan (dalam persen).
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 pt-5">
        {data.length === 0 ? (
          <p className="text-sm text-text-secondary">Belum ada data untuk ditampilkan.</p>
        ) : (
          <>
            <ChartContainer
              config={configTren}
              className="h-[240px]"
              aria-label="Grafik tren bulanan Fill Rate dan Attendance Rate"
            >
              <LineChart data={data} margin={{ top: 8, right: 18, left: -12, bottom: 0 }}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  minTickGap={16}
                  interval="preserveStartEnd"
                  padding={{ left: 8, right: 12 }}
                />
                <YAxis
                  domain={[0, 100]}
                  ticks={[0, 25, 50, 75, 100]}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `${v}%`}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      indicator="line"
                      labelFormatter={(lbl) => {
                        const row = data.find((d) => d.label === lbl)
                        return row ? `${row.label} ${row.bulan.slice(0, 4)}` : lbl
                      }}
                      valueFormatter={(v) => `${String(v).replace('.', ',')}%`}
                    />
                  }
                />
                <ChartLegend content={<ChartLegendContent />} />
                <Line
                  type="monotone"
                  dataKey="fill"
                  stroke="var(--color-fill)"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: 'var(--color-fill)', strokeWidth: 0 }}
                  activeDot={{ r: 6 }}
                  isAnimationActive={animasi}
                />
                <Line
                  type="monotone"
                  dataKey="attendance"
                  stroke="var(--color-attendance)"
                  strokeWidth={2.5}
                  strokeDasharray="6 4"
                  dot={{ r: 4, fill: 'var(--color-bg-page)', stroke: 'var(--color-attendance)', strokeWidth: 2.5 }}
                  activeDot={{ r: 6 }}
                  isAnimationActive={animasi}
                />
              </LineChart>
            </ChartContainer>

            {/* Akordeon halus bergaya shadcn untuk tabel angka per bulan */}
            <div className="overflow-hidden rounded-xl border border-border-default/80 bg-bg-page/60">
              <button
                type="button"
                aria-expanded={rincianBuka}
                aria-controls={panelRincianId}
                onClick={() => setRincianBuka((v) => !v)}
                className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-left text-sm font-medium text-primary transition-colors hover:bg-bg-card/50"
              >
                <span>Lihat angka per bulan ({data.length} bulan)</span>
                <ChevronDown
                  aria-hidden
                  className={cn(
                    'size-4 shrink-0 text-text-secondary transition-transform duration-300 ease-lembut',
                    rincianBuka && 'rotate-180 text-primary',
                  )}
                />
              </button>
              <div
                id={panelRincianId}
                className={cn(
                  'grid transition-[grid-template-rows] duration-300 ease-lembut',
                  rincianBuka ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
                )}
              >
                <div className="overflow-hidden">
                  <div className="border-t border-border-default/70 bg-white px-2 py-2">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-bg-card/30 hover:bg-bg-card/30">
                          <TableHead>Bulan</TableHead>
                          <TableHead className="text-right">Fill</TableHead>
                          <TableHead className="text-right">Attendance</TableHead>
                          <TableHead className="text-right">Event</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {data.map((d) => (
                          <TableRow key={d.bulan}>
                            <TableCell className="font-medium">
                              {d.label} {d.bulan.slice(0, 4)}
                            </TableCell>
                            <TableCell className="text-right tabular-nums">{persen(d.fillRasio)}</TableCell>
                            <TableCell className="text-right tabular-nums">{persen(d.attendanceRasio)}</TableCell>
                            <TableCell className="text-right tabular-nums">{d.jumlahEvent}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}

function PanelFeedback({
  events,
  filter,
  ringkasanFeedback,
}: {
  events: BarisEvent[]
  filter: Filter
  ringkasanFeedback: RingkasanFeedback
}) {
  const [tabSentimen, setTabSentimen] = useState<'negatif' | 'positif'>('negatif')
  const [halamanState, setHalamanState] = useState<{ kunci: string; halaman: number }>({ kunci: '', halaman: 1 })
  const [cobaLagi, setCobaLagi] = useState(0)
  const [muatan, setMuatan] = useState<
    { kunci: string; hasil: HasilHalamanFeedback } | { kunci: string; galat: string } | null
  >(null)

  const judulPerEventRef = useRef<HTMLHeadingElement>(null)
  const judulDaftarRef = useRef<HTMLDivElement>(null)
  const perEvent = useMemo(() => positifPerEvent(events), [events])
  const halamanEvent = usePaginasi(perEvent, EVENT_PER_HALAMAN)
  const judulDari = useMemo(() => new Map(events.map((e) => [e.id, e.judul])), [events])

  const kunciFilter = JSON.stringify([
    filter.lokasi,
    filter.periode,
    filter.tanggalAwal ?? '',
    filter.tanggalAkhir ?? '',
    filter.tema,
    filter.kolaborator,
  ])
  const kunciTab = `${kunciFilter}:${tabSentimen}`
  // Pindah tab atau ubah filter otomatis mengembalikan halaman ke 1 tanpa setState di dalam useEffect.
  const halamanAktif = halamanState.kunci === kunciTab ? halamanState.halaman : 1
  const kunciPermintaan = `${kunciTab}:${halamanAktif}:${cobaLagi}`

  useEffect(() => {
    const controller = new AbortController()
    ambilHalamanFeedback(filter, tabSentimen, halamanAktif, FEEDBACK_PER_HALAMAN, events, controller.signal)
      .then((hasil) => {
        if (!controller.signal.aborted) setMuatan({ kunci: kunciPermintaan, hasil })
      })
      .catch((err) => {
        if (!controller.signal.aborted) setMuatan({ kunci: kunciPermintaan, galat: pesanGalat(err) })
      })
    return () => controller.abort()
  }, [kunciPermintaan, filter, tabSentimen, halamanAktif, events])

  const sedangMuat = muatan?.kunci !== kunciPermintaan
  const hasilFeedback = muatan && muatan.kunci === kunciPermintaan && 'hasil' in muatan ? muatan.hasil : null
  const galatFeedback = muatan && muatan.kunci === kunciPermintaan && 'galat' in muatan ? muatan.galat : null
  const adalahNegatif = tabSentimen === 'negatif'

  return (
    <Card className="bg-white">
      <CardHeader className="space-y-1.5 border-b border-border-default/70 pb-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <CardTitle className="flex items-center gap-2">
            <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-info-bg text-info">
              <MessageSquareText className="size-4" aria-hidden />
            </span>
            <h2 id="fb">Panel Feedback Peserta</h2>
          </CardTitle>
          <Badge gaya="info" className="gap-1.5">
            <Sparkles className="size-3" aria-hidden />
            Hasil klasifikasi model AI
          </Badge>
        </div>
        <CardDescription className="text-xs">
          Ringkasan sentimen pesan peserta yang masuk lewat Telegram H+1.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5 pt-5">
        <div>
          <h3 ref={judulPerEventRef} className="font-sans text-sm font-semibold text-text-primary">
            % Feedback Positif per Event
          </h3>
          {perEvent.length === 0 ? (
            <p className="mt-2 text-sm text-text-secondary">
              Belum ada feedback pada filter ini. Feedback masuk lewat Telegram H+1 setelah event.
            </p>
          ) : (
            <>
              <ul className="mt-3 space-y-3">
                {halamanEvent.isi.map((p) => {
                  const nilai = (p.positif / p.total) * 100
                  const warnaBar = nilai >= 75 ? 'bg-success' : nilai >= 50 ? 'bg-warning' : 'bg-error'
                  const warnaTeks = nilai >= 75 ? 'text-success' : nilai >= 50 ? 'text-warning' : 'text-error'
                  return (
                    <li key={p.id} className="min-w-0 space-y-1.5 text-sm">
                      <div className="flex min-w-0 items-baseline justify-between gap-2 sm:gap-3">
                        <span className="min-w-0 flex-1 truncate font-medium text-text-primary">{p.judul}</span>
                        <span className={cn('shrink-0 font-semibold whitespace-nowrap tabular-nums', warnaTeks)}>
                          {persen(rasio(p.positif, p.total))}{' '}
                          <span className="font-normal text-text-secondary">({p.total})</span>
                        </span>
                      </div>
                      <Progress
                        value={nilai}
                        className="h-1.5"
                        indicatorClassName={warnaBar}
                        aria-label={`${p.judul}: ${persen(rasio(p.positif, p.total))} positif`}
                      />
                    </li>
                  )
                })}
              </ul>
              <Paginasi
                {...halamanEvent}
                satuan="event"
                label="Halaman persentase feedback positif per event"
                onUbah={(h) => {
                  halamanEvent.keHalaman(h)
                  gulirBilaTerlewat(judulPerEventRef.current)
                }}
                className="mt-3"
              />
            </>
          )}
        </div>

        <Separator />

        <div className="space-y-3">
          <div ref={judulDaftarRef} className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-sans text-sm font-semibold text-text-primary">
              Feedback {adalahNegatif ? 'negatif' : 'positif'} terbaru
            </h3>
            <div
              role="group"
              aria-label="Filter sentimen feedback"
              className="inline-flex items-center gap-1 rounded-xl bg-bg-card/85 p-1"
            >
              {(
                [
                  { id: 'negatif', label: 'Negatif', jumlah: ringkasanFeedback.negatif },
                  { id: 'positif', label: 'Positif', jumlah: ringkasanFeedback.positif },
                ] as const
              ).map((tab) => {
                const aktif = tabSentimen === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={aktif}
                    onClick={() => setTabSentimen(tab.id)}
                    className={cn(
                      'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-all duration-200 ease-lembut',
                      aktif
                        ? 'bg-white font-semibold text-text-primary shadow-xs'
                        : 'text-text-secondary hover:text-text-primary',
                    )}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={cn(
                        'rounded-full px-1.5 py-0.5 text-[10px] tabular-nums',
                        aktif
                          ? tab.id === 'negatif'
                            ? 'bg-error-bg text-error'
                            : 'bg-success-bg text-success'
                          : 'bg-bg-page/70 text-text-secondary',
                      )}
                    >
                      {tab.jumlah}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {sedangMuat ? (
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
          ) : galatFeedback ? (
            <div className="space-y-3">
              <Alert gaya="error" judul="Daftar feedback belum bisa dimuat">
                {galatFeedback}
              </Alert>
              <Button variant="secondary" onClick={() => setCobaLagi((n) => n + 1)}>
                Coba lagi
              </Button>
            </div>
          ) : !hasilFeedback || hasilFeedback.total === 0 ? (
            <p className="text-sm text-text-secondary">
              Tidak ada feedback {adalahNegatif ? 'negatif' : 'positif'} pada filter ini.
            </p>
          ) : (
            <>
              <ul className="space-y-3">
                {hasilFeedback.isi.map((f) => (
                  <li
                    key={f.id}
                    className={cn(
                      'animate-muncul-lembut rounded-xl border p-3.5 text-sm transition-colors',
                      adalahNegatif
                        ? 'border-error/30 bg-error-bg/65 hover:border-error/50'
                        : 'border-success/30 bg-success-bg/55 hover:border-success/50',
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge gaya={adalahNegatif ? 'error' : 'success'}>{adalahNegatif ? 'Negatif' : 'Positif'}</Badge>
                      <span
                        className={cn(
                          'text-xs font-medium tabular-nums',
                          adalahNegatif ? 'text-error' : 'text-success',
                        )}
                      >
                        Konf. {f.confidence.toFixed(2).replace('.', ',')}
                      </span>
                    </div>
                    <p className="mt-2 leading-relaxed text-text-primary">“{f.teks}”</p>
                    <p className="mt-1.5 text-xs text-text-secondary">
                      {f.eventJudul ?? judulDari.get(f.eventId)} · {f.sumber}
                    </p>
                  </li>
                ))}
              </ul>

              <Paginasi
                halaman={hasilFeedback.halaman}
                totalHalaman={hasilFeedback.totalHalaman}
                dari={hasilFeedback.dari}
                sampai={hasilFeedback.sampai}
                total={hasilFeedback.total}
                satuan="feedback"
                label={`Halaman feedback ${adalahNegatif ? 'negatif' : 'positif'}`}
                onUbah={(h) => {
                  setHalamanState({ kunci: kunciTab, halaman: h })
                  gulirBilaTerlewat(judulDaftarRef.current)
                }}
              />
            </>
          )}
        </div>
      </CardContent>

      <Separator />
      <CardFooter className="pt-3">
        <p className="text-xs leading-relaxed text-text-secondary">
          Klasifikasi dibuat otomatis oleh model AI dan bisa keliru. Tinjau teks aslinya sebelum mengambil keputusan.
        </p>
      </CardFooter>
    </Card>
  )
}

function Isi({ data }: { data: DataDashboard }) {
  const [filter, setFilter] = useState<Filter>(FILTER_AWAL)
  const awalId = useId()
  const akhirId = useId()
  const tema = useMemo(() => [...new Set(data.events.map((e) => e.tema))].sort(), [data.events])
  const daftarPeriode = useMemo(() => opsiPeriode(data.events), [data.events])
  const daftarKolaborator = useMemo(() => opsiKolaborator(data.events), [data.events])
  const galatPeriode =
    filter.periode === PERIODE_KUSTOM ? validasiRentangTanggal(filter.tanggalAwal, filter.tanggalAkhir) : null
  const hasil = useMemo(() => terapkanFilter(data, filter), [data, filter])
  const s = jumlahkan(hasil.events)
  const fb = jumlahkanFeedback(hasil.events)
  const total = fb.terklasifikasi
  const positif = fb.positif
  const adaFilterAktif =
    filter.lokasi !== 'semua' || filter.periode !== 'semua' || filter.tema !== 'semua' || filter.kolaborator !== 'semua'

  return (
    <TooltipProvider>
      <Card className="bg-white">
        <CardHeader className="border-b border-border-default/70 pb-4">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2 text-base">
              <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-bg-card text-primary">
                <SlidersHorizontal className="size-3.5" aria-hidden />
              </span>
              Filter Data
            </CardTitle>
            <CardDescription className="text-xs">
              Saring performa berdasarkan lokasi kegiatan, rentang periode, tema, atau kolaborator.
            </CardDescription>
          </div>
          {adaFilterAktif && (
            <CardAction>
              <Button variant="secondary" className="h-9 px-3 text-xs" onClick={() => setFilter(FILTER_AWAL)}>
                <RotateCcw className="size-3.5" aria-hidden />
                Reset
              </Button>
            </CardAction>
          )}
        </CardHeader>
        <CardContent className="pt-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <FilterSelect
              label="Lokasi"
              bantuan="Filter lokasi kegiatan"
              value={filter.lokasi}
              onValueChange={(v) => setFilter((f) => ({ ...f, lokasi: v as Filter['lokasi'] }))}
            >
              <SelectItem value="semua">Javara Store Kemang vs Mitra</SelectItem>
              <SelectItem value="Javara Store Kemang">Javara Store Kemang</SelectItem>
              <SelectItem value="Lokasi Mitra">Lokasi Mitra</SelectItem>
            </FilterSelect>

            <FilterSelect
              label="Periode"
              bantuan="Preset atau rentang tanggal"
              value={filter.periode}
              onValueChange={(v) =>
                setFilter((f) => ({
                  ...f,
                  periode: v,
                  ...(v === PERIODE_KUSTOM ? {} : { tanggalAwal: '', tanggalAkhir: '' }),
                }))
              }
            >
              {daftarPeriode.map((p) => (
                <SelectItem key={p.nilai} value={p.nilai}>
                  {p.label}
                </SelectItem>
              ))}
            </FilterSelect>

            <FilterSelect
              label="Tema"
              bantuan="Filter tema event"
              value={filter.tema}
              onValueChange={(v) => setFilter((f) => ({ ...f, tema: v }))}
            >
              <SelectItem value="semua">Semua Tema</SelectItem>
              {tema.map((t) => (
                <SelectItem key={t} value={t}>
                  {labelTema(t)}
                </SelectItem>
              ))}
            </FilterSelect>

            <FilterSelect
              label="Kolaborator"
              bantuan="Mitra atau event mandiri"
              value={filter.kolaborator}
              onValueChange={(v) => setFilter((f) => ({ ...f, kolaborator: v }))}
            >
              {daftarKolaborator.map((k) => (
                <SelectItem key={k.nilai} value={k.nilai}>
                  {k.label}
                </SelectItem>
              ))}
            </FilterSelect>
          </div>

          {filter.periode === PERIODE_KUSTOM && (
            <div className="mt-4 space-y-3 border-t border-border-default/70 pt-4">
              <div className="grid gap-4 sm:grid-cols-2 lg:max-w-xl">
                <div className="space-y-1.5">
                  <label htmlFor={awalId} className="block text-xs font-medium text-text-secondary">
                    Tanggal awal
                  </label>
                  <input
                    id={awalId}
                    type="date"
                    value={filter.tanggalAwal ?? ''}
                    aria-invalid={Boolean(galatPeriode)}
                    aria-describedby={`${awalId}-bantuan`}
                    onChange={(e) => setFilter((f) => ({ ...f, tanggalAwal: e.target.value }))}
                    className={cn(
                      'h-11 w-full rounded-md border bg-bg-page/55 px-3 text-sm text-text-primary transition-colors focus:bg-white focus:outline-none',
                      galatPeriode
                        ? 'border-error ring-1 ring-error'
                        : 'border-border-input focus:border-primary focus:ring-1 focus:ring-primary',
                    )}
                  />
                  <p id={`${awalId}-bantuan`} className="text-xs text-text-secondary">
                    Mulai dari tanggal (WIB), opsional
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor={akhirId} className="block text-xs font-medium text-text-secondary">
                    Tanggal akhir
                  </label>
                  <input
                    id={akhirId}
                    type="date"
                    value={filter.tanggalAkhir ?? ''}
                    aria-invalid={Boolean(galatPeriode)}
                    aria-describedby={`${akhirId}-bantuan`}
                    onChange={(e) => setFilter((f) => ({ ...f, tanggalAkhir: e.target.value }))}
                    className={cn(
                      'h-11 w-full rounded-md border bg-bg-page/55 px-3 text-sm text-text-primary transition-colors focus:bg-white focus:outline-none',
                      galatPeriode
                        ? 'border-error ring-1 ring-error'
                        : 'border-border-input focus:border-primary focus:ring-1 focus:ring-primary',
                    )}
                  />
                  <p
                    id={`${akhirId}-bantuan`}
                    className={cn('text-xs', galatPeriode ? 'font-medium text-error' : 'text-text-secondary')}
                  >
                    {galatPeriode ?? 'Sampai dengan tanggal (WIB), opsional'}
                  </p>
                </div>
              </div>

              {galatPeriode && (
                <Alert gaya="error" judul="Periode tidak valid">
                  {galatPeriode}
                </Alert>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {galatPeriode ? (
        <Card className="bg-white text-center" role="status">
          <CardContent className="space-y-3 py-10">
            <h2 className="font-heading text-lg font-bold text-error">Rentang periode tidak valid</h2>
            <p className="text-sm text-text-secondary">
              {galatPeriode} Ubah rentang tanggal di atas atau reset filter untuk menampilkan data kembali.
            </p>
            <Button variant="secondary" onClick={() => setFilter(FILTER_AWAL)}>
              <RotateCcw className="size-4" aria-hidden />
              Reset filter
            </Button>
          </CardContent>
        </Card>
      ) : hasil.events.length === 0 ? (
        <Card className="bg-white text-center" role="status">
          <CardContent className="space-y-3 py-10">
            <h2 className="font-heading text-lg font-bold">Tidak ada event pada filter ini</h2>
            <p className="text-sm text-text-secondary">
              Coba ganti lokasi, periode, atau tema agar data muncul kembali.
            </p>
            <Button variant="secondary" onClick={() => setFilter(FILTER_AWAL)}>
              <RotateCcw className="size-4" aria-hidden />
              Reset filter
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <p className="text-sm text-text-secondary" aria-live="polite">
            Menampilkan <strong className="font-semibold text-text-primary tabular-nums">{hasil.events.length}</strong>{' '}
            event dan <strong className="font-semibold text-text-primary tabular-nums">{total}</strong> feedback.
          </p>

          {/* 4 Kartu KPI performa sejajar 1 baris di desktop (konsisten dengan KelolaEvent & Pendaftar) */}
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Metrik utama">
            <KartuMetrik
              kunci="fill"
              rasioNilai={rasio(s.pendaftar, s.target)}
              rincian={`${s.pendaftar} dari ${s.target} kursi terisi`}
              gaya="info"
              ikon={Users}
              warnaIkon="bg-primary/10 text-primary"
              warnaBar="bg-primary"
            />
            <KartuMetrik
              kunci="attendance"
              rasioNilai={rasio(s.hadir, s.pendaftar)}
              rincian={`${s.hadir} dari ${s.pendaftar} pendaftar hadir`}
              gaya="success"
              ikon={UserCheck}
              warnaIkon="bg-success-bg text-success"
              warnaBar="bg-success"
            />
            <KartuMetrik
              kunci="achievement"
              rasioNilai={rasio(s.hadir, s.target)}
              rincian={`${s.hadir} dari ${s.target} target peserta`}
              gaya="info"
              ikon={Target}
              warnaIkon="bg-info-bg text-info"
              warnaBar="bg-info"
            />
            <KartuMetrik
              kunci="positif"
              rasioNilai={rasio(positif, total)}
              rincian={total > 0 ? `${positif} dari ${total} feedback positif` : 'Belum ada feedback'}
              gaya="success"
              ikon={ThumbsUp}
              warnaIkon="bg-accent/15 text-accent"
              warnaBar="bg-accent"
            />
          </ul>

          <div className="grid gap-4 xl:grid-cols-[1.15fr_1fr] xl:items-start">
            <div className="min-w-0 space-y-4">
              <GrafikLokasi events={hasil.events} />
              <GrafikTren events={hasil.events} />
            </div>
            <PanelFeedback events={hasil.events} filter={filter} ringkasanFeedback={fb} />
          </div>
        </>
      )}
    </TooltipProvider>
  )
}

export default function Dashboard() {
  const data = useAsync(ambilDashboard, [])
  const adalahSynthetic = data.state.status === 'success' ? data.state.data.isSynthetic : true
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-bold tracking-tight md:text-3xl">
            Dashboard Performa Event &amp; Feedback
          </h1>
          <p className="text-sm text-text-secondary">
            Pantau tingkat keterisian, kehadiran peserta, dan sentimen ulasan event Javara.
          </p>
        </div>
        {adalahSynthetic && (
          <Badge gaya="info" className="gap-1.5">
            <Database className="size-3" aria-hidden />
            Data synthetic
          </Badge>
        )}
      </header>
      {adalahSynthetic && (
        <Alert gaya="info" judul="Data synthetic">
          Seluruh angka event, pendaftar, kehadiran, dan feedback pada prototipe ini berasal dari data synthetic tim,
          bukan data transaksi nyata.
        </Alert>
      )}

      {data.state.status === 'loading' && (
        <KerangkaMuat label="Memuat dashboard" className="space-y-4">
          <Card className="bg-white">
            <CardContent className="grid gap-4 pt-5 sm:grid-cols-2 lg:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-3.5 w-20" />
                  <Skeleton className="h-11 w-full rounded-md" />
                  <Skeleton className="h-3 w-36" />
                </div>
              ))}
            </CardContent>
          </Card>
          <Skeleton className="h-4 w-52" />
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Card key={i} className="bg-white p-4">
                <div className="flex items-center justify-between gap-2">
                  <Skeleton className="size-8 rounded-lg" />
                  <Skeleton className="size-6 rounded-md" />
                </div>
                <Skeleton className="mt-3 h-3.5 w-24" />
                <Skeleton className="mt-2 h-8 w-20" />
                <Skeleton className="mt-2 h-1.5 w-full rounded-full" />
                <Skeleton className="mt-2 h-3 w-28" />
                <Skeleton className="mt-3 h-5 w-32 max-w-full rounded-md" />
              </Card>
            ))}
          </div>
          <div className="grid gap-4 xl:grid-cols-[1.15fr_1fr]">
            <div className="space-y-4">
              <Card className="bg-white">
                <CardContent className="space-y-4 pt-5">
                  <Skeleton className="h-5 w-48" />
                  <div className="flex h-48 items-end gap-4">
                    {['h-2/3', 'h-full', 'h-3/4', 'h-1/2', 'h-5/6', 'h-3/5'].map((h) => (
                      <Skeleton key={h} className={'flex-1 rounded-t-md rounded-b-none ' + h} />
                    ))}
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-white">
                <CardContent className="space-y-4 pt-5">
                  <Skeleton className="h-5 w-40" />
                  <div className="flex h-44 items-end gap-3">
                    {['h-1/3', 'h-2/3', 'h-1/2', 'h-full', 'h-3/4'].map((h) => (
                      <Skeleton key={h} className={'flex-1 rounded-t-md rounded-b-none ' + h} />
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
            <Card className="bg-white">
              <CardContent className="space-y-4 pt-5">
                <Skeleton className="h-5 w-44" />
                {[0, 1, 2].map((i) => (
                  <div key={i} className="space-y-2 rounded-xl border border-border-default p-3.5">
                    <div className="flex gap-2">
                      <Skeleton className="h-6 w-20 rounded-full" />
                      <Skeleton className="h-6 w-28 rounded-full" />
                    </div>
                    <KerangkaBaris baris={2} />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </KerangkaMuat>
      )}
      {data.state.status === 'error' && (
        <div className="space-y-3">
          <Alert gaya="error" judul="Dashboard belum bisa dimuat">
            {data.state.pesan}
          </Alert>
          <Button variant="secondary" onClick={data.ulangi}>
            Coba lagi
          </Button>
        </div>
      )}
      {data.state.status === 'success' && <Isi data={data.state.data} />}
    </div>
  )
}
