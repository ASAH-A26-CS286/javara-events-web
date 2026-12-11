import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { EVENT_SESI_HABIS } from '@/lib/galat'
import { buka } from '@/lib/kontrak'

interface AuthCtx {
  token: string | null
  sesiHabis: boolean
  masuk: (email: string, sandi: string) => Promise<void>
  keluar: () => void
}

const KUNCI = 'javara_admin_token'
const pakaiDummy = import.meta.env.VITE_USE_DUMMY !== 'false'
const Ctx = createContext<AuthCtx | null>(null)

function bacaToken() {
  try {
    return sessionStorage.getItem(KUNCI)
  } catch {
    return null
  }
}

export class GalatLogin extends Error {}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(bacaToken)
  const [sesiHabis, setSesiHabis] = useState(false)

  useEffect(() => {
    const tangani = () => {
      setToken(null)
      setSesiHabis(true)
    }
    window.addEventListener(EVENT_SESI_HABIS, tangani)
    return () => window.removeEventListener(EVENT_SESI_HABIS, tangani)
  }, [])

  const nilai = useMemo<AuthCtx>(
    () => ({
      token,
      sesiHabis,
      async masuk(email, sandi) {
        let t: string
        if (pakaiDummy) {
          await new Promise((r) => setTimeout(r, 700))
          // Akun dummy untuk pengembangan; autentikasi asli ada di BE (WBS 4.3.1).
          if (email !== 'admin@javara.co.id' || sandi !== 'javara2026')
            throw new GalatLogin('Email atau kata sandi salah.')
          t = 'dummy-token'
        } else {
          try {
            const { api } = await import('@/lib/api')
            const res = buka<{ access_token?: string; token?: string }>(
              (await api.post('/auth/login', { email, password: sandi })).data,
            )
            t = res.access_token ?? res.token ?? ''
            if (!t) throw new Error('Respons server tidak memuat token akses.')
          } catch (e) {
            if ((e as { response?: { status?: number } }).response?.status === 401)
              throw new GalatLogin('Email atau kata sandi salah.')
            throw e
          }
        }
        try {
          sessionStorage.setItem(KUNCI, t)
        } catch {
          /* penyimpanan diblokir: sesi hanya di memori */
        }
        setSesiHabis(false)
        setToken(t)
      },
      keluar() {
        try {
          sessionStorage.removeItem(KUNCI)
        } catch {
          /* abaikan */
        }
        setSesiHabis(false)
        setToken(null)
      },
    }),
    [token, sesiHabis],
  )

  return <Ctx.Provider value={nilai}>{children}</Ctx.Provider>
}

export function useAuth() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useAuth harus di dalam AuthProvider')
  return c
}
