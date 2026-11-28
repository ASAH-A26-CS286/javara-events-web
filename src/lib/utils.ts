import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Style jeda bertingkat untuk animasi `data-muncul` elemen ke-`i` dalam daftar (maksimal 6 langkah). */
export const jeda = (i: number, langkah = 90) => ({ '--jeda': `${Math.min(i, 6) * langkah}ms` }) as React.CSSProperties
