import { createContext, useContext } from 'react'
import { ambilTeks, salinanEvent, type Bahasa, type Teks } from '@/lib/teks'
import type { EventData } from '@/lib/types'

export type { Bahasa, Teks } from '@/lib/teks'

export interface BahasaCtx {
  bahasa: Bahasa
  setBahasa: (b: Bahasa) => void
  gantiBahasa: () => void
}

export const KUNCI_BAHASA = 'javara_bahasa'
export const KonteksBahasa = createContext<BahasaCtx | null>(null)

export function useBahasa() {
  const ctx = useContext(KonteksBahasa)
  if (!ctx) throw new Error('useBahasa harus dipakai di dalam BahasaProvider')
  return ctx
}

/** Kamus teks untuk bahasa yang sedang aktif. Isi kamus ada di `lib/teks/`. */
export function useTeks(): Teks {
  return ambilTeks(useBahasa().bahasa)
}

/** Menimpa isi event dengan salinan terjemahan bila ada; bila tidak ada, data asli tampil apa adanya. */
export function terjemahEvent(e: EventData, bahasa: Bahasa): EventData {
  const salinan = salinanEvent[bahasa]?.[e.id]
  return salinan ? { ...e, ...salinan } : e
}
