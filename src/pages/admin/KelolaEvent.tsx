import { useId, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarDays,
  CheckCircle2,
  MapPin,
  MessageSquareText,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  TrendingUp,
  Users,
  X,
} from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, TextareaField } from '@/components/ui/field'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet } from '@/components/ui/sheet'
import { Paginasi } from '@/components/ui/pagination'
import { KerangkaMuat, Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useAsync } from '@/hooks/useAsync'
import { usePaginasi } from '@/hooks/usePaginasi'
import { pesanGalat } from '@/lib/api'
import { adminDaftarEvents, adminHapusEvent, adminSimpanEvent } from '@/lib/events'
import { gulirBilaTerlewat, gulirKe } from '@/lib/gulir'
import {
  DAFTAR_TEMA,
  formatTanggal,
  labelKolaborator,
  labelTema,
  temaEvent,
  type EventData,
  type Lokasi,
  type StatusEventBE,
  type Tema,
} from '@/lib/types'
import { cn } from '@/lib/utils'

interface FormEvent {
  id: string
  judul: string
  tema: Tema
  deskripsi: string
  tanggal: string
  jam: string
  tempatNama: string
  lokasi: Lokasi
  kolaborator: string
  agenda: string
  kuota: string
  status: 'aktif' | 'draft'
  statusAsli?: StatusEventBE
}
type Galat = Partial<Record<keyof FormEvent, string>>
type FilterStatus = 'semua' | 'aktif' | 'draft'

/** Jumlah baris per halaman tabel event. */
const EVENT_PER_HALAMAN = 10

const kosong: FormEvent = {
  id: '',
  judul: '',
  tema: 'workshop_tasting',
  deskripsi: '',
  tanggal: '',
  jam: '',
  tempatNama: '',
  lokasi: 'Javara Store Kemang',
  kolaborator: '',
  agenda: '',
  kuota: '',
  status: 'draft',
}

const keForm = (e: EventData): FormEvent => ({
  ...e,
  tema: temaEvent(e),
  jam: e.jam.replace(' WIB', ''),
  agenda: e.agenda.join('\n'),
  kuota: String(e.kuota),
})

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

function validasi(f: FormEvent, terdaftar: number): Galat {
  const g: Galat = {}
  if (f.judul.trim().length < 5) g.judul = 'Judul event wajib diisi, minimal 5 karakter.'
  if (f.deskripsi.trim().length < 20) g.deskripsi = 'Deskripsi minimal 20 karakter agar jelas bagi peserta.'
  if (!f.tanggal) g.tanggal = 'Tanggal wajib diisi.'
  if (!f.jam) g.jam = 'Jam mulai wajib diisi.'
  if (!f.tempatNama.trim()) g.tempatNama = 'Nama tempat wajib diisi.'
  const k = Number(f.kuota)
  if (!Number.isInteger(k) || k < 1 || k > 500) g.kuota = 'Target peserta harus angka bulat 1–500.'
  else if (k < terdaftar) g.kuota = `Target tidak boleh di bawah jumlah pendaftar saat ini (${terdaftar}).`
  return g
}

function StatusBadge({ status }: { status: 'aktif' | 'draft' }) {
  const aktif = status === 'aktif'
  return (
    <Badge gaya={aktif ? 'success' : 'info'} className="gap-1.5">
      <span aria-hidden className={cn('size-1.5 rounded-full', aktif ? 'bg-success' : 'bg-info')} />
      {aktif ? 'Aktif' : 'Draft'}
    </Badge>
  )
}

export default function KelolaEvent() {
  const { state, ulangi } = useAsync(adminDaftarEvents, [])
  const [form, setForm] = useState<FormEvent>(kosong)
  const [baru, setBaru] = useState(true)
  const [terdaftar, setTerdaftar] = useState(0)
  const [sheetBuka, setSheetBuka] = useState(false)
  const [galat, setGalat] = useState<Galat>({})
  const [proses, setProses] = useState<'diam' | 'menyimpan' | 'menghapus'>('diam')
  const [galatServer, setGalatServer] = useState<string | null>(null)
  const [sukses, setSukses] = useState<string | null>(null)
  const [konfirmasiHapus, setKonfirmasiHapus] = useState(false)
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('semua')
  const [cari, setCari] = useState('')
  const sheetBodyRef = useRef<HTMLDivElement | null>(null)
  const temaId = useId()
  const lokasiId = useId()
  const statusId = useId()

  const gulirSheetKeAtas = (instan = false) => {
    const el = sheetBodyRef.current
    if (!el) return
    const kurangi = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ top: 0, behavior: instan || kurangi ? 'auto' : 'smooth' })
  }

  const ubah = <K extends keyof FormEvent>(k: K, v: FormEvent[K]) => {
    setForm((f) => ({ ...f, [k]: v }))
    setGalat((g) => ({ ...g, [k]: undefined }))
  }

  const reset = () => {
    setForm(kosong)
    setBaru(true)
    setTerdaftar(0)
    setGalat({})
    setGalatServer(null)
    setKonfirmasiHapus(false)
  }

  const bukaBuatBaru = () => {
    reset()
    setSukses(null)
    setSheetBuka(true)
    gulirSheetKeAtas(true)
  }

  const pilih = (e: EventData) => {
    setForm(keForm(e))
    setBaru(false)
    setTerdaftar(e.terdaftar)
    setGalat({})
    setGalatServer(null)
    setSukses(null)
    setKonfirmasiHapus(false)
    setSheetBuka(true)
    gulirSheetKeAtas(true)
  }

  async function simpan(ev: React.FormEvent) {
    ev.preventDefault()
    setSukses(null)
    setGalatServer(null)
    const g = validasi(form, terdaftar)
    setGalat(g)
    if (Object.keys(g).length) {
      gulirSheetKeAtas()
      return
    }
    setProses('menyimpan')
    try {
      const data: EventData = {
        id: baru ? slug(form.judul) : form.id,
        judul: form.judul.trim(),
        tema: form.tema,
        deskripsi: form.deskripsi.trim(),
        tanggal: form.tanggal,
        jam: `${form.jam} WIB`,
        tempatNama: form.tempatNama.trim(),
        lokasi: form.lokasi,
        kolaborator: form.kolaborator.trim(),
        agenda: form.agenda
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        kuota: Number(form.kuota),
        terdaftar,
        status: form.status,
        statusAsli: form.statusAsli,
      }
      await adminSimpanEvent(data, baru)
      setSukses(
        `Event "${data.judul}" berhasil disimpan${data.status === 'draft' ? ' sebagai draft (belum tampil ke peserta)' : ' dan tampil di halaman peserta'}.`,
      )
      setSheetBuka(false)
      reset()
      ulangi()
      gulirKe(0)
    } catch (err) {
      setGalatServer(err instanceof Error && !('isAxiosError' in err) ? err.message : pesanGalat(err))
      gulirSheetKeAtas()
    }
    setProses('diam')
  }

  async function hapus() {
    setProses('menghapus')
    setGalatServer(null)
    try {
      await adminHapusEvent(form.id)
      setSukses('Event berhasil dihapus.')
      setSheetBuka(false)
      reset()
      ulangi()
      gulirKe(0)
    } catch (err) {
      setGalatServer(err instanceof Error && !('isAxiosError' in err) ? err.message : pesanGalat(err))
      setKonfirmasiHapus(false)
      gulirSheetKeAtas()
    }
    setProses('diam')
  }

  const semua = useMemo(() => (state.status === 'success' ? state.data : []), [state])

  const ringkasan = useMemo(() => {
    const aktif = semua.filter((e) => e.status === 'aktif').length
    const draft = semua.length - aktif
    const pendaftar = semua.reduce((acc, e) => acc + e.terdaftar, 0)
    const kuota = semua.reduce((acc, e) => acc + e.kuota, 0)
    const rataTerisi = kuota > 0 ? Math.round((pendaftar / kuota) * 100) : 0
    return { total: semua.length, aktif, draft, pendaftar, kuota, rataTerisi }
  }, [semua])

  const tersaring = useMemo(() => {
    const q = cari.trim().toLowerCase()
    return semua.filter((e) => {
      if (filterStatus !== 'semua' && e.status !== filterStatus) return false
      if (!q) return true
      return (
        e.judul.toLowerCase().includes(q) ||
        e.tempatNama.toLowerCase().includes(q) ||
        labelKolaborator(e.kolaborator).toLowerCase().includes(q) ||
        temaEvent(e).toLowerCase().includes(q) ||
        labelTema(temaEvent(e)).toLowerCase().includes(q)
      )
    })
  }, [semua, filterStatus, cari])

  // Halaman kembali ke 1 hanya saat tab status atau kata kunci berubah. Simpan/hapus memuat ulang daftar
  // (`ulangi`), tetapi halaman tetap; bila halaman terakhir jadi kosong setelah hapus, halaman dijepit otomatis.
  const halamanEvent = usePaginasi(tersaring, EVENT_PER_HALAMAN, `${filterStatus}|${cari.trim().toLowerCase()}`)
  const awalDaftarRef = useRef<HTMLDivElement>(null)

  const sibuk = proses !== 'diam'
  const jumlahGalat = Object.values(galat).filter(Boolean).length

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-bold tracking-tight md:text-3xl">Kelola Event</h1>
          <p className="text-sm text-text-secondary">
            Atur jadwal kelas &amp; workshop, pantau okupansi kursi, lalu buka Generator Promosi AI.
          </p>
        </div>
        <Button variant="highlight" onClick={bukaBuatBaru} className="shadow-xs">
          <Plus className="size-4" aria-hidden />
          Buat Event Baru
        </Button>
      </header>

      {sukses && (
        <div className="relative">
          <Alert gaya="success" judul="Berhasil">
            {sukses}
          </Alert>
          <button
            type="button"
            aria-label="Tutup pemberitahuan"
            onClick={() => setSukses(null)}
            className="absolute top-3 right-3 grid size-8 cursor-pointer place-items-center rounded-md text-success/80 transition-colors hover:bg-success/10 hover:text-success"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
      )}

      {/* 4 Kartu KPI ringkas ala shadcn dashboard-01 */}
      {state.status === 'loading' ? (
        <KerangkaMuat label="Memuat ringkasan event" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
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
        state.status === 'success' && (
          <section aria-label="Ringkasan event" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Card className="kartu-sorot bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-text-secondary">Total Event</p>
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                  <CalendarDays className="size-4" aria-hidden />
                </span>
              </div>
              <p className="mt-2 font-heading text-2xl font-bold tabular-nums md:text-3xl">{ringkasan.total}</p>
              <p className="mt-0.5 text-xs text-text-secondary">
                {ringkasan.aktif} aktif · {ringkasan.draft} draft
              </p>
            </Card>

            <Card className="kartu-sorot bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-text-secondary">Dipublikasikan</p>
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-success-bg text-success">
                  <CheckCircle2 className="size-4" aria-hidden />
                </span>
              </div>
              <p className="mt-2 font-heading text-2xl font-bold tabular-nums md:text-3xl">{ringkasan.aktif}</p>
              <p className="mt-0.5 text-xs text-text-secondary">Tampil di katalog peserta</p>
            </Card>

            <Card className="kartu-sorot bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-text-secondary">Total Pendaftar</p>
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent">
                  <Users className="size-4" aria-hidden />
                </span>
              </div>
              <p className="mt-2 font-heading text-2xl font-bold tabular-nums md:text-3xl">{ringkasan.pendaftar}</p>
              <p className="mt-0.5 text-xs text-text-secondary">Dari total {ringkasan.kuota} kursi</p>
            </Card>

            <Card className="kartu-sorot bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-text-secondary">Rata-rata Terisi</p>
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-highlight/10 text-highlight">
                  <TrendingUp className="size-4" aria-hidden />
                </span>
              </div>
              <p className="mt-2 font-heading text-2xl font-bold tabular-nums md:text-3xl">{ringkasan.rataTerisi}%</p>
              <Progress value={ringkasan.rataTerisi} className="mt-2 h-1.5" />
            </Card>
          </section>
        )
      )}

      {/* Kartu utama Daftar Event lebar penuh */}
      <Card className="bg-white">
        <CardHeader className="gap-4 border-b border-border-default/70 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>Daftar Event Terjadwal</CardTitle>
              <CardDescription>Pilih event untuk mengubah detail, cek presensi, atau buat promosi AI.</CardDescription>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Tab filter status */}
            <div
              role="group"
              aria-label="Filter status event"
              className="inline-flex w-fit items-center gap-1 rounded-xl bg-bg-card/85 p-1"
            >
              {(
                [
                  { id: 'semua', label: 'Semua', jumlah: ringkasan.total },
                  { id: 'aktif', label: 'Aktif', jumlah: ringkasan.aktif },
                  { id: 'draft', label: 'Draft', jumlah: ringkasan.draft },
                ] as const
              ).map((tab) => {
                const aktifTab = filterStatus === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={aktifTab}
                    onClick={() => setFilterStatus(tab.id)}
                    className={cn(
                      'inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-all duration-200 ease-lembut',
                      aktifTab
                        ? 'bg-white font-semibold text-text-primary shadow-xs'
                        : 'text-text-secondary hover:text-text-primary',
                    )}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={cn(
                        'rounded-full px-1.5 py-0.5 text-[11px] tabular-nums',
                        aktifTab ? 'bg-bg-card text-primary' : 'bg-bg-page/70 text-text-secondary',
                      )}
                    >
                      {tab.jumlah}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Kolom cari */}
            <div className="relative w-full sm:max-w-xs">
              <Search
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-text-secondary"
              />
              <input
                type="search"
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                placeholder="Cari judul, lokasi, atau kolaborator..."
                aria-label="Cari event"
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
          {state.status === 'loading' && (
            <KerangkaMuat label="Memuat daftar event" className="divide-y divide-border-default/60 p-5">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-56" />
                    <Skeleton className="h-3.5 w-72" />
                  </div>
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-9 w-20" />
                    <Skeleton className="h-9 w-24" />
                    <Skeleton className="h-9 w-28" />
                  </div>
                </div>
              ))}
            </KerangkaMuat>
          )}

          {state.status === 'error' && (
            <div className="space-y-3 p-5">
              <Alert gaya="error" judul="Daftar event belum bisa dimuat">
                {state.pesan}
              </Alert>
              <Button variant="secondary" onClick={ulangi}>
                Coba lagi
              </Button>
            </div>
          )}

          {state.status === 'success' && semua.length === 0 && (
            <div className="p-6">
              <Alert gaya="info" judul="Belum ada event">
                Klik &ldquo;Buat Event Baru&rdquo; di pojok kanan atas untuk membuat event pertama, lalu buka Generator
                Promosi.
              </Alert>
            </div>
          )}

          {state.status === 'success' && semua.length > 0 && tersaring.length === 0 && (
            <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
              <p className="font-heading text-lg font-bold">Tidak ada event yang cocok</p>
              <p className="max-w-sm text-sm text-text-secondary">
                Coba ubah kata kunci pencarian atau pilih tab status lainnya.
              </p>
              <Button
                variant="secondary"
                onClick={() => {
                  setFilterStatus('semua')
                  setCari('')
                }}
              >
                Reset filter
              </Button>
            </div>
          )}

          {state.status === 'success' && tersaring.length > 0 && (
            <div ref={awalDaftarRef}>
              {/* Desktop: Tabel shadcn lebar penuh */}
              <div className="hidden lg:block">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-bg-card/35 hover:bg-bg-card/35">
                      <TableHead className="pl-5">Event &amp; Kolaborator</TableHead>
                      <TableHead>Jadwal &amp; Lokasi</TableHead>
                      <TableHead>Okupansi</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="pr-5 text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {halamanEvent.isi.map((e) => {
                      const persen = e.kuota > 0 ? Math.min(100, Math.round((e.terdaftar / e.kuota) * 100)) : 0
                      const penuh = e.terdaftar >= e.kuota
                      const sedangDipilih = sheetBuka && !baru && form.id === e.id
                      return (
                        <TableRow key={e.id} className={cn(sedangDipilih && 'bg-bg-card/55')}>
                          <TableCell className="max-w-[240px] py-3.5 pl-5 whitespace-normal">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => pilih(e)}
                                className="cursor-pointer text-left font-semibold text-text-primary transition-colors hover:text-primary hover:underline"
                              >
                                {e.judul}
                              </button>
                              <span className="rounded-full bg-bg-card px-2 py-0.5 text-[11px] font-medium text-text-secondary">
                                {labelTema(temaEvent(e))}
                              </span>
                            </div>
                            <p className="mt-0.5 truncate text-xs text-text-secondary">
                              {labelKolaborator(e.kolaborator)}
                            </p>
                          </TableCell>

                          <TableCell className="max-w-[220px] py-3.5 whitespace-normal">
                            <p className="text-sm font-medium text-text-primary">
                              {formatTanggal(e.tanggal)} · <span className="text-text-secondary">{e.jam}</span>
                            </p>
                            <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-text-secondary">
                              <MapPin className="size-3.5 shrink-0" aria-hidden />
                              <span className="truncate">{e.tempatNama}</span>
                            </p>
                          </TableCell>

                          <TableCell className="py-3.5">
                            <div className="w-24 space-y-1.5">
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-semibold text-text-primary">
                                  {e.terdaftar}/{e.kuota}
                                </span>
                                <span className={cn('font-medium', penuh ? 'text-highlight' : 'text-text-secondary')}>
                                  {persen}%
                                </span>
                              </div>
                              <Progress
                                value={persen}
                                className="h-1.5"
                                indicatorClassName={penuh ? 'bg-highlight' : 'bg-accent'}
                              />
                            </div>
                          </TableCell>

                          <TableCell className="py-3.5">
                            <StatusBadge status={e.status} />
                          </TableCell>

                          <TableCell className="py-3.5 pr-5 text-right">
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <Button
                                variant="secondary"
                                onClick={() => pilih(e)}
                                className="h-9 rounded-lg px-2.5 text-xs"
                              >
                                <Pencil className="size-3.5" aria-hidden />
                                Ubah
                              </Button>
                              {/* Pendaftar & Feedback ringkas jadi ikon di bawah 2xl agar keempat aksi muat di 1280px */}
                              <Button asChild variant="secondary" className="h-9 rounded-lg px-2.5 text-xs">
                                <Link to={`/admin/pendaftar?event=${encodeURIComponent(e.id)}`} title="Pendaftar">
                                  <Users className="size-3.5" aria-hidden />
                                  <span className="sr-only 2xl:not-sr-only">Pendaftar</span>
                                </Link>
                              </Button>
                              <Button asChild variant="secondary" className="h-9 rounded-lg px-2.5 text-xs">
                                <Link to={`/admin/event/${encodeURIComponent(e.id)}/feedback`} title="Feedback">
                                  <MessageSquareText className="size-3.5" aria-hidden />
                                  <span className="sr-only 2xl:not-sr-only">Feedback</span>
                                </Link>
                              </Button>
                              <Button asChild className="h-9 rounded-lg px-2.5 text-xs">
                                <Link to={`/admin/promosi?event=${encodeURIComponent(e.id)}`}>
                                  <Sparkles className="size-3.5" aria-hidden />
                                  Promosi AI
                                </Link>
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile & Tablet: daftar kartu lega dengan target sentuh >= 44px */}
              <div className="divide-y divide-border-default/70 lg:hidden">
                {halamanEvent.isi.map((e) => {
                  const persen = e.kuota > 0 ? Math.min(100, Math.round((e.terdaftar / e.kuota) * 100)) : 0
                  const penuh = e.terdaftar >= e.kuota
                  return (
                    <article key={e.id} className="space-y-3 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-semibold text-text-primary">{e.judul}</h3>
                          <p className="mt-0.5 text-xs text-text-secondary">
                            {labelTema(temaEvent(e))} · {labelKolaborator(e.kolaborator)}
                          </p>
                        </div>
                        <StatusBadge status={e.status} />
                      </div>
                      <p className="text-xs text-text-secondary">
                        {formatTanggal(e.tanggal)} · {e.jam} · {e.tempatNama}
                      </p>
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-text-secondary">
                            Peserta terdaftar: <b className="text-text-primary">{e.terdaftar}</b>/{e.kuota}
                          </span>
                          <span className={cn('font-semibold', penuh ? 'text-highlight' : 'text-accent')}>
                            {persen}%
                          </span>
                        </div>
                        <Progress
                          value={persen}
                          className="h-1.5"
                          indicatorClassName={penuh ? 'bg-highlight' : 'bg-accent'}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-4">
                        <Button variant="secondary" onClick={() => pilih(e)} className="h-11">
                          <Pencil className="size-4" aria-hidden />
                          Ubah
                        </Button>
                        <Button asChild variant="secondary" className="h-11">
                          <Link to={`/admin/pendaftar?event=${encodeURIComponent(e.id)}`}>
                            <Users className="size-4" aria-hidden />
                            Pendaftar
                          </Link>
                        </Button>
                        <Button asChild variant="secondary" className="h-11">
                          <Link to={`/admin/event/${encodeURIComponent(e.id)}/feedback`}>
                            <MessageSquareText className="size-4" aria-hidden />
                            Feedback
                          </Link>
                        </Button>
                        <Button asChild className="h-11">
                          <Link to={`/admin/promosi?event=${encodeURIComponent(e.id)}`}>
                            <Sparkles className="size-4" aria-hidden />
                            Promosi AI
                          </Link>
                        </Button>
                      </div>
                    </article>
                  )
                })}
              </div>

              <Paginasi
                {...halamanEvent}
                satuan="event"
                label="Halaman daftar event"
                onUbah={(h) => {
                  halamanEvent.keHalaman(h)
                  gulirBilaTerlewat(awalDaftarRef.current)
                }}
                className="border-t border-border-default/70 px-4 py-2 lg:px-5"
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Slide-over Sheet untuk Form Buat / Ubah Event */}
      <Sheet
        open={sheetBuka}
        onOpenChange={(terbuka) => {
          setSheetBuka(terbuka)
          if (!terbuka) setKonfirmasiHapus(false)
        }}
        busy={sibuk}
        bodyRef={sheetBodyRef}
        title={baru ? 'Buat Event Baru' : 'Ubah Detail Event'}
        description={
          baru
            ? 'Isi detail kelas atau workshop. Simpan sebagai draft bila belum siap ditampilkan ke peserta.'
            : `Mengubah data "${form.judul || 'event'}". Perubahan aktif langsung terlihat di halaman peserta.`
        }
        footer={
          !baru && konfirmasiHapus ? (
            terdaftar > 0 ? (
              <div
                aria-live="polite"
                className="flex animate-muncul-lembut flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-warning sm:text-sm">
                    Tidak bisa dihapus ({terdaftar} pendaftar)
                  </p>
                  <p className="text-xs text-text-secondary">
                    {form.status === 'aktif'
                      ? 'Ubah status ke Draft lalu simpan jika ingin menyembunyikan dari peserta.'
                      : 'Event ini sudah berstatus Draft dan tidak tampil ke peserta.'}
                  </p>
                </div>
                <div className="flex items-center gap-2 sm:shrink-0">
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={sibuk}
                    onClick={() => setKonfirmasiHapus(false)}
                    className="flex-1 px-4 sm:flex-initial"
                  >
                    Kembali
                  </Button>
                  {form.status === 'aktif' && (
                    <Button
                      type="button"
                      disabled={sibuk}
                      onClick={() => {
                        ubah('status', 'draft')
                        setKonfirmasiHapus(false)
                      }}
                      className="flex-1 px-4 whitespace-nowrap sm:flex-initial"
                    >
                      Set ke Draft
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              <div
                aria-live="polite"
                className="flex animate-muncul-lembut flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <p className="text-xs font-medium text-error sm:text-sm">Yakin ingin menghapus event ini?</p>
                <div className="flex items-center gap-2 sm:shrink-0">
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={sibuk}
                    onClick={() => setKonfirmasiHapus(false)}
                    className="flex-1 px-4 sm:flex-initial"
                  >
                    Batal
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    loading={proses === 'menghapus'}
                    onClick={hapus}
                    className="flex-1 px-4 whitespace-nowrap sm:flex-initial"
                  >
                    {proses === 'menghapus' ? 'Menghapus...' : 'Ya, Hapus'}
                  </Button>
                </div>
              </div>
            )
          ) : (
            <div className="flex items-center justify-between gap-2">
              {!baru && (
                <Button
                  type="button"
                  variant="destructive"
                  disabled={sibuk}
                  aria-label="Hapus event"
                  title="Hapus event"
                  onClick={() => setKonfirmasiHapus(true)}
                  className="w-11 shrink-0 px-0 sm:w-auto sm:px-4"
                >
                  <Trash2 className="size-4" aria-hidden />
                  <span className="hidden sm:inline">Hapus</span>
                </Button>
              )}
              <div className="flex flex-1 items-center justify-end gap-2 sm:ml-auto sm:flex-initial">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={sibuk}
                  onClick={() => setSheetBuka(false)}
                  className={cn('px-4 sm:px-5', baru ? 'flex-1 sm:flex-initial' : 'shrink-0')}
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  form="form-event"
                  loading={proses === 'menyimpan'}
                  className={cn('px-4 whitespace-nowrap sm:flex-initial sm:px-5', baru ? 'flex-[1.5]' : 'flex-1')}
                >
                  {proses === 'menyimpan' ? 'Menyimpan...' : 'Simpan Event'}
                </Button>
              </div>
            </div>
          )
        }
      >
        <form id="form-event" onSubmit={simpan} noValidate className="space-y-4">
          {jumlahGalat > 0 && (
            <Alert gaya="error" judul="Event belum bisa disimpan">
              Periksa {jumlahGalat} kolom yang ditandai merah, lalu simpan lagi.
            </Alert>
          )}
          {galatServer && (
            <Alert gaya="error" judul="Penyimpanan gagal">
              {galatServer}
            </Alert>
          )}
          <Field
            label="Judul Event *"
            value={form.judul}
            onChange={(e) => ubah('judul', e.target.value)}
            galat={galat.judul}
            bantuan="Akan tampil di katalog & materi promosi AI"
            disabled={sibuk}
          />
          <div className="space-y-1.5">
            <label htmlFor={temaId} className="block text-sm font-medium text-text-primary">
              Tema Kegiatan *
            </label>
            <Select value={form.tema} onValueChange={(v) => ubah('tema', v as Tema)} disabled={sibuk}>
              <SelectTrigger id={temaId} aria-describedby={`${temaId}-bantuan`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DAFTAR_TEMA.map((t) => (
                  <SelectItem key={t} value={t}>
                    {labelTema(t)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p id={`${temaId}-bantuan`} className="text-xs text-text-secondary">
              Kategori resmi Javara (kontrak v1.2) untuk katalog &amp; dashboard
            </p>
          </div>
          <TextareaField
            label="Deskripsi *"
            value={form.deskripsi}
            onChange={(e) => ubah('deskripsi', e.target.value)}
            galat={galat.deskripsi}
            bantuan="Jelaskan apa yang akan dipelajari peserta"
            disabled={sibuk}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Tanggal *"
              type="date"
              value={form.tanggal}
              onChange={(e) => ubah('tanggal', e.target.value)}
              galat={galat.tanggal}
              disabled={sibuk}
            />
            <Field
              label="Jam Mulai (WIB) *"
              type="time"
              value={form.jam}
              onChange={(e) => ubah('jam', e.target.value)}
              galat={galat.jam}
              disabled={sibuk}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor={lokasiId} className="block text-sm font-medium text-text-primary">
              Lokasi *
            </label>
            <Select value={form.lokasi} onValueChange={(v) => ubah('lokasi', v as Lokasi)} disabled={sibuk}>
              <SelectTrigger id={lokasiId} aria-describedby={`${lokasiId}-bantuan`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Javara Store Kemang">Javara Store Kemang</SelectItem>
                <SelectItem value="Lokasi Mitra">Lokasi Mitra</SelectItem>
              </SelectContent>
            </Select>
            <p id={`${lokasiId}-bantuan`} className="text-xs text-text-secondary">
              Pilih cabang Kemang atau lokasi mitra
            </p>
          </div>
          <Field
            label="Nama Tempat *"
            value={form.tempatNama}
            onChange={(e) => ubah('tempatNama', e.target.value)}
            galat={galat.tempatNama}
            bantuan="Contoh: Javara Store Kemang, Jakarta Selatan"
            disabled={sibuk}
          />
          <Field
            label="Kolaborator (opsional)"
            value={form.kolaborator}
            onChange={(e) => ubah('kolaborator', e.target.value)}
            galat={galat.kolaborator}
            bantuan="Restoran, chef, atau komunitas mitra. Kosongkan jika event mandiri Javara"
            disabled={sibuk}
          />
          <TextareaField
            label="Agenda (satu baris per sesi)"
            value={form.agenda}
            onChange={(e) => ubah('agenda', e.target.value)}
            bantuan="Contoh: 10:00 WIB — Pengenalan rempah"
            disabled={sibuk}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Target Peserta *"
              type="number"
              inputMode="numeric"
              value={form.kuota}
              onChange={(e) => ubah('kuota', e.target.value)}
              galat={galat.kuota}
              bantuan={baru ? 'Jumlah kursi tersedia' : `Saat ini ${terdaftar} pendaftar`}
              disabled={sibuk}
            />
            <div className="space-y-1.5">
              <label htmlFor={statusId} className="block text-sm font-medium text-text-primary">
                Status Kegiatan
              </label>
              <Select
                value={form.status}
                onValueChange={(v) => ubah('status', v as 'aktif' | 'draft')}
                disabled={sibuk}
              >
                <SelectTrigger id={statusId} aria-describedby={`${statusId}-bantuan`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="aktif">Dipublikasikan (Aktif)</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                </SelectContent>
              </Select>
              <p id={`${statusId}-bantuan`} className="text-xs text-text-secondary">
                Draft tidak tampil ke peserta
              </p>
            </div>
          </div>
        </form>
      </Sheet>
    </div>
  )
}
