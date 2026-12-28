import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Ubah teks bebas menjadi potongan aman untuk id atau nama berkas, contoh "Kluwek & Tempe" jadi "kluwek-tempe". */
export const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** Awalan nama berkas unduhan per event, contoh: javara-festival-jamu-nusantara-2026-12-12 (id event di BE berupa UUID). */
export function awalanBerkasEvent(e: { judul: string; tanggal: string }): string {
  const judul = slug(e.judul).slice(0, 60).replace(/-$/, '') || 'event'
  return `javara-${judul}-${e.tanggal.slice(0, 10)}`
}

/** Style jeda bertingkat untuk animasi `data-muncul` elemen ke-`i` dalam daftar (maksimal 6 langkah). */
export const jeda = (i: number, langkah = 90) => ({ '--jeda': `${Math.min(i, 6) * langkah}ms` }) as React.CSSProperties

/** Perbarui posisi kursor (--mx, --my) langsung pada kartu untuk efek sorot hangat (tanpa re-render React). */
export function gerakSorot(e: React.MouseEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(0)}px`)
  e.currentTarget.style.setProperty('--my', `${(e.clientY - r.top).toFixed(0)}px`)
}

/** Perbarui sorot hangat (--mx, --my) sekaligus sudut micro-tilt 3D (--rx, --ry) tanpa re-render React. */
export function gerakMiring(e: React.MouseEvent<HTMLElement>, maksDerajat = 3.5) {
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  const x = e.clientX - r.left
  const y = e.clientY - r.top
  const nx = Math.max(-1, Math.min(1, (x / r.width) * 2 - 1))
  const ny = Math.max(-1, Math.min(1, (y / r.height) * 2 - 1))
  el.style.setProperty('--mx', `${x.toFixed(0)}px`)
  el.style.setProperty('--my', `${y.toFixed(0)}px`)
  el.style.setProperty('--rx', `${(-ny * maksDerajat).toFixed(2)}deg`)
  el.style.setProperty('--ry', `${(nx * maksDerajat).toFixed(2)}deg`)
}

/** Kembalikan sudut micro-tilt 3D kartu ke posisi datar saat kursor keluar. */
export function lepasMiring(e: React.MouseEvent<HTMLElement>) {
  e.currentTarget.style.setProperty('--rx', '0deg')
  e.currentTarget.style.setProperty('--ry', '0deg')
}
