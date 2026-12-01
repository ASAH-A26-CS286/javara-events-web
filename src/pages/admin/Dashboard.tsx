import { useId, useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts'
import { Info, RotateCcw } from 'lucide-react'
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
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { KerangkaBaris, KerangkaMuat, Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useAsync } from '@/hooks/useAsync'
import {
  DEFINISI,
  ambilDashboard,
  jumlahkan,
  labelBulan,
  opsiPeriode,
  persen,
  positifPerEvent,
  rasio,
  terapkanFilter,
  tren,
  type BarisEvent,
  type DataDashboard,
  type Feedback,
  type Filter,
  type Lokasi,
} from '@/lib/dashboard'

const FILTER_AWAL: Filter = { lokasi: 'semua', periode: 'semua', tema: 'semua' }

const configLokasi = {
  target: { label: 'Target', color: 'var(--color-decor-emas)' },
  pendaftar: { label: 'Pendaftar', color: 'var(--color-primary)' },
  hadir: { label: 'Hadir', color: 'var(--color-accent)' },
} satisfies ChartConfig

const configTren = {
  fill: { label: 'Fill Rate', color: 'var(--color-primary)' },
  attendance: { label: 'Attendance Rate', color: 'var(--color-accent)' },
} satisfies ChartConfig

const kurangiGerak = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Tooltip definisi metrik memakai shadcn Tooltip (Radix). Bisa dibuka lewat hover, fokus keyboard, atau ketuk di layar sentuh. */
function Definisi({ kunci }: { kunci: keyof typeof DEFINISI }) {
  const d = DEFINISI[kunci]
  const [buka, setBuka] = useState(false)
  return (
    <Tooltip open={buka} onOpenChange={setBuka}>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={`Arti ${d.nama}`}
          onClick={() => setBuka((v) => !v)}
          className="-mt-2 -mr-2 flex size-11 items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-bg-page/70 hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-primary"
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
  nilai,
  rincian,
  gaya,
}: {
  kunci: keyof typeof DEFINISI
  nilai: string
  rincian: string
  gaya: 'info' | 'success'
}) {
  const d = DEFINISI[kunci]
  return (
    <li>
      <Card className="h-full kartu-sorot bg-bg-card/85">
        <CardHeader className="pb-2">
          <CardDescription className="text-sm font-medium text-text-secondary">{d.nama}</CardDescription>
          <CardAction>
            <Definisi kunci={kunci} />
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col justify-between pt-0">
          <div>
            <p className="font-heading text-3xl font-bold tracking-tight text-text-primary tabular-nums">{nilai}</p>
            <p className="mt-1 text-xs text-text-secondary">{rincian}</p>
          </div>
          <div className="mt-3">
            <Badge gaya={gaya}>{d.rumus}</Badge>
          </div>
        </CardContent>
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
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-text-primary">
        {label}
      </label>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger id={id} aria-describedby={`${id}-bantuan`}>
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
    <Card>
      <CardHeader>
        <CardTitle>
          <h2 id="gr-lokasi">Target vs Pendaftar vs Hadir</h2>
        </CardTitle>
        <CardDescription>Perbandingan performa peserta antara Javara Store Kemang dan Lokasi Mitra.</CardDescription>
      </CardHeader>
      <CardContent>
        {!adaData ? (
          <p className="text-sm text-text-secondary">Belum ada event pada filter ini.</p>
        ) : (
          <ChartContainer
            config={configLokasi}
            className="h-[250px]"
            aria-label="Grafik perbandingan Target, Pendaftar, dan Hadir per lokasi"
          >
            <BarChart data={ringkas} margin={{ top: 8, right: 8, left: -12, bottom: 0 }} barGap={6}>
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
          <span key={r.lokasi}>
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
    <Card>
      <CardHeader>
        <CardTitle>
          <h2 id="gr-tren">Tren Bulanan</h2>
        </CardTitle>
        <CardDescription>Pergerakan Fill Rate dan Attendance Rate tiap bulan (dalam persen).</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {data.length === 0 ? (
          <p className="text-sm text-text-secondary">Belum ada data untuk ditampilkan.</p>
        ) : (
          <>
            <ChartContainer
              config={configTren}
              className="h-[240px]"
              aria-label="Grafik tren bulanan Fill Rate dan Attendance Rate"
            >
              <LineChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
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

            <details className="rounded-lg border border-border-default/80 bg-bg-card/35 px-3.5 py-1 text-sm">
              <summary className="flex min-h-11 cursor-pointer items-center font-medium text-primary">
                Lihat angka per bulan
              </summary>
              <div className="pt-1 pb-3">
                <Table>
                  <TableHeader>
                    <TableRow>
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
                        <TableCell className="text-right">{persen(d.fillRasio)}</TableCell>
                        <TableCell className="text-right">{persen(d.attendanceRasio)}</TableCell>
                        <TableCell className="text-right">{d.jumlahEvent}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </details>
          </>
        )}
      </CardContent>
    </Card>
  )
}

function PanelFeedback({ events, feedback }: { events: BarisEvent[]; feedback: Feedback[] }) {
  const perEvent = useMemo(() => positifPerEvent(events, feedback), [events, feedback])
  const bulanDari = new Map(events.map((e) => [e.id, e.bulan]))
  const judulDari = new Map(events.map((e) => [e.id, e.judul]))
  const negatif = feedback
    .filter((f) => f.sentimen === 'negatif')
    .sort(
      (a, b) =>
        (bulanDari.get(b.eventId) ?? '').localeCompare(bulanDari.get(a.eventId) ?? '') || b.confidence - a.confidence,
    )
    .slice(0, 3)

  return (
    <Card className="bg-bg-card/75">
      <CardHeader className="space-y-1.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <CardTitle>
            <h2 id="fb">Panel Feedback Peserta</h2>
          </CardTitle>
          <Badge gaya="info">Hasil klasifikasi model AI</Badge>
        </div>
        <CardDescription>Ringkasan sentimen pesan peserta yang masuk lewat Telegram H+1.</CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        <div>
          <h3 className="font-sans text-sm font-semibold text-text-primary">% Feedback Positif per Event</h3>
          {perEvent.length === 0 ? (
            <p className="mt-2 text-sm text-text-secondary">
              Belum ada feedback pada filter ini. Feedback masuk lewat Telegram H+1 setelah event.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {perEvent.map((p) => {
                const nilai = (p.positif / p.total) * 100
                return (
                  <li key={p.id} className="space-y-1.5 text-sm">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="truncate font-medium text-text-primary">{p.judul}</span>
                      <span className="shrink-0 font-semibold text-success tabular-nums">
                        {persen(rasio(p.positif, p.total))}{' '}
                        <span className="font-normal text-text-secondary">({p.total})</span>
                      </span>
                    </div>
                    <Progress value={nilai} aria-label={`${p.judul}: ${persen(rasio(p.positif, p.total))} positif`} />
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <Separator />

        <div>
          <h3 className="font-sans text-sm font-semibold text-text-primary">Feedback negatif terbaru</h3>
          {negatif.length === 0 ? (
            <p className="mt-2 text-sm text-text-secondary">Tidak ada feedback negatif pada filter ini.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {negatif.map((f) => (
                <li key={f.id} className="rounded-lg border border-error/50 bg-error-bg p-3.5 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge gaya="error">Negatif</Badge>
                    <span className="text-xs font-medium text-error tabular-nums">
                      Konf. {f.confidence.toFixed(2).replace('.', ',')}
                    </span>
                  </div>
                  <p className="mt-2 leading-relaxed text-text-primary">“{f.teks}”</p>
                  <p className="mt-1.5 text-xs text-text-secondary">
                    {judulDari.get(f.eventId)} · {f.sumber}
                  </p>
                </li>
              ))}
            </ul>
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
  const tema = useMemo(() => [...new Set(data.events.map((e) => e.tema))].sort(), [data.events])
  const daftarPeriode = useMemo(() => opsiPeriode(data.events), [data.events])
  const hasil = useMemo(() => terapkanFilter(data, filter), [data, filter])
  const s = jumlahkan(hasil.events)
  const total = hasil.feedback.length
  const positif = hasil.feedback.filter((f) => f.sentimen === 'positif').length
  const adaFilterAktif = filter.lokasi !== 'semua' || filter.periode !== 'semua' || filter.tema !== 'semua'

  return (
    <TooltipProvider>
      <Card>
        <CardHeader className="pb-0">
          <CardTitle className="text-base">Filter Data</CardTitle>
          <CardDescription>Saring performa berdasarkan lokasi kegiatan, rentang periode, atau tema.</CardDescription>
          {adaFilterAktif && (
            <CardAction>
              <Button variant="secondary" onClick={() => setFilter(FILTER_AWAL)}>
                <RotateCcw className="size-4" aria-hidden />
                Reset
              </Button>
            </CardAction>
          )}
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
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
              bantuan="Rentang waktu"
              value={filter.periode}
              onValueChange={(v) => setFilter((f) => ({ ...f, periode: v }))}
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
                  {t}
                </SelectItem>
              ))}
            </FilterSelect>
          </div>
        </CardContent>
      </Card>

      {hasil.events.length === 0 ? (
        <Card className="bg-bg-card/80 text-center" role="status">
          <CardContent className="space-y-3 py-8">
            <h2 className="font-heading text-lg font-bold">Tidak ada event pada filter ini</h2>
            <p className="text-sm text-text-secondary">
              Coba ganti lokasi, periode, atau tema agar data muncul kembali.
            </p>
            <Button variant="secondary" onClick={() => setFilter(FILTER_AWAL)}>
              Reset filter
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <p className="text-sm text-text-secondary" aria-live="polite">
            Menampilkan <strong className="font-semibold text-text-primary">{hasil.events.length}</strong> event dan{' '}
            <strong className="font-semibold text-text-primary">{total}</strong> feedback.
          </p>

          <ul className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4" aria-label="Metrik utama">
            <KartuMetrik
              kunci="fill"
              nilai={persen(rasio(s.pendaftar, s.target))}
              rincian={`${s.pendaftar} dari ${s.target} kursi terisi`}
              gaya="info"
            />
            <KartuMetrik
              kunci="attendance"
              nilai={persen(rasio(s.hadir, s.pendaftar))}
              rincian={`${s.hadir} dari ${s.pendaftar} pendaftar hadir`}
              gaya="success"
            />
            <KartuMetrik
              kunci="achievement"
              nilai={persen(rasio(s.hadir, s.target))}
              rincian={`${s.hadir} dari ${s.target} target peserta`}
              gaya="info"
            />
            <KartuMetrik
              kunci="positif"
              nilai={persen(rasio(positif, total))}
              rincian={total > 0 ? `${positif} dari ${total} feedback positif` : 'Belum ada feedback'}
              gaya="success"
            />
          </ul>

          <div className="grid gap-4 xl:grid-cols-[1.15fr_1fr] xl:items-start">
            <div className="space-y-4">
              <GrafikLokasi events={hasil.events} />
              <GrafikTren events={hasil.events} />
            </div>
            <PanelFeedback events={hasil.events} feedback={hasil.feedback} />
          </div>
        </>
      )}
    </TooltipProvider>
  )
}

export default function Dashboard() {
  const data = useAsync(ambilDashboard, [])
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-[28px] font-bold md:text-4xl">Dashboard Performa Event &amp; Feedback</h1>
          <p className="text-sm text-text-secondary">
            Pantau tingkat keterisian, kehadiran peserta, dan sentimen ulasan event Javara.
          </p>
        </div>
        <Badge gaya="info">Data synthetic</Badge>
      </div>
      <Alert gaya="info" judul="Data synthetic">
        Seluruh angka event, pendaftar, kehadiran, dan feedback pada prototipe ini berasal dari data synthetic tim,
        bukan data transaksi nyata.
      </Alert>

      {data.state.status === 'loading' && (
        <KerangkaMuat label="Memuat dashboard" className="space-y-4">
          <Card>
            <CardContent className="grid gap-4 pt-5 md:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-11 w-full" />
                  <Skeleton className="h-3 w-36" />
                </div>
              ))}
            </CardContent>
          </Card>
          <Skeleton className="h-4 w-52" />
          <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Card key={i} className="bg-bg-card/85">
                <CardContent className="space-y-3 pt-5">
                  <div className="flex justify-between gap-2">
                    <Skeleton className="h-3.5 w-24" />
                    <Skeleton className="size-5 rounded-full" />
                  </div>
                  <Skeleton className="h-8 w-20" />
                  <Skeleton className="h-3 w-28" />
                  <Skeleton className="h-6 w-32 max-w-full rounded-full" />
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="grid gap-4 xl:grid-cols-[1.15fr_1fr]">
            <div className="space-y-4">
              <Card>
                <CardContent className="space-y-4 pt-5">
                  <Skeleton className="h-5 w-48" />
                  <div className="flex h-48 items-end gap-4">
                    {['h-2/3', 'h-full', 'h-3/4', 'h-1/2', 'h-5/6', 'h-3/5'].map((h) => (
                      <Skeleton key={h} className={'flex-1 rounded-t-md rounded-b-none ' + h} />
                    ))}
                  </div>
                </CardContent>
              </Card>
              <Card>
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
            <Card className="bg-bg-card/75">
              <CardContent className="space-y-4 pt-5">
                <Skeleton className="h-5 w-44" />
                {[0, 1, 2].map((i) => (
                  <div key={i} className="space-y-2 rounded-lg border border-border-default p-3">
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
        <>
          <Alert gaya="error" judul="Dashboard belum bisa dimuat">
            {data.state.pesan}
          </Alert>
          <Button variant="secondary" onClick={data.ulangi}>
            Coba lagi
          </Button>
        </>
      )}
      {data.state.status === 'success' && <Isi data={data.state.data} />}
    </div>
  )
}
