import { useId, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Calculator,
  CalendarDays,
  ChevronDown,
  CircleHelp,
  Globe,
  Sparkles,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { DEFINISI } from '@/lib/dashboard'
import { cn } from '@/lib/utils'

// Halaman bantuan khusus admin. FAQ peserta ada di bagian FAQ Beranda (/#faq).

interface Butir {
  t: string
  lencana?: string
  j: ReactNode
}

interface LangkahAlur {
  nomor: string
  judul: string
  ringkas: string
  tautan: string
  labelTautan: string
  ikon: LucideIcon
  warnaIkon: string
}

const alurKerja: LangkahAlur[] = [
  {
    nomor: 'Langkah 1',
    judul: 'Buat & Simpan Draft',
    ringkas: 'Buat event beserta jadwal dan lokasi, lalu simpan sebagai draft.',
    tautan: '/admin',
    labelTautan: 'Kelola Event',
    ikon: CalendarDays,
    warnaIkon: 'bg-primary/10 text-primary',
  },
  {
    nomor: 'Langkah 2',
    judul: 'Buat Materi Promosi',
    ringkas: 'Buat materi promosi AI, lalu tinjau atau edit caption dan poster.',
    tautan: '/admin/promosi',
    labelTautan: 'Generator Promosi',
    ikon: Sparkles,
    warnaIkon: 'bg-highlight/10 text-highlight',
  },
  {
    nomor: 'Langkah 3',
    judul: 'Publikasikan Event',
    ringkas: 'Kembali ke Kelola Event, ubah status menjadi Dipublikasikan (Aktif), lalu simpan.',
    tautan: '/admin',
    labelTautan: 'Kelola Event',
    ikon: Globe,
    warnaIkon: 'bg-accent/15 text-accent',
  },
  {
    nomor: 'Langkah 4',
    judul: 'Pantau & Check-in',
    ringkas: 'Pantau daftar pendaftar dan lakukan check-in peserta saat acara berlangsung.',
    tautan: '/admin/pendaftar',
    labelTautan: 'Pendaftar & Hadir',
    ikon: Users,
    warnaIkon: 'bg-success-bg text-success',
  },
  {
    nomor: 'Langkah 5',
    judul: 'Evaluasi Dashboard',
    ringkas: 'Lihat Dashboard & Feedback setelah event untuk meninjau performa dan ulasan.',
    tautan: '/admin/dashboard',
    labelTautan: 'Dashboard & Feedback',
    ikon: BarChart3,
    warnaIkon: 'bg-info-bg text-info',
  },
]

const panduanAdmin: Butir[] = [
  {
    t: 'Alur kerja admin dari awal sampai akhir (5 langkah)',
    j: (
      <ol className="list-decimal space-y-1.5 pl-5">
        <li>Buat event dan simpan sebagai draft.</li>
        <li>Buat materi promosi, tinjau/edit caption dan poster.</li>
        <li>Kembali ke Kelola Event, ubah status menjadi Dipublikasikan (Aktif), lalu simpan.</li>
        <li>Pantau pendaftar dan lakukan check-in.</li>
        <li>Lihat Dashboard &amp; Feedback setelah event.</li>
      </ol>
    ),
  },
  {
    t: 'Kenapa event tidak bisa dihapus?',
    j: (
      <p>
        Event yang sudah punya pendaftar tidak bisa dihapus agar data peserta tidak hilang. Ubah statusnya menjadi draft
        jika tidak ingin ditampilkan.
      </p>
    ),
  },
  {
    t: 'Apakah hasil Generator Promosi langsung bisa dipakai?',
    j: (
      <p>
        Tidak. Semua hasil adalah draft AI dan wajib ditinjau. Periksa tanggal, tempat, dan klaim sebelum menyalin
        caption atau mengunduh gambar.
      </p>
    ),
  },
  {
    t: 'Gambar gagal dibuat, harus bagaimana?',
    j: <p>Caption tetap tersimpan. Tekan Ulangi Gambar untuk mencoba lagi tanpa membuat ulang caption.</p>,
  },
  {
    t: 'Dari mana angka di dashboard?',
    j: (
      <p>
        Pada prototipe ini seluruh angka berasal dari data synthetic tim, bukan data transaksi nyata. Jumlah hadir
        mengikuti tanda hadir di menu Pendaftar &amp; Hadir.
      </p>
    ),
  },
  {
    t: 'Seberapa bisa dipercaya klasifikasi feedback?',
    j: (
      <p>
        Sentimen dibuat otomatis oleh model AI, lengkap dengan nilai confidence. Nilai rendah berarti model kurang
        yakin. Baca teks aslinya sebelum mengambil keputusan.
      </p>
    ),
  },
]

const metrikDashboard: Butir[] = Object.values(DEFINISI).map((d) => ({
  t: d.nama,
  lencana: d.rumus,
  j: <p>{d.arti}</p>,
}))

function DaftarAkordeon({
  judul,
  deskripsi,
  ikon: Ikon,
  warnaIkon,
  butir,
  bukaAwal = 0,
}: {
  judul: string
  deskripsi: string
  ikon: LucideIcon
  warnaIkon: string
  butir: Butir[]
  bukaAwal?: number | null
}) {
  const [aktif, setAktif] = useState<number | null>(bukaAwal)
  const prefixId = useId()

  return (
    <Card className="bg-white">
      <CardHeader className="border-b border-border-default/70 pb-4">
        <CardTitle className="flex items-center gap-2">
          <span className={cn('grid size-7 shrink-0 place-items-center rounded-lg', warnaIkon)}>
            <Ikon className="size-4" aria-hidden />
          </span>
          <h2>{judul}</h2>
        </CardTitle>
        <CardDescription className="text-xs">{deskripsi}</CardDescription>
      </CardHeader>

      <CardContent className="divide-y divide-border-default/70 p-0">
        {butir.map((b, indeks) => {
          const terbuka = aktif === indeks
          const panelId = `${prefixId}-${indeks}`
          return (
            <div key={b.t}>
              <button
                type="button"
                aria-expanded={terbuka}
                aria-controls={panelId}
                onClick={() => setAktif(terbuka ? null : indeks)}
                className="flex min-h-13 w-full cursor-pointer items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors hover:bg-bg-page/70"
              >
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-text-primary">{b.t}</span>
                  {b.lencana && (
                    <Badge gaya="neutral" className="rounded-md px-2 py-0.5 text-[11px] font-medium">
                      {b.lencana}
                    </Badge>
                  )}
                </div>
                <ChevronDown
                  aria-hidden
                  className={cn(
                    'size-4 shrink-0 text-text-secondary transition-transform duration-300 ease-lembut',
                    terbuka && 'rotate-180 text-primary',
                  )}
                />
              </button>

              <div
                id={panelId}
                className={cn(
                  'grid transition-[grid-template-rows] duration-300 ease-lembut',
                  terbuka ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
                )}
              >
                <div className="overflow-hidden">
                  <div className="px-5 pt-0.5 pb-4 text-sm leading-relaxed text-text-secondary">{b.j}</div>
                </div>
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}

export function BantuanAdmin() {
  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-bold tracking-tight md:text-3xl">Bantuan &amp; Panduan</h1>
          <p className="text-sm text-text-secondary">
            Panduan singkat 5 langkah operasional panel admin dan arti setiap metrik dashboard Javara.
          </p>
        </div>
        <Link
          to="/#faq"
          className="group inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-border-default bg-white px-4 text-sm font-medium text-text-primary shadow-xs transition-colors hover:bg-bg-card/70 sm:self-auto"
        >
          <CircleHelp className="size-4 text-primary" aria-hidden />
          <span>Lihat FAQ Peserta</span>
          <ArrowUpRight
            className="size-4 text-text-secondary transition-transform duration-200 ease-lembut group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden
          />
        </Link>
      </header>

      {/* Ringkasan visual 5 langkah alur kerja admin dengan pintasan langsung ke tiap menu */}
      <section
        aria-label="Alur kerja cepat admin"
        className="grid grid-cols-1 gap-3 xl:grid-cols-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        {alurKerja.map(({ nomor, judul, ringkas, tautan, labelTautan, ikon: Ikon, warnaIkon }) => (
          <Link
            key={nomor}
            to={tautan}
            className="group flex h-full kartu-angkat flex-col rounded-xl border border-border-default bg-white p-4 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className={cn('grid size-8 shrink-0 place-items-center rounded-lg', warnaIkon)}>
                <Ikon className="size-4" aria-hidden />
              </span>
              <span className="text-[11px] font-semibold tracking-wider text-text-secondary uppercase">{nomor}</span>
            </div>
            <h2 className="mt-3 font-heading text-base font-bold text-text-primary">{judul}</h2>
            <p className="mt-1 text-xs leading-relaxed text-text-secondary">{ringkas}</p>
            <span className="mt-auto inline-flex items-center gap-1 pt-3 text-xs font-semibold text-primary">
              {labelTautan}
              <ArrowRight
                className="size-3.5 transition-transform duration-200 ease-lembut group-hover:translate-x-1"
                aria-hidden
              />
            </span>
          </Link>
        ))}
      </section>

      {/* Dua kartu akordeon mulus: Panduan Operasional & Arti Metrik */}
      <div className="grid gap-6 xl:grid-cols-[1.25fr_1fr] xl:items-start">
        <DaftarAkordeon
          judul="Panduan admin"
          deskripsi="Jawaban cepat seputar pengelolaan event, draf promosi AI, dan data feedback."
          ikon={BookOpen}
          warnaIkon="bg-primary/10 text-primary"
          butir={panduanAdmin}
          bukaAwal={0}
        />
        <DaftarAkordeon
          judul="Arti metrik dashboard"
          deskripsi="Rumus dan makna rasio yang tampil di halaman Dashboard & Feedback."
          ikon={Calculator}
          warnaIkon="bg-accent/15 text-accent"
          butir={metrikDashboard}
          bukaAwal={0}
        />
      </div>
    </div>
  )
}
