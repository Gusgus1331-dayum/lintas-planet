// Fobos dan Deimos: dua irama yang tidak pernah ketemu, kecuali sekali. Lagu dan jurusnya ditulis bersama, karena serangannya bagian dari lagunya.
// Angka boss-nya di ../bos.ts. Bentuk lagu dijelaskan di ../lagu.ts, bentuk kalimat serangan di ../pola.ts.
import type { DefLagu } from '../lagu.ts';
import { sementara } from './sementara.ts';
import type { Frasa, IdLaguMars } from '../tipe.ts';

export const LAGU_PENJAGA = { penjaga: sementara(120), fobos: sementara(156), deimos: sementara(80) } satisfies Partial<Record<IdLaguMars, DefLagu>>;
export const FRASA_PENJAGA: Record<string, Frasa> = {
  hantamDua: { nama: 'Kiri kanan', isi: [['hantam', 3, { x: 'kamu' }], ['hantam', 5, { x: 'kamu' }], ['hantam', 7, { x: 'kamu' }]] },
  bidikPanjang: { nama: 'Bidikan panjang', isi: [['laras', 4, { x: 'kamu' }], ['laras', 7, { x: 'kamu' }]] },
  takSengaja: { nama: 'Tidak sengaja kompak', isi: [['hantam', 3, { x: 'kamu' }], ['laras', 5, { x: 'kamu' }], ['hantam', 7, { x: 'kamu' }]] },
  bertengkar: { nama: 'Bertengkar', isi: [['rehat', 0, { lama: 7, teks: 'MEREKA BERTENGKAR' }]] },
  // Sisa Deimos: pelan, lebar, canggung.
  larasSendiri: { nama: 'Bidikan sendirian', isi: [['laras', 3, { x: [-10, 0], aba: 3 }], ['laras', 6, { x: [0, 10], aba: 3 }]] },
  tinjuPinjam: { nama: 'Tinju pinjaman', isi: [['runtuh', 3, { x: 'kamu' }], ['runtuh', 6, { x: 'kamu' }]] },
  duaTanganDeimos: { nama: 'Dua tangan', isi: [['laras', 3, { x: 'kamu', aba: 3 }], ['runtuh', 6, { x: 'kamu' }]] },
  panggilFobos: { nama: 'Memanggil Fobos', panjang: 6, isi: [['rehat', 0, { lama: 5.5, teks: 'DIA MEMANGGIL FOBOS' }]] },
  // Sisa Fobos: cepat dan ceroboh.
  larasAsal: { nama: 'Tembak asal', isi: [['laras', 3, { x: 'kamu', aba: 3 }], ['laras', 5, { x: 'kamu', aba: 2.5 }], ['laras', 7, { x: 'kamu', aba: 2.5 }]] },
  hantamRentet: { nama: 'Tinju beruntun', isi: [['hantam', 3, { x: 'kamu' }], ['hantam', 4, { x: 'kamu' }], ['hantam', 5, { x: 'kamu' }], ['hantam', 7, { x: 'kamu' }]] },
  pinjamCampur: { nama: 'Tinju dan laras', isi: [['laras', 3, { x: 'kamu', aba: 3 }], ['hantam', 5, { x: 'kamu' }], ['laras', 7, { x: 'kamu', aba: 2.5 }]] },
  panggilDeimos: { nama: 'Memanggil Deimos', panjang: 8, isi: [['rehat', 0, { lama: 7, teks: 'DIA MEMANGGIL DEIMOS' }]] },
};
