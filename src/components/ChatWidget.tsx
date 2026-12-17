import { Fragment, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { MessageCircle, RotateCcw, Send, Sparkles, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { KerangkaBaris } from '@/components/ui/skeleton'
import { useBahasa, useTeks } from '@/lib/bahasa'
import { GalatBatasChat, kirimPesan, MAKS_PESAN } from '@/lib/chat'
import { cn } from '@/lib/utils'

interface Pesan {
  id: number
  dari: 'user' | 'bot'
  teks: string
  sumber?: string
}

const ORIGIN_PRODUKSI = 'https://asah-a26-cs286.web.app'
const POLA_TAUTAN =
  /\[([^\]\n]+)\]\(((?:https?:\/\/|\/(?:events?|bantuan|#))[^\s)]+)\)|(https?:\/\/[^\s<>"']+)|(^|[\s(*_`~])((?:t\.me\/[A-Za-z0-9_/?=&.-]+|\/(?:events?\/[A-Za-z0-9_-]+(?:\/(?:daftar|sukses))?|bantuan|#faq)))/gi

function pisahTandaBacaAkhir(mentah: string): [string, string] {
  let url = mentah
  let sisa = ''
  while (url.length > 0) {
    const akhir = url[url.length - 1]
    if (/[.,;:!?*_`~]/.test(akhir)) {
      sisa = akhir + sisa
      url = url.slice(0, -1)
    } else if (akhir === ')' && (url.match(/\(/g)?.length ?? 0) < (url.match(/\)/g)?.length ?? 0)) {
      sisa = akhir + sisa
      url = url.slice(0, -1)
    } else if (akhir === ']' && (url.match(/\[/g)?.length ?? 0) < (url.match(/\]/g)?.length ?? 0)) {
      sisa = akhir + sisa
      url = url.slice(0, -1)
    } else {
      break
    }
  }
  return [url, sisa]
}

function normalisasiPathInternal(path: string): string {
  if (/^\/events\/?$/.test(path)) return '/#event'
  return path.replace(/^\/events\//, '/event/')
}

function pecahTujuanTautan(mentah: string): { internal: string } | { eksternal: string } | null {
  if (mentah.startsWith('/')) {
    return { internal: normalisasiPathInternal(mentah) }
  }
  const kandidat = /^https?:\/\//i.test(mentah) ? mentah : `https://${mentah}`
  try {
    const u = new URL(kandidat)
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null
    const originSekarang = typeof window !== 'undefined' ? window.location.origin : ''
    if (u.origin === originSekarang || u.origin === ORIGIN_PRODUKSI) {
      return { internal: `${normalisasiPathInternal(u.pathname)}${u.search}${u.hash}` }
    }
    return { eksternal: u.toString() }
  } catch {
    return null
  }
}

/** Ubah URL penuh, tautan Markdown, `t.me/...`, dan path `/event(s)/...` dalam teks chat menjadi tautan yang bisa diklik. */
function renderTeksPesan(teks: string, dariUser: boolean, onKlikInternal: () => void): ReactNode {
  const hasil: ReactNode[] = []
  const re = new RegExp(POLA_TAUTAN.source, 'gi')
  let terakhir = 0
  let kunci = 0
  const kelasTautan = dariUser
    ? 'font-medium text-text-on-primary underline decoration-text-on-primary/70 underline-offset-2 hover:decoration-text-on-primary focus-visible:rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-on-primary'
    : 'font-medium text-primary underline decoration-primary/55 underline-offset-2 transition-colors hover:decoration-primary focus-visible:rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

  for (const cocok of teks.matchAll(re)) {
    const indeks = cocok.index ?? 0
    if (indeks > terakhir) hasil.push(<Fragment key={kunci++}>{teks.slice(terakhir, indeks)}</Fragment>)

    const [, labelMd, urlMd, urlPenuh, awalanSpasi, jalurPendek] = cocok
    if (awalanSpasi) hasil.push(<Fragment key={kunci++}>{awalanSpasi}</Fragment>)

    let label = ''
    let urlMentah = ''
    let tandaBaca = ''
    if (labelMd && urlMd) {
      label = labelMd
      urlMentah = urlMd
    } else {
      const [bersih, sisa] = pisahTandaBacaAkhir(urlPenuh ?? jalurPendek ?? '')
      label = bersih
      urlMentah = bersih
      tandaBaca = sisa
    }

    const tujuan = pecahTujuanTautan(urlMentah)
    const bungkusUrl = label === urlMentah ? 'break-all' : 'break-words'
    if (tujuan && 'internal' in tujuan) {
      hasil.push(
        <Link key={kunci++} to={tujuan.internal} onClick={onKlikInternal} className={cn(kelasTautan, bungkusUrl)}>
          {label}
        </Link>,
      )
    } else if (tujuan && 'eksternal' in tujuan) {
      hasil.push(
        <a
          key={kunci++}
          href={tujuan.eksternal}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(kelasTautan, bungkusUrl)}
        >
          {label}
        </a>,
      )
    } else {
      hasil.push(<Fragment key={kunci++}>{label}</Fragment>)
    }

    if (tandaBaca) hasil.push(<Fragment key={kunci++}>{tandaBaca}</Fragment>)
    terakhir = indeks + cocok[0].length
  }

  if (terakhir < teks.length) hasil.push(<Fragment key={kunci++}>{teks.slice(terakhir)}</Fragment>)
  return hasil.length > 0 ? hasil : teks
}

// Widget chat anonim di halaman daftar dan detail event. eventId = konteks event yang sedang dibuka.
// `diAtasBilah`: naikkan tombol pembuka di atas bilah lengket "Daftar Sekarang" pada layar < lg agar tidak saling menumpuk.
export function ChatWidget({ eventId, diAtasBilah = false }: { eventId?: string; diAtasBilah?: boolean }) {
  const { bahasa } = useBahasa()
  const t = useTeks().chat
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
    teks: t.sapaan,
    sumber: t.asisten,
  }
  const daftarPesan = [sapaan, ...pesan]
  const cepat = t.cepat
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
          sumber: t.sumber(h.sumber),
        },
      ])
      setStatus('diam')
    } catch (err) {
      if (err instanceof GalatBatasChat) {
        setGalatInfo({ pesan: err.message, batas: true })
      } else {
        setGalatInfo({ pesan: t.galatSibuk, batas: false })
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
          {t.nama}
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
                {t.nama}
              </p>
              <p className="truncate text-xs text-text-on-primary/80">{t.subjudul}</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-0.5">
            {pesan.length > 0 && (
              <button
                type="button"
                disabled={status === 'memproses'}
                onClick={resetObrolan}
                aria-label={t.ulangi}
                title={t.ulangi}
                className="flex size-11 cursor-pointer items-center justify-center rounded-lg text-text-on-primary/85 transition-colors hover:bg-white/12 hover:text-text-on-primary disabled:pointer-events-none disabled:opacity-45"
              >
                <RotateCcw className="size-4" aria-hidden />
              </button>
            )}
            <button
              type="button"
              onClick={() => setBuka(false)}
              aria-label={t.tutup}
              className="flex size-11 cursor-pointer items-center justify-center rounded-lg text-text-on-primary/90 transition-colors hover:bg-white/12 hover:text-text-on-primary"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>
        </header>

        <div className="flex-1 space-y-3 overflow-y-auto overscroll-contain p-4" aria-live="polite" data-lenis-prevent>
          <Badge gaya="info" className="gap-1.5">
            <span aria-hidden className="size-1.5 rounded-full bg-info" />
            {t.lencana}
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
              <p className="break-words whitespace-pre-line">
                {renderTeksPesan(m.teks, m.dari === 'user', () => {
                  if (typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches) {
                    setBuka(false)
                  }
                })}
              </p>
              <p className={cn('mt-1.5 text-[11px]', m.dari === 'user' ? 'opacity-80' : 'text-text-secondary')}>
                {m.dari === 'user' ? t.anda : m.sumber}
              </p>
            </div>
          ))}

          {status === 'memproses' && (
            <div
              className="w-[78%] animate-muncul-lembut space-y-2 rounded-2xl rounded-bl-sm border border-border-default/80 bg-white px-3.5 py-3 text-sm shadow-2xs"
              role="status"
            >
              <span className="sr-only">{t.memprosesSr}</span>
              <KerangkaBaris baris={3} />
              <p className="text-xs text-text-secondary">{t.menjawab}</p>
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
                {galatInfo?.pesan ?? t.galatSibuk}
              </p>
              <p className="text-xs font-medium opacity-90">{galatInfo?.batas ? t.batasTercapai : t.gagalMemproses}</p>
              <Button variant="secondary" className="h-11 bg-white" onClick={() => kirim(terakhir, true)}>
                {t.cobaUlang}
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
              aria-label={t.tulisLabel}
              placeholder={t.tulisPlaceholder}
              className="h-11 min-w-0 flex-1 rounded-xl border border-border-default bg-bg-page/65 px-3.5 text-sm transition-colors placeholder:text-text-secondary/80 focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/15 focus:outline-none"
            />
            <Button
              type="submit"
              aria-label={t.kirim}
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
