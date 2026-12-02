import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { KUNCI_BAHASA, KonteksBahasa, type Bahasa, type BahasaCtx } from '@/lib/bahasa'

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
