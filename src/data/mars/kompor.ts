// Kompor, drone pengejek: makin panik makin ngebut. Lagu dan jurusnya ditulis bersama, karena serangannya bagian dari lagunya.
// Angka boss-nya di ../bos.ts. Bentuk lagu dijelaskan di ../lagu.ts, bentuk kalimat serangan di ../pola.ts.
import type { DefLagu } from '../lagu.ts';
import { sementara } from './sementara.ts';
import type { Frasa, IdLaguMars } from '../tipe.ts';

export const LAGU_KOMPOR = { kompor: sementara(132), kompor2: sementara(152) } satisfies Partial<Record<IdLaguMars, DefLagu>>;
export const FRASA_KOMPOR: Record<string, Frasa> = {
  ejekTeriak: { nama: 'Ngomporin', ejek: true, isi: [['teriak', 4, { y: 'kamu' }], ['teriak', 7, { y: 'kamu' }]] },
  ejekPercik: { nama: 'Ngomporin dikit', ejek: true, isi: [['percik', 3, { x: 'kamu' }], ['percik', 5, { x: 'kamu' }], ['percik', 7, { x: 'kamu' }]] },
  ejekCampur: { nama: 'Ngomporin terus', ejek: true, isi: [['teriak', 3, { y: 'kamu' }], ['percik', 5, { x: 'kamu' }], ['teriak', 7, { y: 'kamu' }]] },
  ambilNapas: { nama: 'Ambil napas', isi: [['rehat', 0, { lama: 7, teks: 'TOANYA TERBUKA' }]] },
  volumePenuh: { nama: 'Volume penuh', ejek: true, isi: [['teriak', 3, { y: [-6, 6] }], ['teriak', 5, { y: [0] }], ['teriak', 7, { y: [-6, 6] }]] },
  percikRentet: { nama: 'Percikan beruntun', ejek: true, isi: [['percik', 3, { x: 'kamu' }], ['percik', 4, { x: 'kamu' }], ['percik', 5, { x: 'kamu' }], ['percik', 6, { x: 'kamu' }], ['percik', 7, { x: 'kamu' }]] },
  cekSuara: { nama: 'Cek satu dua', ejek: true, isi: [['teriak', 3, { y: [5] }], ['teriak', 4, { y: [-5] }], ['percik', 6, { x: 'kamu' }], ['teriak', 7, { y: [0] }]] },
  ngosNgosan: { nama: 'Ngos-ngosan', panjang: 6, isi: [['rehat', 0, { lama: 5.5, teks: 'DIA NGOS-NGOSAN' }]] },
};
