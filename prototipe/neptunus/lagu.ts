import { MOTIF_KALA } from '../../src/data/lagu.ts';
import type { DefLagu } from '../../src/data/lagu.ts';

/** Lagu yang sudah lewat kembali sepotong-sepotong, dua bar satu: motif Kala, pawai Mars, siang Merkurius, waltz Purnama, hujan Venus, badai Jupiter, padang Saturnus, kotak musik Uranus. Delapan bar terakhir semuanya menyatu. */
const POTONGAN = `${MOTIF_KALA} 4---4-5-4---2--- 4---4-5-7------- 9--------------- 8-------5------- 8-----6-7------- 6-------5------- 4---..5-4---2--- 1-------..2-4--- 4---2---0------- 4---2---7------- 7---9---b------- ..9---7-4------- 5---7---6---5--- 4---------------`;
const MENYATU = '4-5-9-------8--- 9---7---5------- 4-5-9-------b--- a---8---6------- 9---9-b-9---7--- 7---5---4------- 6-----8-b---a--- 8---------------';
export const UJUNG: DefLagu = {
  bpm: 108, bar: 4, tangga: ['D4', 'minor'], keras: 0.92, gema: 0.5,
  akor: 'Dm Bb Dm F Bb C Gm A F Am Dm Bb Dm F Gm A Dm F Bb C F Dm Gm A',
  drum: [
    [0, 'kick', 0.8, 'x.......x.......'], [0, 'gong', 0.36, 'x............... . . . . . . .'], [2, 'snareMars', 0.4, '. . x..oo.x..x..o... x..oo.x.xoxoxxxx . . . .'],
    [2, 'jam', 0.3, 'x...o...x...o...'], [3, 'tom', 0.55, 'x..x..x...x..x..'], [3, 'kocok', 0.3, 'xoxo'], [4, 'kickKeras', 0.8, 'x...x...x...x...'], [4, 'krash', 0.24, 'x............... . . .'],
  ],
  bas: [[0, 'basSynth', 0.46, '1-----5-1---5---']],
  iring: [[0, 'alas', 0.4, 'x---------------'], [2, 'paduan', 0.3, 'x---------------'], [3, 'organ', 0.26, '..x...x...x...x.'], [4, 'terompet', 0.3, 'x-------x---x---']],
  petik: [[2, 'kaca', 0.3, '1...3...4...6...'], [3, 'piano', 0.4, '1-3-4-3-5-4-3-4-']],
  nada: [[1, 'biola', 0.62, `${POTONGAN} ${MENYATU}`], [1, 'kotak', 0.7, `${POTONGAN} . . . . . . . .`], [3, 'lonceng', 0.4, `${'. '.repeat(16)}${MENYATU}`]],
};
