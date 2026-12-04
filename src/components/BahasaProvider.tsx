import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { KUNCI_BAHASA, KonteksBahasa, type Bahasa, type BahasaCtx } from '@/lib/bahasa'

// Nilai bawaan dari index.html, dipulihkan saat pengguna meninggalkan halaman peserta (mis. masuk ke /admin).
const LANG_BAWAAN = 'id'
const JUDUL_BAWAAN = 'Javara Culture · Event'

function bacaBahasaAwal(): Bahasa {
  try {
    return localStorage.getItem(KUNCI_BAHASA) === 'en' ? 'en' : 'id'
  } catch {
    return 'id'
  }
}

export function BahasaProvider({ children }: { children: ReactNode }) {
  const [bahasa, setBahasaState] = useState<Bahasa>(bacaBahasaAwal)

  useEffect(() => {
    document.documentElement.lang = bahasa
    document.title =
      bahasa === 'en'
        ? 'Javara Culture — Indonesian Food Events & Workshops'
        : 'Javara Culture — Event & Pengalaman Pangan Nusantara'
    return () => {
      document.documentElement.lang = LANG_BAWAAN
      document.title = JUDUL_BAWAAN
    }
  }, [bahasa])

  const nilai = useMemo<BahasaCtx>(
    () => ({
      bahasa,
      setBahasa(b) {
        try {
          localStorage.setItem(KUNCI_BAHASA, b)
        } catch {
          /* abaikan */
        }
        setBahasaState(b)
      },
      gantiBahasa() {
        setBahasaState((lama) => {
          const baru: Bahasa = lama === 'id' ? 'en' : 'id'
          try {
            localStorage.setItem(KUNCI_BAHASA, baru)
          } catch {
            /* abaikan */
          }
          return baru
        })
      },
    }),
    [bahasa],
  )

  return <KonteksBahasa.Provider value={nilai}>{children}</KonteksBahasa.Provider>
}
