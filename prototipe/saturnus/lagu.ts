import type { DefLagu } from '../../src/data/lagu.ts';

/** Satu gitar sendirian di padang yang luas. Bar kosongnya disengaja: diam juga bagian lagunya. Lapis teratas motif Kala, cuma bunyi di atas jejak nisan (*). */
export const PADANG: DefLagu = {
  bpm: 84, bar: 4, tangga: ['C4', 'mayor'], keras: 1.95, gema: 0.46, ayun: 0.05,
  akor: 'F C/E Dm7 Am F C/G Dm7 Gsus4',
  drum: [],
  bas: [[0, 'gitar', 0.62, '1--------------- 1--------------- 1--------------- 1-------1------- 1--------------- 1--------------- 1--------------- ................']],
  iring: [[0, 'gitar', 0.3, '........x------- ................ ........x------- ................']],
  petik: [[2, 'gitar', 0.4, '..2-3-5-..3-2--- ..2-3-4-..3-2---'], [3, 'gitar', 0.26, '......6-......5-']],
  nada: [
    [1, 'gitar', 0.72, '7---9---b------- ..9---7-4------- 5---7---8------- ................ 7---9---c---b--- ..9---8-7------- 5---4---1------- ................'],
    [3, 'gitar', 0.6, '4-5-9-------8--- 6---7---4------- ................ ................'],
  ],
};
