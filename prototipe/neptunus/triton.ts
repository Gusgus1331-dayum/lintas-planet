// Triton: rangkaian serangan diperlihatkan sekali, lalu dimainkan dari belakang. Contohnya dihitung dari data serangannya sendiri, jadi tidak bisa berbeda.
import { pukulLawan, ucap } from '../inti/laga.ts';
import type { Laga } from '../inti/laga.ts';
import type { OpsiSerangan } from '../inti/serangan.ts';
import type { Kalimat } from '../inti/tipe.ts';

type Isi = Kalimat['isi'][number];
const KIRI: Isi[2] = { sisi: 'kiri', x: -3 }, KANAN: Isi[2] = { sisi: 'kanan', x: 3 }, ATAS: Isi[2] = { sisi: 'atas', y: 0 }, BAWAH: Isi[2] = { sisi: 'bawah', y: 0 };
const LANGKAH: Readonly<Record<string, readonly [string, OpsiSerangan?]>> = { '<': ['balik', KIRI], '>': ['balik', KANAN], '^': ['balik', ATAS], v: ['balik', BAWAH], o: ['pusat', { x: 0, y: 0 }] };
/** Jeda dari contoh terakhir ke serangan pertama, dan antar serangan. */
const JEDA = 3;
/** `urutan` ditulis sesuai yang DIPERLIHATKAN. Yang mendarat urutannya terbalik, berjarak `tiap` ketukan. */
export function rangkaian(nama: string, urutan: string, ucap?: Kalimat['ucap'], tiap = 2): Kalimat {
  const n = urutan.length, mulai = n + JEDA;
  return { nama, panjang: Math.ceil(mulai + n * tiap), isi: [...urutan].reverse().map((h, i) => { const [id, o] = LANGKAH[h]!; return [id, mulai + i * tiap, o] as const; }), ucap };
}
export interface Contoh { id: string; o: OpsiSerangan; /** Urutan yang sedang ditunjukkan, mulai 1. */ ke: number; dari: number; /** 1 saat baru muncul, turun ke 0. */ terang: number }
/** Rangkaian yang sedang berjalan. Dikenali dari dua serangan atau lebih yang semuanya milik Triton. */
function rangkaianKini(d: Laga): { k: Kalimat; awal: number; akhir: number } | null {
  const a = d.antre[0]; if (!a || d.babak.id !== 'triton' || a.awal > d.ketuk) return null;
  const k = Object.values(d.planet.kalimat).find((x) => x.nama === a.nama)!; return k.isi.length > 1 ? { k, awal: a.awal, akhir: a.akhir } : null;
}
/** Satu contoh tiap ketukan, dari yang paling akhir mendarat. */
export function contoh(d: Laga): Contoh | null {
  const r = rangkaianKini(d); if (!r) return null;
  const n = r.k.isi.length, q = d.ketuk - r.awal, i = Math.floor(q); if (i >= n) return null;
  const [id, , o] = r.k.isi[n - 1 - i]!; return { id, o: o ?? {}, ke: i + 1, dari: n, terang: 1 - (q - i) * 0.75 };
}
/** Tidak kena sekali pun di satu rangkaian: Triton pusing sendiri. */
export const SEMPURNA = 160;
export function ingatan(d: Laga) {
  const k = d.khas, r = rangkaianKini(d);
  if (k.rangkai !== undefined && k.rangkai !== r?.awal) { // rangkaian yang tadi sudah habis
    if (d.kena === k.kenaAwal && d.ketuk >= k.rangkaiUsai! - 0.1) { k.hafal = (k.hafal ?? 0) + 1; pukulLawan(d, d.lawan[0]!, SEMPURNA); ucap(d, HAFAL[(k.hafal - 1) % HAFAL.length]!); }
    delete k.rangkai;
  }
  if (r && k.rangkai === undefined) { k.rangkai = r.awal; k.rangkaiUsai = r.akhir; k.kenaAwal = d.kena; }
}
const HAFAL = [['Triton', 'Bisa. Kok. Terbalik. Kamu juga.'], ['Triton', 'Pusing. Aku. Benar semua.'], ['Pipit', 'Pas semua. Dia sampai muter ke arah yang benar.'], ['Triton', 'Hafal. Kamu. Curang.']] as const;
