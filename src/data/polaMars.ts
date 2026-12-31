// Kalimat serangan Mars, dalam ketukan. Yang di jalan ada di sini, yang milik boss di mars/. Aturannya sama dengan src/data/pola.ts: isinya tetap, urutannya yang dikocok.
import { FRASA_KOMANDO } from './mars/komando.ts';
import { FRASA_KOMPOR } from './mars/kompor.ts';
import { FRASA_PENJAGA } from './mars/penjaga.ts';
import { FRASA_SUSTER } from './mars/suster.ts';
import type { Frasa } from './tipe.ts';

export const FRASA_MARS: Record<string, Frasa> = {
  ...FRASA_KOMPOR, ...FRASA_KOMANDO, ...FRASA_SUSTER, ...FRASA_PENJAGA,

  // ---------- Di jalan ----------
  // Tiap tempat punya satu irama. Kalimat pertama mengenalkannya, sisanya mengulang dengan satu hal yang berubah.
  // Gurun: panggil dan jawab. Dua ketukan di kiri, diam, lalu dua ketukan di kanan.
  gurunPanggil: { nama: 'Panggil dan jawab', isi: [['tiang', 2, { x: -9 }], ['tiang', 3, { x: -4 }], ['tiang', 6, { x: 9 }], ['tiang', 7, { x: 4 }]] },
  gurunBalas: { nama: 'Tebing berbalas', isi: [['runtuh', 3, { x: -8 }], ['runtuh', 7, { x: 8 }]] },
  bukitKiri: { nama: 'Punggung bukit', isi: [['tikung', 0, { lama: 7.5, f: [-0.7, 0.3] }], ['tiang', 2, { x: 8 }], ['tiang', 3, { x: 3 }], ['tiang', 6, { x: -8 }], ['tiang', 7, { x: -3 }]] },
  bukitKanan: { nama: 'Lembah pasir', isi: [['tikung', 0, { lama: 7.5, f: [0.7, -0.3] }], ['runtuh', 3, { x: -7 }], ['tiang', 6, { x: 8 }], ['tiang', 7, { x: 3 }]] },
  ranjauJejer: { nama: 'Ranjau berjajar', isi: [['ranjau', 6, { x: -10 }], ['ranjau', 6, { x: -5 }], ['ranjau', 6, { x: 0 }], ['ranjau', 6, { x: 5 }], ['ranjau', 6, { x: 10 }]] },
  ranjauSerong: { nama: 'Ranjau berbalas', isi: [['ranjau', 2, { x: -9, y: -4 }], ['ranjau', 2.5, { x: -6, y: -1 }], ['ranjau', 3, { x: -3, y: 2 }], ['ranjau', 6, { x: 9, y: 4 }], ['ranjau', 6.5, { x: 6, y: 1 }], ['ranjau', 7, { x: 3, y: -2 }]] },
  badaiKiri: { nama: 'Badai', panjang: 12, isi: [['badai', 5, { x: -7 }]] },
  badaiKanan: { nama: 'Badai', panjang: 12, isi: [['badai', 5, { x: 8 }]] },

  // Karat: sinkop. Tiga, tiga, dua.
  karatSinkop: { nama: 'Tiga, tiga, dua', isi: [['tiang', 3, { x: -7 }], ['tiang', 4.5, { x: 0 }], ['tiang', 6, { x: 7 }]] },
  antenaDua: { nama: 'Antena bersahutan', isi: [['antena', 3, { x: -7 }], ['antena', 4.5, { x: 0 }], ['antena', 6, { x: 7 }]] },
  antenaApit: { nama: 'Diapit antena', isi: [['antena', 3, { x: [-7, 7] }], ['antena', 4.5, { x: 0 }], ['antena', 6, { x: [-8, 8] }]] },
  antenaKejar: { nama: 'Antena berjatuhan', isi: [['antena', 3, { x: 'kamu' }], ['antena', 4.5, { x: 'kamu' }], ['antena', 6, { x: 'kamu' }]] },
  antenaTikung: { nama: 'Jalan daun besi', isi: [['tikung', 0, { lama: 7.5, f: [0.8, 0.1] }], ['antena', 3, { x: 7 }], ['tiang', 4.5, { x: -4 }], ['antena', 6, { x: 7 }]] },
  antenaBalik: { nama: 'Sinkop terbalik', isi: [['antena', 2.5, { x: 8 }], ['antena', 4, { x: 'kamu' }], ['antena', 5.5, { x: -8 }], ['antena', 7, { x: 'kamu' }]] },

  // Bangkai: tahan, lalu pindah.
  badaiRuntuh: { nama: 'Badai bergelombang', panjang: 16, isi: [['badai', 5, { x: -7 }], ['runtuh', 9, { x: -7 }], ['badai', 12, { x: 5 }]] },
  badaiRuntuhBalik: { nama: 'Badai balik', panjang: 16, isi: [['badai', 5, { x: 8 }], ['runtuh', 9, { x: 8 }], ['badai', 12, { x: -4 }]] },
  badaiLompat: { nama: 'Lompat perlindungan', panjang: 16, isi: [['badai', 5, { x: -8, lama: 2 }], ['badai', 9, { x: 0, lama: 2 }], ['badai', 13, { x: 8, lama: 2 }]] },
  runtuhPindah: { nama: 'Rusuk roboh', isi: [['runtuh', 3, { x: -5 }], ['runtuh', 5, { x: 5 }], ['runtuh', 7, { x: -5 }]] },

  // Jurang: langkah pawai. Selalu jatuh di dua ketukan sekali.
  pawaiKanan: { nama: 'Barisan ke kanan', panjang: 12, isi: [['barisan', 5, { x: -7, geser: 2 }]] },
  pawaiKiri: { nama: 'Barisan ke kiri', panjang: 12, isi: [['barisan', 5, { x: 7, geser: -2 }]] },
  pawaiSalvo: { nama: 'Barisan bersenjata', panjang: 12, isi: [['barisan', 5, { x: -6, geser: 1.6 }], ['salvo', 7, { y: 'kamu' }], ['salvo', 9, { y: 'kamu' }]] },
  jembatanGantung: { nama: 'Jembatan gantung', isi: [['palang', 2, { y: -5 }], ['palang', 4, { y: 5 }], ['palang', 6, { y: -5 }]] },
  tebingZigzag: { nama: 'Tebing zigzag', isi: [['tikung', 0, { lama: 7.5, f: [-0.9, 0.1] }], ['tiang', 2, { x: -5 }], ['tiang', 4, { x: 5 }], ['tiang', 6, { x: -5 }]] },
  tebingBaris: { nama: 'Tebing berbaris', isi: [['runtuh', 3, { x: 5 }], ['runtuh', 5, { x: -5 }], ['palang', 7, { y: 4 }]] },

  // Benteng: diperlihatkan waktu terang, diulang di tempat yang sama waktu gelap.
  lorongJarum: { nama: 'Pipa bocor', isi: [['jarum', 3, { x: [-10, -3, 4, 11] }], ['jarum', 7, { x: [-13, -6, 1, 8] }]] },
  lorongIngat: { nama: 'Ingat tempatnya', isi: [['jarum', 3, { x: [-9, -2, 5, 12] }], ['gelap', 3.8, { lama: 3.8 }], ['jarum', 7, { x: [-9, -2, 5, 12] }]] },
  lorongIngatDua: { nama: 'Ingat dua-duanya', panjang: 12, isi: [['jarum', 3, { x: [-9, 0, 9] }], ['jarum', 5, { x: [-4.5, 4.5, 13] }], ['gelap', 5.8, { lama: 5.8 }], ['jarum', 9, { x: [-9, 0, 9] }], ['jarum', 11, { x: [-4.5, 4.5, 13] }]] },
  lorongKedip: { nama: 'Lampu berkedip', isi: [['gelap', 0, { lama: 8 }], ['seragam', 4, { x: -7, y: 2 }], ['seragam', 6, { x: 7, y: -2 }]] },
  pintuBangsal: { nama: 'Pintu bangsal', isi: [['pintuIrama', 7, { x: [-6, 0, 6, 0, -6] }]] },

  // Puncak: semuanya jadi satu.
  puncakAngin: { nama: 'Angin puncak', isi: [['tikung', 0, { lama: 7.5, f: [0.5, 0.6] }], ['dorong', 2, { lama: 5, f: [-0.8, 0] }], ['antena', 3, { x: 7 }], ['antena', 4.5, { x: 0 }], ['antena', 6, { x: -8 }]] },
  puncakMortir: { nama: 'Hujan mortir', isi: [['mortir', 3, { x: 'kamu' }], ['mortir', 5, { x: 'kamu' }], ['mortir', 7, { x: 'kamu' }]] },
  puncakTahan: { nama: 'Badai terakhir', panjang: 16, isi: [['badai', 5, { x: 7 }], ['runtuh', 9, { x: 7 }], ['antena', 11, { x: 0 }], ['antena', 12.5, { x: -7 }], ['mortir', 15, { x: 'kamu' }]] },
};
