import { api } from '@/lib/api'
import { bukaDaftar, pendaftarDariBE, type PendaftarBE } from '@/lib/kontrak'

export interface Pendaftar {
  id: string
  nama: string
  kontak: string
  telegram: 'tertaut' | 'menunggu' | 'tidak'
  hadir: boolean
}

const pakaiDummy = import.meta.env.VITE_USE_DUMMY !== 'false'
const tunda = (ms: number) => new Promise((r) => setTimeout(r, ms))

const nama = [
  'Siti Rahmawati',
  'Budi Santoso',
  'Rina Kusuma',
  'Andi Pratama',
  'Dewi Lestari',
  'Agus Salim',
  'Maya Putri',
  'Hendra Wijaya',
  'Lina Marlina',
  'Fajar Nugroho',
  'Nur Aini',
  'Rizky Ramadhan',
  'Tati Suryani',
  'Eko Prasetyo',
  'Wulan Sari',
  'Yoga Permana',
  'Citra Dewanti',
  'Bagas Saputra',
  'Intan Permata',
  'Joko Susilo',
]

// Data dummy per event: jumlahnya mengikuti `terdaftar` pada event, disimpan di memori agar status hadir bisa diubah.
const toko = new Map<string, Pendaftar[]>()
function buat(eventId: string, jumlah: number): Pendaftar[] {
  return Array.from({ length: jumlah }, (_, i) => ({
    id: `${eventId}-${i + 1}`,
    nama: nama[i % nama.length] + (i >= nama.length ? ` ${Math.floor(i / nama.length) + 1}` : ''),
    kontak:
      i % 3 === 2
        ? `${nama[i % nama.length].split(' ')[0].toLowerCase()}@kuliner.id`
        : `08${(57 + (i % 5)) * 1000 + 2231}${String(9045 + i).slice(-4)}`.slice(0, 13),
    telegram: i % 3 === 2 ? 'tidak' : i % 4 === 0 ? 'menunggu' : 'tertaut',
    hadir: i % 4 === 1,
  }))
}

export async function ambilPendaftar(eventId: string, terdaftar: number): Promise<Pendaftar[]> {
  if (pakaiDummy) {
    await tunda(600)
    if (!toko.has(eventId)) toko.set(eventId, buat(eventId, terdaftar))
    return toko.get(eventId)!.map((p) => ({ ...p }))
  }
  return bukaDaftar<PendaftarBE>((await api.get(`/events/${eventId}/registrations`)).data).map(pendaftarDariBE)
}

export async function tandaiHadir(eventId: string, id: string, hadir: boolean): Promise<void> {
  if (pakaiDummy) {
    await tunda(450)
    const p = toko.get(eventId)?.find((x) => x.id === id)
    if (!p) throw new Error('Pendaftar tidak ditemukan.')
    p.hadir = hadir
    return
  }
  await api.patch(`/events/${eventId}/attendances/${id}`, { attended: hadir }) // ASUMSI: nama field body
}
