// Aturan satu babak: gerak, harga tiap gerakan, jadwal serangan, boss, menang dan kalah. Tanpa Three.js dan DOM.
import { buatAcak } from '../../src/aturan/acak.ts';
import type { Masukan } from '../../src/aturan/simulasi.ts';
import { BATAS, DT, MULAI_LAGU, jepit } from '../../src/aturan/tetap.ts';
import { LAGU } from '../../src/data/lagu.ts';
import type { IdLagu } from '../../src/data/tipe.ts';
import { buatSerangan, dalamSerangan, kunciPada } from './serangan.ts';
import type { Serangan } from './serangan.ts';
import type { Babak, DefPlanet, Kalimat } from './tipe.ts';

/** Harga gerakan, sama di semua planet. Waktu dalam detik kecuali disebut ketukan. */
export const HARGA = {
  nyawa: 100, tenaga: 100, sel: 3, laju: 22, pulihTenaga: 32,
  hindar: 26, lamaHindar: 0.28, jendelaPas: 0.12, jeda: 0.2, /** Hindaran kedua dalam sekian ketukan dianggap beruntun. */ beruntun: 2, mahalBeruntun: 1.5, jedaBeruntun: 0.6,
  tembak: 5, /** Ketukan antar tembakan. */ tiapTembak: 0.5, rusakTembak: 10, lambatTembak: 0.62, celah: 2,
  /** Ketukan. */ oleng: 1, /** Ketukan. */ pulih: 1, isiSel: 45, kebal: 0.7,
} as const;
const AWAL = 4, PELURU = 150, Z_LAWAN = 62, INTIP = 5;

export type JenisKejadian = 'tembak' | 'kena' | 'meleset' | 'terluka' | 'hindar' | 'pas' | 'lelah' | 'pulih' | 'gagalPulih' | 'aba' | 'kunci' | 'mendarat' | 'marah' | 'hampir' | 'datang' | 'tumbang' | 'celah' | 'menang' | 'kalah';
export interface Kejadian { jenis: JenisKejadian; teks: string }
export interface Peluru { x: number; y: number; z: number; vx: number; vy: number; rusak: number }
export interface Laga {
  planet: DefPlanet; babak: Babak; acak: () => number; /** Detik per ketukan. */ spb: number; waktu: number; ketuk: number;
  x: number; y: number; vx: number; vy: number; nyawa: number; tenaga: number; sel: number;
  /** Detik tersisa. */ hindar: number; hx: number; hy: number; jedaHindar: number; kebal: number; jedaTembak: number;
  /** Ketukan. */ hindarAkhir: number; olengSampai: number; pulihSampai: number; menembak: boolean;
  serangan: Serangan[]; peluru: Peluru[]; no: number;
  lawan: { x: number; y: number; z: number; hp: number; fase: number; hampir: boolean } | null;
  /** Kalimat yang sudah dijadwalkan. `ujung` ketukan akhir yang terakhir. */ antre: { nama: string; celah?: string; awal: number; akhir: number }[]; ujung: number; langkahUrut: number; kocok: string[]; kenal: number;
  celah: string | null; hasil: 'jalan' | 'menang' | 'kalah'; sebab: string | null; /** Berapa kali kena. */ kena: number; kejadian: Kejadian[];
  /** Diatur ulang ke 1 tiap langkah, lalu boleh diubah `babak.khas`. */ pengali: { hindar: number; rusak: number; laju: number; pulihTenaga: number };
  /** Dorongan ke samping dan ke atas, satuan per detik. Diatur ulang tiap langkah. */ dorong: { x: number; y: number };
  /** Milik mekanik khas planet. */ khas: Record<string, number>;
}

export function buatLaga(planet: DefPlanet, babak: Babak, benih = 1): Laga {
  const bpm = (planet.lagu[babak.lagu] ?? LAGU[babak.lagu as IdLagu]).bpm;
  const d: Laga = {
    planet, babak, acak: buatAcak(benih), spb: 60 / bpm, waktu: 0, ketuk: -MULAI_LAGU * bpm / 60,
    x: 0, y: -2, vx: 0, vy: 0, nyawa: HARGA.nyawa, tenaga: HARGA.tenaga, sel: HARGA.sel,
    hindar: 0, hx: 0, hy: 0, jedaHindar: 0, kebal: 0, jedaTembak: 0, hindarAkhir: -99, olengSampai: -99, pulihSampai: 0, menembak: false,
    serangan: [], peluru: [], no: 0, lawan: babak.lawan ? { x: 0, y: 2, z: Z_LAWAN, hp: babak.lawan.hp, fase: 0, hampir: false } : null,
    antre: [], ujung: AWAL, langkahUrut: 0, kocok: [], kenal: 0, celah: null, hasil: 'jalan', sebab: null, kena: 0, kejadian: [],
    pengali: { hindar: 1, rusak: 1, laju: 1, pulihTenaga: 1 }, dorong: { x: 0, y: 0 }, khas: {},
  };
  babak.siapkan?.(d);
  if (d.lawan) catat(d, 'datang');
  return d;
}
const catat = (d: Laga, jenis: JenisKejadian, teks = '') => { d.kejadian.push({ jenis, teks }); };
export const sedangOleng = (d: Laga) => d.ketuk < d.olengSampai;
/** Sejauh apa dari ketukan terdekat, dalam detik. */
const selisihKetukan = (d: Laga) => Math.abs(d.ketuk - Math.round(d.ketuk)) * d.spb;
/** Harga menghindar kalau ditekan sekarang. */
export function hargaHindar(d: Laga): number {
  return HARGA.hindar * (selisihKetukan(d) <= HARGA.jendelaPas ? 0.5 : 1) * (d.ketuk - d.hindarAkhir < HARGA.beruntun ? HARGA.mahalBeruntun : 1) * d.pengali.hindar;
}

/** Semua yang melukai pemain lewat sini. `sebab` harus ada di `serangan` atau `sebab` milik planet. */
export function lukai(d: Laga, rusak: number, sebab: string, tembus = false): boolean {
  if (d.hasil !== 'jalan' || (!tembus && (d.kebal > 0 || d.hindar > 0))) return false;
  if (!d.babak.aman) d.nyawa = Math.max(0, d.nyawa - rusak * d.babak.kuat);
  d.kena++; d.sebab = sebab;
  if (!tembus) { d.kebal = HARGA.kebal; if (d.pulihSampai) { d.pulihSampai = 0; catat(d, 'gagalPulih'); } }
  catat(d, 'terluka', sebab);
  if (d.nyawa <= 0) { d.hasil = 'kalah'; catat(d, 'kalah', sebab); }
  return true;
}
function habiskan(d: Laga, harga: number) {
  d.tenaga -= harga;
  if (d.tenaga > 0) return;
  d.tenaga = 0; d.olengSampai = d.ketuk + HARGA.oleng; catat(d, 'lelah');
}

// ---------- Jadwal ----------
function pilihKalimat(d: Laga): string | null {
  const b = d.babak;
  if (!d.lawan) return b.urut?.[d.langkahUrut++] ?? null;
  const f = b.fase![d.lawan.fase]!;
  if (d.kenal < (f.kenal?.length ?? 0)) return f.kenal![d.kenal++]!;
  if (!d.kocok.length) { // satu putaran baru: diacak, ditutup celah
    d.kocok = [...f.acak];
    for (let i = d.kocok.length - 1; i > 0; i--) { const j = Math.floor(d.acak() * (i + 1)); [d.kocok[i], d.kocok[j]] = [d.kocok[j]!, d.kocok[i]!]; }
    d.kocok.push(f.tutup);
  }
  return d.kocok.shift()!;
}
/** Memasang serangan satu kalimat mulai ketukan `awal`. Dipakai juga oleh tes. */
export function pasangKalimat(d: Pick<Laga, 'planet' | 'serangan' | 'no'>, k: Kalimat, awal: number) {
  for (const [id, t, o] of k.isi) d.serangan.push(buatSerangan(d.no++, id, d.planet.serangan[id]!, awal + t, o));
}
function jadwalkan(d: Laga) {
  while (d.ketuk > d.ujung - INTIP) {
    const id = pilihKalimat(d); if (!id) break;
    const k = d.planet.kalimat[id]!, awal = d.ujung;
    pasangKalimat(d, k, awal); d.ujung = awal + (k.panjang ?? 8); d.antre.push({ nama: k.nama, celah: k.celah, awal, akhir: d.ujung });
  }
  while (d.antre[0] && d.antre[0].akhir <= d.ketuk) d.antre.shift();
  const kini = d.antre[0], celah = d.lawan && kini && kini.awal <= d.ketuk ? kini.celah ?? null : null;
  if (celah && !d.celah) catat(d, 'celah', celah);
  d.celah = celah;
}
function gantiFase(d: Laga) {
  const l = d.lawan!; l.fase++; d.kenal = 0; d.kocok = [];
  // Yang sudah terlihat tetap jatuh. Yang belum terlihat dibatalkan, lalu ada jeda napas.
  d.serangan = d.serangan.filter((s) => s.tampil); d.antre = [];
  d.ujung = Math.ceil(Math.max(d.ketuk, ...d.serangan.map((s) => s.t + s.def.lama))) + 4;
  catat(d, 'marah');
}

// ---------- Satu langkah ----------
export function langkahLaga(d: Laga, m: Masukan): void {
  if (d.hasil !== 'jalan') return;
  d.waktu += DT; d.ketuk = (d.waktu - MULAI_LAGU) / d.spb;
  Object.assign(d.pengali, { hindar: 1, rusak: 1, laju: 1, pulihTenaga: 1 }); d.dorong.x = d.dorong.y = 0;
  jadwalkan(d);
  d.babak.khas?.(d, m);
  if (d.hasil !== 'jalan') return;
  gerak(d, m); tembak(d, m); jalankanPeluru(d); jalankanSerangan(d); jalankanLawan(d);
  if (d.hasil === 'jalan' && !d.lawan && d.ketuk >= d.ujung && d.langkahUrut >= (d.babak.urut?.length ?? 0)) { d.hasil = 'menang'; catat(d, 'menang'); }
}

function gerak(d: Laga, m: Masukan) {
  d.hindar = Math.max(0, d.hindar - DT); d.jedaHindar = Math.max(0, d.jedaHindar - DT); d.kebal = Math.max(0, d.kebal - DT);
  const oleng = sedangOleng(d), p = Math.hypot(m.x, m.y) || 1;
  if (m.hindar && !oleng && d.hindar <= 0 && d.jedaHindar <= 0) {
    const pas = selisihKetukan(d) <= HARGA.jendelaPas, beruntun = d.ketuk - d.hindarAkhir < HARGA.beruntun, harga = hargaHindar(d);
    d.hindar = HARGA.lamaHindar; d.jedaHindar = HARGA.lamaHindar + (beruntun ? HARGA.jedaBeruntun : HARGA.jeda); d.hindarAkhir = d.ketuk;
    d.hx = m.x / p; d.hy = m.y / p; if (!m.x && !m.y) d.hx = 1;
    catat(d, pas ? 'pas' : 'hindar'); habiskan(d, harga);
  }
  if (m.pulih && d.sel > 0 && !d.pulihSampai && d.nyawa < HARGA.nyawa) { d.sel--; d.pulihSampai = d.ketuk + HARGA.pulih; }
  if (d.pulihSampai && d.ketuk >= d.pulihSampai) { d.pulihSampai = 0; d.nyawa = Math.min(HARGA.nyawa, d.nyawa + HARGA.isiSel); catat(d, 'pulih'); }
  d.menembak = m.tembak && !oleng && d.hasil === 'jalan';
  const laju = HARGA.laju * d.pengali.laju * (d.menembak ? HARGA.lambatTembak : 1), a = 1 - Math.exp(-14 * DT);
  if (d.hindar > 0) { d.vx = d.hx * HARGA.laju * 2.2; d.vy = d.hy * HARGA.laju * 2.2; }
  else { d.vx += (m.x / p * laju - d.vx) * a; d.vy += (m.y / p * laju - d.vy) * a; }
  d.x = jepit(d.x + (d.vx + d.dorong.x) * DT, BATAS.x); d.y = jepit(d.y + (d.vy + d.dorong.y) * DT, BATAS.y);
  if (!d.menembak && !oleng && d.hindar <= 0) d.tenaga = Math.min(HARGA.tenaga, d.tenaga + HARGA.pulihTenaga * d.pengali.pulihTenaga * DT);
}
function tembak(d: Laga, m: Masukan) {
  d.jedaTembak = Math.max(0, d.jedaTembak - DT);
  if (!m.tembak || sedangOleng(d) || d.jedaTembak > 0) return;
  d.jedaTembak = HARGA.tiapTembak * d.spb;
  // Peluru lurus ke depan, dibelokkan sedikit ke lawan. Kapal tetap harus kurang lebih searah.
  const l = d.lawan, lama = Z_LAWAN / PELURU, bx = l ? jepit(l.x - d.x, 5) : 0, by = l ? jepit(l.y - d.y, 9) : 0;
  d.peluru.push({ x: d.x, y: d.y, z: 1, vx: bx / lama, vy: by / lama, rusak: HARGA.rusakTembak * d.pengali.rusak });
  catat(d, 'tembak'); habiskan(d, HARGA.tembak);
}
function jalankanPeluru(d: Laga) {
  const l = d.lawan;
  for (const p of d.peluru) {
    p.x += p.vx * DT; p.y += p.vy * DT; p.z += PELURU * DT;
    if (l && l.hp > 0 && p.z >= l.z && Math.hypot(p.x - l.x, p.y - l.y) < d.babak.lawan!.r) {
      l.hp -= p.rusak * (d.celah ? HARGA.celah : 1); p.z = 1e9; catat(d, 'kena', d.celah ? 'kritis' : '');
    } else if (p.z > Z_LAWAN + 6 && p.z < 1e9) { p.z = 1e9; catat(d, 'meleset'); }
  }
  d.peluru = d.peluru.filter((p) => p.z < 1e9);
}
function jalankanSerangan(d: Laga) {
  for (const s of d.serangan) {
    if (!s.tampil && d.ketuk >= s.t - s.def.aba) { s.tampil = true; catat(d, 'aba', s.id); }
    if (!s.terkunci) {
      if (s.ikutX) s.x = d.x; if (s.ikutY) s.y = d.y;
      if (d.ketuk >= kunciPada(s)) { s.terkunci = true; catat(d, 'kunci', s.id); }
    }
    if (d.ketuk < s.t) continue;
    if (!s.mendarat) { s.mendarat = true; catat(d, 'mendarat', s.id); }
    if (!s.kena && d.ketuk < s.t + s.def.lama && dalamSerangan(s, d.x, d.y) && lukai(d, s.def.rusak, s.id)) s.kena = true;
  }
  d.serangan = d.serangan.filter((s) => d.ketuk < s.t + s.def.lama + 1);
}
function jalankanLawan(d: Laga) {
  const l = d.lawan; if (!l || d.hasil !== 'jalan') return;
  const hp = d.babak.lawan!.hp, fase = d.babak.fase!.length;
  l.x = Math.sin(d.ketuk * Math.PI / 16) * 7; l.y = 2 + Math.sin(d.ketuk * Math.PI / 12) * 1.5;
  if (l.hp <= 0) { l.hp = 0; d.serangan = []; d.hasil = 'menang'; catat(d, 'tumbang'); catat(d, 'menang'); return; }
  if (l.fase < fase - 1 && l.hp <= hp * (1 - (l.fase + 1) / fase)) gantiFase(d);
  if (!l.hampir && l.hp < hp * 0.15) { l.hampir = true; catat(d, 'hampir'); }
}
/** Nama dan kiat dari apa yang mengenai pemain. */
export const jelaskanSebab = (p: DefPlanet, id: string) => p.serangan[id] ?? p.sebab?.[id];
