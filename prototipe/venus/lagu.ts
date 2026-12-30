import type { DefLagu } from '../../src/data/lagu.ts';

/** Hujan di atap seng dan petikan pelan. Gong dan nada kaca di awal tiap dua bar adalah lonceng kota: bunyinya pas dengan `SONAR.lonceng` di sonar.ts. */
export const HUJAN: DefLagu = {
  bpm: 88, bar: 4, tangga: ['G4', 'mayor'], keras: 1.04, gema: 0.4, gaung: 0.12, ayun: 0.06,
  akor: 'GM7 Em7 CM7 D GM7 Bm7 Am7 D',
  drum: [
    [0, 'desir', 0.05, 'x...o...x..o....'], [0, 'kayu', 0.26, '......o...o..... ...o......o...o.'], [2, 'gong', 0.5, 'x............... ................'],
    [2, 'kocok', 0.2, 'o.x.'], [3, 'kendang', 0.42, 'D..t..k.D..t.tk.'], [3, 'jentik', 0.3, '....x.......x...'], [4, 'tom', 0.46, 'x..x....x..x..x.'], [4, 'jam', 0.36, 'x...o...x...o...'],
  ],
  bas: [[0, 'basPetik', 0.52, '1-------5-------']],
  iring: [[0, 'alas', 0.3, 'x---------------'], [3, 'cuk', 0.36, '..x...x...x..ox.'], [4, 'biola', 0.26, 'x---------------']],
  petik: [[0, 'gitar', 0.46, '1-.3-.4-5-.4-.3- 1-.4-.5-6-.5-.3-'], [2, 'kaca', 0.42, '6--------------- ................']],
  nada: [
    [1, 'elpiano', 0.44, '4---..5-4---2--- 1-------..2-4--- 2---..4-5---7--- 6-------4------- 4---..5-7---9--- 8-------..6-5--- 7---5---4---2--- 1-----------....'],
    [2, 'suling', 0.34, '................ ....4---5---4--- ................ ....8-------6--- ................ ....6---5---6--- ................ ....4-----------'],
    // Gema: melodi yang sama, terlambat satu ketukan, seperti lawannya.
    [4, 'siul', 0.3, '....4---..5-4--- 2---1-------..2- 4---2---..4-5--- 7---6-------4--- ....4---..5-7--- 9---8-------..6- 5---7---5---4--- 2---1-----------'],
  ],
};
