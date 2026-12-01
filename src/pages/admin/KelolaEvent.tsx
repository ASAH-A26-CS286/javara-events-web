import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Field, SelectField, TextareaField } from '@/components/ui/field'
import { KerangkaMuat, Skeleton } from '@/components/ui/skeleton'
import { pesanGalat } from '@/lib/api'
import { useAsync } from '@/hooks/useAsync'
import { adminDaftarEvents, adminHapusEvent, adminSimpanEvent } from '@/lib/events'
import { gulirKe } from '@/lib/gulir'
import { formatTanggal, type EventData, type Lokasi } from '@/lib/types'

interface FormEvent {
  id: string
  judul: string
  deskripsi: string
  tanggal: string
  jam: string
  tempatNama: string
  lokasi: Lokasi
  kolaborator: string
  agenda: string
  kuota: string
  status: 'aktif' | 'draft'
}
type Galat = Partial<Record<keyof FormEvent, string>>

const kosong: FormEvent = {
  id: '',
  judul: '',
  deskripsi: '',
  tanggal: '',
  jam: '',
  tempatNama: '',
  lokasi: 'Javara Store Kemang',
  kolaborator: '',
  agenda: '',
  kuota: '',
  status: 'draft',
}

const keForm = (e: EventData): FormEvent => ({
  ...e,
  jam: e.jam.replace(' WIB', ''),
  agenda: e.agenda.join('\n'),
  kuota: String(e.kuota),
})
const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

function validasi(f: FormEvent, terdaftar: number): Galat {
  const g: Galat = {}
  if (f.judul.trim().length < 5) g.judul = 'Judul event wajib diisi, minimal 5 karakter.'
  if (f.deskripsi.trim().length < 20) g.deskripsi = 'Deskripsi minimal 20 karakter agar jelas bagi peserta.'
  if (!f.tanggal) g.tanggal = 'Tanggal wajib diisi.'
  if (!f.jam) g.jam = 'Jam mulai wajib diisi.'
  if (!f.tempatNama.trim()) g.tempatNama = 'Nama tempat wajib diisi.'
  if (!f.kolaborator.trim()) g.kolaborator = 'Kolaborator wajib diisi.'
  const k = Number(f.kuota)
  if (!Number.isInteger(k) || k < 1 || k > 500) g.kuota = 'Target peserta harus angka bulat 1–500.'
  else if (k < terdaftar) g.kuota = `Target tidak boleh di bawah jumlah pendaftar saat ini (${terdaftar}).`
  return g
}

export default function KelolaEvent() {
  const { state, ulangi } = useAsync(adminDaftarEvents, [])
  const [form, setForm] = useState<FormEvent>(kosong)
  const [baru, setBaru] = useState(true)
  const [terdaftar, setTerdaftar] = useState(0)
  const [galat, setGalat] = useState<Galat>({})
  const [proses, setProses] = useState<'diam' | 'menyimpan' | 'menghapus'>('diam')
  const [galatServer, setGalatServer] = useState<string | null>(null)
  const [sukses, setSukses] = useState<string | null>(null)
  const [konfirmasiHapus, setKonfirmasiHapus] = useState(false)

  const ubah = <K extends keyof FormEvent>(k: K, v: FormEvent[K]) => {
    setForm((f) => ({ ...f, [k]: v }))
    setGalat((g) => ({ ...g, [k]: undefined }))
  }
  const reset = () => {
    setForm(kosong)
    setBaru(true)
    setTerdaftar(0)
    setGalat({})
    setGalatServer(null)
    setKonfirmasiHapus(false)
  }
  const pilih = (e: EventData) => {
    setForm(keForm(e))
    setBaru(false)
    setTerdaftar(e.terdaftar)
    setGalat({})
    setGalatServer(null)
    setSukses(null)
    setKonfirmasiHapus(false)
    gulirKe('#form-event')
  }

  async function simpan(ev: React.FormEvent) {
    ev.preventDefault()
    setSukses(null)
    setGalatServer(null)
    const g = validasi(form, terdaftar)
    setGalat(g)
    if (Object.keys(g).length) return
    setProses('menyimpan')
    try {
      const data: EventData = {
        id: baru ? slug(form.judul) : form.id,
        judul: form.judul.trim(),
        deskripsi: form.deskripsi.trim(),
        tanggal: form.tanggal,
        jam: `${form.jam} WIB`,
        tempatNama: form.tempatNama.trim(),
        lokasi: form.lokasi,
        kolaborator: form.kolaborator.trim(),
        agenda: form.agenda
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        kuota: Number(form.kuota),
        terdaftar,
        status: form.status,
      }
      await adminSimpanEvent(data, baru)
      setSukses(
        `Event "${data.judul}" berhasil disimpan${data.status === 'draft' ? ' sebagai draft (belum tampil ke peserta)' : ' dan tampil di halaman peserta'}.`,
      )
      reset()
      ulangi()
      gulirKe(0)
    } catch (err) {
      setGalatServer(err instanceof Error && !('isAxiosError' in err) ? err.message : pesanGalat(err))
    }
    setProses('diam')
  }

  async function hapus() {
    setProses('menghapus')
    setGalatServer(null)
    try {
      await adminHapusEvent(form.id)
      setSukses('Event berhasil dihapus.')
      reset()
      ulangi()
      gulirKe(0)
    } catch (err) {
      setGalatServer(err instanceof Error && !('isAxiosError' in err) ? err.message : pesanGalat(err))
      setKonfirmasiHapus(false)
    }
    setProses('diam')
  }

  const sibuk = proses !== 'diam'
  const jumlahGalat = Object.values(galat).filter(Boolean).length
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[28px] font-bold md:text-4xl">Kelola Event</h1>
        <Button
          variant="highlight"
          onClick={() => {
            reset()
            setSukses(null)
            gulirKe('#form-event')
          }}
        >
          + Buat Event Baru
        </Button>
      </header>
      {sukses && (
        <Alert gaya="success" judul="Berhasil">
          {sukses}
        </Alert>
      )}

      <div className="grid gap-6 xl:grid-cols-[1fr_420px] xl:items-start">
        <section aria-label="Daftar event" className="space-y-3">
          <h2 className="text-lg font-semibold">Daftar Event Terjadwal</h2>
          {state.status === 'loading' && (
            <KerangkaMuat label="Memuat daftar event" className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="space-y-3 rounded-lg border border-border-default bg-bg-card p-4">
                  <div className="flex justify-between gap-2">
                    <Skeleton className="h-5 w-3/5" />
                    <Skeleton className="h-6 w-14 rounded-full" />
                  </div>
                  <Skeleton className="h-3.5 w-4/5" />
                  <div className="flex gap-2">
                    <Skeleton className="h-11 w-20" />
                    <Skeleton className="h-11 w-28" />
                    <Skeleton className="h-11 w-28" />
                  </div>
                </div>
              ))}
            </KerangkaMuat>
          )}
          {state.status === 'error' && (
            <>
              <Alert gaya="error" judul="Daftar event belum bisa dimuat">
                {state.pesan}
              </Alert>
              <Button variant="secondary" onClick={ulangi}>
                Coba lagi
              </Button>
            </>
          )}
          {state.status === 'success' && state.data.length === 0 && (
            <Alert gaya="info" judul="Belum ada event">
              Klik "+ Buat Event Baru" untuk membuat event pertama, lalu buka Generator Promosi.
            </Alert>
          )}
          {state.status === 'success' &&
            state.data.map((e) => (
              <article
                key={e.id}
                className={`space-y-2 rounded-lg border p-4 ${form.id === e.id ? 'border-primary bg-bg-page' : 'border-border-default bg-bg-card'}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold">{e.judul}</h3>
                  <Badge gaya={e.status === 'aktif' ? 'success' : 'info'}>
                    {e.status === 'aktif' ? 'Aktif' : 'Draft'}
                  </Badge>
                </div>
                <p className="text-sm text-text-secondary">
                  {formatTanggal(e.tanggal)} · {e.tempatNama} · {e.terdaftar}/{e.kuota} peserta
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" onClick={() => pilih(e)}>
                    Ubah
                  </Button>
                  <Button asChild variant="secondary">
                    <Link to="/admin/pendaftar">Pendaftar</Link>
                  </Button>
                  <Button asChild>
                    <Link to="/admin/promosi">Promosi AI</Link>
                  </Button>
                </div>
              </article>
            ))}
        </section>

        <form
          id="form-event"
          onSubmit={simpan}
          noValidate
          className="scroll-mt-20 space-y-4 rounded-xl border border-border-default bg-bg-card p-5"
        >
          <h2 className="text-lg font-semibold">{baru ? 'Form Buat Event' : 'Form Ubah Event'}</h2>
          {jumlahGalat > 0 && (
            <Alert gaya="error" judul="Event belum bisa disimpan">
              Periksa {jumlahGalat} kolom yang ditandai merah, lalu simpan lagi.
            </Alert>
          )}
          {galatServer && (
            <Alert gaya="error" judul="Penyimpanan gagal">
              {galatServer}
            </Alert>
          )}
          <Field
            label="Judul Event *"
            value={form.judul}
            onChange={(e) => ubah('judul', e.target.value)}
            galat={galat.judul}
            bantuan="Akan tampil di katalog & materi promosi AI"
            disabled={sibuk}
          />
          <TextareaField
            label="Deskripsi *"
            value={form.deskripsi}
            onChange={(e) => ubah('deskripsi', e.target.value)}
            galat={galat.deskripsi}
            bantuan="Jelaskan apa yang akan dipelajari peserta"
            disabled={sibuk}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Tanggal *"
              type="date"
              value={form.tanggal}
              onChange={(e) => ubah('tanggal', e.target.value)}
              galat={galat.tanggal}
              disabled={sibuk}
            />
            <Field
              label="Jam Mulai (WIB) *"
              type="time"
              value={form.jam}
              onChange={(e) => ubah('jam', e.target.value)}
              galat={galat.jam}
              disabled={sibuk}
            />
          </div>
          <SelectField
            label="Lokasi *"
            value={form.lokasi}
            onChange={(e) => ubah('lokasi', e.target.value as Lokasi)}
            bantuan="Pilih cabang Kemang atau lokasi mitra"
            disabled={sibuk}
          >
            <option>Javara Store Kemang</option>
            <option>Lokasi Mitra</option>
          </SelectField>
          <Field
            label="Nama Tempat *"
            value={form.tempatNama}
            onChange={(e) => ubah('tempatNama', e.target.value)}
            galat={galat.tempatNama}
            bantuan="Contoh: Javara Store Kemang, Jakarta Selatan"
            disabled={sibuk}
          />
          <Field
            label="Kolaborator *"
            value={form.kolaborator}
            onChange={(e) => ubah('kolaborator', e.target.value)}
            galat={galat.kolaborator}
            bantuan="Restoran, chef, atau komunitas mitra"
            disabled={sibuk}
          />
          <TextareaField
            label="Agenda (satu baris per sesi)"
            value={form.agenda}
            onChange={(e) => ubah('agenda', e.target.value)}
            bantuan="Contoh: 10:00 WIB — Pengenalan rempah"
            disabled={sibuk}
          />
          <Field
            label="Target Peserta *"
            type="number"
            inputMode="numeric"
            value={form.kuota}
            onChange={(e) => ubah('kuota', e.target.value)}
            galat={galat.kuota}
            bantuan={baru ? 'Jumlah kursi yang tersedia' : `Saat ini ${terdaftar} pendaftar`}
            disabled={sibuk}
          />
          <SelectField
            label="Status Kegiatan"
            value={form.status}
            onChange={(e) => ubah('status', e.target.value as 'aktif' | 'draft')}
            bantuan="Draft tidak tampil di halaman peserta"
            disabled={sibuk}
          >
            <option value="aktif">Dipublikasikan (Aktif)</option>
            <option value="draft">Draft</option>
          </SelectField>
          <div className="flex flex-wrap gap-2 pt-1">
            <Button type="submit" loading={proses === 'menyimpan'}>
              {proses === 'menyimpan' ? 'Menyimpan...' : 'Simpan Event'}
            </Button>
            {!baru && !konfirmasiHapus && (
              <Button type="button" variant="destructive" disabled={sibuk} onClick={() => setKonfirmasiHapus(true)}>
                Hapus
              </Button>
            )}
            {!baru && konfirmasiHapus && (
              <>
                <Button type="button" variant="destructive" loading={proses === 'menghapus'} onClick={hapus}>
                  Ya, hapus event ini
                </Button>
                <Button type="button" variant="secondary" disabled={sibuk} onClick={() => setKonfirmasiHapus(false)}>
                  Batal
                </Button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
