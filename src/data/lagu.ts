// Semua lagu. Aturan game cuma memakai `bpm`. Selebihnya dibaca src/tampilan/musik.ts.
// Pola ditulis per seperempat ketukan. Satu kata satu bar, diulang sampai lagunya diganti. '.' diam, '-' menahan nada sebelumnya.
import { LAGU_MARS } from './laguMars.ts';
import type { IdLagu } from './tipe.ts';

export type IdAlat = 'kick' | 'kickKeras' | 'kickPecah' | 'snare' | 'snareMars' | 'sikat' | 'tepuk' | 'jentik' | 'hat' | 'hatBuka' | 'kocok' | 'tamborin' | 'kayu' | 'jam' | 'kendang' | 'tom' | 'besi' | 'uap' | 'krash' | 'gong' | 'desir' | 'cap'
  | 'gitar' | 'cuk' | 'siter' | 'piano' | 'elpiano' | 'kotak' | 'lonceng' | 'bilah' | 'kaca' | 'gambang' | 'suling' | 'siul' | 'biola' | 'terompet' | 'organ' | 'sinar' | 'lirih' | 'paduan' | 'alas' | 'es' | 'gerinda' | 'basPetik' | 'basSynth' | 'tuba' | 'asam'
  /* Mars */ | 'gambus' | 'tanduk' | 'tanah' | 'piring';
/** 0 dasar, 1 melodi, 2 bel dan hiasan, 3 ramai, 4 cuma saat boss marah. */
export type Lapis = 0 | 1 | 2 | 3 | 4;
/** [lapis, alat, kuat, pola]. */
export type Bagian = readonly [Lapis, IdAlat, number, string];
export const TANGGA = {
  mayor: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], harmonis: [0, 2, 3, 5, 7, 8, 11], /** Minor dengan dua nada ketujuh. */ waltz: [0, 2, 3, 5, 7, 8, 10, 11],
  frigia: [0, 1, 3, 5, 7, 8, 10], penta: [0, 3, 5, 7, 10], /** Pelog degung. */ degung: [0, 4, 5, 7, 11], semua: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
} as const;
export interface DefLagu {
  bpm: number; /** Ketukan per bar. */ bar: 3 | 4;
  /** Satu akor tiap bar. */ akor: string;
  /** Nada untuk angka 0 di `nada`, lalu tangganya. */ tangga: readonly [string, keyof typeof TANGGA];
  /** Penyama keras antar lagu, hasil ukur. */ keras: number; gema: number;
  /** Pantulan bunyi tiap tiga perempat ketukan. */ gaung?: number; /** Seberapa dalam lagunya mengempis tiap kick. */ pompa?: number; /** Seperempat ketukan genap digeser ke belakang. */ ayun?: number;
  /** x keras, o pelan. Huruf lain memilih bunyi kendang. */ drum: readonly Bagian[];
  /** 1 sampai 8 jarak dari akar akor, b setengah nada di atasnya, a di bawahnya. */ bas: readonly Bagian[];
  /** Seluruh akor. */ iring: readonly Bagian[]; /** 1, 2, 3 ... nada akor dari bawah ke atas. */ petik: readonly Bagian[]; /** Angka di `tangga`. */ nada: readonly Bagian[];
  /** Boss yang memberi aba-aba: [alat, kuat, pola] untuk nama kalimat serangannya, dihitung dari awal kalimat itu. '_' belum mulai. Alat yang sama di lagunya diam dulu supaya aba-abanya terdengar. */
  aba?: Readonly<Record<string, readonly (readonly [IdAlat, number, string])[]>>;
}

/** Satu pola diulang n bar, lalu ditutup isian. */
const x = (n: number, pola: string, tutup = '') => `${`${pola} `.repeat(n)}${tutup}`.trim();
/** Motif Kala: naik, loncat jauh, lalu turun dan tidak pernah selesai. Muncul lagi di dermaga, bulan, kota, purnama, laron, dan sendu. */
export const MOTIF_KALA = '4-5-9-------8--- 6---7---4-------';
const TEMA = `${MOTIF_KALA} 4-5-9-------a--- 9---7---5------- 4-5-9-------8--- 6---7---b------- c-b-9---7---9--- 8-------4-------`;
const MELODI_BULAN = '4-5-9----------- 8---6---7---4--- 5-------7---8--- 9-----------7--- 4-5-9----------- 8---6---4------- 5---7---9---b--- a---8-----------';
const kosong = (n: number) => x(n, '.');

export const LAGU: Record<IdLagu, DefLagu> = {
  ...LAGU_MARS,
  // Tema utama: petikan gitar, kotak musik, lalu suling. Hangat, tapi ada yang belum pulang.
  menu: {
    bpm: 92, bar: 4, tangga: ['D4', 'mayor'], keras: 1.05, gema: 0.34, ayun: 0.08,
    akor: 'D A/C# Bm7 GM7 D A/C# GM7 A7sus4 G A F#m7 Bm7 Em7 GM7 A7sus4 A',
    drum: [[0, 'kick', 0.69, 'x.....o.x.......'], [0, 'sikat', 0.33, x(7, '....x.......x...', '....x..o....x.oo')], [0, 'kocok', 0.27, 'o.x.'], [3, 'tamborin', 0.24, '..x.'], [3, 'jentik', 0.36, '....x.......x...']],
    bas: [[0, 'basPetik', 0.62, '1-----5-1---5-3-']],
    iring: [[0, 'alas', 0.41, 'x---------------'], [2, 'biola', 0.23, `${kosong(8)} ${x(8, 'x---------------')}`], [3, 'cuk', 0.43, '..x...x...x..ox.']],
    petik: [[0, 'gitar', 0.49, '1-3-4-5-6-5-4-3-'], [2, 'lonceng', 0.56, '......4-....6-5- ......5-....4-..']],
    nada: [[1, 'kotak', 1.1, `${TEMA} ${kosong(8)}`], [3, 'biola', 0.26, `${TEMA} ${kosong(8)}`], [1, 'suling', 0.58, `${kosong(8)} 5---7---a------- 9---8---6------- 4---6---9------- a-9-8---7------- 3---5---8------- 9-8-7---5------- 4---8---7---8--- 8---6---4-------`]],
  },
  // Keroncong sore di warung dermaga: cuk di sela ketukan, gitar mengalir, suling dan biola bergantian.
  dermaga: {
    bpm: 100, bar: 4, tangga: ['G4', 'mayor'], keras: 1.05, gema: 0.2, ayun: 0.12,
    akor: 'G B7 Em7 G7 C Cm6 G D7 G E7 Am7 D7 G/B Cm6 G D7',
    drum: [[0, 'kendang', 0.55, x(7, 'D..t..k.D..t.tk.', 'D..t..k.D.tkt.tk')], [0, 'kocok', 0.26, 'o.x.'], [3, 'tamborin', 0.24, '....x.......x...'], [3, 'jentik', 0.35, '....x.......x...']],
    bas: [[0, 'basPetik', 0.7, '1-------5-----a- 1-------5---3---']],
    iring: [[0, 'cuk', 0.72, '..x...x...x...x.'], [3, 'cuk', 0.42, '.o.x.o.x.o.x.o.x'], [2, 'biola', 0.24, 'x---------------']],
    petik: [[0, 'gitar', 0.47, '1-3-5-3-4-3-5-3- 1-4-5-4-6-5-4-3-']],
    nada: [
      [1, 'suling', 0.58, `..4-5-4-2-----4- 6-----5-6---8--- 7---5---2------- ..2-4-5-4---2--- 5---7---9---8-7- 8-----7--------- 4---2---4-5-7-4- 8---6---4------- ${kosong(8)}`],
      [1, 'biola', 0.74, `${kosong(8)} 9-------7-4----- 9---8---5------- 8---7---5---3--- 6---4---6---8--- 9---7---4---7--- 8-7-8----------- 7-4-2-4-7------- 6-----5-4-------`],
      [2, 'bilah', 0.57, `${kosong(6)} ${MOTIF_KALA}`],
    ],
  },
  // Sore di teluk: gitar digenjreng, melodi gitar, bel, dan debur ombak.
  laut: {
    bpm: 104, bar: 4, tangga: ['A3', 'mayor'], keras: 1.04, gema: 0.24,
    akor: 'A C#m7 D E A C#m7 DM7 E F#m7 C#m7 D A D C#m7 Bm7 E7sus4',
    drum: [[0, 'kick', 0.99, 'x.....x.x.....o.'], [0, 'kayu', 0.55, x(7, '....x.......x..o', '....x..x..x.x.xx')], [0, 'kocok', 0.3, 'xoxo'], [0, 'desir', 0.05, `x............... ${kosong(3)}`], [3, 'tepuk', 0.45, '....x.......x...'], [3, 'tamborin', 0.32, 'x.xo']],
    bas: [[0, 'basPetik', 0.65, '1--1--5-1---5-6-']],
    iring: [[0, 'gitar', 0.46, 'x--xo-x--x--xox-'], [2, 'alas', 0.31, 'x---------------']],
    petik: [[2, 'lonceng', 0.49, '....6-......5-4- ....5-......7-6-'], [3, 'cuk', 0.41, '1.3.4.3.5.3.4.3.']],
    nada: [[1, 'siter', 1.04, 'b---9-b---9-7--- 8---9-b--------- a---9-a---c-a--- b---8-------8-9- b---9-b---9-e--- d---b---9------- c---a-9-a---9-7- 8--------------- 9---c---b-9----- b---d---b-9----- a-c-e---c-a----- b-9-7---9------- c---a---c-e----- d---b---8------- a---8---a---c--- b-------8-------']],
  },
  // Melayang di atas awan: kotak musik berputar cepat, siulan panjang, kick lembut.
  awan: {
    bpm: 116, bar: 4, tangga: ['C4', 'mayor'], keras: 1.02, gema: 0.4, pompa: 0.35,
    akor: 'FM7 G Em7 Am7 FM7 G C C/E Dm7 Em7 FM7 G Am7 Em7 FM7 G',
    drum: [[0, 'kick', 0.99, 'x...'], [0, 'hat', 0.44, '..x.'], [0, 'jentik', 0.59, x(7, '....x.......x...', '....x.......x.x.')], [3, 'kocok', 0.28, 'xoxo'], [3, 'tepuk', 0.44, '....x.......x...']],
    bas: [[0, 'basSynth', 0.55, '1-....1-..5-1-..']],
    iring: [[0, 'alas', 0.41, 'x---------------'], [2, 'paduan', 0.25, 'x---------------']],
    petik: [[0, 'kotak', 0.46, '1.3.5.2.4.6.5.3.'], [3, 'kaca', 0.26, '5-7-6-8-7-6-5-4-'], [2, 'bilah', 0.62, '..6-....5-....4-']],
    nada: [[1, 'siul', 0.57, '9-----b-----c--- b-----9-8------- 6-----8-----b--- 9-------7------- c-----b-----9--- 8-----9-----b--- e-------b------- 9--------------- a---9---8---c--- b-----9-8------- c-----d-----e--- d-----b--------- e-----d-----b--- b-----9---8----- 9-----b-----c--- d-------b-------']],
  },
  // Orbit yang dingin: denyut synth, setengah laju, pantulan di ruang kosong.
  orbit: {
    bpm: 118, bar: 4, tangga: ['C4', 'minor'], keras: 1.05, gema: 0.42, gaung: 0.3, pompa: 0.3,
    akor: 'Cm9 Cm9 AbM7 AbM7 Fm9 Fm9 Gsus4 Gm7',
    drum: [[0, 'kickKeras', 1.04, 'x.........x.....'], [0, 'snare', 0.58, x(7, '........x.......', '........x.....oo')], [0, 'hat', 0.55, '..o...x.'], [3, 'hat', 0.31, 'xoxo'], [3, 'tom', 0.49, `${kosong(3)} ..........x.x.xx`]],
    bas: [[0, 'basSynth', 0.4, '1-1-1-1-1-1-1-1- 1-1-1-1-1-1-5-8-']],
    iring: [[0, 'es', 0.4, 'x---------------']],
    petik: [[0, 'sinar', 0.43, '1.5.3.6.2.5.3.7.'], [2, 'kaca', 0.47, '......7-......5- ..8-......6-....'], [3, 'sinar', 0.25, '8.7.6.5.8.7.6.5.']],
    nada: [[1, 'lirih', 0.51, 'b-------------9- 8---7----------- 9-------------7- b--------------- c-------------b- a---9----------- 8-------------7- 6---------------']],
  },
  // Stasiun kosong: detak jam, bass pelan yang naik setengah nada, dan pintu di kejauhan.
  stasiun: {
    bpm: 108, bar: 4, tangga: ['F#3', 'frigia'], keras: 1.16, gema: 0.42, gaung: 0.24,
    akor: 'F#m F#m G F#m F#m F#m D C#7',
    drum: [[0, 'jam', 1.04, 'x...o...'], [0, 'kick', 1, 'x............... x.......x.......'], [0, 'kayu', 1, '......o......... ..........o.....'], [2, 'uap', 0.21, `${kosong(3)} ........x.......`], [3, 'hat', 0.41, 'o.oxo.ox'], [3, 'tom', 0.6, 'x.....x...x..... x.....x...x..xx.'], [4, 'kickKeras', 1.02, 'x...']],
    bas: [[0, 'basSynth', 0.53, '1-------....1-1- 1-------..b-1--- 1-------....1-1- 1---b---1-------']],
    iring: [[0, 'es', 0.4, 'x---------------'], [3, 'paduan', 0.24, 'x---------------']],
    petik: [[0, 'elpiano', 0.6, '..1-..3-....2--- ......3-..4-....'], [2, 'kaca', 0.41, '........6-....5- ....7-..........']],
    nada: [[1, 'gambang', 1.45, '7-----4---5-4--- 2-----------4-2- 1-----3---5----- 4--------------- 7-----9---8-7--- 4-------..4-5-4- 5-----2---5-7--- 4---3-----------']],
  },
  // Sunda di dalam hutan: suling, kecapi, kendang, saron, dan gong tiap empat bar.
  hutan: {
    bpm: 100, bar: 4, tangga: ['F4', 'degung'], keras: 0.95, gema: 0.3, ayun: 0.06,
    akor: 'FM7 FM7 BbM7 FM7 FM7 BbM7 C FM7',
    drum: [[0, 'kendang', 0.88, x(3, 'D..tk..tD.t.k.t. D.kt..kuD..tktk.', 'D..tk..tD.t.k.t. DktkDktkD.u.tktk')], [0, 'gong', 0.53, `x............... ${kosong(3)}`], [0, 'kocok', 0.43, 'o.x.'], [3, 'kendang', 0.58, '..k.t.k...k.tkt.'], [3, 'kayu', 0.49, 'x..x..x...x.x...']],
    bas: [[0, 'basPetik', 0.67, '1-------....5-1-']],
    iring: [[2, 'alas', 0.31, 'x---------------']],
    petik: [],
    nada: [
      [0, 'siter', 0.48, '0-3-5-3-4-3-5-3- 0-3-6-3-5-3-4-3-'],
      [1, 'suling', 0.57, '8-----7-8-5----- 4-5-3----------- 5-6-7-----6-5--- 3--------------- 3-4-5-----6-8--- 7-8-7-5--------- 4---3---4-5-4--- 5---------------'],
      [2, 'bilah', 0.58, '5---4---3---4--- 5---6---5---3--- 7---6---5---6--- 5---4---3-------'],
      [3, 'gambang', 0.41, '5.8.5.8.7.5.7.5. 5.8.6.8.5.4.3.4.'],
    ],
  },
  // Koplo: kendang, bass dangdut, organ, dan bel berwarna gamelan.
  ngarai: {
    bpm: 128, bar: 4, tangga: ['E4', 'penta'], keras: 0.9, gema: 0.2, pompa: 0.35,
    akor: 'Em Em C D Em Em C B7 Am Em D Em Am Em C B7',
    drum: [[0, 'kick', 1.38, 'x...'], [0, 'snare', 0.84, x(7, '....x.......x..o', '....x..x..x.x.xx')], [0, 'hat', 0.53, '..x...x...x...xx'], [0, 'kendang', 0.79, x(3, 'D..tk.D.t.kDt.tk', 'D..tk.u.t.kDu.tk')], [3, 'tamborin', 0.36, 'xoxo'], [3, 'tepuk', 0.63, '....x.......x...'], [4, 'kickKeras', 0.82, 'x...x...x...x.xx']],
    bas: [[0, 'basPetik', 0.67, '1-.1-.5-1-.4-5.7']],
    iring: [[0, 'organ', 0.54, '..x...x...x...xx'], [3, 'cuk', 0.37, '.xo..xo..xo..xo.']],
    petik: [],
    nada: [
      [1, 'sinar', 0.76, `5-.5-.4-3-4-5--- 6-.5-.4-3------- 2-.2-.3-4-3-2--- 3-.4-.3-2-1-2-3- 5-.5-.4-3-4-5--- 6-.7-.6-5-----6- 7-.7-.6-5-6-5-4- 3-.2-.3-2---3--- ${kosong(8)}`],
      [1, 'suling', 0.57, `${kosong(8)} 7---5-7---8-7--- 6---5-6-5-3----- 4---4-2-4---7--- 5-------3-5-6-5- 7---5-7---8-9--- 8---6-5---3-5--- 6---5-3---5-6--- 8---7---8-------`],
      [2, 'bilah', 0.58, '..5...5...3...5. ..5...5...3...6. ..3...3...5...6. ..4...4...7...4.'],
    ],
  },
  // Perut gunung: palu, uap, gerinda, dan paduan suara rendah.
  kawah: {
    bpm: 124, bar: 4, tangga: ['D3', 'frigia'], keras: 0.95, gema: 0.26, pompa: 0.45,
    akor: 'D5 D5 Eb5 D5 D5 D5 F5 Eb5',
    drum: [[0, 'kickPecah', 1.2, 'x.....x.x.......'], [0, 'besi', 1.08, x(3, '....x.......x...', '....x.......x.oo')], [0, 'tom', 0.79, '..........x.xxx. ..........x...x.'], [0, 'uap', 0.4, '......x.......x.'], [3, 'hat', 0.4, 'xoxo'], [3, 'snare', 0.68, '....x.......x...'], [4, 'kickPecah', 0.63, 'x.x.x.x.x.x.x.x.']],
    bas: [[0, 'gerinda', 0.63, '1-.1..1-.b..1-1- 1-.1..1-.b..8-5-']],
    iring: [[0, 'gerinda', 0.39, 'x---......x---..'], [2, 'es', 0.3, 'x---------------']],
    petik: [[3, 'sinar', 0.25, '1.3.2.4.3.5.4.6.']],
    nada: [[1, 'paduan', 0.79, '7-------8---7--- 4-------5---4--- 8-------5------- 4-----------2-1- 0---2---4---7--- 8---7---5---4--- 9-------6------- 8---7---5-------'], [2, 'lonceng', 0.45, '7-......7-..8-.. 7-......4-......'], [3, 'terompet', 0.25, '7-------8---7--- 4-------5---4--- 8-------5------- 4-----------2-1- 0---2---4---7--- 8---7---5---4--- 9-------6------- 8---7---5-------']],
  },
  // Dua sisi Bulan, satu lagu. Yang terang berkilau di mayor.
  bulan: {
    bpm: 112, bar: 4, tangga: ['E4', 'mayor'], keras: 0.96, gema: 0.44, gaung: 0.16, pompa: 0.25,
    akor: 'E B/D# C#m7 AM7 E G#m7 AM7 B7sus4',
    drum: [[0, 'kick', 0.94, 'x..x..x.........'], [0, 'jentik', 0.6, x(7, '............x...', '..........x.x..x')], [0, 'hat', 0.44, 'x.o.'], [3, 'tepuk', 0.45, '....x.......x...'], [3, 'kocok', 0.29, 'xoxo']],
    bas: [[0, 'basSynth', 0.56, '1--1--5---------']],
    iring: [[0, 'alas', 0.41, 'x---------------'], [2, 'paduan', 0.25, 'x---------------']],
    petik: [[0, 'kaca', 0.52, '1--3--5-6--5--3-'], [2, 'lonceng', 0.52, '..6-....5-..7-.. ..5-....6-..8-..'], [3, 'kotak', 0.28, '5.6.7.8.7.6.5.4.']],
    nada: [[1, 'elpiano', 0.94, MELODI_BULAN], [3, 'biola', 0.26, MELODI_BULAN]],
  },
  // Yang gelap memainkan nada yang sama di minor, satu oktaf lebih rendah.
  gelap: {
    bpm: 112, bar: 4, tangga: ['E3', 'minor'], keras: 0.93, gema: 0.5, gaung: 0.26,
    akor: 'Em Bm/D CM7 Am7 Em GM7 Am7 B7sus4',
    drum: [[0, 'kick', 1.35, 'x..o............'], [0, 'tom', 0.76, '........x....... ........x.....o.'], [0, 'jam', 0.93, '....o.......o...'], [0, 'gong', 0.59, `x............... ${kosong(7)}`], [3, 'tom', 0.59, 'x..x..x...x.x...'], [3, 'hat', 0.57, 'o.oo']],
    bas: [[0, 'basSynth', 0.68, '1--------------- 1---------5-----']],
    iring: [[0, 'es', 0.4, 'x---------------'], [3, 'paduan', 0.25, 'x---------------']],
    petik: [[0, 'piano', 0.65, '1-----3-----2--- 1-----4---3-----'], [2, 'kaca', 0.5, '......6-......5- ..........7-....']],
    nada: [[1, 'lirih', 0.59, MELODI_BULAN], [2, 'biola', 0.32, MELODI_BULAN]],
  },
  // Festival: tema menu jadi lagu pesta, kendang ketemu disko.
  kota: {
    bpm: 126, bar: 4, tangga: ['D4', 'mayor'], keras: 0.96, gema: 0.2, pompa: 0.4,
    akor: 'D A/C# Bm7 G D A G A G A F#m7 Bm7 G A D D',
    drum: [[0, 'kickKeras', 1.42, 'x...'], [0, 'tepuk', 0.69, x(7, '....x.......x...', '....x..x.xx.x.xx')], [0, 'hatBuka', 0.51, '..x.'], [0, 'kendang', 0.54, 'D..tk.k.t.kDt.tk'], [3, 'tamborin', 0.36, 'xoxo'], [3, 'krash', 0.23, `x............... ${kosong(7)}`], [4, 'snare', 0.81, '....x..o.o..x..o']],
    bas: [[0, 'basSynth', 0.61, '1.8.1.8.1.8.5.8.']],
    iring: [[0, 'piano', 0.53, 'x..x..x...x.x...'], [3, 'cuk', 0.42, '..x...x...x...x.']],
    petik: [[2, 'lonceng', 0.37, '4-5-6-..6-5-4-.. 5-6-7-..7-6-5-..'], [3, 'bilah', 0.64, '..6...6...7...6.']],
    nada: [
      [1, 'terompet', 0.63, '4-5-9---9-8-6-7- 4-------..4-5-6- 7-7-9---9-a-9-7- 5-------..5-6-7- 4-5-9---9-8-6-7- b-------..b-a-9- a---9-7-5-7-9--- 8--------------- b-.b-.a-7---5--- 8-.8-.9-8------- 9-.9-.8-6---4--- 7-9-b-----9-7--- a-.a-.9-a---b--- b---8---6---8--- 7---9---b---e--- e---------------'],
      [0, 'organ', 0.17, '4-------9-----8- 8-------6------- 7-------9------- 5---7---5------- 4-------9-----8- 8-------6------- 7-------5------- 6---8---6-------'],
    ],
  },
  // Laron: gergaji musik yang goyah, kotak musik terpincang tiap tiga hitungan, sayap yang mengepak.
  laron: {
    bpm: 96, bar: 4, tangga: ['A3', 'semua'], keras: 0.95, gema: 0.5, gaung: 0.2,
    akor: 'Am F#m FM7 Dm6 Am Ebdim Bb E7sus4',
    drum: [[0, 'kocok', 0.31, 'o.oxo.oxo.oxooxx'], [0, 'kick', 0.93, 'x..o............ x.......x..o....'], [0, 'gong', 0.53, `x............... ${kosong(3)}`], [3, 'tom', 0.47, 'x..x..x..x..x.x.'], [3, 'tepuk', 0.33, '............x...']],
    bas: [[0, 'tuba', 0.36, '1-------5-------']],
    iring: [[0, 'paduan', 0.33, 'x---------------'], [3, 'biola', 0.24, 'x---x---x---x-x-']],
    petik: [[0, 'kotak', 0.62, '1..3..5..2..4..3 ..5..4..6..3..5.'], [2, 'kaca', 0.41, '....7-..6-....5- ..8-....5-......']],
    nada: [[1, 'lirih', 0.58, 'j-------f---e--- g-----------c--- f-------j------- h-------e------- j---o-------m--- l-------i------- k---h-------d--- e---------------'], [2, 'bilah', 0.6, `${kosong(4)} c-e-j-------h--- ${kosong(3)}`]],
  },
  // Surat dan rekaman: gitar, piano, dan motif Kala yang tidak diburu.
  sendu: {
    bpm: 72, bar: 4, tangga: ['D4', 'mayor'], keras: 1, gema: 0.44,
    akor: 'Bm7 GM7 D A/C# Bm7 GM7 Em7 F#7sus4 GM7 A F#m7 Bm7 Em7 GM7 A7sus4 A',
    drum: [[3, 'sikat', 0.27, '........x.......']],
    bas: [[0, 'basPetik', 0.8, '1-----------5---']],
    iring: [[0, 'alas', 0.41, 'x---------------'], [2, 'biola', 0.23, 'x---------------']],
    petik: [[0, 'gitar', 0.66, '1---3---4---3--- 1---3---5---4---'], [2, 'kaca', 0.5, '......5-......6-']],
    nada: [[1, 'piano', 1.07, '4-5-9----------- 8-6-7---4------- 2-------4---5--- 4-------1------- 4-5-9-------b--- 9---7---5------- 3---5---8---7--- 6--------------- 9-------b---9--- 8-------6------- 4---6---9------- 7--------------- 5---7---a------- 9---7-------5--- 4-------8------- 6---------------']],
  },
  // Kapal hancur. Pendek dan lembut, seperti orang yang menepuk bahumu.
  jatuh: {
    bpm: 66, bar: 4, tangga: ['G4', 'mayor'], keras: 1, gema: 0.46,
    akor: 'G D/F# Em7 CM7 G/B Am7 CM7 D7sus4',
    drum: [[3, 'kocok', 0.48, '....o.......o...']],
    bas: [[0, 'basPetik', 0.81, '1---------------']],
    iring: [[0, 'alas', 0.41, 'x---------------']],
    petik: [[0, 'elpiano', 0.69, '1---3---4---3---'], [2, 'kaca', 0.41, '........6---....']],
    nada: [[1, 'kotak', 1.16, '4---2-------1--- 1-----------0-1- 2-------0------- 0---1---2------- 4---7-------6--- 5-------3------- 5---4---2---0--- 1---------------']],
  },
  // Techno pabrik: kick pecah, besi dipukul, bass asam.
  panen: {
    bpm: 140, bar: 4, tangga: ['A3', 'frigia'], keras: 1.05, gema: 0.18, pompa: 0.6,
    akor: 'Am Am Bb Am F F G Abdim',
    drum: [[0, 'kickPecah', 1.19, 'x...'], [0, 'snare', 0.78, x(7, '....x.......x...', '....x..x....x.xx')], [0, 'hat', 0.58, '..x.'], [0, 'besi', 0.77, '......x...x..x..'], [3, 'hat', 0.37, 'xoxo'], [3, 'tepuk', 0.62, '....x.......x...'], [4, 'besi', 0.61, 'x..x..x.x..x..x.'], [4, 'uap', 0.23, '....x.......x...']],
    bas: [[0, 'asam', 0.5, '1.811.b.181.3.b1']],
    iring: [[0, 'gerinda', 0.44, 'x-....x-....x-..'], [4, 'terompet', 0.31, 'x---x---x---x---']],
    petik: [],
    nada: [
      [1, 'sinar', 0.79, '7-..7-6-7-----4- 7-..7-6-9-----6- 6-..6-5-6-----4- 5-4-2-1-0------- 5-..5-4-5-----2- 5-..5-4-7-----5- 6-..6-7-9---6--- 7-6-5-4-5-4-2-1-'],
      [2, 'lonceng', 0.32, '7.4.2.4.7.4.2.4. 9.7.4.7.9.7.4.7. 8.5.3.5.8.5.3.5. 7.4.2.4.7.4.2.4. 9.7.5.7.9.7.5.7. 9.7.5.7.9.7.5.7. 8.6.3.6.8.6.3.6. .'],
    ],
  },
  // Mars kantor: detak jam, tuba, gambang yang galak, dan bunyi stempel di akhir bar.
  sipir: {
    bpm: 112, bar: 4, tangga: ['D4', 'harmonis'], keras: 1.08, gema: 0.16,
    akor: 'Dm Dm Gm A7 Dm Bb Gm A7 Gm Dm A7 Dm Gm Dm Edim A7',
    drum: [[0, 'kick', 0.97, 'x.......x..x....'], [0, 'snareMars', 0.85, x(7, 'x..oo.x.x..oo.oo', 'x.oox.oox.ooxxxx')], [0, 'jam', 0.82, 'x...o...'], [0, 'cap', 0.78, '. ............x...'], [3, 'tamborin', 0.4, '..x.'], [3, 'krash', 0.24, `x............... ${kosong(3)}`], [4, 'snareMars', 0.33, 'xoxoxoxoxoxoxxxx'], [4, 'kick', 0.99, 'x...']],
    bas: [[0, 'tuba', 0.49, '1-..5-..1-..5-a-']],
    iring: [[0, 'organ', 0.59, '..x...x...x...x.'], [4, 'terompet', 0.4, 'x-..x-..x-..x-x-']],
    petik: [],
    nada: [
      [1, 'gambang', 1.24, `0.2.4...4.5.4... 2.1.0.1.2...0... 3.5.7...7.8.7... 6.4.3.4.6....... 7..7..5.4.5.4.2. 5..5..4.2.4.5... 3.4.5.3.2.3.4.2. 1.2.1.6.7....... ${kosong(8)}`],
      [1, 'terompet', 0.64, `${kosong(8)} 7---5---7---8--- 9---7---4------- 8---6---4---6--- 7-----4-7------- 7---5---3---5--- 4---2---4---7--- 5---3---5---8--- 6-4-6-8-6-------`],
      [2, 'lonceng', 0.53, '4...7...4...7... 4...7...2...4... 5...7...3...5... 4...6...8...6...'],
      [3, 'terompet', 0.23, '0---2---0---2--- 2---0---2-4-2--- 3---5---3---5--- 4---3---4-------'],
    ],
  },
  // Waltz terakhir: lonceng, paduan suara, dan motif Kala yang tidak diucapkan Purnama.
  purnama: {
    bpm: 138, bar: 3, tangga: ['A3', 'waltz'], keras: 0.72, gema: 0.5,
    akor: 'Am F C G Am F E E C G/B Am Em F C/E Dm7 E7',
    drum: [[0, 'kick', 1.01, 'x...........'], [0, 'sikat', 0.44, '....x...x...'], [0, 'gong', 0.52, `x........... ${kosong(7)}`], [3, 'tamborin', 0.37, '....x...x.x.'], [3, 'tom', 0.55, '........x.x. ............'], [4, 'kick', 1, 'x.....x.....'], [4, 'snareMars', 0.43, '......x...xx'], [4, 'hat', 0.32, 'x.']],
    bas: [[0, 'tuba', 0.41, '1-------5---']],
    iring: [[0, 'piano', 0.63, '....x...x...'], [0, 'paduan', 0.37, 'x-----------'], [2, 'biola', 0.24, 'x-----------'], [4, 'terompet', 0.31, 'x-----x-----']],
    petik: [],
    nada: [
      [1, 'lonceng', 1.2, `c-------a--- d-------b--- c---g---e--- c----------- g-------c--- d---e---g--- h---f---c--- 9---b---c--- ${kosong(8)}`],
      [1, 'biola', 0.76, 'c-------a--- d-------b--- c---g---e--- c----------- g-------c--- d---e---g--- h---f---c--- 9---b---c--- 6---8---c--- b-------9--- a-------6--- ----------.. 8---a---d--- c-------a--- b---9---8--- 7-----------'],
      [2, 'kaca', 0.26, '8.a.c.a.c.a. 8.a.d.a.d.a. 6.a.c.a.c.a. 6.9.b.9.b.9. 8.a.c.a.c.a. 8.a.d.a.d.a. 7.9.c.9.c.9. 7.9.c.9.c.9. 6.a.c.a.c.a. 6.9.b.9.b.9. 8.a.c.a.c.a. 6.9.c.9.c.9. 8.a.d.a.d.a. 6.a.c.a.c.a. 8.b.d.b.d.b. 7.9.c.9.c.9.'],
      [3, 'suling', 0.2, `${kosong(8)} g---i---i--- h-------g--- g-------c--- ----------.. d---g---i--- i-------g--- f---d---b--- 9-----------`],
    ],
  },
};
