import axios from 'axios'
import { EVENT_SESI_HABIS, pesanGalat } from '@/lib/galat'

export { EVENT_SESI_HABIS, pesanGalat }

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
