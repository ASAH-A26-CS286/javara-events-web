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

| Skenario                                | Input / Target                                                        | Hasil yang Diharapkan                                                                             |
| --------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Login admin valid                       | `admin@javara.co.id` / `javara2026` (atau tombol isi akun demo)       | Masuk ke `/admin`                                                                                 |
| Event status draft                      | `/event/jelajah-gula-aren-kopi`                                       | Tidak muncul di Beranda; buka URL langsung tampil _"Event tidak ditemukan"_                       |
| Event kuota penuh                       | `Festival Jamu Nusantara` (`/event/festival-jamu-nusantara`)          | Tombol di detail _"Kuota Penuh"_ (nonaktif); buka `/daftar` langsung tampil alert kuota penuh     |
| Pendaftaran duplikat                    | Kontak `081234567890` di form daftar                                  | Gagal dengan pesan _"Kontak ini sudah terdaftar di event tersebut."_                              |
| Gagal upload gambar promosi (WBS 4.5.5) | Generate **pertama kali** untuk `Workshop Fermentasi Kluwek & Tempe`  | Caption tetap tampil; panel poster menampilkan _"Gambar gagal dibuat"_ + tombol _"Ulangi Gambar"_ |
| Cegah hapus event berpendaftar          | Klik tombol Hapus pada event dengan peserta > 0 di Sheet Kelola Event | Muncul panduan proaktif _"Tidak bisa dihapus (X pendaftar)"_ + tombol pintas **`Set ke Draft`**   |

---

## 1. Umum, Navigasi, Bahasa, & Aksesibilitas (WBS 3.1.2)

| ID   | Skenario                       | Langkah Uji                                                             | Hasil yang Diharapkan                                                                                                          | 360px | 1280px | Catatan |
| ---- | ------------------------------ | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ----- | ------ | ------- |
| U-01 | Floating navbar 3 fase         | Buka `/`, gulir perlahan melewati Hero ke bagian Event, Tentang, & FAQ  | Di puncak: transparan teks putih; selama hero: kaca gelap blur; setelah hero: floating bar terang solid + indikator scroll-spy | [ ]   | [ ]    |         |
| U-02 | Menu mobile & anchor           | Di 360px, ketuk tombol menu → pilih _Event_, _Tentang_, _FAQ_           | Menu turun mulus, halaman bergulir halus ke bagian yang dipilih, menu menutup                                                  | [ ]   | -      |         |
| U-03 | Redirect `/bantuan`            | Buka alamat `/bantuan` langsung                                         | Otomatis dialihkan ke `/#faq` dan menggulir ke bagian FAQ                                                                      | [ ]   | [ ]    |         |
| U-04 | Halaman 404                    | Buka alamat acak, mis. `/tidak-ada`                                     | Tampil kartu _"Halaman tidak ditemukan"_ dengan tombol _Kembali ke Beranda_ & _Lihat Daftar Event_                             | [ ]   | [ ]    |         |
| U-05 | Target sentuh & tidak overflow | Cek semua tombol, chip filter, input, tautan di 360px                   | Tinggi kontrol interaktif ≥ 44px; tidak ada konten terpotong atau gulir horizontal                                             | [ ]   | -      |         |
| U-06 | Navigasi keyboard              | Tekan `Tab` dari atas ke bawah di Beranda & Form                        | Fokus selalu terlihat (`outline` coklat), urutan logis, tombol aktif dengan `Enter`/`Space`                                    | -     | [ ]    |         |
| U-07 | `prefers-reduced-motion`       | Aktifkan _Emulate CSS prefers-reduced-motion: reduce_ di DevTools       | Skeleton shimmer, paralaks, 3D tilt, animasi muncul/transisi, & animasi grafik Recharts nonaktif                               | [ ]   | [ ]    |         |
| U-08 | Pengalih bahasa `ID \| EN`     | Klik tombol `ID \| EN` di navbar pada Beranda, Detail, Daftar, & Sukses | Seluruh teks peserta & _Tanya Javara_ berganti bahasa tanpa loncatan tinggi Hero; Panel Admin tetap berbahasa Indonesia        | [ ]   | [ ]    |         |

---

## 2. Halaman Peserta — Beranda & Detail Event (WBS 3.2.1)

| ID   | Skenario                      | Langkah Uji                                                                                                              | Hasil yang Diharapkan                                                                                                                                                                                         | 360px | 1280px | Catatan |
| ---- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------ | ------- |
| P-01 | Skeleton loading Beranda      | Muat ulang `/`                                                                                                           | Muncul skeleton kartu event & ringkasan hero (bukan teks "Memuat..." polos), lalu terganti mulus                                                                                                              | [ ]   | [ ]    |         |
| P-02 | Filter tema event             | Klik tiap chip tema (_Semua Event_, _Rempah_, _Fermentasi_, _Jamu_)                                                      | Indikator aktif bergeser mulus, daftar kartu tersaring sesuai tema; event _draft_ tidak muncul                                                                                                                | [ ]   | [ ]    |         |
| P-03 | Bagian FAQ                    | Buka & tutup item di `/#faq`                                                                                             | Akordeon membuka/menutup mulus (animasi grid), teks lega, ikon indikator berputar halus                                                                                                                       | [ ]   | [ ]    |         |
| P-04 | Detail event & tab            | Buka salah satu event aktif → pindah tab _Tentang_, _Agenda_, _Kolaborator_                                              | Info tanggal, lokasi, sisa kuota benar; garis indikator tab bergeser halus                                                                                                                                    | [ ]   | [ ]    |         |
| P-05 | Salin tautan & bagikan        | Klik _Salin Tautan_ di Detail Event                                                                                      | Label berubah sementara menjadi _"Tersalin"_ dengan ikon centang; URL masuk clipboard                                                                                                                         | [ ]   | [ ]    |         |
| P-06 | Bar Daftar mobile             | Di 360px, gulir halaman Detail Event aktif                                                                               | Bilah bawah tetap (_fixed_) tombol _Daftar Sekarang_ tidak bertabrakan dengan tombol _Tanya Javara_                                                                                                           | [ ]   | -      |         |
| P-07 | Event penuh / tidak ditemukan | Buka `/event/festival-jamu-nusantara` dan `/event/tidak-ada`                                                             | Event penuh: tombol _Kuota Penuh_ nonaktif; event tidak ada: alert _"Event tidak ditemukan"_ + tombol kembali                                                                                                 | [ ]   | [ ]    |         |
| P-08 | Galeri mitra kolaborasi       | Gulir ke bagian Kolaborator di Beranda; hover kartu logo di desktop                                                      | Tampil 8 logo mitra Javara (`public/mitra/`) rapi (2 kolom di 360px, 4 kolom di desktop) + efek warna/tilt                                                                                                    | [ ]   | [ ]    |         |
| P-09 | Muat lebih banyak event       | Mode API (dummy hanya punya 3 event aktif): buka `/#event` → klik _Muat lebih banyak_ sampai habis; lalu ganti chip tema | Awal tampil 6 kartu + teks _"Menampilkan 6 dari N event"_; tiap klik menambah 6 tanpa kartu lama berkedip, fokus pindah ke kartu baru pertama; tombol hilang saat semua tampil; ganti tema kembali ke 6 kartu | [ ]   | [ ]    |         |

---

## 3. Pendaftaran & Halaman Sukses + Telegram (WBS 3.2.2–3.2.5)

| ID   | Skenario                          | Langkah Uji                                                                                                    | Hasil yang Diharapkan                                                                                                                                                                                                | 360px | 1280px | Catatan |
| ---- | --------------------------------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------ | ------- |
| D-01 | Validasi, ikon, & ringkasan event | Klik _Daftar Sekarang_ saat kosong; isi nama 2 huruf; ketik email vs no. HP                                    | Auto-scroll ke alert jumlah galat + pesan merah spesifik; ikon kontak berganti `Phone`/`Mail`; kartu ringkasan event & sisa kursi tampil rapi                                                                        | [ ]   | [ ]    |         |
| D-02 | Daftar gagal (duplikat)           | Isi nama valid + kontak `081234567890` → kirim                                                                 | Tombol menampilkan spinner _"Mengirim..."_, lalu auto-scroll ke alert _"Pendaftaran gagal"_ dengan pesan duplikat                                                                                                    | [ ]   | [ ]    |         |
| D-03 | Daftar sukses **dengan** Telegram | Isi nama & HP/email valid, klik kartu centang _"Kirim pengingat dan permintaan feedback via Telegram"_ → kirim | Pindah ke `/sukses`, tampil **kartu tiket digital** (kode `JVR-XXXXXX`, detail peserta & event, tombol _Salin Kode_ → _Kode Tersalin_), tombol deep-link _"Aktifkan pengingat Telegram"_, & _"Tanya lewat Telegram"_ | [ ]   | [ ]    |         |
| D-04 | Daftar sukses **tanpa** Telegram  | Ulangi pendaftaran tanpa mencentang Telegram                                                                   | Pindah ke `/sukses`, tampil kartu tiket digital + alert info _"Pengingat Telegram tidak diaktifkan"_ + tombol _"Tanya lewat Telegram"_                                                                               | [ ]   | [ ]    |         |
| D-05 | Akses `/sukses` langsung          | Buka `/event/kelas-rempah-nusantara/sukses` langsung di tab baru                                               | Dialihkan aman kembali ke halaman detail event                                                                                                                                                                       | [ ]   | [ ]    |         |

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

## 5. Panel Admin — Login, Sidebar, & Kelola Event (WBS 3.3.1–3.3.2)

| ID   | Skenario                      | Langkah Uji                                                                                                                                        | Hasil yang Diharapkan                                                                                                                                                                | 360px | 1280px | Catatan |
| ---- | ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----- | ------ | ------- |
| A-01 | Proteksi rute admin           | Buka `/admin` atau `/admin/dashboard` saat belum login                                                                                             | Otomatis diarahkan ke `/admin/login`                                                                                                                                                 | [ ]   | [ ]    |         |
| A-02 | Login split-screen & validasi | Kirim form kosong; coba sandi salah; uji ikon lihat/sembunyikan kata sandi & isi akun demo                                                         | Validasi per kolom tampil; sandi salah menampilkan _"Email atau kata sandi salah."_; toggle sandi & auto-fill demo bekerja mulus                                                     | [ ]   | [ ]    |         |
| A-03 | Login & Logout                | Masuk dengan akun admin → klik _Keluar_ di sidebar                                                                                                 | Masuk ke `/admin`; klik _Keluar_ menghapus sesi dan kembali ke `/admin/login`                                                                                                        | [ ]   | [ ]    |         |
| A-04 | Token kedaluwarsa (`401`)     | _(Mode API)_ Gunakan token tidak valid / kedaluwarsa lalu muat halaman admin                                                                       | Otomatis kembali ke `/admin/login` dengan banner kuning _"Sesi admin berakhir"_                                                                                                      | [ ]   | [ ]    |         |
| A-05 | Buat/ubah event via `Sheet`   | Klik _Buat Event Baru_ & _Ubah_; uji dropdown shadcn _Lokasi_ & _Status_; simpan perubahan                                                         | `Sheet` meluncur mulus, dropdown tampil di atas overlay (`Esc` hanya menutup dropdown), daftar & 4 KPI sejajar 1 baris terbarui                                                      | [ ]   | [ ]    |         |
| A-06 | Sheet 360px, error, & hapus   | Di 360px: scroll ke bawah Sheet → klik _Simpan_ saat kosong; klik ikon `🗑` di event berpendaftar                                                   | Auto-scroll ke alert merah di atas form; footer 1 baris rapi; klik `🗑` menampilkan panduan _"Tidak bisa dihapus"_ + **`Set ke Draft`**                                               | [ ]   | [ ]    |         |
| A-07 | Sidebar hover & Situs Peserta | Hover menu di sidebar desktop; cek topbar di 360px                                                                                                 | Sorotan hover meluncur halus di sidebar desktop; tombol _Situs Peserta ↗_ tetap tampil dan mudah diakses di HP 360px                                                                 | [ ]   | [ ]    |         |
| A-08 | Paginasi Kelola Event         | _(Mode API, >10 event)_ Buka `/admin` → pindah ke halaman 3; ubah satu event di halaman itu lalu simpan; ganti tab status atau ketik di kolom cari | 10 baris per halaman dengan teks _"Menampilkan x–y dari z event"_; setelah simpan tetap di halaman 3; ganti tab/cari kembali ke halaman 1; di 360px nomor halaman diganti _"3 / 32"_ | [ ]   | [ ]    |         |

---

## 6. Panel Admin — Pendaftar & Kehadiran (WBS 3.3.3)

| ID   | Skenario                  | Langkah Uji                                                                                                                                   | Hasil yang Diharapkan                                                                                                                                                                                                                  | 360px | 1280px | Catatan |
| ---- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------ | ------- |
| H-01 | Deep-link, filter, & cari | Klik tombol _Pendaftar_ pada salah satu event di `/admin`; uji tab _Semua / Belum Hadir / Sudah Hadir_ & cari                                 | Terbuka langsung event terpilih (`?event=<id>`); 4 KPI & progress kehadiran sinkron; filter & pencarian bekerja seketika                                                                                                               | [ ]   | [ ]    |         |
| H-02 | Tandai & batalkan hadir   | Klik _Tandai Hadir_ pada 1 peserta, lalu klik _Batalkan_                                                                                      | Avatar inisial berubah ceklis hijau, baris tersorot hijau, badge & KPI progress naik, pill konfirmasi non-intrusif muncul sejenak                                                                                                      | [ ]   | [ ]    |         |
| H-03 | Empty state               | Buat event baru (0 pendaftar) lalu pilih di halaman Pendaftar                                                                                 | Muncul empty state dengan tombol langkah berikutnya _"Buka Generator Promosi"_ (`?event=<id>`)                                                                                                                                         | [ ]   | [ ]    |         |
| H-04 | Ekspor daftar hadir CSV   | Klik _Unduh CSV_ di tab _Semua_, lalu coba lagi di tab _Sudah Hadir_                                                                          | File `.csv` terunduh sesuai filter aktif, tombol berubah _`✓ CSV Terunduh`_, kolom nama/kontak/Telegram/status rapi di Excel                                                                                                           | [ ]   | [ ]    |         |
| H-05 | Paginasi pendaftar        | Buka event dengan 24 pendaftar → pindah ke halaman 2 dan 3; tandai hadir satu peserta di halaman 2; ganti tab filter atau ketik di kolom cari | 10 baris per halaman dengan teks _"Menampilkan x–y dari z pendaftar"_; check-in tidak memindah halaman; ganti filter/cari/event kembali ke halaman 1; _Unduh CSV_ tetap mengekspor semua baris hasil filter, bukan hanya halaman aktif | [ ]   | [ ]    |         |

---

## 7. Panel Admin — Generator Promosi AI (WBS 3.4.1–3.4.2)

| ID   | Skenario                           | Langkah Uji                                                                                                               | Hasil yang Diharapkan                                                                                                                         | 360px | 1280px | Catatan |
| ---- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------ | ------- |
| G-01 | Deep-link, peringatan, & ringkasan | Klik _Promosi AI_ dari salah satu event di `/admin`                                                                       | Event langsung terpilih (`?event=<id>`), strip ringkasan mini event tampil, dan banner kuning _"Draft AI — wajib ditinjau"_ terlihat jelas    | [ ]   | [ ]    |         |
| G-02 | Generate & cek poster _in-frame_   | Pilih `Kelas Memasak Rempah Nusantara` → klik _Generate Caption & Gambar_                                                 | Muncul skeleton lalu pratinjau **4:5** & **9:16** berlabel _Draft AI_; teks judul, tanggal, dan lokasi **utuh dalam frame** (tidak terpotong) | [ ]   | [ ]    |         |
| G-03 | Unduh PNG 4:5 & 9:16               | Klik _Unduh 4:5 (PNG)_ dan _Unduh 9:16 (PNG)_ lalu buka file hasilnya                                                     | Tombol menampilkan _`✓ Terunduh`_ selama 2 detik; kedua file PNG terunduh dengan proporsi benar dan teks utuh                                 | [ ]   | [ ]    |         |
| G-04 | Sunting, salin, & reset caption    | Edit _Caption Instagram_, cek progress bar `/2.200`, klik _Reset ke draf AI_, klik _Salin Caption_, lalu _Generate Ulang_ | Tombol _Salin Caption_ berubah hijau _`✓ Tersalin`_ (2 detik); _Reset ke draf AI_ mengembalikan teks awal; _Generate Ulang_ membuat draf baru | [ ]   | [ ]    |         |
| G-05 | Gagal gambar + Ulangi Gambar       | Pilih `Workshop Fermentasi Kluwek & Tempe` → generate pertama → klik _Ulangi Gambar_                                      | Pertama kali: caption tetap tersimpan, muncul alert _"Gambar gagal dibuat"_ + tombol _Ulangi Gambar_; setelah diulang kedua poster muncul     | [ ]   | [ ]    |         |
| G-06 | Lightbox pratinjau penuh poster    | Klik poster `4:5` → pindah ke `Story 9:16` di dalam modal → klik Unduh PNG → tekan `Esc`                                  | Modal pratinjau penuh tampil tajam, sakelar 4:5/9:16 & tombol unduh berfungsi, dan `Esc`/tombol `X` menutup modal dengan rapi                 | [ ]   | [ ]    |         |

---

## 8. Panel Admin — Dashboard & Bantuan (WBS 3.5.1, 3.5.2, 3.6.2)

| ID   | Skenario                          | Langkah Uji                                                                                                               | Hasil yang Diharapkan                                                                                                                    | 360px | 1280px | Catatan |
| ---- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------ | ------- |
| B-01 | Label wajib dashboard             | Buka `/admin/dashboard`                                                                                                   | Terlihat badge & alert _**"Data synthetic"**_ serta badge _**"Hasil klasifikasi model AI"**_ di Panel Feedback                           | [ ]   | [ ]    |         |
| B-02 | 4 KPI sejajar & tooltip definisi  | Cek 4 kartu KPI di desktop/mobile; hover / ketuk ikon `i` pada tiap KPI                                                   | 4 kartu putih sejajar 1 baris di desktop dengan ikon & progress bar; tooltip menampilkan rumus & arti tanpa terpotong                    | [ ]   | [ ]    |         |
| B-03 | Grafik interaktif & akordeon tren | Hover / ketuk batang _Target vs Pendaftar vs Hadir_ & titik _Tren Bulanan_; buka _"Lihat angka per bulan"_                | Tooltip angka tampil rapi; akordeon membuka/menutup mulus menampilkan tabel Fill, Attendance, dan jumlah event                           | [ ]   | [ ]    |         |
| B-04 | Filter & Reset                    | Ubah filter _Lokasi_, _Periode_, dan _Tema_ (termasuk kombinasi tanpa hasil)                                              | Grafik, KPI, dan feedback ikut berubah; muncul tombol _Reset_; bila 0 event muncul empty state + tombol _Reset filter_                   | [ ]   | [ ]    |         |
| B-05 | Halaman Bantuan Admin             | Buka `/admin/bantuan` → klik salah satu kartu 4 langkah alur kerja; buka/tutup akordeon panduan & metrik                  | Kartu alur kerja menavigasi ke halaman terkait; 2 kartu akordeon (panduan & rumus metrik) membuka/menutup mulus                          | [ ]   | [ ]    |         |
| B-06 | Tab & paginasi feedback           | Di Panel Feedback, cek tab default _Negatif_, buka halaman 2, lalu pindah ke _Positif_; coba tombol ‹ › dan nomor halaman | Tiap halaman 5 feedback dengan teks _"Menampilkan x–y dari z"_; pindah tab/filter kembali ke halaman 1; di 360px nomor diganti _"2 / 4"_ | [ ]   | [ ]    |         |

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
