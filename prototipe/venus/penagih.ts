// Tiga Penagih: siapa yang asli cuma ketahuan lewat sonar. Fase pertama mereka bertukar di balik kabut, fase kedua bertukar di depan mata.
import { serang, ucap } from '../inti/laga.ts';
import type { Laga, LawanKini } from '../inti/laga.ts';
import { DT } from '../../src/aturan/tetap.ts';
import type { Serangan } from '../inti/serangan.ts';
import { sonarNyala } from './sonar.ts';

/** `tukar` dalam ketukan, satu angka tiap fase. */
export const PENAGIH = { maks: 5, tukar: [16, 8], /** Lama bersembunyi atau bergeser. */ lama: 2, lebar: 12, laju: 16, /** Paling cepat tiap sekian ketukan, yang palsu membalas dan mengajak satu lagi. */ balas: 1.5, /** Bunga: nyawa yang kembali ke yang asli tiap tembakan salah. */ bunga: 6 } as const;
export const jumlahPenagih = (d: Laga) => d.khas.jumlah ?? 3;
/** Yang asli sudah ketahuan, dan belum bertukar di balik kabut sejak itu. */
export const asliTahu = (d: Laga) => !!d.khas.tahu;
const tempat = (n: number, i: number) => -PENAGIH.lebar + 2 * PENAGIH.lebar * i / (n - 1);

/** Siapa menempati tempat mana. khas.t0 milik yang asli. */
function acakTempat(d: Laga) {
  const n = jumlahPenagih(d), isi = Array.from({ length: n }, (_, i) => i), dulu = d.khas.t0 ?? 1;
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(d.acak() * (i + 1)); [isi[i], isi[j]] = [isi[j]!, isi[i]!]; }
  if (isi[0] === dulu) [isi[0], isi[1]] = [isi[1]!, isi[0]!]; // yang asli selalu pindah
  isi.forEach((t, i) => { d.khas[`t${i}`] = t; });
}
export function penagih(d: Laga, terdengar: boolean) {
  const k = d.khas, fase = d.fase ? 1 : 0; if (k.t0 === undefined) { k.jumlah = 3; k.t0 = 1; k.t1 = 0; k.t2 = 2; k.tukar = 4; }
  if (d.celah && !k.celah) { k.jumlah = 3; for (let i = 0; i < 3; i++) if (k[`t${i}`]! > 2) acakTempat(d); } k.celah = +!!d.celah;
  if (d.ketuk >= k.tukar! && !d.celah) {
    k.tukar = Math.floor(d.ketuk / 8) * 8 + 4 + PENAGIH.tukar[fase]!; k.mulai = d.ketuk; k.pindah = 0; if (!fase) k.tahu = 0;
  }
  // Fase pertama bertukar tepat di tengah persembunyian, jadi matamu tidak bisa mengikuti.
  if (!k.pindah && d.ketuk >= (k.mulai ?? 1e9) + (fase ? 0 : PENAGIH.lama / 2)) { k.pindah = 1; acakTempat(d); }
  if (sonarNyala(d) && !sembunyi(d) || d.serangan.filter((s) => s.id === 'tagih' && s.tampil).length > 1) k.tahu = 1;
  // Semuanya menyerang ke arah bunyi: satu dari `sonar()`, sisanya menyusul satu-satu.
  if (terdengar) for (let i = 1; i < jumlahPenagih(d); i++) { serang(d, 'stempel', { x: 'kamu', y: 'kamu' }); d.serangan.at(-1)!.t += i * 1.5; }
}
/** Yang palsu menghantam kolomnya sendiri, jadi kolom yang tidak ditandai milik yang asli. */
export const sasaranTagih = (d: Laga, s: Serangan) => d.lawan[1 + s.no % 2]!.x;
/** 0 sampai 1: seberapa dalam mereka masuk kabut. */
export function sembunyi(d: Laga): number { const f = (d.ketuk - (d.khas.mulai ?? -99)) / PENAGIH.lama; return d.fase || f < 0 || f > 1 ? 0 : Math.sin(f * Math.PI); }
export function gerakPenagih(d: Laga, l: LawanKini) {
  const n = jumlahPenagih(d); if (l.no >= n) { l.x = 60; l.y = 40; return; }
  const x = tempat(n, d.khas[`t${l.no}`] ?? l.no), langkah = PENAGIH.laju * DT;
  l.x = !d.fase && d.khas.pindah && sembunyi(d) > 0.6 || Math.abs(l.x) > 40 ? x : l.x + Math.max(-langkah, Math.min(langkah, x - l.x));
  // Saat bertukar di depan mata, yang bergerak melengkung supaya tidak saling menembus.
  l.y = 3 + Math.sin(d.ketuk * Math.PI / 4 + x) * 0.6 + sembunyi(d) * 22 + (d.fase ? Math.min(3, Math.abs(x - l.x) * 0.5) * (l.no % 2 ? 1 : -1) : 0);
}
/** Menembak yang palsu tidak melukai siapa pun, dan memunculkan satu lagi. */
export function tembakPenagih(d: Laga, l: LawanKini | null): boolean {
  if (!l || l.no === 0) return true;
  const k = d.khas, asli = d.lawan[0]!; d.hitung.luput++; k.salah = (k.salah ?? 0) + 1;
  asli.hp = Math.min(asli.def.hp * (d.fase ? 0.5 : 1), asli.hp + PENAGIH.bunga); if (d.ketuk - (k.tambah ?? -99) < PENAGIH.balas) return false;
  if (d.ketuk > 20) serang(d, 'stempel', { x: 'kamu', y: 'kamu' }); // salah orang: yang ditembak membalas
  if (jumlahPenagih(d) >= PENAGIH.maks) { k.tambah = d.ketuk; return false; }
  k.tambah = d.ketuk; k[`t${jumlahPenagih(d)}`] = jumlahPenagih(d); k.jumlah = jumlahPenagih(d) + 1;
  if (k.jumlah === 4 || k.jumlah === 5) ucap(d, ['Penagih', k.jumlah === 4 ? 'Salah orang. Bunganya satu orang lagi.' : 'Salah lagi. Bunganya berbunga.']);
  return false;
}
