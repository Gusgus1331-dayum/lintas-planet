// Antar Surat: tiga rumah lewat di dalam kabut, dan cuma sonar yang bisa membaca alamatnya.
import { HARGA, lukai, ucap } from '../inti/laga.ts';
import type { Laga } from '../inti/laga.ts';
import type { Kata } from '../inti/tipe.ts';
import { sonarNyala } from './sonar.ts';

/** Ketukan, kecuali `r` dan `roti`. */
export const SURAT = { awal: 20, tiap: 16, jumlah: 8, /** Alamatnya bisa dibaca sejauh ini. */ baca: 8, r: 4, /** Nyawa dari roti hangat. */ roti: 8, /** Sebanyak ini surat yang balik membuat kantongnya penuh, dan harinya gagal. */ balik: 5 } as const;
export const LAJUR = [-9, 0, 9] as const;
const ALAMAT = [2, 0, 1, 0, 2, 1, 0, 2];
const TERIMA: readonly Kata[] = [
  ['Wak Uap', 'Nak Roti! Pas. Tehnya baru saja kutuang.'], ['Warga', 'Dari anakku? Bacakan, mataku uap semua.'], ['Warga', 'Kau kurus. Ini, bawa dua.'], ['Wak Uap', 'Tetangga sebelah titip salam. Sebelahnya lagi titip utang.'],
  ['Warga', 'Kemarin kau sudah ke sini, kan? Suaramu sama.'], ['Warga', 'Nak Roti pulangnya ke mana? Di sini banyak kamar kosong.'], ['Wak Uap', 'Kursi yang itu punyamu. Jangan bilang siapa-siapa.'], ['Warga', 'Besok lewat lagi, ya.'],
];
export interface Rumah { no: number; t: number; /** Lajur yang benar, 0 sampai 2. */ benar: number }
export const rumah = (no: number): Rumah | null => no < SURAT.jumlah ? { no, t: SURAT.awal + no * SURAT.tiap, benar: ALAMAT[no]! } : null;
/** Rumah berikutnya yang belum lewat. */
export const rumahKini = (d: Laga) => rumah(d.khas.rumah ?? 0);
/** Alamatnya sudah terbaca. */
export const alamatTahu = (d: Laga) => d.khas.alamat === (d.khas.rumah ?? 0) + 1;
export function antar(d: Laga) {
  const k = d.khas, r = rumahKini(d); if (!r) return;
  if (sonarNyala(d) && r.t - d.ketuk <= SURAT.baca) k.alamat = r.no + 1;
  if (d.ketuk < r.t) return;
  k.rumah = r.no + 1;
  const di = LAJUR.findIndex((x) => Math.abs(d.x - x) < SURAT.r);
  if (di === r.benar) { k.surat = (k.surat ?? 0) + 1; k.kirim = d.ketuk; d.nyawa = Math.min(HARGA.nyawa, d.nyawa + SURAT.roti); ucap(d, TERIMA[(k.surat - 1) % TERIMA.length]!); }
  else {
    k.balik = (k.balik ?? 0) + 1; if (di >= 0) ucap(d, ['Warga', 'Bukan aku yang ini, Nak Roti. Sebelah.']); else if (k.balik === 1) ucap(d, ['Pipit', 'Kelewatan. Suratnya balik ke kantong.']); else if (k.balik === SURAT.balik - 1) ucap(d, ['Pipit', 'Kantongnya hampir penuh. Satu lagi balik, kita pulang.']);
    if (k.balik >= SURAT.balik) lukai(d, 1e6, 'suratBalik', true);
  }
}
