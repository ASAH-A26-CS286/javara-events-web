import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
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
