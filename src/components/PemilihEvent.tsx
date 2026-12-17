import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CalendarDays, Check, ChevronDown, Search, Users, X } from 'lucide-react'
import { formatTanggal, type EventData } from '@/lib/types'
import { cn } from '@/lib/utils'

/** Batas baris DOM yang dirender sekaligus agar panel tetap ringan meski daftar event ratusan. */
const MAKS_TAMPIL = 50
const TINGGI_ESTIMASI_PANEL = 340
const JARAK_TEPI = 8

interface PosisiPanel {
  top?: number
  bottom?: number
  left: number
  width: number
  diAtas: boolean
}

const tglRingkas = (iso: string) =>
  new Date(iso).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  })

export interface PemilihEventProps {
  id?: string
  daftar: EventData[]
  nilai: string
  onUbah: (eventId: string) => void
  disabled?: boolean
  placeholder?: string
  className?: string
  /** Sejajarkan tepi kanan panel dengan tepi kanan tombol pemicu (cocok untuk header sisi kanan). */
  rataKanan?: boolean
}

/**
 * Pemilih event dengan pencarian instan (searchable combobox) untuk daftar event yang panjang.
 * Dirender lewat portal agar tidak terpotong wadah `overflow-hidden` dan otomatis membalik arah bila mendekati tepi layar.
 */
export function PemilihEvent({
  id,
  daftar,
  nilai,
  onUbah,
  disabled = false,
  placeholder = 'Pilih event',
  className,
  rataKanan = false,
}: PemilihEventProps) {
  const [buka, setBuka] = useState(false)
  const [cari, setCari] = useState('')
  const [sorot, setSorot] = useState(0)
  const [posisi, setPosisi] = useState<PosisiPanel | null>(null)

  const tombolRef = useRef<HTMLButtonElement | null>(null)
  const panelRef = useRef<HTMLDivElement | null>(null)
  const inputCariRef = useRef<HTMLInputElement | null>(null)
  const daftarRef = useRef<HTMLUListElement | null>(null)

  const panelId = useId()
  const listboxId = useId()
  const opsiPrefix = useId()

  const terpilih = useMemo(() => daftar.find((e) => e.id === nilai) ?? null, [daftar, nilai])

  // Indeks teks pencarian disusun sekali saat daftar event berubah agar ketikan instan walau 300+ event.
  const terindeks = useMemo(
    () =>
      daftar.map((e) => ({
        event: e,
        tanggalPendek: tglRingkas(e.tanggal),
        kunci: [
          e.judul,
          e.tanggal,
          formatTanggal(e.tanggal),
          tglRingkas(e.tanggal),
          e.tempatNama,
          e.lokasi,
          e.kolaborator,
          e.status === 'aktif' ? 'aktif dipublikasikan published' : 'draft',
        ]
          .join(' ')
          .toLowerCase(),
      })),
    [daftar],
  )

  const cocok = useMemo(() => {
    const q = cari.trim().toLowerCase()
    if (!q) return terindeks
    const kata = q.split(/\s+/).filter(Boolean)
    return terindeks.filter((item) => kata.every((k) => item.kunci.includes(k)))
  }, [terindeks, cari])

  // Batasi jumlah baris DOM agar buka dropdown tetap cepat; pastikan event terpilih tetap terlihat saat tanpa kata kunci.
  const terlihat = useMemo(() => {
    const potongan = cocok.slice(0, MAKS_TAMPIL)
    if (!cari.trim() && terpilih && !potongan.some((x) => x.event.id === terpilih.id)) {
      const entriAktif = terindeks.find((x) => x.event.id === terpilih.id)
      if (entriAktif) return [entriAktif, ...potongan.slice(0, MAKS_TAMPIL - 1)]
    }
    return potongan
  }, [cocok, cari, terpilih, terindeks])

  const indeksAktif = terlihat.length === 0 ? -1 : Math.min(Math.max(0, sorot), terlihat.length - 1)

  const hitungPosisi = useCallback((): PosisiPanel | null => {
    const el = tombolRef.current
    if (!el) return null
    const rect = el.getBoundingClientRect()
    const vw = window.innerWidth
    const vh = window.innerHeight
    const lebarIdeal = Math.max(rect.width, Math.min(448, vw - JARAK_TEPI * 2))
    const width = Math.min(lebarIdeal, vw - JARAK_TEPI * 2)
    const leftMentah = rataKanan ? rect.right - width : rect.left
    const left = Math.max(JARAK_TEPI, Math.min(leftMentah, vw - width - JARAK_TEPI))
    const ruangBawah = vh - rect.bottom - JARAK_TEPI
    const ruangAtas = rect.top - JARAK_TEPI
    const diAtas = ruangBawah < TINGGI_ESTIMASI_PANEL && ruangAtas > ruangBawah

    return diAtas
      ? { bottom: vh - rect.top + 6, left, width, diAtas: true }
      : { top: rect.bottom + 6, left, width, diAtas: false }
  }, [rataKanan])

  const tutupPanel = useCallback((kembalikanFokus = false) => {
    setBuka(false)
    setCari('')
    setSorot(0)
    if (kembalikanFokus) requestAnimationFrame(() => tombolRef.current?.focus())
  }, [])

  function bukaPanel() {
    if (disabled) return
    setPosisi(hitungPosisi())
    setCari('')
    const indeksTerpilih = daftar.findIndex((e) => e.id === nilai)
    setSorot(indeksTerpilih >= 0 && indeksTerpilih < MAKS_TAMPIL ? indeksTerpilih : 0)
    setBuka(true)
    requestAnimationFrame(() => inputCariRef.current?.focus())
  }

  function pilihEvent(eventId: string) {
    if (eventId !== nilai) onUbah(eventId)
    tutupPanel(true)
  }

  // Tutup saat klik di luar panel/tombol dan jaga posisi tetap menempel saat viewport berubah ukuran atau digulir.
  useEffect(() => {
    if (!buka) return
    function saatPointerLuar(e: PointerEvent) {
      const target = e.target as Node | null
      if (!target) return
      if (tombolRef.current?.contains(target) || panelRef.current?.contains(target)) return
      tutupPanel(false)
    }
    function saatPerluHitungUlang(e: Event) {
      if (e.type === 'scroll' && e.target instanceof Node && panelRef.current?.contains(e.target)) return
      setPosisi(hitungPosisi())
    }
    function saatTombolGlobal(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault()
        tutupPanel(true)
      }
    }
    document.addEventListener('pointerdown', saatPointerLuar)
    document.addEventListener('keydown', saatTombolGlobal)
    window.addEventListener('resize', saatPerluHitungUlang)
    window.addEventListener('scroll', saatPerluHitungUlang, true)
    return () => {
      document.removeEventListener('pointerdown', saatPointerLuar)
      document.removeEventListener('keydown', saatTombolGlobal)
      window.removeEventListener('resize', saatPerluHitungUlang)
      window.removeEventListener('scroll', saatPerluHitungUlang, true)
    }
  }, [buka, hitungPosisi, tutupPanel])

  function gulirKeOpsi(indeks: number) {
    requestAnimationFrame(() => {
      const opsi = daftarRef.current?.children[indeks] as HTMLElement | undefined
      opsi?.scrollIntoView({ block: 'nearest' })
    })
  }

  function tombolInputCari(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (terlihat.length === 0) return
      const berikutnya = indeksAktif + 1 >= terlihat.length ? 0 : indeksAktif + 1
      setSorot(berikutnya)
      gulirKeOpsi(berikutnya)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (terlihat.length === 0) return
      const sebelumnya = indeksAktif <= 0 ? terlihat.length - 1 : indeksAktif - 1
      setSorot(sebelumnya)
      gulirKeOpsi(sebelumnya)
    } else if (e.key === 'Home') {
      if (terlihat.length === 0) return
      e.preventDefault()
      setSorot(0)
      gulirKeOpsi(0)
    } else if (e.key === 'End') {
      if (terlihat.length === 0) return
      e.preventDefault()
      const akhir = terlihat.length - 1
      setSorot(akhir)
      gulirKeOpsi(akhir)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (indeksAktif >= 0 && terlihat[indeksAktif]) {
        pilihEvent(terlihat[indeksAktif].event.id)
      }
    } else if (e.key === 'Escape') {
      e.preventDefault()
      tutupPanel(true)
    }
  }

  const aktifOpsiId = indeksAktif >= 0 ? `${opsiPrefix}-${indeksAktif}` : undefined

  return (
    <>
      <button
        ref={tombolRef}
        id={id}
        type="button"
        disabled={disabled}
        title={terpilih?.judul}
        aria-expanded={buka}
        aria-controls={panelId}
        aria-haspopup="listbox"
        onClick={() => (buka ? tutupPanel(false) : bukaPanel())}
        className={cn(
          'flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-md border border-border-input bg-bg-page px-3 py-2 text-left text-sm text-text-primary transition-colors duration-200 ease-lembut hover:border-primary/70 focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-bg-card disabled:text-text-secondary',
          buka && 'border-primary ring-1 ring-primary',
          className,
        )}
      >
        <span
          className={cn('line-clamp-2 min-w-0 flex-1 leading-snug break-words', !terpilih && 'text-text-secondary')}
        >
          {terpilih ? terpilih.judul : placeholder}
        </span>
        <ChevronDown
          className={cn(
            'size-4 shrink-0 text-text-secondary transition-transform duration-200 ease-lembut',
            buka && 'rotate-180 text-primary',
          )}
          aria-hidden
        />
      </button>

      {buka &&
        posisi &&
        createPortal(
          <div
            ref={panelRef}
            id={panelId}
            style={{
              position: 'fixed',
              top: posisi.top,
              bottom: posisi.bottom,
              left: posisi.left,
              width: posisi.width,
            }}
            className="z-[60] flex animate-muncul-lembut flex-col overflow-hidden rounded-lg border border-border-default bg-bg-page text-text-primary shadow-xl"
          >
            {/* Kolom pencarian instan di bagian atas panel */}
            <div className="border-b border-border-default/80 bg-white p-2">
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute left-2.5 size-4 text-text-secondary" aria-hidden />
                <input
                  ref={inputCariRef}
                  type="text"
                  role="combobox"
                  aria-expanded={buka}
                  aria-controls={listboxId}
                  aria-activedescendant={aktifOpsiId}
                  aria-autocomplete="list"
                  aria-label="Cari event berdasarkan judul, tanggal, lokasi, atau kolaborator"
                  value={cari}
                  onChange={(e) => {
                    setCari(e.target.value)
                    setSorot(0)
                  }}
                  onKeyDown={tombolInputCari}
                  placeholder="Cari judul, tanggal, atau lokasi..."
                  className="h-10 w-full rounded-md border border-border-input bg-bg-page/65 pr-9 pl-8 text-sm text-text-primary placeholder:text-text-secondary/80 focus:border-primary focus:bg-white focus:ring-1 focus:ring-primary focus:outline-none"
                />
                {cari && (
                  <button
                    type="button"
                    aria-label="Hapus pencarian event"
                    onClick={() => {
                      setCari('')
                      setSorot(0)
                      inputCariRef.current?.focus()
                    }}
                    className="absolute right-1 grid size-8 cursor-pointer place-items-center rounded-md text-text-secondary transition-colors hover:bg-bg-card hover:text-text-primary"
                  >
                    <X className="size-3.5" aria-hidden />
                  </button>
                )}
              </div>
            </div>

            {terlihat.length === 0 ? (
              <div className="space-y-2 px-4 py-6 text-center text-sm" role="status">
                <p className="font-medium text-text-primary">Event tidak ditemukan</p>
                <p className="text-xs text-text-secondary">
                  Tidak ada event yang cocok dengan “{cari.trim()}”. Coba kata kunci judul atau bulan lain.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCari('')
                    setSorot(0)
                    inputCariRef.current?.focus()
                  }}
                  className="inline-flex h-9 cursor-pointer items-center rounded-md border border-border-default bg-white px-3 text-xs font-medium text-primary transition-colors hover:bg-bg-card"
                >
                  Hapus pencarian
                </button>
              </div>
            ) : (
              <ul
                ref={daftarRef}
                id={listboxId}
                role="listbox"
                aria-label="Daftar event"
                data-lenis-prevent
                className="max-h-72 overflow-y-auto overscroll-contain p-1"
              >
                {terlihat.map(({ event: item, tanggalPendek }, idx) => {
                  const sedangTerpilih = item.id === nilai
                  const sedangDisorot = idx === indeksAktif
                  return (
                    <li
                      key={item.id}
                      id={`${opsiPrefix}-${idx}`}
                      role="option"
                      aria-selected={sedangTerpilih}
                      onMouseEnter={() => setSorot(idx)}
                      onMouseDown={(e) => {
                        // Cegah input kehilangan fokus sebelum pemilihan tereksekusi.
                        e.preventDefault()
                      }}
                      onClick={() => pilihEvent(item.id)}
                      className={cn(
                        'flex min-h-11 cursor-pointer items-start justify-between gap-2.5 rounded-md px-2.5 py-2 text-left transition-colors select-none',
                        sedangDisorot ? 'bg-bg-card' : 'hover:bg-bg-card/70',
                        sedangTerpilih && 'bg-primary/8',
                      )}
                    >
                      <div className="min-w-0 flex-1">
                        <p
                          className={cn(
                            'text-sm leading-snug break-words',
                            sedangTerpilih ? 'font-semibold text-primary' : 'font-medium text-text-primary',
                          )}
                        >
                          {item.judul}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-text-secondary">
                          <span className="inline-flex items-center gap-1">
                            <CalendarDays className="size-3 shrink-0" aria-hidden />
                            {tanggalPendek}
                          </span>
                          <span
                            className={cn(
                              'inline-flex items-center gap-1 font-medium',
                              item.status === 'aktif' ? 'text-success' : 'text-info',
                            )}
                          >
                            <span
                              aria-hidden
                              className={cn(
                                'size-1.5 rounded-full',
                                item.status === 'aktif' ? 'bg-success' : 'bg-info',
                              )}
                            />
                            {item.status === 'aktif' ? 'Aktif' : 'Draft'}
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Users className="size-3 shrink-0" aria-hidden />
                            {item.terdaftar}/{item.kuota}
                          </span>
                        </div>
                      </div>
                      {sedangTerpilih && <Check className="mt-1 size-4 shrink-0 text-primary" aria-hidden />}
                    </li>
                  )
                })}
              </ul>
            )}

            {/* Strip status jumlah hasil agar admin tahu bila daftar disaring/dipotong */}
            <div
              aria-live="polite"
              className="flex items-center justify-between gap-2 border-t border-border-default/70 bg-bg-card/55 px-3 py-1.5 text-[11px] text-text-secondary tabular-nums"
            >
              {cocok.length > MAKS_TAMPIL ? (
                <span>
                  Menampilkan <strong className="font-semibold text-text-primary">{MAKS_TAMPIL}</strong> dari{' '}
                  <strong className="font-semibold text-text-primary">{cocok.length}</strong> event · Ketik untuk
                  menyaring
                </span>
              ) : cari.trim() ? (
                <span>
                  Menampilkan <strong className="font-semibold text-text-primary">{cocok.length}</strong> dari{' '}
                  {daftar.length} event
                </span>
              ) : (
                <span>Total {daftar.length} event</span>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
