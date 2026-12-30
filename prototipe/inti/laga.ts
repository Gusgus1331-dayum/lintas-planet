// Aturan satu babak: gerak, harga tiap gerakan, jadwal serangan, boss, menang dan kalah. Tanpa Three.js dan DOM.
import { buatAcak } from '../../src/aturan/acak.ts';
import type { Masukan } from '../../src/aturan/simulasi.ts';
import { BATAS, DT, LAJU_MAJU, MULAI_LAGU, jepit } from '../../src/aturan/tetap.ts';
import { LAGU } from '../../src/data/lagu.ts';
import type { IdLagu } from '../../src/data/tipe.ts';
import { buatSerangan, dalamSerangan, jarakBenda, kunciPada, pada } from './serangan.ts';
import type { OpsiSerangan, Serangan } from './serangan.ts';
import type { Babak, DefPlanet, Kalimat, Kata, Lawan } from './tipe.ts';

/** Harga gerakan, sama di semua planet. Waktu dalam detik kecuali disebut ketukan. */
export const HARGA = {
  nyawa: 100, tenaga: 100, sel: 3, laju: 22, pulihTenaga: 32,
  hindar: 26, lamaHindar: 0.28, jendelaPas: 0.12, jeda: 0.2, /** Hindaran kedua dalam sekian ketukan dianggap beruntun. */ beruntun: 2, mahalBeruntun: 1.5, jedaBeruntun: 0.6,
  tembak: 5, /** Ketukan antar tembakan. */ tiapTembak: 0.5, rusakTembak: 10, lambatTembak: 0.62, celah: 2,
  /** Ketukan. */ oleng: 1, /** Ketukan. */ pulih: 1, isiSel: 45, kebal: 0.7,
} as const;
const AWAL = 4, PELURU = 150, Z_LAWAN = 62, INTIP = 5;

export type JenisKejadian = 'tembak' | 'kena' | 'meleset' | 'terluka' | 'hindar' | 'pas' | 'lelah' | 'pulih' | 'gagalPulih' | 'aba' | 'kunci' | 'mendarat' | 'marah' | 'hampir' | 'datang' | 'tumbang' | 'celah' | 'menang' | 'kalah' | 'perisai' | 'macet' | 'pecah' | 'ucap' | 'pantul';
export interface Kejadian { jenis: JenisKejadian; teks: string; siapa?: string }
export interface LawanKini { def: Lawan; no: number; x: number; y: number; z: number; hp: number; tumbang: boolean }
/** Yang dibawa dari luar babak. */
export interface Bekal { /** Pilihan di planet ini. */ jejak?: string; /** Id babak yang bossnya pernah dikalahkan. */ menang?: readonly string[]; /** Pilihan di semua planet, misalnya { merkurius: 'habisi' }. */ semua?: Readonly<Record<string, string>>; /** Isi `babak.titip` terakhir di planet ini. */ titipan?: Readonly<Record<string, number>> }
export interface Peluru { x: number; y: number; z: number; vx: number; vy: number; rusak: number }
export interface Laga {
  planet: DefPlanet; babak: Babak; acak: () => number; /** Detik per ketukan. */ spb: number; waktu: number; ketuk: number;
  x: number; y: number; vx: number; vy: number; nyawa: number; tenaga: number; sel: number;
  /** Detik tersisa. */ hindar: number; hx: number; hy: number; jedaHindar: number; kebal: number; jedaTembak: number;
  /** Ketukan. */ hindarAkhir: number; olengSampai: number; pulihSampai: number; menembak: boolean;
  serangan: Serangan[]; peluru: Peluru[]; no: number;
  /** Kosong kalau babak ini tanpa boss. */ lawan: LawanKini[]; fase: number; hampir: boolean;
  /** Pukulan yang masih bisa ditahan. */ perisai: number; bekal: Bekal;
  /** Jumlah sejak babak mulai. Mekanik khas membandingkannya antar langkah. */ hitung: { tembak: number; luput: number; kena: number; pas: number; ucap: number };
  /** Diatur ulang tiap langkah, dinyalakan `babak.khas`: tembakan macet, dan sel pulih terkunci. */ macet: boolean; kunciPulih: boolean; /** Tidak bisa menembak sama sekali. */ kunciTembak: boolean;
  /** Kalimat yang sudah dijadwalkan. `ujung` ketukan akhir yang terakhir. */ antre: { nama: string; celah?: string; awal: number; akhir: number; ucap: (readonly [number, Kata])[] }[]; ujung: number; langkahUrut: number; kocok: string[]; kenal: number;
  celah: string | null; hasil: 'jalan' | 'menang' | 'kalah'; sebab: string | null; /** Berapa kali kena. */ kena: number; kejadian: Kejadian[];
  /** Diatur ulang ke 1 tiap langkah, lalu boleh diubah `babak.khas`. */ pengali: { hindar: number; rusak: number; laju: number; pulihTenaga: number };
  /** Dorongan ke samping dan ke atas, satuan per detik. Diatur ulang tiap langkah. */ dorong: { x: number; y: number };
  /** Milik mekanik khas planet. */ khas: Record<string, number>;
}

export function buatLaga(planet: DefPlanet, babak: Babak, benih = 1, bekal: Bekal = {}): Laga {
  const bpm = (planet.lagu[babak.lagu] ?? LAGU[babak.lagu as IdLagu]).bpm;
  const d: Laga = {
    planet, babak, acak: buatAcak(benih), spb: 60 / bpm, waktu: 0, ketuk: -MULAI_LAGU * bpm / 60,
    x: 0, y: -2, vx: 0, vy: 0, nyawa: HARGA.nyawa, tenaga: HARGA.tenaga, sel: HARGA.sel,
    hindar: 0, hx: 0, hy: 0, jedaHindar: 0, kebal: 0, jedaTembak: 0, hindarAkhir: -99, olengSampai: -99, pulihSampai: 0, menembak: false,
    serangan: [], peluru: [], no: 0, lawan: (babak.lawan ?? []).map((def, no) => ({ def, no, x: 0, y: 2, z: def.z ?? Z_LAWAN, hp: def.hp, tumbang: false })), fase: 0, hampir: false,
    perisai: planet.kapal?.perisai ?? 0, bekal, hitung: { tembak: 0, luput: 0, kena: 0, pas: 0, ucap: 0 }, macet: false, kunciPulih: false, kunciTembak: false,
    antre: [], ujung: AWAL, langkahUrut: 0, kocok: [], kenal: 0, celah: null, hasil: 'jalan', sebab: null, kena: 0, kejadian: [],
    pengali: { hindar: 1, rusak: 1, laju: 1, pulihTenaga: 1 }, dorong: { x: 0, y: 0 }, khas: {},
  };
  babak.siapkan?.(d);
  if (d.lawan.length) catat(d, 'datang');
  return d;
}
export const catat = (d: Laga, jenis: JenisKejadian, teks = '') => { d.kejadian.push({ jenis, teks }); };
export const lawanHidup = (d: Laga) => d.lawan.filter((l) => !l.tumbang);
export const bossHidup = (d: Laga) => d.lawan.filter((l) => !l.tumbang && !l.def.alat);
/** Lawan hidup yang paling searah dengan x ini. */
export const lawanTerdekat = (d: Laga, x = d.x): LawanKini | undefined => lawanHidup(d).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
/** Benda terbang yang masih utuh dan sudah terlihat. */
export const bendaUtuh = (d: Laga) => d.serangan.filter((s) => s.hp > 0 && s.tampil && !s.mendarat);
/** Serangan tambahan dari mekanik khas. Mendarat sesuai aba-abanya, jadi selalu sempat terlihat. */
export function serang(d: Laga, id: string, o: OpsiSerangan) { const def = d.planet.serangan[id]!; d.serangan.push(buatSerangan(d.no++, id, def, d.ketuk + def.aba, o)); }
export function ucap(d: Laga, [siapa, teks]: Kata) { d.hitung.ucap++; d.kejadian.push({ jenis: 'ucap', teks, siapa }); }
/** Melukai lawan dari sumber selain tembakan pemain. */
export function pukulLawan(d: Laga, l: LawanKini, rusak: number) { if (l.tumbang) return; l.hp -= rusak; d.hitung.kena++; catat(d, 'kena', 'kritis'); }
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
  if (d.perisai > 0 && !tembus) { d.perisai--; d.kebal = HARGA.kebal; catat(d, 'perisai', sebab); return true; }
  if (!d.babak.aman) d.nyawa = Math.max(0, d.nyawa - rusak * d.babak.kuat);
  d.kena++; d.sebab = sebab;
  if (!tembus) { d.kebal = HARGA.kebal; if (d.pulihSampai) { d.pulihSampai = 0; catat(d, 'gagalPulih'); } }
  catat(d, 'terluka', sebab);
  if (d.nyawa <= 0) { d.hasil = 'kalah'; catat(d, 'kalah', sebab); }
  return true;
}
export function habiskan(d: Laga, harga: number) {
  d.tenaga -= harga;
  if (d.tenaga > 0) return;
  d.tenaga = 0; d.olengSampai = d.ketuk + HARGA.oleng; catat(d, 'lelah');
}

// ---------- Jadwal ----------
function pilihKalimat(d: Laga): string | null {
  const b = d.babak;
  if (!d.lawan.length) return b.urut?.[d.langkahUrut++] ?? null;
  const f = b.fase![d.fase]!;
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
    pasangKalimat(d, k, awal); d.ujung = awal + (k.panjang ?? 8); d.antre.push({ nama: k.nama, celah: k.celah, awal, akhir: d.ujung, ucap: [...k.ucap ?? []] });
  }
  while (d.antre[0] && d.antre[0].akhir <= d.ketuk) d.antre.shift();
  const kini = d.antre[0], celah = d.lawan.length && kini && kini.awal <= d.ketuk ? kini.celah ?? null : null;
  while (kini?.ucap[0] && d.ketuk >= kini.awal + kini.ucap[0][0]) ucap(d, kini.ucap.shift()![1]);
  if (celah && !d.celah) catat(d, 'celah', celah);
  d.celah = celah || null;
}
function gantiFase(d: Laga, ke: number) {
  d.fase = ke; d.kenal = 0; d.kocok = [];
  // Yang sudah terlihat tetap jatuh. Yang belum terlihat dibatalkan, lalu ada jeda napas.
  d.serangan = d.serangan.filter((s) => s.tampil); d.antre = [];
  d.ujung = Math.ceil(Math.max(d.ketuk, ...d.serangan.map((s) => s.t + s.def.lama))) + 4;
  catat(d, 'marah');
}

// ---------- Satu langkah ----------
export function langkahLaga(d: Laga, m: Masukan): void {
  if (d.hasil !== 'jalan') return;
  d.waktu += DT; d.ketuk = (d.waktu - MULAI_LAGU) / d.spb;
  Object.assign(d.pengali, { hindar: 1, rusak: 1, laju: 1, pulihTenaga: 1 }); d.dorong.x = d.dorong.y = 0; d.macet = d.kunciPulih = d.kunciTembak = false;
  jadwalkan(d);
  d.babak.khas?.(d, m);
  if (d.hasil !== 'jalan') return;
  gerak(d, m); tembak(d, m); jalankanPeluru(d); jalankanSerangan(d); jalankanLawan(d);
  if (d.hasil === 'jalan' && !d.lawan.length && d.ketuk >= d.ujung && d.langkahUrut >= (d.babak.urut?.length ?? 0)) { d.hasil = 'menang'; catat(d, 'menang'); }
}

function gerak(d: Laga, m: Masukan) {
  d.hindar = Math.max(0, d.hindar - DT); d.jedaHindar = Math.max(0, d.jedaHindar - DT); d.kebal = Math.max(0, d.kebal - DT);
  const oleng = sedangOleng(d), p = Math.hypot(m.x, m.y) || 1;
  if (m.hindar && !oleng && d.hindar <= 0 && d.jedaHindar <= 0) {
    const pas = selisihKetukan(d) <= HARGA.jendelaPas, beruntun = d.ketuk - d.hindarAkhir < HARGA.beruntun, harga = hargaHindar(d);
    d.hindar = HARGA.lamaHindar; d.jedaHindar = HARGA.lamaHindar + (beruntun ? HARGA.jedaBeruntun : HARGA.jeda); d.hindarAkhir = d.ketuk;
    d.hx = m.x / p; d.hy = m.y / p; if (!m.x && !m.y) d.hx = 1;
    if (pas) d.hitung.pas++;
    catat(d, pas ? 'pas' : 'hindar'); habiskan(d, harga);
  }
  if (m.pulih && d.sel > 0 && !d.pulihSampai && !d.kunciPulih && d.nyawa < HARGA.nyawa) { d.sel--; d.pulihSampai = d.ketuk + HARGA.pulih; }
  if (d.pulihSampai && d.ketuk >= d.pulihSampai) { d.pulihSampai = 0; d.nyawa = Math.min(HARGA.nyawa, d.nyawa + HARGA.isiSel); catat(d, 'pulih'); }
  d.menembak = m.tembak && !d.kunciTembak && !oleng && d.hasil === 'jalan';
  const laju = HARGA.laju * (d.planet.kapal?.laju ?? 1) * d.pengali.laju * (d.menembak ? HARGA.lambatTembak : 1), a = 1 - Math.exp(-14 * DT);
  if (d.hindar > 0) { d.vx = d.hx * HARGA.laju * 2.2; d.vy = d.hy * HARGA.laju * 2.2; }
  else { d.vx += (m.x / p * laju - d.vx) * a; d.vy += (m.y / p * laju - d.vy) * a; }
  d.x = jepit(d.x + (d.vx + d.dorong.x) * DT, BATAS.x); d.y = jepit(d.y + (d.vy + d.dorong.y) * DT, BATAS.y);
  if (!d.menembak && !oleng && d.hindar <= 0) d.tenaga = Math.min(HARGA.tenaga, d.tenaga + HARGA.pulihTenaga * d.pengali.pulihTenaga * DT);
}
function tembak(d: Laga, m: Masukan) {
  d.jedaTembak = Math.max(0, d.jedaTembak - DT);
  if (!m.tembak || d.kunciTembak || sedangOleng(d) || d.jedaTembak > 0) return;
  d.jedaTembak = HARGA.tiapTembak * d.spb;
  if (d.macet) { catat(d, 'macet'); return; }
  // Peluru lurus ke depan, dibelokkan sedikit ke lawan. Kapal tetap harus kurang lebih searah.
  const tuju = [...lawanHidup(d), ...bendaUtuh(d).map((s) => ({ x: s.x, y: s.y, z: jarakBenda(s, d.ketuk, d.spb) * PELURU / (PELURU + LAJU_MAJU) })).filter((s) => s.z > 4 && Math.abs(s.x - d.x) < 6)].sort((a, b) => Math.abs(a.x - d.x) - Math.abs(b.x - d.x))[0];
  const lama = (tuju?.z ?? Z_LAWAN) / PELURU, bx = tuju ? jepit(tuju.x - d.x, 5) : 0, by = tuju ? jepit(tuju.y - d.y, 9) : 0;
  d.peluru.push({ x: d.x, y: d.y, z: 1, vx: bx / lama, vy: by / lama, rusak: HARGA.rusakTembak * d.pengali.rusak });
  d.hitung.tembak++; catat(d, 'tembak'); habiskan(d, HARGA.tembak);
}
function jalankanPeluru(d: Laga) {
  const hidup = lawanHidup(d), habis = Math.max(Z_LAWAN, ...hidup.map((l) => l.z)) + 6;
  for (const p of d.peluru) {
    const z0 = p.z; p.x += p.vx * DT; p.y += p.vy * DT; p.z += PELURU * DT;
    const benda = bendaUtuh(d).find((s) => { const z = jarakBenda(s, d.ketuk, d.spb); return z >= z0 - 2 && z <= p.z + 1 && Math.hypot(p.x - s.x, p.y - s.y) < s.def.r + 0.6; });
    if (benda) { p.z = 1e9; d.hitung.kena++; pecahkan(d, benda, p.rusak); continue; }
    const l = hidup.find((l) => z0 < l.z && p.z >= l.z && Math.hypot(p.x - l.x, p.y - l.y) < l.def.r);
    if (l) { p.z = 1e9; if (d.babak.saatTembakan?.(d, l) === false) continue; l.hp -= p.rusak * (d.celah ? HARGA.celah : 1); d.hitung.kena++; catat(d, 'kena', d.celah ? 'kritis' : ''); }
    else if (p.z > habis) { p.z = 1e9; d.hitung.luput++; catat(d, 'meleset'); d.babak.saatTembakan?.(d, null); }
  }
  d.peluru = d.peluru.filter((p) => p.z < 1e9);
}
/** Melukai benda terbang. Yang pecah tidak jadi mendarat. */
export function pecahkan(d: Laga, s: Serangan, rusak: number) {
  if (s.hp <= 0) return;
  s.hp -= rusak; if (s.hp > 0) { catat(d, 'kena'); return; }
  s.hp = 0; s.kena = true; s.t = -99; catat(d, 'pecah', s.id); d.babak.saatPecah?.(d, s);
}
function jalankanSerangan(d: Laga) {
  for (const s of d.serangan) {
    if (!s.tampil && d.ketuk >= s.t - s.def.aba) { s.tampil = true; catat(d, 'aba', s.id); }
    if (!s.terkunci) {
      if (s.ikutX) s.x = d.babak.incar?.(d, s) ?? d.x; if (s.ikutY) s.y = d.y;
      if (d.ketuk >= kunciPada(s)) { s.terkunci = true; catat(d, 'kunci', s.id); }
    }
    if (d.ketuk < s.t) continue;
    if (!s.mendarat) { s.mendarat = true; catat(d, 'mendarat', s.id); d.babak.saatMendarat?.(d, s); }
    if (!s.kena && d.ketuk < s.t + s.def.lama && dalamSerangan(pada(s, d.ketuk), d.x, d.y) && (d.babak.tangkis?.(d, s) || lukai(d, s.def.rusak, s.id))) s.kena = true;
  }
  d.serangan = d.serangan.filter((s) => d.ketuk < s.t + s.def.lama + 1);
}
function jalankanLawan(d: Laga) {
  if (!d.lawan.length || d.hasil !== 'jalan') return;
  for (const l of lawanHidup(d)) {
    if (l.def.gerak) l.def.gerak(d, l); else { l.x = Math.sin(d.ketuk * Math.PI / 16) * 7; l.y = 2 + Math.sin(d.ketuk * Math.PI / 12) * 1.5; }
    if (l.def.alat || l.hp > 0) continue;
    l.hp = 0; l.tumbang = true; catat(d, 'tumbang', l.def.nama);
    if (!bossHidup(d).length) { d.serangan = []; d.hasil = 'menang'; catat(d, 'menang'); return; }
    if (d.babak.faseLanjut) gantiFase(d, d.babak.faseLanjut(d));
  }
  const boss = d.lawan.filter((l) => !l.def.alat), penuh = boss.reduce((n, l) => n + l.def.hp, 0), sisa = boss.reduce((n, l) => n + l.hp, 0), fase = d.babak.fase!.length;
  if (!d.babak.faseLanjut && d.fase < fase - 1 && sisa <= penuh * (1 - (d.fase + 1) / fase)) gantiFase(d, d.fase + 1);
  if (!d.hampir && sisa < penuh * 0.15) { d.hampir = true; catat(d, 'hampir'); }
}
/** Nama dan kiat dari apa yang mengenai pemain. */
export const jelaskanSebab = (p: DefPlanet, id: string) => p.serangan[id] ?? p.sebab?.[id];
