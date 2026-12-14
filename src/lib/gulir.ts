import type Lenis from 'lenis'

/*
  Gulir halus (smooth scroll) satu pintu untuk seluruh aplikasi, memakai Lenis.
  - Dimuat malas (dynamic import) hanya pada perangkat pointer halus (desktop) setelah muat awal agar
    perangkat mobile memakai momentum gulir bawaan browser tanpa beban JS/rAF tambahan.
  - Mati otomatis bila pengguna memilih "kurangi gerakan"; saat itu dipakai gulir bawaan browser.
  - Area yang punya gulir sendiri (mis. isi chat) diberi atribut `data-lenis-prevent`.
*/
let lenis: Lenis | null = null
let aktif = false
let tundaMuat: number | null = null

const kurangiGerak = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const perangkatDesktop = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches

export function mulaiGulirHalus() {
  if (aktif || lenis || typeof window === 'undefined' || kurangiGerak() || !perangkatDesktop()) return
  aktif = true
  tundaMuat = window.setTimeout(() => {
    tundaMuat = null
    if (!aktif || lenis || kurangiGerak()) return
    void Promise.all([import('lenis'), import('lenis/dist/lenis.css')]).then(([{ default: LenisCtor }]) => {
      if (!aktif || lenis || kurangiGerak()) return
      lenis = new LenisCtor({ autoRaf: true, lerp: 0.12, anchors: false })
    })
  }, 150)
}

export function hentikanGulirHalus() {
  aktif = false
  if (tundaMuat !== null) {
    window.clearTimeout(tundaMuat)
    tundaMuat = null
  }
  lenis?.destroy()
  lenis = null
}

/**
 * Gulir ke awal sebuah daftar hanya bila awalnya sudah tergulir lewat dari layar (mis. setelah pindah halaman
 * paginasi dari bawah daftar). Bila masih terlihat, posisi gulir dibiarkan agar layar tidak melompat.
 */
export function gulirBilaTerlewat(el: HTMLElement | null, jarak = 16) {
  if (!el) return
  const atas = el.getBoundingClientRect().top
  if (atas < 0) gulirKe(window.scrollY + atas - jarak)
}

/** Gulir ke elemen, selector, atau posisi angka. `segera` = lompat tanpa animasi (dipakai saat pindah halaman). */
export function gulirKe(target: HTMLElement | string | number, { segera = false } = {}) {
  if (lenis) {
    // Ukur ulang tinggi halaman dulu: setelah pindah dari halaman pendek, batas gulir Lenis masih yang lama.
    lenis.resize()
    lenis.scrollTo(target, { immediate: segera, force: true, duration: segera ? 0 : 1.1 })
    return
  }
  const behavior: ScrollBehavior = segera || kurangiGerak() ? 'instant' : 'smooth'
  if (typeof target === 'number') window.scrollTo({ top: target, behavior })
  else {
    const el = typeof target === 'string' ? document.querySelector(target) : target
    el?.scrollIntoView({ behavior, block: 'start' })
  }
}
