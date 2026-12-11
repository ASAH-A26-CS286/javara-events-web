import { useEffect, useId, useRef, useState } from 'react'
import { MessageCircle, RotateCcw, Send, Sparkles, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { KerangkaBaris } from '@/components/ui/skeleton'
import { useBahasa } from '@/lib/bahasa'
import { GalatBatasChat, kirimPesan, MAKS_PESAN } from '@/lib/chat'
import { cn } from '@/lib/utils'

interface Pesan {
  id: number
  dari: 'user' | 'bot'
  teks: string
  sumber?: string
}

const cepatId = ['Cara daftar?', 'Lokasi Kemang', 'Event apa yang akan datang?']
const cepatEn = ['How to register?', 'Kemang location', 'Upcoming events?']

// Widget chat anonim di halaman daftar dan detail event (WBS 3.2.6). eventId = konteks event yang sedang dibuka.
// `diAtasBilah`: naikkan tombol pembuka di atas bilah lengket "Daftar Sekarang" pada layar < lg agar tidak saling menumpuk.
export function ChatWidget({ eventId, diAtasBilah = false }: { eventId?: string; diAtasBilah?: boolean }) {
  const { bahasa } = useBahasa()
  const en = bahasa === 'en'
  const [buka, setBuka] = useState(false)
  const [pesan, setPesan] = useState<Pesan[]>([])
  const [isi, setIsi] = useState('')
  const [status, setStatus] = useState<'diam' | 'memproses' | 'gagal'>('diam')
  const [galatInfo, setGalatInfo] = useState<{ pesan: string; batas: boolean } | null>(null)
  const [terakhir, setTerakhir] = useState('')
  const dasar = useRef<HTMLDivElement>(null)
  const kolom = useRef<HTMLInputElement>(null)
  const tombolBukaRef = useRef<HTMLButtonElement>(null)
  const pernahBukaRef = useRef(false)
  const nomor = useRef(1)
  const judulId = useId()

  const sapaan: Pesan = {
    id: 0,
    dari: 'bot',
    teks: en
      ? 'Hello! I am the Javara Automated Assistant. Ask me about upcoming events, how to register, or the Javara Store Kemang location.'
      : 'Halo! Saya Asisten Otomatis Javara. Tanyakan jadwal event, cara daftar, atau lokasi Javara Store Kemang.',
    sumber: en ? 'Automated assistant' : 'Asisten otomatis',
  }
  const daftarPesan = [sapaan, ...pesan]
  const cepat = en ? cepatEn : cepatId
  const tampilHitung = isi.length >= MAKS_PESAN - 60

  // Gulir hanya area pesan ke bawah; scrollIntoView ikut menggulir halaman di belakang widget.
  useEffect(() => {
    const area = dasar.current?.parentElement
    if (area) area.scrollTo({ top: area.scrollHeight, behavior: 'smooth' })
  }, [pesan, status, buka])

  // Kelola fokus keyboard: arahkan ke kolom ketik saat dibuka, dan kembalikan ke tombol pembuka saat ditutup (QA C-07).
  useEffect(() => {
    if (buka) {
      pernahBukaRef.current = true
      kolom.current?.focus()
    } else if (pernahBukaRef.current) {
      tombolBukaRef.current?.focus()
    }
  }, [buka])

  useEffect(() => {
    if (!buka) return
    const tutup = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBuka(false)
    }
    window.addEventListener('keydown', tutup)
    return () => window.removeEventListener('keydown', tutup)
  }, [buka])

  // Kunci gulir halaman belakang saat panel chat terbuka di layar mobile agar scroll mentok tidak menyeret halaman (QA C-05).
  useEffect(() => {
    if (!buka || typeof window === 'undefined' || !window.matchMedia('(max-width: 767px)').matches) return
    const html = document.documentElement
    const prevBodyOverflow = document.body.style.overflow
    const prevHtmlOverflow = html.style.overflow
    const prevOverscroll = html.style.overscrollBehaviorY
    document.body.style.overflow = 'hidden'
    html.style.overflow = 'hidden'
    html.style.overscrollBehaviorY = 'none'
    return () => {
      document.body.style.overflow = prevBodyOverflow
      html.style.overflow = prevHtmlOverflow
      html.style.overscrollBehaviorY = prevOverscroll
    }
  }, [buka])

  function resetObrolan() {
    if (status === 'memproses') return
    setPesan([])
    setStatus('diam')
    setGalatInfo(null)
    setTerakhir('')
    kolom.current?.focus()
  }

  async function kirim(teks: string, ulang = false) {
    const bersih = teks.trim()
    if (!bersih || status === 'memproses') return
    if (!ulang) setPesan((p) => [...p, { id: nomor.current++, dari: 'user', teks: bersih }])
    setIsi('')
    setTerakhir(bersih)
    setGalatInfo(null)
    setStatus('memproses')
    try {
      const h = await kirimPesan(bersih, eventId, bahasa)
      setPesan((p) => [
        ...p,
        {
          id: nomor.current++,
          dari: 'bot',
          teks: h.balasan,
          sumber: en ? `Automated assistant · Source: ${h.sumber}` : `Asisten otomatis · Sumber: ${h.sumber}`,
        },
      ])
      setStatus('diam')
    } catch (err) {
      if (err instanceof GalatBatasChat) {
        setGalatInfo({ pesan: err.message, batas: true })
      } else {
        setGalatInfo({
          pesan: en
            ? 'Sorry, the service is currently busy. Please try again in a moment or contact our admin via Telegram.'
            : 'Maaf, layanan sedang sibuk. Silakan coba lagi beberapa saat lagi atau hubungi admin lewat Telegram.',
          batas: false,
        })
      }
      setStatus('gagal')
    }
  }

  if (!buka)
    return (
      <Button
        asChild
        size="lg"
        className={cn(
          'fixed right-4 z-40 animate-muncul-lembut rounded-full px-5 shadow-[0_14px_30px_-10px_rgb(107_62_38/0.6)] md:right-6',
          diAtasBilah ? 'bottom-[92px] lg:bottom-6' : 'bottom-4 md:bottom-6',
        )}
      >
        <button
          ref={tombolBukaRef}
          type="button"
          onClick={() => setBuka(true)}
          aria-expanded={false}
          aria-haspopup="dialog"
        >
          <span className="relative flex items-center">
            <MessageCircle className="size-5" aria-hidden />
            <span
              aria-hidden
              className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-success-bg ring-2 ring-primary"
            />
          </span>
          {en ? 'Ask Javara' : 'Tanya Javara'}
        </button>
      </Button>
    )

  return (
    <>
      <div
        aria-hidden
        onClick={() => setBuka(false)}
        className="fixed inset-0 z-40 touch-none bg-text-primary/30 backdrop-blur-[1px] md:hidden"
      />
      <div
        role="dialog"
        aria-modal="false"
        aria-labelledby={judulId}
        className="fixed inset-x-0 bottom-0 z-50 flex h-[85dvh] origin-bottom-right animate-panel-naik flex-col overflow-hidden overscroll-contain rounded-t-2xl border border-border-default bg-bg-page shadow-2xl md:inset-x-auto md:right-6 md:bottom-6 md:h-[580px] md:w-[376px] md:rounded-2xl"
      >
        <header className="flex touch-none items-center justify-between gap-2 bg-primary px-4 py-3 text-text-on-primary">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden
              className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/12 text-text-on-primary"
            >
              <Sparkles className="size-4" />
            </span>
            <div className="min-w-0">
              <p id={judulId} className="truncate font-heading text-base leading-tight font-bold">
                {en ? 'Ask Javara' : 'Tanya Javara'}
              </p>
              <p className="truncate text-xs text-text-on-primary/80">
                {en ? 'Automated assistant · Anonymous session' : 'Asisten otomatis · Sesi anonim'}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-0.5">
            {pesan.length > 0 && (
              <button
                type="button"
                disabled={status === 'memproses'}
                onClick={resetObrolan}
                aria-label={en ? 'Reset conversation' : 'Ulangi obrolan'}
                title={en ? 'Reset conversation' : 'Ulangi obrolan'}
                className="flex size-11 cursor-pointer items-center justify-center rounded-lg text-text-on-primary/85 transition-colors hover:bg-white/12 hover:text-text-on-primary disabled:pointer-events-none disabled:opacity-45"
              >
                <RotateCcw className="size-4" aria-hidden />
              </button>
            )}
            <button
              type="button"
              onClick={() => setBuka(false)}
              aria-label={en ? 'Close chat' : 'Tutup chat'}
              className="flex size-11 cursor-pointer items-center justify-center rounded-lg text-text-on-primary/90 transition-colors hover:bg-white/12 hover:text-text-on-primary"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>
        </header>

        <div className="flex-1 space-y-3 overflow-y-auto overscroll-contain p-4" aria-live="polite" data-lenis-prevent>
          <Badge gaya="info" className="gap-1.5">
            <span aria-hidden className="size-1.5 rounded-full bg-info" />
            {en ? 'Automated assistant · No login required' : 'Asisten otomatis · Tanpa login'}
          </Badge>

          {daftarPesan.map((m) => (
            <div
              key={m.id}
              className={cn(
                'max-w-[88%] animate-muncul-lembut px-3.5 py-2.5 text-sm leading-relaxed',
                m.dari === 'user'
                  ? 'ml-auto rounded-2xl rounded-br-sm bg-primary text-text-on-primary shadow-xs'
                  : 'rounded-2xl rounded-bl-sm border border-border-default/80 bg-white text-text-primary shadow-2xs',
              )}
            >
              <p className="whitespace-pre-line">{m.teks}</p>
              <p className={cn('mt-1.5 text-[11px]', m.dari === 'user' ? 'opacity-80' : 'text-text-secondary')}>
                {m.dari === 'user' ? (en ? 'You' : 'Anda') : m.sumber}
              </p>
            </div>
          ))}

          {status === 'memproses' && (
            <div
              className="w-[78%] animate-muncul-lembut space-y-2 rounded-2xl rounded-bl-sm border border-border-default/80 bg-white px-3.5 py-3 text-sm shadow-2xs"
              role="status"
            >
              <span className="sr-only">{en ? 'Processing your question' : 'Sedang memproses pertanyaan Anda'}</span>
              <KerangkaBaris baris={3} />
              <p className="text-xs text-text-secondary">
                {en ? 'Assistant is replying...' : 'Asisten otomatis sedang menjawab...'}
              </p>
            </div>
          )}

          {status === 'gagal' && (
            <div
              role="alert"
              className={cn(
                'max-w-[90%] animate-muncul-lembut space-y-2 rounded-2xl rounded-bl-sm border px-3.5 py-3 text-sm',
                galatInfo?.batas
                  ? 'border-warning/50 bg-warning-bg text-warning'
                  : 'border-error/45 bg-error-bg text-error',
              )}
            >
              <p className={cn('leading-relaxed', galatInfo?.batas && 'text-text-primary')}>
                {galatInfo?.pesan ??
                  (en
                    ? 'Sorry, the service is currently busy. Please try again in a moment or contact our admin via Telegram.'
                    : 'Maaf, layanan sedang sibuk. Silakan coba lagi beberapa saat lagi atau hubungi admin lewat Telegram.')}
              </p>
              <p className="text-xs font-medium opacity-90">
                {galatInfo?.batas
                  ? en
                    ? 'Rate limit reached · Please wait a moment'
                    : 'Batas pesan tercapai · Mohon tunggu sejenak'
                  : en
                    ? 'Failed to process'
                    : 'Gagal memproses'}
              </p>
              <Button variant="secondary" className="h-11 bg-white" onClick={() => kirim(terakhir, true)}>
                {en ? 'Try again' : 'Coba ulang'}
              </Button>
            </div>
          )}
          <div ref={dasar} />
        </div>

        {/* Pertanyaan cepat dengan scrollbar tersembunyi agar bersih di HP */}
        <div className="flex touch-pan-x [scrollbar-width:none] gap-2 overflow-x-auto overscroll-x-contain px-4 pt-1 pb-2.5 [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {cepat.map((c) => (
            <button
              key={c}
              type="button"
              disabled={status === 'memproses'}
              onClick={() => kirim(c)}
              className="h-11 shrink-0 cursor-pointer rounded-full border border-border-default bg-white px-3.5 text-xs font-medium text-text-primary shadow-2xs transition-colors duration-200 ease-lembut hover:border-primary/50 hover:bg-bg-card/65 disabled:pointer-events-none disabled:opacity-55"
            >
              {c}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            kirim(isi)
          }}
          className="touch-none space-y-1.5 border-t border-border-default/80 bg-white p-3"
        >
          <div className="flex gap-2">
            <input
              ref={kolom}
              value={isi}
              onChange={(e) => setIsi(e.target.value)}
              maxLength={MAKS_PESAN}
              aria-label={en ? 'Write a question' : 'Tulis pertanyaan'}
              placeholder={en ? 'Write a question...' : 'Tulis pertanyaan...'}
              className="h-11 min-w-0 flex-1 rounded-xl border border-border-default bg-bg-page/65 px-3.5 text-sm transition-colors placeholder:text-text-secondary/80 focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/15 focus:outline-none"
            />
            <Button
              type="submit"
              aria-label={en ? 'Send message' : 'Kirim pesan'}
              className="w-11 shrink-0 rounded-xl px-0"
              disabled={!isi.trim() || status === 'memproses'}
            >
              <Send className="size-4" aria-hidden />
            </Button>
          </div>
          {tampilHitung && (
            <p className="pr-1 text-right text-[11px] text-text-secondary tabular-nums">
              {isi.length}/{MAKS_PESAN}
            </p>
          )}
        </form>
      </div>
    </>
  )
}
