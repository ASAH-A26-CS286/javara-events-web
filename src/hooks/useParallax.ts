import { useEffect } from 'react'

/**
 * Efek parallax halus berbasis gulir untuk elemen bertanda `data-parallax="<jarakPx>"`.
 * - Menulis variabel CSS `--py` (dipakai oleh `transform: translate3d(0, var(--py), 0)` di `index.css`),
 *   sehingga tidak bentrok dengan `translate` milik `data-muncul` maupun `scale` pada gambar.
 * - `data-parallax-mode="hero"`: mulai dari 0px di puncak halaman, bergeser pelan saat hero tergulir.
 * - `data-parallax-desktop`: hanya aktif pada lebar >= 768px agar tampilan mobile 360px tetap stabil.
 * - Mati otomatis saat `prefers-reduced-motion: reduce` aktif.
 */
export function useParallax(deps: unknown[] = []) {
  useEffect(() => {
    if (typeof window === 'undefined') return
    const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mqDesktop = window.matchMedia('(min-width: 768px)')

    const elemen = () => Array.from(document.querySelectorAll<HTMLElement>('[data-parallax]'))

    const resetSemua = () => {
      for (const el of elemen()) {
        el.style.removeProperty('--py')
        delete el.dataset.py
      }
    }

    if (mqReduce.matches) {
      resetSemua()
      return
    }

    let raf = 0

    const perbarui = () => {
      raf = 0
      if (mqReduce.matches) {
        resetSemua()
        return
      }
      const desktop = mqDesktop.matches
      const vh = window.innerHeight || 1
      const sy = window.scrollY

      // Tahap 1: baca semua ukuran/posisi DOM sekaligus agar bebas forced synchronous reflow.
      const daftar = elemen()
      const hapus: HTMLElement[] = []
      const tulis: { el: HTMLElement; bulat: number }[] = []

      for (const el of daftar) {
        if (el.hasAttribute('data-parallax-desktop') && !desktop) {
          if (el.dataset.py) hapus.push(el)
          continue
        }

        const jarakDasar = Number(el.dataset.parallax) || 0
        const jarak = desktop ? jarakDasar : jarakDasar * 0.5
        const mode = el.dataset.parallaxMode
        let y = 0

        if (mode === 'hero') {
          if (sy === 0 && !el.dataset.py) continue
          const hero = el.closest<HTMLElement>('[data-hero]') ?? el.parentElement
          const tinggi = hero?.offsetHeight || vh
          const progres = Math.min(1, Math.max(0, sy / tinggi))
          y = progres * jarak
        } else {
          // Kurangi offset sebelumnya agar pengukuran posisi alami tidak berosilasi.
          const sebelumnya = Number(el.dataset.py) || 0
          const r = el.getBoundingClientRect()
          const tengahAlami = r.top - sebelumnya + r.height / 2
          const progres = Math.max(-1, Math.min(1, (tengahAlami - vh / 2) / (vh * 0.75)))
          y = progres * jarak
        }

        tulis.push({ el, bulat: Number(y.toFixed(1)) })
      }

      // Tahap 2: tulis semua perubahan gaya sekaligus setelah seluruh pembacaan selesai.
      for (const el of hapus) {
        el.style.removeProperty('--py')
        delete el.dataset.py
      }
      for (const { el, bulat } of tulis) {
        if (el.dataset.py === String(bulat)) continue
        el.dataset.py = String(bulat)
        el.style.setProperty('--py', `${bulat}px`)
      }
    }

    const jadwalkan = () => {
      if (!raf) raf = window.requestAnimationFrame(perbarui)
    }

    // Parallax hanya bergeser saat digulir; hindari baca getBoundingClientRect di frame 1 ketika scrollY === 0.
    if (window.scrollY > 0) jadwalkan()
    window.addEventListener('scroll', jadwalkan, { passive: true })
    window.addEventListener('resize', jadwalkan)
    mqReduce.addEventListener('change', jadwalkan)
    mqDesktop.addEventListener('change', jadwalkan)

    return () => {
      if (raf) window.cancelAnimationFrame(raf)
      window.removeEventListener('scroll', jadwalkan)
      window.removeEventListener('resize', jadwalkan)
      mqReduce.removeEventListener('change', jadwalkan)
      mqDesktop.removeEventListener('change', jadwalkan)
      resetSemua()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
