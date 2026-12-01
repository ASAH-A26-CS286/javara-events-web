import { useState } from 'react'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { SelectField, TextareaField } from '@/components/ui/field'
import { KerangkaBaris, KerangkaMuat, Skeleton } from '@/components/ui/skeleton'
import { pesanGalat } from '@/lib/api'
import { useAsync } from '@/hooks/useAsync'
import { adminDaftarEvents } from '@/lib/events'
import { generatePromo, ulangiGambar, unduhPng, type DraftPromo } from '@/lib/promo'

const pesan = (e: unknown) => (e instanceof Error && !('isAxiosError' in e) ? e.message : pesanGalat(e))

export default function Promosi() {
  const events = useAsync(adminDaftarEvents, [])
  const [eventId, setEventId] = useState('')
  const daftar = events.state.status === 'success' ? events.state.data : []
  const event = daftar.find((e) => e.id === eventId) ?? daftar[0]

  const [draft, setDraft] = useState<DraftPromo | null>(null)
  const [caption, setCaption] = useState('')
  const [proses, setProses] = useState<'diam' | 'generate' | 'gambar'>('diam')
  const [galat, setGalat] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)

  const reset = () => {
    setDraft(null)
    setCaption('')
    setGalat(null)
    setInfo(null)
  }

  async function generate() {
    if (!event) return
    setProses('generate')
    setGalat(null)
    setInfo(null)
    try {
      const d = await generatePromo(event)
      setDraft(d)
      setCaption(d.caption)
    } catch (e) {
      setGalat(`Draft belum bisa dibuat. ${pesan(e)}`)
    }
    setProses('diam')
  }
  async function muatGambar() {
    if (!event || !draft) return
    setProses('gambar')
    setGalat(null)
    try {
      setDraft({ ...draft, gambar: await ulangiGambar(event, draft.draftId) })
    } catch (e) {
      setGalat(`Gambar belum bisa dibuat. ${pesan(e)}`)
    }
    setProses('diam')
  }
  async function salin() {
    setGalat(null)
    setInfo(null)
    try {
      await navigator.clipboard.writeText(caption)
      setInfo('Caption tersalin. Pastikan sudah ditinjau sebelum diposting.')
    } catch {
      setGalat('Caption tidak bisa disalin otomatis. Blok teks pada kolom lalu salin manual.')
    }
  }
  async function unduh(url: string, nama: string) {
    setGalat(null)
    try {
      await unduhPng(url, nama)
    } catch (e) {
      setGalat(pesan(e))
    }
  }

  const sibuk = proses !== 'diam'
  const slug = event?.id ?? 'event'
  return (
    <div className="space-y-6">
      <h1 className="text-[28px] font-bold md:text-4xl">Generator Konten Promosi AI</h1>
      <Alert gaya="warning" judul="Draft AI — wajib ditinjau">
        Periksa akurasi tanggal, lokasi Kemang/mitra, nama kolaborator, dan kesesuaian brand sebelum disalin atau
        diunduh.
      </Alert>

      {events.state.status === 'loading' && (
        <KerangkaMuat label="Memuat daftar event" className="grid items-start gap-4 md:grid-cols-[1fr_auto]">
          <div className="space-y-2">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-3 w-64 max-w-full" />
          </div>
          <Skeleton className="h-13 w-full md:mt-7 md:w-64" />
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
      {events.state.status === 'success' && daftar.length === 0 && (
        <Alert gaya="info" judul="Belum ada event">
          Buat event lebih dulu di menu Kelola Event.
        </Alert>
      )}

      {event && (
        <>
          <div className="grid items-start gap-4 md:grid-cols-[1fr_auto]">
            <SelectField
              label="Event Sumber Data"
              value={event.id}
              onChange={(e) => {
                setEventId(e.target.value)
                reset()
              }}
              bantuan="Model routing: Gemini (utama) → Claude (cadangan)"
              disabled={sibuk}
            >
              {daftar.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.judul}
                </option>
              ))}
            </SelectField>
            <Button
              variant="highlight"
              size="lg"
              className="md:mt-7"
              loading={proses === 'generate'}
              disabled={sibuk}
              onClick={generate}
            >
              {proses === 'generate' ? 'Membuat draft...' : draft ? 'Generate Ulang' : 'Generate Caption & Gambar'}
            </Button>
          </div>

          {galat && (
            <Alert gaya="error" judul="Terjadi kendala">
              {galat}
            </Alert>
          )}
          {info && (
            <Alert gaya="success" judul="Berhasil">
              {info}
            </Alert>
          )}

          {proses === 'generate' && (
            <KerangkaMuat label="Membuat draft promosi" className="grid gap-6 xl:grid-cols-[1.1fr_1fr] xl:items-start">
              <div className="space-y-4 rounded-xl border border-border-default bg-bg-card p-5">
                <Skeleton className="h-5 w-56 max-w-full" />
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Skeleton className="aspect-[4/5] w-full rounded-lg" />
                    <Skeleton className="h-11 w-full" />
                  </div>
                  <div className="space-y-2">
                    <Skeleton className="aspect-[9/16] w-full rounded-lg" />
                    <Skeleton className="h-11 w-full" />
                  </div>
                </div>
              </div>
              <div className="space-y-4 rounded-xl border border-border-default p-5">
                <Skeleton className="h-5 w-52" />
                <Skeleton className="h-4 w-32" />
                <div className="rounded-md border border-border-default p-3">
                  <KerangkaBaris baris={7} />
                </div>
                <Skeleton className="h-3 w-3/4" />
                <div className="flex gap-2">
                  <Skeleton className="h-11 w-36" />
                  <Skeleton className="h-11 w-28" />
                </div>
              </div>
            </KerangkaMuat>
          )}

          {!draft && proses !== 'generate' && (
            <div className="rounded-xl border border-border-default bg-bg-card p-6 text-center">
              <h2 className="text-lg font-semibold">Belum ada draft untuk event ini</h2>
              <p className="mt-1 text-text-secondary">
                Pilih event lalu tekan "Generate Caption & Gambar". Hasilnya berupa caption, poster 4:5, dan poster 9:16
                yang bisa disunting.
              </p>
            </div>
          )}

          {draft && proses !== 'generate' && (
            <div className="grid gap-6 xl:grid-cols-[1.1fr_1fr] xl:items-start">
              <section
                className="space-y-4 rounded-xl border border-border-default bg-bg-card p-5"
                aria-label="Pratinjau poster"
              >
                <h2 className="text-lg font-semibold">
                  Pratinjau Poster{' '}
                  <span className="text-sm font-normal text-text-secondary">
                    (tautan berlaku {draft.berlakuMenit} menit)
                  </span>
                </h2>
                {draft.gambar.r45 && draft.gambar.r916 ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {(
                      [
                        ['4:5', draft.gambar.r45, 'aspect-[4/5]'],
                        ['9:16', draft.gambar.r916, 'aspect-[9/16]'],
                      ] as const
                    ).map(([rasio, url, kelas]) => (
                      <figure key={rasio} className="space-y-2">
                        <div className={`relative overflow-hidden rounded-lg border border-border-default ${kelas}`}>
                          <img
                            src={url}
                            alt={`Poster promosi ${event.judul} rasio ${rasio}`}
                            className="size-full object-cover"
                          />
                          <Badge gaya="warning" className="absolute top-2 left-2">
                            Draft AI · {rasio}
                          </Badge>
                        </div>
                        <Button
                          variant="secondary"
                          className="w-full"
                          onClick={() => unduh(url, `${slug}-${rasio.replace(':', 'x')}.png`)}
                        >
                          Unduh {rasio} (PNG)
                        </Button>
                      </figure>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <Alert gaya="error" judul="Gambar gagal dibuat">
                      Caption tetap tersimpan. Coba buat ulang gambarnya.
                    </Alert>
                    <Button variant="secondary" loading={proses === 'gambar'} disabled={sibuk} onClick={muatGambar}>
                      {proses === 'gambar' ? 'Membuat gambar...' : 'Ulangi Gambar'}
                    </Button>
                  </div>
                )}
              </section>

              <section className="space-y-4 rounded-xl border border-border-default p-5" aria-label="Sunting caption">
                <h2 className="text-lg font-semibold">Sunting Caption Promosi</h2>
                <TextareaField
                  label="Caption Instagram"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="min-h-40"
                  maxLength={2200}
                  bantuan={`Model terpakai: ${draft.model} · Tersimpan di riwayat draft AI · ${caption.length}/2200 karakter`}
                />
                <div className="flex flex-wrap gap-2">
                  <Button onClick={salin} disabled={!caption.trim()}>
                    Salin Caption
                  </Button>
                  <Button variant="secondary" onClick={generate} disabled={sibuk}>
                    Generate Ulang
                  </Button>
                </div>
                <p className="text-xs text-text-secondary">
                  Generate ulang membuat draft baru; versi lama tetap tersimpan sebagai riwayat. Jika upload gambar
                  gagal, caption tetap tersimpan dan tombol Ulangi Gambar muncul.
                </p>
              </section>
            </div>
          )}
        </>
      )}
    </div>
  )
}
