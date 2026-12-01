import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Field, SelectField } from '@/components/ui/field'
import { KerangkaMuat, Skeleton } from '@/components/ui/skeleton'
import { pesanGalat } from '@/lib/api'
import { useAsync } from '@/hooks/useAsync'
import { adminDaftarEvents } from '@/lib/events'
import { ambilPendaftar, tandaiHadir, type Pendaftar } from '@/lib/pendaftar'

const labelTelegram = { tertaut: 'Tertaut', menunggu: 'Menunggu penautan', tidak: 'Tidak opt-in' } as const

export default function PendaftarPage() {
  const events = useAsync(adminDaftarEvents, [])
  const [eventId, setEventId] = useState('')
  const daftarEvent = events.state.status === 'success' ? events.state.data : []
  const event = daftarEvent.find((e) => e.id === eventId) ?? daftarEvent[0]

  const pendaftar = useAsync<Pendaftar[]>(
    () => (event ? ambilPendaftar(event.id, event.terdaftar) : Promise.resolve([])),
    [event?.id],
  )
  const [ubahan, setUbahan] = useState<Record<string, boolean>>({})
  const [sibuk, setSibuk] = useState<string | null>(null)
  const [galat, setGalat] = useState<string | null>(null)
  const [cari, setCari] = useState('')
  useEffect(() => {
    setUbahan({})
    setGalat(null)
    setCari('')
  }, [event?.id])

  const semua = useMemo(
    () =>
      pendaftar.state.status === 'success'
        ? pendaftar.state.data.map((p) => ({ ...p, hadir: ubahan[p.id] ?? p.hadir }))
        : [],
    [pendaftar.state, ubahan],
  )
  const tampil = semua.filter((p) => (p.nama + p.kontak).toLowerCase().includes(cari.trim().toLowerCase()))
  const jumlahHadir = semua.filter((p) => p.hadir).length

  async function ubahHadir(p: Pendaftar & { hadir: boolean }) {
    if (!event) return
    setSibuk(p.id)
    setGalat(null)
    try {
      await tandaiHadir(event.id, p.id, !p.hadir)
      setUbahan((u) => ({ ...u, [p.id]: !p.hadir }))
    } catch (err) {
      setGalat(
        `Kehadiran ${p.nama} belum tersimpan. ${err instanceof Error && !('isAxiosError' in err) ? err.message : pesanGalat(err)}`,
      )
    }
    setSibuk(null)
  }

  return (
    <div className="space-y-6">
      <h1 className="text-[28px] font-bold md:text-4xl">Daftar Pendaftar & Tandai Hadir</h1>

      {events.state.status === 'loading' && (
        <KerangkaMuat label="Memuat daftar event" className="grid gap-4 md:grid-cols-2">
          {[0, 1].map((i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-3 w-40" />
            </div>
          ))}
        </KerangkaMuat>
      )}
      {events.state.status === 'error' && (
        <>
          <Alert gaya="error" judul="Daftar event belum bisa dimuat">
            {events.state.pesan}
          </Alert>
          <Button variant="secondary" onClick={events.ulangi}>
            Coba lagi
          </Button>
        </>
      )}
      {events.state.status === 'success' && daftarEvent.length === 0 && (
        <Alert gaya="info" judul="Belum ada event">
          Buat event lebih dulu di menu Kelola Event.
        </Alert>
      )}

      {event && (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <SelectField
              label="Pilih Event"
              value={event.id}
              onChange={(e) => setEventId(e.target.value)}
              bantuan={`${semua.length} Terdaftar · ${jumlahHadir} Hadir`}
            >
              {daftarEvent.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.judul}
                </option>
              ))}
            </SelectField>
            <Field
              label="Cari Pendaftar"
              type="search"
              placeholder="Cari nama atau no. HP..."
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              bantuan="Filter cepat saat check-in"
            />
          </div>

          {galat && (
            <Alert gaya="error" judul="Perubahan belum tersimpan">
              {galat}
            </Alert>
          )}

          {pendaftar.state.status === 'loading' && (
            <KerangkaMuat
              label="Memuat pendaftar"
              className="overflow-hidden rounded-xl border border-border-default bg-bg-card"
            >
              <div className="hidden grid-cols-[1.2fr_1.2fr_1fr_1.4fr] gap-4 border-b border-border-default p-4 md:grid">
                {['w-28', 'w-16', 'w-20', 'w-40'].map((w) => (
                  <Skeleton key={w} className={'h-4 ' + w} />
                ))}
              </div>
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="grid gap-2 border-b border-border-default p-4 last:border-b-0 md:grid-cols-[1.2fr_1.2fr_1fr_1.4fr] md:items-center md:gap-4"
                >
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3.5 w-2/3" />
                  <Skeleton className="h-3.5 w-1/2" />
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-6 w-24 rounded-full" />
                    <Skeleton className="h-11 flex-1 md:w-32 md:flex-none" />
                  </div>
                </div>
              ))}
            </KerangkaMuat>
          )}
          {pendaftar.state.status === 'error' && (
            <>
              <Alert gaya="error" judul="Daftar pendaftar belum bisa dimuat">
                {pendaftar.state.pesan}
              </Alert>
              <Button variant="secondary" onClick={pendaftar.ulangi}>
                Coba lagi
              </Button>
            </>
          )}

          {pendaftar.state.status === 'success' && semua.length === 0 && (
            <div className="space-y-3 rounded-xl border border-border-default bg-bg-card p-6 text-center">
              <h2 className="text-lg font-semibold">Belum ada pendaftar untuk event ini</h2>
              <p className="text-text-secondary">
                Pendaftar akan muncul di sini setelah peserta mengisi form. Bagikan promosi event agar pendaftar mulai
                masuk.
              </p>
              <Button asChild variant="highlight">
                <Link to="/admin/promosi">Buka Generator Promosi</Link>
              </Button>
            </div>
          )}

          {pendaftar.state.status === 'success' && semua.length > 0 && tampil.length === 0 && (
            <Alert gaya="info" judul="Tidak ada hasil">
              Tidak ada pendaftar yang cocok dengan "{cari}".
            </Alert>
          )}

          {tampil.length > 0 && (
            <div className="overflow-hidden rounded-xl border border-border-default bg-bg-card">
              <div
                className="hidden grid-cols-[1.2fr_1.2fr_1fr_1.4fr] gap-4 border-b border-border-default p-4 text-sm font-semibold md:grid"
                aria-hidden
              >
                <span>Nama Peserta</span>
                <span>Kontak</span>
                <span>Telegram</span>
                <span>Status & Aksi Kehadiran</span>
              </div>
              <ul>
                {tampil.map((p) => (
                  <li
                    key={p.id}
                    className="grid gap-2 border-b border-border-default p-4 last:border-b-0 md:grid-cols-[1.2fr_1.2fr_1fr_1.4fr] md:items-center md:gap-4"
                  >
                    <span className="font-semibold">{p.nama}</span>
                    <span className="text-sm text-text-secondary">{p.kontak}</span>
                    <span className="text-sm">{labelTelegram[p.telegram]}</span>
                    <span className="flex flex-wrap items-center gap-3">
                      <Badge gaya={p.hadir ? 'success' : 'neutral'}>{p.hadir ? 'Sudah Hadir' : 'Terdaftar'}</Badge>
                      <Button
                        variant={p.hadir ? 'secondary' : 'primary'}
                        className="flex-1 md:flex-none"
                        loading={sibuk === p.id}
                        disabled={sibuk !== null && sibuk !== p.id}
                        onClick={() => ubahHadir(p)}
                      >
                        {p.hadir ? 'Batalkan Hadir' : 'Tandai Hadir'}
                      </Button>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  )
}
