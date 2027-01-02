// Satu stage terbang. Murni aturan: tidak tahu soal layar, suara, atau browser.
// Koordinat z relatif terhadap kapal: kapal selalu di z = 0, makin besar makin jauh di depan.
// Semua yang berbahaya mendarat pas ketukan lagu: `Dunia.ketuk` adalah jamnya, dan musik mengikutinya.
import { lebihSakit } from '../data/barang.ts';
import { LAGU } from '../data/lagu.ts';
import type { IdSenjata } from '../data/senjata.ts';
import type { DefBos, DefStage, IdLagu, IdSebab, IdTempat, JenisMusuh, JenisRintangan } from '../data/tipe.ts';
import { buatAcak } from './acak.ts';
import { AMARAH, amarahBaru, kaliHindar, kaliRusak, sedangMacet, tambahAmarah, urusAmarah } from './amarah.ts';
import type { Amarah } from './amarah.ts';
import { SIFAT, adalahBahaya, ambilFrasa, buatBahaya, dalamBidang, jalurTinju, kenaBahaya, lamaFrasa, menetap, zLempar } from './bahaya.ts';
import type { Bahaya } from './bahaya.ts';
import type { Kapal } from './kapal.ts';
import { BARIS, LEMAH, PANGGIL, SIFAT_MARS, banyakRegu, gerakRegu, jauhPelontar, mundurRegu, tebal, terbuka } from './regu.ts';
import type { Regu } from './regu.ts';
import { BATAS, DT, LAJU_MAJU, MULAI_LAGU, R_KAPAL, jepit } from './tetap.ts';

export { BATAS, DT, LAJU_MAJU, R_KAPAL } from './tetap.ts';
export const JARAK_MUNCUL = 170;
/** Benda diam muncul lebih jauh, supaya sudah terlihat lama sebelum sampai. */
export const JARAK_DIAM = 260;
const LAJU_PELURU = 150;
/** Angka tembakan ditulis untuk jeda ini. Jeda aslinya seperempat ketukan, jadi kerusakannya disesuaikan supaya sama di semua lagu. */
const JEDA_DASAR = 0.16;
const BIAYA_TEMBAK = 4;
export const LAMA_HINDAR = 0.28;
/** Selisih dari ketukan yang masih dihitung pas, dalam detik. */
export const JENDELA_PAS = 0.12;
const LAMA_PULIH = 0.6;
const NYAWA_PER_SEL = 45;
/** Detik dari muncul sampai menerjang kena, supaya terjangannya bisa dipaskan ke ketukan. */
const TIBA: Partial<Record<JenisMusuh, number>> = { penyergap: 3.65, nyamuk: 5.8 };
/** Irama laser penghalang dalam ketukan: mati, berkedip, lalu menyala. */
const LASER = { putaran: 4, mulai: 2, aba: 0.8 };
/** Tembakan ke boss yang sedang berhenti menyerang. */
export const KRITIS = 2;
/** Rongsokan yang dipantulkan sesakit sekian tembakan. */
const PANTUL = 7;
/** Tembakan balas sesakit sekian tembakan. */
const BALAS = 9;
/** Laras Deimos yang mengenai Fobos: bagian dari nyawa penuhnya. */
const LARAS_KAWAN = 0.06;
/** Irama yang dibutuhkan tiap lapis lagu. */
export const LAPIS = [0, 4, 8, 13] as const;
export const IRAMA_PENUH = 16;

/** Lagu bawaan tiap tempat. Stage dan boss boleh memilih lagunya sendiri. */
export const LAGU_TEMPAT: Record<IdTempat, IdLagu> = { dermaga: 'dermaga', laut: 'laut', awan: 'awan', orbit: 'orbit', stasiun: 'stasiun', hutan: 'hutan', ngarai: 'ngarai', kawah: 'kawah', bulan: 'bulan', kota: 'kota', barak: 'barak', gurun: 'gurun', karat: 'karat', bangkai: 'bangkai', jurang: 'jurang', benteng: 'benteng', puncak: 'puncak' };

export interface Masukan { x: number; y: number; tembak: boolean; hindar: boolean; pulih: boolean; kilat: boolean }
export const DIAM: Masukan = { x: 0, y: 0, tembak: false, hindar: false, pulih: false, kilat: false };

export interface Musuh {
  id: number; jenis: JenisMusuh; x: number; y: number; z: number; r: number; nyawa: number;
  /** Umur sejak posisi tempur. */ t: number; jeda: number; fase: number;
  /** Sisa aba-aba sebelum menyerang. */ aba: number; tx: number; ty: number;
  /** Barisan nyamuk: bentuk, urutan, dan jumlah. */ pola: number; urut: number; dari: number;
  /** Serpih yang dibawa kabur maling. */ curi: number;
  /** Detik stage saat terjangannya sampai. */ tiba: number;
  /** Rombongannya, dan tempat dia berangkat menyerang. */ regu?: Regu; asal?: [number, number, number];
}
export interface Peluru {
  x: number; y: number; z: number; vx: number; vy: number; vz: number; r: number; rusak: number; kawan: boolean;
  /** Mengejar sasaran. */ pandu?: boolean; rupa?: IdSenjata | 'paket' | 'balas'; /** Hilang setelah sejauh ini. */ jangkau?: number;
  /** Menembus: id musuh yang sudah kena, 0 untuk boss dan -1 untuk kembarannya. */ lewat?: number[];
}
export interface Pungutan { jenis: 'serpih' | 'bangkai' | 'surat' | 'antar'; x: number; y: number; z: number; serpih: number; teks?: string }
export interface Bos { def: DefBos; x: number; y: number; z: number; nyawa: number; keadaan: 'datang' | 'tempur' | 'rehat'; t: number; marah: boolean; /** Urutan di `def.fase`. */ fase: number }
/** Kalimat serangan boss yang sedang berjalan dan yang mengantre. */
export interface Antrean { daftar: { nama: string; awal: number; akhir: number; ejek: boolean }[]; /** Ketukan akhir kalimat terakhir. */ ujung: number; kocok: string[]; /** Kalimat tersisa sebelum celah menyerang. */ sisa: number; akhir: string }
export interface Perintah { jenis: 'diam' | 'jalan'; /** Ketukan sebelum berlaku. Nol berarti sedang berlaku. */ sisa: number }
export type JenisKejadian = 'tembak' | 'kena' | 'mental' | 'terluka' | 'hancur' | 'ledak' | 'pungut' | 'bangkai' | 'surat' | 'antar' | 'hindar' | 'tepat' | 'pulih' | 'lelah' | 'marah' | 'maling' | 'kilat' | 'datang'
  | 'pas' | 'lapis' | 'aba' | 'kunci' | 'mendarat' | 'balik' | 'pantul'
  /** Mars. `tumbang`: salah satu dari dua boss jatuh, `teks` id-nya. `salahTembak`: Deimos mengenai Fobos. */ | 'perisai' | 'balas' | 'meledak' | 'habis' | 'macet' | 'bersih' | 'ejek' | 'tumbang' | 'salahTembak' | 'lagu' | 'regu';
/** Untuk aba, kunci, dan mendarat, `teks` berisi jenis bahayanya. Untuk kena, `bos` berisi id boss yang kena. */
export interface Kejadian { jenis: JenisKejadian; x: number; y: number; z: number; nilai: number; teks?: string; bos?: string }

/** `jarak` adalah jarak stage saat dia sampai di kapal, `muncul` saat dia mulai terlihat. */
interface Jadwal { jenis: JenisMusuh; jarak: number; muncul: number; x: number; y: number; tiba: number }
export interface Dunia {
  stage: DefStage; kapal: Kapal; acak: () => number; waktu: number; jarak: number;
  x: number; y: number; vx: number; vy: number; nyawa: number; tenaga: number; sel: number; lelah: boolean;
  jedaPulihTenaga: number; /** Seperempat ketukan terakhir yang sudah menembak. */ slot: number; mauTembak: boolean; hindar: number; hx: number; hy: number; kebal: number; memulihkan: number;
  /** Isi Paket Kilat, 0 sampai 100. */ kilat: number; antreKilat: number; jedaKilat: number; angin: number;
  musuh: Musuh[]; peluru: Peluru[]; pungutan: Pungutan[]; bos: Bos | null; /** Boss kedua yang bertarung bersamaan. */ kembar: Bos | null;
  /** null di luar Mars. */ amarah: Amarah | null; /** Pukulan yang masih bisa ditahan. */ perisai: number; /** Tembakan berikutnya dua kali lebih sakit. */ gema: boolean;
  lagu: IdLagu; /** Detik stage saat ketukan 0. */ mulaiLagu: number; /** Detik per ketukan. */ spb: number; ketuk: number;
  /** 0 sampai 16. Naik kalau main bersih, membuka lapis lagu. */ irama: number; lapis: number;
  bahaya: Bahaya[]; antre: Antrean; /** Arah belokan jalan sekarang. */ belok: readonly [number, number]; dorong: readonly [number, number];
  /** Tulisan saat boss berhenti menyerang. */ rehat: string; /** Ketukan terakhir boss masih berhenti menyerang. */ tutup: number; gelap: boolean; perintah: Perintah | null; /** Yang terakhir melukai. */ sebab: IdSebab | null;
  jadwal: Jadwal[]; berikut: number; titipan: (Pungutan & { jarak: number })[];
  serpih: number; hasil: 'jalan' | 'menang' | 'kalah'; kejadian: Kejadian[]; idBaru: number; /** Urutan bentuk barisan regu berikutnya. */ idRegu: number; prolog: boolean;
}

const JENIS: Record<JenisMusuh, { nyawa: number; r: number; serpih: number; tabrak: number; tenaga: number }> = {
  puing: { nyawa: 20, r: 1.8, serpih: 3, tabrak: 18, tenaga: 2 },
  drone: { nyawa: 40, r: 1.5, serpih: 12, tabrak: 20, tenaga: 8 },
  turet: { nyawa: 50, r: 1.9, serpih: 14, tabrak: 20, tenaga: 8 },
  penyergap: { nyawa: 30, r: 1.4, serpih: 13, tabrak: 28, tenaga: 8 },
  nyamuk: { nyawa: 8, r: 1, serpih: 2, tabrak: 10, tenaga: 5 },
  maling: { nyawa: 45, r: 1.4, serpih: 20, tabrak: 8, tenaga: 10 },
  ranjau: { nyawa: 8, r: 1.5, serpih: 4, tabrak: 26, tenaga: 0 },
  tameng: { nyawa: 80, r: 1.9, serpih: 18, tabrak: 22, tenaga: 10 },
  penembak: { nyawa: 60, r: 2.1, serpih: 18, tabrak: 22, tenaga: 9 },
  toa: { nyawa: 34, r: 1.6, serpih: 14, tabrak: 16, tenaga: 9 },
  seragam: { nyawa: 40, r: 1.5, serpih: 16, tabrak: 24, tenaga: 9 },
  regu: { nyawa: 3, r: 1.2, serpih: 0, tabrak: 11, tenaga: 3 },
  tiang: { nyawa: Infinity, r: 2.1, serpih: 0, tabrak: 18, tenaga: 0 },
  palang: { nyawa: Infinity, r: 1.3, serpih: 0, tabrak: 18, tenaga: 0 },
  pintu: { nyawa: Infinity, r: 4.8, serpih: 0, tabrak: 20, tenaga: 0 },
  laser: { nyawa: Infinity, r: 0.5, serpih: 0, tabrak: 16, tenaga: 0 },
};
const RINTANGAN: readonly JenisMusuh[] = ['tiang', 'palang', 'pintu', 'laser'] satisfies JenisRintangan[];
export const adalahRintangan = (j: JenisMusuh) => RINTANGAN.includes(j);

/** Laser penghalang menyala di ketukan ini? Dipakai aturan, tampilan, dan bot. */
export function laserMenyala(m: Pick<Musuh, 'fase'>, ketuk: number): 'mati' | 'aba' | 'nyala' {
  const f = (ketuk + Math.floor(m.fase) + LASER.putaran) % LASER.putaran;
  return f >= LASER.mulai ? 'nyala' : f >= LASER.mulai - LASER.aba ? 'aba' : 'mati';
}
const ketukanKe = (ketuk: number, n: number) => ((Math.floor(ketuk) % n) + n) % n;
/** Prajurit Tameng menurunkan tamengnya di dua ketukan terakhir dari empat. */
export const tamengTurun = (ketuk: number) => ketukanKe(ketuk, 4) >= 2;
/** Seragam Kosong cuma kelihatan di ketukan genap, dan waktu menerjang. */
export const seragamTampak = (m: Pick<Musuh, 'pola'>, ketuk: number) => m.pola === 2 || ketukanKe(ketuk, 2) === 0;
/** Jarak dari titik ke badan rintangan. Nol atau kurang berarti kena. */
export function selaRintangan(m: Pick<Musuh, 'jenis' | 'x' | 'y' | 'r' | 'pola'>, x: number, y: number): number {
  if (m.jenis === 'tiang') return Math.abs(x - m.x) - m.r;
  if (m.jenis === 'palang') return Math.abs(y - m.y) - m.r;
  if (m.jenis === 'pintu') return m.r - Math.hypot(x - m.x, y - m.y);
  return (m.pola ? Math.abs(x - m.x) : Math.abs(y - m.y)) - m.r;
}

const diam = (j: JenisMusuh) => adalahRintangan(j) || j === 'puing' || j === 'ranjau';
const laguStage = (st: DefStage) => !st.panjang && st.bos ? st.bos.lagu : st.lagu ?? LAGU_TEMPAT[st.tempat];
/** Geser jarak supaya bendanya sampai tepat di ketukan (atau pecahannya). */
function pasKetukan(jarak: number, spb: number, pecah: number) {
  return (MULAI_LAGU + Math.round((jarak / LAJU_MAJU - MULAI_LAGU) / spb * pecah) / pecah * spb) * LAJU_MAJU;
}
const jadwalkan = (jenis: JenisMusuh, jarak: number, x: number, y: number, spb: number): Jadwal => {
  if (jenis === 'regu') return { jenis, jarak, x, y, tiba: jarak / LAJU_MAJU, muncul: jarak - mundurRegu(spb) };
  const tiba = TIBA[jenis]; // yang menerjang sampai sendiri di detik `tiba`, bukan karena didekati
  return { jenis, jarak, x, y, tiba: jarak / LAJU_MAJU, muncul: jarak - (tiba ? tiba * LAJU_MAJU : diam(jenis) ? JARAK_DIAM : JARAK_MUNCUL) };
};
const urutkan = (j: Jadwal[]) => j.sort((a, b) => a.muncul - b.muncul);
export function susunJadwal(st: DefStage): Jadwal[] {
  const acak = buatAcak(st.benih), hasil: Jadwal[] = [], rintangan: JenisMusuh[] = [], spb = 60 / LAGU[laguStage(st)].bpm;
  for (const [jenis, n] of Object.entries(st.isi) as [JenisMusuh, number][]) {
    if (adalahRintangan(jenis)) { for (let i = 0; i < n; i++) rintangan.push(jenis); continue; }
    if (jenis === 'regu') { // berjarak rata dan bergiliran bentuk, supaya barisannya tidak pernah bertumpuk
      const awal = mundurRegu(spb) + 20, sela = (st.panjang - 40 - awal) / n;
      for (let i = 0; i < n; i++) hasil.push(jadwalkan(jenis, pasKetukan(awal + sela * (i + 0.2 + acak() * 0.3), spb, 1), (acak() * 2 - 1) * 5, (acak() * 2 - 1) * 5, spb));
      continue;
    }
    const lebar = (st.panjang - 230) / n;
    for (let i = 0; i < n; i++) hasil.push(jadwalkan(jenis, pasKetukan(170 + lebar * (i + acak()), spb, 2), (acak() * 2 - 1) * BATAS.x * 0.9, (acak() * 2 - 1) * BATAS.y * 0.9, spb));
  }
  // Rintangan berbagi satu antrean berjarak rata, jadi tidak pernah menumpuk jadi tembok yang mustahil dilewati.
  for (let i = rintangan.length - 1; i > 0; i--) { const j = Math.floor(acak() * (i + 1)); [rintangan[i], rintangan[j]] = [rintangan[j]!, rintangan[i]!]; }
  rintangan.forEach((jenis, i) => hasil.push(jadwalkan(jenis, pasKetukan(200 + (st.panjang - 270) / rintangan.length * (i + acak() * 0.35), spb, 1),
    (acak() * 2 - 1) * (jenis === 'pintu' ? 9 : 13), (acak() * 2 - 1) * (jenis === 'pintu' ? 4 : 6.5), spb)));
  return urutkan(hasil);
}
/** Kalimat di jalan ditaruh sejak awal: musuhnya masuk jadwal, bahayanya langsung siap di ketukannya. */
function susunPola(st: DefStage): { jadwal: Jadwal[]; bahaya: Bahaya[] } {
  const jadwal: Jadwal[] = [], bahaya: Bahaya[] = [], spb = 60 / LAGU[laguStage(st)].bpm, habis = (st.panjang / LAJU_MAJU - MULAI_LAGU) / spb - 1;
  let awal = 4;
  for (const id of st.pola ?? []) {
    const f = ambilFrasa(id); if (awal + lamaFrasa(f) > habis) break;
    for (const [jenis, t, o] of f.isi) {
      if (adalahBahaya(jenis)) bahaya.push(buatBahaya(bahaya.length + 1, jenis, awal, t, o));
      else jadwal.push(jadwalkan(jenis, (MULAI_LAGU + (awal + t) * spb) * LAJU_MAJU, typeof o?.x === 'number' ? o.x : 0, typeof o?.y === 'number' ? o.y : 0, spb));
    }
    awal += lamaFrasa(f);
  }
  return { jadwal, bahaya };
}

export interface OpsiDunia { bangkai?: { jarak: number; serpih: number } | null; prolog?: boolean; benih?: number; /** Surat Telat sudah pernah diambil. */ tanpaSurat?: boolean; /** Bagian nyawa di awal stage. */ nyawa?: number }
export function buatDunia(stage: DefStage, kapal: Kapal, opsi: OpsiDunia = {}): Dunia {
  const titipan: Dunia['titipan'] = [];
  // Bangkai ditaruh minimal 200 di depan titik mulai dan sebelum garis akhir, supaya selalu bisa diambil.
  if (opsi.bangkai) titipan.push({ jenis: 'bangkai', x: 0, y: 0, z: JARAK_MUNCUL, serpih: opsi.bangkai.serpih, jarak: Math.min(Math.max(opsi.bangkai.jarak, 200), Math.max(200, stage.panjang - 60)) });
  if (stage.surat && !opsi.tanpaSurat) titipan.push({ jenis: 'surat', x: stage.surat.x, y: stage.surat.y, z: JARAK_MUNCUL, serpih: 0, jarak: stage.surat.jarak });
  for (const a of stage.antar ?? []) titipan.push({ jenis: 'antar', x: a.x, y: a.y, z: JARAK_MUNCUL, serpih: 12, teks: a.teks, jarak: a.jarak });
  const lagu = laguStage(stage), pola = susunPola(stage);
  return {
    stage, kapal, acak: buatAcak(opsi.benih ?? stage.benih + 1000), waktu: 0, jarak: 0,
    x: 0, y: 0, vx: 0, vy: 0, nyawa: kapal.nyawaMaks * (opsi.nyawa ?? 1), tenaga: kapal.tenagaMaks, sel: kapal.sel, lelah: false,
    jedaPulihTenaga: 0, slot: -1, mauTembak: false, hindar: 0, hx: 0, hy: 0, kebal: 0, memulihkan: 0,
    kilat: 0, antreKilat: 0, jedaKilat: 0, angin: 0,
    musuh: [], peluru: [], pungutan: [], bos: null, kembar: null, amarah: stage.amarah ? amarahBaru(kapal) : null, perisai: kapal.perisai, gema: false, jadwal: urutkan([...susunJadwal(stage), ...pola.jadwal]), berikut: 0,
    lagu, mulaiLagu: MULAI_LAGU, spb: 60 / LAGU[lagu].bpm, ketuk: 0, irama: 0, lapis: 0, bahaya: pola.bahaya, antre: { daftar: [], ujung: 0, kocok: [], sisa: 0, akhir: '' },
    belok: [0, 0], dorong: [0, 0], rehat: '', tutup: -99, gelap: false, perintah: null, sebab: null,
    titipan: titipan.sort((a, b) => a.jarak - b.jarak),
    serpih: 0, hasil: 'jalan', kejadian: [], idBaru: pola.bahaya.length + 1, idRegu: 0, prolog: opsi.prolog ?? false,
  };
}

const catat = (d: Dunia, jenis: JenisKejadian, x: number, y: number, z: number, nilai = 0, teks?: string) => { d.kejadian.push(teks === undefined ? { jenis, x, y, z, nilai } : { jenis, x, y, z, nilai, teks }); };
const isiKilat = (d: Dunia, n: number) => { d.kilat = Math.min(100, d.kilat + n * d.kapal.isiKilat); };

function aturIrama(d: Dunia, n: number) {
  d.irama = Math.max(0, Math.min(IRAMA_PENUH, d.irama + n));
  const lapis = LAPIS.findLastIndex((v) => d.irama >= v);
  if (lapis > d.lapis) catat(d, 'lapis', d.x, d.y, 0, lapis);
  d.lapis = lapis;
}
/** Detik stage untuk ketukan terdekat setelah `detik`, dengan pecahan ketukan. */
const keKetukan = (d: Dunia, detik: number, pecah = 1) => d.mulaiLagu + Math.round((detik - d.mulaiLagu) / d.spb * pecah) / pecah * d.spb;

function lukai(d: Dunia, rusak: number, sebab: IdSebab) {
  if (d.kebal > 0 || d.hasil !== 'jalan') return;
  if (d.perisai > 0) { d.perisai--; d.kebal = 0.9; tambahAmarah(d, AMARAH.kena / 2); catat(d, 'perisai', d.x, d.y, 0, d.perisai); return; }
  rusak *= lebihSakit(d.kapal.upgrade, d.stage.acuan);
  d.sebab = sebab; tambahAmarah(d, AMARAH.kena);
  if (!d.kapal.kaset) aturIrama(d, -Math.ceil(d.irama / 2));
  d.nyawa -= rusak * d.kapal.tahan;
  d.kebal = 0.7;
  d.memulihkan = 0;
  catat(d, 'terluka', d.x, d.y, 0, rusak);
  if (d.nyawa <= 0) { d.nyawa = 0; d.hasil = 'kalah'; }
}

/** Peluru musuh dari titik asal menuju titik di bidang kapal. */
function tembakKe(d: Dunia, x: number, y: number, z: number, tx: number, ty: number, laju: number, rusak: number, r = 0.55) {
  const j = Math.hypot(tx - x, ty - y, z) || 1;
  // Lajunya digeser sedikit supaya pelurunya sampai pas di ketukan atau di tengahnya.
  let tiba = keKetukan(d, d.waktu + j / laju, 2); if (tiba - d.waktu < j / laju * 0.75) tiba += d.spb / 2;
  laju = j / (tiba - d.waktu);
  d.peluru.push({ x, y, z, vx: (tx - x) / j * laju, vy: (ty - y) / j * laju, vz: -z / j * laju, r, rusak, kawan: false });
}

/** Bisa melukai karena letaknya. DIAM dan JALAN diurus sendiri, karena yang dinilai geraknya. */
export const mengancam = (b: Bahaya) => !SIFAT[b.jenis].aman && b.jenis !== 'diam' && b.jenis !== 'jalan' && !b.sudah && !b.balik;
/** Ada serangan yang nyaris kena? Menghindar tepat di saat ini diberi hadiah. */
function nyarisKena(d: Dunia): boolean {
  const lebar = 0.22 * d.kapal.tepat;
  if (d.peluru.some((p) => { if (p.kawan || p.z <= 0) return false; const t = -p.z / p.vz; return t < lebar && Math.hypot(p.x + p.vx * t - d.x, p.y + p.vy * t - d.y) < p.r + R_KAPAL + 0.6; })) return true;
  if (d.bahaya.some((b) => mengancam(b) && (b.t - d.ketuk) * d.spb < lebar && kenaBahaya(b, d.x, d.y))) return true;
  return d.musuh.some((m) => m.jenis === 'penyergap' && m.t > 1.15 && m.z > 0 && m.z < 95 * lebar && Math.hypot(m.x - d.x, m.y - d.y) < m.r + 2);
}

/** Hindaran tepat. Kalau sedang Panas, sebagian amarahnya dilempar balik sebagai satu tembakan yang menembus zirah. */
function hadiahTepat(d: Dunia) {
  isiKilat(d, 22); aturIrama(d, 2); catat(d, 'tepat', d.x, d.y, 0);
  if (d.amarah?.tingkat !== 'Panas') return;
  tambahAmarah(d, -AMARAH.balas);
  d.peluru.push({ x: d.x, y: d.y, z: 1.5, vx: 0, vy: 0, vz: 120, r: 1.4, rusak: d.kapal.kerusakan * BALAS, kawan: true, pandu: true, rupa: 'balas' });
  catat(d, 'balas', d.x, d.y, 0);
}
/** Tembakan yang memantul. Marahnya cuma dihitung sekali tiap ketukan. */
function luput(d: Dunia, x: number, y: number, z: number) {
  catat(d, 'mental', x, y, z, 0);
  const a = d.amarah, k = Math.floor(d.ketuk); if (a && a.mental !== k) { a.mental = k; tambahAmarah(d, AMARAH.mental); }
}

function gerakKapal(d: Dunia, m: Masukan) {
  const k = d.kapal, panjang = Math.hypot(m.x, m.y), ax = panjang > 1 ? m.x / panjang : m.x, ay = panjang > 1 ? m.y / panjang : m.y;
  d.kebal = Math.max(0, d.kebal - DT);
  if (d.tenaga > 25) d.lelah = false;

  if (m.hindar && d.hindar <= 0 && !d.lelah && d.memulihkan <= 0) {
    const tepat = d.kebal <= 0 && nyarisKena(d);
    const pas = Math.abs(d.ketuk - Math.round(d.ketuk)) * d.spb < JENDELA_PAS * k.pas;
    if (tepat) hadiahTepat(d);
    else { d.tenaga -= k.biayaHindar * kaliHindar(d) * (pas ? 0.5 : 1); d.jedaPulihTenaga = 0.45; }
    if (pas) { aturIrama(d, 1); isiKilat(d, 3); tambahAmarah(d, -AMARAH.pas); d.gema ||= k.gema; catat(d, 'pas', d.x, d.y, 0); }
    d.hindar = LAMA_HINDAR;
    d.kebal = Math.max(d.kebal, k.kebal + (tepat ? 0.12 : 0));
    [d.hx, d.hy] = panjang > 0.1 ? [ax / Math.min(1, panjang), ay / Math.min(1, panjang)] : [d.x > 0 ? -1 : 1, 0];
    if (k.sapu) d.peluru = d.peluru.filter((p) => p.kawan || Math.hypot(p.x - d.x, p.y - d.y, p.z) > 14);
    catat(d, 'hindar', d.x, d.y, 0);
  }
  if (m.pulih && d.sel > 0 && !d.amarah?.ledak && d.memulihkan <= 0 && d.hindar <= 0 && d.nyawa < k.nyawaMaks) {
    d.sel--;
    d.memulihkan = LAMA_PULIH;
  }
  if (d.memulihkan > 0 && (d.memulihkan -= DT) <= 0) {
    d.nyawa = Math.min(k.nyawaMaks, d.nyawa + NYAWA_PER_SEL * (k.nyawaMaks / 100) ** 0.5);
    catat(d, 'pulih', d.x, d.y, 0);
  }

  if (d.hindar > 0) {
    d.hindar -= DT;
    d.vx = d.hx * k.laju * 2.2; d.vy = d.hy * k.laju * 2.2;
  } else {
    const laju = k.laju * (d.memulihkan > 0 ? 0.45 : 1), halus = 1 - Math.exp(-14 * DT);
    d.vx += (ax * laju - d.vx) * halus; d.vy += (ay * laju - d.vy) * halus;
  }
  d.angin = (d.stage.angin ?? 0) * Math.sin(d.waktu * 0.55);
  d.x = jepit(d.x + (d.vx + d.angin + d.dorong[0]) * DT, BATAS.x);
  d.y = jepit(d.y + (d.vy + d.dorong[1]) * DT, BATAS.y);

  // Menembak di tiap seperempat ketukan, jadi rentetannya selalu selaras dengan lagu.
  const slot = Math.floor(d.ketuk * 4);
  d.mauTembak ||= m.tembak;
  if (slot !== d.slot) {
    if (d.mauTembak && !d.lelah && d.memulihkan <= 0 && d.hindar <= 0 && !sedangMacet(d)) {
      d.tenaga -= BIAYA_TEMBAK * d.spb / 4 / JEDA_DASAR;
      d.jedaPulihTenaga = 0.35;
      tembak(d, slot);
    }
    d.slot = slot; d.mauTembak = false;
  }
  if (m.kilat && d.kilat >= 100) { d.kilat = 0; d.antreKilat = 8; d.jedaKilat = 0; catat(d, 'kilat', d.x, d.y, 0); }
  if (d.antreKilat > 0 && (d.jedaKilat -= DT) <= 0) {
    const a = d.antreKilat-- / 8 * Math.PI * 2;
    d.jedaKilat = 0.06;
    d.peluru.push({ x: d.x, y: d.y, z: 1, vx: Math.cos(a) * 45, vy: Math.sin(a) * 45, vz: 95, r: 0.8, rusak: k.kerusakan * 2.2, kawan: true, pandu: true, rupa: 'paket' });
  }
  if (d.tenaga <= 0) { d.tenaga = 0; if (!d.lelah) { d.lelah = true; catat(d, 'lelah', d.x, d.y, 0); } }
  if ((d.jedaPulihTenaga -= DT) <= 0) d.tenaga = Math.min(k.tenagaMaks, d.tenaga + k.pulihTenaga * DT);
}

/** Rongsokan lemparan yang sudah terbang dan belum dipantulkan. */
const bisaDitembak = (d: Dunia, b: Bahaya) => b.jenis === 'lempar' && !b.balik && d.ketuk > b.t - 2 && d.ketuk < b.t;
/** Sasaran bantuan bidik: yang paling dekat ke garis lurus di depan kapal. */
export function sasaran(d: Dunia): { x: number; y: number; z: number } | null {
  let pilih: { x: number; y: number; z: number } | null = null, terbaik = d.kapal.bidik;
  const coba = (o: { x: number; y: number; z: number }, r: number) => {
    const sela = Math.max(0, Math.hypot(o.x - d.x, o.y - d.y) - r);
    if (o.z > 6 && o.z < 120 && sela < terbaik) { terbaik = sela; pilih = o; }
  };
  if (d.bos) coba(d.bos, d.bos.def.radius);
  if (d.kembar) coba(d.kembar, d.kembar.def.radius);
  // Musuh yang menyerang didahulukan; benda diam hanya kalau tidak ada yang lain.
  for (const m of d.musuh) if (!diam(m.jenis) && (m.jenis !== 'seragam' || seragamTampak(m, d.ketuk))) coba(m, m.r);
  for (const b of d.bahaya) if (bisaDitembak(d, b)) coba({ x: b.xs[0]!, y: b.ys[0]!, z: zLempar(b, d.ketuk, d.bos?.z ?? 90) }, b.r);
  if (!pilih) for (const m of d.musuh) if (diam(m.jenis) && !adalahRintangan(m.jenis)) coba(m, m.r);
  return pilih;
}

function tembak(d: Dunia, slot: number) {
  const s = sasaran(d), k = d.kapal, kuat = k.kerusakan * d.spb / 4 / JEDA_DASAR * (1 + k.perLapis * d.lapis) * (k.kerupuk && slot % 4 === 0 ? k.senjata === 'palu' ? 1.25 : 2 : 1) * kaliRusak(d) * (d.gema ? 2 : 1);
  const lepas = (geser: number, sebar: number, rusak: number, laju: number, lain: Partial<Peluru> = {}) => {
    const x = d.x + geser, t = s ? s.z / laju : 0;
    d.peluru.push({ x, y: d.y, z: 1.5, vx: (s ? (s.x - x) / t : 0) + sebar, vy: s ? (s.y - d.y) / t : 0, vz: laju, r: 0.4, rusak, kawan: true, rupa: k.senjata, ...lain });
  };
  const jajar = (n: number, f: (i: number) => void) => { for (let i = 0; i < n; i++) f(i - (n - 1) / 2); };
  if (k.senjata === 'palu') { // sekali tiap ketukan, jadi yang meleset terasa
    if (slot % 4) return;
    const n = k.laras > 2 ? 2 : 1; jajar(n, (i) => lepas(i * 1.8, 0, kuat * 4.1 / n, 165, { r: 1 }));
  } else if (k.senjata === 'paku') { // dua kali lebih jarang, menembus semuanya
    if (slot % 2) return;
    const n = k.laras > 2 ? 2 : 1; jajar(n, (i) => lepas(i * 1.4, 0, kuat * 1.9 / n, 190, { r: 0.7, lewat: [] }));
  } else if (k.senjata === 'sobek') { const n = 2 + k.laras; jajar(n, (i) => lepas(i * 0.3, i * 52 / n, kuat * 1.6 / n, 140, { r: 0.55, jangkau: 72 })); }
  else if (k.senjata === 'lebah') { const n = k.laras > 2 ? 2 : 1; jajar(n, (i) => lepas(i * 1.6, (i || (slot % 2 ? 0.5 : -0.5)) * 34, kuat * 0.8 / n, 105, { r: 0.6, pandu: true })); }
  else jajar(k.laras, (i) => lepas(i * 0.85, 0, kuat / k.laras, LAJU_PELURU));
  d.gema = false; catat(d, 'tembak', d.x, d.y, 1.5, slot);
}

function hancurkan(d: Dunia, m: Musuh) {
  const def = JENIS[m.jenis];
  m.nyawa = 0;
  catat(d, 'hancur', m.x, m.y, m.z, m.r, m.jenis);
  const kecil = m.jenis === 'nyamuk' || m.jenis === 'regu', serpih = mars(d, m.jenis)?.serpih ?? def.serpih;
  if (m.regu && --m.regu.sisa === 0 && m.regu.serpih) { d.pungutan.push({ jenis: 'serpih', x: m.x, y: m.y, z: m.z, serpih: m.regu.serpih }); catat(d, 'regu', m.x, m.y, m.z, m.dari); isiKilat(d, 6); }
  if (serpih + m.curi) d.pungutan.push({ jenis: 'serpih', x: m.x, y: m.y, z: m.z, serpih: serpih + m.curi });
  d.tenaga = Math.min(d.kapal.tenagaMaks, d.tenaga + def.tenaga);
  if (m.jenis !== 'puing') {
    d.nyawa = Math.min(d.kapal.nyawaMaks, d.nyawa + d.kapal.serap * (kecil ? 0.25 : 1));
    isiKilat(d, kecil ? 2 : d.amarah && serpih < def.serpih ? 3 : 6); aturIrama(d, kecil ? 0.2 : 0.7);
  }
  if (m.jenis !== 'ranjau') return;
  catat(d, 'ledak', m.x, m.y, m.z, 10);
  for (const n of d.musuh) if (n.nyawa > 0 && !adalahRintangan(n.jenis) && Math.hypot(n.x - m.x, n.y - m.y, n.z - m.z) < 11) { n.nyawa -= 60; if (n.nyawa <= 0) hancurkan(d, n); }
  if (m.z < 7 && Math.hypot(m.x - d.x, m.y - d.y) < 6) lukai(d, 14 * d.stage.kuat, 'ranjau');
}

/** Angka musuh ini di Mars. Kosong berarti sama dengan Bumi. */
const mars = (d: Dunia, j: JenisMusuh) => d.stage.amarah ? SIFAT_MARS[j] : undefined;
/** Satu barisan yang anggota pertamanya sampai di detik `tiba`. */
function kirimRegu(d: Dunia, baris: number, tiba: number, x: number, y: number, serpih: number) {
  const n = banyakRegu(baris), pagar = baris === 2, regu: Regu = { sisa: n, serpih, x: pagar ? 0 : x, y: pagar ? Math.sign(Math.round(y / 2.4)) * 5.5 : y, sisi: d.acak() < 0.5 ? -1 : 1 };
  for (let i = 0; i < n; i++) d.musuh.push({ jenis: 'regu', id: d.idBaru++, x: regu.sisi * 60, y: 12, z: -9, r: JENIS.regu.r, nyawa: JENIS.regu.nyawa, t: 0, aba: 0, curi: 0, tiba, jeda: 0, fase: 0, pola: baris, tx: 0, ty: 0, urut: i, dari: n, regu });
}
function munculkan(d: Dunia, j: Jadwal) {
  if (j.jenis === 'regu') { kirimRegu(d, d.idRegu++ % BARIS.length, j.tiba, j.x, j.y, 9); return; }
  const def = JENIS[j.jenis], khas = mars(d, j.jenis), z = diam(j.jenis) ? Math.min(JARAK_DIAM, j.jarak - d.jarak) : JARAK_MUNCUL;
  const dasar = { jenis: j.jenis, x: j.x, y: j.y, r: j.jenis === 'puing' ? 1.2 + d.acak() * 1.6 : def.r, nyawa: khas ? khas.nyawa * (khas.besar ? tebal(d.kapal.kerusakan) : 1) : def.nyawa, t: 0, aba: 0, curi: 0, tiba: j.tiba };
  const pola = j.jenis === 'nyamuk' ? Math.floor(d.acak() * 3) : j.jenis === 'laser' && d.acak() < 0.5 ? 1 : 0;
  if (khas && (j.jenis === 'drone' || j.jenis === 'penyergap')) { // bertiga: menyerang bergantian, satu tiap dua ketukan
    for (let i = 0; i < 3; i++) d.musuh.push({ ...dasar, id: d.idBaru++, x: jepit(j.x + (i - 1) * 6, BATAS.x), y: jepit(j.y + (i === 1 ? 2.5 : -1), BATAS.y), z: z + i * 5, tiba: j.tiba + i * 2 * d.spb, jeda: -1, fase: i * 2.1, pola: 0, tx: j.x, ty: j.y, urut: i, dari: 3 });
    return;
  }
  const fase = d.acak() * 6.28, n = j.jenis === 'nyamuk' ? 6 + Math.floor(d.acak() * 3) : 1;
  for (let i = 0; i < n; i++) d.musuh.push({ ...dasar, id: d.idBaru++, jeda: 1 + d.acak(), fase, pola, tx: j.x * 0.6, ty: j.y * 0.5, urut: i, dari: n, z: z + (pola === 1 && n > 1 ? i * 3 : 0) });
}

function gerakNyamuk(d: Dunia, m: Musuh) {
  if (m.t === 0 && m.z > 62) m.z -= 75 * DT;
  else {
    m.t += DT;
    const lepas = m.tiba - d.waktu - m.z / 66; // berangkat supaya sampai pas ketukan
    if (lepas > -0.4) { m.tx += (d.x - m.tx) * 0.5 * DT; m.ty += (d.y - m.ty) * 0.5 * DT; }
    if (lepas <= DT || m.z < 58) m.z -= 66 * DT;
    m.aba = lepas > 0 && lepas < 0.6 ? lepas : 0;
  }
  const a = d.waktu + m.fase, i = m.urut - (m.dari - 1) / 2;
  let ox = i * 2.7, oy = 2 - Math.abs(i) * 1.3;
  if (m.pola === 1) { ox = Math.sin(a * 2 + m.urut * 0.7) * 6.5; oy = Math.cos(a * 1.5 + m.urut * 0.5) * 3; }
  else if (m.pola === 2) { const s = m.urut / m.dari * Math.PI * 2 + a * 1.6; ox = Math.cos(s) * 5; oy = Math.sin(s) * 4; }
  const h = 1 - Math.exp(-6 * DT);
  m.x += (jepit(m.tx + ox, BATAS.x) - m.x) * h; m.y += (jepit(m.ty + oy, BATAS.y) - m.y) * h;
}

/** Yang datang, berjaga di tempatnya sebelas detik, lalu pergi. `jeda` menyimpan bar terakhir yang sudah dipakai menyerang. */
function gerakJaga(d: Dunia, m: Musuh) {
  const jauh = m.jenis === 'tameng' ? 44 : m.jenis === 'toa' ? 58 : 92;
  if (m.t === 0 && m.z > jauh) { m.z -= 60 * DT; m.jeda = Math.floor(d.ketuk / 4); return; }
  m.t += DT;
  if (m.t > 11) { m.y += 16 * DT; m.z -= 30 * DT; return; }
  const ayunX = Math.sin(m.t * 0.9 + m.fase) * 5, ayunY = Math.cos(m.t * 1.2 + m.fase) * 2.5, h = (m.jenis === 'tameng' ? 0.9 : 0.6) * DT;
  m.x += (jepit((m.jenis === 'tameng' ? d.x : m.tx) + ayunX, BATAS.x) - m.x) * h; m.y += (jepit((m.jenis === 'tameng' ? d.y : m.ty) + ayunY, BATAS.y) - m.y) * h;
  if (m.jenis === 'toa') {
    tambahAmarah(d, AMARAH.toa * DT / d.spb);
    // Napasnya selesai: satu regu datang. Tanpa serpih, jadi membiarkannya hidup tidak menguntungkan.
    const k = Math.floor(d.ketuk / PANGGIL); if (m.jeda !== -k && d.ketuk % PANGGIL < 0.5) { if (m.t > 1 && d.stage.panjang - d.jarak > 320) { kirimRegu(d, d.idRegu++ % 2, d.mulaiLagu + (k + 1) * PANGGIL * d.spb, m.x * 0.4, m.y * 0.4, 0); catat(d, 'ejek', m.x, m.y, m.z); } m.jeda = -k; }
    return;
  }
  const bar = Math.floor(d.ketuk / 4);
  if (m.jenis === 'penembak') {
    if (m.aba > 0) m.aba -= DT;
    m.z += (jauhPelontar(m.urut) - m.z) * 2.5 * DT;
    if (bar > m.jeda) { m.jeda = bar; m.urut++; m.aba = 0.5; d.bahaya.push(buatBahaya(d.idBaru++, 'mortir', Math.floor(d.ketuk), 3, { x: 'kamu', y: 'kamu' })); }
  } else if (m.aba > 0) { if ((m.aba -= DT) <= 0) tembakKe(d, m.x, m.y, m.z, d.x + d.vx * 0.5, d.y + d.vy * 0.5, 52, 16 * d.stage.kuat); }
  else if (bar > m.jeda && tamengTurun(d.ketuk)) { m.jeda = bar; m.aba = 0.4; }
}
/** Mendekat waktu tidak kelihatan. `pola` 0 mendekat, 1 mengincar satu ketukan, 2 menerjang dan sampai pas ketukan berikutnya. */
function gerakSeragam(d: Dunia, m: Musuh) {
  if (m.t === 0 && m.z > 62) { m.z -= 70 * DT; return; }
  m.t += DT; const tampak = ketukanKe(d.ketuk, 2) === 0, dk = DT / d.spb;
  if (m.pola === 0) {
    if (!tampak) { m.z -= 13 * dk; m.x += jepit(d.x - m.x, 9 * dk); m.y += jepit(d.y - m.y, 6 * dk); }
    else if (m.z <= 26) { m.pola = 1; m.jeda = m.z; }
  } else if (m.pola === 1) {
    if (tampak) { m.aba = Math.max(0.01, (1 - (d.ketuk - Math.floor(d.ketuk))) * d.spb); if (d.ketuk - Math.floor(d.ketuk) < 0.6) { m.tx = d.x; m.ty = d.y; } }
    else { m.pola = 2; m.aba = 0; m.jeda = m.z; }
  } else { m.z -= m.jeda * dk; const h = Math.min(1, 4 * dk); if (m.z > 1) { m.x += (m.tx - m.x) * h; m.y += (m.ty - m.y) * h; } }
}

function gerakMusuh(d: Dunia) {
  while (d.berikut < d.jadwal.length && d.jadwal[d.berikut]!.muncul <= d.jarak) munculkan(d, d.jadwal[d.berikut++]!);
  while (d.titipan.length && d.titipan[0]!.jarak <= d.jarak + JARAK_MUNCUL) d.pungutan.push(d.titipan.shift()!);
  const kuat = d.stage.kuat;
  for (const m of d.musuh) {
    if (adalahRintangan(m.jenis)) {
      m.z -= LAJU_MAJU * DT;
      if (Math.abs(m.z) < (m.jenis === 'tiang' || m.jenis === 'palang' ? m.r : 0.8) && selaRintangan(m, d.x, d.y) < R_KAPAL && (m.jenis !== 'laser' || laserMenyala(m, d.ketuk) === 'nyala')) lukai(d, JENIS[m.jenis].tabrak * kuat ** 0.6 * d.kapal.helm, m.jenis);
      continue;
    }
    if (m.jenis === 'puing' || m.jenis === 'ranjau') m.z -= LAJU_MAJU * DT;
    else if (m.jenis === 'tameng' || m.jenis === 'penembak' || m.jenis === 'toa') gerakJaga(d, m);
    else if (m.jenis === 'seragam') gerakSeragam(d, m);
    else if (m.jenis === 'regu') gerakRegu(d, m);
    else if (m.jenis === 'nyamuk') gerakNyamuk(d, m);
    else if (m.jenis === 'turet') {
      m.z -= LAJU_MAJU * DT;
      if (m.aba > 0) { if ((m.aba -= DT) <= 0) tembakKe(d, m.x, m.y, m.z, d.x + d.vx * 0.4, d.y + d.vy * 0.4, 62, 16 * kuat); }
      else if (m.z < 115 && m.z > 28 && (m.jeda -= DT) <= 0) { m.aba = 0.35; m.jeda = 0.75; }
    } else if (m.jenis === 'drone') {
      if (m.z > 48 && m.t === 0) m.z -= 55 * DT;
      else {
        m.t += DT;
        if (m.t > 10) { m.y += 14 * DT; m.z -= 30 * DT; }
        else {
          m.x += (jepit(d.x + Math.sin(m.t * 1.3 + m.fase) * 7, BATAS.x) - m.x) * 0.9 * DT;
          m.y += (jepit(d.y + Math.cos(m.t * 1.7 + m.fase) * 5, BATAS.y) - m.y) * 0.9 * DT;
          if (m.aba > 0) { if ((m.aba -= DT) <= 0) tembakKe(d, m.x, m.y, m.z, d.x + d.vx * 0.6, d.y + d.vy * 0.6, 46, 16 * kuat); }
          else if (d.amarah) { const k = Math.floor(d.ketuk / 2); if (k > m.jeda && k % 3 === m.urut) m.aba = 0.45; m.jeda = k; }
          else if ((m.jeda -= DT) <= 0) { m.aba = 0.45; m.jeda = 1.6; }
        }
      }
    } else if (m.jenis === 'maling') {
      if (m.t === 0 && m.z > 32) m.z -= 90 * DT;
      else if ((m.t += DT) < 1.7) { m.x += (jepit(d.x + Math.sin(m.t * 5) * 6, BATAS.x) - m.x) * 2.5 * DT; m.y += (d.y - m.y) * 2.5 * DT; }
      else {
        if (m.aba === 0) { m.aba = 1; m.curi = Math.min(30, d.serpih); d.serpih -= m.curi; catat(d, 'maling', m.x, m.y, m.z, m.curi); }
        m.z += 24 * DT; m.x += Math.sin(m.t * 4 + m.fase) * 12 * DT; m.x = jepit(m.x, BATAS.x);
      }
    } else {
      if (m.t === 0 && m.z > 58) m.z -= 60 * DT;
      else if (m.t < 1.15) {
        // Kuncinya ditahan sampai terjangannya bisa sampai pas ketukan.
        m.t = Math.min(m.t + DT, d.waktu >= m.tiba - m.z / 95 ? 2 : 1.14); m.tx = d.x; m.ty = d.y; m.aba = Math.max(0.01, m.tiba - m.z / 95 - d.waktu); m.x += (d.x - m.x) * 0.8 * DT; m.y += (d.y - m.y) * 0.8 * DT; }
      else {
        m.aba = 0; m.t += DT;
        const sisa = Math.max(DT, m.z / 95);
        if (m.z > 1) { m.x += (m.tx - m.x) / sisa * DT; m.y += (m.ty - m.y) / sisa * DT; }
        m.z -= 95 * DT;
      }
    }
    if (m.z < 1.6 && m.z > -1.6 && Math.hypot(m.x - d.x, m.y - d.y) < m.r + R_KAPAL) {
      lukai(d, JENIS[m.jenis].tabrak * kuat, m.jenis);
      if (m.jenis === 'ranjau') hancurkan(d, m);
    }
  }
}

/** Menyiapkan kalimat boss beberapa ketukan di depan. Isinya tetap, urutannya dikocok tanpa berulang. */
function isiAntrean(d: Dunia, b: Bos) {
  const a = d.antre, fase = b.def.fase[b.fase] ?? b.def.fase[1];
  a.daftar = a.daftar.filter((f) => f.akhir > d.ketuk);
  while (a.ujung < d.ketuk + 6.5) {
    let id = fase.tutup;
    if (a.sisa-- > 0) {
      if (!a.kocok.length) { a.kocok = [...fase.acak]; for (let i = a.kocok.length - 1; i > 0; i--) { const j = Math.floor(d.acak() * (i + 1)); [a.kocok[i], a.kocok[j]] = [a.kocok[j]!, a.kocok[i]!]; } }
      if (a.kocok[0] === a.akhir && a.kocok.length > 1) a.kocok.push(a.kocok.shift()!);
      id = a.akhir = a.kocok.shift()!;
    } else a.sisa = b.marah ? 2 : 3;
    const f = ambilFrasa(id), cermin = d.acak() < 0.5 ? -1 : 1;
    for (const [jenis, t, o] of f.isi) if (adalahBahaya(jenis)) d.bahaya.push(buatBahaya(d.idBaru++, jenis, a.ujung, t, o, cermin));
    a.daftar.push({ nama: f.nama, awal: a.ujung, akhir: a.ujung + lamaFrasa(f), ejek: !!f.ejek });
    a.ujung += lamaFrasa(f);
  }
}

const jarakBos = (b: Bos) => b.def.jarak ?? (b.def.radius > 5 ? 58 : 50);
function ayunkan(d: Dunia, b: Bos) {
  const h = 1.5 * DT, tenang = d.rehat ? 0.25 : 1;
  // Fobos selalu telat sedikit mengejar. Itu yang membuatnya bisa dipancing ke jalur tembak saudaranya.
  if (b.def.gerak === 'kejar') { b.x += jepit(jepit(d.x + Math.sin(d.waktu * 1.3) * 4, 13) - b.x, 9 * tenang * DT); b.y += (1.5 + Math.sin(d.waktu * 1.6) * 1.5 - b.y) * h; }
  else if (b.def.gerak === 'jauh') { b.x += (Math.sin(d.waktu * 0.35) * 11 * tenang - b.x) * h; b.y += (5 + Math.sin(d.waktu * 0.5) - b.y) * h; }
  else { b.x += (Math.sin(d.waktu * 0.7) * 8 * tenang - b.x) * h; b.y += (Math.cos(d.waktu * 0.9) * 3.5 * tenang - b.y) * h; }
  b.z += (jarakBos(b) - b.z) * 4 * DT;
}
/** Lagu baru langsung mulai dari ketukan nol, jadi semua yang sudah dijadwalkan dibuang. */
function gantiLagu(d: Dunia, lagu: IdLagu) {
  if (d.lagu === lagu) return;
  d.lagu = lagu; d.mulaiLagu = d.waktu + MULAI_LAGU; d.spb = 60 / LAGU[lagu].bpm; d.ketuk = -MULAI_LAGU / d.spb; d.slot = -9;
  d.bahaya = []; d.rehat = ''; d.tutup = -99; d.antre = { daftar: [], ujung: LAGU[lagu].bar, kocok: [], sisa: 2, akhir: '' };
  for (const m of d.musuh) if (m.jenis === 'tameng' || m.jenis === 'penembak') m.jeda = -1;
  if (d.amarah) d.amarah.mental = -99;
  catat(d, 'lagu', d.x, d.y, 0);
}
/** Salah satu dari dua boss jatuh. Yang tersisa meniru jurus saudaranya. */
function tumbangSatu(d: Dunia, b: Bos, k: Bos) {
  const jatuh = b.nyawa <= 0 ? b : k, sisa = jatuh === b ? k : b;
  catat(d, 'tumbang', jatuh.x, jatuh.y, jatuh.z, jatuh.def.radius, jatuh.def.id);
  d.bos = sisa; d.kembar = null; sisa.fase = jatuh === b ? 1 : 2; sisa.marah = true;
  const lagu = sisa.def.fase[sisa.fase]?.lagu; if (lagu) gantiLagu(d, lagu);
}

function gerakBos(d: Dunia) {
  const b = d.bos;
  if (!b) return;
  const jauh = jarakBos(b), k = d.kembar;
  if (b.keadaan === 'datang') {
    b.z += (jauh - b.z) * 2 * DT; if (k) k.z += (jarakBos(k) - k.z) * 2 * DT;
    if ((b.t -= DT) > 0) return;
    const bar = LAGU[d.lagu].bar;
    b.keadaan = 'tempur'; d.antre.ujung = Math.ceil(d.ketuk / bar) * bar; d.antre.sisa = 3;
  }
  b.keadaan = d.rehat ? 'rehat' : 'tempur'; ayunkan(d, b);
  if (k) { k.keadaan = b.keadaan; ayunkan(d, k); }
  if (!b.marah && !b.def.kembar && b.nyawa < b.def.hp / 2) {
    b.marah = true; b.fase = 1;
    catat(d, 'marah', b.x, b.y, b.z);
    // Kalimat yang belum mulai dibuang, supaya fase kedua langsung terasa.
    const a = d.antre, batas = d.ketuk + 1;
    a.ujung = Math.min(a.ujung, ...a.daftar.filter((f) => f.awal > batas).map((f) => f.awal));
    a.daftar = a.daftar.filter((f) => f.awal <= batas); d.bahaya = d.bahaya.filter((q) => q.awal <= batas);
    a.kocok = []; a.sisa = 2;
    const lagu = b.def.fase[1].lagu; if (lagu) gantiLagu(d, lagu);
  }
  for (const f of d.antre.daftar) if (f.ejek && d.ketuk >= f.awal) { f.ejek = false; tambahAmarah(d, AMARAH.ejek); catat(d, 'ejek', b.x, b.y, b.z); }
  isiAntrean(d, b);
}

/** Celah: serang saat boss berhenti. Di luar itu zirahnya menahan, kecuali yang `tembus`. */
function lukaiBos(d: Dunia, b: Bos, n: number, x: number, y: number, tembus = false) {
  const kritis = b.keadaan === 'rehat', tahan = kritis || tembus ? 1 : b.def.zirah ?? 1, resah = !kritis && d.amarah && d.amarah.tingkat !== 'Tenang' ? b.def.gelisah ?? 1 : 1, z = b.z - b.def.radius;
  if (tahan * resah < 1) catat(d, 'mental', x, y, z, 0, 'zirah');
  if (tahan === 0) return;
  const rusak = n * (kritis ? KRITIS : 1) * tahan * resah; b.nyawa -= rusak;
  d.kejadian.push({ jenis: 'kena', x, y, z, nilai: rusak, bos: b.def.id, ...(kritis ? { teks: 'kritis' } : {}) });
}
/** Tembakan ke Kompor yang toanya tertutup kembali ke penembaknya. Sedetik setelah menutup masih dianggap masuk. */
function pantulkan(d: Dunia, x: number, y: number, z: number) {
  luput(d, x, y, z);
  if (!d.bahaya.some((b) => b.jenis === 'pantul')) d.bahaya.push(buatBahaya(d.idBaru++, 'pantul', Math.ceil(d.ketuk), 2, { x: 'kamu', y: 'kamu' }));
}

/** Naik dan turun halus di kedua ujungnya, supaya dorongannya tidak menyentak. */
const halus = (q: number, lama: number) => Math.max(0, Math.min(1, q, lama - q));

function urusBahaya(d: Dunia) {
  let bx = 0, by = 0, tx = 0, ty = 0;
  const k = d.ketuk, kuat = d.bos?.def.kuat ?? d.stage.kuat ** 0.35 * d.kapal.helm;
  d.rehat = ''; d.gelap = false; d.perintah = null;
  for (const b of d.bahaya) {
    const q = k - b.t, s = SIFAT[b.jenis];
    if (q < -b.aba) continue;
    if (!b.tampil) { b.tampil = true; if (!s.aman) catat(d, 'aba', b.xs[0] ?? 0, b.ys[0] ?? 0, 0, b.id, b.jenis); }
    if (!b.terkunci) {
      const [px, py] = dalamBidang(d.x, d.y);
      b.kejarX.forEach((v, i) => { if (v) b.xs[i] = b.jenis === 'tinju' ? jalurTinju(px) : px; });
      b.kejarY.forEach((v, i) => { if (v) b.ys[i] = py; });
      if (q >= -s.kunci) { b.terkunci = true; if (b.kejarX.some(Boolean) || b.kejarY.some(Boolean)) catat(d, 'kunci', b.xs[0] ?? 0, b.ys[0] ?? 0, 0, b.id, b.jenis); }
    }
    if (q >= 0 && !b.mendarat) {
      b.mendarat = true; if (!b.balik) catat(d, 'mendarat', b.xs[0] ?? 0, b.ys[0] ?? 0, 0, b.id, b.jenis);
      const f = d.bos; if (b.jenis === 'laras' && f && d.kembar && b.xs.some((v) => Math.abs(f.x - v) < b.r + 2.4)) { lukaiBos(d, f, f.def.hp * LARAS_KAWAN, f.x, f.y, true); catat(d, 'salahTembak', f.x, f.y, f.z); }
    }
    const aktif = q >= 0 && q < b.lama;
    if (b.jenis === 'gelap') { d.gelap ||= q < b.lama; continue; }
    if (b.jenis === 'diam' || b.jenis === 'jalan') {
      if (q >= b.lama) continue;
      d.perintah = { jenis: b.jenis, sisa: Math.max(0, -q) };
      const cepat = Math.hypot(d.vx, d.vy), salah = b.jenis === 'diam' ? cepat > 3.4 : cepat < 4;
      b.salah = Math.max(0, b.salah + (aktif && q > 0.3 && salah ? 1 : -1) * DT / d.spb);
      if (b.salah > (b.jenis === 'diam' ? 0.25 : 0.6) && d.kebal <= 0) { b.salah = 0; b.sudah = true; lukai(d, s.rusak * kuat, b.jenis); }
      continue;
    }
    if (!aktif) continue;
    if (b.jenis === 'rehat') d.rehat = b.teks;
    else if (b.jenis === 'tikung') { const n = halus(q, b.lama); bx += b.f[0] * n; by += b.f[1] * n; tx -= b.f[0] * 6 * n; ty -= b.f[1] * 3 * n; }
    else if (b.jenis === 'dorong') { const n = halus(q, b.lama); tx += b.f[0] * 9 * n; ty += b.f[1] * 6 * n; }
    else if (!b.sudah && kenaBahaya(b, d.x, d.y, 0, k)) {
      // Kereta panjang: menembusnya cuma aman selama masih kebal.
      if (d.hindar > 0) { if (!menetap(b.jenis)) { b.sudah = true; aturIrama(d, 1); } }
      else if (d.kebal <= 0) { if (!menetap(b.jenis)) b.sudah = true; lukai(d, s.rusak * kuat, b.jenis === 'kereta' && d.stage.tempat === 'hutan' ? 'pohon' : b.jenis); }
    }
  }
  d.belok = [bx, by]; d.dorong = [tx, ty];
  d.bahaya = d.bahaya.filter((b) => {
    if (b.balik) {
      if (k - b.balik < 1) return true;
      const n = d.kapal.kerusakan * PANTUL * d.kapal.balik, o = d.bos, m = d.musuh.find((q) => !diam(q.jenis) && q.nyawa > 0);
      catat(d, 'pantul', b.xs[0]!, b.ys[0]!, o?.z ?? 90, n);
      if (o) lukaiBos(d, o, n, o.x, o.y, true);
      else if (m && (m.nyawa -= n) <= 0) hancurkan(d, m);
      return false;
    }
    if (k < b.t + b.lama) return true;
    if (!b.lewat) { b.lewat = true; if (!SIFAT[b.jenis].aman && !b.sudah) aturIrama(d, 0.7); }
    return k < b.t + b.lama + 1;
  });
}

function panduPeluru(d: Dunia, p: Peluru) {
  const b = d.bos && d.bos.keadaan !== 'datang' ? d.bos : null;
  let sasar: { x: number; y: number; z: number } | null = b && b.z > p.z ? b : null, dekat = Infinity;
  if (b && d.kembar && Math.hypot(d.kembar.x - p.x, d.kembar.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y)) sasar = d.kembar;
  for (const m of d.musuh) if (m.nyawa > 0 && m.z > p.z + 2 && !adalahRintangan(m.jenis) && m.jenis !== 'puing') { const j = Math.hypot(m.x - p.x, m.y - p.y, m.z - p.z); if (j < dekat) { dekat = j; if (!b) sasar = m; } }
  if (!sasar) return;
  const t = Math.max(0.05, (sasar.z - p.z) / p.vz), h = 1 - Math.exp(-9 * DT);
  p.vx += ((sasar.x - p.x) / t - p.vx) * h; p.vy += ((sasar.y - p.y) / t - p.vy) * h;
}

function gerakPeluru(d: Dunia) {
  for (const p of d.peluru) {
    const zLama = p.z;
    if (p.pandu) panduPeluru(d, p);
    p.x += p.vx * DT; p.y += p.vy * DT; p.z += p.vz * DT;
    if (!p.kawan) {
      if (zLama > -0.9 && p.z < 0.9 && Math.hypot(p.x - d.x, p.y - d.y) < p.r + R_KAPAL * 0.8) {
        if (d.kebal <= 0) p.r = 0;
        lukai(d, p.rusak, 'peluru');
      }
      continue;
    }
    const b = d.bos;
    if (b && b.keadaan !== 'datang') {
      let kena = false;
      for (const [o, id] of [[b, 0], [d.kembar, -1]] as const) if (o && p.r > 0 && !p.lewat?.includes(id) && p.z >= o.z - o.def.radius && zLama <= o.z + o.def.radius && Math.hypot(p.x - o.x, p.y - o.y) < o.def.radius) {
        kena = true;
        if (p.rupa !== 'balas' && p.rupa !== 'paket' && o.def.zirah === 0 && !d.rehat && d.ketuk - d.tutup > 1) { p.r = 0; pantulkan(d, p.x, p.y, o.z - o.def.radius); continue; }
        if (p.lewat) p.lewat.push(id); else p.r = 0;
        if (p.rupa !== 'paket' && p.rupa !== 'balas') isiKilat(d, 0.55 * p.rusak / d.kapal.kerusakan);
        lukaiBos(d, o, p.rusak, p.x, p.y, p.rupa === 'balas' || o.def.zirah === 0);
      }
      if (kena) continue;
    }
    for (const h of d.bahaya) {
      if (!bisaDitembak(d, h)) continue;
      const z = zLempar(h, d.ketuk, b?.z ?? 90);
      if (p.z >= z - h.r && zLama <= z + h.r + 1.5 && Math.hypot(p.x - h.xs[0]!, p.y - h.ys[0]!) < h.r + p.r) { p.r = 0; h.balik = d.ketuk; aturIrama(d, 1); catat(d, 'balik', p.x, p.y, z, h.id); break; }
    }
    if (p.r <= 0) continue;
    for (const m of d.musuh) {
      if (adalahRintangan(m.jenis)) {
        if (p.rupa !== 'paket' && m.jenis !== 'laser' && p.z >= m.z && zLama < m.z + 1 && selaRintangan(m, p.x, p.y) < p.r) { p.r = 0; catat(d, 'mental', p.x, p.y, m.z, 0); break; }
        continue;
      }
      if (m.nyawa > 0 && !p.lewat?.includes(m.id) && p.z >= m.z - m.r && zLama <= m.z + m.r && Math.hypot(p.x - m.x, p.y - m.y) < m.r + p.r) {
        if (m.jenis === 'seragam' && !seragamTampak(m, d.ketuk)) continue;
        if (m.jenis === 'tameng' && !tamengTurun(d.ketuk) && p.rupa !== 'paket' && p.rupa !== 'balas') { p.r = 0; luput(d, p.x, p.y, m.z - m.r); break; }
        const lemah = !!d.amarah && terbuka(m, d.ketuk), rusak = p.rusak * (lemah ? LEMAH : 1);
        m.nyawa -= rusak; if (p.lewat) p.lewat.push(m.id); else p.r = 0;
        catat(d, 'kena', p.x, p.y, m.z, rusak, lemah ? 'kritis' : undefined);
        if (m.nyawa <= 0) hancurkan(d, m);
        if (!p.lewat) break;
      }
    }
  }
  d.peluru = d.peluru.filter((p) => p.r > 0 && p.z > -8 && p.z < (p.jangkau ?? JARAK_MUNCUL));
  d.musuh = d.musuh.filter((m) => m.nyawa > 0 && m.z > -14 && m.z < JARAK_DIAM + 60 && m.y < 40 && !(m.jenis === 'maling' && m.t > 1.7 && m.z > 130));
}

function gerakPungutan(d: Dunia) {
  d.pungutan = d.pungutan.filter((p) => {
    p.z -= LAJU_MAJU * DT;
    const jauh = Math.hypot(p.x - d.x, p.y - d.y), tetap = p.jenis === 'surat' || p.jenis === 'antar', jangkau = p.jenis === 'bangkai' ? 7 : d.kapal.magnet;
    if (!tetap && p.z < 22 && jauh < jangkau) { const t = 1 - Math.exp(-9 * DT); p.x += (d.x - p.x) * t; p.y += (d.y - p.y) * t; }
    if (p.z < 1.5 && jauh < (p.jenis === 'antar' ? 4.6 : p.jenis === 'surat' ? 3.4 : 2.6)) {
      d.serpih += p.serpih;
      catat(d, p.jenis === 'serpih' ? 'pungut' : p.jenis, p.x, p.y, 0, p.serpih, p.teks);
      return false;
    }
    return p.z > -6;
  });
}

/** Maju satu langkah (1/60 detik). Pemanggil mengosongkan `kejadian` setelah membacanya. */
export function langkah(d: Dunia, m: Masukan): void {
  if (d.hasil !== 'jalan') return;
  d.waktu += DT;
  d.ketuk = (d.waktu - d.mulaiLagu) / d.spb;
  if (d.rehat) d.tutup = d.ketuk;
  const badai = d.bahaya.find((b) => b.jenis === 'badai' && d.ketuk >= b.t && d.ketuk < b.t + b.lama), kabar = urusAmarah(d, m.tembak && !d.lelah, badai ? kenaBahaya(badai, d.x, d.y, 0, d.ketuk) : null);
  if (kabar) catat(d, kabar, d.x, d.y, 0);
  gerakKapal(d, m);
  d.jarak = Math.min(d.stage.panjang, d.jarak + LAJU_MAJU * DT);
  gerakMusuh(d);
  urusBahaya(d);
  gerakBos(d);
  gerakPeluru(d);
  gerakPungutan(d);
  if (d.nyawa <= 0) return;

  const b = d.bos;
  if (b) {
    if (d.prolog && b.marah) { d.hasil = 'menang'; return; } // di prolog Purnama berhenti bermain-main di sini
    const k = d.kembar;
    if (k && (b.nyawa <= 0) !== (k.nyawa <= 0)) tumbangSatu(d, b, k);
    else if (b.nyawa <= 0) { d.serpih += b.def.serpih; catat(d, 'hancur', b.x, b.y, b.z, b.def.radius, 'bos'); d.bos = d.kembar = null; d.hasil = 'menang'; }
  } else if (d.jarak >= d.stage.panjang) {
    const def = d.stage.bos;
    if (!def) d.hasil = 'menang';
    else if (d.musuh.length === 0) {
      gantiLagu(d, def.lagu);
      d.bahaya = [];
      d.bos = { def, x: 0, y: 0, z: 150, nyawa: def.hp, keadaan: 'datang', t: 2.6, marah: false, fase: 0 };
      if (def.kembar) { const { kembar, ...sama } = def; d.kembar = { ...d.bos, def: { ...sama, ...kembar }, x: 9, y: 4, z: 175, nyawa: kembar.hp }; d.bos.x = -7; }
      catat(d, 'datang', 0, 0, 150);
    }
  }
}
