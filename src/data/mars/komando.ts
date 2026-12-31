// Radio Komando: pawai yang tidak pernah bubar. Lagu dan jurusnya ditulis bersama, karena serangannya bagian dari lagunya.
// Angka boss-nya di ../bos.ts. Bentuk lagu dijelaskan di ../lagu.ts, bentuk kalimat serangan di ../pola.ts.
import type { DefLagu } from '../lagu.ts';
import type { Frasa, IdLaguMars } from '../tipe.ts';

/** Langkah kakinya dalam satu bar. Kaki kanannya pincang: langkah keempat selalu telat setengah ketukan, dan di fase dua langkah kedua ikut telat. */
export const LANGKAH = { komando: [0, 1, 2, 3.5], komando2: [0, 1.5, 2, 3.5] } as const;
const tapak = (l: readonly number[], huruf = 'x') => Array.from({ length: 16 }, (_, i) => l.includes(i / 4) ? huruf : '.').join('');

// ---------- Jurus ----------
// Tiap kalimat mulai pas bar: satu bar aba-aba, lalu jawabannya mendarat di langkah kakinya. Panjangnya kelipatan 4 supaya kaki pincangnya selalu jatuh di tempat yang sama.
export const FRASA_KOMANDO: Record<string, Frasa> = {
  majuJalan: { nama: 'Maju, jalan!', panjang: 12, isi: [['barisan', 4, { x: -5, geser: 2, lama: 6, aba: 4 }], ['salvo', 7.5, { y: 'kamu' }], ['salvo', 11.5, { y: 'kamu' }]] },
  balikKanan: { nama: 'Balik kanan!', panjang: 12, isi: [['barisan', 4, { x: -5, geser: 2.4, lama: 3, aba: 4 }], ['barisan', 7, { x: 2.2, geser: -2.4, lama: 3, aba: 7 }], ['salvo', 11.5, { y: [0] }]] },
  salvoTiga: { nama: 'Siap, tembak!', isi: [['salvo', 4, { y: [0, 6] }], ['salvo', 6, { y: [-6, 6] }], ['salvo', 7.5, { y: [-6, 0] }]] },
  hormat: { nama: 'Hormat, gerak!', isi: [['rehat', 2, { lama: 6, teks: 'HORMAT, GERAK' }]] },
  // Celahnya goyang kiri kanan, tapi tengahnya selalu aman: lari di tempat, jangan ikut ke samping.
  lariTempat: { nama: 'Lari di tempat!', panjang: 12, isi: [...[4, 6, 8].map((t) => ['barisan', t, { x: -2, geser: 4, lama: 2, aba: t }] as const), ['salvo', 5.5, { y: 'kamu' }], ['salvo', 7.5, { y: 'kamu' }], ['salvo', 11.5, { y: 'kamu' }]] },
  tiangBendera: { nama: 'Tancap bendera!', isi: [['antena', 4, { x: 'kamu' }], ['antena', 5.5, { x: 'kamu' }], ['antena', 7.5, { x: [-8, 8] }]] },
  salvoTiang: { nama: 'Semua regu!', isi: [['salvo', 4, { y: [0] }], ['antena', 5.5, { x: 'kamu' }], ['salvo', 7.5, { y: [-6, 6] }]] },
  hormatBuru: { nama: 'Hormat, cepat!', isi: [['rehat', 2, { lama: 5, teks: 'HORMAT, CEPAT' }]] },
};
/** Aba-aba tiap kalimat: motif snare dua ketukan tepat sebelum serangan pertamanya, diucapkan bareng suaranya yang seperti stempel. Hormat satu-satunya yang ditiup terompet. */
const ABA: DefLagu['aba'] = Object.fromEntries(Object.entries({
  majuJalan: ['x...x.x.', 'x...x...'], balikKanan: ['oox..oox', '..x....x'], salvoTiga: ['oxxxxx..', 'x.......'], hormat: ['x..ooooo', 'x.......', '1---3---'],
  lariTempat: ['xoxoxoxx', 'x.x.x.x.'], tiangBendera: ['x.....xx', 'x.....x.'], salvoTiang: ['xx.xx.x.', 'x..x..x.'], hormatBuru: ['x..oooxx', 'x.......', '1-3-5-3-'],
}).map(([id, [snare, cap, terompet]]) => {
  const jeda = '_'.repeat(terompet ? 0 : 8);
  return [FRASA_KOMANDO[id]!.nama, [['snareMars', 1.35, jeda + snare!], ['cap', 0.95, jeda + cap!], ...(terompet ? [['terompet', 0.7, terompet.replaceAll('-', '.')] as const] : [])]];
}));

// ---------- Lagu ----------
const kosong = (n: number) => '. '.repeat(n).trim(), AKOR = 'Dm Dm Eb Dm Gm Dm Cm Eb Bb F Gm Dm Eb Cm Edim A7';
/** Panggilan terompet yang ikut pincang, dan berhenti di nada yang belum pulang. */
const PANGGIL = '4---4---7-----4- 5---4---2------- 3---3---5-----3- 4--------------- 5---5---8-----7- 7---5---4------- 6---5---3-----2- 1---------------';
/** Sebentar ingat rumah, lalu memanggil lagi dengan satu nada yang tidak ada yang menjawab. */
const RUMAH = '5-------7-----9- 9-----8-6------- a-------9---7--- 7-------4------- 8---8---a-----8- 6---6---8-----6- 5---5---3-----5- 4---4---4-----4-';
/** Kode radio dari markas yang tidak pernah dia dengarkan: P U L A N G. */
const PULANG = 'e.e--.e--.e...e. e.e--...e.e--.e. e...e.e--...e--. e...e--.e--.e...';
/** Nada yang sama, telat n seperempat ketukan: regu belakang yang ketinggalan. */
const telat = (pola: string, n: number) => { const p = pola.replaceAll(' ', ''); return (p.slice(-n) + p.slice(0, -n)).match(/.{16}/g)!.join(' '); };

export const LAGU_KOMANDO = {
  // Mars yang pincang: ribuan sepatu, tuba, dan terompet jauh. Besi yang beradu di langkah keempat adalah kaki kanannya.
  komando: {
    bpm: 104, bar: 4, tangga: ['D4', 'frigia'], keras: 0.83, gema: 0.34, akor: AKOR, aba: ABA,
    drum: [
      [0, 'kick', 1.15, tapak(LANGKAH.komando)], [0, 'sikat', 0.55, tapak(LANGKAH.komando)], [0, 'kocok', 0.3, '.o...o...o.....o'], [0, 'besi', 0.34, '..............x.'], [0, 'snareMars', 0.46, 'x..oo.x.x..oo.x. x..oo.x.x..oo.x. x..oo.x.x..oo.x. x.oox.ooxoxoxxx.'], [0, 'gong', 0.4, `x............... ${kosong(7)}`],
      [2, 'tom', 0.5, '............x.x. ............xxx.'], [3, 'snareMars', 0.36, 'xoxoxoxoxoxoxox.'], [3, 'tamborin', 0.32, '....x.......x...'], [3, 'krash', 0.22, `x............... ${kosong(3)}`],
    ],
    bas: [[0, 'tuba', 0.56, '1---5---1-----5- 1---5---1-----b-']],
    iring: [[0, 'paduan', 0.34, 'x---------------'], [3, 'terompet', 0.24, 'x-..x-..x.....x-']],
    petik: [[3, 'lonceng', 0.34, '5.......6.....4.']],
    nada: [[1, 'terompet', 0.6, `${PANGGIL} ${kosong(8)}`], [1, 'biola', 0.72, `${kosong(8)} ${RUMAH}`], [2, 'siul', 0.24, PULANG], [3, 'biola', 0.24, `${PANGGIL} ${kosong(8)}`]],
  },
  // Lagu yang sama, dipaksa lari. Terompet kedua telat setengah ketukan, dan kakinya tersandung dua kali tiap bar.
  komando2: {
    bpm: 126, bar: 4, tangga: ['D4', 'frigia'], keras: 0.83, gema: 0.26, pompa: 0.3, akor: AKOR, aba: ABA,
    drum: [
      [0, 'kickKeras', 1.2, tapak(LANGKAH.komando2)], [0, 'sikat', 0.5, tapak(LANGKAH.komando2)], [0, 'tom', 0.5, 'x..x..x..x..x.x.'], [0, 'besi', 0.36, '......x.......x.'], [0, 'snareMars', 0.5, 'x.oox.oxx.oox.xo x.oox.oxx.oox.xo x.oox.oxx.oox.xo xxoxxoxxoxxoxxxx'], [0, 'hat', 0.36, '..x.'],
      [2, 'kocok', 0.3, 'xoxo'], [3, 'snareMars', 0.36, 'oxoxoxoxoxoxoxox'], [3, 'tepuk', 0.5, '....x.......x...'], [3, 'krash', 0.24, `x............... ${kosong(3)}`],
    ],
    bas: [[0, 'tuba', 0.5, '1-.1-.1-5-.5-.b-'], [0, 'gerinda', 0.26, '1-.1-.1-1-.1-.1-']],
    iring: [[0, 'paduan', 0.3, 'x---------------'], [2, 'organ', 0.28, 'x.....x.x.....x.'], [3, 'terompet', 0.26, 'x-....x-x-....x-']],
    petik: [[3, 'lonceng', 0.32, '5.....6.7.....4.']],
    nada: [[1, 'terompet', 0.62, `${PANGGIL} ${RUMAH}`], [1, 'sinar', 0.3, telat(`${PANGGIL} ${RUMAH}`, 2)], [2, 'siul', 0.22, PULANG], [3, 'biola', 0.26, telat(`${PANGGIL} ${RUMAH}`, 2)]],
  },
} satisfies Partial<Record<IdLaguMars, DefLagu>>;
