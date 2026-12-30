// Bertahan atau pindah: yang membuat yakin dan ragu berarti di stage. Lentera Kala terbuka buat yang yakin, palu Dewan jatuh di yang berhenti.
import { HARGA, catat, serang } from '../inti/laga.ts';
import type { Laga } from '../inti/laga.ts';
import { dalamSerangan } from '../inti/serangan.ts';
import type { Serangan } from '../inti/serangan.ts';
import { RAGU, sedangRagu, sedangYakin } from './ragu.ts';

// ---------- Laut: lentera yang Kala pasang setahun lalu ----------
/** Dalam ketukan. Muncul di seberang kapal, padam sendiri, dan cuma terbuka selama kamu yakin. */
export const LENTERA = { mulai: 12, tiap: 12, lama: 7, r: 3, jauh: 9, nyawa: 12, tenaga: 40 } as const;
const TEMPAT = [-11, -4, 4, 11].flatMap((x) => [-4, 4].map((y) => [x, y] as const));
export interface Lentera { x: number; y: number; /** 1 saat baru muncul, turun ke 0. */ sisa: number; terbuka: boolean }
export function lentera(d: Laga): Lentera | null { const k = d.khas; return k.lentera ? { x: k.lx!, y: k.ly!, sisa: 1 - (d.ketuk - k.lentera) / LENTERA.lama, terbuka: sedangYakin(d) } : null; }
export function jagaLentera(d: Laga) {
  const k = d.khas, n = Math.floor((d.ketuk - LENTERA.mulai) / LENTERA.tiap), l = lentera(d);
  if (l) {
    if (l.terbuka && Math.hypot(d.x - l.x, d.y - l.y) < LENTERA.r) { k.lentera = 0; k.ambil = (k.ambil ?? 0) + 1; d.nyawa = Math.min(HARGA.nyawa, d.nyawa + LENTERA.nyawa); d.tenaga = Math.min(HARGA.tenaga, d.tenaga + LENTERA.tenaga); catat(d, 'pulih'); }
    else if (l.sisa <= 0 || sedangRagu(d)) k.lentera = 0;
  }
  if (n < 0 || n < (k.lenteraKe ?? 0)) return;
  k.lenteraKe = n + 1; if (sedangRagu(d)) return;
  // Selalu harus pindah untuk mengambilnya, dan tidak pernah tepat di tempat yang sebentar lagi kena.
  const kena = (x: number, y: number) => d.serangan.filter((s) => s.terkunci && s.t < d.ketuk + LENTERA.lama && dalamSerangan(s, x, y)).length;
  const [x, y] = TEMPAT.filter(([a, b]) => Math.hypot(a - d.x, b - d.y) >= LENTERA.jauh).map((p) => [p, kena(...p) + d.acak() * 0.9] as const).sort((a, b) => a[1] - b[1])[0]![0];
  k.lentera = d.ketuk; k.lx = x; k.ly = y;
}

// ---------- Dewan: tempat duduk yang aman, dan palu ----------
/** Di dalamnya tidak ada serangan yang kena, tapi yakinnya habis `habis` kali lebih cepat. Begitu ragu, dudukannya retak. */
export const DUDUK = { mulai: 14, tiap: 16, lama: 14, r: 3.6, habis: 2 } as const;
const LETAK = [[-6, -2], [6, 1], [0, -4], [-9, 2], [9, -2]] as const;
export interface Duduk { x: number; y: number; ke: number; /** 1 saat baru muncul, turun ke 0. */ sisa: number }
export function duduk(d: Laga): Duduk | null {
  if (d.babak.id !== 'dewan') return null; const q = d.ketuk - DUDUK.mulai, ke = Math.floor(q / DUDUK.tiap), sisa = 1 - (q - ke * DUDUK.tiap) / DUDUK.lama; if (q < 0 || sisa <= 0 || d.khas.retak === ke) return null;
  const [x, y] = LETAK[ke % LETAK.length]!; return { x, y, ke, sisa };
}
export const sedangDuduk = (d: Laga) => { const k = duduk(d); return !!k && !sedangRagu(d) && Math.hypot(d.x - k.x, d.y - k.y) < DUDUK.r; };
/** Dipanggil setelah `ragu`, yang sudah menghitung diamnya. */
export function jagaDuduk(d: Laga) {
  const k = d.khas, l = duduk(d), dk = d.ketuk - (k.dudukLalu ?? d.ketuk); k.dudukLalu = d.ketuk; if (!l) return;
  if (sedangRagu(d)) { k.retak = l.ke; return; }
  if (sedangDuduk(d)) { k.maju = Math.max(RAGU.ragu, (k.maju ?? 0) - dk * DUDUK.habis); k.lamaDuduk = (k.lamaDuduk ?? 0) + dk; }
}
/** Palu tidak bisa ditahan tempat duduk. Dia memang datang untuk yang duduk terlalu lama. */
export const tahanDuduk = (d: Laga, s: Serangan) => { if (s.id === 'palu' || !sedangDuduk(d)) return false; d.khas.terhalang = (d.khas.terhalang ?? 0) + 1; catat(d, 'pantul'); return true; };
/** Jatuh di yang mulai ragu. Tidak pernah berbarengan dengan serangan lain: harus ada `sela` ketukan kosong di kedua sisinya. */
export const PALU = { mulai: 18, jeda: 5, sela: 1.2 } as const;
export function palu(d: Laga) {
  const k = d.khas, def = d.planet.serangan.palu!, t = d.ketuk + def.aba;
  if (d.ketuk < PALU.mulai || (k.maju ?? 0) >= 0 && !k.ragu || d.ketuk < (k.paluLagi ?? 0)) return;
  if (d.serangan.some((s) => s.t < t + def.lama + PALU.sela && s.t + s.def.lama > t - PALU.sela)) return;
  serang(d, 'palu', { x: 'kamu', y: 'kamu' }); k.paluLagi = d.ketuk + PALU.jeda; k.kaliPalu = (k.kaliPalu ?? 0) + 1;
}
