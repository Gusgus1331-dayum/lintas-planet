// Pasar Tenggelam: asam yang beriak kalau ada bunyi, dan rombongan warga yang cuma bisa menemukanmu kalau kamu berisik.
import type { Masukan } from '../../src/aturan/simulasi.ts';
import { lukai, ucap } from '../inti/laga.ts';
import type { Laga } from '../inti/laga.ts';
import type { Kata } from '../inti/tipe.ts';
import { sonar } from './sonar.ts';

/** Bunyi membuat asamnya naik. Satuan tiap bunyi, dan surutnya tiap ketukan. Sonar yang terdengar dihitung empat bunyi. `lagi`: terluka lagi tiap sekian ketukan kalau tetap terendam. */
export const RIAK = { maks: 2.5, naik: 0.4, reda: 0.35, lagi: 3 } as const;
/** Ketukan. Rombongan ke-n menunggu selama `lama`. */
export const ROMBONGAN = { awal: 40, tiap: 16, jumlah: 6, lama: 8, /** Sebanyak ini yang tertinggal berarti gagal. */ batas: 3 } as const;
const IKUT: readonly Kata[] = [['Warga', 'Itu suaranya! Ikuti!'], ['Warga', 'Nak Roti! Kami dengar!'], ['Wak Uap', 'Teruskan bunyinya, Nak. Kami di belakangmu.'], ['Warga', 'Ke arah lampion! Ke arah bunyi!'], ['Warga', 'Pancinya selamat! Kami juga!'], ['Wak Uap', 'Itu yang terakhir. Naik, Nak.']];
const ke = (d: Laga) => d.khas.perahu ?? 0;
/** Rombongan yang sekarang lewat, sudah mendengar atau belum. */
export function rombongan(d: Laga): { no: number; sampai: number; ikut: boolean } | null { const n = ke(d), awal = ROMBONGAN.awal + n * ROMBONGAN.tiap; return n < ROMBONGAN.jumlah && d.ketuk >= awal ? { no: n, sampai: awal + ROMBONGAN.lama, ikut: d.khas.dengar === n + 1 } : null; }

export function pasarKhas(d: Laga, m: Masukan) {
  const k = d.khas, dk = d.ketuk - (k.ketuk ?? d.ketuk), keras = sonar(d, m), r = rombongan(d);
  if (r && keras && !r.ikut) { k.dengar = r.no + 1; k.ikut = (k.ikut ?? 0) + 1; ucap(d, IKUT[r.no]!); }
  if (r && d.ketuk >= r.sampai) {
    k.perahu = r.no + 1;
    if (k.dengar !== r.no + 1) { k.tinggal = (k.tinggal ?? 0) + 1; ucap(d, ['Pipit', k.tinggal === 1 ? 'Perahunya lewat. Mereka nggak dengar kita.' : 'Satu lagi hilang di kabut. Kita harus lebih berisik.']); if (k.tinggal >= ROMBONGAN.batas) lukai(d, 1e6, 'wargaTertinggal', true); }
  }
  k.riak = Math.max(0, Math.min(RIAK.maks, (k.riak ?? 0) + (k.bising ?? 0) * RIAK.naik) - RIAK.reda * dk);
  const a = d.serangan.find((s) => s.id === 'asam' && s.mendarat && d.ketuk < s.t + s.def.lama); if (!a) return;
  if (k.asamNo !== a.no) { k.asamNo = a.no; k.asamY = a.y; k.asam = d.ketuk + RIAK.lagi; }
  a.y = k.asamY! + k.riak; // yang digambar dan yang melukai sama
  if (!a.kena) k.asam = d.ketuk + RIAK.lagi; else if (d.ketuk >= k.asam!) a.kena = false;
}
