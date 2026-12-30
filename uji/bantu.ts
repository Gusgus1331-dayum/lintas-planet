import { buatBot } from '../src/aturan/bot.ts';
import type { PROFIL } from '../src/aturan/bot.ts';
import { buatDunia, langkah } from '../src/aturan/simulasi.ts';
import type { Dunia } from '../src/aturan/simulasi.ts';
import { rakitKapal } from '../src/aturan/kapal.ts';
import { simpananBaru } from '../src/aturan/progres.ts';
import type { Simpanan } from '../src/aturan/progres.ts';
import type { DefStage } from '../src/data/tipe.ts';

export const kapalUji = (ubah: Partial<Simpanan> = {}) => rakitKapal({ ...simpananBaru(), ...ubah });
export const rata = (n: number, bentuk = 0): Partial<Simpanan> => ({ stat: { lambung: n, reaktor: n, meriam: n, sirip: n }, bentuk });

export function mainkan(stage: DefStage, ubah: Partial<Simpanan>, benih: number, profil: keyof typeof PROFIL = 'santai', prolog = false, maksDetik = 240): Dunia {
  const d = buatDunia(stage, kapalUji(ubah), { benih, prolog }), bot = buatBot(benih, profil);
  while (d.hasil === 'jalan' && d.waktu < maksDetik) { langkah(d, bot(d)); d.kejadian.length = 0; }
  return d;
}
