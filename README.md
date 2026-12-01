# Javara Events Web

Front-end web untuk **Javara Event Hub**: pendaftaran event untuk peserta dan panel admin (kelola event, pendaftar & kehadiran, generator promosi AI, dashboard performa & feedback). Bagian dari capstone Asah 2026 (Dicoding × GoTo, Tim **A26-CS286**) bertema digitalisasi UMKM dengan use case **Javara**. Cakupan WBS area **2 (Desain UI/UX)** dan **3 (Front-End)**.

## Teknologi

- **Core:** Vite 8, React 19, TypeScript, React Router v7
- **Styling & UI:** Tailwind CSS v4 (token desain di `src/index.css`), komponen **shadcn/ui** berbasis Radix UI (`Button`, `Badge`, `Alert`, `Field`, `Skeleton`, `Card`, `Chart`, `Select`, `Tooltip`, `Progress`, `Table`, `Separator`), `class-variance-authority`, `lucide-react`
- **Visualisasi & Interaksi:** Recharts (grafik dashboard), Lenis (gulir halus)
- **Tipografi:** Fontsource Variable — **Lora** (judul & angka metrik) dan **Plus Jakarta Sans** (isi)
- **HTTP & Kualitas Kode:** Axios, Oxlint

## Menjalankan

Prasyarat: **Node.js 20** atau lebih baru.

```bash
npm install
cp .env.example .env
npm run dev      # http://localhost:5173
npm run build    # cek tipe (tsc -b) + build produksi ke dist/
npm run lint     # pemeriksaan statis dengan Oxlint
npm run preview  # pratinjau hasil build produksi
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

## Akun Admin (Mode Dummy)

- **Email:** `admin@javara.co.id`
- **Kata sandi:** `javara2026`

Pada mode API (`VITE_USE_DUMMY=false`), login memanggil `POST /auth/login` dan token disimpan di `sessionStorage` (`javara_admin_token`) lalu dikirim sebagai `Authorization: Bearer`. Jika endpoint admin membalas `401` (token kedaluwarsa), sesi otomatis dihapus dan pengguna diarahkan kembali ke `/admin/login`.

## Halaman

| Alamat              | Isi                                                                                                                                             |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                 | Beranda satu halaman (Hero, daftar event aktif + filter tema, alur pendaftaran, manfaat, kolaborator, kutipan, FAQ, widget chat _Tanya Javara_) |
| `/event/:id`        | Detail event, sisa kuota, tab Tentang/Agenda/Kolaborator, salin/bagikan tautan, widget chat                                                     |
| `/event/:id/daftar` | Form pendaftaran + validasi + opsi pengingat & feedback Telegram                                                                                |
| `/event/:id/sukses` | Konfirmasi, kode pendaftaran, deep link penautan Telegram, tautan tanya lewat Telegram                                                          |
| `/#faq`             | FAQ peserta (`/bantuan` otomatis dialihkan ke sini)                                                                                             |
| `/admin/login`      | Halaman masuk admin                                                                                                                             |
| `/admin`            | Kelola event (buat, ubah, hapus dengan proteksi event berpendaftar)                                                                             |
| `/admin/pendaftar`  | Daftar pendaftar, status penautan Telegram, pencarian, dan tandai hadir                                                                         |
| `/admin/promosi`    | Generator promosi AI (pratinjau poster 4:5 & 9:16, sunting caption, generate ulang, salin, unduh PNG)                                           |
| `/admin/dashboard`  | KPI performa (Fill, Attendance, Achievement, Positive Feedback), grafik lokasi & tren bulanan, filter dinamis, panel feedback AI                |
| `/admin/bantuan`    | Panduan alur admin dan definisi metrik dashboard                                                                                                |

## Struktur Kode

```text
src/
  components/     Layout, AdminLayout, EventCard, PosterEvent, ChatWidget, Transisi, RequireAuth
  components/ui/  Komponen shadcn/ui bertema Javara (button, badge, alert, field, skeleton, card, chart, select, tooltip, progress, table, separator)
  hooks/          useAsync (pola loading, error, sukses, dan "Coba lagi")
  lib/            Akses data per fitur (events, registrasi, pendaftar, chat, promo, dashboard), api, auth, kontrak, gulir, types, utils
  data/           Data dummy (synthetic) untuk pengembangan sebelum integrasi API penuh
  pages/          Halaman peserta dan pages/admin/ untuk panel admin
```

Setiap file di `src/lib/` memilih dummy atau API lewat `VITE_USE_DUMMY`, dan penerjemahan kontrak BE (`snake_case` + `{ success, data }`) dipusatkan di `src/lib/kontrak.ts`. Rincian lapisan kode ada di [ARCHITECTURE.md](ARCHITECTURE.md), sedangkan kontrak request/response dan asumsi pemetaan ada di [API.md](API.md).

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

## Alasan Desain & Aksesibilitas

Keputusan desain lengkap terdokumentasi di **Dokumen Alasan Desain Javara (WBS 2.1.3)** dan selaras dengan page `Final UI` di Figma tim:

- **Palet warna rempah (identitas Javara):** warna utama `#6B3E26` (_Gula Aren_), aksen `#4A6132` (_Andaliman Olive_), sorotan CTA `#9E3B24` (_Cabai Jawa & Fuli_), latar halaman `#FCF9F4` (_Tepung Mocaf_), kartu `#F3E7D8` (_Kelapa Sangrai_), teks utama `#231C18` (_Kluwek Fermentasi_), dan `#B59251` khusus dekorasi/grafik (bukan teks). Warna status (`success`, `warning`, `error`, `info`) hanya dipakai untuk status.
- **Tipografi:** **Lora** (serif) dipakai untuk judul dan angka KPI demi nuansa artisan pangan Nusantara yang hangat; **Plus Jakarta Sans** (sans-serif) dipakai untuk teks isi, formulir, dan tabel demi keterbacaan tinggi di layar kecil.
- **Kontras & aksesibilitas:** seluruh pasangan warna teks memenuhi kontras ≥ 4,5:1 (WCAG AA), target sentuh tombol/kontrol minimal `44px`, setiap input memiliki `<label>` dan teks bantuan, status memuat diumumkan lewat `role="status"` (`KerangkaMuat`), serta seluruh animasi otomatis berhenti saat `prefers-reduced-motion` aktif.
- **Responsivitas mobile-first:** disusun untuk lebar `360px` (default ponsel, termasuk penggunaan admin saat check-in), `768px` (tablet), dan `1280px` (desktop), dengan state loading (skeleton shimmer), kosong, dan galat di setiap halaman data.

## Catatan & Keterbatasan

- Seluruh angka dashboard pada mode prototipe berasal dari **data synthetic**, bukan data transaksi nyata Javara.
- Konten promosi dan klasifikasi sentimen feedback dihasilkan oleh **AI** dan ditandai agar wajib ditinjau manusia.
- Widget chat dan seluruh halaman admin masih menunggu uji aksesibilitas pembaca layar dan uji end-to-end dengan API back-end sungguhan.
