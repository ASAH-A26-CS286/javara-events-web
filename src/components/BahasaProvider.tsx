import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { KUNCI_BAHASA, KonteksBahasa, type Bahasa, type BahasaCtx } from '@/lib/bahasa'
import { ambilTeks, BAHASA_BAWAAN, daftarBahasa, isBahasa } from '@/lib/teks'

// Nilai bawaan dari index.html, dipulihkan saat pengguna meninggalkan halaman peserta (mis. masuk ke /admin).
const LANG_BAWAAN = 'id'
const JUDUL_BAWAAN = 'Javara Culture · Event'

function bacaBahasaAwal(): Bahasa {
  try {
    const tersimpan = localStorage.getItem(KUNCI_BAHASA)
    return isBahasa(tersimpan) ? tersimpan : BAHASA_BAWAAN
  } catch {
    return BAHASA_BAWAAN
  }
}

function simpanBahasa(b: Bahasa) {
  try {
    localStorage.setItem(KUNCI_BAHASA, b)
  } catch {
    /* abaikan */
  }
}

export function BahasaProvider({ children }: { children: ReactNode }) {
  const [bahasa, setBahasaState] = useState<Bahasa>(bacaBahasaAwal)

  useEffect(() => {
    document.documentElement.lang = bahasa
    document.title = ambilTeks(bahasa).meta.judulDokumen
    return () => {
      document.documentElement.lang = LANG_BAWAAN
      document.title = JUDUL_BAWAAN
    }
  }, [bahasa])

  const nilai = useMemo<BahasaCtx>(
    () => ({
      bahasa,
      setBahasa(b) {
        simpanBahasa(b)
        setBahasaState(b)
      },
      gantiBahasa() {
        setBahasaState((lama) => {
          const baru = daftarBahasa[(daftarBahasa.indexOf(lama) + 1) % daftarBahasa.length]
          simpanBahasa(baru)
          return baru
        })
      },
    }),
    [bahasa],
  )

  return <KonteksBahasa.Provider value={nilai}>{children}</KonteksBahasa.Provider>
}
