import { useLayoutEffect, type RefObject } from 'react'

/**
 * Menempatkan indikator meluncur (pil filter, garis menu, garis tab) tepat di bawah elemen aktif.
 * - `useLayoutEffect`: posisi dihitung sebelum browser melukis, jadi tidak ada kedipan di tampilan pertama.
 * - `ResizeObserver` pada elemen aktif dan induknya: posisi ikut diperbarui saat font selesai dimuat,
 *   chip pindah baris, atau lebar wadah berubah, bukan hanya saat jendela di-resize.
 * - Penempatan pertama tanpa transisi agar indikator tidak meluncur dari pojok kiri.
 * - Menulis `data-siap="true"` pada indikator setelah terpasang, sehingga elemen saudara bisa memakai
 *   `peer-data-[siap=true]` sebagai cadangan gaya selama indikator belum siap.
 */
export function useIndikator(
  indikatorRef: RefObject<HTMLElement | null>,
  ambilTarget: () => HTMLElement | null | undefined,
  deps: unknown[],
  { ikutTinggi = false }: { ikutTinggi?: boolean } = {},
) {
  useLayoutEffect(() => {
    const indikator = indikatorRef.current
    if (!indikator) return
    const target = ambilTarget()
    if (!target) {
      indikator.style.opacity = '0'
      delete indikator.dataset.siap
      return
    }

    let pertama = indikator.dataset.siap !== 'true'
    const posisikan = () => {
      const w = target.offsetWidth
      const h = ikutTinggi ? target.offsetHeight : 0
      const x = target.offsetLeft
      const y = ikutTinggi ? target.offsetTop : 0
      if (pertama) indikator.style.transition = 'none'
      indikator.style.opacity = '1'
      indikator.style.width = `${w}px`
      if (ikutTinggi) indikator.style.height = `${h}px`
      indikator.style.transform = `translate3d(${x}px, ${y}px, 0)`
      if (pertama) {
        // Paksa reflow agar posisi awal diterapkan tanpa animasi, lalu kembalikan transisi dari class.
        void indikator.offsetWidth
        indikator.style.transition = ''
        pertama = false
      }
      indikator.dataset.siap = 'true'
    }

    posisikan()
    const ro = new ResizeObserver(posisikan)
    ro.observe(target)
    if (target.parentElement) ro.observe(target.parentElement)
    return () => ro.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
