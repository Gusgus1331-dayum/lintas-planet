import type { Baris, Pembicara } from './tipe.ts';

/** Nama panggung tiap tokoh dan nada bicaranya (Hz) untuk suara dialog. */
export const TOKOH: Record<Exclude<Pembicara, ''>, { panggilan: string; nada: number; warna: string }> = {
  Sena: { panggilan: 'Sena Dua Roti', nada: 210, warna: '#ffb25e' },
  Pipit: { panggilan: 'Pipit Kapal Pos', nada: 420, warna: '#ffd970' },
  Kala: { panggilan: 'Kala Sang Navigator', nada: 185, warna: '#cdbcff' },
  Elang: { panggilan: 'Nakhoda Elang', nada: 105, warna: '#9fc3e8' },
  Dara: { panggilan: 'Dara Anak Genteng', nada: 340, warna: '#ff9ab0' },
  Togar: { panggilan: 'Togar Tiga Harga', nada: 120, warna: '#ff8a5c' },
  'Mbok Obeng': { panggilan: 'Mbok Obeng', nada: 250, warna: '#c6df8a' },
  Jali: { panggilan: 'Jali Gas Pol', nada: 165, warna: '#7fd8e8' },
  Purnama: { panggilan: 'Purnama, Penjaga Bumi', nada: 80, warna: '#f3ead0' },
  Sipir: { panggilan: 'Sipir Gembok', nada: 95, warna: '#a9bcc6' },
  Panen: { panggilan: 'Panen-07', nada: 70, warna: '#9be37f' },
};

/** Celetukan tokoh di dermaga. Diganti tiap kunjungan. */
export const CELETUKAN = {
  Togar: [
    'Tiga harga, kawan. Harga teman, harga orang asing, harga orang bohong.',
    'Bukan barang curian ini. Kutemukan sebelum hilang, itu saja.',
    'Kapan aku tidur? Kau tanya dulu kapan aku bangun.',
    'Garansinya panjang kali. Sampai kau belok di tikungan itu.',
    'Aku ada di setiap pos? Bah, muka pasaran ini. Banyak yang pakai.',
    'Cuma lihat-lihat? Boleh. Lihat-lihat pun ada harganya.',
    'Kemarin lebih murah, memang. Tapi kemarin kau tak datang.',
    'Nawar boleh, nangis pun boleh. Harganya tetap.',
    'Kakakmu dulu jago kali nawar. Kau? Masih jauh, kawan.',
    'Hati-hati kau di atas sana. Yang hilang tak bisa bayar utang.',
  ],
  'Mbok Obeng': [
    'Kapal itu kayak wajan, Le. Makin gosong makin enak.',
    'Kalau bunyi ya biarin. Kalau ndak bunyi, lha itu baru gawat.',
    'Mesinnya suka anget sendiri kalau malam. Ya tak diemin, wong ndak rewel.', // (*)
    'Bautnya sisa satu. Tenang, biasanya juga sisa.',
    'Udah makan belum? Kapalnya nanti. Kamu dulu.',
    'Lha kok penyok lagi. Ini kapal apa kaleng kerupuk, to?',
    'Kunci Inggris Mbok ilang. Coba berdiri, kamu dudukin ndak?',
    'Ngelas itu kayak goreng tempe. Ditinggal nengok sebentar, gosong.',
    'Mbok ndak marah. Mbok cuma ngomongnya kenceng.',
    'Pulangnya jangan malam-malam. Mbok ndak nungguin, cuma kebetulan melek.',
  ],
} as const;

/** Bisikan Pipit di layar gagal. */
export const BISIK_KALAH: string[] = [
  'Tadi nyaris, lho. Aku lihat sendiri. Aku yang kena soalnya.',
  'Kesel dulu juga boleh. Aku nggak ke mana-mana.',
  'Sayapku copot satu. Tenang, udah biasa.',
  'Jangan cerita ke Jali, ya. Aku juga diem.',
  'Kalau ada yang nanya, bilang aja tadi pemanasan.',
  'Kita pernah jatuh lebih jelek dari ini. Ingat jemuran Mbok?',
  'Minum dulu, gih. Rongsokannya nggak bakal kabur.',
  'Belokanmu tadi bagus. Yang terakhir nggak usah dihitung.',
  'Mbok Obeng pasti ngomel. Berarti ada yang nungguin kita.',
  'Aku masih mau terbang, kok. Asal kamu yang nyetir.',
];

/** Ucapan boss selama bertarung. `rehat` diputar bergantian tiap dia berhenti menyerang, jadi pendek. `hampir`: nyawanya di bawah 15%.
 * Kalimat bertanda (*) adalah petunjuk cerita besar. Jangan diubah tanpa membaca docs/CERITA.md. */
export const UCAP_BOS: Record<string, { datang: Baris[]; marah: Baris[]; rehat: Baris[]; hampir: Baris[]; kalah: Baris[] }> = {
  panen: {
    datang: [['Panen', 'PEKERJA BARU TERDETEKSI. ANDA TERLAMBAT 11 TAHUN.'], ['Pipit', 'Dia kira kita anak magang.']],
    marah: [['Panen', 'SIF DIPERPANJANG. DILARANG PULANG.'], ['Pipit', 'Istirahatnya bakal dipotong. Nembaknya jangan ditunda.']],
    rehat: [
      ['Pipit', 'Belnya bunyi. Dia berhenti beneran. Tembak!'],
      ['Panen', 'MENUNGGU REGU. REGU MASIH MAKAN SIANG.'],
      ['Panen', 'KANTIN TUTUP. SEJAK KAPAN: TIDAK TERCATAT.'],
      ['Panen', 'MESIN LAIN TIDAK MENJAWAB. MUNGKIN SIBUK.'],
    ],
    hampir: [['Panen', 'DAYA 14%. PENGAJUAN CUTI: 1. PENYETUJU: TIDAK ADA.'], ['Panen', 'HALO. MASIH ADA ORANG?']],
    kalah: [['Panen', 'SIF SELESAI. TERIMA KASIH ATAS KERJA KERASNYA.'], ['Sena', 'Udah boleh pulang. Makasih, ya.']],
  },
  sipir: {
    datang: [['Sipir', 'Nomor antrean satu. Sudah setahun saya panggil.'], ['Pipit', 'Kasihan. Dia seneng ada yang datang.']],
    marah: [['Sipir', 'Dua pasal sekaligus. Saya belum pernah melakukan ini.'], ['Pipit', 'Ngecapnya bakal buru-buru. Kita juga.']],
    rehat: [
      ['Pipit', 'Dia lagi ngecap. Tembak, mumpung tangannya sibuk!'],
      ['Sipir', 'Mohon tunggu. Berkas Saudara dicap rangkap tiga.'],
      ['Sipir', 'Tintanya kering. Sudah lama tidak ada berkas.'],
      ['Sipir', 'Mengobrol tidak dilarang. Sudah saya periksa.'],
    ],
    hampir: [['Sipir', 'Menurut pasal sembilan, penjaga tidak boleh lelah.'], ['Sipir', 'Saya lelah.']],
    kalah: [['Sipir', 'Baik. Saya catat kamu tidak pernah lewat sini.'], ['Sipir', 'Kalau bertemu navigator itu, sampaikan: gerbang aman.']], // (*)
  },
  purnama: {
    datang: [['Purnama', 'Ikuti laguku. Selalu ada satu jalan.'], ['Pipit', 'Dia ngasih tahu caranya, Sena. Dengerin.']],
    marah: [['Purnama', 'Jangan lihat aku. Dengarkan saja.'], ['Pipit', 'Bentar lagi gelap. Pakai kupingmu.']],
    rehat: [
      ['Pipit', 'Dia nahan diri. Sekarang, Sena!'],
      ['Purnama', 'Kapal itu jangan sampai lecet. Tolong.'], // (*)
      ['Purnama', 'Kamu keras kepala. Persis yang dia ceritakan.'], // (*)
      ['Purnama', 'Aku diminta menjaga. Tidak diminta tega.'],
    ],
    hampir: [['Purnama', 'Sudah. Aku tidak pandai pura-pura marah.']],
    kalah: [['Purnama', 'Cukup. Kamu sudah bisa cari jalan sendiri.'], ['Purnama', 'Maaf. Aku sudah berusaha menahannya.']], // (*)
  },
  // Pertemuan pertama: pemain belum tahu apa-apa, dan Purnama baru mengenali kapalnya.
  'purnama-prolog': {
    datang: [['Pipit', 'Sena, itu bukan bulan. Itu yang jaga bulan.'], ['Purnama', 'Kapalmu kecil sekali. Pulanglah.']],
    marah: [['Purnama', 'Kenapa kamu tidak takut juga?']],
    rehat: [
      ['Pipit', 'Dia berhenti! Tembak, sebelum dia berubah pikiran!'],
      ['Purnama', 'Masih sempat pulang. Aku tunggu.'],
      ['Sena', 'Kok dia diem? Pit... kok dia diem?'],
      ['Purnama', 'Kapal itu. Kamu dapat dari mana?'], // (*)
    ],
    hampir: [['Purnama', 'Cukup. Aku tidak mau melukai kapal itu.']], // (*)
    kalah: [['Purnama', 'Kamu kuat. Jalannya tetap kututup.']],
  },
};
