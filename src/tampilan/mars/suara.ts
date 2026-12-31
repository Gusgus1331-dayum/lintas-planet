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
export const efekMars = (a: AlatBunyi) => {
  const hz = (i: number) => 440 * 2 ** ((a.akor(i, 60) - 69) / 12), deret = (id: 'siter' | 'gambus' | 'kaca' | 'terompet' | 'tanduk', nada: readonly number[], rendah: number, jarak: number, lama: number, kuat: number, nanti = 0) => nada.forEach((n, i) => a.alat(id, a.akor(n, rendah), lama, kuat, nanti + i * jarak));
  return {
    // Tumpukan piring menahan pukulan: gedebuk, lalu berkelontang.
    perisai: () => { a.tunduk(0.5, 0.25); a.nada(170, 62, 0.22, 0.5); a.alat('besi', 0, 0, 0.6); [0, 0.07, 0.12, 0.2, 0.31].forEach((d, i) => a.alat('piring', 0, 0, 0.9 - i * 0.14, d)); a.alat('kaca', a.akor(1, 76), 0.5, 0.4, 0.05); },
    // Pukulan yang dikembalikan: hentakan, terompet pendek, lalu melesat ke depan.
    balas: () => { a.tunduk(0.45, 0.3); a.alat('kickPecah', 0, 0, 1); deret('terompet', [0, 1, 2], 60, 0, 0.16, 0.36); a.nada(180, 1300, 0.28, 0.42, 'sawtooth', 0, 2800); a.angin(500, 3600, 0.34, 0.8, 1.1, 'bandpass', 0, 0.16); deret('siter', [3, 4, 5], 60, 0.04, 0.4, 0.42, 0.08); },
    // Amarah penuh: geraman naik di atas ledakan.
    meledak: () => { a.tunduk(0.35, 0.5); a.alat('kickPecah', 0, 0, 1); a.alat('gong', 0, 0, 0.5); a.alat('gerinda', a.akor(0, 40), 0.7, 0.6); a.nada(70, 230, 0.7, 0.4, 'sawtooth', 0, 1500); a.angin(200, 2800, 0.8, 0.7, 0.8, 'lowpass', 0, 0.45); a.alat('krash', 0, 0, 0.32, 0.06); },
    // Uapnya habis, nadanya merosot.
    habis: () => { a.angin(5200, 900, 0.8, 0.28, 0.7, 'highpass'); a.nada(310, 58, 0.75, 0.36, 'triangle'); deret('gambus', [2, 1, 0], 50, 0.13, 0.4, 0.6); a.alat('tanah', 0, 0, 0.7, 0.4); },
    // Pelatuk kering dua kali, lalu pasir bergerus.
    macet: () => { a.alat('cap', 0, 0, 0.7); a.alat('besi', 0, 0, 0.4); a.alat('kayu', 0, 0, 0.8, 0.09); a.alat('cap', 0, 0, 0.5, 0.09); a.angin(2600, 1500, 0.26, 0.5, 2, 'bandpass', 0.05); a.nada(150, 84, 0.16, 0.3, 'square', 0.02, 900); },
    // Pasirnya tertiup keluar, mesinnya berdering lagi.
    bersih: () => { a.angin(900, 5600, 0.42, 0.5, 0.8, 'highpass', 0, 0.2); a.alat('besi', 0, 0, 0.3, 0.16); deret('siter', [0, 1, 2, 3], 60, 0.06, 0.6, 0.55, 0.16); a.alat('piring', 0, 0, 0.35, 0.4); },
    // Toa butut: dua ledekan pendek, lalu satu yang ditarik turun.
    ejek: () => { a.tunduk(0.6, 0.45); for (const [i, f, lama, d] of [[2, 0.97, 0.1, 0], [1, 0.97, 0.1, 0.14], [2, 0.62, 0.32, 0.28]] as const) { a.nada(hz(i), hz(i) * f, lama, 0.34, 'square', d, 1900); a.nada(hz(i) * 1.02, hz(i) * f, lama, 0.2, 'sawtooth', d, 2400); } a.angin(2200, 1700, 0.55, 0.12, 3, 'bandpass'); },
    // Salah satu dari dua penjaga jatuh. Megah dulu, baru sedih.
    tumbang: () => { a.tunduk(0.22, 1.6); for (const d of [0, 0.26]) { a.angin(1500, 60, 1.1, 0.6, 0.8, 'lowpass', d); a.alat('kickPecah', 0, 0, 0.9, d); } a.nada(120, 26, 1.2, 0.5); a.alat('gong', 0, 0, 0.9, 0.26); deret('tanduk', [2, 1, 0], 52, 0.34, 0.5, 0.6, 0.45); },
    // Tembakan Deimos mengenai saudaranya: dentang besar, lalu denting girang.
    salahTembak: () => { a.tunduk(0.45, 0.35); a.alat('kickPecah', 0, 0, 0.9); a.alat('besi', 0, 0, 1); a.alat('gong', 0, 0, 0.4); a.nada(210, 46, 0.4, 0.45); deret('kaca', [0, 1, 2, 3, 4], 76, 0.05, 0.7, 0.45, 0.1); },
    lagu: () => {},
  };
};
