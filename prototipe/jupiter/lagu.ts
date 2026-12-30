import type { DefLagu } from '../../src/data/lagu.ts';

/** Badai yang menarik: bas berat turun di tiap bar, dan semuanya mengempis tiap kick. Lonceng kecil di lapis hiasan adalah suara Pipit. */
export const BADAI: DefLagu = {
  bpm: 100, bar: 4, tangga: ['D4', 'harmonis'], keras: 1.32, gema: 0.34, gaung: 0.18, pompa: 0.5,
  akor: 'Dm Dm Bb Bb Gm Gm Dm A7',
  drum: [
    [0, 'kickKeras', 0.9, 'x.....x...x.....'], [0, 'tepuk', 0.4, '....x.......x...'], [1, 'hat', 0.36, '..x...x...x...x.'],
    [2, 'desir', 0.05, 'x............... . . .'], [3, 'hat', 0.3, 'xoxo'], [3, 'tom', 0.46, '............x.x. ..........x.x.xx'],
    [4, 'kickKeras', 0.7, '..x.....x...x...'], [4, 'krash', 0.22, 'x............... . . .'],
  ],
  bas: [[0, 'basSynth', 0.62, '1-----1-..5-b-1-'], [3, 'asam', 0.24, '..1...1...1.5.b.'], [4, 'asam', 0.3, '1.1.b.1.1.5.b.1.']],
  iring: [[0, 'es', 0.3, 'x---------------'], [2, 'paduan', 0.22, 'x---------------']],
  petik: [[1, 'sinar', 0.24, '1..3..4..3..2...']],
  nada: [
    [1, 'sinar', 0.42, '4---2---0------- 4---2---7------- 5-------9---8--- 7-------5------- 3---5---7---5--- 9-------7------- 4-------2---0--- 6-------4-------'],
    [2, 'lonceng', 0.42, '......b-9-...... ................ ......9-b-...... ............7-9- ......b-9-...... ................ ......9-7-...... ................'],
    [4, 'biola', 0.3, 'b--------------- 9-------b------- c--------------- 9--------------- a--------------- c-------a------- b--------------- d---------------'],
  ],
};
/** Lagu yang sama setelah suara Pipit dicabut. Loncengnya hilang, dan tidak kembali sampai Bumi Padam. */
export const TANPA_LONCENG: DefLagu = { ...BADAI, nada: BADAI.nada.filter((n) => n[1] !== 'lonceng') };
