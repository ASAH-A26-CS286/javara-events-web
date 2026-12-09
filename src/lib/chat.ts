import { api } from '@/lib/api'
import { terjemahEvent, type Bahasa } from '@/lib/bahasa'
import { buka, chatDariBE, type ChatBE } from '@/lib/kontrak'
import { ambilEvents } from '@/lib/events'
import { formatTanggal } from '@/lib/types'

export interface BalasanChat {
  balasan: string
  sumber: string
}

const pakaiDummy = import.meta.env.VITE_USE_DUMMY !== 'false'
const BOT = import.meta.env.VITE_TELEGRAM_BOT ?? 'JavaraEventBot'
export const MAKS_PESAN = 500

const UUID_V4_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
let sesiMemori: string | null = null

function buatUuidV4(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const bytes = new Uint8Array(16)
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes)
  } else {
    for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256)
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

// ID sesi anonim (tanpa login), dijamin selalu UUID v4 sesuai validasi Joi BE (POST /api/v1/chat).
export function sesiId(): string {
  try {
    let s = sessionStorage.getItem('javara_chat_sesi')
    if (!s || !UUID_V4_RE.test(s)) {
      s = buatUuidV4()
      sessionStorage.setItem('javara_chat_sesi', s)
    }
    return s
  } catch {
    if (!sesiMemori) sesiMemori = buatUuidV4()
    return sesiMemori
  }
}

// Jawaban dummy berbasis kata kunci, meniru routing intent (WBS 6.2.1) sampai /chat asli tersedia.
async function jawabDummy(pesan: string, eventId: string | undefined, bahasa: Bahasa): Promise<BalasanChat> {
  await new Promise((r) => setTimeout(r, 900))
  const t = pesan.toLowerCase()
  const en = bahasa === 'en'

  if (/(admin|hubungi|keluhan|komplain|contact|support|complaint)/.test(t)) {
    return en
      ? {
          balasan: `To speak directly with our admin team, please continue via the Javara Telegram bot: https://t.me/${BOT}. Our team will reply there.`,
          sumber: 'Telegram Bot Handoff',
        }
      : {
          balasan: `Untuk bicara dengan admin, silakan lanjutkan lewat bot Telegram Javara: https://t.me/${BOT}. Admin akan membalas di sana.`,
          sumber: 'Arahan ke bot Telegram',
        }
  }
  if (/(daftar|mendaftar|registrasi|cara ikut|register|sign up|how to join)/.test(t)) {
    return en
      ? {
          balasan:
            'How to register: 1) open an event page, 2) click "Register Now", 3) enter your name and phone/email, 4) submit. You will immediately get your registration code. Admission is free.',
          sumber: 'Javara Registration Guide',
        }
      : {
          balasan:
            'Cara daftar: 1) buka halaman detail event, 2) tekan "Daftar Sekarang", 3) isi nama dan nomor HP atau email, 4) kirim. Anda akan mendapat kode pendaftaran. Pendaftaran gratis.',
          sumber: 'Panduan pendaftaran Javara',
        }
  }
  if (/(event|jadwal|kelas|workshop|kapan|tanggal|kuota|schedule|upcoming|class|seat|when)/.test(t)) {
    const semua = (await ambilEvents()).map((e) => terjemahEvent(e, bahasa))
    const daftar = semua
      .slice(0, 3)
      .map((e) =>
        en
          ? `• ${e.judul}, ${formatTanggal(e.tanggal, 'en')} (${Math.max(e.kuota - e.terdaftar, 0)} seats left)`
          : `• ${e.judul}, ${formatTanggal(e.tanggal, 'id')} (sisa ${Math.max(e.kuota - e.terdaftar, 0)} kursi)`,
      )
      .join('\n')
    const ini = eventId ? semua.find((e) => e.id === eventId) : undefined
    return en
      ? {
          balasan: `${ini ? `Current event: ${ini.judul}, ${formatTanggal(ini.tanggal, 'en')} at ${ini.jam}.\n\n` : ''}Upcoming events:\n${daftar}`,
          sumber: 'Javara Event Data',
        }
      : {
          balasan: `${ini ? `Event yang sedang Anda buka: ${ini.judul}, ${formatTanggal(ini.tanggal, 'id')} pukul ${ini.jam}.\n\n` : ''}Event mendatang:\n${daftar}`,
          sumber: 'Data event Javara',
        }
  }
  if (/(kemang|lokasi|alamat|toko|store|javara|location|address|where)/.test(t)) {
    return en
      ? {
          balasan:
            'Javara Store Kemang is located in South Jakarta and serves as the main home for Javara Culture classes and workshops. Some sessions are hosted at partner venues—check each event page for full address details.',
          sumber: 'Javara Public Info',
        }
      : {
          balasan:
            'Javara Store Kemang berada di Jakarta Selatan dan menjadi lokasi utama kelas serta workshop Javara Culture. Sebagian event diadakan di lokasi mitra, alamat lengkap ada di halaman detail event.',
          sumber: 'Info publik Javara',
        }
  }
  return en
    ? {
        balasan:
          'Sorry, I can only help with Javara events and registrations. Try asking about upcoming events, how to register, or the Kemang store location.',
        sumber: 'Out of Scope',
      }
    : {
        balasan:
          'Maaf, saya hanya bisa membantu seputar event dan pendaftaran Javara. Coba tanyakan jadwal event, cara daftar, atau lokasi Javara Store Kemang.',
        sumber: 'Di luar konteks',
      }
}

export async function kirimPesan(pesan: string, eventId?: string, bahasa: Bahasa = 'id'): Promise<BalasanChat> {
  if (pakaiDummy) return jawabDummy(pesan, eventId, bahasa)
  // Timeout 35 dtk: BE menunggu AI sampai 30 dtk, jadi FE tidak boleh menyerah lebih dulu.
  const body: { message: string; session_id: string; event_id?: string } = {
    message: pesan.trim(),
    session_id: sesiId(),
    ...(eventId ? { event_id: eventId } : {}),
  }
  const r = await api.post('/chat', body, { timeout: 35000 })
  return chatDariBE(buka<ChatBE>(r.data))
}
