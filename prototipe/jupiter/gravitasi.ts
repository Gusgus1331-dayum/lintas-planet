// Gravitasi: mekanik dan harga khas Jupiter. Letak sumur dihitung di sini, dan gambar, bot, serta tes memakai fungsi yang sama.
import { DT, jepit } from '../../src/aturan/tetap.ts';
import { bossHidup, habiskan, lukai, pukulLawan, sedangOleng, serang, ucap } from '../inti/laga.ts';
import type { Laga } from '../inti/laga.ts';
import { dalamSerangan } from '../inti/serangan.ts';
import type { Serangan } from '../inti/serangan.ts';
import type { Babak } from '../inti/tipe.ts';

export const GRAVITASI = {
  /** Satuan per detik. Tidak lebih dari seperempat laju kapal, karena tes tempat aman menyisakan seperempat laju. */ tarik: 5, /** Tarikannya habis di jarak ini. */ jangkau: 13, /** Palu Io menarik dari seluruh arena. */ jangkauPalu: 40, inti: 2.1, intiPalu: 1.6, pinggir: 5.4,
  /** Tenaga per ketukan di dalam inti. Harga khas Jupiter. */ kuras: 16, /** Nyawa per ketukan kalau tenaganya sudah habis dan masih di dalam. */ telan: 7,
  /** Ketukan. Tujuan sumur berikutnya terlihat `aba` ketukan sebelum menarik. */ aba: 2,
  luncur: { /** Ketukan sampai bisa meluncur gratis lagi. */ jeda: 3, /** Ketukan terdorong. */ lama: 6, laju: 1.3, rusak: 1.5 },
  /** Mesin Dewan: tembakan paling sakit di game, dan tiap tembakan memakan tenaga tambahan. Selama terdorong, tambahannya gratis. */ mesin: { rusak: 1.4, boros: 4 },
  berat: { maks: 3, maksSirip: 2, lambat: 0.09 },
  /** Percepatan peluru pemain ke arah sumur. */ belok: 50, /** Bagian tembakan musuh yang tertarik ke sumur. */ belokMusuh: 0.4,
  /** Peluru yang luput: sekian butir jadi satu rombongan yang pulang. */ pulang: { butir: 3, rusak: 60 }, /** Tembakan musuh yang tersangkut di sumur kembali ke dia setelah sekian ketukan. */ tersangkut: { ketukan: 2, rusak: 70 },
} as const;
const G = GRAVITASI;
export interface Sumur { x: number; y: number; inti: number; pinggir: number; jangkau: number; /** 0 selama aba-aba, 1 saat menarik penuh. */ kuat: number; /** Ketukan sampai mulai menarik. */ nanti: number }
type Jadwal = { tiap: number; lama: number; letak: readonly (readonly [number, number])[] };
const JADWAL: Record<string, Jadwal> = {
  pinggir: { tiap: 8, lama: 6, letak: [[7, 1], [-7, 1], [7, -2], [-7, -2]] },
  jali: { tiap: 8, lama: 6, letak: [[-8, 2], [7, -3], [-3, 4], [9, 3], [-9, -3], [3, -4]] },
  neon: { tiap: 8, lama: 6, letak: [[-8, 4], [8, 4], [-3, 3], [10, 2], [-10, 3], [2, 5]] },
  io: { tiap: 12, lama: 6, letak: [[-9, -2], [9, -2], [0, -4]] },
  /** Fase dua: selalu di pulau yang bukan tempat Io, jadi meluncurnya sekaligus menyeberang ke dia. */ pulau: { tiap: 8, lama: 7, letak: [[12, -4], [0, 4], [0, -4], [-12, 4], [0, 5], [0, -5]] },
  sunyi: { tiap: 10, lama: 7, letak: [[7, 1], [-7, 0]] },
};
/** Palu Io yang sedang terangkat atau mendarat. Sumurnya menempel di situ. */
export const palu = (d: Laga): Serangan | undefined => d.serangan.filter((s) => s.id === 'palu' && s.tampil && d.ketuk < s.t + s.def.lama).sort((a, b) => a.t - b.t)[0];
export function sumur(d: Laga): Sumur[] {
  const id = d.babak.id, k = d.ketuk;
  if (id === 'mata') return [{ x: 0, y: 0, inti: 2.4, pinggir: 5.8, jangkau: G.jangkau, kuat: 0.8, nanti: 0 }];
  if (id === 'jali' && d.khas.akhir) return [];
  const p = id === 'io' ? palu(d) : undefined;
  if (p) { const nanti = p.t - p.def.aba + 1.5 - k; return [{ x: p.x, y: p.y, inti: G.intiPalu, pinggir: p.def.r, jangkau: G.jangkauPalu, kuat: nanti > 0 ? 0 : 1, nanti: Math.max(0, nanti) }]; }
  const j = JADWAL[id === 'io' && d.fase ? 'pulau' : id]; if (!j || k < 0) return [];
  const n = Math.floor(k / j.tiap), f = k - n * j.tiap, buat = (i: number, kuat: number, nanti: number): Sumur[] => { const [x, y] = j.letak[i % j.letak.length]!; return [{ x, y, inti: G.inti, pinggir: G.pinggir, jangkau: G.jangkau, kuat, nanti }]; };
  return f >= j.tiap - G.aba ? buat(n + 1, 0, j.tiap - f) : n > 0 && f < j.lama ? buat(n, 1, 0) : [];
}
export type Zona = 'jauh' | 'pinggir' | 'dalam';
export function zona(d: Laga, x = d.x, y = d.y): Zona {
  let z: Zona = 'jauh';
  for (const s of sumur(d)) if (s.kuat > 0) { const r = Math.hypot(x - s.x, y - s.y); if (r < s.inti) return 'dalam'; if (r < s.pinggir) z = 'pinggir'; }
  return z;
}
export const berat = (d: Laga) => d.khas.berat ?? 0;
export const beratMaks = (d: Laga) => d.bekal.menang?.includes('jali') ? G.berat.maksSirip : G.berat.maks;
export const terdorong = (d: Laga) => d.ketuk < (d.khas.dorongan ?? -99);
export const bisaMeluncur = (d: Laga) => zona(d) === 'pinggir' && d.ketuk >= (d.khas.luncurLagi ?? -99);
const sekali = (d: Laga, kunci: string, siapa: string, teks: string) => { if (!d.khas[kunci]) { d.khas[kunci] = 1; ucap(d, [siapa, teks]); } };

export function gravitasi(d: Laga) {
  const k = d.khas, dk = d.ketuk - (k.ketuk ?? d.ketuk), diam = d.babak.id === 'sunyi'; k.ketuk = d.ketuk;
  // Kejadian langkah sebelumnya: tembakan yang boros, petir yang kena, dan luncuran di pinggir sumur.
  const tembak = d.hitung.tembak - (k.tembak ?? 0); k.tembak = d.hitung.tembak; if (tembak > 0 && !terdorong(d)) habiskan(d, G.mesin.boros * tembak);
  if (d.kena > (k.kena ?? 0) && d.sebab === 'petir') { k.berat = Math.min(beratMaks(d), berat(d) + 1); if (!diam) sekali(d, 'kataBerat', 'Pipit', 'Aku jadi berat. Meluncur di pinggir sumur, biar lepas.'); } k.kena = d.kena;
  if (d.hindarAkhir !== (k.hindar ?? d.hindarAkhir) && k.gratis) { k.berat = Math.max(0, berat(d) - 1); k.dorongan = d.ketuk + G.luncur.lama; k.luncurLagi = d.ketuk + G.luncur.jeda; k.luncuran = (k.luncuran ?? 0) + 1; } k.hindar = d.hindarAkhir;

  const z = zona(d), bebas = d.babak.id === 'jali' && !!k.akhir;
  if (!bebas) for (const s of sumur(d)) if (s.kuat > 0) {
    const dx = s.x - d.x, dy = s.y - d.y, r = Math.hypot(dx, dy), g = tarikan(s, r); if (r > 0.05) { d.dorong.x += dx / r * g; d.dorong.y += dy / r * g; }
    // Peluru pemain ikut membelok selama terbang.
    for (const p of d.peluru) { const px = s.x - p.x, py = s.y - p.y, q = Math.hypot(px, py); if (q < 0.5 || q > G.jangkau) continue; const a = G.belok * s.kuat * (1 - q / G.jangkau) * DT; p.vx += px / q * a; p.vy += py / q * a; }
  }
  if (z === 'dalam') {
    d.pengali.pulihTenaga = 0; if (d.tenaga > 0 && !sedangOleng(d)) habiskan(d, G.kuras * dk); if (!diam) sekali(d, 'kataDalam', 'Pipit', 'Kedalaman. Tenagaku kesedot. Ke pinggir, Sena.');
    if (d.tenaga <= 0) { k.telan ??= d.ketuk + 1; if (d.ketuk >= k.telan) { k.telan += 1; lukai(d, G.telan / d.babak.kuat, 'tertelan', true); k.kena = d.kena; } } } else k.telan = undefined!;
  if (d.hasil !== 'jalan') return;
  k.gratis = +bisaMeluncur(d); if (k.gratis) d.pengali.hindar = 0;
  d.pengali.laju *= (1 - G.berat.lambat * berat(d)) * (terdorong(d) ? G.luncur.laju : 1); d.pengali.rusak = G.mesin.rusak * (terdorong(d) ? G.luncur.rusak : 1);

  // Yang luput mengorbit dulu, lalu pulang ke siapa pun yang ada di situ.
  if ((k.orbit ?? 0) >= G.pulang.butir && !d.serangan.some((s) => s.id === 'pulang' && !s.mendarat) && !bebas) { k.orbit! -= G.pulang.butir; serang(d, 'pulang', { x: 'kamu', y: 'kamu' }); }
  const l = bossHidup(d)[0]; if (k.sangkut && d.ketuk >= k.sangkut) { k.sangkut = 0; k.balik = (k.balik ?? 0) + 1; if (l && !bebas) { pukulLawan(d, l, G.tersangkut.rusak); sekali(d, 'kataSangkut', 'Pipit', 'Tembakannya muter, terus balik ke dia. Sumurnya nggak pilih kasih.'); } }
}
/** Kuat tarikan di jarak r dari tengah sumur. */
export const tarikan = (s: Sumur, r: number) => G.tarik * s.kuat * Math.min(1, r / s.inti) * jepit(Math.max(0, (s.jangkau - r) / (s.jangkau - s.pinggir)), 1);
/** Tembakan musuh yang bisa dibelokkan sumur. */
export const MEMBELOK = new Set(['berondong', 'bongkah']);
export const incar: Babak['incar'] = (d, s) => {
  if (!MEMBELOK.has(s.id)) return d.x;
  const w = sumur(d).find((q) => q.kuat > 0 && Math.hypot(q.x - d.x, q.y - d.y) < G.jangkau); return w ? d.x + (w.x - d.x) * G.belokMusuh : d.x;
};
export const luput: Babak['saatTembakan'] = (d, l) => { if (!l) d.khas.orbit = Math.min(9, (d.khas.orbit ?? 0) + 1); return true; };
export const mendarat: Babak['saatMendarat'] = (d, s) => {
  if (s.id === 'pulang') { const l = bossHidup(d).find((q) => Math.abs(q.x - s.x) < q.def.r + s.def.r * 0.5); if (l) pukulLawan(d, l, G.pulang.rusak); }
  if (MEMBELOK.has(s.id) && !dalamSerangan(s, d.x, d.y) && sumur(d).some((w) => w.kuat > 0 && Math.hypot(w.x - s.x, w.y - s.y) < w.pinggir)) d.khas.sangkut = d.ketuk + G.tersangkut.ketukan;
};
/** `singkat` untuk babak yang menambah tulisannya sendiri di depan. Bilahnya cuma muat sekitar 35 huruf, dan beratnya sudah terlihat dari isinya. */
export const meterGravitasi = (d: Laga, singkat = false) => {
  const b = berat(d), z = zona(d), gratis = bisaMeluncur(d), n = z === 'dalam' ? 'Terlalu dalam' : gratis ? 'Pinggir: menghindar gratis' : terdorong(d) ? 'Terdorong' : b ? 'Berat' : 'Ringan';
  return { nama: singkat ? n.split(':')[0]!.replace('Terlalu dalam', 'Kedalaman') : b ? `${n}${n === 'Berat' ? '' : ', berat'} ${b}` : n, isi: b / beratMaks(d), warna: z === 'dalam' ? 'linear-gradient(#e9c8ff, #8a4bd0)' : 'linear-gradient(#b9a5e6, #6c4fa8)' };
};
