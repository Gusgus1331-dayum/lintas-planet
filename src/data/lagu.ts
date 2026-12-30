// Semua lagu. Aturan game cuma memakai `bpm`. Selebihnya dibaca src/tampilan/musik.ts.
import type { IdLagu } from './tipe.ts';

export interface DefLagu { bpm: number; /** Ketukan per bar. */ bar: 3 | 4 }
const L = (bpm: number, bar: 3 | 4 = 4): DefLagu => ({ bpm, bar });
export const LAGU: Record<IdLagu, DefLagu> = {
  menu: L(92), dermaga: L(100), laut: L(104), awan: L(116), orbit: L(118), stasiun: L(108), hutan: L(100), ngarai: L(128), kawah: L(124), bulan: L(112), gelap: L(112), kota: L(126), laron: L(96),
  sendu: L(72), jatuh: L(66), panen: L(140), sipir: L(112), purnama: L(138, 3),
};
