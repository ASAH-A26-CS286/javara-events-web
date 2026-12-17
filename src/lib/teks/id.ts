import type { Tema } from '@/lib/types'

/**
 * Kamus teks antarmuka peserta dalam Bahasa Indonesia. Kamus ini menjadi acuan bentuk: `Teks` diturunkan dari objek ini,
 * sehingga kamus bahasa lain (mis. `en.ts`) gagal di-build bila ada kunci yang hilang, berlebih, atau salah tipe.
 * Teks berparameter ditulis sebagai fungsi. Panel admin belum memakai kamus ini karena masih berbahasa Indonesia saja.
 */
export const id = {
  meta: {
    /** Locale untuk `toLocaleDateString`. */
    lokal: 'id-ID',
    judulDokumen: 'Javara Culture — Event & Pengalaman Pangan Nusantara',
  },

  umum: {
    cobaLagi: 'Coba lagi',
    eventTidakDitemukan: 'Event tidak ditemukan',
    kembaliKeDaftarEvent: 'Kembali ke Daftar Event',
    lihatEventLain: 'Lihat event lain',
    daftarSekarang: 'Daftar Sekarang',
    daftarEvent: 'Daftar Event',
    lihatFaq: 'Lihat FAQ',
    langkah: {
      label: 'Langkah pendaftaran',
      isiData: 'Isi Data',
      kodeTelegram: 'Kode & Telegram',
    },
  },

  pilihBahasa: {
    label: 'Pilih bahasa',
  },

  layout: {
    menu: { event: 'Event', tentang: 'Tentang', faq: 'FAQ' },
    keBeranda: 'Javara Events, ke beranda',
    menuUtama: 'Menu utama',
    bukaMenu: 'Buka menu',
    tutupMenu: 'Tutup menu',
    footerDeskripsi: 'Kelas dan pengalaman pangan dari Javara Culture. Prototype capstone A26-CS286.',
    tautanFooter: 'Tautan footer',
    footerEvent: 'Event',
  },

  /** Label enum tema v1.2. */
  tema: {
    shop: 'Belanja',
    eat: 'Kuliner',
    learn: 'Kelas & Belajar',
    artisan_collab: 'Kolaborasi Artisan',
    workshop_tasting: 'Workshop & Cicip',
  } satisfies Record<Tema, string>,

  kuota: {
    penuh: 'Kuota Penuh',
    hampirPenuh: (sisa: number) => `Hampir Penuh · ${sisa} kursi`,
    tersedia: (sisa: number, kuota: number) => `Kuota Tersedia · ${sisa} dari ${kuota} kursi`,
  },

  kolaboratorMandiri: 'Javara Culture (Mandiri)',

  kartuEvent: {
    lihatDetail: 'Lihat Detail',
    lihatDetailDaftar: 'Lihat Detail & Daftar',
  },

  tidakDitemukan: {
    kode: 'Galat 404',
    judul: 'Halaman tidak ditemukan',
    deskripsi:
      'Tautan yang Anda buka mungkin sudah berubah, dihapus, atau alamatnya keliru. Silakan kembali ke beranda untuk melihat daftar event Javara.',
    keBeranda: 'Kembali ke Beranda',
    lihatEvent: 'Lihat Daftar Event',
  },

  beranda: {
    hero: {
      judul: ['Tempat pangan', 'nusantara bertemu', 'komunitas.'],
      deskripsi:
        'Kelas, workshop, dan pengalaman pangan dari Javara Culture. Temukan event, daftar dalam beberapa langkah, dan tanya apa saja ke asisten Tanya Javara.',
      jelajahi: 'Jelajahi Event',
      caraDaftar: 'Cara Mendaftar',
      ringkasan: 'Ringkasan',
      eventTerbuka: 'event terbuka',
      kursiTersedia: 'kursi tersedia',
      lokasi: 'Kemang & lokasi mitra',
    },
    event: {
      label: 'Kegiatan & workshop',
      judul: ['Komunitas pangan', 'yang bergerak bersama.'],
      deskripsi: 'Pilih event dari Javara Store Kemang atau lokasi mitra, lalu daftar dalam beberapa langkah.',
      filter: 'Filter tema',
      semua: 'Semua Event',
      memuat: 'Memuat daftar event',
      galatMuat: 'Daftar event belum bisa dimuat',
      kosongJudul: 'Belum ada event untuk tema ini',
      kosongDeskripsi: 'Coba pilih tema lain, atau lihat jawaban di bagian FAQ.',
      lihatSemua: 'Lihat semua event',
      ringkasJumlah: (tampil: number, total: number) => `Menampilkan ${tampil} dari ${total} event`,
      muatLagi: 'Muat lebih banyak',
    },
    pita: {
      butir: [
        'Rempah Endemik Nusantara',
        'Fermentasi Tradisional',
        'Jamu & Herbal Artisan',
        'Kopi & Gula Aren Organik',
        'Javara Culture Kemang',
        'Komunitas Pangan Lokal',
      ],
      label: 'Tema pangan Javara',
      putar: 'Putar pita berjalan',
      jeda: 'Jeda pita berjalan',
    },
    langkah: {
      label: 'Mudah diikuti',
      /** Baris terakhir diberi warna aksen. */
      judul: ['Daftar. Datang. Ngobrol.', 'Tanpa ribet.'],
      deskripsi: 'Tidak perlu membuat akun. Cukup tiga langkah, dan kamu bisa bertanya ke Tanya Javara kapan saja.',
      tombol: 'Lihat Event Mendatang',
      butir: [
        { t: 'Pilih event', d: 'Jelajahi kelas dan workshop, lihat jadwal, lokasi, dan sisa kursi.' },
        { t: 'Daftar tanpa akun', d: 'Isi nama dan nomor HP atau email. Kode pendaftaran langsung kamu terima.' },
        {
          t: 'Datang dan ngobrol',
          d: 'Hadir di lokasi, bertemu pengisi acara, lalu tanya apa saja. Pengingat Telegram bersifat opsional.',
        },
      ],
    },
    fitur: {
      label: 'Yang kamu dapat',
      judul: ['Belajar langsung dari', 'bahan dan pembuatnya.'],
      utamaJudul: 'Kelas praktik',
      utamaDeskripsi:
        'Mengolah bahan pangan Nusantara langsung dengan tangan sendiri, dipandu pengisi acara yang berpengalaman. Pulang membawa keterampilan, bukan hanya cerita.',
      kolaboratorJudul: 'Bertemu kolaborator',
      kolaboratorDeskripsi:
        'Setiap event menghadirkan chef, komunitas, atau kedai mitra sehingga kamu bisa berdiskusi langsung.',
      telegramJudul: 'Pengingat Telegram',
      telegramDeskripsi:
        'Aktifkan pengingat H-1 lewat Telegram saat mendaftar. Opsional dan bisa dihentikan kapan saja.',
    },
    kolaborator: {
      label: 'Kolaborator',
      judul: ['Kenali mitra dan', 'komunitas kolaborasi kami.'],
      ajakanJudul: 'Ingin berkolaborasi?',
      ajakanDeskripsi:
        'Punya komunitas, kelas, atau kedai yang cocok dengan Javara Culture? Sampaikan lewat bot Telegram, admin akan membalas di sana.',
      hubungiAdmin: 'Hubungi admin',
      galeri: 'Brand & komunitas yang pernah berkolaborasi',
    },
    kutipan: {
      label: 'Kata peserta',
      judul: ['Pulang dengan cerita dan', 'keterampilan baru.'],
      /** Contoh dari data feedback synthetic tim (lihat dashboard). Bukan ulasan nyata peserta. */
      butir: [
        {
          k: 'Pengajarnya ramah, hasilnya bisa langsung dipraktikkan di rumah.',
          dari: 'Peserta Kelas Rempah Nusantara',
        },
        { k: 'Pertama kali bikin tempe sendiri, mudah diikuti.', dari: 'Peserta Dasar Fermentasi Tempe' },
        { k: 'Banyak variasi jamu dan boleh dicicipi semua.', dari: 'Peserta Festival Jamu Nusantara' },
      ],
      catatan: 'Contoh kutipan dari data feedback synthetic untuk prototipe ini, bukan ulasan peserta nyata.',
    },
    faq: {
      judul: 'Pertanyaan umum.',
      butir: [
        {
          t: 'Bagaimana cara mendaftar event?',
          j: 'Buka bagian Event, pilih event, tekan Daftar Sekarang, isi nama dan nomor HP atau email, lalu kirim. Kamu akan mendapat kode pendaftaran di halaman konfirmasi.',
        },
        {
          t: 'Apa gunanya menautkan Telegram?',
          j: 'Telegram dipakai untuk pengingat event dan pesan feedback setelah acara. Menautkan Telegram bersifat opsional. Tanpa itu, kamu tetap terdaftar.',
        },
        {
          t: 'Kuota event sudah penuh, apa yang bisa dilakukan?',
          j: 'Pendaftaran ditutup otomatis saat kuota habis. Pantau bagian Event untuk melihat sesi lain yang masih dibuka.',
        },
        {
          t: 'Siapa yang menjawab di Tanya Javara?',
          j: 'Tanya Javara adalah asisten otomatis yang menjawab dari informasi event. Jawabannya bisa kurang tepat, jadi periksa detail penting seperti jam dan lokasi di halaman event.',
        },
        {
          t: 'Data apa yang saya berikan, dan untuk apa?',
          j: 'Nama dan kontak hanya dipakai untuk pendaftaran, pengingat, dan menghubungi kamu terkait event yang kamu ikuti.',
        },
      ],
    },
    penutup: {
      judul: 'Siap ikut event berikutnya?',
      deskripsi:
        'Pilih event yang sesuai, daftar dalam beberapa langkah, dan tanya langsung ke Tanya Javara bila ada yang belum jelas.',
    },
  },

  detail: {
    memuat: 'Memuat detail event',
    galatMuat: 'Detail event belum bisa dimuat',
    tidakDitemukanDeskripsi: 'Event mungkin sudah dihapus atau alamatnya salah.',
    semuaEvent: 'Semua Event',
    bagikan: 'Bagikan',
    salinTautan: 'Salin Tautan',
    tersalin: 'Tersalin',
    lokasiMitra: 'Di lokasi mitra',
    lokasiJavara: 'Di Javara',
    temaKolaborator: 'Tema dan kolaborator',
    gratis: 'Gratis',
    bersama: (nama: string) => `Bersama ${nama}`,
    info: {
      tanggal: 'Tanggal & Waktu',
      lokasi: 'Lokasi',
      subMitra: 'Lokasi mitra',
      subJavara: 'Toko Javara',
      kuota: 'Kuota & Peserta',
      terdaftar: (n: number) => `${n} terdaftar`,
      sisa: (sisa: number, kuota: number) => `Sisa ${sisa} dari ${kuota} kursi`,
    },
    isiEvent: 'Isi event',
    tab: { Tentang: 'Tentang', Agenda: 'Agenda', Kolaborator: 'Kolaborator' },
    ringkasan: (tanggal: string, tempat: string, kuota: number) =>
      `${tanggal} di ${tempat}. Pendaftaran gratis, kursi terbatas ${kuota} orang.`,
    deskripsiKosong: 'Rincian lengkap kegiatan akan disampaikan saat sesi dimulai di lokasi.',
    agendaKosong: 'Susunan sesi lengkap akan disampaikan langsung saat acara dibuka di lokasi.',
    kolaboratorEvent: 'Kolaborator event',
    acaraMandiri: 'Acara mandiri Javara Culture',
    pendaftaran: 'Pendaftaran',
    statusPendaftaran: 'Status Pendaftaran',
    statusPenuh: 'Penuh',
    statusDibuka: 'Dibuka',
    kursiTerisi: (terdaftar: number, kuota: number) => `${terdaftar} dari ${kuota} kursi terisi`,
    kuotaPenuh: 'Kuota Penuh',
    catatanDaftar: 'Pendaftaran gratis. Pengingat lewat Telegram bersifat opsional.',
  },

  pendaftaran: {
    memuat: 'Memuat form pendaftaran',
    galatMuat: 'Form belum bisa dimuat',
    penuhJudul: 'Kuota event ini sudah penuh',
    penuhDeskripsi: 'Silakan pilih event lain.',
    kembali: 'Kembali ke detail event',
    judul: 'Form Pendaftaran',
    deskripsi: 'Tanpa perlu membuat akun — isi nama lengkap dan kontak aktif untuk mengamankan kursi gratis.',
    dataPeserta: 'Data Peserta',
    galatFormJudul: 'Pendaftaran belum bisa dikirim',
    galatFormIsi: (jumlah: number) => `Periksa ${jumlah} kolom yang ditandai merah, lalu kirim lagi.`,
    gagal: 'Pendaftaran gagal',
    nama: {
      label: 'Nama Lengkap *',
      placeholder: 'Masukkan nama lengkap',
      bantuan: 'Akan tampil di daftar hadir saat check-in.',
    },
    kontak: {
      label: 'No. HP atau Email *',
      placeholder: '0812xxxxxxxx atau nama@email.com',
      bantuan: 'Dipakai admin untuk konfirmasi kehadiran.',
    },
    telegram: {
      judul: 'Kirim pengingat dan permintaan feedback via Telegram',
      opsional: 'Opsional',
      deskripsi: 'Opsional. Anda bisa berhenti kapan saja dengan perintah /stop di bot.',
    },
    mengirim: 'Mengirim...',
    catatanPrivasi: 'Gratis · Kontak hanya digunakan untuk konfirmasi kehadiran event Javara.',
    bersama: (nama: string) => `Bersama ${nama}`,
    lokasiMitra: 'Lokasi mitra',
    lokasiJavara: 'Javara Store Kemang',
    terdaftar: (terdaftar: number, kuota: number) => `${terdaftar}/${kuota} terdaftar`,
    sisa: (sisa: number) => `Sisa ${sisa} kursi`,
    /** Pesan validasi dan galat dari `lib/registrasi.ts`. */
    galat: {
      namaWajib: 'Nama lengkap wajib diisi.',
      namaMin: 'Nama minimal 3 karakter.',
      namaMaks: 'Nama maksimal 80 karakter.',
      kontakWajib: 'No. HP atau email wajib diisi.',
      kontakFormat: 'Gunakan no. HP (contoh 081234567890) atau email yang valid.',
      eventTidakAda: 'Event tidak ditemukan.',
      kuotaPenuh: 'Maaf, kuota event ini sudah penuh.',
      kontakTerdaftar: 'Kontak ini sudah terdaftar di event tersebut.',
    },
  },

  sukses: {
    judul: 'Pendaftaran berhasil',
    terimaKasih: (nama: string) =>
      `Terima kasih, ${nama}. Simpan kode pendaftaran di bawah ini untuk check-in di lokasi.`,
    kode: 'Kode pendaftaran',
    kodeTersalin: 'Kode Tersalin',
    salinKode: 'Salin Kode',
    peserta: 'Nama Peserta',
    jadwal: 'Jadwal',
    lokasi: 'Lokasi',
    aktifkanTelegram: 'Aktifkan pengingat Telegram',
    satuLangkah: '1 langkah lagi',
    telegramDeskripsi:
      'Ketuk tombol di bawah lalu tekan Start di Telegram agar pengingat H-1 dan permintaan feedback bisa dikirim.',
    telegramMatiJudul: 'Pengingat Telegram tidak diaktifkan',
    telegramMatiIsi: 'Anda tetap bisa bertanya kapan saja lewat bot Telegram Javara.',
    tanyaTelegram: 'Tanya lewat Telegram',
    lihatEventLain: 'Lihat event lain',
  },

  chat: {
    nama: 'Tanya Javara',
    sapaan: 'Halo! Saya Asisten Otomatis Javara. Tanyakan jadwal event, cara daftar, atau lokasi Javara Store Kemang.',
    asisten: 'Asisten otomatis',
    sumber: (sumber: string) => `Asisten otomatis · Sumber: ${sumber}`,
    cepat: ['Cara daftar?', 'Lokasi Javara Kemang?', 'Event apa yang akan datang?'],
    galatSibuk: 'Maaf, layanan sedang sibuk. Silakan coba lagi beberapa saat lagi atau hubungi admin lewat Telegram.',
    subjudul: 'Asisten otomatis · Sesi anonim',
    ulangi: 'Ulangi obrolan',
    tutup: 'Tutup chat',
    lencana: 'Asisten otomatis · Tanpa login',
    anda: 'Anda',
    memprosesSr: 'Sedang memproses pertanyaan Anda',
    menjawab: 'Asisten otomatis sedang menjawab...',
    batasTercapai: 'Batas pesan tercapai · Mohon tunggu sejenak',
    gagalMemproses: 'Gagal memproses',
    cobaUlang: 'Coba ulang',
    tulisLabel: 'Tulis pertanyaan',
    tulisPlaceholder: 'Tulis pertanyaan...',
    kirim: 'Kirim pesan',
    /** Teks dari `lib/chat.ts`: pesan batas kirim dan jawaban dummy berbasis kata kunci. */
    batas: (maks: number, tunggu: number) =>
      `Terlalu banyak pesan dalam 1 menit (maks. ${maks} pesan/menit). Silakan tunggu sekitar ${tunggu} detik sebelum mencoba lagi.`,
    dummy: {
      admin: {
        balasan: (bot: string) =>
          `Untuk bicara dengan admin, silakan lanjutkan lewat bot Telegram Javara: https://t.me/${bot}. Admin akan membalas di sana.`,
        sumber: 'Arahan ke bot Telegram',
      },
      daftar: {
        balasan:
          'Cara daftar: 1) buka halaman detail event, 2) tekan "Daftar Sekarang", 3) isi nama dan nomor HP atau email, 4) kirim. Anda akan mendapat kode pendaftaran. Pendaftaran gratis.',
        sumber: 'Panduan pendaftaran Javara',
      },
      event: {
        butir: (judul: string, tanggal: string, sisa: number) => `• ${judul}, ${tanggal} (sisa ${sisa} kursi)`,
        sedangDibuka: (judul: string, tanggal: string, jam: string) =>
          `Event yang sedang Anda buka: ${judul}, ${tanggal} pukul ${jam}.`,
        mendatang: 'Event mendatang:',
        sumber: 'Data event Javara',
      },
      lokasi: {
        balasan:
          'Javara Store Kemang berada di Jakarta Selatan dan menjadi lokasi utama kelas serta workshop Javara Culture. Sebagian event diadakan di lokasi mitra, alamat lengkap ada di halaman detail event.',
        sumber: 'Info publik Javara',
      },
      luarKonteks: {
        balasan:
          'Maaf, saya hanya bisa membantu seputar event dan pendaftaran Javara. Coba tanyakan jadwal event, cara daftar, atau lokasi Javara Store Kemang.',
        sumber: 'Di luar konteks',
      },
    },
  },
}

export type Teks = typeof id
