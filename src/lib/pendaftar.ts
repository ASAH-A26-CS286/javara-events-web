import { ambilSemuaHalaman, pendaftarDariBE, type KehadiranBE, type PendaftarBE } from '@/lib/kontrak'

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

// Data dummy per event: pendaftar bawaan di memori + pendaftar baru disimpan di localStorage agar tetap muncul di panel admin (termasuk tab lain / muat ulang).
const KUNCI_TAMBAHAN_DUMMY = 'javara_dummy_pendaftar_tambahan'
const KUNCI_HADIR_DUMMY = 'javara_dummy_hadir'
const KONTAK_DUPLIKAT_UJI = '081234567890'
const toko = new Map<string, Pendaftar[]>()
const tambahanMemori = new Map<string, Pendaftar[]>()
const hadirMemori = new Map<string, boolean>()

export function normalisasiKontak(kontak: string): string {
  const bersih = kontak.trim().replace(/[\s-]/g, '').toLowerCase()
  return bersih.replace(/^(?:\+62|62)(?=8)/, '0')
}

function bacaRekaman<T>(kunci: string): Record<string, T> | null {
  try {
    const raw = localStorage.getItem(kunci)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as unknown
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, T>) : {}
  } catch {
    return null
  }
}

function simpanRekaman(kunci: string, data: Record<string, unknown>) {
  try {
    localStorage.setItem(kunci, JSON.stringify(data))
  } catch {
    /* abaikan bila storage tidak tersedia */
  }
}

function ambilTambahanDummy(eventId: string): Pendaftar[] {
  const semua = bacaRekaman<Pendaftar[]>(KUNCI_TAMBAHAN_DUMMY)
  if (semua) return Array.isArray(semua[eventId]) ? semua[eventId] : []
  return tambahanMemori.get(eventId) ?? []
}

function ambilStatusHadirDummy(): Record<string, boolean> {
  const dariStorage = bacaRekaman<boolean>(KUNCI_HADIR_DUMMY)
  if (dariStorage) return dariStorage
  return Object.fromEntries(hadirMemori)
}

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

function ambilDasarDummy(eventId: string, jumlahDasar: number): Pendaftar[] {
  const sudahAda = toko.get(eventId)
  if (sudahAda && sudahAda.length === jumlahDasar) return sudahAda
  const baru = buat(eventId, Math.max(0, jumlahDasar))
  toko.set(eventId, baru)
  return baru
}

export function jumlahPendaftarTambahanDummy(eventId: string): number {
  return ambilTambahanDummy(eventId).length
}

export function cekKontakTerdaftarDummy(eventId: string, kontak: string, terdaftarSaatIni: number): boolean {
  const target = normalisasiKontak(kontak)
  if (target === KONTAK_DUPLIKAT_UJI) return true
  const tambahan = ambilTambahanDummy(eventId)
  if (tambahan.some((p) => normalisasiKontak(p.kontak) === target)) return true
  const jumlahDasar = Math.max(0, terdaftarSaatIni - tambahan.length)
  return ambilDasarDummy(eventId, jumlahDasar).some((p) => normalisasiKontak(p.kontak) === target)
}

export function tambahPendaftarDummy(
  eventId: string,
  data: { id: string; nama: string; kontak: string; telegram: boolean },
): void {
  const baru: Pendaftar = {
    id: data.id,
    nama: data.nama.trim(),
    kontak: data.kontak.trim().replace(/[\s-]/g, ''),
    telegram: data.telegram ? 'menunggu' : 'tidak',
    hadir: false,
  }
  const semua = bacaRekaman<Pendaftar[]>(KUNCI_TAMBAHAN_DUMMY)
  if (semua) {
    const lama = Array.isArray(semua[eventId]) ? semua[eventId] : []
    semua[eventId] = [baru, ...lama]
    simpanRekaman(KUNCI_TAMBAHAN_DUMMY, semua)
  } else {
    tambahanMemori.set(eventId, [baru, ...(tambahanMemori.get(eventId) ?? [])])
  }
}

export async function ambilPendaftar(eventId: string, terdaftar: number): Promise<Pendaftar[]> {
  if (pakaiDummy) {
    await tunda(600)
    const tambahan = ambilTambahanDummy(eventId)
    const jumlahDasar = Math.max(0, terdaftar - tambahan.length)
    const dasar = ambilDasarDummy(eventId, jumlahDasar)
    const petaHadir = ambilStatusHadirDummy()
    return [...tambahan, ...dasar].map((p) => {
      const kunciHadir = `${eventId}::${p.id}`
      return { ...p, hadir: kunciHadir in petaHadir ? petaHadir[kunciHadir] : p.hadir }
    })
  }
  const { api } = await import('@/lib/api')
  // Ambil registrasi dan kehadiran secara paralel lalu gabungkan berdasarkan registration_id (WBS 4.2.2 & 4.2.3).
  // Keduanya berpaginasi (default 20). Semua halaman diambil karena status Telegram hanya ada di registrasi,
  // status hadir hanya di kehadiran, dan ringkasan, filter hadir, serta ekspor CSV butuh seluruh data.
  // Tabel lalu dipaginasi di klien (`usePaginasi`).
  const [daftarReg, daftarHadir] = await Promise.all([
    ambilSemuaHalaman<PendaftarBE>(api, `/events/${eventId}/registrations`),
    ambilSemuaHalaman<KehadiranBE>(api, `/events/${eventId}/attendances`),
  ])
  const petaHadir = new Map(daftarHadir.map((a) => [a.registration_id, Boolean(a.is_attended)]))
  return daftarReg.map((p) => pendaftarDariBE(p, petaHadir))
}

export async function tandaiHadir(eventId: string, id: string, hadir: boolean): Promise<void> {
  if (pakaiDummy) {
    await tunda(450)
    const tambahan = ambilTambahanDummy(eventId)
    const diTambahan = tambahan.find((x) => x.id === id)
    const diDasar = toko.get(eventId)?.find((x) => x.id === id)
    if (!diTambahan && !diDasar) throw new Error('Pendaftar tidak ditemukan.')
    if (diDasar) diDasar.hadir = hadir
    const kunciHadir = `${eventId}::${id}`
    const dariStorage = bacaRekaman<boolean>(KUNCI_HADIR_DUMMY)
    if (dariStorage) {
      dariStorage[kunciHadir] = hadir
      simpanRekaman(KUNCI_HADIR_DUMMY, dariStorage)
    } else {
      hadirMemori.set(kunciHadir, hadir)
    }
    return
  }
  const { api } = await import('@/lib/api')
  await api.patch(`/events/${eventId}/attendances/${id}`, { is_attended: hadir })
}
