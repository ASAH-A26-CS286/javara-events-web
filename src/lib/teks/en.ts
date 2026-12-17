import type { Teks } from './id'

/** Kamus teks antarmuka peserta dalam Bahasa Inggris. Bentuknya wajib sama dengan `id.ts` (dicek saat build). */
export const en: Teks = {
  meta: {
    lokal: 'en-US',
    judulDokumen: 'Javara Culture — Indonesian Food Events & Workshops',
  },

  umum: {
    cobaLagi: 'Try again',
    eventTidakDitemukan: 'Event not found',
    kembaliKeDaftarEvent: 'Back to Events',
    lihatEventLain: 'View other events',
    daftarSekarang: 'Register Now',
    daftarEvent: 'Register Event',
    lihatFaq: 'View FAQ',
    langkah: {
      label: 'Registration steps',
      isiData: 'Your Details',
      kodeTelegram: 'Pass & Telegram',
    },
  },

  pilihBahasa: {
    label: 'Choose language',
  },

  layout: {
    menu: { event: 'Events', tentang: 'About', faq: 'FAQ' },
    keBeranda: 'Javara Events, go to home',
    menuUtama: 'Main navigation',
    bukaMenu: 'Open menu',
    tutupMenu: 'Close menu',
    footerDeskripsi:
      'Indonesian food classes and culinary experiences by Javara Culture. Capstone prototype A26-CS286.',
    tautanFooter: 'Footer links',
    footerEvent: 'Events',
  },

  tema: {
    shop: 'Shop',
    eat: 'Eat',
    learn: 'Learn',
    artisan_collab: 'Artisan Collab',
    workshop_tasting: 'Workshop & Tasting',
  },

  kuota: {
    penuh: 'Sold Out',
    hampirPenuh: (sisa) => `Almost Full · ${sisa} ${sisa === 1 ? 'seat' : 'seats'} left`,
    tersedia: (sisa, kuota) => `Open · ${sisa} of ${kuota} seats`,
  },

  kolaboratorMandiri: 'Javara Culture (Independent)',

  kartuEvent: {
    lihatDetail: 'View Details',
    lihatDetailDaftar: 'View Details & Register',
  },

  tidakDitemukan: {
    kode: 'Error 404',
    judul: 'Page not found',
    deskripsi:
      'The link you opened may have moved, been removed, or contain a typo. Head back home to browse Javara events.',
    keBeranda: 'Back to Home',
    lihatEvent: 'Browse Events',
  },

  beranda: {
    hero: {
      judul: ['Where Indonesian', 'food meets', 'community.'],
      deskripsi:
        'Classes, workshops, and food experiences by Javara Culture. Browse events, register in minutes, and ask our Tanya Javara assistant anytime.',
      jelajahi: 'Explore Events',
      caraDaftar: 'How to Register',
      ringkasan: 'Summary',
      eventTerbuka: 'open events',
      kursiTersedia: 'seats available',
      lokasi: 'Kemang & partner venues',
    },
    event: {
      label: 'Events & workshops',
      judul: ['A food community', 'moving together.'],
      deskripsi: 'Choose a session at Javara Store Kemang or our partner venues, and register in just a few steps.',
      filter: 'Filter by theme',
      semua: 'All Events',
      memuat: 'Loading events',
      galatMuat: 'Unable to load events',
      kosongJudul: 'No events for this theme yet',
      kosongDeskripsi: 'Try picking another theme, or check our FAQ section.',
      lihatSemua: 'View all events',
      ringkasJumlah: (tampil, total) => `Showing ${tampil} of ${total} events`,
      muatLagi: 'Load more',
    },
    pita: {
      butir: [
        'Endemic Indonesian Spices',
        'Traditional Fermentation',
        'Artisan Jamu & Botanicals',
        'Organic Palm Sugar & Coffee',
        'Javara Culture Kemang',
        'Local Food Community',
      ],
      label: 'Javara food heritage themes',
      putar: 'Play scrolling banner',
      jeda: 'Pause scrolling banner',
    },
    langkah: {
      label: 'Easy to join',
      judul: ['Register. Come. Connect.', 'Zero hassle.'],
      deskripsi: 'No sign-up or password needed. Just three simple steps, and you can chat with Tanya Javara anytime.',
      tombol: 'View Upcoming Events',
      butir: [
        { t: 'Pick an event', d: 'Browse classes and workshops, check schedules, venues, and live seat availability.' },
        {
          t: 'Register without an account',
          d: 'Enter your name and phone number or email. You will receive your registration code right away.',
        },
        {
          t: 'Show up & connect',
          d: 'Join the session in person, meet our culinary hosts, and ask anything. Telegram reminders are optional.',
        },
      ],
    },
    fitur: {
      label: 'What you get',
      judul: ['Learn directly from the', 'ingredients and makers.'],
      utamaJudul: 'Hands-on workshops',
      utamaDeskripsi:
        'Craft authentic Indonesian heritage ingredients by hand, guided by experienced culinary hosts. Leave with real skills, not just notes.',
      kolaboratorJudul: 'Meet our collaborators',
      kolaboratorDeskripsi:
        'Each session brings together chefs, artisans, and local communities for direct conversation.',
      telegramJudul: 'Telegram reminders',
      telegramDeskripsi: 'Turn on optional H-1 reminders via Telegram when registering. You can opt out anytime.',
    },
    kolaborator: {
      label: 'Collaborators',
      judul: ['Meet the partners and', 'communities we work with.'],
      ajakanJudul: 'Want to collaborate?',
      ajakanDeskripsi:
        'Have a community, workshop, or partner venue that fits Javara Culture? Reach out via our Telegram bot and our admin will follow up.',
      hubungiAdmin: 'Contact admin',
      galeri: 'Brands & communities we have collaborated with',
    },
    kutipan: {
      label: 'Participant voices',
      judul: ['Leave with stories and', 'hands-on new skills.'],
      butir: [
        {
          k: 'The instructor was warm and welcoming, and I could immediately recreate the dishes at home.',
          dari: 'Indonesian Spice Cooking Class Participant',
        },
        {
          k: 'My first time making tempe from scratch—super clear and easy to follow.',
          dari: 'Tempe Fermentation Basics Participant',
        },
        {
          k: 'So many herbal jamu varieties and we got to taste every single one.',
          dari: 'Nusantara Jamu Festival Participant',
        },
      ],
      catatan:
        'Sample quotes sourced from our team synthetic feedback dataset for this prototype, not real participant reviews.',
    },
    faq: {
      judul: 'Frequently asked questions.',
      butir: [
        {
          t: 'How do I register for an event?',
          j: 'Go to the Events section, pick a session, click Register Now, enter your name and phone number or email, then submit. You will receive your registration code on the confirmation page.',
        },
        {
          t: 'Why link my Telegram account?',
          j: 'Telegram is used for event reminders (D-1) and post-event feedback messages. Linking Telegram is completely optional—you are still registered without it.',
        },
        {
          t: 'The event is sold out—what can I do?',
          j: 'Registration closes automatically once seats are full. Keep an eye on the Events section for other open workshops and upcoming sessions.',
        },
        {
          t: 'Who answers in Tanya Javara?',
          j: 'Tanya Javara is an automated assistant powered by Javara event data. Answers may occasionally be imprecise, so please verify key details like time and venue on the event page.',
        },
        {
          t: 'What personal data do I provide, and how is it used?',
          j: 'Your name and contact details are only used for registration, check-in, optional reminders, and updates about the event you joined.',
        },
      ],
    },
    penutup: {
      judul: 'Ready for the next session?',
      deskripsi:
        'Pick a workshop that sparks your curiosity, register in minutes, and chat with Tanya Javara whenever you have questions.',
    },
  },

  detail: {
    memuat: 'Loading event details',
    galatMuat: 'Unable to load event details',
    tidakDitemukanDeskripsi: 'This event may have been removed or the link is invalid.',
    semuaEvent: 'All Events',
    bagikan: 'Share',
    salinTautan: 'Copy Link',
    tersalin: 'Copied',
    lokasiMitra: 'Partner venue',
    lokasiJavara: 'At Javara Store',
    temaKolaborator: 'Theme and collaborator',
    gratis: 'Free',
    bersama: (nama) => `With ${nama}`,
    info: {
      tanggal: 'Date & Time',
      lokasi: 'Location',
      subMitra: 'Partner venue',
      subJavara: 'Javara Flagship Store',
      kuota: 'Quota & Guests',
      terdaftar: (n) => `${n} registered`,
      sisa: (sisa, kuota) => `${sisa} of ${kuota} seats left`,
    },
    isiEvent: 'Event content',
    tab: { Tentang: 'About', Agenda: 'Agenda', Kolaborator: 'Collaborator' },
    ringkasan: (tanggal, tempat, kuota) => `${tanggal} at ${tempat}. Free admission, limited to ${kuota} seats.`,
    deskripsiKosong: 'Further details will be shared on site before the session begins.',
    agendaKosong: 'The detailed session rundown will be shared on site at the start of the event.',
    kolaboratorEvent: 'Event collaborator',
    acaraMandiri: 'Independent Javara Culture session',
    pendaftaran: 'Registration',
    statusPendaftaran: 'Registration Status',
    statusPenuh: 'Full',
    statusDibuka: 'Open',
    kursiTerisi: (terdaftar, kuota) => `${terdaftar} of ${kuota} seats filled`,
    kuotaPenuh: 'Sold Out',
    catatanDaftar: 'Free registration. Telegram reminders are optional.',
  },

  pendaftaran: {
    memuat: 'Loading registration form',
    galatMuat: 'Unable to load form',
    penuhJudul: 'This event is already full',
    penuhDeskripsi: 'Please pick another available session.',
    kembali: 'Back to event details',
    judul: 'Event Registration',
    deskripsi: 'No account required — enter your name and active contact to secure your free seat.',
    dataPeserta: 'Participant Details',
    galatFormJudul: 'Registration cannot be submitted yet',
    galatFormIsi: (jumlah) =>
      `Please check the ${jumlah} highlighted ${jumlah === 1 ? 'field' : 'fields'} and try again.`,
    gagal: 'Registration failed',
    nama: {
      label: 'Full Name *',
      placeholder: 'Enter your full name',
      bantuan: 'Shown on the attendance list during check-in.',
    },
    kontak: {
      label: 'Phone Number or Email *',
      placeholder: '0812xxxxxxxx or name@email.com',
      bantuan: 'Used by admin for attendance confirmation.',
    },
    telegram: {
      judul: 'Send event reminders and feedback request via Telegram',
      opsional: 'Optional',
      deskripsi: 'Optional. You can opt out anytime by sending /stop to the bot.',
    },
    mengirim: 'Submitting...',
    catatanPrivasi: 'Free admission · Your contact is used solely for Javara event check-in.',
    bersama: (nama) => `With ${nama}`,
    lokasiMitra: 'Partner venue',
    lokasiJavara: 'Javara Flagship Store',
    terdaftar: (terdaftar, kuota) => `${terdaftar}/${kuota} registered`,
    sisa: (sisa) => `${sisa} seats left`,
    galat: {
      namaWajib: 'Full name is required.',
      namaMin: 'Name must be at least 3 characters.',
      namaMaks: 'Name must be at most 80 characters.',
      kontakWajib: 'Phone number or email is required.',
      kontakFormat: 'Enter an Indonesian phone number (e.g. 081234567890) or a valid email.',
      eventTidakAda: 'Event not found.',
      kuotaPenuh: 'Sorry, this event is already full.',
      kontakTerdaftar: 'This contact is already registered for this event.',
    },
  },

  sukses: {
    judul: 'Registration successful',
    terimaKasih: (nama) => `Thank you, ${nama}. Save your registration code below for quick check-in at the venue.`,
    kode: 'Registration code',
    kodeTersalin: 'Code Copied',
    salinKode: 'Copy Code',
    peserta: 'Participant',
    jadwal: 'Schedule',
    lokasi: 'Location',
    aktifkanTelegram: 'Activate Telegram reminders',
    satuLangkah: '1 step left',
    telegramDeskripsi:
      'Tap the button below and press Start in Telegram so we can send D-1 reminders and a post-event feedback prompt.',
    telegramMatiJudul: 'Telegram reminders not enabled',
    telegramMatiIsi: 'You can still ask questions anytime via the Javara Telegram bot.',
    tanyaTelegram: 'Ask via Telegram',
    lihatEventLain: 'Browse other events',
  },

  chat: {
    nama: 'Ask Javara',
    sapaan:
      'Hello! I am the Javara Automated Assistant. Ask me about upcoming events, how to register, or the Javara Store Kemang location.',
    asisten: 'Automated assistant',
    sumber: (sumber) => `Automated assistant · Source: ${sumber}`,
    cepat: ['How to register?', 'Javara Kemang location?', 'Upcoming events?'],
    galatSibuk: 'Sorry, the service is currently busy. Please try again in a moment or contact our admin via Telegram.',
    subjudul: 'Automated assistant · Anonymous session',
    ulangi: 'Reset conversation',
    tutup: 'Close chat',
    lencana: 'Automated assistant · No login required',
    anda: 'You',
    memprosesSr: 'Processing your question',
    menjawab: 'Assistant is replying...',
    batasTercapai: 'Rate limit reached · Please wait a moment',
    gagalMemproses: 'Failed to process',
    cobaUlang: 'Try again',
    tulisLabel: 'Write a question',
    tulisPlaceholder: 'Write a question...',
    kirim: 'Send message',
    batas: (maks, tunggu) =>
      `Too many messages sent (max ${maks} messages/minute). Please wait about ${tunggu} seconds before trying again.`,
    dummy: {
      admin: {
        balasan: (bot) =>
          `To speak directly with our admin team, please continue via the Javara Telegram bot: https://t.me/${bot}. Our team will reply there.`,
        sumber: 'Telegram Bot Handoff',
      },
      daftar: {
        balasan:
          'How to register: 1) open an event page, 2) click "Register Now", 3) enter your name and phone/email, 4) submit. You will immediately get your registration code. Admission is free.',
        sumber: 'Javara Registration Guide',
      },
      event: {
        butir: (judul, tanggal, sisa) => `• ${judul}, ${tanggal} (${sisa} seats left)`,
        sedangDibuka: (judul, tanggal, jam) => `Current event: ${judul}, ${tanggal} at ${jam}.`,
        mendatang: 'Upcoming events:',
        sumber: 'Javara Event Data',
      },
      lokasi: {
        balasan:
          'Javara Store Kemang is located in South Jakarta and serves as the main home for Javara Culture classes and workshops. Some sessions are hosted at partner venues—check each event page for full address details.',
        sumber: 'Javara Public Info',
      },
      luarKonteks: {
        balasan:
          'Sorry, I can only help with Javara events and registrations. Try asking about upcoming events, how to register, or the Kemang store location.',
        sumber: 'Out of Scope',
      },
    },
  },
}
