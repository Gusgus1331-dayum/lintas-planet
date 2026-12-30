import type { DefLagu } from '../../src/data/lagu.ts';

/** Pawai yang pincang: snare tersandung, bas kasar. Lapis atasnya cuma drum, dibuka oleh amarah. */
export const PAWAI: DefLagu = {
  bpm: 118, bar: 4, tangga: ['D4', 'frigia'], keras: 1.05, gema: 0.2,
  akor: 'Dm Dm Bb Dm Gm Dm Bb Dm',
  drum: [
    [0, 'kick', 0.95, 'x.....x...x.....'], [0, 'snareMars', 0.62, 'x..oo.x..x..o... x..oo.x..x..o... x..oo.x..x..o... x..oo.x.xoxoxxxx'],
    [2, 'tom', 0.6, '....x..x....x.xx'], [2, 'besi', 0.32, '..x...x...x..x..'], [3, 'snareMars', 0.45, 'xoxxoxxoxoxxoxxo'], [3, 'tom', 0.55, 'x..x..x.x..x.x.x'],
    [4, 'kickKeras', 0.85, 'x...x...x...x.xx'], [4, 'krash', 0.24, 'x............... . . .'],
  ],
  bas: [[0, 'asam', 0.42, '1-1.1-..1-1.5-b-']],
  iring: [[0, 'gerinda', 0.34, 'x-....x-........'], [3, 'terompet', 0.3, 'x-..x-..x-..x-x-']],
  petik: [],
  nada: [
    [1, 'terompet', 0.58, '4---4-5-4---2--- 4---4-5-7------- 8---7-5-4---5--- 4--------------- 3---3-4-5---7--- 4---2---1---0--- 5---4---2---1--- 0---------------'],
    [2, 'lonceng', 0.36, '7...4...7...4... 7...4...9...7... 8...5...8...5... 7...4...2...4...'],
  ],
};
