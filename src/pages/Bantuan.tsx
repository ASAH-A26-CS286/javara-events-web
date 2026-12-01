import { DEFINISI } from '@/lib/dashboard'

// Halaman bantuan khusus admin. FAQ peserta ada di bagian FAQ Beranda (/#faq).

interface Butir {
  t: string
  j: React.ReactNode
}

function Daftar({ judul, butir }: { judul: string; butir: Butir[] }) {
  return (
    <section className="space-y-3" aria-label={judul}>
      <h2 className="text-xl font-semibold md:text-2xl">{judul}</h2>
      <div className="divide-y divide-border-default rounded-xl border border-border-default bg-bg-card">
        {butir.map((b) => (
          <details key={b.t} className="group p-4">
            <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 font-semibold marker:content-none">
              {b.t}
              <span aria-hidden className="text-primary transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <div className="mt-2 space-y-2 text-text-secondary group-open:animate-muncul-lembut">{b.j}</div>
          </details>
        ))}
      </div>
    </section>
  )
}

const admin: Butir[] = [
  {
    t: 'Alur kerja admin dari awal sampai akhir',
    j: (
      <ol className="list-decimal space-y-1 pl-5">
        <li>Buat event di Kelola Event dan simpan sebagai draft.</li>
        <li>Buat materi di Generator Promosi, tinjau, lalu publikasikan event.</li>
        <li>Pantau Pendaftar &amp; Hadir dan tandai peserta yang datang saat check-in.</li>
        <li>Lihat hasil di Dashboard &amp; Feedback setelah acara.</li>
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

const metrik: Butir[] = Object.values(DEFINISI).map((d) => ({
  t: `${d.nama} = ${d.rumus}`,
  j: <p>{d.arti}</p>,
}))

export function BantuanAdmin() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-[28px] font-bold md:text-4xl">Bantuan & Panduan</h1>
        <p className="text-text-secondary">Panduan singkat memakai panel admin Javara.</p>
      </div>
      <Daftar judul="Panduan admin" butir={admin} />
      <Daftar judul="Arti metrik dashboard" butir={metrik} />
    </div>
  )
}
