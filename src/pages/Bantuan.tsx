import { Akordeon, type ButirAkordeon } from '@/components/ui/accordion'
import { DEFINISI } from '@/lib/dashboard'

// Halaman bantuan khusus admin. FAQ peserta ada di bagian FAQ Beranda (/#faq).

function Daftar({ judul, butir }: { judul: string; butir: ButirAkordeon[] }) {
  return (
    <section className="space-y-3" aria-label={judul}>
      <h2 className="text-xl font-semibold md:text-2xl">{judul}</h2>
      <Akordeon
        butir={butir}
        className="rounded-xl border border-border-default bg-bg-card"
        itemClassName="px-4 py-2.5 md:px-5"
        ikonClassName="text-primary"
        isiClassName="space-y-2"
      />
    </section>
  )
}

const admin: ButirAkordeon[] = [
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

const metrik: ButirAkordeon[] = Object.values(DEFINISI).map((d) => ({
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
