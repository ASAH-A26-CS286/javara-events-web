/** Kunci token admin; dipakai di sessionStorage (sesi biasa) maupun localStorage ("Ingat saya"). */
export const KUNCI_TOKEN = 'javara_admin_token'

export function bacaToken(): string | null {
  try {
    return sessionStorage.getItem(KUNCI_TOKEN) ?? localStorage.getItem(KUNCI_TOKEN)
  } catch {
    return null
  }
}

/** `ingat` true: token bertahan setelah browser ditutup. false: token hilang saat tab ditutup. */
export function simpanToken(token: string, ingat: boolean) {
  hapusToken()
  try {
    const penyimpanan = ingat ? localStorage : sessionStorage
    penyimpanan.setItem(KUNCI_TOKEN, token)
  } catch {
    /* penyimpanan diblokir: sesi hanya di memori */
  }
}

export function hapusToken() {
  try {
    sessionStorage.removeItem(KUNCI_TOKEN)
    localStorage.removeItem(KUNCI_TOKEN)
  } catch {
    /* abaikan */
  }
}
