// Mesin musik: membaca lagu di src/data/lagu.ts lalu menjadwalkannya. Tidak menyentuh halaman, jadi bisa dirender ke konteks audio mana pun.
// Tiap alat dihitung sekali jadi contoh bunyi, jadi satu nada cuma satu sumber dan satu penguat. Tidak ada rekaman.
import { LAGU, TANGGA } from '../data/lagu.ts';
import type { DefLagu, IdAlat } from '../data/lagu.ts';
import type { IdLagu } from '../data/tipe.ts';

// ---------- Membaca nada, akor, dan pola ----------
const HURUF: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, kelas = (h: string, t = '') => HURUF[h]! + (t === '#' ? 1 : t === 'b' ? -1 : 0);
const AKOR: Record<string, readonly number[]> = { '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], M7: [0, 4, 7, 11], m7: [0, 3, 7, 10], m6: [0, 3, 7, 9], m9: [0, 2, 3, 7, 10], sus4: [0, 5, 7], '7sus4': [0, 5, 7, 10], dim: [0, 3, 6], '5': [0, 7] };
export const hertz = (m: number) => 440 * 2 ** ((m - 69) / 12);
export function bacaNada(s: string): number { const [, h, t, o] = /^([A-G])([#b]?)(\d)$/.exec(s)!; return 12 * (Number(o) + 1) + kelas(h!, t); }
export interface Akor { akar: number; /** Nada bas, bisa beda dari akar: "A/C#". */ bas: number; jarak: readonly number[] }
export function bacaAkor(s: string): Akor {
  const [, h, t, rasa, bh, bt] = /^([A-G])([#b]?)([^/]*)(?:\/([A-G])([#b]?))?$/.exec(s) ?? [], jarak = AKOR[rasa ?? '?'];
  if (!jarak) throw new Error(`Akor "${s}" tidak dikenal`);
  const akar = (kelas(h!, t) + 12) % 12; return { akar, bas: bh ? (kelas(bh, bt) + 12) % 12 : akar, jarak };
}
/** Nada akor dari bawah ke atas, semuanya dalam satu oktaf di atas `rendah`, jadi pindah akornya tidak melompat. */
export const susun = (a: Akor, rendah: number) => a.jarak.map((j) => rendah + (((a.akar + j - rendah) % 12) + 12) % 12).sort((p, q) => p - q);
export const naikTangga = (L: DefLagu, i: number) => { const t = TANGGA[L.tangga[1]]; return bacaNada(L.tangga[0]) + 12 * Math.floor(i / t.length) + t[((i % t.length) + t.length) % t.length]!; };
/** Nada bas untuk satu huruf pola. */
export function nadaBas(h: string, a: Akor, rendah: number): number {
  const j = h === '3' ? a.jarak.find((v) => v === 3 || v === 4) ?? 7 : h === '5' ? a.jarak.find((v) => v > 5 && v < 9) ?? 7 : ({ 1: 0, 2: 2, 4: 5, 6: 9, 7: 10, 8: 12, b: 1, a: -1 } as Record<string, number>)[h]!;
  return rendah + (((h === '1' || h === '8' ? a.bas : a.akar) - rendah) % 12 + 12) % 12 + j;
}

// ---------- Alat musik ----------
type Gelombang = Float32Array<ArrayBuffer>;
const TAU = Math.PI * 2;
const pengacak = (benih: number) => () => (benih = (Math.imul(benih, 1664525) + 1013904223) | 0) / 2 ** 31;
function derau(n: number, benih = 7): Gelombang { const a = pengacak(benih), x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = a(); return x; }
function saring(x: Gelombang, sr: number, jenis: 'bawah' | 'atas' | 'pita', f: number, q = 0.7): Gelombang {
  const w = TAU * Math.min(f, sr * 0.45) / sr, c = Math.cos(w), a = Math.sin(w) / (2 * q), n = 1 + a, b0 = (jenis === 'bawah' ? (1 - c) / 2 : jenis === 'atas' ? (1 + c) / 2 : a) / n, b1 = (jenis === 'bawah' ? 1 - c : jenis === 'atas' ? -1 - c : 0) / n, b2 = jenis === 'pita' ? -b0 : b0, a1 = -2 * c / n, a2 = (1 - a) / n;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = x[i]!, y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = y; x[i] = y; }
  return x;
}
function campur(x: Gelombang, y: Gelombang, k = 1): Gelombang { for (let i = Math.min(x.length, y.length); i--;) x[i]! += y[i]! * k; return x; }
function luruh(x: Gelombang, sr: number, t60: number, serang = 0): Gelombang { for (let i = 0; i < x.length; i++) x[i]! *= Math.exp(-6.9 * i / sr / t60) * (serang ? Math.min(1, i / sr / serang) : 1); return x; }
/** Jumlah getaran yang mati sendiri-sendiri: lonceng, bilah, kayu, senar piano. Isinya [kelipatan nada, kuat, detik sampai hilang]. */
function getaran(sr: number, f: number, lama: number, isi: readonly (readonly [number, number, number])[]): Gelombang {
  const x = new Float32Array(Math.ceil(lama * sr));
  for (const [r, k, t60] of isi) {
    if (f * r > sr * 0.4) continue;
    const w = TAU * f * r / sr, d = Math.exp(-6.9 / (t60 * sr)), a = 2 * d * Math.cos(w), b = d * d; let y1 = k * d * Math.sin(w), y2 = 0;
    for (let i = 1; i < x.length; i++) { x[i]! += y1; const y = a * y1 - b * y2; y2 = y1; y1 = y; }
  }
  return x;
}
/** Senar yang dipetik (Karplus-Strong): derau pendek berputar di lingkaran sepanjang satu gelombang. `cerah` 0 sampai 1. */
function senar(sr: number, f: number, lama: number, t60: number, cerah: number, letak = 0.18): Gelombang {
  const P = sr / f, s = 0.5 * (1 - cerah), N = Math.floor(P - s - 0.1), pecahan = P - s - N, a = (1 - pecahan) / (1 + pecahan), g = 0.001 ** (P / (sr * t60)), k = Math.max(1, Math.floor(N * letak)), d = derau(N, 5), x = new Float32Array(Math.ceil(lama * sr));
  let h = 0; for (let i = 0; i < N; i++) d[i] = h += (d[i]! - h) * (0.2 + 0.7 * cerah);
  const e = d.map((v, i) => v - d[(i - k + N) % N]!); // letak jari di senar
  let lalu = 0, p = 0, q = 0;
  for (let i = 0, j = 0; i < x.length; i++, j = j + 1 === N ? 0 : j + 1) { const y = e[j]!, l = (1 - s) * y + s * lalu, o = a * l + p - a * q; lalu = y; p = l; q = o; e[j] = o * g; x[i] = y; }
  return x;
}
interface Tiup { /** Kuat tiap kelipatan nada, menurut urutan dan frekuensinya. */ warna: (h: number, hz: number) => number; /** Beberapa suara yang sedikit fals satu sama lain, dalam sen. */ rapat?: readonly number[]; getar?: number; laju?: number; napas?: number; lama?: number }
/** Nada yang ditahan: suling, biola, paduan suara, synth. */
export function tahan(sr: number, f: number, { warna, rapat = [0], getar = 0, laju = 5.2, napas = 0, lama = 4.2 }: Tiup, sisi = 0): Gelombang {
  const N = 2048, tabel = new Float32Array(N + 1), n = Math.ceil(lama * sr), x = new Float32Array(n), acak = pengacak(11 + sisi);
  for (let h = 1; h * f < Math.min(sr * 0.3, 9000); h++) { const k = warna(h, h * f), fase = acak() * Math.PI; if (k > 1e-3) for (let i = 0; i <= N; i++) tabel[i]! += k * Math.sin(TAU * h * i / N + fase); }
  for (const sen of rapat) {
    const d = f * 2 ** ((sen + sisi * 4 * Math.sign(sen || 1)) / 1200) * N / sr; let p = (acak() + 1) * N / 2, v = 1;
    for (let i = 0; i < n; i++) { if (getar && i % 64 === 0) { const t = i / sr; v = 1 + getar * 5.78e-4 * Math.max(0, Math.min(1, (t - 0.18) * 3)) * Math.sin(TAU * laju * t + sisi); } p += d * v; if (p >= N) p -= N; const j = p | 0; x[i]! += tabel[j]! + (tabel[j + 1]! - tabel[j]!) * (p - j); }
  }
  if (napas) campur(x, saring(saring(derau(n, 3 + sisi), sr, 'pita', f * 2, 1.4), sr, 'atas', f, 0.7), napas);
  return x;
}
/** Kulit yang nadanya meluncur dari f0 ke f1: kick dan kendang. */
function kulit(sr: number, f0: number, f1: number, turun: number, lama: number, pecah: number, klik: number): Gelombang {
  const x = derau(Math.ceil(lama * sr)); let p = 0;
  for (let i = 0; i < x.length; i++) { const t = i / sr; p += TAU * (f1 + (f0 - f1) * Math.exp(-t / turun)) / sr; x[i] = Math.tanh(Math.sin(p) * pecah * Math.exp(-3 * t / lama)) / Math.tanh(pecah) * Math.exp(-1.6 * t / lama) + x[i]! * klik * Math.exp(-t / 0.004); }
  return x;
}
/** Derau tersaring yang meluruh. */
const semprot = (sr: number, jenis: 'bawah' | 'atas' | 'pita', f: number, q: number, t60: number, serang = 0, benih = 7) => luruh(saring(derau(Math.ceil(t60 * 1.1 * sr), benih), sr, jenis, f, q), sr, t60, serang);

/** Gergaji yang ditumpulkan di atas `hz`. */
const tumpul = (hz: number) => (h: number, f: number) => 1 / h / Math.sqrt(1 + (f / hz) ** 4);
/** Rongga mulut: puncak di beberapa frekuensi. */
export const rongga = (puncak: readonly number[], dasar = 0.03, miring = 0.8) => (h: number, f: number) => (dasar + puncak.reduce((a, p, i) => a + (1 - i * 0.28) * Math.exp(-(((f - p) / (90 + p * 0.09)) ** 2)), 0)) / h ** miring;
const urut = (...k: number[]) => (h: number) => k[h - 1] ?? 0;

interface Alat {
  /** Nada contoh (MIDI). Nada lain memutar contoh terdekat lebih cepat atau lambat. 0 berarti tidak bernada. */ dasar: readonly number[]; buat: (sr: number, f: number, sisi: number) => Gelombang;
  /** Dua sisi yang sedikit beda. */ lebar?: true; /** -1 kiri, 1 kanan. */ pan?: number; /** Nada terendah saat memainkan akor atau bas. */ rendah?: number;
  /** Detik. */ serang?: number; lepas?: number; /** Meluncur ke nadanya dari sekian setengah nada di bawah. */ luncur?: number; /** Akor digenjreng, detik antar senar. */ genjreng?: number;
}
const pukul = (buat: (sr: number) => Gelombang, pan = 0): Alat => ({ dasar: [0], buat, pan });
const bunyiKendang: Record<string, (sr: number) => Gelombang> = {
  D: (sr) => campur(kulit(sr, 118, 74, 0.05, 0.34, 1.4, 0.12), getaran(sr, 148, 0.2, [[1, 0.3, 0.16]])), u: (sr) => kulit(sr, 72, 150, 0.09, 0.32, 1.3, 0.1),
  t: (sr) => campur(getaran(sr, 410, 0.16, [[1, 0.8, 0.12], [1.62, 0.5, 0.07], [2.4, 0.3, 0.05]]), semprot(sr, 'pita', 3000, 1.2, 0.05), 1.2), k: (sr) => campur(getaran(sr, 285, 0.18, [[1, 1, 0.13], [1.55, 0.35, 0.07]]), semprot(sr, 'pita', 1800, 1.2, 0.03), 0.6),
};
const terompet = (h: number, f: number) => (h < 6 ? 0.55 + 0.12 * h : 6 / h) / h ** 0.35 / Math.sqrt(1 + (f / 2300) ** 4), logam = (sr: number, t60: number) => getaran(sr, 2350, t60 * 1.1, [[1, 0.5, t60], [1.483, 0.5, t60 * 0.8], [1.932, 0.4, t60 * 0.7], [2.546, 0.4, t60 * 0.6], [3.13, 0.3, t60 * 0.5]]);
export const ALAT: Record<IdAlat, Alat> = {
  kick: pukul((sr) => kulit(sr, 170, 52, 0.028, 0.3, 1.2, 0.1)), kickKeras: pukul((sr) => kulit(sr, 260, 50, 0.026, 0.3, 2, 0.3)), kickPecah: pukul((sr) => saring(kulit(sr, 300, 46, 0.035, 0.34, 6, 0.35), sr, 'bawah', 4200)),
  snare: pukul((sr) => campur(getaran(sr, 188, 0.3, [[1, 0.6, 0.13], [1.76, 0.4, 0.09]]), semprot(sr, 'atas', 1500, 0.6, 0.2), 0.7), 0.06), snareMars: pukul((sr) => campur(getaran(sr, 225, 0.2, [[1, 0.6, 0.08], [1.6, 0.4, 0.05]]), semprot(sr, 'pita', 3400, 0.5, 0.13), 1.3), -0.08),
  sikat: pukul((sr) => semprot(sr, 'pita', 3600, 0.5, 0.24, 0.02), 0.12), jentik: pukul((sr) => campur(semprot(sr, 'pita', 2100, 1.6, 0.09), getaran(sr, 1250, 0.1, [[1, 0.25, 0.05]])), 0.12),
  tepuk: pukul((sr) => { const x = semprot(sr, 'pita', 1500, 0.9, 0.2, 0, 9); for (let i = 0; i < x.length; i++) { const t = i / sr; x[i]! *= t < 0.033 ? 1 - (t % 0.011) / 0.013 : 0.9; } return x; }, -0.1),
  hat: pukul((sr) => campur(semprot(sr, 'atas', 7600, 0.8, 0.06), logam(sr, 0.04), 0.1), 0.28), hatBuka: pukul((sr) => campur(semprot(sr, 'atas', 6800, 0.8, 0.24), logam(sr, 0.18), 0.1), 0.28), kocok: pukul((sr) => semprot(sr, 'pita', 6200, 0.9, 0.09, 0.012), -0.32),
  tamborin: pukul((sr) => campur(semprot(sr, 'atas', 6000, 0.7, 0.1, 0.004), logam(sr, 0.14), 0.3), 0.36), kayu: pukul((sr) => getaran(sr, 880, 0.12, [[1, 1, 0.07], [2.45, 0.35, 0.035]]), -0.3),
  jam: pukul((sr) => campur(getaran(sr, 1750, 0.06, [[1, 0.8, 0.03], [2.1, 0.4, 0.018]]), semprot(sr, 'pita', 4200, 1.5, 0.02), 0.8), 0.18), kendang: pukul(bunyiKendang.D!, -0.12),
  tom: pukul((sr) => kulit(sr, 190, 92, 0.05, 0.42, 1.5, 0.12), 0.2), besi: pukul((sr) => campur(getaran(sr, 620, 0.5, [[1, 0.7, 0.3], [1.41, 0.6, 0.26], [2.24, 0.5, 0.22], [3.18, 0.4, 0.16], [4.67, 0.3, 0.1]]), semprot(sr, 'pita', 3000, 0.8, 0.05), 0.8), 0.22),
  uap: pukul((sr) => semprot(sr, 'atas', 3400, 0.6, 0.42, 0.03), -0.35), krash: pukul((sr) => campur(semprot(sr, 'atas', 5200, 0.6, 1.5), logam(sr, 1), 0.12), -0.2), cap: pukul((sr) => campur(kulit(sr, 210, 95, 0.02, 0.16, 1.5, 0.5), semprot(sr, 'pita', 900, 0.8, 0.07), 0.8)),
  gong: pukul((sr) => getaran(sr, 66, 4, [[1, 1, 4], [1.013, 0.8, 4], [1.51, 0.45, 2.6], [2.02, 0.6, 3], [2.03, 0.4, 3], [2.67, 0.35, 1.8], [3.4, 0.25, 1.2], [4.2, 0.16, 0.8]])),
  desir: pukul((sr) => { const x = saring(saring(derau(Math.ceil(5.2 * sr), 21), sr, 'bawah', 1300, 0.5), sr, 'atas', 260, 0.5); for (let i = 0; i < x.length; i++) x[i]! *= Math.sin(Math.PI * (i / x.length) ** 0.7) ** 2; return x; }, -0.25),

  gitar: { dasar: [47, 57, 67], rendah: 50, pan: -0.2, lepas: 0.12, genjreng: 0.011, buat: (sr, f) => { const x = saring(senar(sr, f, 2.4, 2.6, 0.5), sr, 'bawah', 3400); return campur(x, saring(x.slice(), sr, 'pita', 210, 1), 0.7); } },
  cuk: { dasar: [66, 76], rendah: 64, pan: 0.3, lepas: 0.05, genjreng: 0.008, buat: (sr, f) => senar(sr, f, 0.9, 0.8, 0.5, 0.3) }, siter: { dasar: [62, 72, 82], rendah: 60, pan: 0.1, lepas: 0.18, buat: (sr, f) => senar(sr, f, 2.4, 2.4, 0.78, 0.12) },
  piano: { dasar: [50, 62, 74], rendah: 55, pan: -0.08, lepas: 0.14, buat: (sr, f) => campur(getaran(sr, f, 3.4, Array.from({ length: 14 }, (_, i) => { const n = i + 1; return [n * Math.sqrt(1 + 0.0004 * n * n), 1 / n ** 1.25 / (1 + (f * n / 3200) ** 2), 3.4 / (1 + 0.32 * i)] as const; })), semprot(sr, 'pita', 900, 0.8, 0.04), 0.12) },
  elpiano: { dasar: [54, 66, 78], rendah: 54, pan: 0.1, lepas: 0.16, buat: (sr, f) => getaran(sr, f, 2.8, [[1, 1, 2.8], [2, 0.2, 1.6], [3, 0.08, 0.9], [4.02, 0.05, 0.6], [13.8, 0.05, 0.16]]) },
  kotak: { dasar: [74, 86], rendah: 72, pan: 0.14, lepas: 0.4, buat: (sr, f) => getaran(sr, f, 1.9, [[1, 1, 1.9], [2.01, 0.2, 0.9], [3.02, 0.08, 0.5], [6.27, 0.13, 0.2]]) }, lonceng: { dasar: [72, 84], rendah: 74, pan: 0.24, lepas: 0.5, buat: (sr, f) => getaran(sr, f, 2.4, [[1, 1, 2.2], [1.004, 0.5, 2.2], [2.76, 0.3, 0.9], [5.4, 0.12, 0.35]]) },
  bilah: { dasar: [69, 81], rendah: 67, pan: 0.26, lepas: 0.3, buat: (sr, f) => getaran(sr, f, 1.7, [[1, 1, 1.6], [1.007, 0.6, 1.6], [2.71, 0.3, 0.5], [4.9, 0.14, 0.2]]) }, kaca: { dasar: [76, 88], rendah: 76, pan: -0.24, lepas: 0.5, buat: (sr, f) => getaran(sr, f, 2.2, [[1, 1, 2], [2.003, 0.12, 1.2], [4.02, 0.2, 0.6], [6.6, 0.06, 0.25]]) },
  gambang: { dasar: [62, 74, 86], rendah: 60, pan: 0.12, lepas: 0.2, buat: (sr, f) => campur(getaran(sr, f, 0.7, [[1, 1, 0.6], [3, 0.3, 0.18], [6.2, 0.1, 0.07]]), semprot(sr, 'pita', 1600, 1, 0.02), 0.25) },
  suling: { dasar: [67, 76, 84], rendah: 67, pan: -0.06, serang: 0.035, lepas: 0.05, luncur: 0.7, buat: (sr, f) => tahan(sr, f, { warna: urut(1, 0.2, 0.09, 0.03), getar: 16, laju: 5.6, napas: 0.5 }) }, siul: { dasar: [76, 86], rendah: 72, pan: -0.06, serang: 0.05, lepas: 0.08, luncur: 0.5, buat: (sr, f) => tahan(sr, f, { warna: urut(1, 0.05, 0.02), getar: 13, laju: 5, napas: 0.22 }) },
  biola: { dasar: [58, 68, 78], rendah: 62, pan: -0.18, lebar: true, serang: 0.09, lepas: 0.13, luncur: 0.3, buat: (sr, f, s) => tahan(sr, f, { warna: (h, hz) => tumpul(2600)(h, hz) * (1 + 0.8 * Math.exp(-(((hz - 1100) / 500) ** 2))), rapat: [-6, 5], getar: 14, laju: 5.8 }, s) },
  terompet: { dasar: [57, 67, 77], rendah: 60, pan: 0.1, serang: 0.03, lepas: 0.05, luncur: 0.25, buat: (sr, f) => tahan(sr, f, { warna: terompet, rapat: [-4, 4], getar: 7 }) }, organ: { dasar: [62, 74], rendah: 62, pan: -0.24, serang: 0.006, lepas: 0.03, buat: (sr, f) => tahan(sr, f, { warna: urut(1, 0.8, 0.5, 0.4, 0, 0.16, 0, 0.12), getar: 9, laju: 6.4, lama: 3 }) },
  sinar: { dasar: [60, 70, 80], rendah: 60, pan: 0.06, serang: 0.006, lepas: 0.05, luncur: 0.2, buat: (sr, f) => tahan(sr, f, { warna: (h, hz) => (h % 2 ? 1.2 : 0.55) * tumpul(2400)(h, hz), rapat: [-7, 6], getar: 9 }) }, lirih: { dasar: [64, 76], rendah: 64, pan: 0, serang: 0.11, lepas: 0.16, luncur: 1.2, buat: (sr, f) => tahan(sr, f, { warna: urut(1, 0.14, 0.06, 0.02), getar: 32, laju: 5.4, napas: 0.05 }) },
  paduan: { dasar: [55, 67], rendah: 57, lebar: true, serang: 0.22, lepas: 0.24, buat: (sr, f, s) => tahan(sr, f, { warna: rongga([640, 1080, 2500], 0.12), rapat: [-9, 0, 8], getar: 11, napas: 0.12 }, s) }, alas: { dasar: [58], rendah: 52, lebar: true, serang: 0.3, lepas: 0.3, buat: (sr, f, s) => tahan(sr, f, { warna: tumpul(700), rapat: [-8, 0, 7] }, s) },
  es: { dasar: [62], rendah: 56, lebar: true, serang: 0.25, lepas: 0.3, buat: (sr, f, s) => tahan(sr, f, { warna: urut(1, 0.1, 0.35, 0, 0.18, 0, 0.05, 0, 0.09), rapat: [-10, 3, 11], getar: 5, laju: 0.7, napas: 0.12 }, s) }, gerinda: { dasar: [30, 44, 56], rendah: 28, serang: 0.004, lepas: 0.03, buat: (sr, f) => { const x = tahan(sr, f, { warna: tumpul(1500), rapat: [-9, 8], lama: 2.4 }); for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i]! * 2.2); return x; } },
  basPetik: { dasar: [33, 43], rendah: 28, lepas: 0.05, buat: (sr, f) => campur(saring(senar(sr, f, 1.9, 2, 0.22, 0.28), sr, 'bawah', 1000), getaran(sr, f, 1.2, [[1, 0.35, 1.1], [2, 0.25, 0.7]])) }, basSynth: { dasar: [33, 43], rendah: 28, serang: 0.005, lepas: 0.05, buat: (sr, f) => luruh(tahan(sr, f, { warna: (h, hz) => h === 1 ? 1.1 : tumpul(520)(h, hz), rapat: [0], lama: 2.6 }), sr, 4) },
  tuba: { dasar: [33, 43], rendah: 29, serang: 0.02, lepas: 0.06, buat: (sr, f) => tahan(sr, f, { warna: (h, hz) => (h < 5 ? 1 : 0.6) / h ** 0.6 / (1 + (hz / 560) ** 3), getar: 4, lama: 2.6 }) }, asam: { dasar: [], buat: () => new Float32Array(1), rendah: 33 },

  // Mars. Gambus: senar kembar yang sedikit fals di badan kayu cekung. Tanduk: tiupan yang terdengar dari balik bukit. Tanah: gendang tembikar. Piring: dua piring bersenggolan.
  gambus: { dasar: [50, 60, 70], rendah: 50, pan: -0.16, lepas: 0.1, genjreng: 0.014, buat: (sr, f) => { const x = saring(campur(senar(sr, f, 2, 1.7, 0.42, 0.1), senar(sr, f * 1.0035, 2, 1.5, 0.36, 0.13), 0.8), sr, 'bawah', 3000); return campur(x, saring(x.slice(), sr, 'pita', 330, 1.2), 0.9); } },
  tanduk: { dasar: [52, 62, 72], rendah: 52, pan: 0.2, lebar: true, serang: 0.09, lepas: 0.18, luncur: 0.4, buat: (sr, f, s) => tahan(sr, f, { warna: (h, hz) => 1 / h ** 0.6 / (1 + (hz / 900) ** 3), rapat: [-5, 4], getar: 6, napas: 0.08 }, s) },
  tanah: pukul((sr) => campur(kulit(sr, 128, 80, 0.05, 0.36, 1.2, 0.06), getaran(sr, 196, 0.3, [[1, 0.35, 0.22], [2.1, 0.14, 0.09]])), -0.06),
  piring: pukul((sr) => { const x = campur(getaran(sr, 1980, 0.4, [[1, 0.7, 0.2], [1.52, 0.5, 0.15], [2.37, 0.35, 0.1], [3.6, 0.2, 0.06]]), semprot(sr, 'pita', 5200, 1, 0.02), 0.3), y = x.slice(), d = Math.floor(sr * 0.034); for (let i = d; i < x.length; i++) x[i]! += 0.5 * y[i - d]!; return x; }, 0.3),
};

/** Lurus sampai `lurus`, lalu melengkung dan tidak pernah lewat `lurus + sisa`. */
export const lunak = (v: number, lurus: number, sisa: number) => { const a = Math.abs(v); return a < lurus ? v : Math.sign(v) * (lurus + sisa * Math.tanh((a - lurus) / sisa)); };
const simpananContoh = new Map<string, AudioBuffer>();
/** Bunyi yang dihitung sekali lalu dipakai ulang. Kerasnya disamakan, jadi angka `kuat` di data berarti sama untuk semua alat. */
export function contoh(kunci: string, sr: number, buat: (sisi: number) => Gelombang, lebar = false): AudioBuffer {
  const id = `${kunci}@${sr}`, ada = simpananContoh.get(id); if (ada) return ada;
  const sisi = lebar ? [buat(0), buat(1)] : [buat(0)], w = Math.floor(sr * 0.04); let keras = 0;
  for (const x of sisi) { const y = saring(x.slice(0, Math.floor(sr * 0.6)), sr, 'atas', 90); for (let a = 0; a < y.length; a += w) { let j = 0; for (let i = a; i < Math.min(a + w, y.length); i++) j += y[i]! * y[i]!; keras = Math.max(keras, Math.sqrt(j / w)); } }
  const b = new AudioBuffer({ length: sisi[0]!.length, sampleRate: sr, numberOfChannels: sisi.length }), ujung = Math.min(200, sisi[0]!.length >> 2);
  sisi.forEach((x, k) => { const d = x.map((v, i) => lunak(v * 0.2 / keras, 0.4, 0.3) * Math.min(1, (x.length - 1 - i) / ujung)); b.copyToChannel(d, k); });
  simpananContoh.set(id, b); return b;
}
const contohAlat = (id: IdAlat, sr: number, dasar: number) => contoh(`${id}${dasar}`, sr, (s) => ALAT[id].buat(sr, hertz(dasar), s), ALAT[id].lebar), contohKendang = (sr: number, h: string) => contoh(`kendang-${h}`, sr, () => bunyiKendang[h]!(sr));
/** Semua bunyi yang belum dihitung, satu per satu, supaya bisa dicicil di sela permainan. */
export function* siapkan(sr: number, ids = Object.keys(ALAT) as IdAlat[]) { for (const id of ids) { if (id === 'kendang') for (const h in bunyiKendang) yield contohKendang(sr, h); for (const d of ALAT[id].dasar) yield contohAlat(id, sr, d); } }

// ---------- Mesin ----------
/** Keadaan yang mengubah lagu. Dikirim tiap frame selama terbang. */
export interface RasaLagu { /** 0 sampai 3: lapis yang terbuka. */ lapis: number; /** Musik berhenti, tinggal detak. */ diam: boolean; gelap: boolean; rehat: boolean; marah: boolean; /** Nyawa hampir habis. */ genting: boolean; /** Ketukan mulai dan selesainya diam. Kalau diisi, berhenti dan masuknya persis di ketukan itu. */ hening?: readonly [number, number]; /** Kalimat serangan boss dan ketukan mulainya, untuk `DefLagu.aba`. */ kalimat?: readonly { nama: string; awal: number }[] }
const BIASA: RasaLagu = { lapis: 3, diam: false, gelap: false, rehat: false, marah: false, genting: false };
/** Peredam menunda bunyi sekian detik di Chrome maupun Firefox. */
export const TUNDA_TEKAN = 0.006;

export class Mesin {
  readonly c: BaseAudioContext; /** Tertutup saat diam. */ readonly gerbang: GainNode; /** Masuk ke gema, tanpa nada rendah supaya tidak keruh. */ readonly ruang: BiquadFilterNode; /** Detak dan jantung: tidak ikut diam. */ readonly kering: GainNode; readonly keluar: GainNode;
  constructor(c: BaseAudioContext, ke: AudioNode) {
    this.c = c; this.gerbang = c.createGain(); this.kering = c.createGain(); this.keluar = c.createGain(); this.ruang = c.createBiquadFilter(); this.ruang.type = 'highpass'; this.ruang.frequency.value = 280;
    const tekan = c.createDynamicsCompressor(); tekan.threshold.value = -14; tekan.ratio.value = 5; tekan.attack.value = 0.004; tekan.release.value = 0.16;
    const akhir = c.createGain(), atap = c.createWaveShaper(), gema = c.createConvolver(); akhir.gain.value = 0.76; atap.curve = Float32Array.from({ length: 2049 }, (_, i) => lunak(i / 1024 - 1, 0.62, 0.28)); // puncaknya berhenti di 0,9
    this.gerbang.connect(tekan).connect(akhir).connect(atap).connect(this.keluar); this.kering.connect(this.keluar); this.keluar.connect(ke); this.ruang.connect(gema).connect(this.gerbang);
    const n = Math.ceil(c.sampleRate * 1.7), b = c.createBuffer(2, n, c.sampleRate);
    for (let k = 0; k < 2; k++) { const d = derau(n, 31 + k); let h = 0; for (let i = 0; i < n; i++) { const q = i / n; h += (d[i]! - h) * (0.75 - 0.62 * q); d[i] = h * (1 - q) ** 3 * Math.min(1, i / 300); } b.copyToChannel(d, k); }
    gema.buffer = b;
  }
  putar(b: AudioBuffer, t: number, ke: AudioNode, kuat: number, laju = 1, lama = b.duration / laju, serang = 0, lepas = 0.02, luncur = 0) {
    const c = this.c, s = c.createBufferSource(), g = c.createGain(), r = s.playbackRate;
    s.buffer = b; if (luncur) { r.setValueAtTime(laju * 2 ** (-luncur / 12), t); r.exponentialRampToValueAtTime(laju, t + 0.055); } else r.value = laju;
    if (serang) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(kuat, t + serang); } else g.gain.setValueAtTime(kuat, t);
    const usai = t + Math.max(lama, serang); if (usai < t + b.duration / laju) g.gain.setTargetAtTime(0, usai, lepas);
    s.connect(g).connect(ke); s.start(t); s.stop(usai + lepas * 5); s.onended = () => g.disconnect();
  }
  bunyikan(id: IdAlat, t: number, m: number, lama: number, kuat: number, ke: AudioNode, polos = false) {
    const a = ALAT[id]; let d = a.dasar[0]!; for (const v of a.dasar) if (Math.abs(v - m) < Math.abs(d - m)) d = v;
    this.putar(contohAlat(id, this.c.sampleRate, d), t, ke, kuat, d ? 2 ** ((m - d) / 12) : 1, d ? lama : undefined, a.serang, a.lepas, polos ? 0 : a.luncur);
  }
  mulai(id: IdLagu, nol: number, rasa: RasaLagu = BIASA) { const t = this.c.currentTime; this.gerbang.gain.cancelScheduledValues(t); this.gerbang.gain.setTargetAtTime(1, t, 0.01); return new Putaran(this, id, nol, rasa); }
}

type Cara = 'drum' | 'bas' | 'iring' | 'petik' | 'nada';
/** Satu lagu yang sedang diputar. Ketukan 0 jatuh persis di detik `nol` jam audio. */
export class Putaran {
  readonly mesin: Mesin; readonly id: IdLagu; readonly lagu: DefLagu; readonly nol: number; readonly seper: number;
  private langkah: number; private r: RasaLagu; private readonly akor: Akor[]; private marah = false; private rehat = false;
  private readonly bus: GainNode; private readonly redup: BiquadFilterNode; private readonly pompa: GainNode; private readonly basah: GainNode; private readonly drum: GainNode; private gaung: DelayNode | null = null; private readonly lapis: { nada: GainNode; drum: GainNode }[];
  private readonly jalur: { cara: Cara; id: IdAlat; ke: GainNode; bar: string[] }[] = [];

  constructor(mesin: Mesin, id: IdLagu, nol: number, rasa: RasaLagu) {
    const c = mesin.c, L = LAGU[id]; this.mesin = mesin; this.id = id; this.lagu = L; this.nol = nol; this.r = rasa; this.seper = 15 / L.bpm; this.akor = L.akor.split(' ').map(bacaAkor);
    this.langkah = Math.max(0, Math.ceil((c.currentTime - nol) / this.seper));
    this.bus = c.createGain(); this.redup = c.createBiquadFilter(); this.pompa = c.createGain(); this.basah = c.createGain(); this.drum = c.createGain();
    this.bus.gain.setValueAtTime(L.keras, c.currentTime); this.redup.frequency.value = 18000; this.redup.frequency.automationRate = 'k-rate'; /* tanpa ini Chrome menghitung ulang tapisnya tiap contoh */ this.redup.Q.value = 0.4; this.bus.connect(mesin.gerbang); this.redup.connect(this.bus); this.pompa.connect(this.redup); this.drum.connect(this.redup); this.basah.connect(mesin.ruang); this.redup.connect(this.basah);
    if (L.gaung) { const d = this.gaung = c.createDelay(1), g = c.createGain(), atas = c.createBiquadFilter(); atas.type = 'highpass'; atas.frequency.value = 280; d.delayTime.value = this.seper * 3; g.gain.value = L.gaung; this.pompa.connect(d); d.connect(atas).connect(g).connect(d); g.connect(this.redup); }
    this.lapis = [0, 1, 2, 3, 4].map(() => { const nada = c.createGain(), drum = c.createGain(); nada.connect(this.pompa); drum.connect(this.drum); return { nada, drum }; });
    for (const cara of ['drum', 'bas', 'iring', 'petik', 'nada'] as const) for (const [l, alat, kuat, pola] of L[cara]) {
      const g = c.createGain(), p = c.createStereoPanner(); g.gain.value = kuat; p.pan.value = ALAT[alat].pan ?? 0; g.connect(p).connect(this.lapis[l]![cara === 'drum' ? 'drum' : 'nada']);
      this.jalur.push({ cara, id: alat, ke: g, bar: pola.split(' ') });
    }
    this.atur(c.currentTime, 0.001);
  }
  /** Semua keran lagu menurut rasa sekarang. */
  private atur(t: number, cepat = 0.1) {
    const { lapis, gelap, rehat } = this.r, ke = (p: AudioParam, v: number) => p.setTargetAtTime(v, t, cepat);
    this.lapis.forEach((l, i) => { const v = i === 0 ? 1 : i === 4 ? +this.marah : i === 1 ? (rehat ? 1 : [0.2, 0.9, 1, 1][lapis]!) : +(lapis >= i); ke(l.nada.gain, v); ke(l.drum.gain, v); });
    ke(this.redup.frequency, gelap ? 420 : 18000); ke(this.drum.gain, rehat ? 0.4 : 1); ke(this.basah.gain, this.lagu.gema * (rehat ? 1.7 : gelap ? 1.3 : 1));
  }
  rasa(r: RasaLagu) {
    const l = this.r, c = this.mesin.c, t = c.currentTime, pintu = this.mesin.gerbang.gain; this.r = r;
    if (r.hening?.[0] !== l.hening?.[0]) {
      if (r.hening) { const [a, b] = r.hening.map((k) => Math.max(t, this.nol + k * this.seper * 4)); pintu.setTargetAtTime(0, Math.max(t, a! - 0.03), 0.007); pintu.setTargetAtTime(1, b! - 0.006, 0.002); }
      else if (this.ketuk(t) < l.hening![1]) { pintu.cancelScheduledValues(t); pintu.setTargetAtTime(1, t, 0.01); } // batal di tengah jalan
    } else if (!r.hening && r.diam !== l.diam) { pintu.cancelScheduledValues(t); pintu.setTargetAtTime(+!r.diam, t, r.diam ? 0.012 : 0.002); if (!r.diam) this.masuk(t); }
    if (r.lapis !== l.lapis || r.gelap !== l.gelap || r.rehat !== l.rehat) this.atur(t);
  }
  /** Pukulan penanda bagian baru. */
  private masuk(t: number) { this.mesin.bunyikan('kickKeras', t, 0, 0, 0.6, this.drum); this.mesin.bunyikan('krash', t, 0, 0, 0.3, this.drum); }
  henti(pudar: number) {
    const t = this.mesin.c.currentTime; for (const g of [this.bus, this.basah]) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, pudar / 4); }
    setTimeout(() => { this.bus.disconnect(); this.basah.disconnect(); this.gaung?.disconnect(); }, (pudar * 2 + 0.3) * 1000);
  }
  /** Letak lagu dalam ketukan di jam audio. */
  ketuk(t = this.mesin.c.currentTime) { return (t - this.nol) / this.seper / 4; }
  /** Nada akor yang bunyi di ketukan itu. */
  nadaAkor(ketuk: number, rendah: number) { const n = this.akor.length; return susun(this.akor[((Math.floor(ketuk / this.lagu.bar) % n) + n) % n]!, rendah).map((m) => m + +this.marah); }
  /** Nada dasar lagu yang paling dekat dengan nada ini. */
  selaraskanTonik(m: number) { const d = ((bacaNada(this.lagu.tangga[0]) - m) % 12 + 12) % 12; return m + (d > 6 ? d - 12 : d); }
  /** Nada di tangga lagu ini yang paling dekat. */
  selaraskan(m: number) { const t = TANGGA[this.lagu.tangga[1]], d = bacaNada(this.lagu.tangga[0]) + +this.marah; let baik = m, beda = 99; for (const j of t) for (const o of [-1, 0, 1]) { const v = d + j + 12 * (Math.floor((m - d) / 12) + o); if (Math.abs(v - m) < beda) { beda = Math.abs(v - m); baik = v; } } return baik; }

  /** Menjadwalkan semua nada sebelum `sampai`. Yang sudah telat dilewati, jadi tab yang baru dibuka lagi tidak menumpuk nada. */
  jadwal(sampai: number) {
    const kini = this.mesin.c.currentTime; if (this.nol + this.langkah * this.seper < kini - 0.05) this.langkah = Math.ceil((kini - this.nol) / this.seper);
    for (let t; (t = this.nol + this.langkah * this.seper) < sampai; this.langkah++) this.main(this.langkah, t);
  }
  private main(n: number, tepat: number) {
    const L = this.lagu, M = this.mesin, per = L.bar * 4, i = n % per, bar = Math.floor(n / per), akor = this.akor[bar % this.akor.length]!, r = this.r, k = n / 4;
    const t = Math.max(M.c.currentTime, tepat + (n % 2 ? (L.ayun ?? 0) * this.seper : 0)), detak = i % 4 === 0;
    if (detak && r.marah !== this.marah) { this.marah = r.marah; this.atur(t); this.masuk(t); }
    if (detak && (r.hening ? k >= r.hening[0] && k < r.hening[1] : r.diam)) M.bunyikan('jam', t, 0, 0, 0.5, M.kering);
    if (detak && r.gelap) M.bunyikan('kayu', t, 0, 0, i ? 0.16 : 0.26, M.kering);
    if (r.genting && (n % 8 === 0 || n % 8 === 2)) M.bunyikan('kick', t, 0, 0, n % 8 ? 0.14 : 0.24, M.kering);
    if (r.rehat && (i === 0 || detak && !this.rehat)) for (const m of susun(akor, 60)) M.bunyikan('alas', t, m + +this.marah, (per - i) * this.seper, 0.14, this.pompa);
    if (detak) this.rehat = r.rehat;
    const naik = +this.marah, aba = !L.aba || !r.kalimat ? [] : r.kalimat.flatMap((f) => (L.aba![f.nama] ?? []).map(([id, kuat, p]) => ({ id, kuat, h: p[n - f.awal * 4] ?? '_' }))).filter((q) => q.h !== '_');
    for (const { id, kuat, h } of aba) if (h !== '.') { const s = susun(akor, ALAT[id].rendah ?? 0); M.bunyikan(id, t, s[(parseInt(h, 36) - 1) % s.length]! + naik, this.seper * 2, h === 'o' ? kuat / 2 : kuat, this.redup); }
    for (const { cara, id, ke, bar: pola } of this.jalur) {
      const p = pola[bar % pola.length]!, h = p[i % p.length]!; if (h === '.' || h === '-' || aba.some((q) => q.id === id)) continue;
      const lemah = h === 'o' ? 0.5 : 1, a = ALAT[id];
      if (cara === 'drum') {
        if (id === 'kendang' && h !== 'x') M.putar(contohKendang(M.c.sampleRate, h), t, ke, 1); else M.bunyikan(id, t, 0, 0, lemah * (1 - 0.12 * (n * 7 % 5) / 4), ke);
        if (L.pompa && id.startsWith('kick') && lemah === 1) { const g = this.pompa.gain; g.setTargetAtTime(1 - L.pompa, t, 0.006); g.setTargetAtTime(1, t + 0.045, 0.07); }
        continue;
      }
      let panjang = 1; for (let j = n + 1; panjang < 48; j++, panjang++) { const q = pola[Math.floor(j / per) % pola.length]!; if (q[j % per % q.length] !== '-') break; }
      const lama = panjang * this.seper * 0.94;
      if (id === 'asam') { this.asam(t, nadaBas(h, akor, 33) + naik, this.seper * 1.6, ke, n); continue; }
      if (cara === 'bas') { M.bunyikan(id, t, nadaBas(h, akor, a.rendah!) + naik, lama, 1, ke); continue; }
      if (cara === 'nada') { M.bunyikan(id, t, naikTangga(L, parseInt(h, 36)) + naik, lama, 1, ke); continue; }
      const s = susun(akor, a.rendah!);
      if (cara === 'petik') { const j = parseInt(h, 36) - 1; M.bunyikan(id, t, s[j % s.length]! + 12 * Math.floor(j / s.length) + naik, Math.max(lama, 0.3), i % 4 ? 0.8 : 1, ke); }
      else s.forEach((m, j) => M.bunyikan(id, t + j * (a.genjreng ?? 0), m + naik, lama, lemah / Math.sqrt(s.length), ke));
    }
  }
  /** Bass asam: satu-satunya nada yang tidak pakai contoh, karena tapisnya bergerak sepanjang lagu. */
  private asam(t: number, m: number, lama: number, ke: AudioNode, n: number) {
    const c = this.mesin.c, o = c.createOscillator(), l = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.value = hertz(m);
    l.type = 'lowpass'; l.Q.value = 10; l.frequency.setValueAtTime(520 + 1500 * (0.5 + 0.5 * Math.sin(n / 21)) * (this.marah ? 1.5 : 1), t); l.frequency.exponentialRampToValueAtTime(150, t + lama);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.42, t + 0.004); g.gain.setTargetAtTime(0, t + lama * 0.7, lama * 0.12); o.connect(l).connect(g).connect(ke); o.start(t); o.stop(t + lama * 1.6); o.onended = () => g.disconnect();
  }
}
