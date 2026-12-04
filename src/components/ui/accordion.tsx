import { useId, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface ButirAkordeon {
  t: string
  j: ReactNode
}

/**
 * Akordeon mulus memakai transisi CSS `grid-template-rows: 0fr -> 1fr` (buka & tutup sama-sama halus).
 * Aksesibel (`aria-expanded`, `aria-controls`, `role="region"`, panel tertutup `inert`), target sentuh >= 44px,
 * dan otomatis instan saat `prefers-reduced-motion: reduce` aktif.
 */
export function Akordeon({
  butir,
  className,
  itemClassName,
  ikonClassName = 'text-accent',
  judulClassName,
  isiClassName,
}: {
  butir: ButirAkordeon[]
  className?: string
  itemClassName?: string
  ikonClassName?: string
  judulClassName?: string
  isiClassName?: string
}) {
  const dasarId = useId()
  const [terbuka, setTerbuka] = useState<Record<number, boolean>>({})

  const ubah = (i: number) => setTerbuka((p) => ({ ...p, [i]: !p[i] }))

  return (
    <div className={cn('divide-y divide-border-default', className)}>
      {butir.map((b, i) => {
        const buka = !!terbuka[i]
        const tombolId = `${dasarId}-t-${i}`
        const panelId = `${dasarId}-p-${i}`
        return (
          <div key={b.t} className={cn('px-5 py-3.5 md:px-6', itemClassName)}>
            <button
              id={tombolId}
              type="button"
              aria-expanded={buka}
              aria-controls={panelId}
              onClick={() => ubah(i)}
              className={cn(
                'flex min-h-11 w-full cursor-pointer items-center justify-between gap-4 text-left text-[15px] leading-snug font-semibold tracking-[0.01em] text-text-primary transition-colors duration-200 ease-lembut hover:text-primary md:text-base',
                judulClassName,
              )}
            >
              <span>{b.t}</span>
              <span
                aria-hidden
                className={cn(
                  'shrink-0 text-lg leading-none transition-transform duration-300 ease-lembut',
                  ikonClassName,
                  buka && 'rotate-45',
                )}
              >
                +
              </span>
            </button>
            <div
              id={panelId}
              role="region"
              aria-labelledby={tombolId}
              inert={!buka}
              className={cn(
                'grid transition-[grid-template-rows,opacity] duration-300 ease-lembut',
                buka ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
              )}
            >
              <div className="overflow-hidden">
                <div
                  className={cn(
                    'pt-2 pr-6 pb-2 text-sm leading-relaxed tracking-[0.015em] text-text-secondary md:text-[15px]',
                    isiClassName,
                  )}
                >
                  {b.j}
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
