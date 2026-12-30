// Bentuk serangan. Gambar, tabrakan, bot, dan tes semuanya memakai `dalamSerangan`, jadi yang terlihat sama dengan yang kena.
import { LAJU_MAJU } from '../../src/aturan/tetap.ts';

export type Bentuk = /** Kolom tegak di x. */ 'jalur' | /** Baris mendatar di y. */ 'baris' | /** Bulat di x, y. */ 'lingkaran' | /** Aman HANYA di dalam lingkaran. */ 'cincin' | /** Separuh layar, dibatasi x atau y. */ 'sisi' | /** Aman HANYA di lajur tegak selebar r di x. */ 'lindung';
export interface DefSerangan {
  nama: string; /** Yang bisa dilakukan pemain. Tampil di layar gagal. */ kiat: string; bentuk: Bentuk;
  /** Ketukan dari terlihat sampai mendarat, lalu lama menyala. */ aba: number; lama: number;
  /** Jari-jari atau setengah lebar. Tidak dipakai `sisi`. */ r: number; rusak: number;
  /** Benda yang terbang ke arah kapal dan sampai di ketukan mendaratnya. Bisa ditembak sebelum sampai. */ hp?: number;
  /** Kalau mengincar 'kamu': berhenti mengikuti sekian ketukan sebelum mendarat. Bawaan 1. */ kunci?: number;
}
export type Titik = number | 'kamu';
export interface OpsiSerangan { x?: Titik; y?: Titik; /** Bagian layar yang kena. */ sisi?: 'kiri' | 'kanan' | 'atas' | 'bawah'; /** Bergeser ke samping sekian satuan per ketukan selama menyala. */ geser?: number }
export interface Serangan { no: number; id: string; def: DefSerangan; /** Ketukan mendarat. */ t: number; x: number; y: number; ikutX: boolean; ikutY: boolean; sisi: 'kiri' | 'kanan' | 'atas' | 'bawah'; geser: number; hp: number; terkunci: boolean; tampil: boolean; mendarat: boolean; kena: boolean }

export function buatSerangan(no: number, id: string, def: DefSerangan, t: number, o: OpsiSerangan = {}): Serangan {
  const ikutX = o.x === 'kamu', ikutY = o.y === 'kamu';
  return { no, id, def, t, x: typeof o.x === 'number' ? o.x : 0, y: typeof o.y === 'number' ? o.y : 0, ikutX, ikutY, sisi: o.sisi ?? 'kiri', geser: o.geser ?? 0, hp: def.hp ?? 0, terkunci: !ikutX && !ikutY, tampil: false, mendarat: false, kena: false };
}
export const kunciPada = (s: Serangan) => s.t - (s.def.kunci ?? 1);
/** Serangan di ketukan tertentu. Yang bergeser pindah tempat selama menyala. */
export const pada = (s: Serangan, ketuk: number): Serangan => s.geser ? { ...s, x: s.x + s.geser * Math.max(0, Math.min(s.def.lama, ketuk - s.t)) } : s;
/** Jarak benda terbang di depan kapal. */
export const jarakBenda = (s: Serangan, ketuk: number, spb: number) => (s.t - ketuk) * spb * LAJU_MAJU;
/** `m` melebarkan daerah bahayanya, untuk yang mau menjaga jarak. */
export function dalamSerangan(s: Pick<Serangan, 'def' | 'x' | 'y' | 'sisi'>, x: number, y: number, m = 0): boolean {
  const r = s.def.r;
  switch (s.def.bentuk) {
    case 'jalur': return Math.abs(x - s.x) < r + m;
    case 'baris': return Math.abs(y - s.y) < r + m;
    case 'lingkaran': return Math.hypot(x - s.x, y - s.y) < r + m;
    case 'cincin': return Math.hypot(x - s.x, y - s.y) > r - m;
    case 'lindung': return Math.abs(x - s.x) > r - m;
    case 'sisi': return s.sisi === 'kiri' ? x < s.x + m : s.sisi === 'kanan' ? x > s.x - m : s.sisi === 'atas' ? y > s.y - m : y < s.y + m;
  }
}
