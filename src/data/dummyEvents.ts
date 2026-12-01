import type { EventData } from '@/lib/types'

// Data dummy (synthetic) untuk pengembangan sebelum kontrak API (WBS 1.1.3) selesai.
export const dummyEvents: EventData[] = [
  {
    id: 'kelas-rempah-nusantara',
    judul: 'Kelas Memasak Rempah Nusantara',
    deskripsi:
      'Pelajari teknik mengolah andaliman, cabai jawa, fuli, dan gula aren organik menjadi hidangan artisan sehat bersama Chef Raka Pratama di Javara Culture Kemang.',
    tanggal: '2026-11-28',
    jam: '10:00 WIB',
    tempatNama: 'Javara Store Kemang, Jakarta Selatan',
    lokasi: 'Javara Store Kemang',
    kolaborator: 'Chef Raka Pratama & Komunitas Dapur Nusantara',
    agenda: [
      '10:00 WIB — Pengenalan rempah endemik & bahan pangan organik Javara',
      '11:00 WIB — Praktik memasak & sesi mencicipi di Javara Store Kemang',
    ],
    kuota: 30,
    terdaftar: 24,
    status: 'aktif',
  },
  {
    id: 'workshop-kluwek-tempe',
    judul: 'Workshop Fermentasi Kluwek & Tempe',
    deskripsi:
      'Mengenal proses fermentasi tradisional kluwek dan tempe, dari pemilihan bahan hingga cita rasa yang khas.',
    tanggal: '2026-11-29',
    jam: '09:30 WIB',
    tempatNama: 'Javara Store Kemang, Jakarta Selatan',
    lokasi: 'Javara Store Kemang',
    kolaborator: 'Komunitas Fermentasi Jakarta',
    agenda: [
      '09:30 WIB — Pengenalan mikroba dan bahan fermentasi',
      '11:00 WIB — Praktik membuat tempe dan olahan kluwek',
    ],
    kuota: 30,
    terdaftar: 27,
    status: 'aktif',
  },
  {
    id: 'jelajah-gula-aren-kopi',
    judul: 'Jelajah Gula Aren & Kopi Artisan',
    deskripsi: 'Sesi mencicipi dan meracik kopi dengan gula aren bersama petani mitra Javara.',
    tanggal: '2026-12-05',
    jam: '14:00 WIB',
    tempatNama: 'Lokasi Mitra Menteng, Jakarta Pusat',
    lokasi: 'Lokasi Mitra',
    kolaborator: 'Kedai Mitra Menteng',
    agenda: ['14:00 WIB — Cerita petani gula aren', '15:00 WIB — Meracik dan mencicipi kopi artisan'],
    kuota: 25,
    terdaftar: 15,
    status: 'draft',
  },
  {
    id: 'festival-jamu-nusantara',
    judul: 'Festival Jamu Nusantara',
    deskripsi: 'Mencicipi dan belajar meracik jamu dari rempah pilihan Nusantara.',
    tanggal: '2026-12-12',
    jam: '10:00 WIB',
    tempatNama: 'Javara Store Kemang, Jakarta Selatan',
    lokasi: 'Javara Store Kemang',
    kolaborator: 'Komunitas Jamu Tradisional',
    agenda: ['10:00 WIB — Pengenalan rempah jamu', '11:30 WIB — Praktik meracik jamu'],
    kuota: 20,
    terdaftar: 20,
    status: 'aktif',
  },
]
