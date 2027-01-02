// Musuh Mars yang sudah disesuaikan: kroco kecil datang beregu pas ketukan, yang besar punya titik lemah sendiri.
// Bumi tidak memakai berkas ini, jadi kesulitannya tidak ikut berubah.
import type { JenisMusuh } from '../data/tipe.ts';
import type { Dunia, Musuh } from './simulasi.ts';
import { BATAS, LAJU_MAJU, jepit } from './tetap.ts';

/** Yang berubah dari angka Bumi. Kroco kecil mati sekali tembak dengan senjata apa pun. */
export const SIFAT_MARS: Partial<Record<JenisMusuh, { nyawa: number; serpih?: number; besar?: boolean }>> = {
  regu: { nyawa: 3 }, nyamuk: { nyawa: 3 }, drone: { nyawa: 3, serpih: 6 }, penyergap: { nyawa: 3, serpih: 6 },
  turet: { nyawa: 145, besar: true }, tameng: { nyawa: 125, besar: true }, penembak: { nyawa: 250, besar: true }, toa: { nyawa: 180, besar: true }, seragam: { nyawa: 108, besar: true },
};
/** Kerusakan kapal dengan 12 upgrade. Nyawa musuh besar di atas ditulis untuk kapal ini. */
const KAPAL_ACUAN = 21.875;
/** Kapal dua kali lebih kuat membuat musuh besar 1,32 kali lebih tebal, jadi upgrade tetap memotong sekitar sepertiga tembakannya. */
export const tebal = (kerusakan: number) => Math.max(1, kerusakan / KAPAL_ACUAN) ** 0.4;
/** Tembakan ke titik lemah yang sedang terbuka. */
export const LEMAH = 3;
/** Toa Kecil memanggil regu tiap sekian ketukan. Dua ketukan sebelumnya dia ambil napas. */
export const PANGGIL = 8;

/** Pelontar mulai dari jauh, lalu maju selangkah tiap habis melempar. Di langkah ketiga dia masuk jangkauan Amplop Sobek. */
export const jauhPelontar = (lemparan: number) => Math.max(58, 92 - 13 * lemparan);

const sisa = (n: number, m: number) => ((n % m) + m) % m;
/** Titik lemah musuh ini sedang terbuka? Dipakai aturan dan tampilan, supaya yang menyala memang yang kena. */
export function terbuka(m: Pick<Musuh, 'jenis' | 'aba' | 'pola' | 't'>, ketuk: number): boolean {
  switch (m.jenis) {
    case 'turet': return m.aba > 0; // larasnya membuka sebelum menembak
    case 'penembak': return m.t > 0 && sisa(ketuk, 4) >= 3; // mulut larasnya terbuka seketukan sebelum melempar
    case 'toa': return m.t > 0 && sisa(ketuk, PANGGIL) >= PANGGIL - 2; // ambil napas, persis seperti Kompor
    case 'seragam': return m.pola === 2 || (m.pola === 1 && m.aba > 0); // menerjang berarti kancingnya lepas
    default: return false;
  }
}

/** Satu rombongan. Serpihnya cuma keluar kalau semuanya jatuh, jadi musuh yang banyak tidak membuat serpih membanjir. */
export interface Regu { sisa: number; serpih: number; /** Pusat barisan. */ x: number; y: number; /** Tempat pemain waktu cincinnya mengunci. */ kunci?: [number, number]; /** Datang dari kiri atau kanan. */ sisi: 1 | -1 }
/** baji: menukik satu-satu. ular: menyeberang tanpa menyerang. pagar: maju serentak, lewati atas atau bawahnya. cincin: maju mengepung, tengahnya aman. */
export const BARIS = ['baji', 'ular', 'pagar', 'cincin'] as const;
const BANYAK = [5, 8, 7, 8] as const;
/** Ketukan dari muncul sampai yang pertama menyentuh bidang kapal. */
export const TIBA_REGU = 8;
const ANTRE = 0.5, MASUK = 2, TUKIK = 1.5, MAJU = 3, JAUH = 60;
export const banyakRegu = (baris: number) => BANYAK[baris]!;
export const mundurRegu = (spb: number) => TIBA_REGU * spb * LAJU_MAJU;

const mulus = (t: number) => { const q = jepit01(t); return q * q * (3 - 2 * q); }, jepit01 = (t: number) => Math.max(0, Math.min(1, t));
/** Tempatnya di dalam barisan, dihitung dari pusat. Barisannya bergeser satu langkah tiap ketukan. */
function tempat(m: Musuh, r: Regu, u: number): [number, number, number] {
  const c = m.urut - (m.dari - 1) / 2, k = Math.floor(u), f = Math.min(1, (u - k) * 4), langkah = (n: number) => (sisa(n, 4) < 2 ? 1 : -1) * 0.9, geser = langkah(k - 1) + (langkah(k) - langkah(k - 1)) * mulus(f);
  if (m.pola === 2) return [c * 4.4, 0.35 * Math.cos(m.urut * 2), JAUH];
  if (m.pola === 3) { const a = m.urut / m.dari * Math.PI * 2 + r.sisi * (Math.min(k, -MAJU) - 1 + mulus(u < -MAJU ? f : 1)) * Math.PI / 8; return [Math.cos(a) * 6.2, Math.sin(a) * 5.4, JAUH]; }
  return [c * 3.6 + geser, 2.4 - Math.abs(c) * 1.7, JAUH + Math.abs(c) * 3];
}
/** Ketukan (dihitung dari T) saat anggota ini mulai menyerang dan saat dia sampai. Ular tidak pernah menyerang. */
export const seranganRegu = (m: Pick<Musuh, 'pola' | 'urut'>): readonly [number, number] => m.pola === 0 ? [m.urut - TUKIK, m.urut] : m.pola === 1 ? [Infinity, Infinity] : [-MAJU, 0];

/** Letaknya dihitung langsung dari ketukan lagu, jadi barisannya tidak pernah lepas dari iramanya. */
export function gerakRegu(d: Dunia, m: Musuh) {
  const r = m.regu!, u = d.ketuk - (m.tiba - d.mulaiLagu) / d.spb, masuk = -TIBA_REGU + m.urut * ANTRE, [mulai, sampai] = seranganRegu(m);
  if (m.pola === 1) { // meliuk menyeberangi layar
    const p = (u - masuk) / 9; m.z = JAUH - 8 + Math.sin(p * 9) * 5; m.x = r.sisi * (30 - p * 60); m.y = jepit(r.y + Math.sin(p * Math.PI * 4) * 4.6, BATAS.y); m.t = 0.01;
    if (p < 0) m.x = r.sisi * 60; if (p > 1) { m.y = 99; r.serpih = 0; }
    return;
  }
  const [tx, ty, tz] = tempat(m, r, u), e = jepit01((u - masuk) / MASUK), h = 1 - (1 - e) ** 3;
  // Menyusul dari belakang kapal di luar arena, lalu berbalik di tempatnya. Tidak pernah melewati badan kapal.
  const ax = jepit(r.x + tx, BATAS.x + 1), ay = jepit(r.y + ty, BATAS.y + 1), px = r.sisi * 30 + (ax - r.sisi * 30) * mulus(e * 1.15 - 0.15), py = 12 + (ay - 12) * h, pz = -9 + (tz + 9) * h;
  if (u < mulai) { m.x = px; m.y = py; m.z = pz; m.t = e < 1 ? 0 : 0.01; m.aba = u > mulai - 1 ? (mulai - u) * d.spb : 0; m.jeda = 0; return; }
  if (m.jeda === 0) { // sasarannya dikunci di sini, sesudah itu tidak mengejar lagi
    const [cx, cy] = m.pola === 3 ? r.kunci ??= [d.x, d.y] : [r.x, r.y];
    m.jeda = 1; m.asal = [px, py, pz]; [m.tx, m.ty] = m.pola === 0 ? [d.x, d.y] : [cx + tx, cy + ty];
  }
  const [x0, y0, z0] = m.asal!, p = (u - mulai) / (sampai - mulai), q = m.pola === 0 ? mulus(Math.min(1, p * 1.25)) : mulus(Math.min(1, p * 2));
  m.aba = 0; m.t = 1; m.x = x0 + (m.tx - x0) * q; m.y = y0 + (m.ty - y0) * q; m.z = z0 * (1 - p);
}
