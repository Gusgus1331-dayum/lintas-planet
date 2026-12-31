// Suster Nol: nina bobo tiga ketuk. Lagu dan jurusnya ditulis bersama, karena serangannya bagian dari lagunya.
// Angka boss-nya di ../bos.ts. Bentuk lagu dijelaskan di ../lagu.ts, bentuk kalimat serangan di ../pola.ts.
import type { DefLagu } from '../lagu.ts';
import { sementara } from './sementara.ts';
import type { Frasa, IdLaguMars } from '../tipe.ts';

export const LAGU_SUSTER = { suster: sementara(88, 3), suster2: sementara(116, 3) } satisfies Partial<Record<IdLaguMars, DefLagu>>;
export const FRASA_SUSTER: Record<string, Frasa> = {
  suntikBaris: { nama: 'Suntik berbaris', panjang: 9, isi: [['jarum', 3, { x: [-13, -7, -1, 5, 11] }], ['jarum', 6, { x: [-10, -4, 2, 8, 14] }]] },
  gantiPerban: { nama: 'Ganti perban', panjang: 9, isi: [['perban', 3, { y: 4 }], ['perban', 6, { y: -4 }]] },
  ikutLampu: { nama: 'Ikuti lampunya', panjang: 12, isi: [['gelap', 0, { lama: 11 }], ['lampu', 5, { x: [-6, -2, 2, 6, 6], y: [0, 2, 3, 1, -2] }]] },
  matanyaTutup: { nama: 'Matanya menutup', panjang: 9, isi: [['rehat', 0, { lama: 8, teks: 'DIA KETIDURAN' }]] },
  suntikKejar: { nama: 'Pasien gelisah', panjang: 9, isi: [['jarum', 3, { x: 'kamu' }], ['jarum', 5, { x: 'kamu' }], ['jarum', 7, { x: 'kamu' }]] },
  perbanRapat: { nama: 'Perban rapat', panjang: 9, isi: [['perban', 3, { y: 4.5 }], ['perban', 5, { y: 0 }], ['perban', 7, { y: -4.5 }]] },
  lampuJarum: { nama: 'Ronda malam', panjang: 12, isi: [['gelap', 0, { lama: 11 }], ['lampu', 5, { x: [7, 3, -1, -5, -8], y: [-2, 0, 2, 0, -2] }]] },
  matanyaBerat: { nama: 'Matanya berat', panjang: 6, isi: [['rehat', 0, { lama: 5.5, teks: 'MATANYA BERAT' }]] },
};
