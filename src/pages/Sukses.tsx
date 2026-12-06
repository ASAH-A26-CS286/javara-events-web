import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import {
  CalendarDays,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  MapPin,
  MessageCircle,
  Send,
  Ticket,
  User,
} from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { terjemahEvent, useBahasa } from '@/lib/bahasa'
import type { HasilPendaftaran } from '@/lib/registrasi'
import { formatTanggal, type EventData } from '@/lib/types'
import { cn } from '@/lib/utils'

const BOT = import.meta.env.VITE_TELEGRAM_BOT ?? 'JavaraEventBot'

interface StateSukses {
  hasil: HasilPendaftaran
  nama: string
  event?: EventData
}

export default function Sukses() {
  const { id = '' } = useParams()
  const { bahasa } = useBahasa()
  const en = bahasa === 'en'
  const state = useLocation().state as StateSukses | null
  const [tersalin, setTersalin] = useState(false)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    }
  }, [])

  if (!state || state.hasil.eventId !== id) return <Navigate to={`/event/${id}`} replace />
  const { hasil, nama } = state
  const event = state.event ? terjemahEvent(state.event, bahasa) : null

  async function salinKode() {
    try {
      await navigator.clipboard.writeText(hasil.kode)
      setTersalin(true)
      if (timerRef.current) window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(() => setTersalin(false), 2000)
    } catch {
      /* clipboard tidak tersedia */
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Penanda 2 langkah selesai */}
      <ol
        aria-label={en ? 'Registration steps' : 'Langkah pendaftaran'}
        className="flex items-center justify-center gap-2 text-xs font-medium"
      >
        <li className="inline-flex items-center gap-1.5 rounded-full bg-success-bg px-3 py-1 text-success">
          <Check className="size-3.5" aria-hidden />
          <span>{en ? 'Your Details' : 'Isi Data'}</span>
        </li>
        <li aria-hidden className="h-px w-5 bg-success/40" />
        <li className="inline-flex items-center gap-1.5 rounded-full bg-success px-3 py-1 text-text-on-primary">
          <Check className="size-3.5" aria-hidden />
          <span>{en ? 'Pass & Telegram' : 'Kode & Telegram'}</span>
        </li>
      </ol>

      <header className="flex flex-col items-center space-y-2.5 text-center">
        <span aria-hidden className="grid size-14 place-items-center rounded-2xl bg-success-bg text-success shadow-xs">
          <CheckCircle2 className="size-7" />
        </span>
        <h1 className="font-heading text-[28px] leading-tight font-bold tracking-tight md:text-4xl">
          {en ? 'Registration successful' : 'Pendaftaran berhasil'}
        </h1>
        <p className="max-w-lg text-sm leading-relaxed text-text-secondary">
          {en
            ? `Thank you, ${nama}. Save your registration code below for quick check-in at the venue.`
            : `Terima kasih, ${nama}. Simpan kode pendaftaran di bawah ini untuk check-in di lokasi.`}
        </p>
      </header>

      {/* Kartu Tiket Digital & Kode Pendaftaran yang bisa langsung disalin */}
      <Card className="overflow-hidden bg-white shadow-sm">
        <div className="bg-bg-card/65 px-5 py-6 text-center sm:px-6">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-text-secondary uppercase">
            <Ticket className="size-3.5 text-primary" aria-hidden />
            {en ? 'Registration code' : 'Kode pendaftaran'}
          </div>
          <p className="mt-2 font-heading text-3xl font-bold tracking-[0.14em] text-primary tabular-nums sm:text-4xl">
            {hasil.kode}
          </p>
          <div className="mt-4 flex justify-center">
            <Button
              type="button"
              variant="secondary"
              onClick={() => void salinKode()}
              aria-live="polite"
              className={cn(
                'h-9 rounded-lg bg-white px-3.5 text-xs',
                tersalin && 'border-success/50 bg-success-bg text-success hover:bg-success-bg',
              )}
            >
              {tersalin ? (
                <>
                  <Check className="size-3.5" aria-hidden />
                  {en ? 'Code Copied' : 'Kode Tersalin'}
                </>
              ) : (
                <>
                  <Copy className="size-3.5" aria-hidden />
                  {en ? 'Copy Code' : 'Salin Kode'}
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Garis sobekan tiket putus-putus */}
        <div aria-hidden className="border-t border-dashed border-border-default" />

        <CardContent className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
          <div className="flex items-start gap-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
              <User className="size-4" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-xs text-text-secondary">{en ? 'Participant' : 'Nama Peserta'}</p>
              <p className="truncate font-semibold text-text-primary">{nama}</p>
            </div>
          </div>

          {event && (
            <>
              <div className="flex items-start gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-highlight/10 text-highlight">
                  <Ticket className="size-4" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-text-secondary">Event</p>
                  <p className="font-semibold text-text-primary">{event.judul}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent/15 text-accent">
                  <CalendarDays className="size-4" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-text-secondary">{en ? 'Schedule' : 'Jadwal'}</p>
                  <p className="font-medium text-text-primary">
                    {formatTanggal(event.tanggal, bahasa)} · {event.jam}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-info-bg text-info">
                  <MapPin className="size-4" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-text-secondary">{en ? 'Location' : 'Lokasi'}</p>
                  <p className="font-medium text-text-primary">{event.tempatNama}</p>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Kartu Aktivasi Pengingat Telegram (WBS 3.2.5) */}
      {hasil.telegramLink ? (
        <Card className="border-info/40 bg-white">
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-info-bg text-info">
                  <Send className="size-4" aria-hidden />
                </span>
                {en ? 'Activate Telegram reminders' : 'Aktifkan pengingat Telegram'}
              </CardTitle>
              <Badge gaya="info">{en ? '1 step left' : '1 langkah lagi'}</Badge>
            </div>
            <CardDescription className="text-xs leading-relaxed">
              {en
                ? 'Tap the button below and press Start in Telegram so we can send D-1 reminders and a post-event feedback prompt.'
                : 'Ketuk tombol di bawah lalu tekan Start di Telegram agar pengingat H-1 dan permintaan feedback bisa dikirim.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <Button asChild variant="highlight" size="lg" className="w-full">
              <a href={hasil.telegramLink} target="_blank" rel="noreferrer">
                <Send className="size-4" aria-hidden />
                {en ? 'Activate Telegram reminders' : 'Aktifkan pengingat Telegram'}
                <ExternalLink className="size-3.5 opacity-80" aria-hidden />
              </a>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Alert gaya="info" judul={en ? 'Telegram reminders not enabled' : 'Pengingat Telegram tidak diaktifkan'}>
          {en
            ? 'You can still ask questions anytime via the Javara Telegram bot.'
            : 'Anda tetap bisa bertanya kapan saja lewat bot Telegram Javara.'}
        </Alert>
      )}

      {/* Aksi lanjutan */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button asChild variant="secondary" className="sm:flex-1">
          <a href={`https://t.me/${BOT}`} target="_blank" rel="noreferrer">
            <MessageCircle className="size-4" aria-hidden />
            {en ? 'Ask via Telegram' : 'Tanya lewat Telegram'}
          </a>
        </Button>
        <Button asChild className="sm:flex-1">
          <Link to="/">
            <CalendarDays className="size-4" aria-hidden />
            {en ? 'Browse other events' : 'Lihat event lain'}
          </Link>
        </Button>
      </div>
    </div>
  )
}
