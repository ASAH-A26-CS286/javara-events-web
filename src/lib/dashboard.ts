import { api } from '@/lib/api'
import { barisDariBE, buka, feedbackDariBE, type BarisBE, type FeedbackBE } from '@/lib/kontrak'

export type Lokasi = 'Javara Store Kemang' | 'Lokasi Mitra'

/** Satu baris performa event. Angka hadir diisi dari tanda hadir di WBS 3.3.3. */
export interface BarisEvent {
  id: string
  judul: string
  tema: string
  lokasi: Lokasi
  bulan: string // "2026-11"
  target: number
  pendaftar: number
  hadir: number
}

/** Hasil klasifikasi sentimen oleh model AI (WBS 5.x). confidence 0-1. */
export interface Feedback {
  id: string
  eventId: string
  sentimen: 'positif' | 'negatif'
  confidence: number
  teks: string
  sumber: string // contoh: "H+1 Telegram"
}

export interface DataDashboard {
  events: BarisEvent[]
  feedback: Feedback[]
}

const pakaiDummy = import.meta.env.VITE_USE_DUMMY !== 'false'
const tunda = (ms: number) => new Promise((r) => setTimeout(r, ms))

const K: Lokasi = 'Javara Store Kemang'
const M: Lokasi = 'Lokasi Mitra'
// Data synthetic tim (WBS 12.2.3). Bukan data transaksi nyata.
const events: BarisEvent[] = [
  {
    id: 'e1',
    judul: 'Kelas Rempah Nusantara',
    tema: 'Rempah',
    lokasi: K,
    bulan: '2026-08',
    target: 30,
    pendaftar: 26,
    hadir: 21,
  },
  {
    id: 'e2',
    judul: 'Workshop Kopi Nusantara',
    tema: 'Kopi',
    lokasi: M,
    bulan: '2026-09',
    target: 25,
    pendaftar: 19,
    hadir: 14,
  },
  {
    id: 'e3',
    judul: 'Dasar Fermentasi Tempe',
    tema: 'Fermentasi',
    lokasi: K,
    bulan: '2026-09',
    target: 30,
    pendaftar: 27,
    hadir: 22,
  },
  {
    id: 'e4',
    judul: 'Jelajah Gula Aren',
    tema: 'Rempah',
    lokasi: M,
    bulan: '2026-10',
    target: 25,
    pendaftar: 18,
    hadir: 13,
  },
  {
    id: 'e5',
    judul: 'Festival Jamu Nusantara',
    tema: 'Jamu',
    lokasi: K,
    bulan: '2026-10',
    target: 20,
    pendaftar: 20,
    hadir: 17,
  },
  {
    id: 'e6',
    judul: 'Kelas Rempah Nusantara Seri 2',
    tema: 'Rempah',
    lokasi: K,
    bulan: '2026-11',
    target: 30,
    pendaftar: 24,
    hadir: 21,
  },
  {
    id: 'e7',
    judul: 'Workshop Fermentasi Kluwek',
    tema: 'Fermentasi',
    lokasi: K,
    bulan: '2026-11',
    target: 30,
    pendaftar: 27,
    hadir: 23,
  },
  {
    id: 'e8',
    judul: 'Kopi dan Rempah di Kafe Mitra',
    tema: 'Kopi',
    lokasi: M,
    bulan: '2026-11',
    target: 25,
    pendaftar: 20,
    hadir: 15,
  },
  {
    id: 'e9',
    judul: 'Jamu Rumahan untuk Pemula',
    tema: 'Jamu',
    lokasi: M,
    bulan: '2026-12',
    target: 25,
    pendaftar: 21,
    hadir: 16,
  },
  {
    id: 'e10',
    judul: 'Workshop Fermentasi Tempe Lanjutan',
    tema: 'Fermentasi',
    lokasi: M,
    bulan: '2026-12',
    target: 20,
    pendaftar: 17,
    hadir: 14,
  },
]

const feedback: Feedback[] = [
  {
    id: 'f1',
    eventId: 'e1',
    sentimen: 'positif',
    confidence: 0.96,
    teks: 'Materinya jelas dan saya jadi tahu cara memilih rempah segar.',
    sumber: 'H+1 Telegram',
  },
  {
    id: 'f2',
    eventId: 'e1',
    sentimen: 'positif',
    confidence: 0.93,
    teks: 'Pengajarnya ramah, hasilnya bisa langsung dipraktikkan di rumah.',
    sumber: 'H+1 Telegram',
  },
  {
    id: 'f3',
    eventId: 'e1',
    sentimen: 'negatif',
    confidence: 0.82,
    teks: 'Waktu praktik terlalu singkat, belum sempat mencoba semua bumbu.',
    sumber: 'H+1 Telegram',
  },
  {
    id: 'f4',
    eventId: 'e2',
    sentimen: 'positif',
    confidence: 0.9,
    teks: 'Sesi cupping-nya seru, tempatnya nyaman.',
    sumber: 'H+1 Telegram',
  },
  {
    id: 'f5',
    eventId: 'e2',
    sentimen: 'negatif',
    confidence: 0.88,
    teks: 'Lokasi mitra susah dicari dan parkirnya penuh.',
    sumber: 'H+1 Telegram',
  },
  {
    id: 'f6',
    eventId: 'e3',
    sentimen: 'positif',
    confidence: 0.95,
    teks: 'Pertama kali bikin tempe sendiri, mudah diikuti.',
    sumber: 'H+1 Telegram',
  },
  {
    id: 'f7',
    eventId: 'e3',
    sentimen: 'positif',
    confidence: 0.91,
    teks: 'Bahan dan alat sudah disiapkan, jadi tinggal praktik.',
    sumber: 'H+1 Telegram',
  },
  {
    id: 'f8',
    eventId: 'e4',
    sentimen: 'negatif',
    confidence: 0.79,
    teks: 'Acara mulai terlambat hampir 30 menit.',
    sumber: 'H+1 Telegram',
  },
  {
    id: 'f9',
    eventId: 'e4',
    sentimen: 'positif',
    confidence: 0.87,
    teks: 'Cerita tentang petani gula aren sangat menarik.',
    sumber: 'H+1 Telegram',
  },
  {
    id: 'f10',
    eventId: 'e5',
    sentimen: 'positif',
    confidence: 0.94,
    teks: 'Banyak variasi jamu dan boleh dicicipi semua.',
    sumber: 'H+1 Telegram',
  },
  {
    id: 'f11',
    eventId: 'e5',
    sentimen: 'positif',
    confidence: 0.89,
    teks: 'Suasananya meriah, cocok untuk dibawa bersama teman.',
    sumber: 'H+1 Telegram',
  },
  {
    id: 'f12',
    eventId: 'e6',
    sentimen: 'positif',
    confidence: 0.92,
    teks: 'Seri kedua lebih mendalam, saya suka bagian aroma rempah.',
    sumber: 'H+1 Telegram',
  },
  {
    id: 'f13',
    eventId: 'e6',
    sentimen: 'positif',
    confidence: 0.9,
    teks: 'Pembahasannya runtut dan peralatan memadai.',
    sumber: 'H+1 Telegram',
  },
  {
    id: 'f14',
    eventId: 'e7',
    sentimen: 'negatif',
    confidence: 0.91,
    teks: 'Ruang workshop agak sempit saat sesi plating dan audio belakang kurang jelas.',
    sumber: 'H+1 Telegram',
  },
  {
    id: 'f15',
    eventId: 'e7',
    sentimen: 'positif',
    confidence: 0.86,
    teks: 'Kluwek diolah dengan cara yang baru buat saya.',
    sumber: 'H+1 Telegram',
  },
  {
    id: 'f16',
    eventId: 'e7',
    sentimen: 'positif',
    confidence: 0.9,
    teks: 'Instruktur sabar menjawab pertanyaan peserta.',
    sumber: 'H+1 Telegram',
  },
  {
    id: 'f17',
    eventId: 'e8',
    sentimen: 'negatif',
    confidence: 0.84,
    teks: 'Kafe ramai sehingga sulit fokus mendengarkan penjelasan.',
    sumber: 'H+1 Telegram',
  },
  {
    id: 'f18',
    eventId: 'e8',
    sentimen: 'positif',
    confidence: 0.88,
    teks: 'Kombinasi kopi dan rempahnya unik.',
    sumber: 'H+1 Telegram',
  },
  {
    id: 'f19',
    eventId: 'e9',
    sentimen: 'positif',
    confidence: 0.93,
    teks: 'Resep jamu mudah ditiru, harga bahan terjangkau.',
    sumber: 'H+1 Telegram',
  },
  {
    id: 'f20',
    eventId: 'e9',
    sentimen: 'negatif',
    confidence: 0.77,
    teks: 'Pengumuman perubahan jam kurang jelas sehingga saya hampir terlambat.',
    sumber: 'H+1 Telegram',
  },
  {
    id: 'f21',
    eventId: 'e10',
    sentimen: 'positif',
    confidence: 0.94,
    teks: 'Materi lanjutan sangat bermanfaat untuk usaha rumahan saya.',
    sumber: 'H+1 Telegram',
  },
]

export async function ambilDashboard(): Promise<DataDashboard> {
  if (pakaiDummy) {
    await tunda(700)
    return { events: events.map((e) => ({ ...e })), feedback: feedback.map((f) => ({ ...f })) }
  }
  // Baris event diambil dari ringkasan BE; angka rasio tetap dihitung di FE dari baris ini.
  const [ringkasan, mentah] = await Promise.all([api.get('/dashboard/summary'), ambilSemuaFeedback()])
  const isi = buka<{ events?: BarisBE[] }>(ringkasan.data)
  return { events: (isi.events ?? []).map(barisDariBE), feedback: feedbackDariBE(mentah) }
}

// /feedbacks berpaginasi (maks 100 per halaman); ambil semua halaman, dibatasi 20 halaman.
async function ambilSemuaFeedback(): Promise<FeedbackBE[]> {
  const semua: FeedbackBE[] = []
  for (let page = 1; page <= 20; page++) {
    const d = buka<{ items?: FeedbackBE[]; pagination?: { total_pages?: number } }>(
      (await api.get('/feedbacks', { params: { limit: 100, page } })).data,
    )
    semua.push(...(d.items ?? []))
    if (page >= (d.pagination?.total_pages ?? 1)) break
  }
  return semua
}

// ---------- Filter dan agregasi (dihitung di klien dari baris event) ----------

export const PERIODE = [
  { nilai: 'semua', label: 'Semua periode', bulan: null },
  { nilai: 'nov-des', label: 'Nov – Des 2026', bulan: ['2026-11', '2026-12'] },
  { nilai: 'sep-okt', label: 'Sep – Okt 2026', bulan: ['2026-09', '2026-10'] },
  { nilai: 'agu', label: 'Agu 2026', bulan: ['2026-08'] },
] as const

export interface Filter {
  lokasi: 'semua' | Lokasi
  periode: string
  tema: 'semua' | string
}

/** Daftar opsi filter periode: preset bawaan + bulan lain dari BE jika ada di luar Agu–Des 2026. */
export function opsiPeriode(ev: BarisEvent[]): { nilai: string; label: string }[] {
  const semuaBulan = [...new Set(ev.map((e) => e.bulan))].sort()
  const bulanPreset = new Set<string>(PERIODE.flatMap((p) => (p.bulan ? [...p.bulan] : [])))
  const presetCocok = PERIODE.filter((p) => !p.bulan || ev.length === 0 || p.bulan.some((b) => semuaBulan.includes(b)))
  const tambahan = semuaBulan
    .filter((b) => !bulanPreset.has(b))
    .reverse()
    .map((b) => ({ nilai: b, label: `${labelBulan(b) ?? b} ${b.slice(0, 4)}` }))
  return [...presetCocok.map(({ nilai, label }) => ({ nilai, label })), ...tambahan]
}

export function terapkanFilter(data: DataDashboard, f: Filter): DataDashboard {
  const preset = PERIODE.find((p) => p.nilai === f.periode)
  const cocokPeriode = (b: string) => {
    if (f.periode === 'semua') return true
    if (preset) return preset.bulan ? (preset.bulan as readonly string[]).includes(b) : true
    return b === f.periode
  }
  const ev = data.events.filter(
    (e) =>
      (f.lokasi === 'semua' || e.lokasi === f.lokasi) &&
      (f.tema === 'semua' || e.tema === f.tema) &&
      cocokPeriode(e.bulan),
  )
  const ids = new Set(ev.map((e) => e.id))
  return { events: ev, feedback: data.feedback.filter((x) => ids.has(x.eventId)) }
}

export interface Ringkasan {
  target: number
  pendaftar: number
  hadir: number
}
export const jumlahkan = (ev: BarisEvent[]): Ringkasan =>
  ev.reduce(
    (a, e) => ({ target: a.target + e.target, pendaftar: a.pendaftar + e.pendaftar, hadir: a.hadir + e.hadir }),
    { target: 0, pendaftar: 0, hadir: 0 },
  )

/** Pembagian aman: kembalikan null jika penyebut 0 agar UI menampilkan "-" dan bukan NaN. */
export const rasio = (a: number, b: number) => (b > 0 ? a / b : null)
export const persen = (r: number | null) => (r === null ? '–' : `${(r * 100).toFixed(1).replace('.', ',')}%`)

/** Definisi metrik (WBS 3.6.2). Dipakai tooltip dan halaman Bantuan admin. */
export const DEFINISI = {
  fill: { nama: 'Fill Rate', rumus: 'Pendaftar ÷ Target', arti: 'Seberapa penuh kuota terisi oleh pendaftar.' },
  attendance: {
    nama: 'Attendance Rate',
    rumus: 'Hadir ÷ Pendaftar',
    arti: 'Dari yang mendaftar, berapa yang benar-benar datang. Kebalikannya adalah no-show (1 − attendance).',
  },
  achievement: {
    nama: 'Achievement Rate',
    rumus: 'Hadir ÷ Target',
    arti: 'Seberapa dekat jumlah peserta hadir dengan target awal.',
  },
  positif: {
    nama: 'Positive Feedback',
    rumus: 'Feedback positif ÷ Total feedback',
    arti: 'Porsi feedback peserta yang diklasifikasikan positif oleh model AI.',
  },
} as const

export function tren(ev: BarisEvent[]) {
  const bulan = [...new Set(ev.map((e) => e.bulan))].sort()
  return bulan.map((b) => {
    const s = jumlahkan(ev.filter((e) => e.bulan === b))
    return { bulan: b, fill: rasio(s.pendaftar, s.target), attendance: rasio(s.hadir, s.pendaftar), ...s }
  })
}

export function positifPerEvent(ev: BarisEvent[], fb: Feedback[]) {
  return ev
    .map((e) => {
      const f = fb.filter((x) => x.eventId === e.id)
      return { id: e.id, judul: e.judul, total: f.length, positif: f.filter((x) => x.sentimen === 'positif').length }
    })
    .filter((x) => x.total > 0)
}

const NAMA_BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
export const labelBulan = (b: string) => NAMA_BULAN[Number(b.slice(5, 7)) - 1]
