// Lipatan Mang Selo. Semuanya terlihat sebagai garis dulu, baru berlaku. Gambar, bot, dan tes memakai fungsi yang sama.
import type { Masukan } from '../../src/aturan/simulasi.ts';
import { BATAS, jepit } from '../../src/aturan/tetap.ts';
import { HARGA, catat, pukulLawan, serang, ucap } from '../inti/laga.ts';
import type { Laga, LawanKini } from '../inti/laga.ts';

/** Semua dalam ketukan, kecuali r. */
export const LIPAT = { tiap: 8, /** Pintunya terbuka mulai sini. */ buka: 1, /** Garis pintu berikutnya terlihat mulai sini. */ garis: 5, /** Fase dua: papannya berkedip, lalu masuk dan keluar bertukar. */ kedip: 2.5, tukar: 4.5, r: 3.2, z: 20, /** Peluru muncul di belakangnya setelah ini. */ lewat: 0.75, tepi: 3, pindah: 4, /** Tiap sekian peluru ke pintu keluar, satu kembali. */ salah: 2 } as const;
export const NAMA_LIPAT = { tepi: 'Tepi Dilipat', pindah: 'Kamu Dipindahin' } as const;
const MASUK = [-8, 7, -2, 10, -10, 3, 9, -5], KELUAR = [6, -7, 9, -4, 2, -10, -3, 8], DIAM = [0, -8, 8, -3, 10, -10, 4, -6], JAUH = 999;
const di = (l: readonly number[], n: number) => l[((n % l.length) + l.length) % l.length]!;

export interface Pintu { masuk: number; /** Null di fase pertama: pintunya cuma satu. */ keluar: number | null; buka: boolean; /** Sebentar lagi bertukar. */ kedip: boolean; nanti: { masuk: number; keluar: number | null } | null }
export function pintu(ketuk: number, ganda: boolean): Pintu {
  const k = Math.max(0, ketuk), n = Math.floor(k / LIPAT.tiap), f = k - n * LIPAT.tiap, balik = ganda && f >= LIPAT.tukar, a = di(MASUK, n), b = di(KELUAR, n);
  return { masuk: balik ? b : a, keluar: ganda ? balik ? a : b : null, buka: f >= LIPAT.buka, kedip: ganda && f >= LIPAT.kedip && f < LIPAT.tukar, nanti: f >= LIPAT.garis ? { masuk: di(MASUK, n + 1), keluar: ganda ? di(KELUAR, n + 1) : null } : null };
}
export const pintuKini = (d: Laga) => pintu(d.ketuk, d.fase > 0);
const acara = (d: Laga, nama: string) => d.antre.find((a) => a.nama === nama && a.awal <= d.ketuk);
/** Tepi kiri dan kanan layar: digaris dulu, lalu tersambung. */
export const tepi = (d: Laga): 'garis' | 'sambung' | null => { const a = acara(d, NAMA_LIPAT.tepi); return !a ? null : d.ketuk < a.awal + LIPAT.tepi ? 'garis' : 'sambung'; };
/** Sisa ketukan sebelum kapal dipindah ke seberang, atau null. */
export const akanPindah = (d: Laga): number | null => { const a = acara(d, NAMA_LIPAT.pindah), s = a ? a.awal + LIPAT.pindah - d.ketuk : 0; return a && s > 0 && d.khas.usaiPindah !== a.awal ? s : null; };

/** Fase satu dia jalan malas: geser sebentar, berhenti lama. Fase dua dia melipat dirinya sendiri, jadi letaknya meloncat. */
export function gerakSelo(d: Laga, l: LawanKini) {
  const n = Math.floor(d.ketuk / LIPAT.tiap), f = d.ketuk - n * LIPAT.tiap, t = d.fase ? 1 : Math.min(1, f / 3); l.x = di(DIAM, n - 1) + (di(DIAM, n) - di(DIAM, n - 1)) * t * t * (3 - 2 * t);
  l.y += ((d.celah ? -1 : 2 + Math.sin(d.ketuk * Math.PI / 8) * 0.6) - l.y) * 0.08;
}
/** Tempat Mang Selo berikutnya di fase dua, digambar dulu sebagai garis. */
export const seloNanti = (d: Laga): number | null => { const n = Math.floor(d.ketuk / LIPAT.tiap); return d.fase && d.ketuk - n * LIPAT.tiap >= LIPAT.garis ? di(DIAM, n + 1) : null; };
export const gerakPintu = (masuk: boolean) => (d: Laga, l: LawanKini) => { const p = pintuKini(d), x = masuk ? p.masuk : p.keluar; l.x = p.buka && x !== null ? x : JAUH; l.y = 0; };

/** Dari depan tidak mempan. Lewat pintu masuk pelurunya muncul di belakangnya, lewat pintu keluar pelurunya kembali ke pemain. */
export function tembakSelo(d: Laga, l: LawanKini | null): boolean {
  if (!l) return true; const k = d.khas;
  if (l.no === 0) { catat(d, 'macet'); if (!k.depan) { k.depan = 1; ucap(d, ['Selo', 'Dari depan mah kelihatan. Coba lewat pintunya.']); } return false; }
  if (l.no === 1) { k.kirim = (k.kirim ?? 0) + 1; k[`tiba${k.kirim % 12}`] = d.ketuk + LIPAT.lewat; d.hitung.kena++; return false; }
  k.salah = (k.salah ?? 0) + 1; if (k.salah % LIPAT.salah === 0) serang(d, 'nyasar', { x: 'kamu', y: 'kamu' });
  if (!k.pernahSalah) { k.pernahSalah = 1; ucap(d, ['Selo', 'Itu pintu keluar. Dibaca atuh papannya.']); } return false;
}
/** Peluru yang sedang lewat lipatan: seberapa jauh, 0 sampai 1. */
export const dalamLipatan = (d: Laga): number[] => Array.from({ length: 12 }, (_, i) => d.khas[`tiba${i}`] ?? 0).filter((t) => t > d.ketuk).map((t) => 1 - (t - d.ketuk) / LIPAT.lewat);

export function lipatan(d: Laga, m: Masukan) {
  const k = d.khas;
  for (let i = 0; i < 12; i++) { const t = k[`tiba${i}`]; if (t && d.ketuk >= t) { k[`tiba${i}`] = 0; pukulLawan(d, d.lawan[0]!, HARGA.rusakTembak * d.pengali.rusak * (d.celah ? HARGA.celah : 1)); } }
  if (tepi(d) === 'sambung' && Math.abs(d.x) >= BATAS.x - 0.05 && Math.sign(m.x) === Math.sign(d.x)) { d.x = -Math.sign(d.x) * (BATAS.x - 0.3); k.lompat = d.ketuk; }
  const a = acara(d, NAMA_LIPAT.pindah);
  if (a && k.usaiPindah !== a.awal && d.ketuk >= a.awal + LIPAT.pindah) { k.usaiPindah = a.awal; d.x = jepit(-d.x, BATAS.x); d.vx = 0; k.lompat = d.ketuk; if (!k.pernahPindah) { k.pernahPindah = 1; ucap(d, ['Selo', 'Jalannya nggak ke mana-mana. Kamu yang aku pindahin.']); } }
}
