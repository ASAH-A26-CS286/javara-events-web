import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { pesanGalat } from '@/lib/api'
import { GalatLogin, useAuth } from '@/lib/auth'

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Login() {
  const { token, sesiHabis, masuk } = useAuth()
  const navigate = useNavigate()
  const lokasiState = useLocation().state as { dari?: string; sesiHabis?: boolean } | null
  const dari = lokasiState?.dari ?? '/admin'
  const tampilSesiHabis = sesiHabis || !!lokasiState?.sesiHabis
  const [email, setEmail] = useState('')
  const [sandi, setSandi] = useState('')
  const [galat, setGalat] = useState<{ email?: string; sandi?: string }>({})
  const [galatServer, setGalatServer] = useState<string | null>(null)
  const [mengirim, setMengirim] = useState(false)

  if (token) return <Navigate to={dari} replace />

  async function kirim(e: React.FormEvent) {
    e.preventDefault()
    setGalatServer(null)
    const g: typeof galat = {}
    if (!emailRe.test(email.trim())) g.email = 'Masukkan email admin yang valid, contoh: admin@javara.co.id.'
    if (sandi.length < 8) g.sandi = 'Kata sandi minimal 8 karakter.'
    setGalat(g)
    if (g.email || g.sandi) return
    setMengirim(true)
    try {
      await masuk(email.trim(), sandi)
      navigate(dari, { replace: true })
    } catch (err) {
      setGalatServer(err instanceof GalatLogin ? err.message : pesanGalat(err))
      setMengirim(false)
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-bg-page px-4 py-8">
      <form
        onSubmit={kirim}
        noValidate
        className="w-full max-w-[440px] space-y-5 rounded-xl border border-border-default bg-bg-card p-6 md:p-8"
      >
        <Badge className="border border-border-default">Portal Admin Javara</Badge>
        <div className="space-y-2">
          <h1 className="text-[28px] font-bold">Masuk ke Panel Admin</h1>
          <p className="text-text-secondary">
            Kelola event Javara Store Kemang, pencatatan hadir, generator promosi AI, dan dashboard performa.
          </p>
        </div>
        {tampilSesiHabis && !galatServer && (
          <Alert gaya="warning" judul="Sesi admin berakhir">
            Token masuk sudah kedaluwarsa. Silakan masuk kembali untuk melanjutkan.
          </Alert>
        )}
        {galatServer && (
          <Alert gaya="error" judul="Belum bisa masuk">
            {galatServer}
          </Alert>
        )}
        <Field
          label="Email Admin"
          type="email"
          autoComplete="username"
          placeholder="admin@javara.co.id"
          value={email}
          disabled={mengirim}
          onChange={(e) => {
            setEmail(e.target.value)
            setGalat((g) => ({ ...g, email: undefined }))
          }}
          galat={galat.email}
          bantuan="Gunakan akun admin terdaftar"
        />
        <Field
          label="Kata Sandi"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••••••"
          value={sandi}
          disabled={mengirim}
          onChange={(e) => {
            setSandi(e.target.value)
            setGalat((g) => ({ ...g, sandi: undefined }))
          }}
          galat={galat.sandi}
          bantuan="Minimal 8 karakter"
        />
        <Button type="submit" size="lg" className="w-full" loading={mengirim}>
          {mengirim ? 'Memeriksa...' : 'Masuk'}
        </Button>
      </form>
    </main>
  )
}
