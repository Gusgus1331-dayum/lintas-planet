// Radio Komando: pawai yang tidak pernah bubar. Lagu dan jurusnya ditulis bersama, karena serangannya bagian dari lagunya.
// Angka boss-nya di ../bos.ts. Bentuk lagu dijelaskan di ../lagu.ts, bentuk kalimat serangan di ../pola.ts.
import type { DefLagu } from '../lagu.ts';
import { sementara } from './sementara.ts';
import type { Frasa, IdLaguMars } from '../tipe.ts';

export const LAGU_KOMANDO = { komando: sementara(104), komando2: sementara(126) } satisfies Partial<Record<IdLaguMars, DefLagu>>;
export const FRASA_KOMANDO: Record<string, Frasa> = {
  majuJalan: { nama: 'Maju jalan', panjang: 12, isi: [['barisan', 5, { x: -6, geser: 1.8 }], ['salvo', 7, { y: 'kamu' }], ['salvo', 9, { y: 'kamu' }]] },
  balikKanan: { nama: 'Balik kanan', panjang: 12, isi: [['barisan', 5, { x: 5, geser: -1.6 }], ['salvo', 8, { y: [0] }]] },
  salvoTiga: { nama: 'Salvo tiga baris', isi: [['salvo', 3, { y: [-6, 0] }], ['salvo', 5, { y: [0, 6] }], ['salvo', 7, { y: [-6, 6] }]] },
  hormat: { nama: 'Hormat senjata', isi: [['rehat', 0, { lama: 7, teks: 'HORMAT GERAK' }]] },
  lariTempat: { nama: 'Lari di tempat', panjang: 12, isi: [['barisan', 5, { x: -8, geser: 2.6 }], ['antena', 7, { x: 12, aba: 3 }], ['salvo', 9, { y: 'kamu' }]] },
  tiangBendera: { nama: 'Tiang bendera', isi: [['antena', 3, { x: 'kamu' }], ['antena', 5, { x: 'kamu' }], ['antena', 7, { x: [-10, 10] }]] },
  salvoTiang: { nama: 'Salvo dan tiang', isi: [['salvo', 3, { y: [0] }], ['antena', 5, { x: 'kamu' }], ['salvo', 7, { y: 'kamu' }]] },
  hormatBuru: { nama: 'Hormat buru-buru', panjang: 6, isi: [['rehat', 0, { lama: 5.5, teks: 'HORMAT GERAK' }]] },
};
