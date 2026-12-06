import { warnaTema as warna, type Tema } from '@/lib/types'

/** Poster event buatan sendiri (pengganti gambar promosi) untuk bagian atas kartu. Dekoratif, judul sudah ada di teks kartu. */
export function PosterEvent({ tema, judul, className = '' }: { tema: Tema; judul: string; className?: string }) {
  const [a, b] = warna[tema]
  return (
    <div
      aria-hidden
      className={`relative isolate flex aspect-[16/10] flex-col justify-end overflow-hidden rounded-lg p-5 text-text-on-primary ${className}`}
      style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}
    >
      <span aria-hidden className="butir-poster pointer-events-none absolute inset-0 opacity-35" />
      <svg
        className="absolute -top-10 -right-10 -z-10 size-56 opacity-25 transition-[rotate,scale,opacity] duration-700 ease-lembut group-hover:scale-110 group-hover:rotate-45 group-hover:opacity-35"
        viewBox="0 0 200 200"
        fill="none"
        stroke="#fcf9f4"
        strokeWidth="2"
      >
        {[90, 70, 50, 30, 12].map((r) => (
          <circle key={r} cx="100" cy="100" r={r} />
        ))}
      </svg>
      <span className="mb-auto w-fit rounded-full bg-bg-page/90 px-3 py-1 text-xs font-semibold text-text-primary">
        {tema}
      </span>
      <p className="font-heading text-xl leading-tight font-bold">{judul}</p>
    </div>
  )
}
