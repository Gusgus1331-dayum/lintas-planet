import { MOTIF_KALA } from '../../src/data/lagu.ts';
import type { DefLagu } from '../../src/data/lagu.ts';

/** Kotak musik di padang es. Melodinya motif Kala, dan di sini akhirnya selesai. Lapisnya hilang satu-satu mengikuti modul: tanpa modul tinggal detak. */
export const KOTAK: DefLagu = {
  bpm: 92, bar: 4, tangga: ['D4', 'mayor'], keras: 1.05, gema: 0.48,
  akor: 'D F#m7 GM7 A D Bm7 GM7 A7sus4',
  drum: [
    [1, 'jam', 0.22, 'x...o...x...o...'], [2, 'kocok', 0.22, '..o...o...o...o.'], [3, 'kick', 0.6, 'x.......x.o.....'], [3, 'sikat', 0.3, '....x.......x...'],
    [4, 'tom', 0.6, 'x..x..x...x.x...'], [4, 'besi', 0.3, '......x......... ..........x..x..'], [4, 'kickKeras', 0.6, 'x...x...x...x...'],
  ],
  bas: [[0, 'basPetik', 0.42, '1---------------'], [3, 'basPetik', 0.4, '........5---3---']],
  iring: [[1, 'es', 0.26, 'x---------------'], [2, 'alas', 0.3, 'x---------------'], [4, 'organ', 0.24, '..x...x...x...x.']],
  petik: [[0, 'kotak', 0.4, '1-------........'], [2, 'siter', 0.32, '..3-..5-..6-..5-'], [3, 'kaca', 0.28, '......5-......6-']],
  nada: [
    [1, 'kotak', 1.05, `${MOTIF_KALA} 5---7---6---5--- 4--------------- ${MOTIF_KALA} 5---9---8---5--- 7---------------`],
    [3, 'suling', 0.3, '9--------------- 8-------6------- 7-------5------- 8--------------- 9--------------- 8-------7------- 9-------7------- 8---------------'],
    [4, 'biola', 0.36, '2--------------- 1-------2------- 3-------2------- 1--------------- 2-------3------- 5-------3------- 5--------------- 4---------------'],
  ],
};
