import type { DefLagu } from '../../src/data/lagu.ts';

/**
 * Lagu festival Kota Dermaga, dimainkan setengah kecepatan dengan nada yang hilang: tiap nadanya dua kali lebih panjang, dan sebagian diganti diam.
 * Lapis ketiga kotak musik, alat yang hilang sejak suara Pipit dicabut. Lapis keempat waltz Purnama yang tersandung.
 */
export const PULANG: DefLagu = {
  bpm: 126, bar: 4, tangga: ['D4', 'mayor'], keras: 1.02, gema: 0.5,
  akor: 'D D A/C# A/C# Bm7 Bm7 GM7 GM7 D D A A GM7 Gm A7sus4 A',
  drum: [
    [0, 'kick', 0.72, 'x............... ........x.......'], [0, 'desir', 0.24, 'x............... . . .'], [0, 'jam', 0.26, 'x.......o.......'], [2, 'sikat', 0.3, '........x.......'],
    [2, 'kendang', 0.36, 'D......k....t... ....D.....k.....'], [3, 'kocok', 0.22, 'o...x...'],
    [4, 'tom', 0.6, 'x.....x.....x...'], [4, 'kickKeras', 0.7, 'x.......x.......'], [4, 'hat', 0.26, '..x...x...x...x.'],
  ],
  bas: [[0, 'basPetik', 0.55, '1-----------5---']],
  iring: [[0, 'alas', 0.42, 'x---------------'], [2, 'piano', 0.34, 'x...........x...'], [4, 'paduan', 0.3, 'x---------------']],
  petik: [[2, 'kaca', 0.24, '........6-----..'], [3, 'kotak', 0.4, '1...3...5...6... ..5...3...2.....']],
  nada: [
    [1, 'organ', 0.26, '4---5---9------- ........8---6--- 4--------------- ........5---6--- 7---7---........ 9---a---9------- 5--------------- ................ 4---5---9------- ........8---6--- b--------------- ........a---9--- a-------9------- ....5---7------- 8--------------- ................'],
    [3, 'lonceng', 0.3, '................ 9---8---6---7--- ................ 4---5---6---7---'],
    [4, 'biola', 0.36, 'c-----a---c----- d-----b---d----- c-----f---e----- c---------------'],
  ],
};
