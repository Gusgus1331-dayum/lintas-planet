// Serangan dan kejadian yang mendarat pas ketukan lagu. Kalimatnya ada di src/data/pola.ts.
// `k` di sini selalu ketukan lagu saat ini (`Dunia.ketuk`), bukan detik.
import { FRASA } from '../data/pola.ts';
import type { Frasa, JenisBahaya, JenisMusuh, OpsiPola, Titik } from '../data/tipe.ts';
import { BATAS, LAJU_MAJU, R_KAPAL, jepit } from './tetap.ts';

interface Sifat {
  /** Ketukan dari aba-aba sampai mendarat, dan lama bahayanya. */ aba: number; lama: number;
  r: number; rusak: number;
  /** Sekian ketukan sebelum mendarat, incarannya berhenti mengikuti pemain. */ kunci: number;
  /** Tidak melukai. */ aman?: boolean;
}
export const SIFAT: Record<JenisBahaya, Sifat> = {
  tinju: { aba: 2, lama: 0.3, r: 4.6, rusak: 30, kunci: 1.25 },
  lempar: { aba: 3, lama: 0.15, r: 2.4, rusak: 22, kunci: 2 },
  laser: { aba: 2, lama: 0.5, r: 1.2, rusak: 26, kunci: 1 },
  diam: { aba: 2, lama: 3, r: 0, rusak: 18, kunci: 0 },
  jalan: { aba: 2, lama: 3, r: 0, rusak: 18, kunci: 0 },
  cincin: { aba: 3, lama: 0.2, r: 5, rusak: 32, kunci: 0 },
  pasang: { aba: 3, lama: 0.6, r: 0, rusak: 26, kunci: 0 },
  pintuIrama: { aba: 9, lama: 0.12, r: 4.8, rusak: 20, kunci: 2 },
  kereta: { aba: 4, lama: 4, r: 3.4, rusak: 22, kunci: 0 },
  lengan: { aba: 9, lama: 0.12, r: 2.2, rusak: 20, kunci: 2 },
  ombak: { aba: 7, lama: 0.15, r: 5, rusak: 20, kunci: 0 },
  tikung: { aba: 0, lama: 7, r: 0, rusak: 0, kunci: 0, aman: true },
  dorong: { aba: 0.5, lama: 6, r: 0, rusak: 0, kunci: 0, aman: true },
  rehat: { aba: 0, lama: 7, r: 0, rusak: 0, kunci: 0, aman: true },
  gelap: { aba: 0.5, lama: 8, r: 0, rusak: 0, kunci: 0, aman: true },
  // Mars.
  antena: { aba: 3, lama: 0.4, r: 3.2, rusak: 22, kunci: 1.5 },
  runtuh: { aba: 3, lama: 0.5, r: 5.2, rusak: 28, kunci: 1.5 },
  laras: { aba: 4, lama: 0.6, r: 3, rusak: 28, kunci: 1.5 },
  jarum: { aba: 2.5, lama: 0.4, r: 1.2, rusak: 18, kunci: 1.25 },
  salvo: { aba: 3, lama: 0.4, r: 2.6, rusak: 20, kunci: 1.25 },
  teriak: { aba: 3, lama: 0.6, r: 3, rusak: 20, kunci: 1.25 },
  percik: { aba: 2.5, lama: 0.3, r: 3.4, rusak: 18, kunci: 1 },
  pantul: { aba: 2, lama: 0.3, r: 3, rusak: 18, kunci: 1 },
  hantam: { aba: 2, lama: 0.3, r: 3.8, rusak: 26, kunci: 1 },
  mortir: { aba: 3, lama: 0.3, r: 3.2, rusak: 18, kunci: 1.5 },
  badai: { aba: 4.5, lama: 3, r: 4.8, rusak: 11, kunci: 0 },
  barisan: { aba: 4.5, lama: 5, r: 4.6, rusak: 11, kunci: 0 },
  perban: { aba: 3, lama: 0.5, r: 3.4, rusak: 22, kunci: 0 },
  lampu: { aba: 4, lama: 5, r: 4.4, rusak: 12, kunci: 0 },
};
/** Bentuk bahaya Mars. Dipakai aturan dan gambarnya. `lindung`, `sela`, dan `sorot` kebalikannya: yang di dalam justru aman. */
export const WUJUD = {
  antena: 'jalur', runtuh: 'jalur', laras: 'jalur', jarum: 'jalur', salvo: 'baris', teriak: 'baris', percik: 'lingkaran', pantul: 'lingkaran', hantam: 'lingkaran', mortir: 'lingkaran',
  badai: 'lindung', barisan: 'lindung', perban: 'sela', lampu: 'sorot',
} as const satisfies Partial<Record<JenisBahaya, 'jalur' | 'baris' | 'lingkaran' | 'lindung' | 'sela' | 'sorot'>>;
export type JenisMars = keyof typeof WUJUD;
export const bahayaMars = (j: JenisBahaya): j is JenisMars => Object.hasOwn(WUJUD, j);
/** Yang melukai terus selama pemain masih di dalamnya, bukan sekali saja. */
export const menetap = (j: JenisBahaya) => j === 'kereta' || j === 'badai' || j === 'barisan' || j === 'lampu';
export const adalahBahaya = (j: JenisBahaya | JenisMusuh): j is JenisBahaya => Object.hasOwn(SIFAT, j);

export interface Bahaya {
  id: number; jenis: JenisBahaya; /** Ketukan awal kalimatnya, dan ketukan mendarat. */ awal: number; t: number; aba: number; lama: number; r: number;
  /** Letak menurut jenisnya. Tinju, laser, kereta, ombak: garis tegak. Pintu irama: lubang yang dilewati, yang terakhir letak akhirnya. Lempar, cincin, lengan: satu titik. */ xs: number[];
  /** Laser: garis mendatar. Selain itu tinggi titiknya. */ ys: number[];
  /** Bagian yang mengincar pemain. */ kejarX: boolean[]; kejarY: boolean[];
  sisi: NonNullable<OpsiPola['sisi']>; f: readonly [number, number]; /** Derajat. */ sudut: number; geser: number; teks: string;
  tampil: boolean; terkunci: boolean; mendarat: boolean; /** Sudah melukai atau sudah ditembus. */ sudah: boolean; /** Sudah selesai dan dihitung. */ lewat: boolean;
  /** Lempar: sisa ketahanan, lalu ketukan saat dia dipantulkan (0 berarti belum). */ nyawa: number; balik: number;
  /** Diam dan jalan: lama melanggar, dalam ketukan. */ salah: number;
}

const daftar = (v: OpsiPola['x']): readonly Titik[] => v === undefined ? [] : Array.isArray(v) ? v as readonly Titik[] : [v as Titik];
/** Satu isi frasa jadi bahaya nyata. `cermin` -1 membalik kiri dan kanan. */
export function buatBahaya(id: number, jenis: JenisBahaya, awal: number, t: number, o: OpsiPola = {}, cermin: 1 | -1 = 1): Bahaya {
  const s = SIFAT[jenis], w = bahayaMars(jenis) ? WUJUD[jenis] : null, incar = jenis === 'lempar' || w === 'lingkaran', titik = incar || w === 'sorot' || w === 'lindung' || jenis === 'cincin' || jenis === 'lengan' || jenis === 'pintuIrama', x = daftar(o.x), y = daftar(o.y);
  const isi = (v: readonly Titik[]) => titik && !v.length ? [0 as Titik] : v, X = isi(x), Y = incar && !y.length && x[0] === 'kamu' ? ['kamu' as const] : isi(y);
  const sisi = o.sisi ?? 'bawah';
  return {
    id, jenis, awal, t: awal + t, aba: o.aba ?? s.aba, lama: o.lama ?? s.lama, r: s.r,
    xs: X.map((v) => v === 'kamu' ? 0 : v * cermin), ys: Y.map((v) => v === 'kamu' ? 0 : v), kejarX: X.map((v) => v === 'kamu'), kejarY: Y.map((v) => v === 'kamu'),
    sisi: cermin < 0 && sisi === 'kiri' ? 'kanan' : cermin < 0 && sisi === 'kanan' ? 'kiri' : sisi,
    f: o.f ? [o.f[0] * cermin, o.f[1]] : [0, 0], sudut: (o.sudut ?? 0) * cermin, geser: (o.geser ?? 0) * cermin, teks: o.teks ?? '',
    tampil: false, terkunci: false, mendarat: false, sudah: false, lewat: false, nyawa: jenis === 'lempar' ? 1 : 0, balik: 0, salah: 0,
  };
}
export const lamaFrasa = (f: Frasa) => f.panjang ?? 8;
export function ambilFrasa(id: string): Frasa {
  const f = FRASA[id]; if (!f) throw new Error(`Frasa "${id}" tidak ada. Tulis di src/data/pola.ts`);
  return f;
}

// ---------- Letak menurut ketukan. Dipakai aturan, bot, dan tampilan, jadi yang terlihat selalu sama dengan yang kena ----------
/** Yang datang dari depan bersama jalan: pintu, kereta, baling, ombak. Panjang kereta `lama * spb * LAJU_MAJU` di belakang titik ini. */
export const zJalan = (b: Bahaya, k: number, spb: number) => (b.t - k) * spb * LAJU_MAJU;
/** Lemparan boss berangkat dari dia dua ketukan sebelum mendarat. */
export const zLempar = (b: Bahaya, k: number, zBos: number) => b.balik ? Math.min(1, k - b.balik) * zBos : Math.max(0, Math.min(1, (b.t - k) / 2)) * zBos;
/** Pintu dan baling bergerak satu langkah tiap ketukan, lalu diam di dua ketukan terakhir: sisa langkah, termasuk pecahannya. */
function sisaLangkah(b: Bahaya, k: number): number {
  const s = Math.max(0, b.t - 2 - k), n = Math.ceil(s);
  return n - Math.min(1, (n - s) * 5); // pindahnya cepat di awal ketukan, sisanya diam
}
export function xPintu(b: Bahaya, k: number): number {
  const s = b.t - 2 - k > 0 ? sisaLangkah(b, k) : 0, i = Math.max(0, b.xs.length - 1 - s), a = Math.floor(i);
  return b.xs[a]! + ((b.xs[a + 1] ?? b.xs[a]!) - b.xs[a]!) * (i - a);
}
/** Radian. */
export const sudutLengan = (b: Bahaya, k: number) => (b.sudut + (b.t - 2 - k > 0 ? sisaLangkah(b, k) : 0) * 30) * Math.PI / 180;

/** Langkah ke-n sejak mendarat: pindahnya cepat di awal ketukan, sisanya diam. */
function langkahKe(b: Bahaya, k: number, cepat: number): number { const q = Math.max(0, k - b.t), n = Math.floor(q); return n ? n - 1 + Math.min(1, (q - n) / cepat) : 0; }
/** Tengah tempat aman badai dan barisan. */
export const xLindung = (b: Bahaya, k: number) => jepit(b.xs[0]! + b.geser * langkahKe(b, k, 0.4), BATAS.x - 2);
/** Letak sorot lampu. Titiknya satu tiap ketukan, yang terakhir ditahan sampai selesai. */
export function titikLampu(b: Bahaya, k: number): readonly [x: number, y: number] {
  const i = Math.min(b.xs.length - 1, langkahKe(b, k, 0.4)), a = Math.floor(i), f = i - a, di = (v: number[], n: number) => v[Math.min(v.length - 1, n)] ?? 0;
  return [di(b.xs, a) + (di(b.xs, a + 1) - di(b.xs, a)) * f, di(b.ys, a) + (di(b.ys, a + 1) - di(b.ys, a)) * f];
}

/** Titik ini kena waktu bahayanya mendarat? `m` adalah jarak aman tambahan, `k` ketukan yang ditanyakan untuk bahaya yang tempat amannya berpindah. */
export function kenaBahaya(b: Bahaya, x: number, y: number, m = 0, k = b.t): boolean {
  const p = R_KAPAL * 0.6 + m, x0 = b.xs[0] ?? 0, y0 = b.ys[0] ?? 0;
  switch (b.jenis) {
    case 'tinju': case 'kereta': return b.xs.some((v) => Math.abs(x - v) < b.r + p);
    case 'laser': return b.xs.some((v) => Math.abs(x - v) < b.r + p) || b.ys.some((v) => Math.abs(y - v) < b.r + p);
    case 'lempar': return !b.balik && Math.hypot(x - x0, y - y0) < b.r + p;
    case 'cincin': return Math.hypot(x - x0, y - y0) > b.r - m;
    case 'pasang': return b.sisi === 'bawah' ? y < BATAS_PASANG + m : b.sisi === 'atas' ? y > -BATAS_PASANG - m : b.sisi === 'kiri' ? x < BATAS_PASANG + m : x > -BATAS_PASANG - m;
    case 'pintuIrama': return Math.hypot(x - b.xs.at(-1)!, y - y0) > b.r - R_KAPAL - m;
    case 'ombak': return Math.abs(x - x0) > b.r - m;
    case 'lengan': { const a = b.sudut * Math.PI / 180; return Math.abs((x - x0) * Math.sin(a) - (y - y0) * Math.cos(a)) < b.r + p; }
    case 'antena': case 'runtuh': case 'laras': case 'jarum': return b.xs.some((v) => Math.abs(x - v) < b.r + p);
    case 'salvo': case 'teriak': return b.ys.some((v) => Math.abs(y - v) < b.r + p);
    case 'percik': case 'pantul': case 'hantam': case 'mortir': return b.xs.some((v, i) => Math.hypot(x - v, y - (b.ys[i] ?? y0)) < b.r + p);
    case 'badai': case 'barisan': return Math.abs(x - xLindung(b, k)) > b.r - m;
    case 'perban': return Math.abs(y - y0) > b.r - m;
    case 'lampu': { const [lx, ly] = titikLampu(b, k); return Math.hypot(x - lx, y - ly) > b.r - m; }
  }
  return false;
}
/** Air pasang menutup setengah layar lebih sedikit. */
export const BATAS_PASANG = 1;
/** Jalur tinju yang paling dekat dengan pemain. */
export const jalurTinju = (x: number) => x < -5.25 ? -10.5 : x > 5.25 ? 10.5 : 0;
/** Letak yang diincar, supaya tidak keluar bidang terbang. */
export const dalamBidang = (x: number, y: number) => [Math.max(-BATAS.x + 1, Math.min(BATAS.x - 1, x)), Math.max(-BATAS.y + 1, Math.min(BATAS.y - 1, y))] as const;
