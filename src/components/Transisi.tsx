import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { gulirKe, hentikanGulirHalus, mulaiGulirHalus } from '@/lib/gulir'

/**
 * Pembungkus isi halaman: menyalakan gulir halus, mengatur posisi gulir saat pindah halaman,
 * memutar animasi masuk halaman, dan menampilkan elemen `data-muncul` saat masuk layar.
 * Dipakai di `Layout` (peserta) dan `AdminLayout`.
 */
export function HalamanTransisi({ children, className }: { children: ReactNode; className?: string }) {
  const { pathname, hash, key } = useLocation()
  const wadah = useRef<HTMLDivElement>(null)
  // Jangan tunda cat pertama (FCP/LCP) dengan animasi opacity 0 saat halaman baru dimuat; jalankan fade hanya saat pindah rute.
  const [ruteAwal] = useState(pathname)
  const [pernahPindah, setPernahPindah] = useState(false)
  if (!pernahPindah && pathname !== ruteAwal) setPernahPindah(true)

  useEffect(() => {
    mulaiGulirHalus()
    return hentikanGulirHalus
  }, [])

  // Pindah halaman: lompat ke atas tanpa animasi. Ada hash (#event, #faq): gulir halus ke bagiannya.
  // Memakai setTimeout, bukan requestAnimationFrame: rAF ditahan browser selama tab tidak tampil,
  // sehingga gulir ke #faq setelah pengalihan /bantuan bisa tidak pernah terjadi.
  useEffect(() => {
    let ro: ResizeObserver | undefined
    let batas: number | undefined
    const id = window.setTimeout(() => {
      const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null
      if (!target) {
        if (window.scrollY > 0) gulirKe(0, { segera: true })
        return
      }
      gulirKe(target)
      // Bagian di atas target bisa bertambah tinggi setelah data dimuat (mis. Kolaborator di atas FAQ).
      // Selama 1,5 detik pertama, arahkan ulang gulir setiap kali tinggi halaman berubah.
      ro = new ResizeObserver(() => gulirKe(target))
      ro.observe(document.body)
      batas = window.setTimeout(() => ro?.disconnect(), 1500)
    })
    return () => {
      window.clearTimeout(id)
      ro?.disconnect()
      window.clearTimeout(batas)
    }
  }, [pathname, hash, key])

  useAnimasiMuncul(wadah, pathname)

  return (
    <div ref={wadah} key={pathname} className={`relative ${pernahPindah ? 'animate-halaman' : ''} ${className ?? ''}`}>
      {children}
    </div>
  )
}

/**
 * Elemen dengan atribut `data-muncul` diberi `data-tampil` saat masuk layar sehingga animasi CSS
 * `muncul` berjalan. Jeda bertingkat lewat style `--jeda` (mis. `style={{ '--jeda': '120ms' }}`).
 * Elemen yang muncul belakangan (setelah data dimuat atau filter berganti) ikut terpantau.
 */
function useAnimasiMuncul(wadah: React.RefObject<HTMLElement | null>, pathname: string) {
  useEffect(() => {
    const akar = wadah.current
    if (!akar) return
    const io = new IntersectionObserver(
      (entri) => {
        for (const e of entri) {
          if (!e.isIntersecting) continue
          e.target.setAttribute('data-tampil', '')
          io.unobserve(e.target)
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    const pantau = (el: ParentNode) =>
      el.querySelectorAll('[data-muncul]:not([data-tampil])').forEach((n) => io.observe(n))
    pantau(akar)
    const mo = new MutationObserver((ubah) => {
      for (const u of ubah)
        u.addedNodes.forEach((n) => {
          if (!(n instanceof HTMLElement)) return
          if (n.matches('[data-muncul]:not([data-tampil])')) io.observe(n)
          pantau(n)
        })
    })
    mo.observe(akar, { childList: true, subtree: true })
    return () => {
      io.disconnect()
      mo.disconnect()
    }
  }, [wadah, pathname])
}
