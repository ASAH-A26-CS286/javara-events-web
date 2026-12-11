import type { Bahasa } from '@/lib/bahasa'

export type Lokasi = 'Javara Store Kemang' | 'Lokasi Mitra'

/** 5 enum tema baku kontrak data & BE v1.2 (WBS 1.1.4 & 4.2.1). */
export const DAFTAR_TEMA = ['shop', 'eat', 'learn', 'artisan_collab', 'workshop_tasting'] as const
export type Tema = (typeof DAFTAR_TEMA)[number]

export type StatusEventBE = 'draft' | 'published' | 'ongoing' | 'completed' | 'cancelled'

export interface EventData {
  id: string
  judul: string
  tema: Tema
  deskripsi: string
  tanggal: string // ISO YYYY-MM-DD (WIB)
  jam: string
  tempatNama: string
  lokasi: Lokasi
  kolaborator: string // string kosong = event mandiri Javara (dikirim null ke BE)
  agenda: string[] // dipakai di mode dummy; tidak dikirim ke BE karena Joi menolak field ekstra
  kuota: number
  terdaftar: number
  status: 'aktif' | 'draft'
  /** Status asli dari BE (published/ongoing/completed/cancelled/draft) untuk menjaga round-trip saat menyimpan. */
  statusAsli?: StatusEventBE
}

export function sisaKuota(e: EventData) {
  return Math.max(e.kuota - e.terdaftar, 0)
}

export function labelKuota(
  e: EventData,
  bahasa: Bahasa = 'id',
): { teks: string; gaya: 'success' | 'warning' | 'error' } {
  const sisa = sisaKuota(e)
  if (bahasa === 'en') {
    if (sisa === 0) return { teks: 'Sold Out', gaya: 'error' }
    if (sisa <= 5) return { teks: `Almost Full · ${sisa} ${sisa === 1 ? 'seat' : 'seats'} left`, gaya: 'warning' }
    return { teks: `Open · ${sisa} of ${e.kuota} seats`, gaya: 'success' }
  }
  if (sisa === 0) return { teks: 'Kuota Penuh', gaya: 'error' }
  if (sisa <= 5) return { teks: `Hampir Penuh · ${sisa} kursi`, gaya: 'warning' }
  return { teks: `Kuota Tersedia · ${sisa} dari ${e.kuota} kursi`, gaya: 'success' }
}

export const formatTanggal = (iso: string, bahasa: Bahasa = 'id') =>
  new Date(iso).toLocaleDateString(bahasa === 'en' ? 'en-US' : 'id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  })

const namaTemaId: Record<Tema, string> = {
  shop: 'Belanja',
  eat: 'Kuliner',
  learn: 'Kelas & Belajar',
  artisan_collab: 'Kolaborasi Artisan',
  workshop_tasting: 'Workshop & Cicip',
}

const namaTemaEn: Record<Tema, string> = {
  shop: 'Shop',
  eat: 'Eat',
  learn: 'Learn',
  artisan_collab: 'Artisan Collab',
  workshop_tasting: 'Workshop & Tasting',
}

export function isTemaValid(nilai: string): nilai is Tema {
  return (DAFTAR_TEMA as readonly string[]).includes(nilai)
}

/** Mengembalikan label ramah manusia (ID/EN) untuk enum tema v1.2, dengan fallback aman bila BE mengirim string lain. */
export function labelTema(t: string, bahasa: Bahasa = 'id'): string {
  const kunci = t.trim().toLowerCase()
  if (isTemaValid(kunci)) return bahasa === 'en' ? namaTemaEn[kunci] : namaTemaId[kunci]
  return t
}

// Warna dekoratif per tema (dipakai poster dan avatar kolaborator). Teks putih besar di atasnya memenuhi kontras teks besar (≥3:1).
export const warnaTema: Record<Tema, [string, string]> = {
  shop: ['#6b3e26', '#9e3b24'],
  eat: ['#7a4a1c', '#4a6132'],
  learn: ['#2e5a34', '#4a6132'],
  artisan_collab: ['#231c18', '#6b3e26'],
  workshop_tasting: ['#4a6132', '#6b3e26'],
}

/** Normalisasi nilai `theme` dari BE (atau turunkan dari judul bila kosong) ke salah satu dari 5 enum v1.2. */
export function normalisasiTema(raw?: string | null, judulFallback = ''): Tema {
  const bersih = (raw ?? '').trim().toLowerCase()
  if (isTemaValid(bersih)) return bersih

  const sumber = `${bersih} ${judulFallback.toLowerCase()}`
  if (/(workshop|tasting|cicip|fermentasi|kluwek|tempe)/.test(sumber)) return 'workshop_tasting'
  if (/(collab|kolaborasi|artisan|kopi|gula aren|mitra)/.test(sumber)) return 'artisan_collab'
  if (/(learn|kelas|belajar|memasak|rempah|edukasi)/.test(sumber)) return 'learn'
  if (/(eat|kuliner|makan|jamu|festival|hidangan|saji)/.test(sumber)) return 'eat'
  if (/(shop|belanja|produk|toko|pasar|market)/.test(sumber)) return 'shop'
  return 'workshop_tasting'
}

export function temaEvent(e: Pick<EventData, 'judul'> & { tema?: Tema }): Tema {
  if (e.tema && isTemaValid(e.tema)) return e.tema
  return normalisasiTema(undefined, e.judul)
}

export function labelKolaborator(kolaborator?: string | null, bahasa: Bahasa = 'id'): string {
  const bersih = (kolaborator ?? '').trim()
  if (bersih) return bersih
  return bahasa === 'en' ? 'Javara Culture (Independent)' : 'Javara Culture (Mandiri)'
}

export const inisial = (nama: string) =>
  (nama.trim() || 'JC')
    .split(/[\s&]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((k) => k[0].toUpperCase())
    .join('')
