// Suara dan ucapan tokoh Mars. Digabung ke TOKOH dan UCAP_BOS di tokoh.ts.
import type { DefTokoh, UcapBos } from './tokoh.ts';

type NamaMars = 'Kompor' | 'Komando' | 'Suster' | 'Fobos' | 'Deimos' | 'Uni Bara';
/** Dua saudara: alunannya sama persis, cuma Deimos dua kali lebih lambat dan lebih rendah. */
const SAUDARA = [0, 3, 5, 3, 7, 5, 3, 0];
export const TOKOH_MARS: Record<NamaMars, DefTokoh> = {
  Kompor: { panggilan: 'Kompor', warna: '#ff7a4a', tempo: 20, suara: { bunyi: 'gerigi', dasar: 60, rentang: 0, lama: 0.04, tiap: 2, kuat: 0.6, alun: [7, 4, 7, 4, 10, 4, 7, 0] } },
  Komando: { panggilan: 'Radio Komando', warna: '#e0b890', tempo: 48, suara: { bunyi: 'cap', dasar: 41, rentang: 0, lama: 0.1, tiap: 3, kuat: 0.75, alun: [0, 0, -5, 0], tekan: [1, 0.4, 0.8, 0.4] } },
  Suster: { panggilan: 'Suster Nol', warna: '#ffe0d0', tempo: 54, suara: { bunyi: 'bip', dasar: 62, rentang: 0, lama: 0.14, tiap: 3, kuat: 0.5, gema: 0.5, alun: [7, 4, 0, 9, 7, 4], tekan: [1, 0.6, 0.6] } },
  Fobos: { panggilan: 'Fobos', warna: '#ff9a5a', tempo: 26, suara: { bunyi: 'mulut', rongga: 0.92, dasar: 48, rentang: 0, lama: 0.06, tiap: 2, kuat: 0.65, alun: SAUDARA } },
  Deimos: { panggilan: 'Deimos', warna: '#d8b8a0', tempo: 52, suara: { bunyi: 'mulut', rongga: 0.78, dasar: 36, rentang: 0, lama: 0.16, tiap: 2, kuat: 0.55, gema: 0.4, alun: SAUDARA } },
  'Uni Bara': { panggilan: 'Uni Bara', warna: '#ffc070', tempo: 34, suara: { bunyi: 'mulut', rongga: 1.2, dasar: 55, rentang: 0, lama: 0.09, tiap: 2, kuat: 0.52, alun: [0, 2, 5, 3, 7, 5, 2, 3] } },
};

/** Celetukan Uni Bara di warungnya. Diganti tiap kunjungan. */
export const CELETUKAN_BARA: readonly string[] = [
  'Duduk dulu. Orang marah ndak boleh makan sambil berdiri.',
  'Uni tahu perangnya lah selesai. Kualinya yang belum dikasih tahu.',
  'Seribu porsi tiap hari. Tangan Uni lah hafal, ndak bisa dikurangi.',
  'Lah makan? Belum? Nah, itu sebabnya kamu marah-marah.',
  'Di gerbang ada Kompor, di dapur ada kompor. Yang di dapur lebih sopan.',
  'Fobos sama Deimos dulu makan semeja di sini. Ribut terus soal geser kursi.',
  'Togar itu utangnya sebelas piring. Bilang Uni masih ingat.',
  'Kapalmu ini rasanya pernah parkir di sini. Penyoknya Uni kenal.', // (*)
  'Dari tadi cerita soal kakakmu. Yang ngantar kamu ke sini lah makan?',
  'Di sini semua merah, jadi masakan Uni kelihatan pedas. Padahal iya.',
  'Yang di Bangsal Nol itu cuma mau orang sehat. Bilang saja kamu lah makan.',
  'Kalau malam belum pulang, nasinya Uni tutup piring. Ndak dibuang.',
  'Rendang itu makin lama makin jadi. Orang marah ndak begitu.',
  'Itu lima sendok sambal? Ndak apa. Uni ambilkan airnya sekarang.',
  'Ndak usah cuci piring. ...Eh, jadi? Ya sudah, sabunnya di situ.',
  'Tambuah? Masih ada sembilan ratus sembilan puluh sembilan.',
];

/** Ucapan boss Mars, dipakai seperti UCAP_BOS di tokoh.ts. Kalimat bertanda (*) adalah petunjuk cerita besar. */
export const UCAP_MARS: Record<string, UcapBos> = {
  kompor: {
    datang: [['Kompor', 'Wih, kapal pos! Ada paket buat pecundang? Oh, itu yang nyetir.'], ['Pipit', 'Jangan ditembak dulu. Dia maunya itu.']],
    ejek: [
      ['Kompor', 'Nembaknya pakai perangko, ya?'],
      ['Kompor', 'Kakaknya mana? Oh. Maaf. Nggak, deng.'],
      ['Kompor', 'Lari terus. Kurir emang jago lari.'],
      ['Kompor', 'Paketnya telat, ngindarnya telat!'],
      ['Kompor', 'Ayo tembak! Toanya nutup, sih. Hehe.'],
      ['Kompor', 'Gue rekam, lho. Buat ditonton rame-rame.'],
      ['Kompor', 'Halo, satu planet! Ada yang mau nangis!'],
      ['Kompor', 'Namanya dicoret, ya? Sini gue bacain!'],
      ['Kompor', 'Itu ngindar apa kesandung?'],
      ['Kompor', 'Rotinya dua, temennya nggak ada!'],
    ],
    marah: [['Kompor', 'Eh, kena! Kebetulan doang itu mah!'], ['Pipit', 'Dia panik. Makin panik makin ngebut.']],
    rehat: [
      ['Pipit', 'Toanya kebuka. Sekarang!'],
      ['Kompor', 'Bentar. Haus.'],
      ['Kompor', 'Jangan dilihatin! Lagi minum!'],
      ['Kompor', 'Toanya berat, tahu!'],
    ],
    hampir: [['Kompor', 'Tunggu, tunggu. Kita kan temen?']],
    kalah: [['Kompor', 'Yah. Padahal bahannya masih banyak.']],
  },
  komando: {
    datang: [['Komando', 'KAPAL KUNING TIDAK ADA DI DAFTAR REGU.'], ['Pipit', 'Pelatnya tebal. Tunggu dia hormat.']],
    marah: [['Komando', 'LANGKAH DIPERCEPAT. MUSUH SUDAH DEKAT.'], ['Sena', 'Musuhnya nggak ada, Pak!']],
    rehat: [
      ['Pipit', 'Dia hormat! Sekarang!'],
      ['Komando', 'HORMAT, GERAK.'],
      ['Komando', 'UNTUK YANG BELUM PULANG.'],
      ['Komando', 'CUTI: DITOLAK.'],
    ],
    hampir: [['Komando', 'LAPOR. JUMLAH MUSUH: NOL. SEJAK LAMA.']],
    kalah: [['Komando', 'SURAT... BOLEH DISERAHKAN.'], ['Sena', 'Ini, Pak. Telat sebelas tahun. Maaf.']],
  },
  suster: {
    datang: [['Suster', 'Pasien baru? Kasurnya sudah rapi, kok.'], ['Pipit', 'Berhenti nembak kalau panas. Dia nyari yang gelisah.']],
    marah: [['Suster', 'Lho, demamnya naik. Jarumnya kita ganti yang besar, ya.'], ['Pipit', 'Jangan ikut panik. Nanti dia makin sayang.']],
    rehat: [
      ['Pipit', 'Matanya merem. Sekarang!'],
      ['Suster', 'Suster merem sebentar...'],
      ['Suster', 'Dulu kasurnya penuh...'],
      ['Suster', 'Giliran siapa jaga...'],
    ],
    hampir: [['Suster', 'Suster tidak capek. Suster tidak boleh capek.']],
    kalah: [['Suster', 'Pasiennya... sudah sembuh semua?'], ['Sena', 'Udah, Sus. Udah pada pulang.']],
  },
  // Berdua tidak punya `marah`: fase berikutnya mulai waktu salah satunya jatuh.
  fobos: {
    datang: [['Fobos', 'Geser. Kamu ngalangin.'], ['Deimos', 'Aku sepuluh meter di belakangmu.'], ['Pipit', 'Bikin yang jauh nembak ke yang deket.']],
    marah: [],
    rehat: [
      ['Pipit', 'Mereka ribut. Sekarang!'],
      ['Fobos', 'Geser, dong!'],
      ['Deimos', 'Kamu yang geser.'],
      ['Fobos', 'Nyuruh geser melulu!'],
      ['Deimos', 'Kamu tidak pernah dengar.'],
    ],
    tumbang: {
      fobos: [['Deimos', 'Fobos. Geser. ...Fobos?'], ['Pipit', 'Dia niru tinju saudaranya. Lebar, tapi lambat.']],
      deimos: [['Fobos', 'Deimos? Hei. Nggak lucu.'], ['Pipit', 'Dia megang laras saudaranya. Asal tembak!']],
    },
    sisa: {
      fobos: [['Fobos', 'Deimos! Bilang sesuatu!'], ['Fobos', 'Ini megangnya gimana?!'], ['Fobos', 'Iya, iya! Aku geser!']],
      deimos: [['Deimos', 'Fobos. Jawab.'], ['Deimos', 'Kanan dulu, kan?'], ['Deimos', 'Marah juga boleh.']],
    },
    hampir: [['Pipit', 'Dikit lagi. Jangan emosi.']],
    kalah: [['Pipit', 'Mereka jatuhnya sebelahan.']],
  },
};
