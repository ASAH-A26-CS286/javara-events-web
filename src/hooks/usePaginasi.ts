import { useCallback, useMemo, useState } from 'react'

/**
 * Paginasi sisi klien untuk daftar yang sudah ada di memori.
 * - Kembali ke halaman 1 setiap kali `kunciReset` berubah. Tanpa `kunciReset`, yang dipakai identitas `items`
 *   (filter, tab, atau data baru), jadi `items` harus hasil `useMemo` agar tidak dianggap berubah di setiap render.
 * - Beri `kunciReset` bila `items` ikut dibuat ulang oleh aksi yang tidak boleh memindah halaman
 *   (mis. check-in pendaftar), lalu isi kunci itu dengan hal yang memang mengganti isi daftar (event, filter, cari).
 * - Nomor halaman selalu dijepit ke rentang yang sah, sehingga tidak pernah menampilkan halaman kosong,
 *   termasuk saat butir terakhir di halaman terakhir hilang dari daftar.
 */
export function usePaginasi<T>(items: T[], perHalaman: number, kunciReset?: string) {
  const kunci: unknown = kunciReset ?? items
  const [posisi, setPosisi] = useState({ kunci, halaman: 1 })
  const totalHalaman = Math.max(1, Math.ceil(items.length / perHalaman))
  const halamanMentah = Object.is(posisi.kunci, kunci) ? posisi.halaman : 1
  const halaman = Math.min(Math.max(1, halamanMentah), totalHalaman)
  const indeksAwal = (halaman - 1) * perHalaman

  const isi = useMemo(() => items.slice(indeksAwal, indeksAwal + perHalaman), [items, indeksAwal, perHalaman])
  const keHalaman = useCallback(
    (h: number) => setPosisi({ kunci, halaman: Math.min(Math.max(1, h), totalHalaman) }),
    [kunci, totalHalaman],
  )

  return {
    isi,
    halaman,
    totalHalaman,
    keHalaman,
    total: items.length,
    /** Nomor urut (mulai 1) butir pertama dan terakhir yang tampil, untuk teks "Menampilkan x–y dari z". */
    dari: items.length === 0 ? 0 : indeksAwal + 1,
    sampai: Math.min(indeksAwal + perHalaman, items.length),
  }
}

/**
 * Daftar nomor halaman yang ditampilkan: halaman pertama, terakhir, dan `tetangga` di kiri-kanan halaman aktif.
 * Celah diganti 'elipsis'; celah yang hanya satu nomor tetap ditampilkan sebagai nomor (tidak ada "… 3 …").
 */
export function rentangHalaman(halaman: number, totalHalaman: number, tetangga = 1): (number | 'elipsis')[] {
  const hasil: (number | 'elipsis')[] = []
  const kiri = Math.max(2, halaman - tetangga)
  const kanan = Math.min(totalHalaman - 1, halaman + tetangga)

  hasil.push(1)
  if (kiri === 3) hasil.push(2)
  else if (kiri > 3) hasil.push('elipsis')
  for (let i = kiri; i <= kanan; i++) hasil.push(i)
  if (kanan === totalHalaman - 2) hasil.push(totalHalaman - 1)
  else if (kanan < totalHalaman - 2) hasil.push('elipsis')
  if (totalHalaman > 1) hasil.push(totalHalaman)
  return hasil
}
