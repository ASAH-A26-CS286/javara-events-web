import { useId, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
  Ticket,
  User,
  Users,
} from 'lucide-react'
import { PosterEvent } from '@/components/PosterEvent'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { KerangkaMuat, Skeleton } from '@/components/ui/skeleton'
import { useAsync } from '@/hooks/useAsync'
import { pesanGalat } from '@/lib/api'
import { terjemahEvent, useBahasa } from '@/lib/bahasa'
import { ambilEvent } from '@/lib/events'
import { daftarEvent, validasi, type FormPendaftaran, type GalatForm } from '@/lib/registrasi'
import { formatTanggal, labelKuota, labelTema, sisaKuota, temaEvent } from '@/lib/types'
import { cn } from '@/lib/utils'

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
  const formRef = useRef<HTMLFormElement>(null)
  const namaId = useId()
  const kontakId = useId()
  const telegramId = useId()

  if (state.status === 'loading')
    return (
      <KerangkaMuat
        label={en ? 'Loading registration form' : 'Memuat form pendaftaran'}
        className="mx-auto max-w-5xl space-y-6"
      >
        <Skeleton className="h-4 w-48" />
        <div className="space-y-2">
          <Skeleton className="h-8 w-64 md:h-10" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <div className="grid gap-6 lg:grid-cols-[1.25fr_0.95fr] lg:items-start">
          <Card className="bg-white p-6">
            <div className="space-y-5">
              {[0, 1].map((i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-11 w-full rounded-lg" />
                  <Skeleton className="h-3 w-56 max-w-full" />
                </div>
              ))}
              <Skeleton className="h-20 w-full rounded-xl" />
              <Skeleton className="h-13 w-full rounded-md" />
            </div>
          </Card>
          <Card className="bg-white p-5">
            <Skeleton className="aspect-[16/9] w-full rounded-lg" />
            <div className="mt-4 space-y-2.5">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-2 w-full rounded-full" />
            </div>
          </Card>
        </div>
      </KerangkaMuat>
    )

  if (state.status === 'error')
    return (
      <div className="mx-auto max-w-xl space-y-3">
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
      <div className="mx-auto max-w-xl space-y-3">
        <Alert gaya="warning" judul={en ? 'Event not found' : 'Event tidak ditemukan'} />
        <Button asChild variant="secondary">
          <Link to="/">{en ? 'Back to Events' : 'Kembali ke Daftar Event'}</Link>
        </Button>
      </div>
    )

  if (sisaKuota(mentah) === 0)
    return (
      <div className="mx-auto max-w-xl space-y-3">
        <Alert gaya="warning" judul={en ? 'This event is already full' : 'Kuota event ini sudah penuh'}>
          {en ? 'Please pick another available session.' : 'Silakan pilih event lain.'}
        </Alert>
        <Button asChild variant="secondary">
          <Link to="/">{en ? 'View other events' : 'Lihat event lain'}</Link>
        </Button>
      </div>
    )

  const tema = temaEvent(mentah)
  const event = terjemahEvent(mentah, bahasa)
  const kuota = labelKuota(mentah, bahasa)
  const sisa = sisaKuota(mentah)
  const persenTerisi = mentah.kuota > 0 ? Math.min(100, Math.round((mentah.terdaftar / mentah.kuota) * 100)) : 0
  const adalahEmail = form.kontak.includes('@')

  const ubah = <K extends keyof FormPendaftaran>(k: K, v: FormPendaftaran[K]) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (k in galat) setGalat((g) => ({ ...g, [k]: undefined }))
  }
  const cekBlur = (k: 'nama' | 'kontak') => setGalat((g) => ({ ...g, [k]: validasi(form, bahasa)[k] }))

  const gulirKeForm = () => {
    const kurangi = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    formRef.current?.scrollIntoView({ behavior: kurangi ? 'auto' : 'smooth', block: 'start' })
  }

  async function kirim(e: React.FormEvent) {
    e.preventDefault()
    setGalatServer(null)
    const g = validasi(form, bahasa)
    setGalat(g)
    if (Object.keys(g).length > 0) {
      gulirKeForm()
      return
    }
    setMengirim(true)
    try {
      const hasil = await daftarEvent(
        mentah!.id,
        { ...form, nama: form.nama.trim(), kontak: form.kontak.trim() },
        bahasa,
      )
      navigate(`/event/${mentah!.id}/sukses`, {
        state: { hasil, nama: form.nama.trim(), event: mentah },
      })
    } catch (err) {
      setGalatServer(err instanceof Error && !('isAxiosError' in err) ? err.message : pesanGalat(err))
      setMengirim(false)
      gulirKeForm()
    }
  }

  const jumlahGalat = Object.values(galat).filter(Boolean).length

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/event/${event.id}`}
          className="group inline-flex min-h-11 items-center gap-2 text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
        >
          <ArrowLeft
            className="size-4 transition-transform duration-200 ease-lembut group-hover:-translate-x-1"
            aria-hidden
          />
          {en ? 'Back to event details' : 'Kembali ke detail event'}
        </Link>

        {/* Penanda 2 langkah pendaftaran */}
        <ol
          aria-label={en ? 'Registration steps' : 'Langkah pendaftaran'}
          className="flex items-center gap-2 text-xs font-medium"
        >
          <li className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-text-on-primary">
            <span className="tabular-nums">1</span>
            <span>{en ? 'Your Details' : 'Isi Data'}</span>
          </li>
          <li aria-hidden className="h-px w-4 bg-border-default" />
          <li className="inline-flex items-center gap-1.5 rounded-full bg-bg-card px-3 py-1 text-text-secondary">
            <span className="tabular-nums">2</span>
            <span>{en ? 'Pass & Telegram' : 'Kode & Telegram'}</span>
          </li>
        </ol>
      </div>

      <header className="space-y-1.5">
        <h1 className="font-heading text-[28px] leading-tight font-bold tracking-tight md:text-4xl">
          {en ? 'Event Registration' : 'Form Pendaftaran'}
        </h1>
        <p className="text-sm text-text-secondary">
          {en
            ? 'No account required — enter your name and active contact to secure your free seat.'
            : 'Tanpa perlu membuat akun — isi nama lengkap dan kontak aktif untuk mengamankan kursi gratis.'}
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.95fr] lg:items-start">
        {/* Kolom Kiri: Formulir pendaftaran bergaya kartu putih shadcn */}
        <Card className="bg-white">
          <CardHeader className="border-b border-border-default/70 pb-4">
            <CardTitle className="text-lg">{en ? 'Participant Details' : 'Data Peserta'}</CardTitle>
            <CardDescription className="text-xs">
              {event.judul} · {formatTanggal(event.tanggal, bahasa)} · {event.jam}
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-5">
            <form ref={formRef} onSubmit={kirim} noValidate className="space-y-5">
              {jumlahGalat > 0 && (
                <Alert
                  gaya="error"
                  judul={en ? 'Registration cannot be submitted yet' : 'Pendaftaran belum bisa dikirim'}
                >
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

              {/* Nama Lengkap */}
              <div className="space-y-1.5">
                <label htmlFor={namaId} className="block text-sm font-medium text-text-primary">
                  {en ? 'Full Name *' : 'Nama Lengkap *'}
                </label>
                <div className="relative">
                  <User
                    aria-hidden
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-text-secondary"
                  />
                  <input
                    id={namaId}
                    type="text"
                    placeholder={en ? 'Enter your full name' : 'Masukkan nama lengkap'}
                    autoComplete="name"
                    value={form.nama}
                    disabled={mengirim}
                    aria-invalid={!!galat.nama}
                    aria-describedby={`${namaId}-pesan`}
                    onChange={(e) => ubah('nama', e.target.value)}
                    onBlur={() => cekBlur('nama')}
                    className={cn(
                      'h-11 w-full rounded-lg border bg-bg-page/60 pr-3.5 pl-10 text-sm text-text-primary transition-colors placeholder:text-text-secondary/75 focus:bg-white focus:outline-none disabled:bg-bg-card disabled:text-text-secondary',
                      galat.nama
                        ? 'border-error ring-1 ring-error'
                        : 'border-border-input focus:border-primary focus:ring-2 focus:ring-primary/15',
                    )}
                  />
                </div>
                <p id={`${namaId}-pesan`} className={cn('text-xs', galat.nama ? 'text-error' : 'text-text-secondary')}>
                  {galat.nama ??
                    (en
                      ? 'Shown on the attendance list during check-in.'
                      : 'Akan tampil di daftar hadir saat check-in.')}
                </p>
              </div>

              {/* No. HP atau Email */}
              <div className="space-y-1.5">
                <label htmlFor={kontakId} className="block text-sm font-medium text-text-primary">
                  {en ? 'Phone Number or Email *' : 'No. HP atau Email *'}
                </label>
                <div className="relative">
                  {adalahEmail ? (
                    <Mail
                      aria-hidden
                      className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-text-secondary"
                    />
                  ) : (
                    <Phone
                      aria-hidden
                      className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-text-secondary"
                    />
                  )}
                  <input
                    id={kontakId}
                    type="text"
                    placeholder={en ? '0812xxxxxxxx or name@email.com' : '0812xxxxxxxx atau nama@email.com'}
                    autoComplete="tel"
                    inputMode="email"
                    value={form.kontak}
                    disabled={mengirim}
                    aria-invalid={!!galat.kontak}
                    aria-describedby={`${kontakId}-pesan`}
                    onChange={(e) => ubah('kontak', e.target.value)}
                    onBlur={() => cekBlur('kontak')}
                    className={cn(
                      'h-11 w-full rounded-lg border bg-bg-page/60 pr-3.5 pl-10 text-sm text-text-primary transition-colors placeholder:text-text-secondary/75 focus:bg-white focus:outline-none disabled:bg-bg-card disabled:text-text-secondary',
                      galat.kontak
                        ? 'border-error ring-1 ring-error'
                        : 'border-border-input focus:border-primary focus:ring-2 focus:ring-primary/15',
                    )}
                  />
                </div>
                <p
                  id={`${kontakId}-pesan`}
                  className={cn('text-xs', galat.kontak ? 'text-error' : 'text-text-secondary')}
                >
                  {galat.kontak ??
                    (en ? 'Used by admin for attendance confirmation.' : 'Dipakai admin untuk konfirmasi kehadiran.')}
                </p>
              </div>

              {/* Kartu centang opsional Telegram (WBS 3.2.4) */}
              <label
                htmlFor={telegramId}
                className={cn(
                  'flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition-all duration-200 ease-lembut',
                  form.telegram
                    ? 'border-info/50 bg-info-bg/50 shadow-xs'
                    : 'border-border-default bg-bg-page/60 hover:border-primary/40 hover:bg-bg-card/45',
                  mengirim && 'pointer-events-none opacity-60',
                )}
              >
                <span className="relative mt-0.5 flex size-5 shrink-0 items-center justify-center">
                  <input
                    id={telegramId}
                    type="checkbox"
                    checked={form.telegram}
                    disabled={mengirim}
                    onChange={(e) => ubah('telegram', e.target.checked)}
                    className="peer size-5 cursor-pointer appearance-none rounded-md border border-border-input bg-white transition-colors checked:border-primary checked:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  />
                  <Check
                    aria-hidden
                    className="pointer-events-none absolute size-3.5 text-text-on-primary opacity-0 transition-opacity peer-checked:opacity-100"
                  />
                </span>
                <span className="min-w-0 flex-1 space-y-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-text-primary">
                      <Send className="size-3.5 shrink-0 text-info" aria-hidden />
                      {en
                        ? 'Send event reminders and feedback request via Telegram'
                        : 'Kirim pengingat dan permintaan feedback via Telegram'}
                    </span>
                    <Badge gaya="info" className="px-2 py-0.5 text-[11px]">
                      {en ? 'Optional' : 'Opsional'}
                    </Badge>
                  </span>
                  <span className="block text-xs leading-relaxed text-text-secondary">
                    {en
                      ? 'Optional. You can opt out anytime by sending /stop to the bot.'
                      : 'Opsional. Anda bisa berhenti kapan saja dengan perintah /stop di bot.'}
                  </span>
                </span>
              </label>

              <Button type="submit" variant="highlight" size="lg" className="w-full" loading={mengirim}>
                {!mengirim && <Ticket className="size-4" aria-hidden />}
                {mengirim ? (en ? 'Submitting...' : 'Mengirim...') : en ? 'Register Now' : 'Daftar Sekarang'}
              </Button>

              <p className="flex items-center justify-center gap-1.5 text-center text-xs text-text-secondary">
                <ShieldCheck className="size-3.5 shrink-0 text-accent" aria-hidden />
                {en
                  ? 'Free admission · Your contact is used solely for Javara event check-in.'
                  : 'Gratis · Kontak hanya digunakan untuk konfirmasi kehadiran event Javara.'}
              </p>
            </form>
          </CardContent>
        </Card>

        {/* Kolom Kanan: Ringkasan Event Terpilih (sticky di desktop) */}
        <Card className="overflow-hidden bg-white lg:sticky lg:top-24">
          <div className="p-4 pb-0">
            <PosterEvent tema={tema} judul={event.judul} className="!aspect-[16/9] w-full rounded-lg" />
          </div>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge gaya="neutral">{labelTema(tema, bahasa)}</Badge>
              <Badge gaya={kuota.gaya}>{kuota.teks}</Badge>
            </div>
            <CardTitle className="pt-1 font-heading text-xl leading-snug">{event.judul}</CardTitle>
            <CardDescription className="text-xs">
              {en ? `With ${event.kolaborator}` : `Bersama ${event.kolaborator}`}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4 border-t border-border-default/70 pt-4">
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                  <CalendarDays className="size-4" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="font-medium text-text-primary">{formatTanggal(event.tanggal, bahasa)}</p>
                  <p className="text-xs text-text-secondary">{event.jam}</p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent/15 text-accent">
                  <MapPin className="size-4" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="font-medium text-text-primary">{event.tempatNama}</p>
                  <p className="text-xs text-text-secondary">
                    {event.lokasi === 'Lokasi Mitra'
                      ? en
                        ? 'Partner venue'
                        : 'Lokasi mitra'
                      : en
                        ? 'Javara Flagship Store'
                        : 'Javara Store Kemang'}
                  </p>
                </div>
              </li>
              <li className="space-y-2 pt-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-text-secondary">
                    <Users className="size-3.5" aria-hidden />
                    {en
                      ? `${event.terdaftar}/${event.kuota} registered`
                      : `${event.terdaftar}/${event.kuota} terdaftar`}
                  </span>
                  <span className="font-semibold text-accent tabular-nums">
                    {en ? `${sisa} seats left` : `Sisa ${sisa} kursi`}
                  </span>
                </div>
                <Progress value={persenTerisi} className="h-1.5" indicatorClassName="bg-accent" />
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
