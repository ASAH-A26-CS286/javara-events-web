import axios from 'axios'

/** Nama event global saat BE membalas 401 di endpoint terproteksi (token admin kedaluwarsa). */
export const EVENT_SESI_HABIS = 'javara:sesi-habis'

// Base URL BE: atur lewat VITE_API_URL (lihat .env.example). Semua endpoint di bawah /api/v1.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api/v1',
  timeout: 15000,
})

// Sisipkan token admin pada setiap permintaan bila ada.
api.interceptors.request.use((cfg) => {
  try {
    const t = sessionStorage.getItem('javara_admin_token')
    if (t) cfg.headers.Authorization = `Bearer ${t}`
  } catch {
    /* abaikan */
  }
  return cfg
})

// Tangani token kedaluwarsa (401) pada endpoint selain login: hapus token dan beri tahu AuthProvider.
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const url = error.config?.url ?? ''
      if (!url.includes('/auth/login')) {
        try {
          if (sessionStorage.getItem('javara_admin_token')) {
            sessionStorage.removeItem('javara_admin_token')
            window.dispatchEvent(new CustomEvent(EVENT_SESI_HABIS))
          }
        } catch {
          /* abaikan */
        }
      }
    }
    return Promise.reject(error)
  },
)

// Pesan galat yang ramah untuk status loading/sukses/gagal (WBS 3.1.2).
export function pesanGalat(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED') return 'Server terlalu lama merespons. Coba lagi sebentar lagi.'
    if (!error.response) return 'Tidak ada koneksi ke server. Periksa jaringan Anda.'
    // Kontrak BE: { success:false, error:{ code, message, details } }. Bentuk lama { message } tetap dibaca.
    const data = error.response.data as { message?: string; error?: { message?: string } } | undefined
    const pesan = data?.error?.message ?? data?.message
    if (pesan) return pesan
    if (error.response.status === 401) return 'Sesi admin telah berakhir. Silakan masuk kembali.'
    if (error.response.status === 429) return 'Terlalu banyak permintaan. Silakan tunggu sebentar lalu coba lagi.'
  }
  return 'Terjadi kesalahan. Silakan coba lagi.'
}
