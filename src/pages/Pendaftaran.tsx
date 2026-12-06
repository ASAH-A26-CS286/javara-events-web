import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { CheckboxField, Field } from '@/components/ui/field'
import { KerangkaMuat, Skeleton } from '@/components/ui/skeleton'
import { useAsync } from '@/hooks/useAsync'
import { pesanGalat } from '@/lib/api'
import { terjemahEvent, useBahasa } from '@/lib/bahasa'
import { ambilEvent } from '@/lib/events'
import { daftarEvent, validasi, type FormPendaftaran, type GalatForm } from '@/lib/registrasi'
import { formatTanggal, sisaKuota } from '@/lib/types'

export default function Pendaftaran() {
  const { id = '' } = useParams()
  const { bahasa } = useBahasa()
  const en = bahasa === 'en'
  const navigate = useNavigate()
  const { state, ulangi } = useAsync(() => ambilEvent(id), [id])
  const [form, setForm] = useState<FormPendaftaran>({ nama: '', kontak: '', telegram: false })
  const [galat, setGalat] = useState<GalatForm>({})
  const [mengirim, setMengirim] = useState(false)
  const [galatServer, setGalatServer] = useState<string | null>(null)

  if (state.status === 'loading')
    return (
      <KerangkaMuat label={en ? 'Loading registration form' : 'Memuat form pendaftaran'} className="space-y-6">
        <Skeleton className="h-3.5 w-64 max-w-full" />
        <div className="space-y-2">
          <Skeleton className="h-8 w-64 md:h-10" />
          <Skeleton className="h-3.5 w-80 max-w-full" />
        </div>
        <div className="space-y-5 rounded-xl border border-border-default bg-bg-card p-5">
          {[0, 1].map((i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-3 w-56 max-w-full" />
            </div>
          ))}
          <div className="flex gap-3">
            <Skeleton className="size-5 shrink-0 rounded" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-3 w-3/5" />
            </div>
          </div>
          <Skeleton className="h-13 w-full" />
        </div>
      </KerangkaMuat>
    )
  if (state.status === 'error')
    return (
      <div className="space-y-3">
        <Alert gaya="error" judul={en ? 'Unable to load form' : 'Form belum bisa dimuat'}>
          {state.pesan}
        </Alert>
        <Button variant="secondary" onClick={ulangi}>
          {en ? 'Try again' : 'Coba lagi'}
        </Button>
      </div>
    )
  const mentah = state.data
  if (!mentah)
    return (
      <div className="space-y-3">
        <Alert gaya="warning" judul={en ? 'Event not found' : 'Event tidak ditemukan'} />
        <Button asChild variant="secondary">
          <Link to="/">{en ? 'Back to Events' : 'Kembali ke Daftar Event'}</Link>
        </Button>
      </div>
    )
  if (sisaKuota(mentah) === 0)
    return (
      <div className="space-y-3">
        <Alert gaya="warning" judul={en ? 'This event is already full' : 'Kuota event ini sudah penuh'}>
          {en ? 'Please pick another available session.' : 'Silakan pilih event lain.'}
        </Alert>
        <Button asChild variant="secondary">
          <Link to="/">{en ? 'View other events' : 'Lihat event lain'}</Link>
        </Button>
      </div>
    )

  const event = terjemahEvent(mentah, bahasa)
  const ubah = <K extends keyof FormPendaftaran>(k: K, v: FormPendaftaran[K]) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (k in galat) setGalat((g) => ({ ...g, [k]: undefined }))
  }
  const cekBlur = (k: 'nama' | 'kontak') => setGalat((g) => ({ ...g, [k]: validasi(form, bahasa)[k] }))

  async function kirim(e: React.FormEvent) {
    e.preventDefault()
    setGalatServer(null)
    const g = validasi(form, bahasa)
    setGalat(g)
    if (Object.keys(g).length > 0) return
    setMengirim(true)
    try {
      const hasil = await daftarEvent(
        mentah!.id,
        { ...form, nama: form.nama.trim(), kontak: form.kontak.trim() },
        bahasa,
      )
      navigate(`/event/${mentah!.id}/sukses`, { state: { hasil, nama: form.nama.trim() } })
    } catch (err) {
      setGalatServer(err instanceof Error && !('isAxiosError' in err) ? err.message : pesanGalat(err))
      setMengirim(false)
    }
  }

  const jumlahGalat = Object.values(galat).filter(Boolean).length
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <nav aria-label={en ? 'Breadcrumb' : 'Jejak halaman'} className="text-xs text-text-secondary">
        <Link to="/" className="hover:underline">
          {en ? 'Events' : 'Daftar Event'}
        </Link>{' '}
        /{' '}
        <Link to={`/event/${event.id}`} className="hover:underline">
          {event.judul}
        </Link>{' '}
        / <span>{en ? 'Register' : 'Daftar'}</span>
      </nav>
      <header className="space-y-1">
        <h1 className="text-[28px] font-bold md:text-4xl">{en ? 'Event Registration' : 'Form Pendaftaran'}</h1>
        <p className="text-sm text-text-secondary">
          {event.judul} · {formatTanggal(event.tanggal, bahasa)} · {event.jam}
        </p>
      </header>

      <form onSubmit={kirim} noValidate className="space-y-5 rounded-xl border border-border-default bg-bg-card p-5">
        {jumlahGalat > 0 && (
          <Alert gaya="error" judul={en ? 'Registration cannot be submitted yet' : 'Pendaftaran belum bisa dikirim'}>
            {en
              ? `Please check the ${jumlahGalat} highlighted ${jumlahGalat === 1 ? 'field' : 'fields'} and try again.`
              : `Periksa ${jumlahGalat} kolom yang ditandai merah, lalu kirim lagi.`}
          </Alert>
        )}
        {galatServer && (
          <Alert gaya="error" judul={en ? 'Registration failed' : 'Pendaftaran gagal'}>
            {galatServer}
          </Alert>
        )}

        <Field
          label={en ? 'Full Name *' : 'Nama Lengkap *'}
          placeholder={en ? 'Enter your full name' : 'Masukkan nama lengkap'}
          autoComplete="name"
          value={form.nama}
          disabled={mengirim}
          onChange={(e) => ubah('nama', e.target.value)}
          onBlur={() => cekBlur('nama')}
          galat={galat.nama}
        />
        <Field
          label={en ? 'Phone Number or Email *' : 'No. HP atau Email *'}
          placeholder={en ? '0812xxxxxxxx or name@email.com' : '0812xxxxxxxx atau nama@email.com'}
          autoComplete="tel"
          inputMode="email"
          value={form.kontak}
          disabled={mengirim}
          onChange={(e) => ubah('kontak', e.target.value)}
          onBlur={() => cekBlur('kontak')}
          galat={galat.kontak}
          bantuan={en ? 'Used by admin for attendance confirmation.' : 'Dipakai admin untuk konfirmasi kehadiran.'}
        />
        <CheckboxField
          checked={form.telegram}
          disabled={mengirim}
          onChange={(e) => ubah('telegram', e.target.checked)}
          label={
            en
              ? 'Send event reminders and feedback request via Telegram'
              : 'Kirim pengingat dan permintaan feedback via Telegram'
          }
          bantuan={
            en
              ? 'Optional. You can opt out anytime by sending /stop to the bot.'
              : 'Opsional. Anda bisa berhenti kapan saja dengan perintah /stop di bot.'
          }
        />

        <Button type="submit" size="lg" className="w-full" loading={mengirim}>
          {mengirim ? (en ? 'Submitting...' : 'Mengirim...') : en ? 'Register Now' : 'Daftar Sekarang'}
        </Button>
      </form>
    </div>
  )
}
