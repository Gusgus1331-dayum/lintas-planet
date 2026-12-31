// Kalimat serangan Mars, dalam ketukan. Yang di jalan ada di sini, yang milik boss di mars/. Aturannya sama dengan src/data/pola.ts: isinya tetap, urutannya yang dikocok.
import { FRASA_KOMANDO } from './mars/komando.ts';
import { FRASA_KOMPOR } from './mars/kompor.ts';
import { FRASA_PENJAGA } from './mars/penjaga.ts';
import { FRASA_SUSTER } from './mars/suster.ts';
import type { Frasa } from './tipe.ts';

export const FRASA_MARS: Record<string, Frasa> = {
  ...FRASA_KOMPOR, ...FRASA_KOMANDO, ...FRASA_SUSTER, ...FRASA_PENJAGA,

  // ---------- Di jalan ----------
  bukitKiri: { nama: 'Punggung bukit', isi: [['tikung', 0, { lama: 7.5, f: [-0.7, 0.3] }], ['tiang', 4, { x: 6 }], ['tiang', 7, { x: -6 }]] },
  bukitKanan: { nama: 'Lembah pasir', isi: [['tikung', 0, { lama: 7.5, f: [0.7, -0.3] }], ['tiang', 4, { x: -6 }], ['tiang', 7, { x: 6 }]] },
  ranjauJejer: { nama: 'Ranjau berjajar', isi: [['ranjau', 6, { x: -10 }], ['ranjau', 6, { x: -5 }], ['ranjau', 6, { x: 0 }], ['ranjau', 6, { x: 5 }], ['ranjau', 6, { x: 10 }]] },
  ranjauSerong: { nama: 'Ranjau serong', isi: [['ranjau', 4, { x: -8, y: -4 }], ['ranjau', 5, { x: -3, y: -1 }], ['ranjau', 6, { x: 2, y: 2 }], ['ranjau', 7, { x: 7, y: 5 }]] },
  antenaDua: { nama: 'Dua antena', isi: [['antena', 3, { x: [-6, 6] }], ['antena', 6, { x: 0 }]] },
  antenaKejar: { nama: 'Antena berjatuhan', isi: [['antena', 3, { x: 'kamu' }], ['antena', 5, { x: 'kamu' }], ['antena', 7, { x: 'kamu' }]] },
  antenaTikung: { nama: 'Jalan daun besi', isi: [['tikung', 0, { lama: 7.5, f: [0.8, 0.1] }], ['antena', 4, { x: 5 }], ['tiang', 6, { x: -5 }], ['antena', 7.5, { x: 8 }]] },
  badaiKiri: { nama: 'Badai', panjang: 10, isi: [['badai', 5, { x: -7 }]] },
  badaiKanan: { nama: 'Badai', panjang: 10, isi: [['badai', 5, { x: 8 }]] },
  badaiRuntuh: { nama: 'Badai bergelombang', panjang: 16, isi: [['badai', 5, { x: -7 }], ['runtuh', 9, { x: -7 }], ['badai', 12, { x: 5 }]] },
  badaiRuntuhBalik: { nama: 'Badai balik', panjang: 16, isi: [['badai', 5, { x: 8 }], ['runtuh', 9, { x: 8 }], ['badai', 12, { x: -4 }]] },
  pawaiKanan: { nama: 'Barisan ke kanan', panjang: 11, isi: [['barisan', 5, { x: -7, geser: 2 }]] },
  pawaiKiri: { nama: 'Barisan ke kiri', panjang: 11, isi: [['barisan', 5, { x: 7, geser: -2 }]] },
  pawaiSalvo: { nama: 'Barisan bersenjata', panjang: 12, isi: [['barisan', 5, { x: -6, geser: 1.6 }], ['salvo', 7, { y: 'kamu' }], ['salvo', 9, { y: 'kamu' }]] },
  tebingZigzag: { nama: 'Tebing zigzag', isi: [['tikung', 0, { lama: 7.5, f: [-0.9, 0.1] }], ['tiang', 3, { x: 0 }], ['tiang', 5, { x: -8 }], ['palang', 7, { y: 4 }]] },
  jembatanGantung: { nama: 'Jembatan gantung', isi: [['palang', 3, { y: -5 }], ['palang', 5, { y: 5 }], ['palang', 7, { y: -5 }]] },
  lorongKedip: { nama: 'Lampu berkedip', isi: [['gelap', 0, { lama: 8 }], ['seragam', 4, { x: -7, y: 2 }], ['seragam', 6, { x: 7, y: -2 }]] },
  lorongJarum: { nama: 'Pipa bocor', isi: [['jarum', 4, { x: [-10, -3, 4, 11] }], ['jarum', 7, { x: [-13, -6, 1, 8] }]] },
  pintuBangsal: { nama: 'Pintu bangsal', isi: [['pintuIrama', 7, { x: [-6, 0, 6, 0, -6] }]] },
  puncakAngin: { nama: 'Angin puncak', isi: [['tikung', 0, { lama: 7.5, f: [0.5, 0.6] }], ['dorong', 2, { lama: 5, f: [-0.8, 0] }], ['antena', 6, { x: -8 }]] },
};
