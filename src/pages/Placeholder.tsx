import { Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useTeks } from '@/lib/bahasa'

export function NotFound() {
  const t = useTeks().tidakDitemukan
  return (
    <section className="mx-auto max-w-lg rounded-xl border border-border-default bg-bg-card p-6 text-center md:p-10">
      <span aria-hidden className="mx-auto grid size-12 place-items-center rounded-xl bg-primary/10 text-primary">
        <Compass className="size-6" />
      </span>
      <p className="mt-4 text-xs font-bold tracking-[0.14em] text-accent uppercase">{t.kode}</p>
      <h1 className="mt-2 font-heading text-[28px] font-bold md:text-4xl">{t.judul}</h1>
      <p className="mt-3 text-sm leading-relaxed text-text-secondary">{t.deskripsi}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button asChild size="lg">
          <Link to="/">{t.keBeranda}</Link>
        </Button>
        <Button asChild variant="secondary" size="lg">
          <Link to="/#event">{t.lihatEvent}</Link>
        </Button>
      </div>
    </section>
  )
}
