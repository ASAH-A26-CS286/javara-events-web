# CLAUDE.md

Front-end **Javara Events** (situs tampil sebagai **Javara Culture**; capstone Asah 2026, Dicoding x GoTo, use case Javara). Pendaftaran event untuk peserta dan panel admin. Cakupan WBS area 2 (UI/UX) dan 3 (Front-End). Pemilik bagian ini: Farrel. Back-end dikerjakan anggota tim lain (Bardana). Tenggat capstone: 20 Desember 2026.

## Dokumen di repo

Baca ini sebelum mengubah kode; jangan menduplikasi isinya di sini.

| Berkas            | Isi                                                                                                                  |
| ----------------- | -------------------------------------------------------------------------------------------------------------------- |
| `README.md`       | Menjalankan, `.env`, akun admin dummy, daftar halaman                                                                |
| `ARCHITECTURE.md` | Lapisan kode, aliran data dummy/API, rute, sistem desain, gerak, keputusan penting, cara menambah halaman atau fitur |
| `API.md`          | Kontrak request/response 15 endpoint, aturan galat, dan pertanyaan terbuka untuk back-end                            |
| `QA-CHECKLIST.md` | Daftar kasus uji manual UI untuk Zaky (WBS 11.1.2)                                                                   |
| `ASET.md`         | Sumber dan status izin logo mitra serta foto pihak ketiga di `public/`                                               |

Bila mengubah bentuk data atau memanggil endpoint baru, ubah `API.md` dan file `src/lib/` yang bersangkutan sekaligus.

## Perintah

```bash
npm install
cp .env.example .env
npm run dev      # http://localhost:5173
npm run build    # tsc -b lalu vite build; harus lolos sebelum commit
npm run lint     # Oxlint
```

Tidak ada test runner. Cek manual di browser, termasuk lebar 360px dan 1280px. Lint saat ini punya 3 peringatan lama (`lib/auth.tsx` 2x, `components/Layout.tsx`); jangan menambah yang baru.

## Teknologi

Vite, React 19, TypeScript, React Router v7, Tailwind CSS v4, Axios, Radix Slot, class-variance-authority, lucide-react, Lenis (gulir halus), font Lora (judul) dan Plus Jakarta Sans (isi). Alias impor `@/` mengarah ke `src/`.

## Struktur dan pola

- `src/pages/` halaman peserta, `src/pages/admin/` halaman admin. Rute didaftarkan di `src/App.tsx`.
- `src/components/` komponen bersama (`Layout`, `AdminLayout`, `EventCard`, `PosterEvent`, `ChatWidget`, `Transisi`), `src/components/ui/` komponen dasar bergaya shadcn (button, badge, alert, field, skeleton).
- `src/lib/teks/` kamus teks peserta per bahasa (`id.ts` acuan bentuk, `en.ts`). Teks antarmuka peserta selalu lewat `useTeks()` (komponen) atau `ambilTeks(bahasa)` (file `lib/`), bukan ternary `bahasa === 'en'`. Panel admin masih Indonesia saja. Rincian di `ARCHITECTURE.md` bagian "Menambah hal baru".
- `src/lib/*` satu file per fitur (`events`, `registrasi`, `pendaftar`, `chat`, `promo`, `dashboard`, `auth`, `gulir`). Tiap file data memilih dummy atau API lewat `VITE_USE_DUMMY` (default `true`). Halaman tidak boleh memanggil Axios langsung, selalu lewat file di `lib/`.
- `src/data/dummyEvents.ts` data dummy; hanya hidup di memori, hilang saat reload.
- `src/hooks/useAsync.ts` pola loading, error, sukses, dan "Coba lagi". Pakai untuk setiap pengambilan data; tiap halaman wajib punya ketiga state itu.
- Tipe dan helper domain di `src/lib/types.ts` (`EventData`, `sisaKuota`, `labelKuota`, `formatTanggal`, `temaEvent`, `inisial`). Pakai ulang, jangan tulis ulang.

## Navigasi dan akses

- Beranda `/` satu halaman gulir: menu **Event, Tentang, FAQ** adalah anchor (`/#event`, `/#tentang`, `/#faq`). Halaman Bantuan peserta sudah dihapus karena sama dengan FAQ; `/bantuan` dialihkan ke `/#faq`. Jangan membuat halaman bantuan peserta lagi.
- Panel admin tidak ditaut dari sisi peserta (navbar maupun footer; tautan "Masuk Admin" di footer sudah dihapus). Pintu masuknya hanya membuka `/admin/login` langsung. Akun dummy ada di `README.md`. Halaman admin dilindungi `RequireAuth` (token di sessionStorage), jadi buka `/admin` tanpa login akan kembali ke login.
- `/admin/bantuan` (panduan admin dan arti metrik) tetap ada.

## Aturan desain (UI kit Javara)

Gaya artisan dengan warna rempah. Token ada di blok `@theme` pada `src/index.css`; pakai class token (`bg-primary`, `text-text-secondary`, `border-border-default`, ...), jangan hex mentah.

- Primary `#6B3E26` (Gula Aren), accent `#4A6132` (Andaliman Olive), highlight `#9E3B24` (Cabai Jawa). Latar halaman `#FCF9F4`, kartu `#F3E7D8`.
- Judul memakai `font-heading` (Lora Bold). Isi memakai Plus Jakarta Sans.
- Tombol coklat radius 8 (`rounded-md` pada `Button`), kartu radius 12 (`rounded-xl`/`rounded-lg` sesuai komponen yang ada), target sentuh minimal 44px.
- Warna status (success, warning, error, info) hanya untuk status; `decor-emas` hanya dekorasi, bukan teks.
- Mobile-first: 360 (default), 768, 1280. Layout publik mengikuti pola gdgjakarta.com (hero besar, chip filter, kartu event berposter, navbar logo kiri dan tombol pil kanan), tetapi isi, warna, font, dan merek tetap Javara. Jangan menyalin logo atau aset GDG.
- Logo resmi Javara: `public/logo-javara.png` (gelap, transparan, untuk latar terang) dan `public/logo-javara-light.png` (untuk latar gelap).
- Hindari tampilan generik ala template AI: gradien ungu, kartu seragam tanpa hierarki, ikon dekoratif tanpa fungsi.

## Gerak, transisi, dan keadaan memuat

Semua animasi memakai satu kurva `--ease-lembut` dan harus mati bila `prefers-reduced-motion` aktif.

- **Tombol:** hover naik 1px, ditekan skala 97%. Ikon panah di dalam tombol bergeser dengan `group-hover/btn:translate-x-1`.
- **Kartu:** `kartu-angkat` untuk kartu yang bisa diklik (naik 4px), `kartu-sorot` untuk kartu informasi (hanya border dan bayangan). Jangan memakai `kartu-angkat` pada kartu yang tidak bisa diklik.
- **Transisi halaman dan gulir:** `HalamanTransisi` (`components/Transisi.tsx`) membungkus `<Outlet />` di kedua layout. Ia menyalakan Lenis, mereset gulir ke atas saat pindah rute, menggulir ke hash, dan memutar animasi masuk. Gulir terprogram selalu lewat `gulirKe()` di `lib/gulir.ts`, bukan `window.scrollTo` atau `scrollIntoView`.
- **Muncul saat digulir:** beri atribut `data-muncul` (dan `style={jeda(i)}` untuk jeda bertingkat) pada elemen yang ingin muncul bertahap.
- **Keadaan memuat:** pakai `Skeleton`, `KerangkaBaris`, dan `KerangkaMuat` dari `components/ui/skeleton.tsx` dengan bentuk yang meniru konten asli supaya halaman tidak meloncat. Jangan kembali ke teks "Memuat..." atau kotak abu-abu polos. Spinner hanya untuk aksi di dalam tombol (`Button loading`).
- **Jebakan yang pernah terjadi:**
  - Animasi masuk halaman memakai `top`, bukan `transform`; transform pada pembungkus membuat elemen `fixed` (tombol chat, bilah Daftar mobile) ikut bergeser.
  - Efek gulir ke hash memakai `setTimeout`, bukan `requestAnimationFrame`, karena rAF ditahan browser saat tab tidak tampil.
  - Area yang punya gulir sendiri (isi chat) diberi `data-lenis-prevent`.

## Bahasa

Semua teks antarmuka dan komentar dalam Bahasa Indonesia. Nama berkas, komponen, dan variabel mengikuti yang sudah ada (campuran Indonesia untuk domain seperti `pendaftar`, `kuota`, dan Inggris untuk teknis).

## Aksesibilitas

Kontras sesuai tabel di dokumen alasan desain. Tiap input punya label, tombol ikon punya `aria-label`, navigasi dan tab memakai peran ARIA yang benar. Jangan bergantung pada warna saja untuk menyampaikan status. Keadaan memuat diumumkan lewat `KerangkaMuat` (`role="status"`).

## Figma dan dokumen desain

- File Figma: `figma.com/design/eE2vxG2uXhOYgexw5k3t7d/Javara`. Satu-satunya acuan adalah page `Final UI`: sampul, fondasi, dokumentasi komponen dan interaksi, komponen master, layar peserta dan admin (desktop dan mobile), dan layar kondisi. Page berawalan `Arsip` hanya riwayat, jangan dijadikan acuan. Kode dan Figma harus tetap selaras; kalau mengubah tampilan, perbarui page Final UI. Skeleton shimmer tidak digambar di Figma, acuannya kode.
- Dokumen alasan desain (WBS 2.1.3): acuan utamanya file `D:\Capstone Project Asah 2026\Documents\Dokumen Alasan Desain Javara (WBS 2.1.3) - 27 Nov 2026.docx`. Perbarui bila ada keputusan desain baru, termasuk tabel Riwayat perubahan. PDF versi 22 Nov di folder yang sama hanya riwayat. Dua Claude Doc sebelumnya tidak bisa dibuka lagi setelah ganti akun, jadi simpan selalu sebagai file.
- **Akses Figma lewat Claude:** konektor Figma harus tersambung dengan akun Figma yang punya hak edit pada file Javara. Akun yang hanya punya hak lihat akan ditolak saat membuat sesi. Bila ditolak, cek akun lewat `whoami`, lalu sambungkan ulang konektor dengan akun pemilik file.

## Git

Commit dalam Bahasa Indonesia, singkat, menjelaskan perubahan yang terlihat. Jalankan `npm run build` dan `npm run lint` sebelum commit. Jangan commit `.env`, `node_modules`, atau `dist`.

## Pelacakan tugas (Notion)

Papan Notion "Pengerjaan Capstone Project" (tab Team Sprint) memuat tugas WBS tiap anggota. Per 22 Nov 2026, status tugas Farrel tertinggal dari kondisi sebenarnya dan perlu diperbarui secara manual:

| Tugas                                                        | Kondisi sebenarnya                             |
| ------------------------------------------------------------ | ---------------------------------------------- |
| 2.2.1 Mockup halaman peserta, 2.2.2 Mockup halaman admin     | Selesai, ada di page Final UI                  |
| 3.1.1 Setup Vite, React, Router, Tailwind, shadcn/ui, Axios  | Selesai                                        |
| 3.1.2 Layout responsif, routing, status loading/sukses/gagal | Selesai                                        |
| 3.2.1 Daftar dan detail event                                | Selesai dengan data dummy; integrasi API belum |

Tugas FE lain (form pendaftaran, chat, kelola event, pendaftar, promosi, dashboard) juga sudah ada di kode dengan data dummy. Lampirkan tautan Figma, dokumen desain, dan commit di halaman tugas sebagai bukti.

## Belum dikerjakan

- Integrasi dengan API back-end: pemetaan ke kontrak BE v1.1-draft sudah ada di `src/lib/kontrak.ts` (25 Nov 2026) dan penanganan `401` token kedaluwarsa sudah ada di `src/lib/api.ts` + `src/lib/auth.tsx`, tetapi belum diuji terhadap BE sungguhan. Asumsi yang perlu dikonfirmasi ke Bardana ada di `API.md` bagian "Asumsi pemetaan". Pertanyaan CORS dan masa berlaku token masih terbuka. BE sudah berpaginasi (`{ items, pagination }`, default 20); FE mengambil semua halaman lewat `ambilSemuaHalaman()` di `lib/kontrak.ts` dan memaginasi tabel di klien. Paginasi Pendaftar di server menunggu perubahan BE (lihat `API.md` pertanyaan nomor 6).
- Beranda dirombak 25 Nov 2026 (hero gambar penuh dengan foto rempah `public/hero-rempah.webp` dan lapisan gelap `.lapisan-hero` di `index.css` (jangan diperlemah tanpa mengukur kontras; terendah 6,4:1 per 27 Nov), tepi bawah hero bergelombang, navbar beranda tiga fase (transparan di puncak, kaca gelap selama hero tergulir, krem solid setelah hero habis; lihat `Layout.tsx`), langkah bernomor, manfaat gaya bento, kolaborator dengan avatar tema, kutipan). Frame `Beranda-D` dan `Beranda-M`, varian & dokumentasi 3 fase navbar Beranda (`Navbar Peserta` + `Status Navbar Beranda · 3 Fase`), master `Sidebar Admin`, serta layar Dashboard admin baru (`A5-D` dan `A5-M` bergaya shadcn) di page `Final UI` Figma sudah disinkronkan per 28 Nov.
- Beranda: sponsor/mitra dan form kerja sama belum ada. Ajakan kolaborasi sementara berupa tombol ke bot Telegram, karena kontrak BE belum punya endpoint form kerja sama. Kutipan memakai contoh dari data feedback synthetic dan diberi label.
- Pastikan foto `public/hero-rempah.webp` dan logo di `public/mitra/` boleh dipakai sebelum publikasi dan demo. Sumber dan status izinnya dicatat di `ASET.md`.
- Foto event dan foto kolaborator asli (poster dan avatar saat ini gradien tema lewat `PosterEvent` dan `warnaTema`).
- Halaman admin (Kelola Event, Pendaftar, Promosi, Dashboard) belum dilihat langsung di browser setelah skeleton shimmer dipasang; baru lolos build.
- Daftar kasus uji manual sudah tersedia di `QA-CHECKLIST.md` (untuk WBS 11.1.2). Dokumen opsional lain yang belum dibuat: `CONTRIBUTING.md` (menunggu alur kerja tim disepakati), `DEPLOYMENT.md`, `CHANGELOG.md`.

## Lingkungan kerja (Windows)

- Folder induk `D:\Capstone Project Asah 2026` bukan repo git; repo ada di `javara-events-web/`. `Documents/` berisi PDF WBS, brief, dan ekspor dokumen desain; `Design/` berisi logo dan screenshot referensi.
- Untuk melihat web di panel browser Claude, konfigurasi server ada di `D:\Capstone Project Asah 2026\.claude\launch.json` (nama `javara-web`, port 5173, di luar repo sehingga tidak ikut commit).
- Shell yang dipakai Git Bash; heredoc dengan tanda kutip campuran sering gagal, jadi tulis skrip Python ke berkas sementara bila perlu.
