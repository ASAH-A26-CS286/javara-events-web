import type { Bahasa } from '@/lib/bahasa'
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
  const en = bahasa === 'en'
  const g: GalatForm = {}
  const nama = f.nama.trim()
  if (!nama) g.nama = en ? 'Full name is required.' : 'Nama lengkap wajib diisi.'
  else if (nama.length < 3) g.nama = en ? 'Name must be at least 3 characters.' : 'Nama minimal 3 karakter.'
  else if (nama.length > 80) g.nama = en ? 'Name must be at most 80 characters.' : 'Nama maksimal 80 karakter.'
  const kontak = f.kontak.trim().replace(/[\s-]/g, '')
  if (!kontak) g.kontak = en ? 'Phone number or email is required.' : 'No. HP atau email wajib diisi.'
  else if (!hpRe.test(kontak) && !emailRe.test(kontak)) {
    g.kontak = en
      ? 'Enter an Indonesian phone number (e.g. 081234567890) or a valid email.'
      : 'Gunakan no. HP (contoh 081234567890) atau email yang valid.'
  }
  return g
}

export async function daftarEvent(
  eventId: string,
  f: FormPendaftaran,
  bahasa: Bahasa = 'id',
): Promise<HasilPendaftaran> {
  if (pakaiDummy) {
    await new Promise((r) => setTimeout(r, 900))
    const en = bahasa === 'en'
    const event = await ambilEvent(eventId)
    if (!event) throw new Error(en ? 'Event not found.' : 'Event tidak ditemukan.')
    if (event.terdaftar >= event.kuota)
      throw new Error(en ? 'Sorry, this event is already full.' : 'Maaf, kuota event ini sudah penuh.')
    if (cekKontakTerdaftarDummy(eventId, f.kontak, event.terdaftar)) {
      throw new Error(
        en ? 'This contact is already registered for this event.' : 'Kontak ini sudah terdaftar di event tersebut.',
      )
    }
    const kode = `JVR-${Math.random().toString(36).slice(2, 8).toUpperCase()}`
    tambahPendaftarDummy(eventId, { id: kode, nama: f.nama, kontak: f.kontak, telegram: f.telegram })
    return { kode, eventId, telegramLink: f.telegram ? `https://t.me/JavaraEventBot?start=${kode}` : null }
  }
  const { api } = await import('@/lib/api')
  const d = buka<HasilDaftarBE>((await api.post(`/events/${eventId}/registrations`, pendaftaranKeBE(f))).data)
  return hasilDaftarDariBE(d, eventId)
}
