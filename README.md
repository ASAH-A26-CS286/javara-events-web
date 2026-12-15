# Javara Events Web

Front-end web untuk **Javara Event Hub**: pendaftaran event untuk peserta (bilingual **ID / EN**) dan panel admin (kelola event, pendaftar & kehadiran, generator promosi AI, dashboard performa & feedback, serta panduan admin). Bagian dari capstone Asah 2026 (Dicoding × GoTo, Tim **A26-CS286**) bertema digitalisasi UMKM dengan use case **Javara**. Cakupan WBS area **2 (Desain UI/UX)**, **3 (Front-End)**, **10.1.1 / 10.1.3 (Integrasi FE ↔ BE)**, dan **12.1.2 (Dokumentasi Web)**.

## Panduan Pengguna

- [Panduan Pendaftaran Peserta](docs/panduan-peserta.md): mencari event, Tanya Javara, mendaftar, menautkan Telegram, feedback, dan `/stop`
- [Panduan Pengoperasian Admin](docs/panduan-admin.md): login, membuat event, generator promosi AI, check-in, dan membaca dashboard

## Teknologi

- **Core:** Vite 8, React 19, TypeScript (`strict: true`), React Router v7
- **Styling & UI:** Tailwind CSS v4 (token desain di `src/index.css`), komponen **shadcn/ui** berbasis Radix UI (`Button`, `Badge`, `Alert`, `Field`, `Skeleton`, `Card`, `Chart`, `Select`, `Sheet`, `Accordion`, `Tooltip`, `Progress`, `Table`, `Separator`), `class-variance-authority`, ikon standar **`lucide-react`**
- **Visualisasi & Interaksi:** Recharts (grafik dashboard), Lenis (gulir halus), efek paralaks & _micro 3D tilt_ yang menghormati `prefers-reduced-motion`
- **Tipografi:** Fontsource Variable: **Lora** (judul & angka metrik) dan **Plus Jakarta Sans** (isi, formulir, tabel)
- **HTTP & Kualitas Kode:** Axios, Oxlint, Prettier (`prettier-plugin-tailwindcss`), Husky + `lint-staged` (otomatis menjalankan `oxlint --fix`, `prettier --write`, dan `tsc -b` saat commit)

## Instalasi & Menjalankan

Prasyarat: **Node.js 20** atau lebih baru.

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

| Variabel            | Fungsi                                                                          |
| ------------------- | ------------------------------------------------------------------------------- |
| `VITE_API_URL`      | Alamat dasar API back-end, contoh `http://localhost:3000/api/v1`                |
| `VITE_USE_DUMMY`    | `true` (default) memakai data dummy di memori; `false` memanggil API back-end   |
| `VITE_TELEGRAM_BOT` | Username bot Telegram tanpa `@`, dipakai tombol penautan dan tanya via Telegram |

Data dummy hanya hidup di memori, sehingga kembali ke kondisi awal saat halaman dimuat ulang.

### Deploy (Firebase Hosting)

Konfigurasi SPA rewrite (`** → /index.html`) dan cache header aset Vite tersedia di [firebase.json](firebase.json).

```bash
npm run build
firebase deploy --only hosting
```

Deploy otomatis lewat GitHub Actions (`.github/workflows/`): push ke `main` men-deploy ke kanal `live`, dan tiap PR dari repo ini mendapat kanal pratinjau. Langkah build membaca `VITE_API_URL` dan `VITE_USE_DUMMY` dari **Secrets** repo (Settings → Secrets and variables → Actions), bukan dari `.env`. `VITE_TELEGRAM_BOT` dibaca dari **Variables** repo (tab di sebelah Secrets) karena username bot bukan rahasia; bila variabel itu belum dibuat, build memakai nilai bawaan `JavaraEventBot`.

## Akun Admin (Mode Dummy)

Panel admin tidak ditaut dari halaman peserta. Buka `/admin/login` langsung (mis. `http://localhost:5173/admin/login`).

- **Email:** `admin@javara.co.id`
- **Kata sandi:** `javara2026` _(tersedia tombol isi cepat akun demo pada mode dummy)_

Pada mode API (`VITE_USE_DUMMY=false`), login memanggil `POST /auth/login` dan token disimpan di `sessionStorage` (`javara_admin_token`) lalu dikirim sebagai `Authorization: Bearer`. Jika endpoint admin membalas `401` (token kedaluwarsa), sesi otomatis dihapus dan pengguna diarahkan kembali ke `/admin/login` dengan pemberitahuan sesi berakhir.

## Halaman & Fitur Utama

### Halaman Peserta (Bilingual `ID | EN`)

| Alamat              | Isi                                                                                                                                                                                                                         |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                 | Beranda satu halaman: floating navbar 3 fase + scroll-spy + pengalih bahasa `ID \| EN`, hero paralaks, daftar event aktif + filter tema, alur daftar, galeri 8 mitra kolaborasi Javara, FAQ, dan widget chat _Tanya Javara_ |
| `/event/:id`        | Detail event, sisa kuota, tab Tentang/Agenda/Kolaborator berindikator meluncur, salin/bagikan tautan, bar daftar mobile, dan widget chat dengan konteks event                                                               |
| `/event/:id/daftar` | Form pendaftaran 2 kolom (kartu putih shadcn + kartu ringkasan event sticky), penanda 2 langkah, validasi per kolom + auto-scroll galat, dan kartu opt-in pengingat & feedback Telegram (`WBS 3.2.4`)                       |
| `/event/:id/sukses` | Kartu tiket digital (_check-in pass_) dengan tombol **Salin Kode**, kartu aktivasi pengingat Telegram deep-link (`WBS 3.2.5`), serta tautan _Tanya lewat Telegram_                                                          |
| `/#faq`             | FAQ peserta (`/bantuan` otomatis dialihkan ke sini)                                                                                                                                                                         |

### Panel Admin (Bahasa Indonesia sesuai WBS)

| Alamat             | Isi                                                                                                                                                                                                              |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/admin/login`     | Halaman masuk split-screen dengan panel editorial Javara, ikon input, tombol tampilkan/sembunyikan kata sandi, dan pintasan akun demo (khusus mode dummy)                                                        |
| `/admin`           | Kerangka _Inset Sidebar_ (`sidebar-08`), 4 KPI, filter status + pencarian, tabel & kartu mobile, form buat/ubah event di slide-over **Sheet** (dropdown shadcn, panduan proaktif _Set ke Draft_), deep-link aksi |
| `/admin/pendaftar` | Pemilih event shadcn (`?event=<id>`), 4 KPI + live progress kehadiran, filter _Semua / Belum Hadir / Sudah Hadir_, check-in ramah HP 360px, dan **ekspor daftar hadir CSV 1-klik**                               |
| `/admin/promosi`   | Studio Generator Promosi AI (`?event=<id>`), alert wajib _"Draft AI: wajib ditinjau"_, poster 4:5 & 9:16 (_micro 3D tilt_ + modal **Lightbox**), sunting caption + progress bar `0/2.200`, salin & unduh PNG     |
| `/admin/dashboard` | 4 KPI (Fill, Attendance, Achievement, Positive Feedback) + ikon & tooltip definisi, grafik lokasi & tren bulanan (akordeon tabel), filter dinamis, dan panel feedback AI dengan tab **`Negatif` \| `Positif`**   |
| `/admin/bantuan`   | Strip 4 langkah alur kerja cepat (pintasan langsung ke tiap menu admin) + akordeon panduan operasional dan definisi rumus metrik dashboard                                                                       |

## Struktur Kode

```text
public/
  mitra/          Logo resmi 8 mitra kolaborasi Javara
src/
  components/     Layout, AdminLayout, BahasaProvider, PilihBahasa, EventCard, PosterEvent, ChatWidget, Transisi, RequireAuth
  components/ui/  Komponen shadcn/ui bertema Javara (accordion, alert, badge, button, card, chart, field, progress, select, separator, sheet, skeleton, table, tooltip)
  hooks/          useAsync (pola loading, error, sukses, dan "Coba lagi"), useParallax
  lib/            Akses data per fitur (events, registrasi, pendaftar, chat, promo, dashboard), api, auth, bahasa, kontrak, gulir, types, utils
  data/           Data dummy (synthetic) untuk pengembangan sebelum integrasi API penuh
  pages/          Halaman peserta dan pages/admin/ untuk panel admin
```

Setiap file di `src/lib/` memilih dummy atau API lewat `VITE_USE_DUMMY`, dan penerjemahan kontrak BE (`snake_case` + `{ success, data }`) dipusatkan di `src/lib/kontrak.ts`. Rincian lapisan kode ada di [ARCHITECTURE.md](ARCHITECTURE.md), kontrak request/response di [API.md](API.md), dan panduan uji UI manual di [QA-CHECKLIST.md](QA-CHECKLIST.md).

## Endpoint API (Kontrak BE v1.1-draft)

Pemetaan endpoint saat `VITE_USE_DUMMY=false` (selengkapnya di [API.md](API.md)):

| Fitur                | Endpoint                                                                              |
| -------------------- | ------------------------------------------------------------------------------------- |
| Login admin          | `POST /auth/login`                                                                    |
| Event peserta        | `GET /events?status=published`, `GET /events/:id`                                     |
| Event admin          | `GET /events`, `POST /events`, `PATCH /events/:id`, `DELETE /events/:id`              |
| Pendaftaran          | `POST /events/:id/registrations`                                                      |
| Pendaftar & hadir    | `GET /events/:id/registrations`, `PATCH /events/:eventId/attendances/:registrationId` |
| Chat Tanya Javara    | `POST /chat`                                                                          |
| Generator promosi    | `POST /events/:id/promo-drafts/generate`, `POST /promo-drafts/:draftId/retry-image`   |
| Dashboard & feedback | `GET /dashboard/summary`, `GET /feedbacks`                                            |

## Alasan Desain & Aksesibilitas (WBS 2.1.3 & 12.1.2)

Keputusan desain lengkap terdokumentasi di **Dokumen Alasan Desain Javara (WBS 2.1.3)** dan selaras dengan `Final UI` di Figma tim:

- **Palet warna rempah (identitas Javara):** warna utama `#6B3E26` (_Gula Aren_), aksen `#4A6132` (_Andaliman Olive_), sorotan CTA `#9E3B24` (_Cabai Jawa & Fuli_), latar halaman `#FCF9F4` (_Tepung Mocaf_), kartu `#F3E7D8` (_Kelapa Sangrai_), teks utama `#231C18` (_Kluwek Fermentasi_), dan `#B59251` khusus dekorasi/grafik (bukan teks). Warna status (`success`, `warning`, `error`, `info`) hanya dipakai untuk status.
- **Tipografi:** **Lora** (serif) dipakai untuk judul dan angka KPI demi nuansa artisan pangan Nusantara yang hangat; **Plus Jakarta Sans** (sans-serif) dipakai untuk teks isi, formulir, dan tabel demi keterbacaan tinggi di layar kecil.
- **Bahasa & konsistensi UI:** halaman peserta mendukung bilingual **ID / EN** (relevan bagi audiens Javara Kemang), sedangkan Panel Admin dipertahankan dalam Bahasa Indonesia agar selaras dengan istilah operasional WBS. Seluruh ikon memakai satu pustaka standar shadcn (`lucide-react`) dan satu kurva transisi halus (`--ease-lembut`).
- **Kontras & aksesibilitas:** seluruh pasangan warna teks memenuhi kontras ≥ 4,5:1 (WCAG AA), target sentuh tombol/kontrol minimal `44px`, setiap input memiliki `<label>` dan teks bantuan, status memuat diumumkan lewat `role="status"` (`KerangkaMuat`), serta seluruh animasi/paralaks otomatis berhenti saat `prefers-reduced-motion` aktif.
- **Responsivitas mobile-first:** diuji untuk lebar `360px` (ponsel Android standar, termasuk penggunaan admin saat check-in dan ubah event di `Sheet`), `768px` (tablet), dan `1280px` (desktop), dengan state loading (skeleton shimmer), kosong, dan galat di setiap halaman data.

## Catatan & Keterbatasan (WBS 12.2.3)

- Seluruh angka event, pendaftar, kehadiran, dan feedback pada mode prototipe berasal dari **data synthetic tim**, bukan data transaksi nyata Javara.
- Konten promosi AI (caption & poster) dan klasifikasi sentimen feedback dihasilkan oleh **model AI** dan ditandai jelas agar wajib ditinjau manusia sebelum dipublikasikan atau dijadikan dasar keputusan.
- Prototipe ini tidak mencakup transaksi pembayaran/penjualan tiket maupun auto-posting langsung ke Instagram.
- Pengujian end-to-end dengan API back-end sungguhan (`VITE_USE_DUMMY=false`), skenario timeout layanan AI/SLM, serta uji pembaca layar (NVDA/VoiceOver) dijadwalkan pada tahap integrasi & uji sistem (M3–M4).
