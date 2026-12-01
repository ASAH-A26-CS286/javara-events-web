import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { Send } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import type { HasilPendaftaran } from '@/lib/registrasi'

const BOT = import.meta.env.VITE_TELEGRAM_BOT ?? 'JavaraEventBot'

export default function Sukses() {
  const { id = '' } = useParams()
  const state = useLocation().state as { hasil: HasilPendaftaran; nama: string } | null
  if (!state || state.hasil.eventId !== id) return <Navigate to={`/event/${id}`} replace />
  const { hasil, nama } = state

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <Alert gaya="success" judul="Pendaftaran berhasil">
        Terima kasih, {nama}. Simpan kode pendaftaran Anda untuk check-in di lokasi.
      </Alert>
      <section className="space-y-1 rounded-xl border border-border-default bg-bg-card p-5 text-center">
        <p className="text-sm text-text-secondary">Kode pendaftaran</p>
        <p className="font-heading text-3xl font-bold tracking-wider">{hasil.kode}</p>
      </section>
      {hasil.telegramLink ? (
        <section className="space-y-3 rounded-xl border border-border-default p-5">
          <h2 className="text-lg font-semibold">Aktifkan pengingat Telegram</h2>
          <p className="text-sm text-text-secondary">
            Ketuk tombol di bawah lalu tekan Start di Telegram agar pengingat H-1 dan permintaan feedback bisa dikirim.
          </p>
          <Button asChild variant="highlight" size="lg" className="w-full">
            <a href={hasil.telegramLink} target="_blank" rel="noreferrer">
              <Send className="size-4" aria-hidden />
              Aktifkan pengingat Telegram
            </a>
          </Button>
        </section>
      ) : (
        <Alert gaya="info" judul="Pengingat Telegram tidak diaktifkan">
          Anda tetap bisa bertanya kapan saja lewat bot Telegram Javara.
        </Alert>
      )}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button asChild variant="secondary" className="sm:flex-1">
          <a href={`https://t.me/${BOT}`} target="_blank" rel="noreferrer">
            Tanya lewat Telegram
          </a>
        </Button>
        <Button asChild className="sm:flex-1">
          <Link to="/">Lihat event lain</Link>
        </Button>
      </div>
    </div>
  )
}
