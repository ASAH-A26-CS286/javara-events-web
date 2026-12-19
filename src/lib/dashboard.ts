import {
  barisDariBE,
  buka,
  feedbackDariBE,
  feedbackEventDariBE,
  lokasiKeBE,
  type BarisBE,
  type HalamanFeedbackBE,
} from '@/lib/kontrak'
import type { Lokasi, StatusEventBE, Tema } from '@/lib/types'

export type { Lokasi }

/** Satu baris performa event. Angka hadir dan ringkasan feedback dihitung di server (`GET /dashboard/summary`). */
export interface BarisEvent {
  id: string
  judul: string
  tema: Tema
  kolaborator: string // string kosong = event mandiri (tanpa kolaborator; filter `collaborator=none`)
  status?: StatusEventBE
  lokasi: Lokasi
  tanggal: string // ISO YYYY-MM-DD (WIB), dipakai filter rentang tanggal kustom
  bulan: string // "2026-11"
  target: number
  pendaftar: number
  hadir: number
  feedbackTotal: number
  feedbackPositif: number
  feedbackNegatif: number
  feedbackBelumKlasifikasi: number
}

/** Hasil klasifikasi sentimen oleh model AI. confidence 0-1. */
export interface Feedback {
  id: string
  eventId: string
  eventJudul?: string
  sentimen: 'positif' | 'negatif'
  confidence: number
  teks: string
  sumber: string // contoh: "H+1 Telegram"
  dibuatPada?: string
}

export interface DataDashboard {
  events: BarisEvent[]
  isSynthetic: boolean
}

const pakaiDummy = import.meta.env.VITE_USE_DUMMY !== 'false'
const tunda = (ms: number) => new Promise((r) => setTimeout(r, ms))

const K: Lokasi = 'Javara Store Kemang'
const M: Lokasi = 'Lokasi Mitra'
type BarisEventDasar = Omit<
  BarisEvent,
  'feedbackTotal' | 'feedbackPositif' | 'feedbackNegatif' | 'feedbackBelumKlasifikasi'
>
// Data synthetic tim dengan 5 enum tema v1.2 dan kolaborator (termasuk mandiri). Bukan data transaksi nyata.
const events: BarisEventDasar[] = [
  {
    id: 'e1',
    judul: 'Kelas Rempah Nusantara',
    tema: 'learn',
    kolaborator: 'Chef Raka Pratama',
    status: 'completed',
    lokasi: K,
    tanggal: '2026-08-15',
    bulan: '2026-08',
    target: 30,
    pendaftar: 26,
    hadir: 21,
  },
  {
    id: 'e2',
    judul: 'Workshop Kopi Nusantara',
    tema: 'artisan_collab',
    kolaborator: 'Kedai Mitra Menteng',
    status: 'completed',
    lokasi: M,
    tanggal: '2026-09-12',
    bulan: '2026-09',
    target: 25,
    pendaftar: 19,
    hadir: 14,
  },
  {
    id: 'e3',
    judul: 'Dasar Fermentasi Tempe',
    tema: 'workshop_tasting',
    kolaborator: 'Komunitas Fermentasi Jakarta',
    status: 'completed',
    lokasi: K,
    tanggal: '2026-09-26',
    bulan: '2026-09',
    target: 30,
    pendaftar: 27,
    hadir: 22,
  },
  {
    id: 'e4',
    judul: 'Jelajah Gula Aren & Produk Organik',
    tema: 'shop',
    kolaborator: '',
    status: 'completed',
    lokasi: K,
    tanggal: '2026-10-10',
    bulan: '2026-10',
    target: 25,
    pendaftar: 18,
    hadir: 13,
  },
  {
    id: 'e5',
    judul: 'Festival Jamu Nusantara',
    tema: 'eat',
    kolaborator: 'Komunitas Jamu Tradisional',
    status: 'completed',
    lokasi: K,
    tanggal: '2026-10-24',
    bulan: '2026-10',
    target: 20,
    pendaftar: 20,
    hadir: 17,
  },
  {
    id: 'e6',
    judul: 'Kelas Rempah Nusantara Seri 2',
    tema: 'learn',
    kolaborator: 'Chef Raka Pratama',
    status: 'completed',
    lokasi: K,
    tanggal: '2026-11-07',
    bulan: '2026-11',
    target: 30,
    pendaftar: 24,
    hadir: 21,
  },
  {
    id: 'e7',
    judul: 'Workshop Fermentasi Kluwek',
    tema: 'workshop_tasting',
    kolaborator: 'Komunitas Fermentasi Jakarta',
    status: 'published',
    lokasi: K,
    tanggal: '2026-11-21',
    bulan: '2026-11',
    target: 30,
    pendaftar: 27,
    hadir: 23,
  },
  {
    id: 'e8',
    judul: 'Kopi dan Rempah di Kafe Mitra',
    tema: 'artisan_collab',
    kolaborator: 'Kedai Mitra Menteng',
    status: 'completed',
    lokasi: M,
    tanggal: '2026-11-28',
    bulan: '2026-11',
    target: 25,
    pendaftar: 20,
    hadir: 15,
  },
  {
    id: 'e9',
    judul: 'Sajian Jamu Rumahan untuk Pemula',
    tema: 'eat',
    kolaborator: '',
    status: 'published',
    lokasi: M,
    tanggal: '2026-12-05',
    bulan: '2026-12',
    target: 25,
    pendaftar: 21,
    hadir: 16,
  },
  {
    id: 'e10',
    judul: 'Pasar Pangan Artisan & Cicip Tempe',
    tema: 'shop',
    kolaborator: 'Komunitas Fermentasi Jakarta',
    status: 'published',
    lokasi: M,
    tanggal: '2026-12-19',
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

const adalahStatusAktifDashboard = (s?: StatusEventBE) => s !== 'draft' && s !== 'cancelled'

export async function ambilDashboard(): Promise<DataDashboard> {
  if (pakaiDummy) {
    await tunda(700)
    return {
      events: events
        .filter((e) => adalahStatusAktifDashboard(e.status))
        .map((e) => {
          const fb = feedback.filter((f) => f.eventId === e.id)
          const feedbackPositif = fb.filter((f) => f.sentimen === 'positif').length
          const feedbackNegatif = fb.filter((f) => f.sentimen === 'negatif').length
          return {
            ...e,
            feedbackTotal: fb.length,
            feedbackPositif,
            feedbackNegatif,
            feedbackBelumKlasifikasi: 0,
          }
        }),
      isSynthetic: true,
    }
  }
  const { api } = await import('@/lib/api')
  // Baris event (beserta jumlah feedback per event) diambil dari ringkasan BE dalam 1 request;
  // daftar ulasan Panel Feedback diambil per halaman lewat `ambilHalamanFeedback`.
  const ringkasan = await api.get('/dashboard/summary')
  const isi = buka<{ events?: BarisBE[]; is_synthetic_data?: boolean }>(ringkasan.data)
  const barisAktif = (isi.events ?? []).map(barisDariBE).filter((e) => adalahStatusAktifDashboard(e.status))
  return {
    events: barisAktif,
    isSynthetic: isi.is_synthetic_data ?? true,
  }
}

// ---------- Filter dan agregasi (dihitung di klien dari baris event) ----------

export const PERIODE_KUSTOM = 'kustom'

export const PERIODE = [
  { nilai: 'semua', label: 'Semua periode', bulan: null },
  { nilai: 'nov-des', label: 'Nov – Des 2026', bulan: ['2026-11', '2026-12'] },
  { nilai: 'sep-okt', label: 'Sep – Okt 2026', bulan: ['2026-09', '2026-10'] },
  { nilai: 'agu', label: 'Agu 2026', bulan: ['2026-08'] },
] as const

export interface Filter {
  lokasi: 'semua' | Lokasi
  periode: string
  tanggalAwal?: string // ISO YYYY-MM-DD (dipakai saat periode === 'kustom')
  tanggalAkhir?: string // ISO YYYY-MM-DD (dipakai saat periode === 'kustom')
  tema: 'semua' | string
  kolaborator: 'semua' | 'none' | string
}

const TANGGAL_ISO_RE = /^\d{4}-\d{2}-\d{2}$/

/** Validasi rentang tanggal kustom dashboard (selaras start_date & end_date pada GET /dashboard/summary). */
export function validasiRentangTanggal(tanggalAwal?: string, tanggalAkhir?: string): string | null {
  const awal = (tanggalAwal ?? '').trim()
  const akhir = (tanggalAkhir ?? '').trim()
  if (awal && !TANGGAL_ISO_RE.test(awal)) return 'Format tanggal awal tidak valid.'
  if (akhir && !TANGGAL_ISO_RE.test(akhir)) return 'Format tanggal akhir tidak valid.'
  if (awal && akhir && akhir < awal) {
    return 'Tanggal akhir tidak boleh lebih awal dari tanggal awal.'
  }
  return null
}

/** Daftar opsi filter periode: preset bawaan + bulan lain dari BE + rentang tanggal kustom. */
export function opsiPeriode(ev: BarisEvent[]): { nilai: string; label: string }[] {
  const semuaBulan = [...new Set(ev.map((e) => e.bulan))].sort()
  const bulanPreset = new Set<string>(PERIODE.flatMap((p) => (p.bulan ? [...p.bulan] : [])))
  const presetCocok = PERIODE.filter((p) => !p.bulan || ev.length === 0 || p.bulan.some((b) => semuaBulan.includes(b)))
  const tambahan = semuaBulan
    .filter((b) => !bulanPreset.has(b))
    .reverse()
    .map((b) => ({ nilai: b, label: `${labelBulan(b) ?? b} ${b.slice(0, 4)}` }))
  return [
    ...presetCocok.map(({ nilai, label }) => ({ nilai, label })),
    ...tambahan,
    { nilai: PERIODE_KUSTOM, label: 'Rentang tanggal kustom' },
  ]
}

/** Daftar opsi filter kolaborator (termasuk `none` untuk event mandiri Javara sesuai kesepakatan endpoint agregasi dashboard). */
export function opsiKolaborator(ev: BarisEvent[]): { nilai: string; label: string }[] {
  const unik = [...new Set(ev.map((e) => e.kolaborator.trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b))
  const adaMandiri = ev.some((e) => e.kolaborator.trim() === '')
  return [
    { nilai: 'semua', label: 'Semua Kolaborator' },
    ...(adaMandiri ? [{ nilai: 'none', label: 'Mandiri (tanpa kolaborator)' }] : []),
    ...unik.map((k) => ({ nilai: k, label: k })),
  ]
}

export function terapkanFilter(data: DataDashboard, f: Filter): DataDashboard {
  if (f.periode === PERIODE_KUSTOM && validasiRentangTanggal(f.tanggalAwal, f.tanggalAkhir)) {
    return { events: [], isSynthetic: data.isSynthetic }
  }
  const awal = (f.tanggalAwal ?? '').trim()
  const akhir = (f.tanggalAkhir ?? '').trim()
  const preset = PERIODE.find((p) => p.nilai === f.periode)
  const cocokPeriode = (e: BarisEvent) => {
    if (f.periode === 'semua') return true
    if (f.periode === PERIODE_KUSTOM) {
      const tgl = e.tanggal || `${e.bulan}-01`
      return (!awal || tgl >= awal) && (!akhir || tgl <= akhir)
    }
    if (preset) return preset.bulan ? (preset.bulan as readonly string[]).includes(e.bulan) : true
    return e.bulan === f.periode
  }
  const cocokKolaborator = (k: string) => {
    if (f.kolaborator === 'semua') return true
    if (f.kolaborator === 'none') return k.trim() === ''
    return k.trim() === f.kolaborator
  }
  const ev = data.events.filter(
    (e) =>
      (f.lokasi === 'semua' || e.lokasi === f.lokasi) &&
      (f.tema === 'semua' || e.tema === f.tema) &&
      cocokKolaborator(e.kolaborator) &&
      cocokPeriode(e),
  )
  return { events: ev, isSynthetic: data.isSynthetic }
}

function akhirBulan(bulanYm: string): string {
  const [tahun, bulan] = bulanYm.split('-').map(Number)
  const hariTerakhir = new Date(Date.UTC(tahun, bulan, 0)).getUTCDate()
  return `${bulanYm}-${String(hariTerakhir).padStart(2, '0')}`
}

export interface ParamFeedbackBE {
  sentiment: 'positive' | 'negative'
  page: number
  limit: number
  location_type: 'all' | 'javara_store_kemang' | 'partner_location'
  start_date?: string
  end_date?: string
  theme?: string
  collaborator?: string
}

/** Terjemahkan filter Dashboard FE ke parameter query `GET /feedbacks` (selaras `buildDashboardEventWhere` di BE). */
export function filterKeParamFeedbackBE(
  f: Filter,
  sentimen: 'positif' | 'negatif',
  halaman: number,
  perHalaman: number,
): ParamFeedbackBE {
  const params: ParamFeedbackBE = {
    sentiment: sentimen === 'positif' ? 'positive' : 'negative',
    page: Math.max(1, halaman),
    limit: perHalaman,
    // Selalu kirim `location_type=all` saat lokasi "Semua" agar BE mengecualikan event draft/cancelled seperti /dashboard/summary.
    location_type: f.lokasi === 'semua' ? 'all' : lokasiKeBE[f.lokasi],
  }

  if (f.periode === PERIODE_KUSTOM) {
    const awal = (f.tanggalAwal ?? '').trim()
    const akhir = (f.tanggalAkhir ?? '').trim()
    if (awal) params.start_date = awal
    if (akhir) params.end_date = akhir
  } else if (f.periode !== 'semua') {
    const preset = PERIODE.find((p) => p.nilai === f.periode)
    if (preset?.bulan && preset.bulan.length > 0) {
      params.start_date = `${preset.bulan[0]}-01`
      params.end_date = akhirBulan(preset.bulan[preset.bulan.length - 1])
    } else if (/^\d{4}-\d{2}$/.test(f.periode)) {
      params.start_date = `${f.periode}-01`
      params.end_date = akhirBulan(f.periode)
    }
  }

  if (f.tema !== 'semua') params.theme = f.tema
  if (f.kolaborator !== 'semua') params.collaborator = f.kolaborator

  return params
}

export interface HasilHalamanFeedback {
  isi: Feedback[]
  halaman: number
  totalHalaman: number
  total: number
  dari: number
  sampai: number
  ringkasan: {
    positif: number
    negatif: number
  }
}

/** Ambil satu halaman daftar feedback untuk Panel Feedback (dari server pada mode API, atau slice lokal pada mode dummy). */
export async function ambilHalamanFeedback(
  f: Filter,
  sentimen: 'positif' | 'negatif',
  halaman: number,
  perHalaman: number,
  eventsTerfilter: BarisEvent[],
  signal?: AbortSignal,
): Promise<HasilHalamanFeedback> {
  if (pakaiDummy) {
    await tunda(150)
    const ids = new Set(eventsTerfilter.map((e) => e.id))
    const bulanDari = new Map(eventsTerfilter.map((e) => [e.id, e.bulan]))
    const judulDari = new Map(eventsTerfilter.map((e) => [e.id, e.judul]))
    const cocokSemua = feedback.filter((x) => ids.has(x.eventId))
    const urut = (a: Feedback, b: Feedback) =>
      (b.dibuatPada ?? '').localeCompare(a.dibuatPada ?? '') ||
      (bulanDari.get(b.eventId) ?? '').localeCompare(bulanDari.get(a.eventId) ?? '') ||
      b.confidence - a.confidence
    const cocokTab = cocokSemua
      .filter((x) => x.sentimen === sentimen)
      .sort(urut)
      .map((x) => ({ ...x, eventJudul: judulDari.get(x.eventId) }))
    const total = cocokTab.length
    const totalHalaman = Math.max(1, Math.ceil(total / perHalaman))
    const hal = Math.min(Math.max(1, halaman), totalHalaman)
    const awalIdx = (hal - 1) * perHalaman
    const isi = cocokTab.slice(awalIdx, awalIdx + perHalaman)
    return {
      isi,
      halaman: hal,
      totalHalaman,
      total,
      dari: total === 0 ? 0 : awalIdx + 1,
      sampai: Math.min(awalIdx + perHalaman, total),
      ringkasan: {
        positif: cocokSemua.filter((x) => x.sentimen === 'positif').length,
        negatif: cocokSemua.filter((x) => x.sentimen === 'negatif').length,
      },
    }
  }

  const { api } = await import('@/lib/api')
  const params = filterKeParamFeedbackBE(f, sentimen, halaman, perHalaman)
  const res = await api.get('/feedbacks', { params, signal })
  const body = buka<HalamanFeedbackBE>(res.data)
  const isi = feedbackDariBE(body.items ?? [])
  const meta = body.pagination
  const total = meta?.total_items ?? isi.length
  const hal = meta?.page ?? Math.max(1, halaman)
  const limit = meta?.limit ?? perHalaman
  const totalHalaman = Math.max(1, meta?.total_pages ?? Math.ceil(total / limit))
  const awalIdx = (hal - 1) * limit
  return {
    isi,
    halaman: hal,
    totalHalaman,
    total,
    dari: total === 0 ? 0 : awalIdx + 1,
    sampai: total === 0 ? 0 : Math.min(awalIdx + isi.length, total),
    ringkasan: {
      positif: body.summary?.positive ?? 0,
      negatif: body.summary?.negative ?? 0,
    },
  }
}

// ---------- Feedback per event (halaman /admin/event/:id/feedback) ----------

/** Feedback satu event. Berbeda dari `Feedback`, yang belum terklasifikasi ikut tampil dengan sentimen `null`. */
export interface FeedbackEvent {
  id: string
  eventId: string
  sentimen: 'positif' | 'negatif' | null
  confidence: number | null
  teks: string
  sumber: string
  dibuatPada?: string
}

export type TabFeedbackEvent = 'semua' | 'positif' | 'negatif' | 'belum'

export interface HasilFeedbackEvent {
  isi: FeedbackEvent[]
  halaman: number
  totalHalaman: number
  total: number
  dari: number
  sampai: number
  ringkasan: { total: number; positif: number; negatif: number; belumKlasifikasi: number }
}

// Data dummy admin (`data/dummyEvents.ts`) memakai id slug, sedangkan feedback synthetic dashboard memakai e1..e10.
const ALIAS_FEEDBACK_DUMMY: Record<string, string> = {
  'kelas-rempah-nusantara': 'e1',
  'workshop-kluwek-tempe': 'e7',
  'jelajah-gula-aren-kopi': 'e4',
  'festival-jamu-nusantara': 'e5',
}

const SENTIMEN_KE_BE: Record<Exclude<TabFeedbackEvent, 'semua'>, 'positive' | 'negative' | 'unclassified'> = {
  positif: 'positive',
  negatif: 'negative',
  belum: 'unclassified',
}

/** Ambil satu halaman feedback milik satu event beserta ringkasan sentimennya (`GET /events/:eventId/feedbacks`). */
export async function ambilFeedbackEvent(
  eventId: string,
  tab: TabFeedbackEvent,
  halaman: number,
  perHalaman: number,
  signal?: AbortSignal,
): Promise<HasilFeedbackEvent> {
  if (pakaiDummy) {
    await tunda(400)
    const idDummy = ALIAS_FEEDBACK_DUMMY[eventId] ?? eventId
    const semua: FeedbackEvent[] = feedback
      .filter((f) => f.eventId === idDummy)
      .map((f) => ({ ...f, eventId }))
      .sort((a, b) => (b.confidence ?? 0) - (a.confidence ?? 0))
    const cocok = semua.filter((f) =>
      tab === 'semua' ? true : tab === 'belum' ? f.sentimen === null : f.sentimen === tab,
    )
    const total = cocok.length
    const totalHalaman = Math.max(1, Math.ceil(total / perHalaman))
    const hal = Math.min(Math.max(1, halaman), totalHalaman)
    const awalIdx = (hal - 1) * perHalaman
    const positif = semua.filter((f) => f.sentimen === 'positif').length
    const negatif = semua.filter((f) => f.sentimen === 'negatif').length
    return {
      isi: cocok.slice(awalIdx, awalIdx + perHalaman),
      halaman: hal,
      totalHalaman,
      total,
      dari: total === 0 ? 0 : awalIdx + 1,
      sampai: Math.min(awalIdx + perHalaman, total),
      ringkasan: { total: semua.length, positif, negatif, belumKlasifikasi: semua.length - positif - negatif },
    }
  }

  const { api } = await import('@/lib/api')
  const params: Record<string, string | number> = { page: Math.max(1, halaman), limit: perHalaman }
  if (tab !== 'semua') params.sentiment = SENTIMEN_KE_BE[tab]
  const res = await api.get(`/events/${encodeURIComponent(eventId)}/feedbacks`, { params, signal })
  const body = buka<HalamanFeedbackBE>(res.data)
  const isi = feedbackEventDariBE(body.items ?? [])
  const meta = body.pagination
  const total = meta?.total_items ?? isi.length
  const hal = meta?.page ?? Math.max(1, halaman)
  const limit = meta?.limit ?? perHalaman
  const totalHalaman = Math.max(1, meta?.total_pages ?? Math.ceil(total / limit))
  const awalIdx = (hal - 1) * limit
  const positif = body.summary?.positive ?? 0
  const negatif = body.summary?.negative ?? 0
  const belumKlasifikasi = body.summary?.unclassified ?? 0
  return {
    isi,
    halaman: hal,
    totalHalaman,
    total,
    dari: total === 0 ? 0 : awalIdx + 1,
    sampai: total === 0 ? 0 : Math.min(awalIdx + isi.length, total),
    ringkasan: {
      total: body.summary?.total ?? positif + negatif + belumKlasifikasi,
      positif,
      negatif,
      belumKlasifikasi,
    },
  }
}

export interface RingkasanFeedback {
  total: number
  positif: number
  negatif: number
  belumKlasifikasi: number
  terklasifikasi: number
}

export const jumlahkanFeedback = (ev: BarisEvent[]): RingkasanFeedback => {
  const r = ev.reduce(
    (a, e) => ({
      total: a.total + e.feedbackTotal,
      positif: a.positif + e.feedbackPositif,
      negatif: a.negatif + e.feedbackNegatif,
      belumKlasifikasi: a.belumKlasifikasi + e.feedbackBelumKlasifikasi,
    }),
    { total: 0, positif: 0, negatif: 0, belumKlasifikasi: 0 },
  )
  return { ...r, terklasifikasi: r.positif + r.negatif }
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

/** Definisi metrik. Dipakai tooltip dan halaman Bantuan admin. */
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

export function positifPerEvent(ev: BarisEvent[]) {
  return ev
    .map((e) => ({
      id: e.id,
      judul: e.judul,
      total: e.feedbackPositif + e.feedbackNegatif,
      positif: e.feedbackPositif,
    }))
    .filter((x) => x.total > 0)
}

const NAMA_BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
export const labelBulan = (b: string) => NAMA_BULAN[Number(b.slice(5, 7)) - 1]
