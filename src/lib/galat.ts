/** Nama event global saat BE membalas 401 di endpoint terproteksi (token admin kedaluwarsa). */
export const EVENT_SESI_HABIS = 'javara:sesi-habis'

interface BentukGalatAxios {
  isAxiosError?: boolean
  code?: string
  response?: {
    status?: number
    data?: { message?: string; error?: { message?: string } }
  }
}

export function isGalatHttp(error: unknown): error is BentukGalatAxios {
  return Boolean(error && typeof error === 'object' && (error as BentukGalatAxios).isAxiosError === true)
}

// Pesan galat yang ramah untuk status loading/sukses/gagal (WBS 3.1.2), tanpa menarik bundel axios di muat awal.
export function pesanGalat(error: unknown): string {
  if (isGalatHttp(error)) {
    if (error.code === 'ECONNABORTED') return 'Server terlalu lama merespons. Coba lagi sebentar lagi.'
    if (!error.response) return 'Tidak ada koneksi ke server. Periksa jaringan Anda.'
    // Kontrak BE: { success:false, error:{ code, message, details } }. Bentuk lama { message } tetap dibaca.
    const data = error.response.data
    const pesan = data?.error?.message ?? data?.message
    if (pesan) return pesan
    if (error.response.status === 401) return 'Sesi admin telah berakhir. Silakan masuk kembali.'
    if (error.response.status === 429) return 'Terlalu banyak permintaan. Silakan tunggu sebentar lalu coba lagi.'
  }
  return 'Terjadi kesalahan. Silakan coba lagi.'
}
