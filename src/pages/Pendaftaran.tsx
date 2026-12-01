import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { CheckboxField, Field } from '@/components/ui/field'
import { KerangkaMuat, Skeleton } from '@/components/ui/skeleton'
import { useAsync } from '@/hooks/useAsync'
import { pesanGalat } from '@/lib/api'
import { ambilEvent } from '@/lib/events'
import { daftarEvent, validasi, type FormPendaftaran, type GalatForm } from '@/lib/registrasi'
import { formatTanggal, sisaKuota } from '@/lib/types'

export default function Pendaftaran() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { state, ulangi } = useAsync(() => ambilEvent(id), [id])
  const [form, setForm] = useState<FormPendaftaran>({ nama: '', kontak: '', telegram: false })
  const [galat, setGalat] = useState<GalatForm>({})
  const [mengirim, setMengirim] = useState(false)
  const [galatServer, setGalatServer] = useState<string | null>(null)

  if (state.status === 'loading')
    return (
      <KerangkaMuat label="Memuat form pendaftaran" className="space-y-6">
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
        <Alert gaya="error" judul="Form belum bisa dimuat">
          {state.pesan}
        </Alert>
        <Button variant="secondary" onClick={ulangi}>
          Coba lagi
        </Button>
      </div>
    )
  const event = state.data
  if (!event)
    return (
      <div className="space-y-3">
        <Alert gaya="warning" judul="Event tidak ditemukan" />
        <Button asChild variant="secondary">
          <Link to="/">Kembali ke Daftar Event</Link>
        </Button>
      </div>
    )
  if (sisaKuota(event) === 0)
    return (
      <div className="space-y-3">
        <Alert gaya="warning" judul="Kuota event ini sudah penuh">
          Silakan pilih event lain.
        </Alert>
        <Button asChild variant="secondary">
          <Link to="/">Lihat event lain</Link>
        </Button>
      </div>
    )

  const ubah = <K extends keyof FormPendaftaran>(k: K, v: FormPendaftaran[K]) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (k in galat) setGalat((g) => ({ ...g, [k]: undefined }))
  }
  const cekBlur = (k: 'nama' | 'kontak') => setGalat((g) => ({ ...g, [k]: validasi(form)[k] }))

  async function kirim(e: React.FormEvent) {
    e.preventDefault()
    setGalatServer(null)
    const g = validasi(form)
    setGalat(g)
    if (Object.keys(g).length > 0) return
    setMengirim(true)
    try {
      const hasil = await daftarEvent(event!.id, { ...form, nama: form.nama.trim(), kontak: form.kontak.trim() })
      navigate(`/event/${event!.id}/sukses`, { state: { hasil, nama: form.nama.trim() } })
    } catch (err) {
      setGalatServer(err instanceof Error && !('isAxiosError' in err) ? err.message : pesanGalat(err))
      setMengirim(false)
    }
  }

  const jumlahGalat = Object.values(galat).filter(Boolean).length
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <nav aria-label="Jejak halaman" className="text-xs text-text-secondary">
        <Link to="/" className="hover:underline">
          Daftar Event
        </Link>{' '}
        /{' '}
        <Link to={`/event/${event.id}`} className="hover:underline">
          {event.judul}
        </Link>{' '}
        / <span>Daftar</span>
      </nav>
      <header className="space-y-1">
        <h1 className="text-[28px] font-bold md:text-4xl">Form Pendaftaran</h1>
        <p className="text-sm text-text-secondary">
          {event.judul} · {formatTanggal(event.tanggal)} · {event.jam}
        </p>
      </header>

      <form onSubmit={kirim} noValidate className="space-y-5 rounded-xl border border-border-default bg-bg-card p-5">
        {jumlahGalat > 0 && (
          <Alert gaya="error" judul="Pendaftaran belum bisa dikirim">
            Periksa {jumlahGalat} kolom yang ditandai merah, lalu kirim lagi.
          </Alert>
        )}
        {galatServer && (
          <Alert gaya="error" judul="Pendaftaran gagal">
            {galatServer}
          </Alert>
        )}

        <Field
          label="Nama Lengkap *"
          placeholder="Masukkan nama lengkap"
          autoComplete="name"
          value={form.nama}
          disabled={mengirim}
          onChange={(e) => ubah('nama', e.target.value)}
          onBlur={() => cekBlur('nama')}
          galat={galat.nama}
        />
        <Field
          label="No. HP atau Email *"
          placeholder="0812xxxxxxxx atau nama@email.com"
          autoComplete="tel"
          inputMode="email"
          value={form.kontak}
          disabled={mengirim}
          onChange={(e) => ubah('kontak', e.target.value)}
          onBlur={() => cekBlur('kontak')}
          galat={galat.kontak}
          bantuan="Dipakai admin untuk konfirmasi kehadiran."
        />
        <CheckboxField
          checked={form.telegram}
          disabled={mengirim}
          onChange={(e) => ubah('telegram', e.target.checked)}
          label="Kirim pengingat dan permintaan feedback via Telegram"
          bantuan="Opsional. Anda bisa berhenti kapan saja dengan perintah /stop di bot."
        />

        <Button type="submit" size="lg" className="w-full" loading={mengirim}>
          {mengirim ? 'Mengirim...' : 'Daftar Sekarang'}
        </Button>
      </form>
    </div>
  )
}
