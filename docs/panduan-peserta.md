# Panduan Pendaftaran Peserta

Panduan ini menjelaskan cara mencari event Javara Culture, bertanya lewat **Tanya Javara**, mendaftar, menautkan Telegram, memberi feedback, dan berhenti menerima notifikasi.

- **Alamat situs:** https://asah-a26-cs286.web.app
- **Biaya:** gratis, tanpa membuat akun
- **Yang perlu disiapkan:** nama lengkap dan nomor HP atau email aktif. Akun Telegram hanya diperlukan jika ingin menerima pengingat.

> [!NOTE]
> Situs ini adalah **prototipe capstone** (Asah 2026, tim A26-CS286). Event, kuota, dan kutipan peserta yang tampil adalah data synthetic untuk demonstrasi, bukan jadwal resmi Javara.

## Ringkasan alur

| No  | Langkah                                                              | Di mana                          | Wajib? |
| --- | -------------------------------------------------------------------- | -------------------------------- | ------ |
| 1   | [Mencari event](#1-mencari-event)                                    | Beranda, bagian **Event**        | Ya     |
| 2   | [Melihat detail event](#2-melihat-detail-event)                      | Halaman detail event             | Ya     |
| 3   | [Bertanya lewat Tanya Javara](#3-bertanya-lewat-tanya-javara)        | Tombol chat di pojok kanan bawah | Tidak  |
| 4   | [Mengisi form pendaftaran](#4-mengisi-form-pendaftaran)              | Halaman **Form Pendaftaran**     | Ya     |
| 5   | [Menyimpan kode pendaftaran](#5-menyimpan-kode-pendaftaran)          | Halaman **Pendaftaran berhasil** | Ya     |
| 6   | [Menautkan Telegram](#6-menautkan-telegram-opsional)                 | Aplikasi Telegram                | Tidak  |
| 7   | [Check-in di lokasi](#7-check-in-di-lokasi)                          | Lokasi event                     | Ya     |
| 8   | [Memberi feedback](#8-memberi-feedback-lewat-telegram)               | Telegram, sehari setelah event   | Tidak  |
| 9   | [Berhenti menerima notifikasi](#9-berhenti-menerima-notifikasi-stop) | Telegram                         | Tidak  |

---

## 1. Mencari event

1. Buka https://asah-a26-cs286.web.app.
2. Tekan **Jelajahi Event** di bagian atas, atau pilih menu **Event** di navbar.
3. Pilih chip tema untuk menyaring event: **Semua Event**, **Belanja**, **Kuliner**, **Kelas & Belajar**, **Kolaborasi Artisan**, atau **Workshop & Cicip**.
4. Tiap kartu event menampilkan judul, jadwal, lokasi, dan status kuota:
   - **Kuota Tersedia · X dari Y kursi**: pendaftaran masih dibuka.
   - **Hampir Penuh · X kursi**: kursi tinggal sedikit.
   - **Kuota Penuh**: pendaftaran ditutup.
5. Jika daftarnya panjang, tekan **Muat lebih banyak** di bawah daftar.
6. Tekan **Lihat Detail & Daftar** pada event yang diminati.

<!-- SCREENSHOT: img/peserta/01-beranda-event.png | Beranda, bagian Event dengan chip filter tema dan kartu event (lebar 1280) -->

> [!TIP]
> Ingin membaca dalam Bahasa Inggris? Gunakan pengalih **ID | EN** di navbar. Pilihan ini berlaku untuk semua halaman peserta.

## 2. Melihat detail event

Halaman detail memuat:

- **Tanggal & Waktu**, **Lokasi** (Javara Store Kemang atau lokasi mitra), serta **Kuota & Peserta** (jumlah terdaftar dan sisa kursi).
- Tab **Tentang** (deskripsi), **Agenda** (susunan sesi), dan **Kolaborator** (chef, komunitas, atau kedai mitra).
- Tombol **Bagikan** atau **Salin Tautan** untuk mengirim event ke teman.

Jika masih ada kursi, tekan **Daftar Sekarang**. Di HP, tombol ini menempel di bagian bawah layar.

<!-- SCREENSHOT: img/peserta/02-detail-event.png | Detail event: info tanggal, lokasi, kuota, tab Tentang/Agenda/Kolaborator, tombol Daftar Sekarang -->

## 3. Bertanya lewat Tanya Javara

**Tanya Javara** adalah asisten otomatis untuk pertanyaan seputar event, cara daftar, dan Javara Store Kemang. Tidak perlu login.

1. Tekan tombol chat **Tanya Javara** di pojok kanan bawah. Tombol ini ada di beranda dan halaman detail event.
2. Pilih pertanyaan cepat (**Cara daftar?**, **Lokasi Kemang**, **Event apa yang akan datang?**), atau ketik pertanyaan sendiri lalu kirim.
3. Jawaban diberi label **Asisten otomatis** beserta sumbernya.
4. Tekan **Ulangi obrolan** untuk memulai percakapan baru.

Jika chat dibuka dari halaman detail event, asisten tahu event mana yang sedang dilihat, jadi pertanyaan seperti "jam berapa mulainya?" bisa langsung dijawab.

<!-- SCREENSHOT: img/peserta/03-tanya-javara.png | Widget Tanya Javara terbuka dengan satu pertanyaan dan jawabannya (lebar 360) -->

Hal yang perlu diketahui:

- Jawaban dibuat otomatis dan bisa kurang tepat. Selalu cek jam dan lokasi di halaman detail event.
- Satu pesan maksimal 500 karakter, dan maksimal 10 pesan per menit. Jika batas tercapai, tunggu sebentar lalu kirim lagi.
- Asisten hanya menjawab seputar Javara dan event-nya. Untuk bicara dengan admin, asisten akan mengarahkan ke bot Telegram Javara.

## 4. Mengisi form pendaftaran

1. Di halaman **Form Pendaftaran**, isi:

   | Kolom                 | Aturan                                                               | Contoh                               |
   | --------------------- | -------------------------------------------------------------------- | ------------------------------------ |
   | **Nama Lengkap**      | Wajib, 3–80 karakter. Nama ini tampil di daftar hadir saat check-in. | Sari Wulandari                       |
   | **No. HP atau Email** | Wajib. Nomor HP Indonesia atau alamat email yang valid.              | `081234567890` atau `sari@email.com` |

2. **Opsional:** centang **Kirim pengingat dan permintaan feedback via Telegram** jika ingin menerima pengingat H-1 dan permintaan ulasan setelah acara.
3. Tekan tombol kirim. Kartu di sisi form menampilkan ringkasan event dan sisa kursi.

<!-- SCREENSHOT: img/peserta/04-form-pendaftaran.png | Form pendaftaran: kolom nama, kontak, kartu centang Telegram, kartu ringkasan event -->

Jika pendaftaran gagal, kolom yang bermasalah ditandai merah dan layar bergulir ke kolom tersebut:

| Pesan                                                         | Artinya                                        | Yang dilakukan                                                                  |
| ------------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------- |
| _Nama minimal 3 karakter._                                    | Nama terlalu pendek                            | Tulis nama lengkap                                                              |
| _Gunakan no. HP (contoh 081234567890) atau email yang valid._ | Format kontak salah                            | Periksa angka atau penulisan email                                              |
| _Kontak ini sudah terdaftar di event tersebut._               | Kontak yang sama sudah dipakai untuk event ini | Tidak perlu mendaftar ulang. Satu kontak hanya bisa mendaftar sekali per event. |
| _Maaf, kuota event ini sudah penuh._                          | Kursi habis saat form dikirim                  | Pilih event atau sesi lain                                                      |

## 5. Menyimpan kode pendaftaran

Setelah berhasil, muncul halaman **Pendaftaran berhasil** berisi tiket digital:

- **Kode pendaftaran**: tekan **Salin Kode**, atau ambil tangkapan layar halaman ini.
- **Nama Peserta**, **Jadwal**, dan **Lokasi**.

Kode ini dipakai untuk check-in di lokasi.

<!-- SCREENSHOT: img/peserta/05-sukses.png | Halaman Pendaftaran berhasil: kartu tiket dengan kode, tombol Salin Kode, kartu Aktifkan pengingat Telegram -->

## 6. Menautkan Telegram (opsional)

> [!IMPORTANT]
> **Status prototipe:** bot Telegram Javara (`@javara_events_a26_bot`) belum aktif di versi demo, sehingga langkah 6, 8, dan 9 belum bisa dicoba. Pendaftaran tetap berhasil tanpa Telegram.

<!-- Hapus callout di atas setelah env TELEGRAM_* dipasang di Cloud Run, webhook didaftarkan, dan VITE_TELEGRAM_BOT di web diperbaiki (audit-repo W6, A3). -->

Langkah ini hanya muncul jika kamu mencentang opsi Telegram di langkah 4.

1. Di halaman **Pendaftaran berhasil**, tekan **Aktifkan pengingat Telegram**.
2. Aplikasi Telegram terbuka di chat bot Javara Events. Tekan **Start** (atau **Mulai**).
3. Bot membalas: _"Akun Anda (nama) berhasil terhubung dengan pendaftaran event ..."_. Artinya pengingat sudah aktif.

Jika tidak mencentang opsi Telegram, halaman sukses menampilkan _Pengingat Telegram tidak diaktifkan_. Kamu tetap terdaftar, dan tetap bisa bertanya lewat tombol **Tanya lewat Telegram**.

Setelah tertaut:

- **H-1 (sehari sebelum event)**, bot mengirim pengingat berisi nama acara, waktu (WIB), dan lokasi.
- Pesan teks biasa ke bot dijawab oleh asisten Tanya Javara, sama seperti chat di situs.

<!-- SCREENSHOT: img/peserta/06-telegram-tertaut.png | Chat bot Telegram: pesan konfirmasi berhasil terhubung (diambil setelah bot aktif) -->

## 7. Check-in di lokasi

1. Datang ke lokasi sesuai jadwal.
2. Sebutkan nama dan tunjukkan **kode pendaftaran** kepada admin.
3. Admin menandai kehadiranmu di daftar hadir.

## 8. Memberi feedback lewat Telegram

Hanya untuk peserta yang **menautkan Telegram** dan **tercatat hadir**.

1. Sehari setelah event, bot mengirim pesan: _"Terima kasih telah menghadiri event ... Bagaimana pengalaman Anda mengikuti acara ini?"_
2. **Balas pesan itu langsung dalam 48 jam** dengan ulasan atau saranmu, dalam kalimat biasa.
3. Bot membalas ucapan terima kasih. Ulasanmu tersimpan dan dibaca tim Javara.

> Feedback dikelompokkan otomatis oleh model AI (positif atau negatif) untuk membantu tim Javara membaca masukan dengan cepat. Lewat 48 jam, balasan tidak lagi dicatat sebagai feedback.

<!-- SCREENSHOT: img/peserta/08-telegram-feedback.png | Chat bot: permintaan feedback H+1, balasan peserta, dan ucapan terima kasih (diambil setelah bot aktif) -->

## 9. Berhenti menerima notifikasi (`/stop`)

1. Buka chat bot Javara Events di Telegram.
2. Kirim **`/stop`**.
3. Bot mengonfirmasi bahwa notifikasi dihentikan dan tautan chat dihapus.

Pendaftaranmu **tidak** dibatalkan. Kamu tetap bisa hadir dan check-in seperti biasa.

---

## Pertanyaan umum

**Apakah harus membuat akun?**
Tidak. Cukup nama dan nomor HP atau email.

**Apakah Telegram wajib?**
Tidak. Telegram hanya untuk pengingat dan permintaan feedback.

**Kuota penuh, bagaimana?**
Pendaftaran ditutup otomatis saat kursi habis. Pantau bagian **Event** di beranda untuk sesi lain.

**Data saya dipakai untuk apa?**
Nama dan kontak hanya dipakai untuk pendaftaran, pengingat, dan menghubungimu terkait event yang diikuti.

**Saya lupa kode pendaftaran.**
Sebutkan nama dan kontak yang dipakai saat mendaftar kepada admin di lokasi. Admin bisa mencarinya di daftar pendaftar.

FAQ yang sama tersedia di situs, bagian **FAQ** di beranda (`/#faq`).
