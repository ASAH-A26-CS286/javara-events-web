import { api } from '@/lib/api'
import { buka, draftDariBE, type DraftBE } from '@/lib/kontrak'
import { formatTanggal, type EventData } from '@/lib/types'

export interface DraftPromo {
  draftId: string
  caption: string
  model: string
  // URL gambar (signed URL berumur pendek di API asli); null = upload gambar gagal, caption tetap tersimpan (WBS 4.5.5)
  gambar: { r45: string | null; r916: string | null }
  berlakuMenit: number
}

const pakaiDummy = import.meta.env.VITE_USE_DUMMY !== 'false'
const tunda = (ms: number) => new Promise((r) => setTimeout(r, ms))
let hitung = 0
const sudahGagal = new Set<string>()

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

let ukurCtx: CanvasRenderingContext2D | null | undefined
function ukurLebar(teks: string, font: string, ukuran: number): number {
  if (ukurCtx === undefined)
    ukurCtx = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null
  if (ukurCtx) {
    ukurCtx.font = font
    // Faktor aman 1,06 mengantisipasi perbedaan kerning kecil antara Canvas2D dan rendering SVG.
    return ukurCtx.measureText(teks).width * 1.06
  }
  return teks.length * ukuran * 0.62
}

// Bungkus teks berdasarkan lebar piksel aktual (bukan hitungan karakter kasar) agar selalu muat dalam frame.
function bungkusLebar(teks: string, font: string, ukuran: number, lebarMaks: number): string[] {
  const kata = teks.trim().split(/\s+/).filter(Boolean)
  const baris: string[] = []
  let kini = ''
  for (const k of kata) {
    const kandidat = kini ? `${kini} ${k}` : k
    if (ukurLebar(kandidat, font, ukuran) <= lebarMaks) {
      kini = kandidat
      continue
    }
    if (kini) baris.push(kini)
    // Jika satu kata utuh lebih lebar dari frame, pecah per huruf agar tidak terpotong.
    if (ukurLebar(k, font, ukuran) > lebarMaks) {
      let potong = ''
      for (const h of k) {
        if (potong && ukurLebar(potong + h, font, ukuran) > lebarMaks) {
          baris.push(potong)
          potong = h
        } else potong += h
      }
      kini = potong
    } else {
      kini = k
    }
  }
  if (kini) baris.push(kini)
  return baris
}

// Poster dummy (SVG). Di API asli, gambar PNG dibuat service AI (background Gemini + teks Pillow).
function poster(e: EventData, w: number, h: number, warna: string): string {
  const pad = 56
  const lebarMaks = w - pad * 2

  let ukuran = w > 750 ? 56 : 50
  let fontJudul = `700 ${ukuran}px Georgia, serif`
  let judul = bungkusLebar(e.judul, fontJudul, ukuran, lebarMaks)
  while (judul.length > 3 && ukuran > 38) {
    ukuran -= 4
    fontJudul = `700 ${ukuran}px Georgia, serif`
    judul = bungkusLebar(e.judul, fontJudul, ukuran, lebarMaks)
  }

  const ukuranSub = w > 750 ? 26 : 24
  const fontSub = `400 ${ukuranSub}px sans-serif`
  const sub = [
    ...bungkusLebar(`${formatTanggal(e.tanggal)} · ${e.jam}`, fontSub, ukuranSub, lebarMaks),
    ...bungkusLebar(e.tempatNama.split(',')[0], fontSub, ukuranSub, lebarMaks),
  ]

  const jarakJudul = Math.round(ukuran * 1.2)
  const jarakSub = Math.round(ukuranSub * 1.45)
  const celah = 32
  const tinggiKonten = (judul.length - 1) * jarakJudul + ukuran + celah + sub.length * jarakSub
  const yJudul = Math.min(Math.round(h * 0.45) + 64 + ukuran, h - pad - (tinggiKonten - ukuran))
  const awalPita = Math.min(Math.round(h * 0.45), Math.max(Math.round(h * 0.25), yJudul - ukuran - 48))

  const teksJudul = judul
    .map(
      (b, i) =>
        `<text x="${pad}" y="${yJudul + i * jarakJudul}" font-family="Georgia,serif" font-weight="700" font-size="${ukuran}" fill="#FCF9F4">${esc(b)}</text>`,
    )
    .join('')
  const ySubAwal = yJudul + (judul.length - 1) * jarakJudul + celah + ukuranSub
  const teksSub = sub
    .map(
      (b, i) =>
        `<text x="${pad}" y="${ySubAwal + i * jarakSub}" font-family="sans-serif" font-size="${ukuranSub}" fill="#FCF9F4">${esc(b)}</text>`,
    )
    .join('')

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${warna}"/><rect y="${awalPita}" width="${w}" height="${h - awalPita}" fill="#231C18" opacity=".45"/>${teksJudul}${teksSub}</svg>`
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}

const templat = [
  (e: EventData) =>
    `Bawa pulang keharuman rempah Nusantara! Ikuti ${e.judul} bersama ${e.kolaborator} di ${e.tempatNama.split(',')[0]}, ${formatTanggal(e.tanggal)} pukul ${e.jam}. Daftar sekarang, kursi terbatas!`,
  (e: EventData) =>
    `Cerita rasa dari dapur Nusantara menantimu. ${e.judul} hadir ${formatTanggal(e.tanggal)} di ${e.tempatNama.split(',')[0]}, dipandu ${e.kolaborator}. Amankan kursimu hari ini.`,
  (e: EventData) =>
    `Siap mencicipi dan belajar langsung? Bergabunglah di ${e.judul}, ${formatTanggal(e.tanggal)} pukul ${e.jam}. Bersama ${e.kolaborator}. Daftar gratis lewat tautan di bio.`,
]

export async function generatePromo(e: EventData): Promise<DraftPromo> {
  if (pakaiDummy) {
    await tunda(1500)
    const n = hitung++
    // Simulasi 4.5.5: generate pertama untuk "Workshop Fermentasi Kluwek & Tempe" gagal upload gambar; caption tetap ada.
    const gagalGambar = e.id === 'workshop-kluwek-tempe' && !sudahGagal.has(e.id)
    if (gagalGambar) sudahGagal.add(e.id)
    return {
      draftId: `draft-${n + 1}`,
      caption: templat[n % templat.length](e),
      model: n % 4 === 3 ? 'Claude (cadangan)' : 'Gemini',
      berlakuMenit: 15,
      gambar: gagalGambar
        ? { r45: null, r916: null }
        : { r45: poster(e, 800, 1000, '#6B3E26'), r916: poster(e, 720, 1280, '#4A6132') },
    }
  }
  return draftDariBE(
    buka<DraftBE>((await api.post(`/events/${e.id}/promo-drafts/generate`, {}, { timeout: 60000 })).data),
  )
}

export async function ulangiGambar(e: EventData, draftId: string): Promise<DraftPromo['gambar']> {
  if (pakaiDummy) {
    await tunda(1200)
    return { r45: poster(e, 800, 1000, '#6B3E26'), r916: poster(e, 720, 1280, '#4A6132') }
  }
  // Respons berisi seluruh draf; yang dipakai hanya gambarnya.
  return draftDariBE(
    buka<DraftBE>((await api.post(`/promo-drafts/${draftId}/retry-image`, {}, { timeout: 60000 })).data),
  ).gambar
}

// Unduh gambar sebagai PNG. Data URL (SVG dummy) dirender ke canvas; URL asli diunduh sebagai blob.
export async function unduhPng(url: string, nama: string) {
  let blob: Blob
  if (url.startsWith('data:')) {
    const img = new Image()
    await new Promise<void>((ok, gagal) => {
      img.onload = () => ok()
      img.onerror = () => gagal(new Error('Gambar tidak bisa dimuat.'))
      img.src = url
    })
    const c = document.createElement('canvas')
    c.width = img.naturalWidth
    c.height = img.naturalHeight
    c.getContext('2d')!.drawImage(img, 0, 0)
    blob = await new Promise<Blob>((ok, gagal) =>
      c.toBlob((b) => (b ? ok(b) : gagal(new Error('Gagal membuat PNG.'))), 'image/png'),
    )
  } else {
    const r = await fetch(url)
    if (!r.ok) throw new Error('Tautan gambar sudah kedaluwarsa. Generate ulang atau muat ulang gambar.')
    blob = await r.blob()
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = nama
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
