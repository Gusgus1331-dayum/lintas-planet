// Bangsal Nol: lorong markas yang lampunya masih berkedip. Tertutup, jadi tidak punya medan. Lorongnya potongan 40 satuan yang diulang terus.
import { bagian, cincin, gabung, kotak, nyala } from '../../rakit.ts';
import type { Suasana } from '../../tempat.ts';
import { dasar } from './dasar.ts';

export const SUASANA: Suasana = { ...dasar, medan: undefined, lorong: 'benteng', langit: { ...dasar.langit, atas: 0x1a0a08, ufuk: 0x3a1c18, terang: 0.4 }, bintang: 0, lampu: { warna: [0xff5a36, 0xffe0b0, 0xff7a40], kuat: 1200, jarak: 60, ikut: 0.8 }, pantul: 0.6 };
export const HIASAN = {
  lorongBenteng: () => gabung(...[-1, 1].flatMap((s) => [bagian(kotak(1, 30, 40), { w: 0x4a2a22, k: 0.95, l: 0.2 }, [s * 24, 0, 0]), bagian(kotak(0.4, 0.4, 8), nyala(0xffe0b0, 3), [s * 23.2, 9, 0])]), bagian(kotak(48, 1, 40), { w: 0x2c1814, k: 1 }, [0, -15, 0]), bagian(kotak(48, 1, 40), { w: 0x2c1814, k: 1 }, [0, 15, 0]), bagian(cincin(0.4, 0.1), nyala(0xff5a36, 3), [0, 14, 0])),
};
