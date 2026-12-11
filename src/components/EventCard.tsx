import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, MapPin, Users } from 'lucide-react'
import { PosterEvent } from '@/components/PosterEvent'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { KerangkaBaris, Skeleton } from '@/components/ui/skeleton'
import { terjemahEvent, useBahasa, type Bahasa } from '@/lib/bahasa'
import { labelKolaborator, labelKuota, sisaKuota, temaEvent, type EventData } from '@/lib/types'
import { gerakMiring, lepasMiring } from '@/lib/utils'

const tglPendek = (iso: string, bahasa: Bahasa) =>
  new Date(iso).toLocaleDateString(bahasa === 'en' ? 'en-US' : 'id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  })

export function EventCard({ event }: { event: EventData }) {
  const { bahasa } = useBahasa()
  const en = bahasa === 'en'
  const tema = temaEvent(event)
  const tampil = terjemahEvent(event, bahasa)
  const kuota = labelKuota(event, bahasa)
  const penuh = sisaKuota(event) === 0
  return (
    <article
      onMouseMove={gerakMiring}
      onMouseLeave={lepasMiring}
      className="group sorot-hangat kartu-miring flex h-full kartu-angkat flex-col gap-4 overflow-hidden rounded-lg border border-border-default bg-white/70 p-3 shadow-[0_1px_2px_rgba(35,28,24,0.04)]"
    >
      <Link to={`/event/${event.id}`} tabIndex={-1} aria-hidden className="relative block overflow-hidden rounded-lg">
        <PosterEvent
          tema={tema}
          judul={tampil.judul}
          className="transition-transform duration-500 ease-lembut group-hover:scale-[1.03]"
        />
      </Link>
      <div className="flex flex-1 flex-col gap-3 px-2 pb-2">
        <div className="flex flex-wrap items-center gap-2 text-xs text-text-secondary">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-bg-card px-2.5 py-1 font-medium text-text-primary">
            <CalendarDays className="size-3.5" aria-hidden />
            {tglPendek(event.tanggal, bahasa)}
          </span>
          <span>{event.jam}</span>
        </div>
        <h2 className="font-heading text-lg leading-snug font-bold">
          <Link to={`/event/${event.id}`} className="hover:underline">
            {tampil.judul}
          </Link>
        </h2>
        <p className="line-clamp-3 text-sm leading-relaxed text-text-secondary">{tampil.deskripsi}</p>
        <ul className="space-y-1.5 text-sm text-text-secondary">
          <li className="flex items-start gap-2">
            <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />
            {tampil.tempatNama}
          </li>
          <li className="flex items-start gap-2">
            <Users className="mt-0.5 size-4 shrink-0" aria-hidden />
            {labelKolaborator(tampil.kolaborator, bahasa)}
          </li>
        </ul>
        <Badge gaya={kuota.gaya} className="self-start">
          {kuota.teks}
        </Badge>
        <div className="mt-auto pt-1">
          {penuh ? (
            <Button asChild variant="secondary" className="w-full">
              <Link to={`/event/${event.id}`}>{en ? 'View Details' : 'Lihat Detail'}</Link>
            </Button>
          ) : (
            <Button asChild className="w-full">
              <Link to={`/event/${event.id}`}>
                {en ? 'View Details & Register' : 'Lihat Detail & Daftar'}
                <ArrowRight
                  className="size-4 transition-transform duration-200 ease-lembut group-hover/btn:translate-x-1"
                  aria-hidden
                />
              </Link>
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}

/** Kerangka memuat dengan susunan yang sama seperti EventCard: poster, tanggal, judul, deskripsi, info, badge, tombol. */
export function KerangkaKartuEvent() {
  return (
    <div aria-hidden className="flex h-full flex-col gap-4 rounded-lg border border-border-default bg-white/70 p-3">
      <Skeleton className="aspect-[16/10] w-full rounded-lg" />
      <div className="flex flex-1 flex-col gap-3 px-2 pb-2">
        <div className="flex items-center gap-2">
          <Skeleton className="h-6 w-32 rounded-full" />
          <Skeleton className="h-3.5 w-16" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-5 w-11/12" />
          <Skeleton className="h-5 w-1/2" />
        </div>
        <KerangkaBaris baris={3} />
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Skeleton className="size-4 rounded-full" />
            <Skeleton className="h-3.5 w-2/3" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="size-4 rounded-full" />
            <Skeleton className="h-3.5 w-1/2" />
          </div>
        </div>
        <Skeleton className="h-6 w-36 rounded-full" />
        <Skeleton className="mt-auto h-11 w-full" />
      </div>
    </div>
  )
}
