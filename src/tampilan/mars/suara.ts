// Bunyi Mars. Nadanya memakai akor lagu yang sedang bunyi, jadi serangan ikut jadi bagian musiknya.
import type { JenisMars } from '../../aturan/bahaya.ts';
import { bunyiBahaya } from './bahaya.ts';
import type { AlatBunyi } from './bahaya/alat.ts';

/** Tiap bahaya: bunyi aba-aba, lalu bunyi mendarat. */
export const bahayaMars = (a: AlatBunyi): Record<JenisMars, readonly [() => void, () => void]> => {
  const biasa = [() => a.nada(420, 700, 0.3, 0.4, 'triangle'), () => { a.alat('tom', 0, 0, 0.8); a.angin(1800, 200, 0.3, 0.4); }] as const;
  return { antena: biasa, runtuh: biasa, laras: biasa, jarum: biasa, salvo: biasa, teriak: biasa, percik: biasa, pantul: biasa, hantam: biasa, mortir: biasa, badai: biasa, barisan: biasa, perban: biasa, lampu: biasa, ...bunyiBahaya(a) };
};
/** Bunyi kejadian. Namanya sama dengan `Kejadian.jenis` di simulasi.ts. */
export const efekMars = (a: AlatBunyi) => ({
  perisai: () => { a.alat('besi', 0, 0, 0.9); a.alat('kaca', a.akor(1), 0.4, 0.5); }, balas: () => { a.nada(180, 900, 0.25, 0.5, 'sawtooth', 0, 2600); a.alat('kickKeras', 0, 0, 0.8); },
  meledak: () => a.angin(200, 2400, 0.8, 0.8), habis: () => a.nada(300, 60, 0.7, 0.4, 'triangle'), macet: () => a.alat('besi', 0, 0, 0.5), bersih: () => a.angin(2400, 600, 0.3, 0.4),
  ejek: () => a.alat('terompet', a.akor(0, 60), 0.2, 0.5), tumbang: () => { a.tunduk(0.3, 1); a.angin(1500, 60, 1.1, 0.7); a.alat('gong', 0, 0, 0.9); }, salahTembak: () => a.alat('besi', 0, 0, 0.8), lagu: () => {},
});
