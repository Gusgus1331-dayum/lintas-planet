import type { Baris, Pembicara } from './tipe.ts';
import { TOKOH_MARS, UCAP_MARS } from './tokohMars.ts';

/** Cara bicara tokoh. Kalimat yang sama selalu berbunyi sama, karena nadanya dipilih dari hurufnya. */
export interface SuaraTokoh {
  /** `mulut` orang, sisanya mesin. */ bunyi: 'mulut' | 'bip' | 'gerigi' | 'cap';
  /** Nada tengah (MIDI), dan selebar apa naik turunnya dalam setengah nada. */ dasar: number; rentang: number;
  /** Ukuran rongga mulut: 1 orang dewasa, makin besar makin anak-anak. */ rongga?: number;
  /** Detik tiap bunyi. */ lama: number; /** Berbunyi tiap sekian huruf. */ tiap: number; kuat: number; /** Bagian yang bergema. */ gema?: number;
  /** Naik turun tetap dari nada dasar lagu, menggantikan nada dari huruf. */ alun?: readonly number[]; /** Tekanan tiap bunyi, berulang. */ tekan?: readonly number[];
}
export interface DefTokoh { panggilan: string; warna: string; tempo: number; suara: SuaraTokoh }
/** Nama panggung, warna, dan suara tiap tokoh. `tempo` milidetik per huruf. */
export const TOKOH: Record<Exclude<Pembicara, ''>, DefTokoh> = {
  Sena: { panggilan: 'Sena Dua Roti', warna: '#ffb25e', tempo: 32, suara: { bunyi: 'mulut', rongga: 1.12, dasar: 57, rentang: 5, lama: 0.07, tiap: 2, kuat: 0.5 } },
  Pipit: { panggilan: 'Pipit Kapal Pos', warna: '#ffd970', tempo: 30, suara: { bunyi: 'bip', dasar: 74, rentang: 7, lama: 0.035, tiap: 2, kuat: 0.62 } },
  Kala: { panggilan: 'Kala Sang Navigator', warna: '#cdbcff', tempo: 50, suara: { bunyi: 'mulut', rongga: 1.18, dasar: 50, rentang: 0, lama: 0.17, tiap: 3, kuat: 0.46, gema: 0.6, alun: [7, 9, 16, 14, 11, 12, 7] } },
  Elang: { panggilan: 'Nakhoda Elang', warna: '#9fc3e8', tempo: 44, suara: { bunyi: 'mulut', rongga: 0.88, dasar: 45, rentang: 2, lama: 0.1, tiap: 3, kuat: 0.55 } },
  Dara: { panggilan: 'Dara Anak Genteng', warna: '#ff9ab0', tempo: 22, suara: { bunyi: 'mulut', rongga: 1.5, dasar: 70, rentang: 9, lama: 0.045, tiap: 2, kuat: 0.56 } },
  Togar: { panggilan: 'Togar Tiga Harga', warna: '#ff8a5c', tempo: 36, suara: { bunyi: 'mulut', rongga: 0.94, dasar: 41, rentang: 0, lama: 0.085, tiap: 2, kuat: 0.8, alun: [0, 0, 7, 0, 5, 0, 3, 0], tekan: [1, 0.4, 0.8, 0.4] } },
  'Mbok Obeng': { panggilan: 'Mbok Obeng', warna: '#c6df8a', tempo: 40, suara: { bunyi: 'mulut', rongga: 1.26, dasar: 58, rentang: 0, lama: 0.11, tiap: 2, kuat: 0.46, alun: [0, 4, 7, 12, 11, 7, 4, 2] } },
  Jali: { panggilan: 'Jali Gas Pol', warna: '#7fd8e8', tempo: 16, suara: { bunyi: 'mulut', rongga: 1.04, dasar: 52, rentang: 8, lama: 0.032, tiap: 2, kuat: 0.7 } },
  Purnama: { panggilan: 'Purnama, Penjaga Bumi', warna: '#f3ead0', tempo: 62, suara: { bunyi: 'mulut', rongga: 0.72, dasar: 36, rentang: 4, lama: 0.34, tiap: 4, kuat: 0.5, gema: 0.8 } },
  Sipir: { panggilan: 'Sipir Gembok', warna: '#a9bcc6', tempo: 42, suara: { bunyi: 'cap', dasar: 50, rentang: 0, lama: 0.06, tiap: 3, kuat: 0.6 } },
  Panen: { panggilan: 'Panen-07', warna: '#9be37f', tempo: 46, suara: { bunyi: 'gerigi', dasar: 38, rentang: 3, lama: 0.09, tiap: 2, kuat: 0.5 } },
  ...TOKOH_MARS,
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

export interface UcapBos {
  datang: Baris[]; marah: Baris[]; rehat: Baris[]; hampir: Baris[]; kalah: Baris[];
  /** Boss berdua: ucapan waktu id ini jatuh, dan ucapan rehat selama yang tersisa id ini. */ tumbang?: Record<string, Baris[]>; sisa?: Record<string, Baris[]>;
  /** Diucapkan bergantian tiap kalimat serangan yang mengejek mulai. */ ejek?: Baris[];
}
/** Ucapan boss selama bertarung. `rehat` diputar bergantian tiap dia berhenti menyerang, jadi pendek. `hampir`: nyawanya di bawah 15%.
 * Kalimat bertanda (*) adalah petunjuk cerita besar. Jangan diubah tanpa membaca docs/CERITA.md. */
export const UCAP_BOS: Record<string, UcapBos> = {
  ...UCAP_MARS,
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
