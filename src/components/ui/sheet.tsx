import { useEffect, useId, type ReactNode, type Ref } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  busy?: boolean
  footer?: ReactNode
  bodyRef?: Ref<HTMLDivElement>
  children: ReactNode
  className?: string
}

/**
 * Panel geser dari sisi kanan (Slide-over Sheet) bergaya shadcn/ui untuk form admin agar daftar utama tetap lega.
 * Menangani kunci scroll latar, tombol Escape, klik backdrop, dan aksesibilitas dialog tanpa dependency tambahan.
 */
export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  busy = false,
  footer,
  bodyRef,
  children,
  className,
}: SheetProps) {
  const titleId = useId()
  const descId = useId()

  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented && !busy) onOpenChange(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, busy, onOpenChange])

  if (typeof document === 'undefined') return null

  return createPortal(
    <div
      aria-hidden={!open}
      className={cn(
        'fixed inset-0 z-50 flex justify-end transition-[visibility] duration-300',
        open ? 'pointer-events-auto visible' : 'pointer-events-none invisible',
      )}
    >
      {/* Lapisan gelap lembut di belakang panel */}
      <div
        aria-hidden
        onClick={() => {
          if (!busy) onOpenChange(false)
        }}
        className={cn(
          'fixed inset-0 bg-text-primary/35 backdrop-blur-[2px] transition-opacity duration-300 ease-lembut',
          open ? 'opacity-100' : 'opacity-0',
        )}
      />

      {/* Panel utama yang meluncur mulus dari kanan */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        className={cn(
          'relative z-10 flex h-dvh w-full max-w-xl flex-col border-l border-border-default bg-bg-page text-text-primary shadow-2xl transition-transform duration-300 ease-lembut',
          open ? 'translate-x-0' : 'translate-x-full',
          className,
        )}
      >
        <div className="flex items-start justify-between gap-3 border-b border-border-default bg-bg-card/50 px-4 py-4 sm:gap-4 sm:px-6 sm:py-5">
          <div className="min-w-0 space-y-1">
            <h2 id={titleId} className="font-heading text-xl leading-snug font-bold text-text-primary">
              {title}
            </h2>
            {description && (
              <p id={descId} className="text-sm leading-relaxed text-text-secondary">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            disabled={busy}
            aria-label="Tutup panel"
            onClick={() => onOpenChange(false)}
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg text-text-secondary transition-colors duration-200 ease-lembut hover:bg-bg-card hover:text-text-primary disabled:pointer-events-none disabled:opacity-50"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>

        <div ref={bodyRef} className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5" data-lenis-prevent>
          {children}
        </div>

        {footer && (
          <div className="border-t border-border-default bg-bg-card/55 px-4 py-3.5 sm:px-6 sm:py-4">{footer}</div>
        )}
      </div>
    </div>,
    document.body,
  )
}
