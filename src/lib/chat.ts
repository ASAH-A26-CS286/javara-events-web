import { terjemahEvent } from '@/lib/bahasa'
import { buka, chatDariBE, type ChatBE } from '@/lib/kontrak'
import { ambilEvents } from '@/lib/events'
import { ambilTeks, BAHASA_BAWAAN, type Bahasa } from '@/lib/teks'
import { formatTanggal } from '@/lib/types'

export interface BalasanChat {
  balasan: string
  sumber: string
}

/** Galat khusus saat batas 10 pesan/menit terlampaui (HTTP 429 RATE_LIMIT_EXCEEDED maupun simulasi dummy). */
export class GalatBatasChat extends Error {
  readonly tungguDetik: number
  constructor(pesan: string, tungguDetik: number) {
    super(pesan)
    this.name = 'GalatBatasChat'
    this.tungguDetik = tungguDetik
  }
}

const pakaiDummy = import.meta.env.VITE_USE_DUMMY !== 'false'
const BOT = import.meta.env.VITE_TELEGRAM_BOT ?? 'JavaraEventBot'
export const MAKS_PESAN = 500
export const BATAS_PESAN_PER_MENIT = 10
const JENDELA_BATAS_MS = 60_000
const KUNCI_RIWAYAT_BATAS = 'javara_chat_rate_limit'
const riwayatMemori = new Map<string, number[]>()

function pesanBatas(bahasa: Bahasa, tungguDetik: number): string {
  return ambilTeks(bahasa).chat.batas(BATAS_PESAN_PER_MENIT, tungguDetik)
}

function bacaRiwayatBatas(sesi: string): number[] {
  try {
    const raw = sessionStorage.getItem(`${KUNCI_RIWAYAT_BATAS}:${sesi}`)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? parsed.filter((x): x is number => typeof x === 'number') : []
  } catch {
    return riwayatMemori.get(sesi) ?? []
  }
}

function simpanRiwayatBatas(sesi: string, daftar: number[]) {
  try {
    sessionStorage.setItem(`${KUNCI_RIWAYAT_BATAS}:${sesi}`, JSON.stringify(daftar))
  } catch {
    riwayatMemori.set(sesi, daftar)
  }
}

// Simulasi sliding-window 10 pesan/menit sesuai kontrak BE (POST /api/v1/chat -> 429 RATE_LIMIT_EXCEEDED).
function cekBatasChatDummy(bahasa: Bahasa): void {
  const sesi = sesiId()
  const kini = Date.now()
  const batasAwal = kini - JENDELA_BATAS_MS
  const aktif = bacaRiwayatBatas(sesi).filter((t) => t > batasAwal)
  if (aktif.length >= BATAS_PESAN_PER_MENIT) {
    const tungguDetik = Math.max(1, Math.ceil((aktif[0] + JENDELA_BATAS_MS - kini) / 1000))
    simpanRiwayatBatas(sesi, aktif)
    throw new GalatBatasChat(pesanBatas(bahasa, tungguDetik), tungguDetik)
  }
  simpanRiwayatBatas(sesi, [...aktif, kini])
}

const UUID_V4_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
let sesiMemori: string | null = null

function buatUuidV4(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const bytes = new Uint8Array(16)
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes)
  } else {
    for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256)
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

// ID sesi anonim (tanpa login), dijamin selalu UUID v4 sesuai validasi Joi BE (POST /api/v1/chat).
export function sesiId(): string {
  try {
    let s = sessionStorage.getItem('javara_chat_sesi')
    if (!s || !UUID_V4_RE.test(s)) {
      s = buatUuidV4()
      sessionStorage.setItem('javara_chat_sesi', s)
    }
    return s
  } catch {
    if (!sesiMemori) sesiMemori = buatUuidV4()
    return sesiMemori
  }
}

// Jawaban dummy berbasis kata kunci, meniru routing intent (WBS 6.2.1) sampai /chat asli tersedia.
async function jawabDummy(pesan: string, eventId: string | undefined, bahasa: Bahasa): Promise<BalasanChat> {
  await new Promise((r) => setTimeout(r, 900))
  const t = pesan.toLowerCase()
  const teks = ambilTeks(bahasa).chat.dummy

  if (/(admin|hubungi|keluhan|komplain|contact|support|complaint)/.test(t)) {
    return { balasan: teks.admin.balasan(BOT), sumber: teks.admin.sumber }
  }
  if (/(daftar|mendaftar|registrasi|cara ikut|register|sign up|how to join)/.test(t)) {
    return { ...teks.daftar }
  }
  if (/(event|jadwal|kelas|workshop|kapan|tanggal|kuota|schedule|upcoming|class|seat|when)/.test(t)) {
    const semua = (await ambilEvents()).map((e) => terjemahEvent(e, bahasa))
    const daftar = semua
      .slice(0, 3)
      .map((e) => teks.event.butir(e.judul, formatTanggal(e.tanggal, bahasa), Math.max(e.kuota - e.terdaftar, 0)))
      .join('\n')
    const ini = eventId ? semua.find((e) => e.id === eventId) : undefined
    const pembuka = ini ? `${teks.event.sedangDibuka(ini.judul, formatTanggal(ini.tanggal, bahasa), ini.jam)}\n\n` : ''
    return { balasan: `${pembuka}${teks.event.mendatang}\n${daftar}`, sumber: teks.event.sumber }
  }
  if (/(kemang|lokasi|alamat|toko|store|javara|location|address|where)/.test(t)) {
    return { ...teks.lokasi }
  }
  return { ...teks.luarKonteks }
}

export async function kirimPesan(pesan: string, eventId?: string, bahasa: Bahasa = 'id'): Promise<BalasanChat> {
  if (pakaiDummy) {
    cekBatasChatDummy(bahasa)
    return jawabDummy(pesan, eventId, bahasa)
  }
  // Timeout 35 dtk: BE menunggu AI sampai 30 dtk, jadi FE tidak boleh menyerah lebih dulu.
  const { api } = await import('@/lib/api')
  const body: { message: string; session_id: string; event_id?: string } = {
    message: pesan.trim(),
    session_id: sesiId(),
    ...(eventId ? { event_id: eventId } : {}),
  }
  try {
    const r = await api.post('/chat', body, { timeout: 35000 })
    return chatDariBE(buka<ChatBE>(r.data))
  } catch (err) {
    const resp = (
      err as {
        response?: {
          status?: number
          headers?: Record<string, unknown>
          data?: { message?: string; error?: { code?: string; message?: string } }
        }
      }
    )?.response
    if (resp?.status === 429 || resp?.data?.error?.code === 'RATE_LIMIT_EXCEEDED') {
      const retryRaw = resp.headers?.['retry-after'] ?? resp.headers?.['Retry-After']
      const parsed = Number(retryRaw)
      const tungguDetik = Number.isFinite(parsed) && parsed > 0 ? Math.ceil(parsed) : 60
      const pesanServer = resp.data?.error?.message ?? resp.data?.message
      // Pesan dari BE berbahasa Indonesia, jadi hanya dipakai saat bahasa bawaan aktif.
      const teks = (bahasa === BAHASA_BAWAAN && pesanServer) || pesanBatas(bahasa, tungguDetik)
      throw new GalatBatasChat(teks, tungguDetik)
    }
    throw err
  }
}
