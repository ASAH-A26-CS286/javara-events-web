# Aset Pihak Ketiga

Daftar gambar di `public/` yang bukan buatan tim: logo merek mitra dan foto. Setiap aset harus punya sumber yang tercatat dan izin yang jelas sebelum situs dipublikasikan atau didemokan.

Berkas ini sengaja diletakkan di root repo, bukan di `public/`. Semua isi `public/` ikut ter-deploy dan bisa dibuka siapa saja di situs.

## Cara mengisi

1. **Sumber.** Pengunggah aset menulis URL tempat berkas diambil (situs resmi, akun media sosial, press kit, atau kiriman langsung dari mitra).
2. **Izin.** Konfirmasi ke pihak Javara:
   - apakah merek tersebut benar pernah berkolaborasi dengan Javara Culture;
   - apakah logonya boleh ditampilkan di situs event.
3. **Bukti.** Catat tanggal dan bentuk konfirmasi (email, pesan WhatsApp, notulen rapat) di kolom Catatan. Simpan buktinya di folder tim, jangan di repo.
4. **Status.** Ubah kolom Izin dan Klaim kolaborasi menjadi `Dikonfirmasi (tanggal)` atau `Ditolak`. Aset yang ditolak dihapus dari `public/` dan dari kode.

Nilai status yang dipakai: `Belum dicatat`, `Belum dikonfirmasi`, `Dikonfirmasi (tanggal)`, `Ditolak`.

## Logo mitra (`public/mitra/`)

Ditambahkan oleh Farrel di commit `041f27c` (2 Des 2026, PR #7) dan dipakai di bagian Kolaborator Beranda (`mitraTerdahulu` di `src/pages/EventList.tsx`). Metadata berkas sudah bersih, jadi sumber tidak bisa ditelusuri dari berkasnya sendiri.

| No  | Mitra               | Berkas                    | Dimensi (px) | Ukuran | Sumber        | Izin logo          | Klaim kolaborasi   | Catatan                                          |
| --- | ------------------- | ------------------------- | ------------ | ------ | ------------- | ------------------ | ------------------ | ------------------------------------------------ |
| M1  | Seniman Pangan      | `seniman-pangan.jpg`      | 500 × 500    | 23 KB  | Belum dicatat | Belum dikonfirmasi | Belum dikonfirmasi |                                                  |
| M2  | Gandeng Pangan      | `gandeng-pangan.jpeg`     | 225 × 225    | 5 KB   | Belum dicatat | Belum dikonfirmasi | Belum dikonfirmasi | Resolusi rendah, terlihat buram di layar retina. |
| M3  | Masak.tv            | `masak-tv.jpg`            | 900 × 900    | 39 KB  | Belum dicatat | Belum dikonfirmasi | Belum dikonfirmasi |                                                  |
| M4  | Tastemade Indonesia | `tastemade-indonesia.png` | 554 × 554    | 9 KB   | Belum dicatat | Belum dikonfirmasi | Belum dikonfirmasi |                                                  |
| M5  | Gastronusa          | `gastronusa.jpg`          | 900 × 900    | 42 KB  | Belum dicatat | Belum dikonfirmasi | Belum dikonfirmasi |                                                  |
| M6  | Chatime Atealier    | `chatime-atealier.jpeg`   | 447 × 447    | 9 KB   | Belum dicatat | Belum dikonfirmasi | Belum dikonfirmasi |                                                  |
| M7  | Eco Tourism Bali    | `eco-tourism-bali.jpeg`   | 447 × 447    | 21 KB  | Belum dicatat | Belum dikonfirmasi | Belum dikonfirmasi |                                                  |
| M8  | Asa Rén             | `asa-ren.jpeg`            | 800 × 800    | 15 KB  | Belum dicatat | Belum dikonfirmasi | Belum dikonfirmasi |                                                  |

## Foto

| No  | Aset             | Berkas                    | Dimensi (px) | Ukuran | Dipakai di                                                | Sumber        | Izin               | Catatan                                                                                                        |
| --- | ---------------- | ------------------------- | ------------ | ------ | --------------------------------------------------------- | ------------- | ------------------ | -------------------------------------------------------------------------------------------------------------- |
| F1  | Foto rempah hero | `public/hero-rempah.webp` | 1200 × 800   | 285 KB | Hero Beranda (`EventList.tsx`), panel kanan Login (PR #9) | Belum dicatat | Belum dikonfirmasi | Ditambahkan Farrel di commit `d673258` (28 Nov 2026). Sudah tercatat sebagai pekerjaan terbuka di `CLAUDE.md`. |

## Terkait

- `SPRINT-2.md` butir 1.5A (logo mitra, PR #7) dan 1.5B (foto hero di Login, PR #9).
