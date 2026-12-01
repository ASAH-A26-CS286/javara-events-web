// Pemetaan antara kontrak API back-end (snake_case Inggris, dibungkus { success, data }) dan bentuk data front-end
// (camelCase Indonesia). Halaman dan komponen hanya mengenal bentuk FE; semua penerjemahan ada di sini.
// Sumber kontrak: docs/api-contract.md v1.1-draft di repo javara-events-api. Bagian bertanda ASUMSI belum tertulis
// di kontrak dan harus dikonfirmasi ke Bardana (lihat API.md, bagian "Asumsi pemetaan").
import type { EventData, Lokasi } from '@/lib/types'
import type { Pendaftar } from '@/lib/pendaftar'
import type { HasilPendaftaran, FormPendaftaran } from '@/lib/registrasi'
import type { BalasanChat } from '@/lib/chat'
import type { DraftPromo } from '@/lib/promo'
import type { BarisEvent, Feedback } from '@/lib/dashboard'

// ---------- Bungkus response ----------

/** Buka bungkus `{ success, message, data, meta }`. Body tanpa bungkus dikembalikan apa adanya. */
export function buka<T>(body: unknown): T {
  if (body && typeof body === 'object' && 'success' in body && 'data' in body) return (body as { data: T }).data
  return body as T
}

/** Daftar bisa berupa array langsung atau `{ items: [...] }` (ASUMSI untuk daftar selain /feedbacks). */
export function bukaDaftar<T>(body: unknown): T[] {
  const isi = buka<unknown>(body)
  if (Array.isArray(isi)) return isi as T[]
  if (isi && typeof isi === 'object' && Array.isArray((isi as { items?: unknown }).items))
    return (isi as { items: T[] }).items
  return []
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
  description: string
  scheduled_at: string
  location_type: 'javara_store_kemang' | 'partner_location'
  location_name: string
  collaborator: string
  status: 'draft' | 'published' | 'ongoing' | 'completed' | 'cancelled'
  target_participants: number
  registrations_count?: number // ASUMSI: kontrak hanya menulis nama ini di dashboard
  agenda?: string[] // ASUMSI: tidak ada di kontrak
}

const lokasiDariBE: Record<EventBE['location_type'], Lokasi> = {
  javara_store_kemang: 'Javara Store Kemang',
  partner_location: 'Lokasi Mitra',
}
const lokasiKeBE: Record<Lokasi, EventBE['location_type']> = {
  'Javara Store Kemang': 'javara_store_kemang',
  'Lokasi Mitra': 'partner_location',
}

// FE hanya mengenal aktif dan draft. published dan ongoing tampil sebagai aktif; sisanya sebagai draft (ASUMSI, perlu keputusan).
const statusDariBE = (s: EventBE['status']): EventData['status'] =>
  s === 'published' || s === 'ongoing' ? 'aktif' : 'draft'

export function eventDariBE(e: EventBE): EventData {
  const w = bagianWib(e.scheduled_at)
  return {
    id: e.id,
    judul: e.title,
    deskripsi: e.description,
    tanggal: w.tanggal,
    jam: `${w.jam} WIB`,
    tempatNama: e.location_name,
    lokasi: lokasiDariBE[e.location_type] ?? 'Lokasi Mitra',
    kolaborator: e.collaborator,
    agenda: e.agenda ?? [],
    kuota: e.target_participants,
    terdaftar: e.registrations_count ?? 0,
    status: statusDariBE(e.status),
  }
}

/** Body untuk POST/PATCH event. `id` tidak dikirim: BE yang membuatnya (ASUMSI). */
export function eventKeBE(e: EventData) {
  return {
    title: e.judul,
    description: e.deskripsi,
    scheduled_at: keUtc(e.tanggal, e.jam),
    location_type: lokasiKeBE[e.lokasi],
    location_name: e.tempatNama,
    collaborator: e.kolaborator,
    agenda: e.agenda,
    target_participants: e.kuota,
    status: e.status === 'aktif' ? 'published' : 'draft',
  }
}

// ---------- Pendaftaran dan pendaftar ----------

/** ASUMSI: nama field body pendaftaran. Kontrak hanya menyebut `contact` pada contoh galat dan opt-in Telegram. */
export const pendaftaranKeBE = (f: FormPendaftaran) => ({
  name: f.nama.trim(),
  contact: f.kontak.trim().replace(/[\s-]/g, ''),
  telegram_opt_in: f.telegram,
})

export function hasilDaftarDariBE(
  d: { code?: string; registration_code?: string; telegram_link?: string | null },
  eventId: string,
): HasilPendaftaran {
  return { kode: d.code ?? d.registration_code ?? '', eventId, telegramLink: d.telegram_link ?? null }
}

export interface PendaftarBE {
  id: string
  name: string
  contact: string
  telegram_status?: 'linked' | 'pending' | 'none' // ASUMSI
  attended?: boolean // ASUMSI
}

const telegramDariBE = { linked: 'tertaut', pending: 'menunggu', none: 'tidak' } as const

export const pendaftarDariBE = (p: PendaftarBE): Pendaftar => ({
  id: p.id,
  nama: p.name,
  kontak: p.contact,
  telegram: telegramDariBE[p.telegram_status ?? 'none'],
  hadir: p.attended ?? false,
})

// ---------- Chat ----------

export interface ChatBE {
  reply: string
  session_id?: string
  route?: string
  source?: string
}

// ASUMSI: kontrak tidak punya `sumber`. Label diturunkan dari `route` bila BE meneruskannya.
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
  event_id: string
  title: string
  theme: string | null
  location_type: EventBE['location_type']
  scheduled_at: string
  target_participants: number
  registrations_count: number
  attendances_count: number
}

export const barisDariBE = (b: BarisBE): BarisEvent => ({
  id: b.event_id,
  judul: b.title,
  tema: b.theme ?? 'Pangan',
  lokasi: lokasiDariBE[b.location_type] ?? 'Lokasi Mitra',
  bulan: bagianWib(b.scheduled_at).tanggal.slice(0, 7),
  target: b.target_participants,
  pendaftar: b.registrations_count,
  hadir: b.attendances_count,
})

export interface FeedbackBE {
  id: string
  event_id: string
  text: string
  sentiment: 'positif' | 'negatif' | null
  confidence: number | null
}

/** Feedback yang belum terklasifikasi (sentiment null) dibuang, sejalan dengan kontrak yang tidak menghitungnya di penyebut. */
export function feedbackDariBE(daftar: FeedbackBE[]): Feedback[] {
  return daftar
    .filter(
      (f): f is FeedbackBE & { sentiment: 'positif' | 'negatif' } =>
        f.sentiment === 'positif' || f.sentiment === 'negatif',
    )
    .map((f) => ({
      id: f.id,
      eventId: f.event_id,
      sentimen: f.sentiment,
      confidence: f.confidence ?? 0,
      teks: f.text,
      sumber: 'Feedback peserta',
    }))
}
