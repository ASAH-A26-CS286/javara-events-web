import { Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export function Placeholder({ judul, wbs, tanpaKembali }: { judul: string; wbs: string; tanpaKembali?: boolean }) {
  return (
    <section className="space-y-4">
      <h1 className="text-[28px] font-bold md:text-4xl">{judul}</h1>
      <p className="text-text-secondary">Halaman ini disiapkan untuk {wbs}.</p>
      {!tanpaKembali && (
        <Button asChild variant="secondary">
          <Link to="/">Kembali ke Daftar Event</Link>
        </Button>
      )}
    </section>
  )
}

export function NotFound() {
  return (
    <section className="mx-auto max-w-lg rounded-xl border border-border-default bg-bg-card p-6 text-center md:p-10">
      <span aria-hidden className="mx-auto grid size-12 place-items-center rounded-xl bg-primary/10 text-primary">
        <Compass className="size-6" />
      </span>
      <p className="mt-4 text-xs font-bold tracking-[0.14em] text-accent uppercase">Galat 404</p>
      <h1 className="mt-2 font-heading text-[28px] font-bold md:text-4xl">Halaman tidak ditemukan</h1>
      <p className="mt-3 text-sm leading-relaxed text-text-secondary">
        Tautan yang Anda buka mungkin sudah berubah, dihapus, atau alamatnya keliru. Silakan kembali ke beranda untuk
        melihat daftar event Javara.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button asChild size="lg">
          <Link to="/">Kembali ke Beranda</Link>
        </Button>
        <Button asChild variant="secondary" size="lg">
          <Link to="/#event">Lihat Daftar Event</Link>
        </Button>
      </div>
    </section>
  )
}
