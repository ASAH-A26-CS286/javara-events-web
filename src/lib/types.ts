import type { Bahasa } from '@/lib/bahasa'

export type Lokasi = 'Javara Store Kemang' | 'Lokasi Mitra'

export interface EventData {
  id: string
  judul: string
  deskripsi: string
  tanggal: string // ISO
  jam: string
  tempatNama: string
  lokasi: Lokasi
  kolaborator: string
  agenda: string[]
  kuota: number
  terdaftar: number
  status: 'aktif' | 'draft'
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

export type Tema = 'Rempah' | 'Fermentasi' | 'Kopi' | 'Jamu' | 'Pangan'

const namaTemaEn: Record<Tema, string> = {
  Rempah: 'Spices',
  Fermentasi: 'Fermentation',
  Kopi: 'Coffee',
  Jamu: 'Jamu',
  Pangan: 'Food',
}

export const labelTema = (t: Tema, bahasa: Bahasa = 'id') => (bahasa === 'en' ? namaTemaEn[t] : t)

// Warna dekoratif per tema (dipakai poster dan avatar kolaborator). Teks putih besar di atasnya memenuhi kontras teks besar (≥3:1).
export const warnaTema: Record<Tema, [string, string]> = {
  Rempah: ['#6b3e26', '#9e3b24'],
  Fermentasi: ['#2e5a34', '#4a6132'],
  Kopi: ['#231c18', '#6b3e26'],
  Jamu: ['#7a4a1c', '#4a6132'],
  Pangan: ['#4a6132', '#6b3e26'],
}

/** Tema diturunkan dari judul agar tidak perlu kolom baru; admin tidak perlu mengisinya. */
export function temaEvent(e: Pick<EventData, 'judul'>): Tema {
  const j = e.judul.toLowerCase()
  if (j.includes('jamu')) return 'Jamu'
  if (j.includes('fermentasi') || j.includes('kluwek') || j.includes('tempe')) return 'Fermentasi'
  if (j.includes('kopi') || j.includes('gula aren')) return 'Kopi'
  if (j.includes('rempah')) return 'Rempah'
  return 'Pangan'
}

export const inisial = (nama: string) =>
  nama
    .split(/[\s&]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((k) => k[0].toUpperCase())
    .join('')
