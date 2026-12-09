import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'
import { defineConfig, type Plugin } from 'vite'

/**
 * Optimasi CSS produksi untuk performa mobile (FCP/LCP):
 * 1. Membuang subset font non-Latin (Cyrillic, Vietnamese, Math, Symbols) karena situs hanya memakai aksara Latin (ID/EN).
 * 2. Menyisipkan CSS utama langsung di <head> agar menghilangkan render-blocking stylesheet request pada jaringan lambat.
 */
function optimasiCssProduksi(): Plugin {
  const polaFontNonLatin = /-(cyrillic|cyrillic-ext|vietnamese|math|symbols)-/
  return {
    name: 'optimasi-css-produksi',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const htmlAsset = bundle['index.html']
      if (!htmlAsset || htmlAsset.type !== 'asset' || typeof htmlAsset.source !== 'string') return

      const fontPreload: string[] = []
      for (const nama of Object.keys(bundle)) {
        if (nama.endsWith('.woff2') && polaFontNonLatin.test(nama)) {
          delete bundle[nama]
        } else if (nama.endsWith('.woff2') && /-latin-wght-normal-/.test(nama)) {
          fontPreload.push(`<link rel="preload" as="font" type="font/woff2" href="/${nama}" crossorigin>`)
        }
      }

      if (fontPreload.length > 0) {
        htmlAsset.source = htmlAsset.source.replace('</head>', () => `    ${fontPreload.join('\n    ')}\n  </head>`)
      }

      const namaCssUtama = Object.keys(bundle).find(
        (k) => k.endsWith('.css') && /^assets\/index-/.test(k) && bundle[k]?.type === 'asset',
      )
      if (!namaCssUtama) return
      const cssAsset = bundle[namaCssUtama]
      if (cssAsset.type !== 'asset' || typeof cssAsset.source !== 'string') return

      const cssBersih = cssAsset.source
        .replace(/@font-face\{[^}]*\}/g, (blok) => (polaFontNonLatin.test(blok) ? '' : blok))
        .replace(/<\/style/gi, '<\\/style')

      const polaLink = new RegExp(
        `<link\\s+rel="stylesheet"[^>]*href="/${namaCssUtama.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>`,
      )
      if (polaLink.test(htmlAsset.source)) {
        htmlAsset.source = htmlAsset.source.replace(polaLink, () => `<style>${cssBersih}</style>`)
        delete bundle[namaCssUtama]
      } else {
        cssAsset.source = cssBersih
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), optimasiCssProduksi()],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
})
