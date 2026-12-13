import { ambilTeks, type Bahasa } from '@/lib/teks'
import { ambilEvent } from '@/lib/events'
import { buka, hasilDaftarDariBE, pendaftaranKeBE, type HasilDaftarBE } from '@/lib/kontrak'
import { cekKontakTerdaftarDummy, tambahPendaftarDummy } from '@/lib/pendaftar'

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
export function validasi(f: FormPendaftaran, bahasa: Bahasa = 'id'): GalatForm {
  const t = ambilTeks(bahasa).pendaftaran.galat
  const g: GalatForm = {}
  const nama = f.nama.trim()
  if (!nama) g.nama = t.namaWajib
  else if (nama.length < 3) g.nama = t.namaMin
  else if (nama.length > 80) g.nama = t.namaMaks
  const kontak = f.kontak.trim().replace(/[\s-]/g, '')
  if (!kontak) g.kontak = t.kontakWajib
  else if (!hpRe.test(kontak) && !emailRe.test(kontak)) g.kontak = t.kontakFormat
  return g
}

export async function daftarEvent(
  eventId: string,
  f: FormPendaftaran,
  bahasa: Bahasa = 'id',
): Promise<HasilPendaftaran> {
  if (pakaiDummy) {
    await new Promise((r) => setTimeout(r, 900))
    const t = ambilTeks(bahasa).pendaftaran.galat
    const event = await ambilEvent(eventId)
    if (!event) throw new Error(t.eventTidakAda)
    if (event.terdaftar >= event.kuota) throw new Error(t.kuotaPenuh)
    if (cekKontakTerdaftarDummy(eventId, f.kontak, event.terdaftar)) throw new Error(t.kontakTerdaftar)
    const kode = `JVR-${Math.random().toString(36).slice(2, 8).toUpperCase()}`
    tambahPendaftarDummy(eventId, { id: kode, nama: f.nama, kontak: f.kontak, telegram: f.telegram })
    return { kode, eventId, telegramLink: f.telegram ? `https://t.me/JavaraEventBot?start=${kode}` : null }
  }
  const { api } = await import('@/lib/api')
  const d = buka<HasilDaftarBE>((await api.post(`/events/${eventId}/registrations`, pendaftaranKeBE(f))).data)
  return hasilDaftarDariBE(d, eventId)
}
