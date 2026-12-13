import { en } from './en'
import { salinanEventEn, type SalinanEvent } from './eventEn'
import { id, type Teks } from './id'

export type { Teks } from './id'

/**
 * Lapisan teks (i18n) sisi peserta. Komponen membaca teks lewat `useTeks()` di `lib/bahasa.ts`, sedangkan file `lib/`
 * di luar React memakai `ambilTeks(bahasa)`. Menambah bahasa: buat `xx.ts` bertipe `Teks`, lalu daftarkan di sini.
 */
export const kamus = { id, en } satisfies Record<string, Teks>

export type Bahasa = keyof typeof kamus

export const BAHASA_BAWAAN: Bahasa = 'id'
export const daftarBahasa = Object.keys(kamus) as Bahasa[]

/** Nama tiap bahasa dalam bahasanya sendiri (endonim), sehingga tidak ikut diterjemahkan. */
export const namaBahasa: Record<Bahasa, string> = { id: 'Bahasa Indonesia', en: 'English' }

export function isBahasa(nilai: unknown): nilai is Bahasa {
  return typeof nilai === 'string' && Object.hasOwn(kamus, nilai)
}

export function ambilTeks(bahasa: Bahasa = BAHASA_BAWAAN): Teks {
  return kamus[bahasa]
}

/** Salinan isi event dummy per bahasa. Bahasa bawaan memakai data asli, jadi tidak punya entri. */
export const salinanEvent: Partial<Record<Bahasa, Record<string, SalinanEvent>>> = { en: salinanEventEn }
