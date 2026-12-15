# Panduan Pengoperasian Admin

Panduan ini untuk tim Javara yang mengelola event: masuk ke panel, membuat event, membuat materi promosi dengan AI, memantau pendaftar, mencatat kehadiran, dan membaca dashboard.

- **Alamat panel:** https://asah-a26-cs286.web.app/admin/login
- **Perangkat:** laptop untuk membuat event dan promosi. HP cukup untuk check-in di lokasi (tampilan menyesuaikan lebar 360px).
- **Bantuan di dalam aplikasi:** menu **Bantuan & Panduan** di sidebar berisi ringkasan 5 langkah dan arti setiap metrik.

> [!NOTE]
> Panel admin tidak ditautkan dari halaman peserta. Buka alamat di atas secara langsung, lalu simpan sebagai bookmark.

## Alur kerja 5 langkah

```text
1. Kelola Event        → buat event, simpan sebagai Draft
2. Generator Promosi   → generate caption & poster, tinjau, sunting, salin, unduh
3. Kelola Event        → ubah status ke Dipublikasikan (Aktif)
4. Pendaftar & Hadir   → pantau pendaftar, tandai hadir saat acara
5. Dashboard & Feedback → evaluasi performa dan ulasan setelah acara
```

| Menu di sidebar          | Alamat             | Dipakai untuk                                           |
| ------------------------ | ------------------ | ------------------------------------------------------- |
| **Kelola Event**         | `/admin`           | Membuat, mengubah, mempublikasikan, dan menghapus event |
| **Pendaftar & Hadir**    | `/admin/pendaftar` | Melihat pendaftar, check-in, ekspor CSV                 |
| **Generator Promosi**    | `/admin/promosi`   | Caption dan poster Instagram dari data event            |
| **Dashboard & Feedback** | `/admin/dashboard` | Metrik performa dan sentimen feedback                   |
| **Bantuan & Panduan**    | `/admin/bantuan`   | Ringkasan panduan dan definisi metrik                   |

---

## 1. Masuk ke panel admin

1. Buka https://asah-a26-cs286.web.app/admin/login.
2. Isi email dan kata sandi admin, lalu tekan **Masuk ke Panel**.
   - Email harus berformat valid, dan kata sandi minimal 8 karakter.
   - Akun admin diberikan oleh tim pengembang. Kredensial **tidak** dicantumkan di dokumen ini.
3. Setelah berhasil, kamu masuk ke halaman **Kelola Event**.

<!-- SCREENSHOT: img/admin/01-login.png | Halaman Masuk ke Panel Admin (lebar 1280) -->

Untuk keluar, tekan **Keluar** di sidebar. Sesi juga berakhir saat tab browser ditutup. Jika sesi kedaluwarsa, panel kembali ke halaman login dengan pesan **Sesi admin berakhir**. Masuk lagi untuk melanjutkan.

## 2. Membuat event baru

1. Di **Kelola Event**, tekan **Buat Event Baru**. Form terbuka di panel samping.
2. Isi kolom berikut:

   | Kolom                               | Aturan                                                                              |
   | ----------------------------------- | ----------------------------------------------------------------------------------- |
   | **Judul Event**                     | Wajib, minimal 5 karakter                                                           |
   | **Tema Kegiatan**                   | Wajib: Belanja, Kuliner, Kelas & Belajar, Kolaborasi Artisan, atau Workshop & Cicip |
   | **Deskripsi**                       | Wajib, minimal 20 karakter. Tampil di tab **Tentang** pada halaman peserta.         |
   | **Tanggal** dan **Jam Mulai (WIB)** | Wajib                                                                               |
   | **Lokasi**                          | **Javara Store Kemang** atau **Lokasi Mitra**                                       |
   | **Nama Tempat**                     | Wajib, contoh "Javara Store Kemang, Lt. 2" atau nama restoran mitra                 |
   | **Kolaborator**                     | Opsional: chef, komunitas, atau kedai mitra                                         |
   | **Agenda**                          | Opsional, satu baris per sesi                                                       |
   | **Target Peserta**                  | Wajib, angka bulat 1–500. Ini menjadi kuota kursi.                                  |
   | **Status Kegiatan**                 | **Draft** (tidak tampil ke peserta) atau **Dipublikasikan (Aktif)**                 |

3. Biarkan status **Draft** dulu, lalu tekan **Simpan Event**.
4. Muncul pemberitahuan **Berhasil**, dan event masuk ke tabel **Daftar Event Terjadwal**.

<!-- SCREENSHOT: img/admin/02-form-event.png | Panel samping Buat Event Baru dengan kolom terisi -->

> [!TIP]
> Simpan sebagai Draft dulu agar materi promosi bisa disiapkan dan ditinjau sebelum event terlihat oleh peserta.

### Mencari dan mengubah event

- Ringkasan di atas tabel: **Total Event**, **Dipublikasikan**, **Total Pendaftar**, dan **Rata-rata Terisi**.
- Saring dengan tab **Semua / Aktif / Draft**, atau ketik di kolom **Cari judul, lokasi, atau kolaborator...**.
- Kolom **Okupansi** menampilkan jumlah terdaftar dibanding kuota beserta persentasenya.
- Tombol di kolom **Aksi**:
  - **Ubah** membuka form untuk mengubah detail event.
  - **Pendaftar** membuka daftar pendaftar event itu.
  - **Promosi AI** membuka Generator Promosi untuk event itu.

<!-- SCREENSHOT: img/admin/03-kelola-event.png | Kelola Event: 4 KPI, filter, tabel event dengan tombol Ubah/Pendaftar/Promosi AI -->

### Menghapus event

Buka **Ubah**, tekan **Hapus**, lalu konfirmasi dengan **Ya, Hapus**. Event yang **sudah punya pendaftar tidak bisa dihapus** agar data peserta tidak hilang. Untuk menyembunyikannya dari peserta, ubah statusnya ke **Draft**.

## 3. Membuat materi promosi dengan AI

1. Buka **Generator Promosi**, atau tekan **Promosi AI** di baris event pada Kelola Event.
2. Pilih event di **Event Sumber Data**.
3. Tekan **Generate Caption & Gambar**. Tunggu beberapa saat hingga draft muncul.
4. Hasilnya terdiri dari:
   - **Pratinjau Poster** dalam dua rasio: **Feed 4:5** (feed Instagram) dan **Story 9:16** (Story & Reels). Tekan **Perbesar** untuk memeriksa poster dalam ukuran penuh.
   - **Caption Instagram** yang bisa disunting.

<!-- SCREENSHOT: img/admin/04-promosi-hasil.png | Generator Promosi: alert Draft AI, pratinjau poster 4:5 dan 9:16, kolom caption -->

> [!WARNING]
> **Draft AI wajib ditinjau.** Sebelum menyalin atau mengunduh, periksa tanggal, lokasi (Kemang atau mitra), nama kolaborator, dan kesesuaian dengan brand Javara. Konten **tidak** diposting otomatis ke Instagram.

### Meninjau, menyunting, dan mengambil hasil

| Tindakan              | Tombol                                                          | Keterangan                                                                                  |
| --------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Menyunting caption    | Ketik di kolom **Caption Instagram**, lalu **Simpan Suntingan** | Maksimal 2.200 karakter (batas Instagram). Bilah di bawah kolom menunjukkan sisa kapasitas. |
| Membatalkan suntingan | **Reset ke draf AI**                                            | Muncul setelah caption diubah. Mengembalikan caption ke versi terakhir yang tersimpan.      |
| Menyalin caption      | **Salin Caption**                                               | Caption masuk ke clipboard, siap ditempel di Instagram                                      |
| Mengunduh poster      | **Unduh 4:5 (PNG)** / **Unduh 9:16 (PNG)**                      | Unggah file PNG ini secara manual ke Instagram                                              |
| Membuat versi baru    | **Generate Ulang**                                              | Membuat draft baru. Versi lama tetap tersimpan di riwayat draft.                            |
| Gambar gagal dibuat   | **Ulangi Gambar** / **Ulangi Gambar yang Gagal**                | Hanya gambar yang dibuat ulang. Caption tetap tersimpan.                                    |

## 4. Mempublikasikan event

1. Kembali ke **Kelola Event**, lalu tekan **Ubah** pada event tersebut.
2. Ubah **Status Kegiatan** menjadi **Dipublikasikan (Aktif)**.
3. Tekan **Simpan Event**.

Event kini tampil di beranda peserta dan bisa didaftari. Bagikan caption dan poster dari langkah 3 ke Instagram Javara.

## 5. Memantau pendaftar dan mencatat kehadiran

1. Buka **Pendaftar & Hadir**, atau tekan **Pendaftar** di baris event pada Kelola Event.
2. Pilih event di **Event Aktif**.
3. Ringkasan di atas menampilkan **Total Terdaftar**, **Sudah Hadir** (dengan persentase), **Belum Hadir**, dan **Telegram Tertaut**.

<!-- SCREENSHOT: img/admin/05-pendaftar.png | Pendaftar & Hadir: pemilih event, 4 KPI, tab filter, tabel dengan tombol Tandai Hadir -->

### Check-in saat acara berlangsung

1. Saat peserta datang, cari namanya di kolom **Cari nama, no. HP, atau email...**.
2. Cocokkan nama dengan kode pendaftaran yang ditunjukkan peserta.
3. Tekan **Tandai Hadir**. Status berubah dari **Terdaftar** menjadi **Sudah Hadir**.
4. Jika salah tandai, tekan **Batalkan** (di HP: **Batalkan Hadir**).

Tips selama acara:

- Pilih tab **Belum Hadir** agar daftar hanya berisi peserta yang belum check-in. Tab **Sudah Hadir** dan **Semua** tersedia untuk pengecekan.
- Di HP, daftar berubah menjadi kartu dengan tombol besar yang mudah ditekan.
- Jika muncul **Perubahan belum tersimpan**, periksa koneksi lalu tekan tombolnya lagi.

<!-- SCREENSHOT: img/admin/06-checkin-mobile.png | Check-in di HP (lebar 360): kartu peserta dengan tombol Tandai Hadir -->

### Kolom Telegram

| Status           | Arti                                                                                       |
| ---------------- | ------------------------------------------------------------------------------------------ |
| **Tertaut**      | Peserta sudah menautkan Telegram dan akan menerima pengingat H-1 serta permintaan feedback |
| **Menunggu**     | Peserta memilih Telegram saat mendaftar tetapi belum menekan Start di bot                  |
| **Tidak opt-in** | Peserta tidak memilih pengingat Telegram                                                   |

Permintaan feedback hanya dikirim ke peserta yang **Tertaut** dan **Sudah Hadir**. Karena itu, pencatatan kehadiran yang lengkap juga menentukan siapa yang dimintai ulasan.

### Ekspor daftar hadir

Tekan **Unduh CSV** untuk mengunduh daftar pendaftar event terpilih. Kolomnya: No, Nama, Kontak, Status Telegram, dan Status Kehadiran. File ini bisa dibuka di Excel atau Google Sheets, misalnya sebagai daftar hadir cetak.

## 6. Membaca Dashboard & Feedback

Buka **Dashboard & Feedback** setelah acara selesai.

> [!NOTE]
> Pada prototipe ini seluruh angka event, pendaftar, kehadiran, dan feedback berasal dari **data synthetic** tim, bukan data nyata Javara. Label **Data synthetic** tampil di halaman ini.

### Filter Data

Saring dashboard berdasarkan **Lokasi** (Javara Store Kemang, Lokasi Mitra, atau keduanya), **Periode** (pilihan bulan atau rentang tanggal sendiri), **Tema**, dan **Kolaborator**. Tekan **Reset filter** jika data kosong atau rentang tanggal tidak valid.

### Empat metrik utama

| Metrik                | Rumus                             | Cara membaca                                                                                   |
| --------------------- | --------------------------------- | ---------------------------------------------------------------------------------------------- |
| **Fill Rate**         | Pendaftar ÷ Target                | Seberapa penuh kuota terisi oleh pendaftar. Rendah berarti promosi atau jadwal kurang menarik. |
| **Attendance Rate**   | Hadir ÷ Pendaftar                 | Dari yang mendaftar, berapa yang benar-benar datang. Kebalikannya adalah no-show.              |
| **Achievement Rate**  | Hadir ÷ Target                    | Seberapa dekat jumlah yang hadir dengan target awal.                                           |
| **Positive Feedback** | Feedback positif ÷ Total feedback | Porsi ulasan yang diklasifikasikan positif oleh model AI.                                      |

Arahkan kursor ke ikon info di tiap kartu metrik untuk melihat definisinya.

<!-- SCREENSHOT: img/admin/07-dashboard.png | Dashboard: filter, 4 kartu metrik, grafik Target vs Pendaftar vs Hadir, tren bulanan -->

### Grafik

- **Target vs Pendaftar vs Hadir** membandingkan performa Javara Store Kemang dengan Lokasi Mitra.
- **Tren Bulanan** menunjukkan pergerakan Fill Rate dan Attendance Rate per bulan. Buka akordeon di bawah grafik untuk melihat angkanya dalam tabel.

### Panel Feedback Peserta

- Menampilkan persentase feedback positif per event, serta daftar ulasan yang bisa disaring dengan tab **Negatif** dan **Positif**.
- Sentimen diklasifikasikan otomatis oleh model AI dan bisa keliru. **Baca teks aslinya** sebelum mengambil keputusan, terutama untuk ulasan negatif.

<!-- SCREENSHOT: img/admin/08-feedback.png | Panel Feedback Peserta dengan tab Negatif/Positif -->

---

## Masalah yang sering terjadi

| Masalah                                 | Penyebab                                             | Solusi                                                                |
| --------------------------------------- | ---------------------------------------------------- | --------------------------------------------------------------------- |
| Kembali ke halaman login                | Sesi berakhir atau tab ditutup                       | Masuk lagi                                                            |
| **Event belum bisa disimpan**           | Ada kolom wajib yang kosong atau tidak sesuai aturan | Periksa kolom yang ditandai merah                                     |
| Event tidak bisa dihapus                | Event sudah punya pendaftar                          | Ubah status ke **Draft**                                              |
| Event tidak muncul di halaman peserta   | Status masih **Draft**                               | Ubah ke **Dipublikasikan (Aktif)**                                    |
| **Gambar gagal dibuat**                 | Layanan gambar AI sedang gagal atau kuotanya habis   | Tekan **Ulangi Gambar**. Caption tidak hilang.                        |
| Caption gagal disalin                   | Browser memblokir akses clipboard                    | Blok teks di kolom caption lalu salin manual                          |
| **Belum ada pendaftar untuk event ini** | Event baru atau belum dipromosikan                   | Bagikan materi promosi. Ada tombol pintas **Buka Generator Promosi**. |
| Data gagal dimuat                       | Koneksi atau server sedang bermasalah                | Tekan **Coba lagi**                                                   |
