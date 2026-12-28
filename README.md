# javara-events-web

[![CI](https://github.com/ASAH-A26-CS286/javara-events-web/actions/workflows/ci.yml/badge.svg)](https://github.com/ASAH-A26-CS286/javara-events-web/actions/workflows/ci.yml)

Front-end web **Javara Events**: pendaftaran event untuk peserta (bilingual **ID / EN**) dan panel admin (kelola event, pendaftar & kehadiran, generator promosi AI, dashboard performa & feedback, serta panduan admin). Cakupan repo ini: **desain UI/UX**, **front-end**, **integrasi FE ↔ BE**, dan **dokumentasi web**.

Situs tampil dengan nama **Javara Culture** (judul tab dan metadata) karena ditujukan untuk peserta Javara. **Javara Events** adalah nama sistem capstone ini, dipakai di repo, dokumentasi, dan panel admin.

> Bagian dari **Javara Events** (Capstone Asah 2026, Dicoding × GoTo, Tim **A26-CS286**):
> [web](https://github.com/ASAH-A26-CS286/javara-events-web) · [api](https://github.com/ASAH-A26-CS286/javara-events-api) · [ai](https://github.com/ASAH-A26-CS286/javara-events-ai) · [data](https://github.com/ASAH-A26-CS286/javara-events-data) · Live: [asah-a26-cs286.web.app](https://asah-a26-cs286.web.app) · PIC: **Farrel (Front-End)**

---

## 1. Masalah & Solusi

Javara mengadakan event bersama restoran, chef, dan komunitas di flagship store Kemang maupun di lokasi mitra, lalu mempromosikannya lewat Instagram. Belum ada sistem pendaftaran: info event hanya sampai lewat unggahan, pendaftar dan kehadiran tidak tercatat di satu tempat, dan materi promosi dibuat manual.

Web ini memberi peserta satu tempat untuk melihat event, bertanya ke asisten _Tanya Javara_, dan mendaftar (dengan opsi pengingat Telegram). Admin mendapat panel untuk mengelola event, mencatat kehadiran, membuat draft promosi dengan AI, dan membaca dashboard performa serta feedback. Seluruh data diambil dari [`javara-events-api`](https://github.com/ASAH-A26-CS286/javara-events-api). Web tidak pernah memanggil layanan AI secara langsung.

---

## 2. Tech Stack

- **Core:** Vite 8, React 19, TypeScript (`strict: true`), React Router v7
- **Styling & UI:** Tailwind CSS v4 (token desain di `src/index.css`), komponen **shadcn/ui** berbasis Radix UI (`Button`, `Badge`, `Alert`, `Field`, `Skeleton`, `Card`, `Chart`, `Select`, `Sheet`, `Accordion`, `Tooltip`, `Progress`, `Table`, `Separator`, `Pagination`), `class-variance-authority`, ikon standar **`lucide-react`**
- **Visualisasi & Interaksi:** Recharts (grafik dashboard), Lenis (gulir halus), efek paralaks & _micro 3D tilt_ yang menghormati `prefers-reduced-motion`
- **Tipografi:** Fontsource Variable: **Lora** (judul & angka metrik) dan **Plus Jakarta Sans** (isi, formulir, tabel)
- **HTTP & Kualitas Kode:** Axios, Oxlint, Prettier (`prettier-plugin-tailwindcss`), Husky + `lint-staged` (saat commit: `oxlint --fix` dan `prettier --write` pada berkas yang di-commit, lalu `tsc -b`)
- **Hosting:** Firebase Hosting, deploy lewat GitHub Actions

---

## 3. Menjalankan Secara Lokal

Prasyarat: **Node.js 20.19+ atau 22.12+** (syarat Vite 8). CI dan deploy memakai Node 24 sesuai [`.nvmrc`](.nvmrc).

```bash
npm install
cp .env.example .env
npm run dev           # server pengembangan di http://localhost:5173
npm run typecheck     # pemeriksaan tipe ketat (tsc -b)
npm run build         # cek tipe + build produksi ke dist/
npm run preview       # pratinjau hasil build produksi
npm run lint          # pemeriksaan statis dengan Oxlint
npm run lint:fix      # perbaikan otomatis Oxlint
npm run format:check  # cek gaya kode Prettier
npm run format        # rapikan seluruh file dengan Prettier
```

### Konfigurasi (`.env`)

| Variabel            | Fungsi                                                                                                                             |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_API_URL`      | Alamat dasar API back-end. Lokal: `http://localhost:3000/api/v1`. Live: `https://javara-events-api-ks6ykc5vqa-et.a.run.app/api/v1` |
| `VITE_USE_DUMMY`    | `true` (default) memakai data dummy di memori; `false` memanggil API back-end                                                      |
| `VITE_TELEGRAM_BOT` | Username bot Telegram tanpa `@`, dipakai tombol penautan dan tanya via Telegram. Bot tim: `javara_events_a26_bot`                  |

Data dummy hanya hidup di memori, sehingga kembali ke kondisi awal saat halaman dimuat ulang. Bila `VITE_TELEGRAM_BOT` kosong, kode memakai nilai bawaan `JavaraEventBot`, yang **bukan** bot tim. Selalu isi variabel ini.

### Mode dummy dan mode API

| Mode  | `VITE_USE_DUMMY` | Sumber data                              | Dipakai untuk                               |
| ----- | ---------------- | ---------------------------------------- | ------------------------------------------- |
| Dummy | `true`           | `src/data/` (sintetis, di memori)        | Mengembangkan dan menguji UI tanpa back-end |
| API   | `false`          | `javara-events-api` lewat `VITE_API_URL` | Integrasi dan situs live                    |

Situs live memakai **mode API**. Untuk menjalankan mode API secara lokal, jalankan dulu `javara-events-api` (lihat README repo tersebut), lalu set `VITE_USE_DUMMY=false`.

---

## 4. Penggunaan

### Masuk ke Panel Admin

Panel admin tidak ditaut dari halaman peserta. Buka `/admin/login` langsung (mis. `http://localhost:5173/admin/login` atau https://asah-a26-cs286.web.app/admin/login).

- **Mode dummy (lokal):** halaman login menampilkan tombol **isi cepat akun demo**. Akun demo ini hanya ada di data dummy dan **tidak berlaku di situs live**.
- **Mode API (situs live):** login memakai akun admin yang dibuat oleh seed `javara-events-api`. Kredensialnya tidak ditulis di repo; untuk penilai, akun diberikan lewat form pengumpulan.

Pada mode API, login memanggil `POST /auth/login` dan token disimpan di `sessionStorage` (`javara_admin_token`) lalu dikirim sebagai `Authorization: Bearer`. Bila **Ingat saya** dicentang, token berlaku 7 hari dan disimpan di `localStorage`, sehingga admin tetap masuk setelah browser ditutup. Jika endpoint admin membalas `401` (token kedaluwarsa), sesi otomatis dihapus dan pengguna diarahkan kembali ke `/admin/login` dengan pemberitahuan sesi berakhir.

### Halaman Peserta (Bilingual `ID | EN`)

| Alamat              | Isi                                                                                                                                                                                                                                                                        |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                 | Beranda satu halaman: floating navbar 3 fase + scroll-spy + pengalih bahasa `ID \| EN`, hero paralaks, daftar event aktif + filter tema (6 kartu per muat, tombol _muat lebih banyak_), alur daftar, galeri 8 mitra kolaborasi Javara, FAQ, dan widget chat _Tanya Javara_ |
| `/event/:id`        | Detail event, sisa kuota, tab Tentang/Agenda/Kolaborator berindikator meluncur, salin/bagikan tautan, bar daftar mobile, dan widget chat dengan konteks event                                                                                                              |
| `/event/:id/daftar` | Form pendaftaran 2 kolom (kartu putih shadcn + kartu ringkasan event sticky), penanda 2 langkah, validasi per kolom + auto-scroll galat, dan kartu opt-in pengingat & feedback Telegram                                                                                    |
| `/event/:id/sukses` | Kartu tiket digital (_check-in pass_) dengan tombol **Salin Kode**, kartu aktivasi pengingat Telegram deep-link, serta tautan _Tanya lewat Telegram_                                                                                                                       |
| `/#faq`             | FAQ peserta (`/bantuan` otomatis dialihkan ke sini)                                                                                                                                                                                                                        |

### Panel Admin (Bahasa Indonesia)

| Alamat                      | Isi                                                                                                                                                                                                                                                                     |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/admin/login`              | Halaman masuk split-screen dengan panel editorial Javara, ikon input, tombol tampilkan/sembunyikan kata sandi, dan pintasan akun demo (khusus mode dummy)                                                                                                               |
| `/admin`                    | Kerangka _Inset Sidebar_ (`sidebar-08`), 4 KPI, filter status + pencarian, tabel berpaginasi (10 per halaman) & kartu mobile, form buat/ubah event di slide-over **Sheet** (dropdown shadcn, panduan proaktif _Set ke Draft_), deep-link aksi                           |
| `/admin/pendaftar`          | Pemilih event dengan pencarian (`?event=<id>`), 4 KPI + live progress kehadiran, filter _Semua / Belum Hadir / Sudah Hadir_, tabel berpaginasi (10 per halaman), check-in ramah HP 360px, dan **ekspor daftar hadir CSV 1-klik**                                        |
| `/admin/promosi`            | Studio Generator Promosi AI dengan pemilih event berpencarian (`?event=<id>`), alert wajib _"Draft AI: wajib ditinjau"_, poster 4:5 & 9:16 (_micro 3D tilt_ + modal **Lightbox**), sunting caption + progress bar `0/2.200` (caption kosong ditolak), salin & unduh PNG |
| `/admin/dashboard`          | 4 KPI (Fill, Attendance, Achievement, Positive Feedback) + ikon & tooltip definisi, grafik lokasi & tren bulanan (akordeon tabel), filter dinamis, dan panel feedback AI dengan tab **`Negatif` \| `Positif`** (tabel dan feedback berpaginasi, 5 per halaman)          |
| `/admin/event/:id/feedback` | Feedback satu event (tombol **Feedback** di Kelola Event): 4 KPI (total, % positif, positif, negatif), tab **`Semua` \| `Negatif` \| `Positif`** (+ `Belum diklasifikasi` bila ada), daftar berpaginasi 10 per halaman, label _Hasil klasifikasi model AI_              |
| `/admin/bantuan`            | Strip 5 langkah alur kerja admin (pintasan langsung ke tiap menu) + akordeon panduan operasional dan definisi rumus metrik dashboard                                                                                                                                    |

### Endpoint API (Kontrak BE v1.2)

Pemetaan endpoint saat `VITE_USE_DUMMY=false`, semua relatif terhadap `VITE_API_URL` (rincian bentuk data di [API.md](API.md), dokumentasi lengkap di Swagger [`/api/v1/docs`](https://javara-events-api-ks6ykc5vqa-et.a.run.app/api/v1/docs)):

| Fitur                | Endpoint                                                                                                                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Login admin          | `POST /auth/login`                                                                                                                                                                         |
| Event peserta        | `GET /events?status=published`, `GET /events/:id`                                                                                                                                          |
| Event admin          | `GET /events`, `POST /events`, `PATCH /events/:id`, `DELETE /events/:id`                                                                                                                   |
| Pendaftaran          | `POST /events/:id/registrations`                                                                                                                                                           |
| Pendaftar & hadir    | `GET /events/:id/registrations`, `GET /events/:id/attendances`, `PATCH /events/:eventId/attendances/:registrationId`                                                                       |
| Chat Tanya Javara    | `POST /chat`                                                                                                                                                                               |
| Generator promosi    | `GET /events/:id/promo-drafts`, `POST /events/:id/promo-drafts/generate`, `PATCH /promo-drafts/:draftId`, `POST /promo-drafts/:draftId/retry-image`, `GET /promo-drafts/:draftId/download` |
| Dashboard & feedback | `GET /dashboard/summary`, `GET /feedbacks`                                                                                                                                                 |
| Feedback per event   | `GET /events/:id/feedbacks`                                                                                                                                                                |

---

## 5. Alasan Desain & Aksesibilitas

Keputusan desain lengkap terdokumentasi di **Dokumen Alasan Desain Javara** dan selaras dengan page `Final UI` di [Figma tim](https://www.figma.com/design/eE2vxG2uXhOYgexw5k3t7d/Javara) (page berawalan `Arsip` hanya riwayat):

- **Palet warna rempah (identitas Javara):** warna utama `#6B3E26` (_Gula Aren_), aksen `#4A6132` (_Andaliman Olive_), sorotan CTA `#9E3B24` (_Cabai Jawa & Fuli_), latar halaman `#FCF9F4` (_Tepung Mocaf_), kartu `#F3E7D8` (_Kelapa Sangrai_), teks utama `#231C18` (_Kluwek Fermentasi_), dan `#B59251` khusus dekorasi/grafik (bukan teks). Warna status (`success`, `warning`, `error`, `info`) hanya dipakai untuk status.
- **Tipografi:** **Lora** (serif) dipakai untuk judul dan angka KPI demi nuansa artisan pangan Nusantara yang hangat; **Plus Jakarta Sans** (sans-serif) dipakai untuk teks isi, formulir, dan tabel demi keterbacaan tinggi di layar kecil.
- **Bahasa & konsistensi UI:** halaman peserta mendukung bilingual **ID / EN** (relevan bagi audiens Javara Kemang), sedangkan Panel Admin dipertahankan dalam Bahasa Indonesia agar selaras dengan istilah operasional tim. Seluruh ikon memakai satu pustaka standar shadcn (`lucide-react`) dan satu kurva transisi halus (`--ease-lembut`).
- **Kontras & aksesibilitas:** seluruh pasangan warna teks memenuhi kontras ≥ 4,5:1 (WCAG AA), target sentuh tombol/kontrol minimal `44px`, setiap input memiliki `<label>` dan teks bantuan, status memuat diumumkan lewat `role="status"` (`KerangkaMuat`), serta seluruh animasi/paralaks otomatis berhenti saat `prefers-reduced-motion` aktif.
- **Responsivitas mobile-first:** dirancang untuk lebar `360px` (ponsel Android standar, termasuk penggunaan admin saat check-in dan ubah event di `Sheet`), `768px` (tablet), dan `1280px` (desktop), dengan state loading (skeleton shimmer), kosong, dan galat di setiap halaman data.

---

## 6. Pengujian & Kualitas Kode

- **Otomatis (CI):** setiap PR dan push ke `main` menjalankan `format:check`, `lint`, `typecheck`, dan `build` ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)). Status terbaru terlihat di badge CI di atas.
- **Manual:** repo ini belum punya test runner. Uji fungsional manual dicatat tim di tab **Test Cases** [spreadsheet catatan pengujian](https://docs.google.com/spreadsheets/d/1b9MVqahWnrUfnUxIDUeOkimH67SAZI-Z/edit?usp=sharing).

---

## 7. Deploy

Deploy ke Firebase Hosting. Konfigurasi SPA rewrite (`** → /index.html`) dan cache header aset Vite tersedia di [firebase.json](firebase.json).

```bash
npm run build
firebase deploy --only hosting
```

Deploy otomatis lewat GitHub Actions (`.github/workflows/`): push ke `main` men-deploy ke kanal `live` (https://asah-a26-cs286.web.app), dan tiap PR dari repo ini mendapat kanal pratinjau. Langkah build membaca `VITE_API_URL` dan `VITE_USE_DUMMY` dari **Secrets** repo (Settings → Secrets and variables → Actions), bukan dari `.env`. `VITE_TELEGRAM_BOT` dibaca dari **Variables** repo (tab di sebelah Secrets) karena username bot bukan rahasia.

---

## 8. Struktur Folder

```text
public/
  mitra/          Logo 8 mitra kolaborasi Javara (sumber & izin: ASET.md)
src/
  components/     Layout, AdminLayout, BahasaProvider, PilihBahasa, EventCard, PosterEvent, PemilihEvent, ChatWidget, Transisi, RequireAuth
  components/ui/  Komponen shadcn/ui bertema Javara (accordion, alert, badge, button, card, chart, field, pagination, progress, select, separator, sheet, skeleton, table, tooltip)
  hooks/          useAsync (pola loading, error, sukses, dan "Coba lagi"), useIndikator, usePaginasi, useParallax
  lib/            Akses data per fitur (events, registrasi, pendaftar, chat, promo, dashboard), api, auth, bahasa, kontrak, gulir, types, utils
  lib/teks/       Kamus teks peserta per bahasa (id.ts, en.ts, eventEn.ts)
  data/           Data dummy (sintetis) untuk mode dummy
  pages/          Halaman peserta dan pages/admin/ untuk panel admin
```

Setiap file di `src/lib/` memilih dummy atau API lewat `VITE_USE_DUMMY`, dan penerjemahan kontrak BE (`snake_case` + `{ success, data }`) dipusatkan di `src/lib/kontrak.ts`. Endpoint daftar BE berpaginasi; `ambilSemuaHalaman()` di `kontrak.ts` mengambil semua halaman lalu tabel dipaginasi di klien.

Dokumen pendamping:

| Berkas                             | Isi                                                                         |
| ---------------------------------- | --------------------------------------------------------------------------- |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Lapisan kode, aliran data dummy/API, rute, sistem desain, keputusan penting |
| [API.md](API.md)                   | Pemetaan bentuk data FE ke kontrak BE v1.2 dan pertanyaan terbuka           |
| [ASET.md](ASET.md)                 | Sumber dan status izin logo mitra serta foto pihak ketiga                   |

---

## 9. Sumber Data, Aset & Lisensi

**Sumber data.** Mode dummy memakai data sintetis di `src/data/dummyEvents.ts`. Mode API (situs live) mengambil data dari `javara-events-api`, yang di-seed dari data sintetis [`javara-events-data`](https://github.com/ASAH-A26-CS286/javara-events-data).

**Aset pihak ketiga.** Logo 8 mitra (`public/mitra/`) dan foto hero (`public/hero-rempah.webp`) bukan buatan tim. Sumber dan izinnya dicatat di [ASET.md](ASET.md); per versi ini semuanya masih berstatus _belum dikonfirmasi_. Logo Javara (`public/logo-javara*.png`) adalah milik Javara dan dipakai untuk keperluan prototipe capstone.

**Library utama.**

| Library                                                                                               | Lisensi    | Dipakai untuk                                |
| ----------------------------------------------------------------------------------------------------- | ---------- | -------------------------------------------- |
| [React](https://github.com/facebook/react), React DOM                                                 | MIT        | Antarmuka                                    |
| [React Router](https://github.com/remix-run/react-router)                                             | MIT        | Routing                                      |
| [Vite](https://github.com/vitejs/vite)                                                                | MIT        | Dev server dan build                         |
| [TypeScript](https://github.com/microsoft/TypeScript)                                                 | Apache-2.0 | Bahasa dan pemeriksaan tipe                  |
| [Tailwind CSS](https://github.com/tailwindlabs/tailwindcss)                                           | MIT        | Styling dan token desain                     |
| [shadcn/ui](https://github.com/shadcn-ui/ui), [Radix UI](https://github.com/radix-ui/primitives)      | MIT        | Komponen dasar (disalin ke `components/ui/`) |
| [class-variance-authority](https://github.com/joe-bell/cva)                                           | Apache-2.0 | Varian komponen                              |
| [clsx](https://github.com/lukeed/clsx), [tailwind-merge](https://github.com/dcastil/tailwind-merge)   | MIT        | Menggabungkan class                          |
| [lucide-react](https://github.com/lucide-icons/lucide)                                                | ISC        | Ikon                                         |
| [Recharts](https://github.com/recharts/recharts)                                                      | MIT        | Grafik dashboard                             |
| [Lenis](https://github.com/darkroomengineering/lenis)                                                 | MIT        | Gulir halus                                  |
| [Axios](https://github.com/axios/axios)                                                               | MIT        | HTTP client                                  |
| [Fontsource](https://github.com/fontsource/font-files): Lora, Plus Jakarta Sans                       | OFL-1.1    | Font                                         |
| [Oxlint](https://github.com/oxc-project/oxc), [Prettier](https://github.com/prettier/prettier)        | MIT        | Lint dan format                              |
| [Husky](https://github.com/typicode/husky), [lint-staged](https://github.com/lint-staged/lint-staged) | MIT        | Git hook pre-commit                          |

---

## 10. Keterbatasan

- Seluruh data event, pendaftaran, kehadiran, dan feedback, baik di mode dummy maupun di database situs live, adalah **data sintetis tim**, bukan data transaksi nyata Javara. Angka dashboard tidak bisa diklaim sebagai performa nyata Javara.
- Konten promosi AI (caption & poster) dan klasifikasi sentimen feedback dihasilkan oleh **model AI** dan ditandai jelas agar wajib ditinjau manusia sebelum dipublikasikan atau dijadikan dasar keputusan.
- Prototipe ini tidak mencakup transaksi pembayaran/penjualan tiket maupun auto-posting langsung ke Instagram.
- Tabel admin dipaginasi di klien: FE mengambil semua halaman dari BE terlebih dahulu. Cukup untuk ratusan baris data prototipe, tetapi perlu paginasi server bila data membesar (lihat pertanyaan terbuka di [API.md](API.md)).
- Pengingat dan feedback lewat Telegram bergantung pada bot dan Cloud Scheduler di `javara-events-api`. Tombol Telegram di web hanya membuka deep-link ke bot, jadi fitur ini baru berfungsi setelah bot diaktifkan di back-end.
- Uji pembaca layar (NVDA/VoiceOver) belum dilakukan; aksesibilitas baru diperiksa lewat kontras warna, label, dan peran ARIA di kode.
