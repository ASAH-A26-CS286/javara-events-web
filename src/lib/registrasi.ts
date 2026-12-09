import { api } from '@/lib/api'
import { ambilEvent } from '@/lib/events'
import { buka, hasilDaftarDariBE, pendaftaranKeBE } from '@/lib/kontrak'

export interface FormPendaftaran {
  nama: string
  kontak: string
  telegram: boolean
}
export interface HasilPendaftaran {
  kode: string
  eventId: string
  telegramLink: string | null
}

export type GalatForm = Partial<Record<'nama' | 'kontak', string>>

const pakaiDummy = import.meta.env.VITE_USE_DUMMY !== 'false'
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export const hpRe = /^(?:\+62|62|0)8\d{7,11}$/

// Validasi di sisi klien; BE tetap memvalidasi ulang (Joi, WBS 4.2.2).
export function validasi(f: FormPendaftaran): GalatForm {
  const g: GalatForm = {}
  const nama = f.nama.trim()
  if (!nama) g.nama = 'Nama lengkap wajib diisi.'
  else if (nama.length < 3) g.nama = 'Nama minimal 3 karakter.'
  else if (nama.length > 80) g.nama = 'Nama maksimal 80 karakter.'
  const kontak = f.kontak.trim().replace(/[\s-]/g, '')
  if (!kontak) g.kontak = 'No. HP atau email wajib diisi.'
  else if (!hpRe.test(kontak) && !emailRe.test(kontak))
    g.kontak = 'Gunakan no. HP (contoh 081234567890) atau email yang valid.'
  return g
}

export async function daftarEvent(eventId: string, f: FormPendaftaran): Promise<HasilPendaftaran> {
  if (pakaiDummy) {
    await new Promise((r) => setTimeout(r, 900))
    const event = await ambilEvent(eventId)
    if (!event) throw new Error('Event tidak ditemukan.')
    if (event.terdaftar >= event.kuota) throw new Error('Maaf, kuota event ini sudah penuh.')
    if (f.kontak.replace(/[\s-]/g, '') === '081234567890')
      throw new Error('Kontak ini sudah terdaftar di event tersebut.')
    const kode = `JVR-${Math.random().toString(36).slice(2, 8).toUpperCase()}`
    return { kode, eventId, telegramLink: f.telegram ? `https://t.me/JavaraEventBot?start=${kode}` : null }
  }
  const d = buka<Parameters<typeof hasilDaftarDariBE>[0]>(
    (await api.post(`/events/${eventId}/registrations`, pendaftaranKeBE(f))).data,
  )
  return hasilDaftarDariBE(d, eventId)
}
