// Lagu pengganti selama lagu aslinya belum ditulis.
import type { DefLagu } from '../lagu.ts';

export const sementara = (bpm: number, bar: 3 | 4 = 4): DefLagu => ({
  bpm, bar, tangga: ['D4', 'frigia'], keras: 1, gema: 0.25, akor: 'Dm Eb Dm Cm',
  drum: [[0, 'kick', 0.7, bar === 3 ? 'x.......o...' : 'x.......x.......'], [3, 'hat', 0.25, 'o.x.']], bas: [[0, 'basPetik', 0.6, bar === 3 ? '1-----5---3-' : '1-----5-1---5-3-']],
  iring: [[0, 'alas', 0.4, bar === 3 ? 'x-----------' : 'x---------------']], petik: [[2, 'siter', 0.4, bar === 3 ? '1-3-5-' : '1-3-5-3-']], nada: [[1, 'suling', 0.5, bar === 3 ? '4---5---7---' : '4---5---7---5---']],
});
