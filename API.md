# Kontrak API Javara Events Web

Dokumen ini menyatukan apa yang **dikirim dan diharapkan** front-end dari back-end. Isinya diambil langsung dari kode di `src/lib/*` (tipe TypeScript dan perilaku data dummy), jadi bagian "Perilaku yang diharapkan" adalah perilaku dummy yang FE sudah tangani, bukan keputusan final. Bila BE berbeda, sepakati lalu ubah dokumen ini dan file `lib/` yang bersangkutan bersamaan. Gambaran lapisan kode ada di [ARCHITECTURE.md](ARCHITECTURE.md).

## Status pemetaan ke kontrak BE v1.2 (8 Des 2026)

Bentuk data di bagian detail di bawah adalah bentuk **di dalam FE**. Saat `VITE_USE_DUMMY=false`, `src/lib/kontrak.ts` dan modul `src/lib/*` menerjemahkannya langsung ke kontrak BE v1.2 (`api-contract.md` + OpenAPI `javara-events-api` PR #18, #20, #21, #22 & kesepakatan endpoint agregasi dashboard): nama field `snake_case`, bungkus `{ success, data }`, dan galat `{ error: { code, message } }`.

| Hal                  | Di dalam FE (`src/lib/*`)                                                                          | Di kontrak BE v1.2 (`/api/v1/...`)                                                                                                                                                                                 |
| -------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Login admin          | `token` di `sessionStorage`, atau `localStorage` bila Ingat saya                                   | `POST /auth/login` → `data.access_token` (`Bearer`), semua endpoint admin dilindungi `requireAdminAuth`                                                                                                            |
| Tema event           | 5 enum baku `Tema` (`shop`, `eat`, `learn`, `artisan_collab`, `workshop_tasting`)                  | `theme` wajib pakai 5 enum v1.2; `collaborator` & `description` boleh `null`; `agenda` tidak dikirim ke BE                                                                                                         |
| Daftar event publik  | `GET /events` (`status: 'aktif'`)                                                                  | `GET /events?status=published` + `registrations_count` (PR #22)                                                                                                                                                    |
| Kelola event admin   | `adminDaftarEvents` / `adminSimpanEvent`                                                           | `GET /events`, `POST /events`, `PATCH /events/:eventId`, `DELETE /events/:eventId`                                                                                                                                 |
| Pendaftaran peserta  | `{ nama, kontak, telegram }` → `{ kode, telegramLink }`                                            | `POST /events/:eventId/registrations` body `{ user_name, user_contact, telegram_opt_in }` → `telegram_deep_link` (PR #18)                                                                                          |
| Pendaftar & hadir    | `ambilPendaftar` + `tandaiHadir`                                                                   | `Promise.all` `GET /events/:eventId/registrations` (`telegram_linked`) + `GET /events/:eventId/attendances`; `PATCH /events/:eventId/attendances/:registrationId` body `{ is_attended }`                           |
| Chat web             | `kirimPesan` (`sesiId` UUID v4)                                                                    | `POST /chat` body `{ message, session_id, event_id? }` (PR #20), timeout 35 detik                                                                                                                                  |
| Generator promosi AI | `ambilDraftTerbaru`, `generatePromo`, `simpanCaptionPromo`, `ulangiGambar`, `segarkanTautanGambar` | `GET/POST /events/:eventId/promo-drafts(/generate)`, `PATCH /promo-drafts/:draftId`, `GET /promo-drafts/:draftId/download?ratio=4:5\|9:16`, `POST /promo-drafts/:draftId/retry-image`                              |
| Dashboard & feedback | `ambilDashboard` (`BarisEvent`, `Feedback`)                                                        | `GET /dashboard/summary` (`events[]`: `id`, `total_registrations`, `total_attendances`, `collaborator`, `status`, kecualikan `draft`/`cancelled`) + `GET /feedbacks` (`sentiment`: `"positive"\|"negative"\|null`) |
| Feedback per event   | `ambilFeedbackEvent` (`FeedbackEvent`)                                                             | `GET /events/:eventId/feedbacks?page&limit&sentiment=positive\|negative\|unclassified` → `{ items, summary, pagination }`; `404 EVENT_NOT_FOUND` bila event tidak ada                                              |

Status event: `published` dan `ongoing` tampil sebagai `aktif` (`ongoing` dipertahankan bila tidak diubah ke `draft`); `draft`, `completed`, dan `cancelled` tampil sebagai `draft` di katalog. Feedback dengan `sentiment: null` (`unclassified`) dibuang agar tidak masuk penyebut `positive_feedback_rate`.

### Poin yang sudah dikonfirmasi bersama BE & DS (6–8 Des 2026)

1. `POST /auth/login` mengembalikan token di `data.access_token` (`token_type: "Bearer"`), dipakai pada semua endpoint admin (PR #21).
2. `GET /events` & `GET /events/:eventId` menyertakan `registrations_count` (PR #22); `POST/PATCH /events` wajib mengirim `theme` (5 enum v1.2) dan tidak mengirim `agenda` karena Joi BE menolak field asing (`422`).
3. `POST /events/:eventId/registrations` menerima `{ user_name, user_contact, telegram_opt_in }` dan mengembalikan `telegram_deep_link` + `telegram_linked` (PR #18).
4. `GET /events/:eventId/registrations` digabungkan di FE dengan `GET /events/:eventId/attendances`; `PATCH /events/:eventId/attendances/:registrationId` menerima `{ is_attended: boolean }`.
5. `GET /dashboard/summary` memakai `id`, `total_registrations`, `total_attendances`, plus `collaborator` (filter `none` untuk mandiri) & `status` (kecualikan `draft`/`cancelled` dari KPI aktif); `GET /feedbacks` memakai `sentiment` `"positive" | "negative" | null`.
6. `POST /chat` menerima `{ message, session_id (UUID v4), event_id? }` dan mengembalikan `{ reply, session_id, route }` (PR #20).

## Aturan umum

| Hal           | Aturan                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Base URL      | `VITE_API_URL`, contoh `http://localhost:3000/api/v1`. Semua alamat di bawah relatif terhadap ini.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Format        | JSON untuk request dan response.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Autentikasi   | Token admin dikirim sebagai `Authorization: Bearer <token>` pada setiap request bila ada (diambil dari `sessionStorage` lalu `localStorage`, kunci `javara_admin_token`). Peserta tidak login.                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Timeout       | 15 detik, kecuali `POST /chat` 30 detik serta `POST /events/:id/promo` dan `POST /promo/:draftId/images` 60 detik.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Format galat  | Body `{ "message": "teks ramah dalam Bahasa Indonesia" }`. FE menampilkan `message` apa adanya, jadi tulis untuk pengguna akhir, bukan pesan teknis. Tanpa `message`, FE menampilkan "Terjadi kesalahan. Silakan coba lagi."                                                                                                                                                                                                                                                                                                                                                                                                       |
| Status khusus | Hanya `401` pada login yang dibedakan FE ("Email atau kata sandi salah."). Status lain diperlakukan sebagai galat umum.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Paginasi      | Endpoint daftar BE (`GET /events`, `/events/:eventId/registrations`, `/events/:eventId/attendances`, `/events/:eventId/promo-drafts`, `/feedbacks`) menerima `page` (mulai 1) & `limit` (1–100, default 20) dan mengembalikan `data: { items, pagination: { page, limit, total_items, total_pages } }`. Tanpa `limit`, BE hanya mengirim 20 butir. FE memakai `ambilSemuaHalaman()` di `lib/kontrak.ts` (halaman 1 dulu, sisanya paralel, `limit=100`, buang duplikat `id`, maks 50 halaman) karena filter, ringkasan, dan ekspor dihitung di klien; tabel lalu dipaginasi di klien. Riwayat draft promosi cukup `page=1&limit=1`. |
| Tanggal       | `tanggal` event berupa string ISO 8601; FE menampilkannya di zona Asia/Jakarta. `jam` berupa teks bebas, misalnya `"10:00 WIB"`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Bahasa        | Nama field memakai Bahasa Indonesia untuk domain (`judul`, `kuota`, `terdaftar`) dan harus sama persis dengan yang tertulis di bawah.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |

## Tipe bersama

```ts
type Lokasi = 'Javara Store Kemang' | 'Lokasi Mitra'

interface EventData {
  id: string
  judul: string
  deskripsi: string
  tanggal: string // ISO 8601
  jam: string // contoh "10:00 WIB"
  tempatNama: string // contoh "Javara Store Kemang, Jakarta Selatan"
  lokasi: Lokasi
  kolaborator: string
  agenda: string[] // satu item per sesi
  kuota: number
  terdaftar: number // jumlah pendaftar saat ini
  status: 'aktif' | 'draft'
}
```

Kuota dan label dihitung di FE dari `kuota` dan `terdaftar` (sisa = `kuota - terdaftar`, minimal 0; penuh bila sisa 0; "hampir penuh" bila sisa 5 atau kurang), jadi BE cukup mengirim angkanya. Tema event tidak disimpan; FE menurunkannya dari kata di `judul`.

## Autentikasi

### `POST /auth/login`

Request:

```json
{ "email": "admin@javara.co.id", "password": "••••••••", "remember_me": false }
```

Response `200`:

```json
{ "token": "string" }
```

Gagal: `401` bila email atau kata sandi salah. `remember_me` opsional (bawaan `false`): `true` membuat token berlaku 7 hari dan FE menyimpannya di localStorage; selain itu token berlaku 24 jam dan disimpan di sessionStorage sampai tab ditutup. Bila endpoint admin selain `/auth/login` membalas `401` (token kedaluwarsa), interceptor di `src/lib/api.ts` otomatis menghapus token, mengarahkan pengguna ke `/admin/login`, dan menampilkan peringatan sesi berakhir.

## Event

### `GET /events`

Daftar event untuk peserta. Hanya `status: "aktif"`; draft tidak boleh muncul. Publik, tanpa token.

Response `200`: `EventData[]` (di BE: `{ items, pagination }`; FE mengambil semua halaman, lihat "Paginasi" di Aturan umum).

### `GET /events/:id`

Detail satu event untuk peserta. Publik.

Response `200`: `EventData`.

Tidak ditemukan atau berstatus draft: FE menampilkan "Event tidak ditemukan". Dummy mengembalikan `null`; dengan API sungguhan, balas `404` dan FE akan menampilkan galat umum dengan tombol "Coba lagi". **Perlu disepakati** apakah BE membalas `404` atau `200` dengan `null`.

### `GET /admin/events`

Daftar semua event termasuk draft, untuk panel admin. Butuh token.

Response `200`: `EventData[]`.

### `POST /events`

Buat event baru. Butuh token.

Request: `EventData`. FE mengisi `id` dengan slug judul (huruf kecil, tanpa aksen, tanda hubung sebagai pemisah, contoh `kelas-rempah-nusantara`) dan `jam` dengan akhiran ` WIB`. BE boleh mengabaikan atau mengganti `id`, asalkan response memuat `id` final.

Response `200` atau `201`: `EventData` yang tersimpan.

Aturan dari FE: judul wajib unik (tanpa membedakan huruf besar kecil). Bila dilanggar, balas galat dengan `message` seperti "Judul event sudah dipakai event lain." (status `409` disarankan).

### `PUT /events/:id`

Ubah event. Butuh token. Request dan response sama dengan `POST /events`; aturan judul unik berlaku terhadap event lain.

### `DELETE /events/:id`

Hapus event. Butuh token. Response `200` atau `204` tanpa body yang dibaca FE.

Aturan dari FE: event yang sudah punya pendaftar (`terdaftar > 0`) tidak boleh dihapus. Balas galat dengan `message` seperti "Event yang sudah punya pendaftar tidak bisa dihapus. Ubah statusnya menjadi Draft." (`409` disarankan).

## Pendaftaran

### `POST /events/:id/registrations`

Peserta mendaftar. Publik.

Request:

```json
{ "nama": "Siti Rahmawati", "kontak": "081234567890", "telegram": true }
```

| Field      | Aturan (FE memvalidasi lebih dulu; BE wajib memvalidasi ulang)                                                                                                         |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `nama`     | Wajib, 3 sampai 80 karakter setelah dipangkas                                                                                                                          |
| `kontak`   | Wajib, nomor HP Indonesia (diawali `08`, `628`, atau `+628`, lalu 7 sampai 11 digit lagi) **atau** email valid. FE membuang spasi dan tanda hubung sebelum mencocokkan |
| `telegram` | Boolean, `true` bila peserta ingin pengingat lewat Telegram                                                                                                            |

Response `200` atau `201`:

```json
{
  "kode": "JVR-AB12CD",
  "eventId": "kelas-rempah-nusantara",
  "telegramLink": "https://t.me/JavaraEventBot?start=JVR-AB12CD"
}
```

`telegramLink` berisi `null` bila `telegram` bernilai `false`. Kode pendaftaran ditampilkan di halaman sukses dan dipakai pada tautan penautan Telegram.

Galat yang FE tampilkan lewat `message`, semuanya di banner "Pendaftaran gagal":

| Kondisi                                   | Contoh `message`                              | Status disarankan |
| ----------------------------------------- | --------------------------------------------- | ----------------- |
| Event tidak ada atau draft                | Event tidak ditemukan.                        | `404`             |
| Kuota penuh                               | Maaf, kuota event ini sudah penuh.            | `409`             |
| Kontak sudah terdaftar di event yang sama | Kontak ini sudah terdaftar di event tersebut. | `409`             |
| Validasi gagal                            | pesan per kolom atau umum                     | `400` atau `422`  |

## Pendaftar (admin)

### `GET /events/:id/registrations`

Daftar pendaftar satu event. Butuh token. Berpaginasi di BE; FE mengambil semua halaman `registrations` dan `attendances`, lalu tabel dipaginasi di klien 10 baris per halaman (pertanyaan terbuka nomor 6).

Response `200`:

```ts
interface Pendaftar {
  id: string
  nama: string
  kontak: string
  telegram: 'tertaut' | 'menunggu' | 'tidak' // tampil sebagai "Tertaut", "Menunggu penautan", "Tidak opt-in"
  hadir: boolean
}
// Pendaftar[]
```

### `PATCH /registrations/:id/attendance`

Tandai atau batalkan kehadiran. Butuh token.

Request: `{ "hadir": true }`. Response `200` tanpa body yang dibaca FE. Galat "Pendaftar tidak ditemukan." bila `id` tidak ada (`404`).

## Tanya Javara (chat)

### `POST /chat`

Pertanyaan peserta ke asisten otomatis. Publik, sesi anonim.

Request:

```json
{ "pesan": "Cara daftar?", "sesiId": "uuid-dari-browser", "eventId": "kelas-rempah-nusantara" }
```

| Field     | Aturan                                                                          |
| --------- | ------------------------------------------------------------------------------- |
| `pesan`   | Wajib, maksimal 500 karakter (`MAKS_PESAN`)                                     |
| `sesiId`  | UUID acak per tab, disimpan di sessionStorage (`javara_chat_sesi`), tanpa login |
| `eventId` | Opsional; ada bila widget dibuka di halaman detail event, sebagai konteks       |

Response `200`:

```json
{ "balasan": "Cara daftar: 1) buka halaman detail event …", "sumber": "Panduan pendaftaran Javara" }
```

`sumber` ditampilkan di bawah gelembung bot ("Asisten otomatis · Sumber: …"), jadi isi dengan label yang bermakna. Dummy memakai label seperti "Data event Javara", "Info publik Javara", "Arahan ke bot Telegram", dan "Di luar konteks". Bila layanan AI sibuk, balas galat; FE menampilkan pesan "layanan sedang sibuk" dengan tombol "Coba ulang".

## Generator promosi AI (admin)

### `POST /events/:id/promo`

Buat caption dan dua poster dari data event. Butuh token. Tanpa body. Bisa lama (timeout 60 detik).

Response `200`:

```ts
interface DraftPromo {
  draftId: string
  caption: string
  model: string // contoh "Gemini" atau "Claude (cadangan)"
  gambar: { r45: string | null; r916: string | null } // rasio 4:5 dan 9:16
  berlakuMenit: number // umur tautan gambar, contoh 15
}
```

Gambar berupa URL (signed URL berumur pendek). Bila unggah gambar gagal, balas `200` dengan `gambar: { r45: null, r916: null }` dan caption tetap terisi; FE menampilkan "Gambar gagal dibuat" dengan tombol "Ulangi Gambar". Semua hasil adalah draf AI dan wajib ditinjau admin, dan itu ditandai di UI.

### `POST /promo/:draftId/images`

Buat ulang gambar untuk draf yang sudah ada tanpa membuat ulang caption. Butuh token. Tanpa body. Timeout 60 detik.

Response `200`: `{ "r45": string | null, "r916": string | null }`.

Unduhan PNG dilakukan FE dengan `fetch` ke URL gambar, lalu disimpan dengan nama `javara-<judul>-<tanggal>-<feed-4x5|story-9x16>.png` (`namaBerkasPoster` di `src/lib/promo.ts`). Bila URL sudah kedaluwarsa, FE menampilkan "Tautan gambar sudah kedaluwarsa". URL gambar harus mengizinkan CORS dari asal FE agar unduhan berhasil.

## Dashboard (admin)

Filter lokasi, periode, dan tema serta semua perhitungan persentase dilakukan di FE dari baris mentah, jadi BE cukup mengirim data per event dan per umpan balik.

### `GET /dashboard/events`

Butuh token. Response `200`:

```ts
interface BarisEvent {
  id: string
  judul: string
  tema: string // contoh "Rempah", "Kopi", "Fermentasi", "Jamu"
  lokasi: Lokasi
  bulan: string // "YYYY-MM", contoh "2026-11"
  target: number // kuota
  pendaftar: number
  hadir: number // dari tanda hadir
}
// BarisEvent[]
```

Opsi filter periode `Semua periode` menerima seluruh bulan dari BE tanpa batasan rentang; preset bawaan mencakup Agustus–Desember 2026, dan bulan lain di luar rentang itu otomatis muncul di daftar filter lewat `opsiPeriode()` di `src/lib/dashboard.ts`.

### `GET /dashboard/feedback`

Butuh token. Response `200`:

```ts
interface Feedback {
  id: string
  eventId: string // merujuk BarisEvent.id
  sentimen: 'positif' | 'negatif'
  confidence: number // 0 sampai 1, keyakinan model
  teks: string // teks asli peserta
  sumber: string // contoh "H+1 Telegram"
}
// Feedback[]
```

Angka pada dashboard prototipe berasal dari data synthetic tim, dan UI menandainya begitu. Bila BE mengirim data nyata, ubah catatan "Data synthetic" di `src/pages/admin/Dashboard.tsx`.

### `GET /events/:eventId/feedbacks`

Butuh token. Dipakai halaman Feedback Event (`/admin/event/:id/feedback`, tombol **Feedback** di Kelola Event) lewat `ambilFeedbackEvent()` di `src/lib/dashboard.ts`. Query: `page`, `limit` (FE memakai 10), dan `sentiment` opsional (`positive`, `negative`, `unclassified`; tanpa `sentiment` = semua). `summary` (`total`, `positive`, `negative`, `unclassified`) selalu dihitung untuk seluruh feedback event itu, tidak terpengaruh `sentiment`.

```ts
interface FeedbackEvent {
  id: string
  eventId: string
  sentimen: 'positif' | 'negatif' | null // null = belum diklasifikasi, tetap ditampilkan di halaman ini
  confidence: number | null
  teks: string
  sumber: string // "H+1 Telegram"
  dibuatPada?: string // created_at
}
```

Berbeda dari Panel Feedback di Dashboard, feedback dengan `sentiment: null` tidak dibuang; halaman ini menampilkannya di tab "Belum diklasifikasi" (tab hanya muncul bila `summary.unclassified > 0`). Persentase positif tetap memakai penyebut positif + negatif.

## Ringkasan endpoint

| Metode | Alamat                          | Token | Dipakai di                       |
| ------ | ------------------------------- | ----- | -------------------------------- |
| POST   | `/auth/login`                   | Tidak | Login admin                      |
| GET    | `/events`                       | Tidak | Beranda                          |
| GET    | `/events/:id`                   | Tidak | Detail event, form pendaftaran   |
| GET    | `/admin/events`                 | Ya    | Kelola event, pendaftar, promosi |
| POST   | `/events`                       | Ya    | Kelola event                     |
| PUT    | `/events/:id`                   | Ya    | Kelola event                     |
| DELETE | `/events/:id`                   | Ya    | Kelola event                     |
| POST   | `/events/:id/registrations`     | Tidak | Form pendaftaran                 |
| GET    | `/events/:id/registrations`     | Ya    | Pendaftar                        |
| PATCH  | `/registrations/:id/attendance` | Ya    | Pendaftar                        |
| POST   | `/chat`                         | Tidak | Widget Tanya Javara              |
| POST   | `/events/:id/promo`             | Ya    | Generator promosi                |
| POST   | `/promo/:draftId/images`        | Ya    | Generator promosi                |
| GET    | `/dashboard/events`             | Ya    | Dashboard                        |
| GET    | `/dashboard/feedback`           | Ya    | Dashboard                        |
| GET    | `/events/:id/feedbacks`         | Ya    | Feedback Event                   |

Kolom "Token" menunjukkan yang seharusnya, berdasarkan halaman yang memanggilnya. FE mengirim token di semua request bila ada, tetapi hanya halaman admin yang dilindungi, jadi BE perlu menolak sendiri request tanpa token ke endpoint admin.

## Pertanyaan terbuka untuk BE

1. `GET /events/:id` untuk event yang tidak ada: `404` atau `200` dengan `null`?
2. `POST /events`: apakah BE membuat `id` sendiri? FE sekarang mengirim slug judul sebagai `id`, dan dua judul yang slug-nya sama akan bentrok.
3. Masa berlaku token dan perilaku saat kedaluwarsa (FE sudah otomatis menghapus token dan mengalihkan ke `/admin/login` saat menerima `401` di endpoint admin).
4. Bentuk galat validasi: satu `message` umum, atau per kolom? FE saat ini memvalidasi per kolom sendiri dan hanya menampilkan satu `message` dari server.
5. Asal CORS yang diizinkan untuk FE dan untuk URL gambar poster.
6. Paginasi tabel Pendaftar di server (BE `feat/list-pagination`, 14 Des 2026): BE sudah berpaginasi, tetapi FE masih mengambil semua halaman `registrations` dan `attendances` lalu memaginasi di klien. Agar tabel bisa meminta satu halaman saja, BE perlu (a) satu endpoint daftar yang sudah memuat status hadir **dan** status Telegram per pendaftar (sekarang terpisah di dua endpoint), (b) filter `is_attended` + `search` pada endpoint itu, dan (c) angka ringkasan per event (total, hadir, Telegram tertaut/menunggu) karena ringkasan tidak bisa dihitung dari satu halaman. Ekspor CSV tetap perlu semua baris (atau endpoint ekspor sendiri).
