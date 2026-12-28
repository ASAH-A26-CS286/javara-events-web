# Arsitektur Javara Events Web

Dokumen ini menjelaskan bagaimana front-end tersusun: lapisan, aliran data, rute, sistem desain, dan keputusan penting beserta alasannya. Untuk cara menjalankan dan daftar halaman, lihat [README.md](README.md). Untuk aturan kerja sehari-hari, lihat [CLAUDE.md](CLAUDE.md).

## Gambaran besar

Aplikasi satu halaman (SPA) tanpa server sendiri. Semua data lewat REST API back-end (dikerjakan anggota tim lain); selama API belum siap, data diambil dari dummy di memori.

```
Browser
  └─ React SPA (Vite)
       ├─ pages/        layar (peserta dan admin)
       ├─ components/   komponen bersama + ui/ (dasar bergaya shadcn)
       ├─ hooks/        useAsync, usePaginasi
       └─ lib/          satu file per fitur ──► dummy (src/data) ATAU API back-end
                                                  │
                                       Axios (src/lib/api.ts) ──► /api/v1/*
```

| Lapisan        | Folder               | Tugas                                             | Boleh bergantung pada    |
| -------------- | -------------------- | ------------------------------------------------- | ------------------------ |
| Halaman        | `src/pages/`         | Susun layar, atur state loading/error/sukses      | components, hooks, lib   |
| Komponen       | `src/components/`    | Tampilan yang dipakai ulang                       | ui, lib/utils, lib/types |
| Komponen dasar | `src/components/ui/` | Button, Badge, Alert, Field, Skeleton             | lib/utils saja           |
| Hook           | `src/hooks/`         | Pola asinkron bersama                             | lib/api                  |
| Akses data     | `src/lib/*`          | Pilih dummy atau API, ubah galat jadi pesan ramah | api, data, types         |
| Teks (i18n)    | `src/lib/teks/`      | Kamus teks peserta per bahasa (ID, EN)            | types (tipe saja)        |
| Data dummy     | `src/data/`          | Data contoh di memori                             | types                    |

Aturan arah: halaman tidak memanggil Axios langsung, dan `lib/` tidak mengimpor komponen. Alias impor `@/` mengarah ke `src/`.

## Teknologi

Vite 8, React 19, TypeScript, React Router v7, Tailwind CSS v4 (token di `@theme`), Axios, Radix Slot, class-variance-authority, lucide-react, Lenis (gulir halus), font Lora dan Plus Jakarta Sans lewat Fontsource, Oxlint. Tidak ada test runner; pengecekan manual di lebar 360 dan 1280 px.

## Aliran data

Setiap fitur punya satu file di `src/lib/` yang menyembunyikan sumber data dari halaman.

```
Halaman ──useAsync(fn)──► lib/events.ts ──┬─ VITE_USE_DUMMY ≠ "false" ─► src/data/dummyEvents.ts (+ tunda 400–800 ms)
                                           └─ "false" ────────────────► api.get('/events') ─► BE
```

- `VITE_USE_DUMMY` bernilai `true` secara default. Data dummy hanya hidup di memori dan kembali awal saat halaman dimuat ulang.
- Jeda buatan pada dummy membuat state loading dan skeleton benar-benar terlihat, sehingga tampilan sama seperti saat memakai API.
- `useAsync` mengembalikan `{ state, ulangi }` dengan tiga status: `loading`, `error` (pesan ramah dari `pesanGalat`), `success`. Setiap halaman yang mengambil data wajib menangani ketiganya, termasuk tombol "Coba lagi".
- `src/lib/api.ts` membuat instance Axios (timeout 15 detik), menyisipkan `Authorization: Bearer` bila token admin ada, dan menerjemahkan galat jaringan, timeout, dan pesan server.
- Tipe dan helper domain ada di `src/lib/types.ts` (`EventData`, `sisaKuota`, `labelKuota`, `formatTanggal`, `temaEvent`, `inisial`). Pakai ulang, jangan tulis ulang.

### Kontrak API yang dipanggil FE

| Fitur               | Metode dan alamat                                                          | File                |
| ------------------- | -------------------------------------------------------------------------- | ------------------- |
| Daftar event publik | `GET /events`                                                              | `lib/events.ts`     |
| Detail event        | `GET /events/:id`                                                          | `lib/events.ts`     |
| Daftar event admin  | `GET /admin/events`                                                        | `lib/events.ts`     |
| Buat / ubah event   | `POST /events`, `PUT /events/:id`                                          | `lib/events.ts`     |
| Hapus event         | `DELETE /events/:id`                                                       | `lib/events.ts`     |
| Daftar pendaftar    | `GET /events/:id/registrations`                                            | `lib/pendaftar.ts`  |
| Tandai hadir        | `PATCH /registrations/:id/attendance`                                      | `lib/pendaftar.ts`  |
| Daftar ke event     | `POST /events/:id/registrations`                                           | `lib/registrasi.ts` |
| Chat Tanya Javara   | `POST /chat` (timeout 30 detik)                                            | `lib/chat.ts`       |
| Generator promosi   | `POST /events/:id/promo`, `POST /promo/:draftId/images` (timeout 60 detik) | `lib/promo.ts`      |
| Dashboard           | `GET /dashboard/events`, `GET /dashboard/feedback`                         | `lib/dashboard.ts`  |
| Feedback per event  | `GET /events/:id/feedbacks`                                                | `lib/dashboard.ts`  |
| Login admin         | `POST /auth/login`                                                         | `lib/auth.tsx`      |

Semua alamat berada di bawah `VITE_API_URL` (contoh `http://localhost:3000/api/v1`). Bentuk request dan response lengkap serta aturan galat ada di [API.md](API.md). Mengganti ke API sungguhan berarti mengatur `VITE_USE_DUMMY=false` lalu mencocokkan bentuk data dengan tipe di tiap file `lib/`.

## Rute dan layout

Semua rute didaftarkan di `src/App.tsx`. Ada dua kerangka layout, dan keduanya membungkus isinya dengan `HalamanTransisi`.

```
BrowserRouter
 └─ AuthProvider
     ├─ Layout (navbar, footer)                 ← peserta
     │    /                 EventList (Beranda: Event, Tentang, FAQ, satu halaman gulir)
     │    /event/:id        EventDetail
     │    /event/:id/daftar Pendaftaran
     │    /event/:id/sukses Sukses
     │    /bantuan          → dialihkan ke /#faq
     │    *                 NotFound
     ├─ /admin/login        Login (tanpa layout)
     └─ /admin              RequireAuth ► AdminLayout (sidebar)
          index             KelolaEvent
          pendaftar · promosi · dashboard · bantuan
          event/:id/feedback  FeedbackEvent (dari tombol Feedback di Kelola Event)
```

- **Autentikasi admin:** `AuthProvider` menyimpan token lewat `lib/sesi.ts` (kunci `javara_admin_token`): di `sessionStorage` secara bawaan, sehingga sesi hilang saat tab ditutup, atau di `localStorage` bila admin mencentang **Ingat saya**, sehingga sesi bertahan sampai token kedaluwarsa (7 hari) dan dipakai bersama antar tab. `RequireAuth` mengalihkan ke `/admin/login` bila token kosong. Mode dummy menerima satu akun tetap (lihat README); autentikasi sungguhan ada di back-end.
- **Beranda satu halaman:** menu Event, Tentang, dan FAQ adalah anchor (`/#event`, `/#tentang`, `/#faq`). Halaman Bantuan peserta dihapus karena isinya sama dengan FAQ.
- **Panel admin** tidak ditaut dari mana pun di sisi peserta (navbar maupun footer); masuk dengan membuka `/admin/login` langsung.

## Sistem desain

- **Token:** semua warna, font, radius, dan breakpoint hidup di blok `@theme` pada `src/index.css`, disalin dari variable collection Color di Figma (`color/primary` menjadi `--color-primary`). Pakai class token (`bg-primary`, `text-text-secondary`), bukan hex mentah.
- **Komponen dasar** di `components/ui/` memakai class-variance-authority. `Button` punya empat gaya (primary, secondary, highlight, destructive), dua ukuran, dan state `loading`. `Skeleton` dengan `KerangkaBaris` dan `KerangkaMuat` untuk keadaan memuat. `Paginasi` (`pagination.tsx`) dipasangkan dengan hook `usePaginasi` untuk daftar panjang di memori: kembali ke halaman 1 saat daftar berubah (filter/tab), nomor halaman disembunyikan di wadah sempit lewat container query, dan tombol ujung memakai `aria-disabled` agar fokus keyboard tidak hilang. Dipakai di Panel Feedback Dashboard, tabel Kelola Event, dan tabel Pendaftar; Kelola Event dan Pendaftar memberi `kunciReset` (filter dan cari) supaya simpan, hapus, atau check-in tidak mengembalikan ke halaman 1. Data dari BE yang berpaginasi diambil utuh lewat `ambilSemuaHalaman()` di `lib/kontrak.ts` (rincian di `API.md` bagian Aturan umum). Setelah pindah halaman, `gulirBilaTerlewat()` di `lib/gulir.ts` menggulir ke awal daftar hanya bila awalnya sudah keluar layar.
- **Breakpoint:** mobile-first 360 (default), 768 (`md`), 1280 (`xl`). Target sentuh minimal 44 px.
- **Sumber desain:** page `Final UI` di Figma. Kode dan Figma harus selaras; rujukannya ada di Dokumen Alasan Desain.

### Gerak dan transisi

| Bagian              | Berkas                       | Cara kerja                                                                                                                                                      |
| ------------------- | ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Gulir halus         | `lib/gulir.ts`               | Lenis dinyalakan sekali oleh `HalamanTransisi`; mati bila "kurangi gerakan" aktif. `gulirKe()` dipakai untuk semua gulir terprogram.                            |
| Transisi halaman    | `components/Transisi.tsx`    | Pembungkus `key={pathname}` memutar `animate-halaman` tiap pindah rute, mereset posisi gulir ke atas, dan menggulir ke hash bila ada.                           |
| Muncul saat digulir | `Transisi.tsx` + `index.css` | Elemen berisi `data-muncul` diberi `data-tampil` oleh IntersectionObserver; jeda bertingkat lewat `jeda(i)` di `lib/utils.ts`.                                  |
| Hover kartu         | `index.css`                  | Utility `kartu-angkat` (kartu bisa diklik, naik 4 px) dan `kartu-sorot` (kartu informasi, hanya border dan bayangan). Hover hanya aktif di perangkat ber-hover. |
| Skeleton            | `index.css` (`.kerangka`)    | Kilau `kilau` 1,4 detik; berhenti saat kurangi gerakan.                                                                                                         |

Semua animasi memakai satu kurva `--ease-lembut` dan dimatikan lewat `prefers-reduced-motion`.

## Keputusan penting

| Keputusan                                             | Alasan                                                                                     | Konsekuensi                                                                                                     |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| Dummy dan API di balik `lib/*`                        | FE bisa selesai sebelum BE siap                                                            | Bentuk data dummy harus mengikuti kontrak API                                                                   |
| Pola `useAsync` seragam                               | Syarat UX: tiap aksi punya loading, sukses, gagal                                          | Halaman baru wajib menangani tiga status                                                                        |
| Token di sessionStorage, localStorage bila Ingat saya | Sederhana untuk prototipe; sesi panjang hanya bila admin memilihnya                        | Bukan pengaman produksi (terbaca JavaScript); ganti bila BE memakai cookie httpOnly                             |
| Tema event diturunkan dari judul (`temaEvent`)        | Admin tidak perlu mengisi kolom tema                                                       | Judul baru bisa jatuh ke tema "Pangan"; tambahkan aturan di `types.ts` bila perlu                               |
| Beranda satu halaman                                  | Pola situs event rujukan, navigasi tanpa pindah halaman                                    | Hash dan tinggi halaman bisa berubah saat data dimuat, jadi `HalamanTransisi` mengoreksi gulir selama 1,5 detik |
| Animasi masuk halaman memakai `top`, bukan transform  | Transform pada pembungkus membuat elemen `fixed` (tombol chat, bilah Daftar) ikut bergeser | Jangan mengganti `halaman-masuk` dengan `translate`                                                             |
| Poster event gradien buatan sendiri                   | Foto asli belum ada                                                                        | Ganti `PosterEvent` saat foto tersedia                                                                          |

## Menambah hal baru

**Halaman:** buat file di `src/pages/`, daftarkan rute di `App.tsx` di bawah layout yang sesuai, ambil data lewat `lib/` dengan `useAsync`, dan sediakan skeleton, tampilan galat dengan "Coba lagi", serta keadaan kosong.

**Fitur data:** buat `src/lib/<fitur>.ts` dengan dua cabang (dummy dan API) yang mengembalikan tipe yang sama, lalu tambahkan baris di tabel kontrak di atas.

**Teks dua bahasa (sisi peserta):** jangan menulis `bahasa === 'en' ? ... : ...` di komponen. Tambahkan kunci di `src/lib/teks/id.ts` (acuan bentuk) dan `en.ts`; build gagal bila salah satu kamus kurang kunci. Komponen membaca lewat `const t = useTeks()` dari `lib/bahasa.ts`, file `lib/` di luar React lewat `ambilTeks(bahasa)` dari `lib/teks`. Teks berparameter ditulis sebagai fungsi (`t.detail.kursiTerisi(terdaftar, kuota)`), locale tanggal ada di `t.meta.lokal`. Terjemahan isi event dummy ada di `lib/teks/eventEn.ts` dan dipakai `terjemahEvent()`. Menambah bahasa: buat `xx.ts` bertipe `Teks`, daftarkan di `kamus` pada `lib/teks/index.ts`, dan beri nama di `namaBahasa`. Panel admin masih berbahasa Indonesia saja dan belum memakai kamus.

**Komponen UI:** letakkan di `components/ui/` bila dasar (tanpa logika domain), di `components/` bila membawa tipe domain. Pakai token, jangan hex.

## Yang belum dikerjakan

- Integrasi API back-end (atur `VITE_USE_DUMMY=false`, cocokkan kontrak).
- Beranda: bagian kutipan, sponsor atau mitra, dan form kerja sama.
- Foto event asli untuk menggantikan poster gradien.
- Tes otomatis; saat ini hanya pengecekan manual.
