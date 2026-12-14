import { isGalatHttp } from '@/lib/galat'
import { ambilSemuaHalaman, buka, eventDariBE, eventKeBE, type EventBE } from '@/lib/kontrak'
import { jumlahPendaftarTambahanDummy } from '@/lib/pendaftar'
import { dummyEvents } from '@/data/dummyEvents'
import type { EventData } from '@/lib/types'

// Selama VITE_USE_DUMMY tidak 'false', data diambil dari dummy (setelah jeda singkat agar status loading terlihat).
const pakaiDummy = import.meta.env.VITE_USE_DUMMY !== 'false'
// Penyimpanan dummy di memori (hilang saat halaman dimuat ulang). Draft tidak tampil ke peserta.
let db: EventData[] = dummyEvents.map((e) => ({ ...e }))
const tunda = (ms: number) => new Promise((r) => setTimeout(r, ms))
const denganTambahanDummy = (e: EventData): EventData => ({
  ...e,
  terdaftar: e.terdaftar + jumlahPendaftarTambahanDummy(e.id),
})

export async function ambilEvents(): Promise<EventData[]> {
  if (pakaiDummy) {
    await tunda(600)
    return db.filter((e) => e.status === 'aktif').map(denganTambahanDummy)
  }
  // status=published agar admin yang sedang login tidak melihat draft di halaman publik.
  // GET /events berpaginasi (default 20); filter tema & urutan di Beranda dihitung di klien, jadi ambil semua halaman.
  const { api } = await import('@/lib/api')
  return (await ambilSemuaHalaman<EventBE>(api, '/events', { status: 'published' })).map(eventDariBE)
}

export async function ambilEvent(id: string): Promise<EventData | null> {
  if (pakaiDummy) {
    await tunda(400)
    const e = db.find((x) => x.id === id && x.status === 'aktif')
    return e ? denganTambahanDummy(e) : null
  }
  try {
    const { api } = await import('@/lib/api')
    const e = eventDariBE(buka<EventBE>((await api.get(`/events/${id}`)).data))
    return e.status === 'aktif' ? e : null
  } catch (err) {
    if (isGalatHttp(err) && err.response?.status === 404) return null // 404 NOT_FOUND = event tidak ada
    throw err
  }
}

// ---- Admin (WBS 3.3.2) ----
export async function adminDaftarEvents(): Promise<EventData[]> {
  if (pakaiDummy) {
    await tunda(500)
    return db.map(denganTambahanDummy)
  }
  // ASUMSI: GET /events dengan token admin mengembalikan semua status (kontrak menulis "Publik / Admin").
  const { api } = await import('@/lib/api')
  return (await ambilSemuaHalaman<EventBE>(api, '/events')).map(eventDariBE)
}

export async function adminSimpanEvent(data: EventData, baru: boolean): Promise<EventData> {
  if (pakaiDummy) {
    await tunda(800)
    if (db.some((e) => e.judul.toLowerCase() === data.judul.trim().toLowerCase() && e.id !== data.id))
      throw new Error('Judul event sudah dipakai event lain.')
    const tambahan = jumlahPendaftarTambahanDummy(data.id)
    const dasar = { ...data, terdaftar: Math.max(0, data.terdaftar - tambahan) }
    if (baru) db = [dasar, ...db]
    else db = db.map((e) => (e.id === data.id ? dasar : e))
    return denganTambahanDummy(dasar)
  }
  const { api } = await import('@/lib/api')
  const body = eventKeBE(data)
  const hasil = baru ? await api.post('/events', body) : await api.patch(`/events/${data.id}`, body)
  return { ...data, ...eventDariBE(buka<EventBE>(hasil.data)) }
}

export async function adminHapusEvent(id: string): Promise<void> {
  if (pakaiDummy) {
    await tunda(500)
    const e = db.find((x) => x.id === id)
    if (e && e.terdaftar + jumlahPendaftarTambahanDummy(e.id) > 0)
      throw new Error('Event yang sudah punya pendaftar tidak bisa dihapus. Ubah statusnya menjadi Draft.')
    db = db.filter((x) => x.id !== id)
    return
  }
  const { api } = await import('@/lib/api')
  await api.delete(`/events/${id}`)
}
