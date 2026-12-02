import { useEffect, useRef, useState } from 'react'
import { MessageCircle, Send, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { KerangkaBaris } from '@/components/ui/skeleton'
import { useBahasa } from '@/lib/bahasa'
import { kirimPesan, MAKS_PESAN } from '@/lib/chat'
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
export function ChatWidget({ eventId }: { eventId?: string }) {
  const { bahasa } = useBahasa()
  const en = bahasa === 'en'
  const [buka, setBuka] = useState(false)
  const [pesan, setPesan] = useState<Pesan[]>([])
  const [isi, setIsi] = useState('')
  const [status, setStatus] = useState<'diam' | 'memproses' | 'gagal'>('diam')
  const [terakhir, setTerakhir] = useState('')
  const dasar = useRef<HTMLDivElement>(null)
  const kolom = useRef<HTMLInputElement>(null)
  const nomor = useRef(1)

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

  // Gulir hanya area pesan ke bawah; scrollIntoView ikut menggulir halaman di belakang widget.
  useEffect(() => {
    const area = dasar.current?.parentElement
    if (area) area.scrollTo({ top: area.scrollHeight, behavior: 'smooth' })
  }, [pesan, status, buka])
  useEffect(() => {
    if (buka) kolom.current?.focus()
  }, [buka])
  useEffect(() => {
    if (!buka) return
    const tutup = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBuka(false)
    }
    window.addEventListener('keydown', tutup)
    return () => window.removeEventListener('keydown', tutup)
  }, [buka])

  async function kirim(teks: string, ulang = false) {
    const bersih = teks.trim()
    if (!bersih || status === 'memproses') return
    if (!ulang) setPesan((p) => [...p, { id: nomor.current++, dari: 'user', teks: bersih }])
    setIsi('')
    setTerakhir(bersih)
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
    } catch {
      setStatus('gagal')
    }
  }

  if (!buka)
    return (
      <Button
        onClick={() => setBuka(true)}
        aria-expanded={false}
        aria-haspopup="dialog"
        size="lg"
        className="fixed right-4 bottom-4 z-40 animate-muncul-lembut rounded-full shadow-lg"
      >
        <MessageCircle className="size-5" aria-hidden />
        {en ? 'Ask Javara' : 'Tanya Javara'}
      </Button>
    )

  return (
    <div
      role="dialog"
      aria-label={en ? 'Ask Javara, automated assistant' : 'Tanya Javara, asisten otomatis'}
      className="fixed inset-x-0 bottom-0 z-50 flex h-[85dvh] origin-bottom-right animate-panel-naik flex-col overflow-hidden rounded-t-xl border border-border-default bg-bg-page shadow-2xl md:inset-x-auto md:right-6 md:bottom-6 md:h-[560px] md:w-[360px] md:rounded-xl"
    >
      <header className="flex items-center justify-between bg-primary px-4 py-3 text-text-on-primary">
        <div>
          <p className="font-heading text-lg font-bold">{en ? 'Ask Javara' : 'Tanya Javara'}</p>
          <p className="text-xs">{en ? 'Automated assistant · Anonymous session' : 'Asisten otomatis · Sesi anonim'}</p>
        </div>
        <button
          type="button"
          onClick={() => setBuka(false)}
          aria-label={en ? 'Close chat' : 'Tutup chat'}
          className="flex size-11 items-center justify-center rounded-md hover:bg-white/10"
        >
          <X className="size-5" aria-hidden />
        </button>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite" data-lenis-prevent>
        <Badge gaya="info">{en ? 'Automated assistant · No login required' : 'Asisten otomatis · Tanpa login'}</Badge>
        {daftarPesan.map((m) => (
          <div
            key={m.id}
            className={cn(
              'max-w-[90%] rounded-lg px-3 py-2 text-sm',
              m.dari === 'user' ? 'ml-auto bg-primary text-text-on-primary' : 'border border-border-default bg-bg-card',
            )}
          >
            <p className="whitespace-pre-line">{m.teks}</p>
            <p className={cn('mt-1 text-xs', m.dari === 'user' ? 'opacity-80' : 'text-text-secondary')}>
              {m.dari === 'user' ? (en ? 'You' : 'Anda') : m.sumber}
            </p>
          </div>
        ))}
        {status === 'memproses' && (
          <div
            className="w-[75%] animate-muncul-lembut space-y-2 rounded-lg border border-border-default bg-bg-card px-3 py-3 text-sm"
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
            className="max-w-[90%] space-y-2 rounded-lg border border-error bg-error-bg px-3 py-2 text-sm text-error"
          >
            <p>
              {en
                ? 'Sorry, the service is currently busy. Please try again in a moment or contact our admin via Telegram.'
                : 'Maaf, layanan sedang sibuk. Silakan coba lagi beberapa saat lagi atau hubungi admin lewat Telegram.'}
            </p>
            <p className="text-xs">{en ? 'Failed to process' : 'Gagal memproses'}</p>
            <Button variant="secondary" className="h-11" onClick={() => kirim(terakhir, true)}>
              {en ? 'Try again' : 'Coba ulang'}
            </Button>
          </div>
        )}
        <div ref={dasar} />
      </div>

      <div className="flex gap-2 overflow-x-auto px-4 pb-2">
        {cepat.map((c) => (
          <button
            key={c}
            type="button"
            disabled={status === 'memproses'}
            onClick={() => kirim(c)}
            className="h-11 shrink-0 rounded-full border border-border-input bg-bg-card px-4 text-sm font-medium hover:bg-bg-page disabled:opacity-60"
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
        className="flex gap-2 border-t border-border-default p-3"
      >
        <input
          ref={kolom}
          value={isi}
          onChange={(e) => setIsi(e.target.value)}
          maxLength={MAKS_PESAN}
          aria-label={en ? 'Write a question' : 'Tulis pertanyaan'}
          placeholder={en ? 'Write a question...' : 'Tulis pertanyaan...'}
          className="h-11 min-w-0 flex-1 rounded-md border border-border-input bg-bg-page px-3 text-sm placeholder:text-text-secondary focus:border-primary focus:ring-1 focus:ring-primary"
        />
        <Button
          type="submit"
          aria-label={en ? 'Send message' : 'Kirim pesan'}
          className="w-11 px-0"
          disabled={!isi.trim() || status === 'memproses'}
        >
          <Send className="size-4" aria-hidden />
        </Button>
      </form>
    </div>
  )
}
