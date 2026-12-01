import { cn } from '@/lib/utils'

/**
 * Blok kerangka dengan kilau (shimmer) bergerak dari kiri ke kanan. Gaya ada di kelas `kerangka`
 * pada src/index.css. Dekoratif: pembungkusnya (`KerangkaMuat`) yang memberi tahu pembaca layar.
 */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('kerangka rounded-md', className)} />
}

/** Beberapa baris teks palsu; baris terakhir lebih pendek seperti paragraf asli. */
export function KerangkaBaris({ baris = 3, className }: { baris?: number; className?: string }) {
  return (
    <div aria-hidden className={cn('space-y-2', className)}>
      {Array.from({ length: baris }, (_, i) => (
        <Skeleton key={i} className={cn('h-3.5', i === baris - 1 && baris > 1 ? 'w-2/3' : 'w-full')} />
      ))}
    </div>
  )
}

/** Pembungkus status memuat: satu pengumuman untuk pembaca layar, isi kerangka disembunyikan darinya. */
export function KerangkaMuat({
  label,
  className,
  children,
}: {
  label: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div role="status" aria-busy className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  )
}
