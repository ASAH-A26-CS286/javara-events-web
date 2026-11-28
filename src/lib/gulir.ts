import Lenis from 'lenis'

/*
  Gulir halus (smooth scroll) satu pintu untuk seluruh aplikasi, memakai Lenis.
  - Mati otomatis bila pengguna memilih "kurangi gerakan"; saat itu dipakai gulir bawaan browser.
  - Area yang punya gulir sendiri (mis. isi chat) diberi atribut `data-lenis-prevent`.
  - Lenis membaca `scroll-margin-top` target, jadi `scroll-mt-20` di bawah navbar sticky tetap berlaku.
*/
let lenis: Lenis | null = null

const kurangiGerak = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function mulaiGulirHalus() {
  if (lenis || typeof window === 'undefined' || kurangiGerak()) return
  lenis = new Lenis({ autoRaf: true, lerp: 0.12, anchors: false })
}

export function hentikanGulirHalus() {
  lenis?.destroy()
  lenis = null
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
