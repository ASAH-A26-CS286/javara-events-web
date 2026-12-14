import { ChevronLeft, ChevronRight } from 'lucide-react'
import { rentangHalaman } from '@/hooks/usePaginasi'
import { cn } from '@/lib/utils'

const tombolDasar =
  'inline-flex size-11 cursor-pointer items-center justify-center rounded-md text-sm font-medium tabular-nums transition-[color,background-color,border-color,scale] duration-200 ease-lembut active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary aria-disabled:cursor-not-allowed aria-disabled:text-text-secondary/50 aria-disabled:hover:bg-transparent aria-disabled:active:scale-100'

/**
 * Navigasi halaman bergaya shadcn. Dipasangkan dengan `usePaginasi`.
 * - Ringkasan "Menampilkan x–y dari z" diumumkan pembaca layar (aria-live) setiap pindah halaman.
 * - Nomor halaman hanya muncul bila lebar wadahnya cukup (container query); di wadah sempit diganti teks "2 / 5"
 *   agar tidak meluber di layar 360px maupun kolom sempit.
 * - Tombol di ujung memakai `aria-disabled`, bukan `disabled`, agar fokus keyboard tidak hilang saat mencapai
 *   halaman pertama/terakhir.
 * - Tidak dirender bila semua butir muat dalam satu halaman.
 */
export function Paginasi({
  halaman,
  totalHalaman,
  dari,
  sampai,
  total,
  satuan,
  label,
  onUbah,
  className,
}: {
  halaman: number
  totalHalaman: number
  dari: number
  sampai: number
  total: number
  /** Kata benda untuk ringkasan, mis. "feedback" atau "event". */
  satuan: string
  /** Nama navigasi untuk pembaca layar, mis. "Halaman feedback negatif". */
  label: string
  onUbah: (halaman: number) => void
  className?: string
}) {
  if (totalHalaman <= 1) return null

  return (
    <div className={cn('@container', className)}>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <p className="text-xs text-text-secondary tabular-nums" aria-live="polite">
          Menampilkan{' '}
          <strong className="font-semibold text-text-primary">
            {dari}–{sampai}
          </strong>{' '}
          dari <strong className="font-semibold text-text-primary">{total}</strong> {satuan}
        </p>

        <nav aria-label={label}>
          <ul className="flex items-center gap-1">
            <li>
              <button
                type="button"
                aria-label="Halaman sebelumnya"
                aria-disabled={halaman <= 1}
                onClick={() => halaman > 1 && onUbah(halaman - 1)}
                className={cn(tombolDasar, 'text-primary hover:bg-bg-card')}
              >
                <ChevronLeft className="size-4" aria-hidden />
              </button>
            </li>

            {rentangHalaman(halaman, totalHalaman).map((n, i) =>
              n === 'elipsis' ? (
                <li
                  key={`elipsis-${i}`}
                  aria-hidden
                  className="hidden w-6 text-center text-sm text-text-secondary @md:block"
                >
                  …
                </li>
              ) : (
                <li key={n} className="hidden @md:block">
                  <button
                    type="button"
                    aria-label={`Halaman ${n}`}
                    aria-current={n === halaman ? 'page' : undefined}
                    onClick={() => onUbah(n)}
                    className={cn(
                      tombolDasar,
                      n === halaman
                        ? 'border border-primary bg-white font-semibold text-primary'
                        : 'text-text-secondary hover:bg-bg-card hover:text-text-primary',
                    )}
                  >
                    {n}
                  </button>
                </li>
              ),
            )}

            <li className="px-1 text-xs font-medium text-text-secondary tabular-nums @md:hidden" aria-hidden>
              {halaman} / {totalHalaman}
            </li>

            <li>
              <button
                type="button"
                aria-label="Halaman berikutnya"
                aria-disabled={halaman >= totalHalaman}
                onClick={() => halaman < totalHalaman && onUbah(halaman + 1)}
                className={cn(tombolDasar, 'text-primary hover:bg-bg-card')}
              >
                <ChevronRight className="size-4" aria-hidden />
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  )
}
