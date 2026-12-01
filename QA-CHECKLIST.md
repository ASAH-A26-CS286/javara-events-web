# Daftar Kasus Uji UI — Javara Events Web (WBS 11.1.2)

Dokumen ini adalah daftar kasus uji manual dari PJ Front-End (**Farrel**) untuk pengujian UI & pesan umpan balik oleh **Zaky** (WBS `11.1.2`), cek akses lewat HP (`10.2.7`), serta uji skenario gagal & kemudahan penggunaan (`11.3.2`, `11.3.3`).

## Cara Menjalankan Pengujian

1. Jalankan aplikasi: `npm install && npm run dev` (`http://localhost:5173`).
2. Pastikan mode yang diuji dicatat:
   - **Mode Dummy (`VITE_USE_DUMMY=true`):** data hanya di memori (reset saat reload). Cocok untuk uji UI bertahap sebelum BE siap.
   - **Mode API (`VITE_USE_DUMMY=false`):** gunakan `VITE_API_URL` menuju BE aktif untuk uji integrasi (`10.1.1` / `11.3.1`).
3. Uji minimal pada **dua lebar layar**:
   - **Mobile:** `360px` (DevTools Responsive atau HP langsung — pastikan tidak ada gulir horizontal).
   - **Desktop:** `1280px`.

### Data Pemicu Skenario Khusus (Mode Dummy)

| Skenario                                | Input / Target                                                       | Hasil yang Diharapkan                                                                             |
| --------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Login admin valid                       | `admin@javara.co.id` / `javara2026`                                  | Masuk ke `/admin`                                                                                 |
| Event status draft                      | `/event/jelajah-gula-aren-kopi`                                      | Tidak muncul di Beranda; buka URL langsung tampil _"Event tidak ditemukan"_                       |
| Event kuota penuh                       | `Festival Jamu Nusantara` (`/event/festival-jamu-nusantara`)         | Tombol di detail _"Kuota Penuh"_ (nonaktif); buka `/daftar` langsung tampil alert kuota penuh     |
| Pendaftaran duplikat                    | Kontak `081234567890` di form daftar                                 | Gagal dengan pesan _"Kontak ini sudah terdaftar di event tersebut."_                              |
| Gagal upload gambar promosi (WBS 4.5.5) | Generate **pertama kali** untuk `Workshop Fermentasi Kluwek & Tempe` | Caption tetap tampil; panel poster menampilkan _"Gambar gagal dibuat"_ + tombol _"Ulangi Gambar"_ |
| Cegah hapus event berpendaftar          | Hapus event dengan peserta > 0 di Kelola Event                       | Gagal dengan pesan untuk mengubah status ke _Draft_                                               |

---

## 1. Umum, Navigasi, & Aksesibilitas (WBS 3.1.2)

| ID   | Skenario                       | Langkah Uji                                                       | Hasil yang Diharapkan                                                                                                       | 360px | 1280px | Catatan |
| ---- | ------------------------------ | ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ----- | ------ | ------- |
| U-01 | Navbar 3 fase di Beranda       | Buka `/`, gulir perlahan melewati Hero ke bagian Event            | Di puncak: transparan teks putih; selama hero: kaca gelap blur; setelah hero: krem solid teks gelap (kontras terbaca jelas) | [ ]   | [ ]    |         |
| U-02 | Menu mobile & anchor           | Di 360px, ketuk tombol menu → pilih _Event_, _Tentang_, _FAQ_     | Menu turun mulus, halaman bergulir halus ke bagian yang dipilih, menu menutup                                               | [ ]   | -      |         |
| U-03 | Redirect `/bantuan`            | Buka alamat `/bantuan` langsung                                   | Otomatis dialihkan ke `/#faq` dan menggulir ke bagian FAQ                                                                   | [ ]   | [ ]    |         |
| U-04 | Halaman 404                    | Buka alamat acak, mis. `/tidak-ada`                               | Tampil kartu _"Halaman tidak ditemukan"_ dengan tombol _Kembali ke Beranda_ & _Lihat Daftar Event_                          | [ ]   | [ ]    |         |
| U-05 | Target sentuh & tidak overflow | Cek semua tombol, chip filter, input, tautan di 360px             | Tinggi kontrol interaktif ≥ 44px; tidak ada konten terpotong atau gulir horizontal                                          | [ ]   | -      |         |
| U-06 | Navigasi keyboard              | Tekan `Tab` dari atas ke bawah di Beranda & Form                  | Fokus selalu terlihat (`outline` coklat), urutan logis, tombol aktif dengan `Enter`/`Space`                                 | -     | [ ]    |         |
| U-07 | `prefers-reduced-motion`       | Aktifkan _Emulate CSS prefers-reduced-motion: reduce_ di DevTools | Skeleton shimmer berhenti, animasi muncul/transisi & animasi grafik Recharts nonaktif                                       | [ ]   | [ ]    |         |

---

## 2. Halaman Peserta — Beranda & Detail Event (WBS 3.2.1)

| ID   | Skenario                      | Langkah Uji                                                                 | Hasil yang Diharapkan                                                                                         | 360px | 1280px | Catatan |
| ---- | ----------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ----- | ------ | ------- |
| P-01 | Skeleton loading Beranda      | Muat ulang `/`                                                              | Muncul skeleton kartu event & ringkasan hero (bukan teks "Memuat..." polos), lalu terganti mulus              | [ ]   | [ ]    |         |
| P-02 | Filter tema event             | Klik tiap chip tema (_Semua Event_, _Rempah_, _Fermentasi_, _Jamu_)         | Daftar kartu tersaring sesuai tema; chip aktif berwarna olive; event _draft_ tidak muncul                     | [ ]   | [ ]    |         |
| P-03 | Bagian FAQ                    | Buka & tutup item di `/#faq`                                                | Teks mudah dibaca, jarak huruf & baris lega, ikon `+` berputar mulus                                          | [ ]   | [ ]    |         |
| P-04 | Detail event & tab            | Buka salah satu event aktif → pindah tab _Tentang_, _Agenda_, _Kolaborator_ | Info tanggal, lokasi, sisa kuota benar; isi tab berganti dengan mulus                                         | [ ]   | [ ]    |         |
| P-05 | Salin tautan & bagikan        | Klik _Salin Tautan_ di Detail Event                                         | Label berubah sementara menjadi _"Tersalin"_ dengan ikon centang; URL masuk clipboard                         | [ ]   | [ ]    |         |
| P-06 | Bar Daftar mobile             | Di 360px, gulir halaman Detail Event aktif                                  | Bilah bawah tetap (_fixed_) tombol _Daftar Sekarang_ tidak bertabrakan dengan tombol _Tanya Javara_           | [ ]   | -      |         |
| P-07 | Event penuh / tidak ditemukan | Buka `/event/festival-jamu-nusantara` dan `/event/tidak-ada`                | Event penuh: tombol _Kuota Penuh_ nonaktif; event tidak ada: alert _"Event tidak ditemukan"_ + tombol kembali | [ ]   | [ ]    |         |

---

## 3. Pendaftaran & Halaman Sukses + Telegram (WBS 3.2.2–3.2.5)

| ID   | Skenario                          | Langkah Uji                                                                                             | Hasil yang Diharapkan                                                                                                                             | 360px | 1280px | Catatan |
| ---- | --------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------ | ------- |
| D-01 | Validasi kosong & format          | Klik _Daftar Sekarang_ saat kosong; isi nama 2 huruf; isi kontak `abc`                                  | Muncul banner jumlah kolom galat + pesan merah spesifik di bawah tiap kolom                                                                       | [ ]   | [ ]    |         |
| D-02 | Daftar gagal (duplikat)           | Isi nama valid + kontak `081234567890` → kirim                                                          | Tombol menampilkan spinner _"Mengirim..."_, lalu alert _"Pendaftaran gagal"_ dengan pesan duplikat                                                | [ ]   | [ ]    |         |
| D-03 | Daftar sukses **dengan** Telegram | Isi nama & HP/email valid, **centang** _"Kirim pengingat dan permintaan feedback via Telegram"_ → kirim | Pindah ke `/sukses`, tampil kode `JVR-XXXXXX`, tombol _"Aktifkan pengingat Telegram"_ (deep link `t.me/...`), dan tombol _"Tanya lewat Telegram"_ | [ ]   | [ ]    |         |
| D-04 | Daftar sukses **tanpa** Telegram  | Ulangi pendaftaran tanpa mencentang Telegram                                                            | Pindah ke `/sukses`, tampil kode pendaftaran + info _"Pengingat Telegram tidak diaktifkan"_ + tombol _"Tanya lewat Telegram"_                     | [ ]   | [ ]    |         |
| D-05 | Akses `/sukses` langsung          | Buka `/event/kelas-rempah-nusantara/sukses` langsung di tab baru                                        | Dialihkan aman kembali ke halaman detail event                                                                                                    | [ ]   | [ ]    |         |

---

## 4. Widget Chat "Tanya Javara" (WBS 3.2.6)

| ID   | Skenario                    | Langkah Uji                                                                                                                                                | Hasil yang Diharapkan                                                                                                          | 360px | 1280px | Catatan |
| ---- | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ----- | ------ | ------- |
| C-01 | Buka, tutup, & `Escape`     | Klik tombol _Tanya Javara_ di Beranda & Detail Event; tutup via tombol `X` dan tombol `Escape`                                                             | Panel membuka di kanan bawah (desktop) / lembar bawah 85% layar (mobile); tombol `X` & `Escape` menutup rapi                   | [ ]   | [ ]    |         |
| C-02 | Label asisten & sesi anonim | Cek header & badge di dalam chat tanpa login                                                                                                               | Tertera _"Asisten otomatis · Sesi anonim"_ dan badge _"Asisten otomatis · Tanpa login"_                                        | [ ]   | [ ]    |         |
| C-03 | Pertanyaan cepat & routing  | Uji 5 intent: _"Cara daftar?"_, _"Event apa yang akan datang?"_, _"Lokasi Kemang"_, _"Hubungi admin"_, dan pertanyaan luar konteks (_"Resep nasi goreng"_) | Selama memproses tampil skeleton _"Asisten otomatis sedang menjawab..."_; balasan mencantumkan sumber yang sesuai              | [ ]   | [ ]    |         |
| C-04 | Konteks event di Detail     | Buka chat di halaman Detail Event → tanya _"jadwal event"_                                                                                                 | Balasan menyebut event yang sedang dibuka                                                                                      | [ ]   | [ ]    |         |
| C-05 | Gulir isi chat vs halaman   | Kirim > 5 pesan lalu gulir di dalam area chat                                                                                                              | Hanya isi chat yang bergulir (`data-lenis-prevent`); halaman belakang tidak ikut bergulir                                      | [ ]   | [ ]    |         |
| C-06 | Skenario gagal + Coba ulang | _(Mode API / matikan jaringan)_ Kirim pesan                                                                                                                | Tampil alert _"layanan sedang sibuk"_ + tombol _"Coba ulang"_ yang mengirim ulang pesan terakhir                               | [ ]   | [ ]    |         |
| C-07 | Aksesibilitas pembaca layar | Uji dengan NVDA / VoiceOver: buka chat, kirim pesan                                                                                                        | Dialog berlabel benar (`role="dialog"`), balasan baru terbaca lewat `aria-live="polite"`, semua tombol ikon punya `aria-label` | -     | [ ]    |         |

---

## 5. Panel Admin — Login & Kelola Event (WBS 3.3.1–3.3.2)

| ID   | Skenario                  | Langkah Uji                                                                     | Hasil yang Diharapkan                                                                             | 360px | 1280px | Catatan |
| ---- | ------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ----- | ------ | ------- |
| A-01 | Proteksi rute admin       | Buka `/admin` atau `/admin/dashboard` saat belum login                          | Otomatis diarahkan ke `/admin/login`                                                              | [ ]   | [ ]    |         |
| A-02 | Validasi & gagal login    | Kirim form kosong; masukkan email valid + sandi salah                           | Validasi per kolom tampil; sandi salah menampilkan _"Email atau kata sandi salah."_               | [ ]   | [ ]    |         |
| A-03 | Login & Logout            | Masuk dengan akun admin → klik _Keluar_ di sidebar                              | Masuk ke `/admin`; klik _Keluar_ menghapus sesi dan kembali ke `/admin/login`                     | [ ]   | [ ]    |         |
| A-04 | Token kedaluwarsa (`401`) | _(Mode API)_ Gunakan token tidak valid / kedaluwarsa lalu muat halaman admin    | Otomatis kembali ke `/admin/login` dengan banner kuning _"Sesi admin berakhir"_                   | [ ]   | [ ]    |         |
| A-05 | Buat & ubah event         | Buat event baru valid (cek muncul di daftar); klik _Ubah_ lalu simpan perubahan | Banner sukses muncul, halaman menggulir ke atas, daftar diperbarui; judul duplikat ditolak        | [ ]   | [ ]    |         |
| A-06 | Validasi target & hapus   | Isi target < jumlah pendaftar; coba hapus event yang sudah punya pendaftar      | Validasi menolak target < pendaftar; hapus butuh 2 klik konfirmasi dan menolak event berpendaftar | [ ]   | [ ]    |         |

---

## 6. Panel Admin — Pendaftar & Kehadiran (WBS 3.3.3)

| ID   | Skenario                | Langkah Uji                                                           | Hasil yang Diharapkan                                                                                                       | 360px | 1280px | Catatan |
| ---- | ----------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ----- | ------ | ------- |
| H-01 | Pilih event & cari      | Ganti pilihan event; ketik sebagian nama / no. HP di _Cari Pendaftar_ | Daftar & ringkasan jumlah _Terdaftar · Hadir_ ikut berubah; pencarian menyaring seketika                                    | [ ]   | [ ]    |         |
| H-02 | Tandai & batalkan hadir | Klik _Tandai Hadir_ pada 1 peserta, lalu klik _Batalkan Hadir_        | Tombol menampilkan loading singkat, badge berubah _Sudah Hadir_ ↔ _Terdaftar_, hitungan _Hadir_ di helper teks ikut berubah | [ ]   | [ ]    |         |
| H-03 | Empty state             | Buat event baru (0 pendaftar) lalu pilih di halaman Pendaftar         | Muncul empty state dengan tombol langkah berikutnya _"Buka Generator Promosi"_                                              | [ ]   | [ ]    |         |

---

## 7. Panel Admin — Generator Promosi AI (WBS 3.4.1–3.4.2)

| ID   | Skenario                         | Langkah Uji                                                                                                               | Hasil yang Diharapkan                                                                                                                                 | 360px | 1280px | Catatan |
| ---- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------ | ------- |
| G-01 | Label peringatan & empty state   | Buka `/admin/promosi`                                                                                                     | Banner kuning _"Draft AI — wajib ditinjau"_ tampil jelas; sebelum generate ada panduan langkah                                                        | [ ]   | [ ]    |         |
| G-02 | Generate & cek poster _in-frame_ | Pilih `Kelas Memasak Rempah Nusantara` → klik _Generate Caption & Gambar_                                                 | Muncul skeleton lalu pratinjau **4:5** & **9:16** berlabel _Draft AI_; seluruh teks judul, tanggal, dan lokasi **utuh dalam frame** (tidak terpotong) | [ ]   | [ ]    |         |
| G-03 | Unduh PNG 4:5 & 9:16             | Klik _Unduh 4:5 (PNG)_ dan _Unduh 9:16 (PNG)_ lalu buka file hasilnya                                                     | Kedua file PNG terunduh dengan proporsi benar dan teks utuh dalam frame                                                                               | [ ]   | [ ]    |         |
| G-04 | Sunting, salin, & generate ulang | Edit teks di kolom _Caption Instagram_, cek penghitung `/2200 karakter`, klik _Salin Caption_, lalu klik _Generate Ulang_ | Banner _"Caption tersalin"_ muncul; _Generate Ulang_ membuat variasi draft baru                                                                       | [ ]   | [ ]    |         |
| G-05 | Gagal gambar + Ulangi Gambar     | Pilih `Workshop Fermentasi Kluwek & Tempe` → generate pertama → klik _Ulangi Gambar_                                      | Pertama kali: caption tetap tersimpan, muncul alert _"Gambar gagal dibuat"_ + tombol _Ulangi Gambar_; setelah diulang kedua poster muncul             | [ ]   | [ ]    |         |

---

## 8. Panel Admin — Dashboard & Bantuan (WBS 3.5.1, 3.5.2, 3.6.2)

| ID   | Skenario                  | Langkah Uji                                                                                                        | Hasil yang Diharapkan                                                                                                  | 360px | 1280px | Catatan |
| ---- | ------------------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- | ----- | ------ | ------- |
| B-01 | Label wajib dashboard     | Buka `/admin/dashboard`                                                                                            | Terlihat badge & alert _**"Data synthetic"**_ serta badge _**"Hasil klasifikasi model AI"**_ di Panel Feedback         | [ ]   | [ ]    |         |
| B-02 | 4 KPI & tooltip definisi  | Hover / fokus keyboard / ketuk (di HP) ikon `i` pada 4 kartu KPI                                                   | Tooltip menampilkan nama metrik, rumus, dan penjelasan tanpa terpotong layar                                           | [ ]   | [ ]    |         |
| B-03 | Grafik interaktif & tabel | Hover / ketuk batang di _Target vs Pendaftar vs Hadir_ dan titik di _Tren Bulanan_; buka _"Lihat angka per bulan"_ | Tooltip angka tampil rapi dalam palet Javara; tabel per bulan menampilkan Fill, Attendance, dan jumlah event           | [ ]   | [ ]    |         |
| B-04 | Filter & Reset            | Ubah filter _Lokasi_, _Periode_, dan _Tema_ (termasuk kombinasi tanpa hasil)                                       | Grafik, KPI, dan feedback ikut berubah; muncul tombol _Reset_; bila 0 event muncul empty state + tombol _Reset filter_ | [ ]   | [ ]    |         |
| B-05 | Halaman Bantuan Admin     | Buka `/admin/bantuan` → buka/tutup semua akordeon                                                                  | Panduan alur admin dan tabel arti metrik terbuka mulus dan mudah dibaca                                                | [ ]   | [ ]    |         |

---

## Format Laporan Bug (untuk Zaky → Farrel)

Bila menemukan kendala saat pengujian, kirim laporan singkat ke Farrel dengan format berikut:

```text
ID Kasus Uji : (mis. G-02)
Perangkat    : (mis. Chrome Desktop 1280px / HP Android 360px)
Mode         : Dummy / API
Langkah      : 1) ... 2) ...
Hasil Aktual : ...
Seharusnya   : ...
Lampiran     : (screenshot / pesan console bila ada)
```
