// Pemetaan antara kontrak API back-end v1.2 (snake_case Inggris, dibungkus { success, data }) dan bentuk data
// front-end (camelCase Indonesia). Halaman dan komponen hanya mengenal bentuk FE; semua penerjemahan ada di sini.
// Sumber kontrak: api-contract.md v1.2 + Swagger OpenAPI javara-events-api (PR #18, #20, #21, #22) & kesepakatan endpoint agregasi dashboard.
import { normalisasiTema, type EventData, type Lokasi, type StatusEventBE } from '@/lib/types'
import type { Pendaftar } from '@/lib/pendaftar'
import type { HasilPendaftaran, FormPendaftaran } from '@/lib/registrasi'
import type { BalasanChat } from '@/lib/chat'
import type { DraftPromo } from '@/lib/promo'
import type { BarisEvent, Feedback, FeedbackEvent } from '@/lib/dashboard'

// ---------- Bungkus response ----------

/** Buka bungkus `{ success, message, data, meta }`. Body tanpa bungkus dikembalikan apa adanya. */
export function buka<T>(body: unknown): T {
  if (body && typeof body === 'object' && 'success' in body && 'data' in body) return (body as { data: T }).data
  return body as T
}

/** Daftar bisa berupa array langsung atau `{ items: [...] }`. */
export function bukaDaftar<T>(body: unknown): T[] {
  const isi = buka<unknown>(body)
  if (Array.isArray(isi)) return isi as T[]
  if (isi && typeof isi === 'object' && Array.isArray((isi as { items?: unknown }).items))
    return (isi as { items: T[] }).items
  return []
}

// ---------- Paginasi daftar ----------

/** Meta paginasi offset BE: `data = { items, pagination }` (api-contract §3.2, `src/lib/pagination.ts` di BE). */
export interface MetaHalamanBE {
  page: number
  limit: number
  total_items: number
  total_pages: number
}

/** `limit` terbesar yang diterima BE (`MAX_PAGE_LIMIT`); tanpa `limit`, BE hanya mengirim 20 butir. */
export const LIMIT_MAKS_BE = 100
/** Rem pengaman ambil-semua: 100 × 100 = 10.000 butir per daftar (cukup untuk 5.318+ ulasan live). */
const HALAMAN_MAKS_AMBIL_SEMUA = 100
/** Jumlah permintaan paralel per gelombang agar tidak membebani BE/browser saat halaman banyak. */
const KONKURENSI_AMBIL_SEMUA = 10

type KlienApi = typeof import('@/lib/api').api

/**
 * Ambil seluruh butir dari endpoint daftar berhalaman. Halaman 1 diambil dulu untuk tahu `total_pages`,
 * lalu sisanya diambil per gelombang paralel. Butir yang muncul dua kali (data bergeser di antara dua
 * request offset) dibuang berdasarkan `id`. Respons lama berupa array tanpa `pagination` tetap terbaca
 * sebagai satu halaman.
 */
export async function ambilSemuaHalaman<T extends { id?: string }>(
  api: KlienApi,
  url: string,
  params: Record<string, unknown> = {},
): Promise<T[]> {
  const ambil = async (page: number) => {
    const isi = buka<unknown>((await api.get(url, { params: { ...params, page, limit: LIMIT_MAKS_BE } })).data)
    const meta = (isi as { pagination?: Partial<MetaHalamanBE> } | null)?.pagination
    return { items: bukaDaftar<T>(isi), totalHalaman: meta?.total_pages ?? 1 }
  }

  const pertama = await ambil(1)
  const totalHalaman = Math.min(pertama.totalHalaman, HALAMAN_MAKS_AMBIL_SEMUA)
  if (pertama.totalHalaman > HALAMAN_MAKS_AMBIL_SEMUA)
    console.warn(`${url}: ${pertama.totalHalaman} halaman, hanya ${HALAMAN_MAKS_AMBIL_SEMUA} yang diambil.`)

  const sisa: Awaited<ReturnType<typeof ambil>>[] = []
  for (let halaman = 2; halaman <= totalHalaman; halaman += KONKURENSI_AMBIL_SEMUA) {
    const akhir = Math.min(halaman + KONKURENSI_AMBIL_SEMUA - 1, totalHalaman)
    const gelombang = await Promise.all(Array.from({ length: akhir - halaman + 1 }, (_, i) => ambil(halaman + i)))
    sisa.push(...gelombang)
  }

  const terlihat = new Set<string>()
  return [pertama, ...sisa]
    .flatMap((h) => h.items)
    .filter((x) => {
      if (!x.id) return true
      if (terlihat.has(x.id)) return false
      terlihat.add(x.id)
      return true
    })
}

// ---------- Waktu (payload UTC, tampilan WIB) ----------

function bagianWib(iso: string) {
  const p = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(iso))
  const g = (t: string) => p.find((x) => x.type === t)?.value ?? '00'
  return { tanggal: `${g('year')}-${g('month')}-${g('day')}`, jam: `${g('hour')}:${g('minute')}` }
}

/** "2026-11-28" + "10:00 WIB" -> "2026-11-28T03:00:00.000Z". */
export const keUtc = (tanggal: string, jam: string) =>
  new Date(`${tanggal.slice(0, 10)}T${jam.replace(/\s*WIB$/, '')}:00+07:00`).toISOString()

// ---------- Event ----------

export interface EventBE {
  id: string
  title: string
  theme?: string | null
  description?: string | null
  scheduled_at: string
  location_type: 'javara_store_kemang' | 'partner_location'
  location_name: string
  collaborator?: string | null
  status: StatusEventBE
  target_participants: number
  registrations_count?: number
  agenda?: string[]
}

const lokasiDariBE: Record<EventBE['location_type'], Lokasi> = {
  javara_store_kemang: 'Javara Store Kemang',
  partner_location: 'Lokasi Mitra',
}
export const lokasiKeBE: Record<Lokasi, EventBE['location_type']> = {
  'Javara Store Kemang': 'javara_store_kemang',
  'Lokasi Mitra': 'partner_location',
}

const statusDariBE = (s: StatusEventBE): EventData['status'] =>
  s === 'published' || s === 'ongoing' ? 'aktif' : 'draft'

export function eventDariBE(e: EventBE): EventData {
  const w = bagianWib(e.scheduled_at)
  return {
    id: e.id,
    judul: e.title,
    tema: normalisasiTema(e.theme, e.title),
    deskripsi: e.description ?? '',
    tanggal: w.tanggal,
    jam: `${w.jam} WIB`,
    tempatNama: e.location_name,
    lokasi: lokasiDariBE[e.location_type] ?? 'Lokasi Mitra',
    kolaborator: e.collaborator ?? '',
    agenda: Array.isArray(e.agenda) ? e.agenda : [],
    kuota: e.target_participants,
    terdaftar: e.registrations_count ?? 0,
    status: statusDariBE(e.status),
    statusAsli: e.status,
  }
}

/**
 * Body untuk POST/PATCH `/api/v1/events`.
 * Hanya mengirim kolom yang diizinkan Joi BE (tanpa `id` dan tanpa `agenda`, karena `validate()` BE menolak field asing 422).
 */
export function eventKeBE(e: EventData) {
  const deskripsi = e.deskripsi.trim()
  const kolaborator = e.kolaborator.trim()
  return {
    title: e.judul.trim(),
    theme: e.tema,
    description: deskripsi.length > 0 ? deskripsi : null,
    scheduled_at: keUtc(e.tanggal, e.jam),
    location_type: lokasiKeBE[e.lokasi],
    location_name: e.tempatNama.trim(),
    collaborator: kolaborator.length > 0 ? kolaborator : null,
    target_participants: e.kuota,
    status:
      e.status === 'aktif'
        ? e.statusAsli === 'ongoing'
          ? ('ongoing' as const)
          : ('published' as const)
        : ('draft' as const),
  }
}

// ---------- Pendaftaran dan pendaftar ----------

/** Payload `POST /api/v1/events/:eventId/registrations` sesuai Joi BE (`createRegistrationSchema`). */
export const pendaftaranKeBE = (f: FormPendaftaran) => ({
  user_name: f.nama.trim(),
  user_contact: f.kontak.trim().replace(/[\s-]/g, ''),
  telegram_opt_in: f.telegram,
})

function buatKodeTampil(id?: string): string {
  if (!id) return ''
  const bersih = id.trim()
  if (/^JVR-/i.test(bersih)) return bersih.toUpperCase()
  const alnum = bersih.replace(/[^a-zA-Z0-9]/g, '')
  return alnum ? `JVR-${alnum.slice(-6).toUpperCase()}` : bersih.toUpperCase()
}

export interface HasilDaftarBE {
  id?: string
  code?: string
  registration_code?: string
  telegram_deep_link?: string | null
  telegram_link?: string | null
}

export function hasilDaftarDariBE(d: HasilDaftarBE, eventId: string): HasilPendaftaran {
  return {
    kode: d.code ?? d.registration_code ?? buatKodeTampil(d.id),
    eventId,
    telegramLink: d.telegram_deep_link ?? d.telegram_link ?? null,
  }
}

export interface PendaftarBE {
  id: string
  user_name?: string
  user_contact?: string
  name?: string
  contact?: string
  telegram_opt_in?: boolean
  telegram_link_token?: string | null
  telegram_linked?: boolean
  telegram_status?: 'linked' | 'pending' | 'none'
  is_attended?: boolean
  attended?: boolean
}

export interface KehadiranBE {
  id: string
  registration_id: string
  event_id: string
  is_attended: boolean
}

const telegramDariBE = { linked: 'tertaut', pending: 'menunggu', none: 'tidak' } as const

function statusTelegramDariBE(p: PendaftarBE): Pendaftar['telegram'] {
  if (p.telegram_status) return telegramDariBE[p.telegram_status]
  if (p.telegram_linked) return 'tertaut'
  if (p.telegram_opt_in && p.telegram_link_token) return 'menunggu'
  return 'tidak'
}

export const pendaftarDariBE = (p: PendaftarBE, hadirMap?: ReadonlyMap<string, boolean>): Pendaftar => ({
  id: p.id,
  nama: p.user_name ?? p.name ?? '',
  kontak: p.user_contact ?? p.contact ?? '',
  telegram: statusTelegramDariBE(p),
  hadir: hadirMap?.has(p.id) ? Boolean(hadirMap.get(p.id)) : Boolean(p.is_attended ?? p.attended ?? false),
})

// ---------- Chat ----------

export interface ChatBE {
  reply: string
  session_id?: string
  route?: string
  source?: string
}

const labelRoute: Record<string, string> = {
  event_context: 'Data event Javara',
  template: 'Panduan Javara',
  rag: 'Info publik Javara',
  escalate: 'Arahan ke bot Telegram',
  out_of_scope: 'Di luar konteks',
  clarification: 'Perlu klarifikasi',
}

export const chatDariBE = (d: ChatBE): BalasanChat => ({
  balasan: d.reply,
  sumber: d.source ?? labelRoute[d.route ?? ''] ?? 'Asisten Javara',
})

// ---------- Promosi ----------

export interface GambarBE {
  ratio: '4:5' | '9:16'
  status: 'success' | 'failed' | 'pending'
  signed_url: string | null
  signed_url_expires_at: string | null
}
export interface DraftBE {
  id: string
  caption: string
  caption_model_used?: string | null
  caption_fallback_used?: boolean
  images: GambarBE[]
}

export function gambarDariBE(images: GambarBE[]): DraftPromo['gambar'] {
  const url = (r: GambarBE['ratio']) => {
    const g = images.find((x) => x.ratio === r)
    return g && g.status === 'success' ? g.signed_url : null
  }
  return { r45: url('4:5'), r916: url('9:16') }
}

export function draftDariBE(d: DraftBE): DraftPromo {
  const kedaluwarsa = d.images.map((g) => g.signed_url_expires_at).find((x): x is string => !!x)
  const menit = kedaluwarsa ? Math.max(1, Math.round((new Date(kedaluwarsa).getTime() - Date.now()) / 60000)) : 15
  const model = d.caption_model_used ?? 'AI'
  return {
    draftId: d.id,
    caption: d.caption,
    model: d.caption_fallback_used ? `${model} (cadangan)` : model,
    gambar: gambarDariBE(d.images),
    berlakuMenit: menit,
  }
}

// ---------- Dashboard ----------

export interface BarisBE {
  id?: string
  event_id?: string
  title: string
  theme?: string | null
  collaborator?: string | null
  status?: StatusEventBE
  location_type: EventBE['location_type']
  scheduled_at: string
  target_participants: number
  total_registrations?: number
  total_attendances?: number
  registrations_count?: number
  attendances_count?: number
  total_feedbacks?: number
  positive_feedbacks?: number
  negative_feedbacks?: number
  unclassified_feedbacks?: number
}

export const barisDariBE = (b: BarisBE): BarisEvent => {
  const tanggal = bagianWib(b.scheduled_at).tanggal
  const feedbackPositif = b.positive_feedbacks ?? 0
  const feedbackNegatif = b.negative_feedbacks ?? 0
  const feedbackBelumKlasifikasi = b.unclassified_feedbacks ?? 0
  const feedbackTotal = b.total_feedbacks ?? feedbackPositif + feedbackNegatif + feedbackBelumKlasifikasi
  return {
    id: b.id ?? b.event_id ?? '',
    judul: b.title,
    tema: normalisasiTema(b.theme, b.title),
    kolaborator: b.collaborator ?? '',
    status: b.status,
    lokasi: lokasiDariBE[b.location_type] ?? 'Lokasi Mitra',
    tanggal,
    bulan: tanggal.slice(0, 7),
    target: b.target_participants,
    pendaftar: b.total_registrations ?? b.registrations_count ?? 0,
    hadir: b.total_attendances ?? b.attendances_count ?? 0,
    feedbackTotal,
    feedbackPositif,
    feedbackNegatif,
    feedbackBelumKlasifikasi,
  }
}

export interface FeedbackBE {
  id: string
  event_id: string
  event_title?: string | null
  text: string
  sentiment: 'positive' | 'negative' | 'positif' | 'negatif' | 'unclassified' | null
  confidence: number | null
  created_at?: string | null
}

export interface HalamanFeedbackBE {
  items?: FeedbackBE[]
  summary?: {
    total?: number
    positive?: number
    negative?: number
    unclassified?: number
    positive_feedback_rate?: number | null
  }
  pagination?: Partial<MetaHalamanBE>
}

function normalisasiSentimen(s: FeedbackBE['sentiment']): 'positif' | 'negatif' | null {
  if (s === 'positive' || s === 'positif') return 'positif'
  if (s === 'negative' || s === 'negatif') return 'negatif'
  return null
}

/** Feedback per event untuk halaman Feedback Event: yang belum terklasifikasi tetap ditampilkan (sentimen `null`). */
export function feedbackEventDariBE(daftar: FeedbackBE[]): FeedbackEvent[] {
  return daftar.map((f) => ({
    id: f.id,
    eventId: f.event_id,
    sentimen: normalisasiSentimen(f.sentiment),
    confidence: f.confidence ?? null,
    teks: f.text,
    sumber: 'H+1 Telegram',
    dibuatPada: f.created_at ?? undefined,
  }))
}

/** Feedback yang belum terklasifikasi (sentiment null/unclassified) dibuang agar tidak masuk penyebut positive_feedback_rate. */
export function feedbackDariBE(daftar: FeedbackBE[]): Feedback[] {
  const hasil: Feedback[] = []
  for (const f of daftar) {
    const sentimen = normalisasiSentimen(f.sentiment)
    if (!sentimen) continue
    hasil.push({
      id: f.id,
      eventId: f.event_id,
      eventJudul: f.event_title ?? undefined,
      sentimen,
      confidence: f.confidence ?? 0,
      teks: f.text,
      sumber: 'H+1 Telegram',
      dibuatPada: f.created_at ?? undefined,
    })
  }
  return hasil
}
