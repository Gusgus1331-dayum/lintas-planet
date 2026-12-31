// Suster Nol: nina bobo tiga ketuk. Lagu dan jurusnya ditulis bersama, karena serangannya bagian dari lagunya.
// Angka boss-nya di ../bos.ts. Bentuk lagu dijelaskan di ../lagu.ts, bentuk kalimat serangan di ../pola.ts.
import type { DefLagu } from '../lagu.ts';
import type { Frasa, IdLaguMars } from '../tipe.ts';

// Tiap bar melodinya berayun rendah, tinggi, tengah. Lampunya menempuh bentuk yang sama, jadi yang hafal lagunya hafal jalannya.
// Dua gigi kotak musiknya rusak: ketukan terakhir bar ketujuh selalu hilang, dan A di bar kedelapan selalu kurang setengah nada (k).
const BOBO = 'b---i---e--- b---j---g--- c---l---j--- c---j-----f- e---n---j--- f---m---j--- g---l-...... e---k---i--- b---i---e-i- b---j---g-j- c---n---j--- c---j-----f- e---q---n--- f---q---m--- g---o-...... e---k-----i-';
/** Nada yang sama di minor. Giginya sekarang macet dan mengulang. */
const PANIK = 'a---h-h-e--- a---j---f--- c---k---j--- c---j-j-f-f- e---m---j--- f---m-m-j--- f---o-...... e---k---i-i- a-a-h---e--- a---j---f-j- c---m---j--- c-j-j-j-f--- e---q---m--- f---q-q-m--- f---o-...... e-k-k-k-i---';

export const LAGU_SUSTER = {
  // Kotak musik di bangsal kosong: giginya, napas, piano di kamar sebelah, dan senandung yang sabar.
  suster: {
    bpm: 88, bar: 3, tangga: ['C4', 'semua'], keras: 0.89, gema: 0.52, gaung: 0.14,
    akor: 'GM7 Em7 CM7 Cm6 G/B EbM7 Am7 D7 GM7 Em7 CM7 Cm6 Bm7 EbM7 Am7 D7',
    drum: [[0, 'jam', 0.4, 'x...o...o...'], [0, 'desir', 0.08, 'x........... . . .'], [2, 'sikat', 0.16, '....o...x...'], [3, 'kick', 0.5, 'x...........'], [3, 'kocok', 0.2, '..o...o...o.']],
    bas: [[0, 'basPetik', 0.8, '1-----------']],
    iring: [[0, 'piano', 0.52, '....o---o---'], [0, 'alas', 0.4, 'x-----------'], [3, 'biola', 0.2, 'x-----------']],
    petik: [[0, 'kotak', 0.62, '1---5---3--- 1---5---3--- 1---5---3--- 1---5---3--- 1---5---3--- 1---5---3--- 1---5---.... 1---5---3---'], [2, 'kaca', 0.34, '......7-..6- ......8-....'], [3, 'siter', 0.3, '1.3.5.4.3.2.']],
    nada: [[1, 'kotak', 1.05, BOBO], [1, 'bilah', 0.26, BOBO], [2, 'lirih', 0.34, 'e----------- b----------- g----------- f----------- e----------- ------------ c----------- ------------ e----------- g----------- j----------- f----------- i----------- j----------- g----------- i-----------'], [3, 'piano', 0.3, BOBO]],
  },
  // Lagu yang sama, dipercepat orang yang takut pasiennya pergi. Jantung, senar menggigil, dan gigi yang macet.
  suster2: {
    bpm: 116, bar: 3, tangga: ['C4', 'semua'], keras: 0.84, gema: 0.36, gaung: 0.2, pompa: 0.2,
    akor: 'Gm7 EbM7 Cm7 Cm6 Gm/Bb EbM7 AbM7 D7',
    drum: [[0, 'kick', 1, 'x.o.........'], [0, 'jam', 0.7, 'x...x...x...'], [0, 'desir', 0.08, 'x........... . . .'], [2, 'uap', 0.13, '. ........x...'], [3, 'tom', 0.5, '........x... ........x.x.'], [3, 'hat', 0.3, 'o.o.'], [4, 'kickKeras', 0.7, 'x.......x... x...........'], [4, 'kocok', 0.3, 'xoxo']],
    bas: [[0, 'basSynth', 0.5, '1-..1-..5-.. 1-..1-..b-..']],
    iring: [[0, 'piano', 0.4, '....x...x...'], [0, 'es', 0.3, 'x-----------'], [4, 'biola', 0.26, 'x-o-o-x-o-o-'], [3, 'paduan', 0.22, 'x-----------']],
    petik: [[0, 'kotak', 0.4, '1---5---3--- 1---5---3--- 1---5---3--- 1---5---3--- 1---5---3--- 1---5---3--- 1---5---.... 1---5---3---'], [2, 'kaca', 0.34, '8.7.6.5.4.3.'], [3, 'sinar', 0.2, '1.5.3.6.5.3.']],
    nada: [[1, 'kotak', 1.05, PANIK], [1, 'lonceng', 0.3, PANIK], [2, 'lirih', 0.32, 'e----------- f----------- f----------- f----------- e----------- j----------- c----------- e-----c-----'], [3, 'biola', 0.24, PANIK]],
  },
} satisfies Partial<Record<IdLaguMars, DefLagu>>;

// Semuanya di atas ayunan tiga ketuk: satu dan dua aba-aba, tiga mendarat. Jadi ketukan mendaratnya 2, 5, 8, 11.
// Bar yang kosong disengaja. Di fase satu dia cuma menatap, di fase dua dia terkantuk sebentar dan bisa ditembak.
// Lampunya diam selagi jarum jatuh, dan jarumnya selalu di tepi cahaya, jadi masih ada tempat di dalam lampu.
const GENAP = [-16, -8, 0, 8, 16], GANJIL = [-12, -4, 4, 12];
export const FRASA_SUSTER: Record<string, Frasa> = {
  suntikBaris: { nama: 'Suntik berbaris', panjang: 12, isi: [['jarum', 2, { x: GENAP, aba: 3 }], ['jarum', 5, { x: GANJIL, aba: 3 }], ['jarum', 11, { x: GENAP, aba: 3 }]] },
  gantiPerban: { nama: 'Ganti perban', panjang: 12, isi: [['perban', 2, { y: 4 }], ['perban', 5, { y: -4 }], ['perban', 11, { y: 0 }]] },
  ikutLampu: { nama: 'Ikuti lampunya', panjang: 12, isi: [['gelap', 0, { lama: 11.5 }], ['lampu', 5, { aba: 5, lama: 6.4, x: [-4, -3, -2, 0, 1, 2, 4], y: [0, -1.6, 1.6, 0, -1.6, 1.6, 0] }]] },
  matanyaTutup: { nama: 'Matanya menutup', panjang: 9, isi: [['rehat', 0, { lama: 8, teks: 'DIA KETIDURAN' }]] },
  suntikKejar: { nama: 'Pasien gelisah', panjang: 12, isi: [['jarum', 2, { x: 'kamu' }], ['jarum', 5, { x: ['kamu', ...GANJIL] }], ['rehat', 6, { lama: 2.5, teks: 'TERKANTUK' }], ['jarum', 11, { x: ['kamu', ...GENAP] }]] },
  perbanRapat: { nama: 'Perban rapat', panjang: 12, isi: [['perban', 2, { y: 4 }], ['perban', 5, { y: 0 }], ['perban', 8, { y: -4 }], ['jarum', 11, { x: GENAP, aba: 3 }]] },
  lampuJarum: { nama: 'Ronda malam', panjang: 12, isi: [['gelap', 0, { lama: 11.5 }], ['lampu', 4, { aba: 4, lama: 7.4, x: [5, 5, 3, 1, 1, -1, -3, -3], y: [0, 0, -1.8, 0, 0, 1.8, 0, 0] }], ['jarum', 5, { x: 8.5 }], ['jarum', 8, { x: 4.5 }], ['jarum', 11, { x: -6.5 }]] },
  matanyaBerat: { nama: 'Matanya berat', panjang: 6, isi: [['rehat', 0, { lama: 5.5, teks: 'MATANYA BERAT' }]] },
};
