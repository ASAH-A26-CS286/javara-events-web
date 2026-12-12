import { useBahasa, useTeks, type Bahasa } from '@/lib/bahasa'
import { daftarBahasa, namaBahasa } from '@/lib/teks'
import { cn } from '@/lib/utils'

/** Ikon bendera bulat SVG inline (tajam di Windows Chrome, tidak bergantung pada emoji OS). */
function Bendera({ kode }: { kode: Bahasa }) {
  if (kode === 'id') {
    return (
      <svg
        aria-hidden
        viewBox="0 0 16 16"
        className="size-3.5 shrink-0 overflow-hidden rounded-full ring-1 ring-black/15"
      >
        <rect width="16" height="8" fill="#CE1126" />
        <rect y="8" width="16" height="8" fill="#FFFFFF" />
      </svg>
    )
  }
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      className="size-3.5 shrink-0 overflow-hidden rounded-full ring-1 ring-black/15"
    >
      <rect width="16" height="16" fill="#012169" />
      <path d="M0 0L16 16M16 0L0 16" stroke="#FFFFFF" strokeWidth="2.8" />
      <path d="M0 0L16 16M16 0L0 16" stroke="#C8102E" strokeWidth="1.2" />
      <path d="M8 0V16M0 8H16" stroke="#FFFFFF" strokeWidth="4.2" />
      <path d="M8 0V16M0 8H16" stroke="#C8102E" strokeWidth="2.4" />
    </svg>
  )
}

/**
 * Pil segmen pengalih bahasa `[ ID | EN ]` (Gaya B) dengan indikator aktif meluncur mulus.
 * Menyesuaikan 3 fase navbar Beranda (transparan / kaca gelap / krem solid) dan target sentuh >= 44px.
 */
export function PilihBahasa({ terang = false, className }: { terang?: boolean; className?: string }) {
  const { bahasa, setBahasa } = useBahasa()
  const t = useTeks()

  return (
    <div
      role="group"
      aria-label={t.pilihBahasa.label}
      className={cn(
        'relative inline-grid h-11 grid-cols-2 items-center rounded-full p-1 ring-1 transition-colors duration-300 ease-lembut',
        terang ? 'bg-text-primary/40 ring-text-on-primary/35 backdrop-blur-sm' : 'bg-bg-page/85 ring-border-default/80',
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full shadow-xs transition-[transform,background-color] duration-300 ease-lembut',
          terang ? 'bg-bg-page' : 'bg-primary',
          daftarBahasa.indexOf(bahasa) === 1 ? 'translate-x-full' : 'translate-x-0',
        )}
      />
      {daftarBahasa.map((kode) => {
        const aktif = bahasa === kode
        return (
          <button
            key={kode}
            type="button"
            aria-pressed={aktif}
            aria-label={namaBahasa[kode]}
            onClick={() => setBahasa(kode)}
            className={cn(
              'relative z-10 inline-flex h-full cursor-pointer items-center justify-center gap-1.5 rounded-full px-2.5 text-xs font-semibold tracking-wide transition-colors duration-200 ease-lembut',
              aktif
                ? terang
                  ? 'text-primary'
                  : 'text-text-on-primary'
                : terang
                  ? 'text-text-on-primary/85 hover:text-text-on-primary'
                  : 'text-text-secondary hover:text-text-primary',
            )}
          >
            <Bendera kode={kode} />
            <span>{kode.toUpperCase()}</span>
          </button>
        )
      })}
    </div>
  )
}
