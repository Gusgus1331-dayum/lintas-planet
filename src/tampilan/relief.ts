// Alat bersama untuk medan: derau, punggung gunung, kawah, dan bentuk datanya. medan.ts dan folder planet memakainya.
import type * as THREE from 'three';
import type { OpsiBahan } from './bahan.ts';

export const PETAK = 80;
export const mulus = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const campur = (a: number, b: number, t: number) => a + (b - a) * t;
export const hash = (x: number, y: number) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function derau(x: number, y: number): number {
  const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v);
  const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(x: number, y: number, n = 4): number { let a = 0.5, s = 0, t = 0; for (let i = 0; i < n; i++) { s += a * derau(x, y); t += a; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; a *= 0.5; } return s / t; }
/** Punggung gunung yang tajam. */
export const punggung = (x: number, y: number, n = 5) => { let a = 0.5, s = 0, t = 0; for (let i = 0; i < n; i++) { const r = 1 - Math.abs(derau(x, y) * 2 - 1); s += a * r * r; t += a; x = x * 2.07 + 5.3; y = y * 2.07 + 3.1; a *= 0.48; } return s / t; };
export function kawah(x: number, s: number, petak: number, isi: number): number {
  let h = 0; const i = Math.floor(x / petak), j = Math.floor(s / petak);
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
    const k = hash(i + a + 91, j + b + petak); if (k > isi) continue;
    const r = petak * (0.2 + 0.32 * hash(i + a, j + b + 7)), d = Math.hypot(x - (i + a + 0.2 + 0.6 * hash(i + a + 3, j + b)) * petak, s - (j + b + 0.2 + 0.6 * hash(i + a, j + b + 5)) * petak) / r;
    if (d < 1.6) h += (d < 1 ? (d * d - 1) * 0.32 + 0.1 : 0.1 * (1 - (d - 1) / 0.6) ** 2) * r;
  }
  return h;
}

export interface DefMedan { lebar: number; bahan: OpsiBahan; tinggi: (x: number, s: number) => number; warna: (c: THREE.Color, x: number, y: number, s: number, ny: number) => void }
export const teras = (h: number, n: number) => { const i = Math.floor(h / n), f = h / n - i; return (i + mulus(0.55, 1, f)) * n; };

/** Menaruh satu hiasan. `s` dihitung dari awal petak. */
export type Taruh<T extends string> = (id: T, x: number, y: number, s: number, skala?: number, ry?: number, warna?: number, rx?: number, rz?: number) => void;
export type BahanHias = 'daun' | 'batu' | 'logam' | 'karat' | 'rumah' | 'kayu' | 'kain' | 'lampu' | /** Tembus pandang, lihat tirai.ts. */ 'tirai';
/** Keadaan satu hiasan yang bergerak sendiri. `z` jaraknya di depan kapal, `w` waktu. Yang boleh diubah: putaran dan skala. */
export interface GerakHias { readonly x: number; readonly y: number; z: number; w: number; rx: number; ry: number; rz: number; skala: number }
/** Isi tiap petak. `n` pengali kerapatan, `tinggi` permukaan medan di titik itu, `ke` nomor petak sejak awal jalan, `ragam` dari `Suasana.ragam`. */
export interface DefHias<T extends string> { bahan: Partial<Record<T, [maks: number, bahan: BahanHias]>>; isi: (a: () => number, taruh: Taruh<T>, n: number, tinggi: (x: number, s: number) => number, ke: number, ragam: number) => void; /** Dipanggil tiap frame, mulai dari letak aslinya. */ gerak?: Partial<Record<T, (o: GerakHias) => void>> }
export const pilih = <T>(a: () => number, d: readonly T[]) => d[Math.floor(a() * d.length)]!;
export const sisi = (a: () => number, dekat: number, jauh: number) => (a() < 0.5 ? -1 : 1) * campur(dekat, jauh, a() ** 1.5);
