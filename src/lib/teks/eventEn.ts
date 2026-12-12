import type { EventData } from '@/lib/types'

export type SalinanEvent = Partial<Pick<EventData, 'judul' | 'deskripsi' | 'tempatNama' | 'kolaborator' | 'agenda'>>

/** Terjemahan opsional untuk 4 event dummy saat mode EN aktif; data asli dari BE tetap tampil apa adanya. */
export const salinanEventEn: Record<string, SalinanEvent> = {
  'kelas-rempah-nusantara': {
    judul: 'Indonesian Spice Cooking Class',
    deskripsi:
      'Learn how to craft dishes with andaliman pepper, Javanese long pepper, mace, and organic palm sugar alongside Chef Raka Pratama at Javara Culture Kemang.',
    tempatNama: 'Javara Store Kemang, South Jakarta',
    kolaborator: 'Chef Raka Pratama & Nusantara Kitchen Community',
    agenda: [
      '10:00 WIB — Introduction to endemic spices & organic Javara ingredients',
      '11:00 WIB — Hands-on cooking & tasting session at Javara Store Kemang',
    ],
  },
  'workshop-kluwek-tempe': {
    judul: 'Kluwek & Tempe Fermentation Workshop',
    deskripsi:
      'Explore traditional kluwek and tempe fermentation—from selecting raw ingredients to unlocking deep artisanal flavor.',
    tempatNama: 'Javara Store Kemang, South Jakarta',
    kolaborator: 'Jakarta Fermentation Community',
    agenda: [
      '09:30 WIB — Introduction to fermentation cultures and ingredients',
      '11:00 WIB — Hands-on tempe making & kluwek preparation',
    ],
  },
  'jelajah-gula-aren-kopi': {
    judul: 'Palm Sugar & Artisan Coffee Tasting',
    deskripsi:
      'Taste and brew specialty Indonesian coffee paired with organic palm sugar alongside Javara partner farmers.',
    tempatNama: 'Partner Venue Menteng, Central Jakarta',
    kolaborator: 'Menteng Partner Roastery',
    agenda: [
      '14:00 WIB — Stories from organic palm sugar farmers',
      '15:00 WIB — Artisan coffee brewing and tasting session',
    ],
  },
  'festival-jamu-nusantara': {
    judul: 'Nusantara Jamu Heritage Festival',
    deskripsi:
      'Taste and learn how to craft traditional herbal jamu tonics using selected Indonesian roots and spices.',
    tempatNama: 'Javara Store Kemang, South Jakarta',
    kolaborator: 'Traditional Jamu Community',
    agenda: [
      '10:00 WIB — Introduction to Indonesian herbal roots & spices',
      '11:30 WIB — Hands-on jamu brewing session',
    ],
  },
}
