// Panas dan bayangan: harga khas Merkurius. Letak bayangan dihitung di sini, dan gambar, bot, serta tes memakai fungsi yang sama.
import type { Masukan } from '../../src/aturan/simulasi.ts';
import { catat, habiskan, lukai, ucap } from '../inti/laga.ts';
import type { Laga } from '../inti/laga.ts';

/** Semua per ketukan, kecuali disebut lain. */
export const PANAS = {
  penuh: 100, matahari: 7, siang: 11, teduh: 10, /** Di gelapnya sayap Induk Laron mesin dingin pelan, dan di atas `hangat` dia tahu persis di mana kamu. */ gelap: 4, hangat: 45, /** Tiap tembakan. */ tembak: 3, /** Nyawa. */ bakar: 5,
  /** Bayangan pindah tiap `tiap` ketukan selama `geser` ketukan, dan tujuannya terlihat `aba` ketukan sebelumnya. */ tiap: 8, geser: 2, aba: 4, r: 4.5,
  sirip: { lama: 1.2, jeda: 10, jedaKaca: 4, tenaga: 12 },
  fajar: { awal: 26, maks: 45, maju: 0.9, tembak: 5, kena: 11, /** Setelah terkejar, siang baru lewat di jarak ini. */ lepas: 8 },
} as const;
const LETAK = [0, -7, 3, 9, -2, -10, 4, -6, 8, 1];
export type Cahaya = /** Matahari, dengan lajur bayangan yang berpindah. */ 'lajur' | /** Malam di Garis Fajar. */ 'malam' | /** Terkejar fajar: tidak ada bayangan. */ 'siang' | /** Sayap Induk Laron menutup matahari. */ 'gelap';
export const cahaya = (d: Laga): Cahaya => d.babak.id === 'fajar' ? d.khas.terkejar ? 'siang' : 'malam' : d.babak.id === 'laron' && d.fase > 0 ? 'gelap' : 'lajur';
/** Letak bayangan di ketukan tertentu, dan tujuan berikutnya kalau sudah boleh terlihat. */
export function bayangan(ketuk: number): { x: number; r: number; nanti: number | null } {
  const k = Math.max(0, ketuk), n = Math.floor(k / PANAS.tiap), f = k - n * PANAS.tiap, ke = (i: number) => LETAK[((i % LETAK.length) + LETAK.length) % LETAK.length]!;
  const t = n === 0 ? 1 : Math.min(1, f / PANAS.geser), a = n === 0 ? ke(0) : ke(n - 1);
  return { x: a + (ke(n) - a) * t * t * (3 - 2 * t), r: PANAS.r, nanti: f >= PANAS.tiap - PANAS.aba ? ke(n + 1) : null };
}
export function teduh(d: Laga, x = d.x): boolean {
  const c = cahaya(d); if (c !== 'lajur') return c !== 'siang';
  const b = bayangan(d.ketuk); return Math.abs(x - b.x) < b.r;
}
export const siripTerbuka = (d: Laga) => d.ketuk < (d.khas.sirip ?? -99);

export function panas(d: Laga, m: Masukan) {
  const k = d.khas, lalu = k.ketuk ?? d.ketuk, dk = d.ketuk - lalu; k.ketuk = d.ketuk;
  naikkan(d, PANAS.tembak * (d.hitung.tembak - (k.tembak ?? 0))); k.tembak = d.hitung.tembak;
  if (d.babak.id === 'fajar') fajar(d, dk);
  const t = teduh(d); naikkan(d, (cahaya(d) === 'gelap' ? -PANAS.gelap : t ? -PANAS.teduh : cahaya(d) === 'siang' ? PANAS.siang : PANAS.matahari) * dk);
  if (k.panas! >= PANAS.penuh && !k.bakar) { k.bakar = 1; k.api = d.ketuk + 1; if (!k.pernah) { k.pernah = 1; ucap(d, ['Pipit', 'Aku kebakar. Bayangan. Sekarang.']); } }
  if (k.bakar && t) k.bakar = 0;
  if (k.bakar && d.ketuk >= k.api!) { k.api! += 1; lukai(d, PANAS.bakar / d.babak.kuat, 'terbakar', true); }
  if (m.kilat && !siripTerbuka(d) && d.ketuk >= (k.siripLagi ?? -99) && d.tenaga > PANAS.sirip.tenaga) {
    k.sirip = d.ketuk + PANAS.sirip.lama; k.siripLagi = k.sirip + (d.bekal.menang?.includes('suluh') ? PANAS.sirip.jedaKaca : PANAS.sirip.jeda); habiskan(d, PANAS.sirip.tenaga);
  }
  if (siripTerbuka(d)) d.kunciTembak = true;
}
export const naikkan = (d: Laga, n: number) => { d.khas.panas = Math.max(0, Math.min(PANAS.penuh, (d.khas.panas ?? 0) + n)); };
/** Garis fajar mengejar dari belakang. Menembak dan kena serangan membuat kapal tertinggal. */
function fajar(d: Laga, dk: number) {
  const k = d.khas, F = PANAS.fajar; k.jarak ??= F.awal; k.kena ??= d.kena;
  k.jarak = Math.max(0, Math.min(F.maks, k.jarak + (d.menembak ? -F.tembak : F.maju) * dk)); if (!k.bakar && d.kena > k.kena) k.jarak = Math.max(0, k.jarak - F.kena); k.kena = d.kena;
  if (k.jarak <= 0 && !k.terkejar) { k.terkejar = 1; ucap(d, ['Pipit', 'Fajarnya nyusul. Jangan nembak dulu, ngebut!']); } if (k.jarak >= F.lepas) k.terkejar = 0;
}
/** Sinar yang datang saat siripnya terbuka memantul. */
export const SINAR = new Set(['sinar', 'sorot', 'kilau']);
export function pantulkan(d: Laga, id: string): boolean { if (!siripTerbuka(d) || !SINAR.has(id)) return false; catat(d, 'pantul', id); return true; }
export const meterPanas = (d: Laga) => {
  const p = d.khas.panas ?? 0, dicari = cahaya(d) === 'gelap' && p > PANAS.hangat, j = d.babak.id === 'fajar' ? d.khas.terkejar ? ', terkejar fajar' : `, fajar ${Math.round((d.khas.jarak ?? PANAS.fajar.awal) * 10)} m` : '';
  return { nama: `${d.khas.bakar ? 'Terbakar' : dicari ? 'Dia merasakan panasmu' : teduh(d) ? 'Teduh' : 'Panas'}${j}`, isi: p / PANAS.penuh, warna: d.khas.bakar ? 'linear-gradient(#fff1c0, #ff5a1e)' : teduh(d) && !dicari ? 'linear-gradient(#8f86a8, #55496b)' : 'linear-gradient(#ffc35a, #e07a1a)' };
};
/** Di bayangan lagunya teredam. Saat sayap menutup matahari, tinggal nina bobo. */
export const rasaPanas = (d: Laga) => { const c = cahaya(d); return c === 'gelap' ? { lapis: 0, marah: true } : { lapis: (d.khas.panas ?? 0) > 65 ? 3 : 2, marah: false, gelap: c === 'lajur' && teduh(d) }; };
