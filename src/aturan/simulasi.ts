// Satu stage terbang. Murni aturan: tidak tahu soal layar, suara, atau browser.
// Koordinat z relatif terhadap kapal: kapal selalu di z = 0, makin besar makin jauh di depan.
import type { DefBos, DefStage, JenisMusuh, JenisRintangan, JenisSerangan } from '../data/tipe.ts';
import { buatAcak } from './acak.ts';
import type { Kapal } from './kapal.ts';

export const DT = 1 / 60;
export const BATAS = { x: 16, y: 9 };
export const LAJU_MAJU = 40;
export const JARAK_MUNCUL = 170;
/** Benda diam muncul lebih jauh, supaya sudah terlihat lama sebelum sampai. */
const JARAK_DIAM = 260;
const R_KAPAL = 0.9;
/** Tanda di layar memakai angka yang sama dengan area kena, supaya tidak pernah menipu pemain. */
export const JARI_CELAH = 3.4;
export const JARI_BATU = 3.6;
export const jariTerjang = (b: DefBos) => b.radius + R_KAPAL;
export const TEBAL_SAPU = 0.7;
const R_CINCIN = 0.95;
const LAJU_PELURU = 150;
const JEDA_TEMBAK = 0.16;
const BIAYA_TEMBAK = 4;
export const LAMA_HINDAR = 0.28;
const LAMA_PULIH = 0.6;
const NYAWA_PER_SEL = 45;
const LAMA_SAPU = 1.5;
/** Irama laser: mati, berkedip, lalu menyala. */
const LASER = { putaran: 2, mulai: 1, aba: 0.4 };

export interface Masukan { x: number; y: number; tembak: boolean; hindar: boolean; pulih: boolean; kilat: boolean }
export const DIAM: Masukan = { x: 0, y: 0, tembak: false, hindar: false, pulih: false, kilat: false };

export interface Musuh {
  id: number; jenis: JenisMusuh; x: number; y: number; z: number; r: number; nyawa: number;
  /** Umur sejak posisi tempur. */ t: number; jeda: number; fase: number;
  /** Sisa aba-aba sebelum menyerang. */ aba: number; tx: number; ty: number;
  /** Barisan nyamuk: bentuk, urutan, dan jumlah. */ pola: number; urut: number; dari: number;
  /** Serpih yang dibawa kabur maling. */ curi: number;
}
export interface Peluru { x: number; y: number; z: number; vx: number; vy: number; vz: number; r: number; rusak: number; kawan: boolean; /** Paket Kilat mengejar sasaran. */ pandu?: boolean }
export interface Pungutan { jenis: 'serpih' | 'bangkai' | 'surat' | 'antar'; x: number; y: number; z: number; serpih: number; teks?: string }
export interface Bos {
  def: DefBos; x: number; y: number; z: number; nyawa: number;
  keadaan: 'datang' | 'jeda' | 'aba' | 'serang' | 'pulih'; t: number; serangan: JenisSerangan; urut: number;
  /** Titik incaran. Untuk sapu: tx = garis yang bergerak, ty = arahnya. */ tx: number; ty: number; sisa: number; marah: boolean;
  /** Sapu bergerak naik-turun (true) atau kiri-kanan. */ datar: boolean;
}
export type JenisKejadian = 'tembak' | 'kena' | 'mental' | 'terluka' | 'hancur' | 'ledak' | 'pungut' | 'bangkai' | 'surat' | 'antar' | 'hindar' | 'tepat' | 'pulih' | 'lelah' | 'marah' | 'maling' | 'kilat' | 'jatuh' | 'aba' | 'datang';
export interface Kejadian { jenis: JenisKejadian; x: number; y: number; z: number; nilai: number; teks?: string }

interface Jadwal { jenis: JenisMusuh; jarak: number; x: number; y: number }
export interface Dunia {
  stage: DefStage; kapal: Kapal; acak: () => number; waktu: number; jarak: number;
  x: number; y: number; vx: number; vy: number; nyawa: number; tenaga: number; sel: number; lelah: boolean;
  jedaPulihTenaga: number; jedaTembak: number; hindar: number; hx: number; hy: number; kebal: number; memulihkan: number;
  /** Isi Paket Kilat, 0 sampai 100. */ kilat: number; antreKilat: number; jedaKilat: number; angin: number;
  musuh: Musuh[]; peluru: Peluru[]; pungutan: Pungutan[]; bos: Bos | null;
  /** Tempat jatuh batu dari jurus hujan. */ tanda: { x: number; y: number; t: number }[];
  jadwal: Jadwal[]; berikut: number; titipan: (Pungutan & { jarak: number })[];
  serpih: number; hasil: 'jalan' | 'menang' | 'kalah'; kejadian: Kejadian[]; idBaru: number; prolog: boolean;
}

const JENIS: Record<JenisMusuh, { nyawa: number; r: number; serpih: number; tabrak: number; tenaga: number }> = {
  puing: { nyawa: 20, r: 1.8, serpih: 3, tabrak: 18, tenaga: 2 },
  drone: { nyawa: 40, r: 1.5, serpih: 12, tabrak: 20, tenaga: 8 },
  turet: { nyawa: 50, r: 1.9, serpih: 14, tabrak: 20, tenaga: 8 },
  penyergap: { nyawa: 30, r: 1.4, serpih: 13, tabrak: 28, tenaga: 8 },
  nyamuk: { nyawa: 8, r: 1, serpih: 2, tabrak: 10, tenaga: 5 },
  maling: { nyawa: 45, r: 1.4, serpih: 20, tabrak: 8, tenaga: 10 },
  ranjau: { nyawa: 8, r: 1.5, serpih: 4, tabrak: 26, tenaga: 0 },
  tiang: { nyawa: Infinity, r: 2.1, serpih: 0, tabrak: 18, tenaga: 0 },
  palang: { nyawa: Infinity, r: 1.3, serpih: 0, tabrak: 18, tenaga: 0 },
  pintu: { nyawa: Infinity, r: 4.8, serpih: 0, tabrak: 20, tenaga: 0 },
  laser: { nyawa: Infinity, r: 0.5, serpih: 0, tabrak: 16, tenaga: 0 },
};
const RINTANGAN: readonly JenisMusuh[] = ['tiang', 'palang', 'pintu', 'laser'] satisfies JenisRintangan[];
export const adalahRintangan = (j: JenisMusuh) => RINTANGAN.includes(j);

/** Laser menyala pada umur t? Dipakai aturan, tampilan, dan bot. */
export function laserMenyala(m: Pick<Musuh, 'fase'>, waktu: number): 'mati' | 'aba' | 'nyala' {
  const f = (waktu + m.fase) % LASER.putaran;
  return f >= LASER.mulai ? 'nyala' : f >= LASER.mulai - LASER.aba ? 'aba' : 'mati';
}
/** Jarak dari titik ke badan rintangan. Nol atau kurang berarti kena. */
export function selaRintangan(m: Pick<Musuh, 'jenis' | 'x' | 'y' | 'r' | 'pola'>, x: number, y: number): number {
  if (m.jenis === 'tiang') return Math.abs(x - m.x) - m.r;
  if (m.jenis === 'palang') return Math.abs(y - m.y) - m.r;
  if (m.jenis === 'pintu') return m.r - Math.hypot(x - m.x, y - m.y);
  return (m.pola ? Math.abs(x - m.x) : Math.abs(y - m.y)) - m.r;
}

const munculDari = (j: JenisMusuh) => adalahRintangan(j) || j === 'puing' || j === 'ranjau' ? JARAK_DIAM : JARAK_MUNCUL;
export function susunJadwal(st: DefStage): Jadwal[] {
  const acak = buatAcak(st.benih), hasil: Jadwal[] = [], rintangan: JenisMusuh[] = [];
  for (const [jenis, n] of Object.entries(st.isi) as [JenisMusuh, number][]) {
    if (adalahRintangan(jenis)) { for (let i = 0; i < n; i++) rintangan.push(jenis); continue; }
    const lebar = (st.panjang - 260) / n;
    for (let i = 0; i < n; i++) hasil.push({
      jenis, jarak: 200 + lebar * (i + acak()),
      x: (acak() * 2 - 1) * BATAS.x * 0.9, y: (acak() * 2 - 1) * BATAS.y * 0.9,
    });
  }
  // Rintangan berbagi satu antrean berjarak rata, jadi tidak pernah menumpuk jadi tembok yang mustahil dilewati.
  for (let i = rintangan.length - 1; i > 0; i--) { const j = Math.floor(acak() * (i + 1)); [rintangan[i], rintangan[j]] = [rintangan[j]!, rintangan[i]!]; }
  rintangan.forEach((jenis, i) => hasil.push({
    jenis, jarak: 230 + (st.panjang - 300) / rintangan.length * (i + acak() * 0.35),
    x: (acak() * 2 - 1) * (jenis === 'pintu' ? 9 : 13), y: (acak() * 2 - 1) * (jenis === 'pintu' ? 4 : 6.5),
  }));
  return hasil.sort((a, b) => a.jarak - munculDari(a.jenis) - b.jarak + munculDari(b.jenis));
}

export interface OpsiDunia { bangkai?: { jarak: number; serpih: number } | null; prolog?: boolean; benih?: number; /** Surat Telat sudah pernah diambil. */ tanpaSurat?: boolean }
export function buatDunia(stage: DefStage, kapal: Kapal, opsi: OpsiDunia = {}): Dunia {
  const titipan: Dunia['titipan'] = [];
  // Bangkai ditaruh minimal 200 di depan titik mulai dan sebelum garis akhir, supaya selalu bisa diambil.
  if (opsi.bangkai) titipan.push({ jenis: 'bangkai', x: 0, y: 0, z: JARAK_MUNCUL, serpih: opsi.bangkai.serpih, jarak: Math.min(Math.max(opsi.bangkai.jarak, 200), Math.max(200, stage.panjang - 60)) });
  if (stage.surat && !opsi.tanpaSurat) titipan.push({ jenis: 'surat', x: stage.surat.x, y: stage.surat.y, z: JARAK_MUNCUL, serpih: 0, jarak: stage.surat.jarak });
  for (const a of stage.antar ?? []) titipan.push({ jenis: 'antar', x: a.x, y: a.y, z: JARAK_MUNCUL, serpih: 12, teks: a.teks, jarak: a.jarak });
  return {
    stage, kapal, acak: buatAcak(opsi.benih ?? stage.benih + 1000), waktu: 0, jarak: 0,
    x: 0, y: 0, vx: 0, vy: 0, nyawa: kapal.nyawaMaks, tenaga: kapal.tenagaMaks, sel: kapal.sel, lelah: false,
    jedaPulihTenaga: 0, jedaTembak: 0, hindar: 0, hx: 0, hy: 0, kebal: 0, memulihkan: 0,
    kilat: 0, antreKilat: 0, jedaKilat: 0, angin: 0,
    musuh: [], peluru: [], pungutan: [], bos: null, tanda: [], jadwal: susunJadwal(stage), berikut: 0,
    titipan: titipan.sort((a, b) => a.jarak - b.jarak),
    serpih: 0, hasil: 'jalan', kejadian: [], idBaru: 1, prolog: opsi.prolog ?? false,
  };
}

const jepit = (v: number, m: number) => Math.max(-m, Math.min(m, v));
const catat = (d: Dunia, jenis: JenisKejadian, x: number, y: number, z: number, nilai = 0, teks?: string) => { d.kejadian.push(teks === undefined ? { jenis, x, y, z, nilai } : { jenis, x, y, z, nilai, teks }); };
const isiKilat = (d: Dunia, n: number) => { d.kilat = Math.min(100, d.kilat + n * d.kapal.isiKilat); };

function lukai(d: Dunia, rusak: number) {
  if (d.kebal > 0 || d.hasil !== 'jalan') return;
  d.nyawa -= rusak * d.kapal.tahan;
  d.kebal = 0.7;
  d.memulihkan = 0;
  catat(d, 'terluka', d.x, d.y, 0, rusak);
  if (d.nyawa <= 0) { d.nyawa = 0; d.hasil = 'kalah'; }
}

/** Peluru musuh dari titik asal menuju titik di bidang kapal. */
function tembakKe(d: Dunia, x: number, y: number, z: number, tx: number, ty: number, laju: number, rusak: number, r = 0.55) {
  const j = Math.hypot(tx - x, ty - y, z) || 1;
  d.peluru.push({ x, y, z, vx: (tx - x) / j * laju, vy: (ty - y) / j * laju, vz: -z / j * laju, r, rusak, kawan: false });
}

/** Ada serangan yang nyaris kena? Menghindar tepat di saat ini diberi hadiah. */
function nyarisKena(d: Dunia): boolean {
  const lebar = 0.22 * d.kapal.tepat, b = d.bos;
  if (d.peluru.some((p) => { if (p.kawan || p.z <= 0) return false; const t = -p.z / p.vz; return t < lebar && Math.hypot(p.x + p.vx * t - d.x, p.y + p.vy * t - d.y) < p.r + R_KAPAL + 0.6; })) return true;
  if (d.musuh.some((m) => m.jenis === 'penyergap' && m.t > 1.15 && m.z > 0 && m.z < 95 * lebar && Math.hypot(m.x - d.x, m.y - d.y) < m.r + 2)) return true;
  if (d.tanda.some((t) => t.t < lebar && Math.hypot(t.x - d.x, t.y - d.y) < JARI_BATU + R_KAPAL)) return true;
  if (!b || b.keadaan !== 'serang') return false;
  if (b.serangan === 'terjang') return b.t < lebar + 0.05 && Math.hypot(b.tx - d.x, b.ty - d.y) < jariTerjang(b.def);
  return b.serangan === 'sapu' && Math.abs(b.tx - (b.datar ? d.y : d.x)) < 14 * lebar + TEBAL_SAPU;
}

function gerakKapal(d: Dunia, m: Masukan) {
  const k = d.kapal, panjang = Math.hypot(m.x, m.y), ax = panjang > 1 ? m.x / panjang : m.x, ay = panjang > 1 ? m.y / panjang : m.y;
  d.kebal = Math.max(0, d.kebal - DT);
  d.jedaTembak -= DT;
  if (d.tenaga > 25) d.lelah = false;

  if (m.hindar && d.hindar <= 0 && !d.lelah && d.memulihkan <= 0) {
    const tepat = d.kebal <= 0 && nyarisKena(d);
    if (tepat) { isiKilat(d, 22); catat(d, 'tepat', d.x, d.y, 0); }
    else { d.tenaga -= k.biayaHindar; d.jedaPulihTenaga = 0.45; }
    d.hindar = LAMA_HINDAR;
    d.kebal = Math.max(d.kebal, k.kebal + (tepat ? 0.12 : 0));
    [d.hx, d.hy] = panjang > 0.1 ? [ax / Math.min(1, panjang), ay / Math.min(1, panjang)] : [d.x > 0 ? -1 : 1, 0];
    if (k.sapu) d.peluru = d.peluru.filter((p) => p.kawan || Math.hypot(p.x - d.x, p.y - d.y, p.z) > 14);
    catat(d, 'hindar', d.x, d.y, 0);
  }
  if (m.pulih && d.sel > 0 && d.memulihkan <= 0 && d.hindar <= 0 && d.nyawa < k.nyawaMaks) {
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
  d.x = jepit(d.x + (d.vx + d.angin) * DT, BATAS.x);
  d.y = jepit(d.y + d.vy * DT, BATAS.y);

  if (m.tembak && d.jedaTembak <= 0 && !d.lelah && d.memulihkan <= 0 && d.hindar <= 0) {
    d.jedaTembak = JEDA_TEMBAK;
    d.tenaga -= BIAYA_TEMBAK;
    d.jedaPulihTenaga = 0.35;
    tembak(d);
  }
  if (m.kilat && d.kilat >= 100) { d.kilat = 0; d.antreKilat = 8; d.jedaKilat = 0; catat(d, 'kilat', d.x, d.y, 0); }
  if (d.antreKilat > 0 && (d.jedaKilat -= DT) <= 0) {
    const a = d.antreKilat-- / 8 * Math.PI * 2;
    d.jedaKilat = 0.06;
    d.peluru.push({ x: d.x, y: d.y, z: 1, vx: Math.cos(a) * 45, vy: Math.sin(a) * 45, vz: 95, r: 0.8, rusak: k.kerusakan * 2.2, kawan: true, pandu: true });
  }
  if (d.tenaga <= 0) { d.tenaga = 0; if (!d.lelah) { d.lelah = true; catat(d, 'lelah', d.x, d.y, 0); } }
  if ((d.jedaPulihTenaga -= DT) <= 0) d.tenaga = Math.min(k.tenagaMaks, d.tenaga + k.pulihTenaga * DT);
}

/** Sasaran bantuan bidik: yang paling dekat ke garis lurus di depan kapal. */
export function sasaran(d: Dunia): { x: number; y: number; z: number } | null {
  let pilih: { x: number; y: number; z: number } | null = null, terbaik = d.kapal.bidik;
  const coba = (o: { x: number; y: number; z: number }, r: number) => {
    const sela = Math.max(0, Math.hypot(o.x - d.x, o.y - d.y) - r);
    if (o.z > 6 && o.z < 120 && sela < terbaik) { terbaik = sela; pilih = o; }
  };
  if (d.bos) coba(d.bos, d.bos.def.radius);
  // Musuh yang menyerang didahulukan; benda diam hanya kalau tidak ada yang lain.
  const diam = (m: Musuh) => m.jenis === 'puing' || m.jenis === 'ranjau';
  for (const m of d.musuh) if (!diam(m) && !adalahRintangan(m.jenis)) coba(m, m.r);
  if (!pilih) for (const m of d.musuh) if (diam(m)) coba(m, m.r);
  return pilih;
}

function tembak(d: Dunia) {
  const s = sasaran(d);
  let vx = 0, vy = 0;
  if (s) { const t = s.z / LAJU_PELURU; vx = (s.x - d.x) / t; vy = (s.y - d.y) / t; }
  d.peluru.push({ x: d.x, y: d.y, z: 1.5, vx, vy, vz: LAJU_PELURU, r: 0.4, rusak: d.kapal.kerusakan, kawan: true });
  catat(d, 'tembak', d.x, d.y, 1.5);
}

function hancurkan(d: Dunia, m: Musuh) {
  const def = JENIS[m.jenis];
  m.nyawa = 0;
  catat(d, 'hancur', m.x, m.y, m.z, m.r, m.jenis);
  d.pungutan.push({ jenis: 'serpih', x: m.x, y: m.y, z: m.z, serpih: def.serpih + m.curi });
  d.tenaga = Math.min(d.kapal.tenagaMaks, d.tenaga + def.tenaga);
  if (m.jenis !== 'puing') {
    d.nyawa = Math.min(d.kapal.nyawaMaks, d.nyawa + d.kapal.serap * (m.jenis === 'nyamuk' ? 0.25 : 1));
    isiKilat(d, m.jenis === 'nyamuk' ? 2 : 6);
  }
  if (m.jenis !== 'ranjau') return;
  catat(d, 'ledak', m.x, m.y, m.z, 10);
  for (const n of d.musuh) if (n.nyawa > 0 && !adalahRintangan(n.jenis) && Math.hypot(n.x - m.x, n.y - m.y, n.z - m.z) < 11) { n.nyawa -= 60; if (n.nyawa <= 0) hancurkan(d, n); }
  if (m.z < 7 && Math.hypot(m.x - d.x, m.y - d.y) < 6) lukai(d, 14 * d.stage.kuat);
}

function munculkan(d: Dunia, j: Jadwal) {
  const def = JENIS[j.jenis], dasar = { jenis: j.jenis, x: j.x, y: j.y, z: Math.min(munculDari(j.jenis), j.jarak - d.jarak), r: j.jenis === 'puing' ? 1.2 + d.acak() * 1.6 : def.r, nyawa: def.nyawa, t: 0, aba: 0, curi: 0, urut: 0, dari: 1 };
  const pola = j.jenis === 'nyamuk' ? Math.floor(d.acak() * 3) : j.jenis === 'laser' && d.acak() < 0.5 ? 1 : 0;
  const fase = d.acak() * 6.28, n = j.jenis === 'nyamuk' ? 6 + Math.floor(d.acak() * 3) : 1;
  for (let i = 0; i < n; i++) d.musuh.push({ ...dasar, id: d.idBaru++, jeda: 1 + d.acak(), fase, pola, tx: j.x * 0.6, ty: j.y * 0.5, urut: i, dari: n, z: JARAK_MUNCUL + (pola === 1 && n > 1 ? i * 3 : 0) });
}

function gerakNyamuk(d: Dunia, m: Musuh) {
  const TAHAN = 3.4;
  if (m.t === 0 && m.z > 62) m.z -= 75 * DT;
  else {
    m.t += DT;
    if (m.t < TAHAN + 0.4) { m.tx += (d.x - m.tx) * 0.5 * DT; m.ty += (d.y - m.ty) * 0.5 * DT; }
    if (m.t > TAHAN) m.z -= 66 * DT;
    m.aba = m.t > TAHAN - 0.6 && m.t < TAHAN ? TAHAN - m.t : 0;
  }
  const a = d.waktu + m.fase, i = m.urut - (m.dari - 1) / 2;
  let ox = i * 2.7, oy = 2 - Math.abs(i) * 1.3;
  if (m.pola === 1) { ox = Math.sin(a * 2 + m.urut * 0.7) * 6.5; oy = Math.cos(a * 1.5 + m.urut * 0.5) * 3; }
  else if (m.pola === 2) { const s = m.urut / m.dari * Math.PI * 2 + a * 1.6; ox = Math.cos(s) * 5; oy = Math.sin(s) * 4; }
  const h = 1 - Math.exp(-6 * DT);
  m.x += (jepit(m.tx + ox, BATAS.x) - m.x) * h; m.y += (jepit(m.ty + oy, BATAS.y) - m.y) * h;
}

function gerakMusuh(d: Dunia) {
  while (d.berikut < d.jadwal.length && d.jadwal[d.berikut]!.jarak <= d.jarak + munculDari(d.jadwal[d.berikut]!.jenis)) munculkan(d, d.jadwal[d.berikut++]!);
  while (d.titipan.length && d.titipan[0]!.jarak <= d.jarak + JARAK_MUNCUL) d.pungutan.push(d.titipan.shift()!);
  const kuat = d.stage.kuat;
  for (const m of d.musuh) {
    if (adalahRintangan(m.jenis)) {
      m.z -= LAJU_MAJU * DT;
      if (Math.abs(m.z) < (m.jenis === 'tiang' || m.jenis === 'palang' ? m.r : 0.8) && selaRintangan(m, d.x, d.y) < R_KAPAL && (m.jenis !== 'laser' || laserMenyala(m, d.waktu) === 'nyala')) lukai(d, JENIS[m.jenis].tabrak * kuat ** 0.6 * d.kapal.helm);
      continue;
    }
    if (m.jenis === 'puing' || m.jenis === 'ranjau') m.z -= LAJU_MAJU * DT;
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
      else if ((m.t += DT) < 1.15) { m.tx = d.x; m.ty = d.y; m.aba = 1.15 - m.t; m.x += (d.x - m.x) * 0.8 * DT; m.y += (d.y - m.y) * 0.8 * DT; }
      else {
        m.aba = 0;
        const sisa = Math.max(DT, m.z / 95);
        if (m.z > 1) { m.x += (m.tx - m.x) / sisa * DT; m.y += (m.ty - m.y) / sisa * DT; }
        m.z -= 95 * DT;
      }
    }
    if (m.z < 1.6 && m.z > -1.6 && Math.hypot(m.x - d.x, m.y - d.y) < m.r + R_KAPAL) {
      lukai(d, JENIS[m.jenis].tabrak * kuat);
      if (m.jenis === 'ranjau') hancurkan(d, m);
    }
  }
}

function mulaiJurus(d: Dunia, b: Bos, cepat: number) {
  const daftar = b.marah ? [...b.def.serangan, ...b.def.tambahMarah ?? []] : b.def.serangan;
  b.serangan = daftar[b.urut++ % daftar.length]!;
  b.keadaan = 'aba';
  b.t = (b.serangan === 'kipas' ? 0.65 : b.serangan === 'hujan' ? 0.7 : 0.95) * cepat;
  b.tx = jepit(d.x, 12); b.ty = jepit(d.y, 5.5);
  // Celah cincin tidak pernah tepat di tempat pemain, tapi selalu terjangkau.
  if (b.serangan === 'cincin') { b.tx = jepit(d.x + (d.x > 0 ? -1 : 1) * (6 + d.acak() * 4), 13); b.ty = jepit((d.acak() * 2 - 1) * 6, 6); }
  // Sapuan mulai dari sisi yang jauh, supaya ada waktu bersiap menembusnya.
  if (b.serangan === 'sapu') { b.datar = d.acak() < 0.6; const sisi = (b.datar ? d.y : d.x) > 0 ? -1 : 1; b.tx = sisi * (b.datar ? BATAS.y + 2 : BATAS.x + 2); b.ty = -sisi; }
  catat(d, 'aba', b.x, b.y, b.z, 0, b.serangan);
}

function gerakBos(d: Dunia) {
  const b = d.bos;
  if (!b) return;
  const def = b.def, cepat = b.marah ? 0.72 : 1;
  b.t -= DT;
  const jauh = def.radius > 5 ? 58 : 50;
  if (b.keadaan === 'datang') {
    b.z += (jauh - b.z) * 2 * DT;
    if (b.t <= 0) { b.keadaan = 'jeda'; b.t = 0.6; }
  } else if (b.keadaan === 'jeda') {
    b.x += (Math.sin(d.waktu * 0.7) * 8 - b.x) * 1.5 * DT; b.y += (Math.cos(d.waktu * 0.9) * 3.5 - b.y) * 1.5 * DT; b.z += (jauh - b.z) * 4 * DT;
    if (b.t <= 0) mulaiJurus(d, b, cepat);
  } else if (b.keadaan === 'aba') {
    if (b.serangan === 'terjang' && b.t > 0.22) { b.tx = d.x; b.ty = d.y; }
    if (b.t <= 0) {
      b.keadaan = 'serang';
      b.sisa = { kipas: b.marah ? 5 : 3, cincin: b.marah ? 2 : 1, terjang: 1, sapu: 1, hujan: b.marah ? 9 : 6 }[b.serangan];
      b.t = b.serangan === 'terjang' ? 0.34 : b.serangan === 'sapu' ? LAMA_SAPU : 0;
    }
  } else if (b.keadaan === 'serang') {
    if (b.serangan === 'terjang') {
      const n = Math.max(DT, b.t);
      b.x += (b.tx - b.x) / n * DT; b.y += (b.ty - b.y) / n * DT; b.z += (1 - b.z) / n * DT;
      if (b.t <= 0) {
        if (Math.hypot(b.x - d.x, b.y - d.y) < jariTerjang(def)) lukai(d, 52 * def.kuat);
        b.keadaan = 'pulih'; b.t = 1.7 * cepat;
      }
    } else if (b.serangan === 'sapu') {
      b.tx += b.ty * (b.datar ? BATAS.y + 2 : BATAS.x + 2) * 2 / LAMA_SAPU * DT;
      if (Math.abs(b.tx - (b.datar ? d.y : d.x)) < TEBAL_SAPU + R_KAPAL * 0.6) lukai(d, 34 * def.kuat);
      if (b.t <= 0) { b.keadaan = 'pulih'; b.t = 1.2 * cepat; }
    } else if (b.t <= 0) {
      if (b.serangan === 'kipas') {
        for (let i = -2; i <= 2; i++) tembakKe(d, b.x, b.y, b.z, d.x + d.vx * 0.45 + i * 4.5, d.y + d.vy * 0.45 + (b.sisa % 2 ? 0 : i * 2.2), 60, 30 * def.kuat, 0.9);
        b.t = 0.42;
      } else if (b.serangan === 'hujan') {
        const ke = b.sisa % 2 ? 0 : 7;
        d.tanda.push({ x: jepit(d.x + d.vx * 0.25 + (d.acak() * 2 - 1) * ke, BATAS.x), y: jepit(d.y + d.vy * 0.25 + (d.acak() * 2 - 1) * ke, BATAS.y), t: 0.95 });
        b.t = 0.34 * cepat;
      } else {
        for (let x = -16; x <= 16; x += 3.2) for (let y = -9; y <= 9; y += 3) {
          if (Math.hypot(x - b.tx, y - b.ty) > JARI_CELAH + R_CINCIN + R_KAPAL * 0.8) d.peluru.push({ x, y, z: b.z, vx: 0, vy: 0, vz: -36, r: R_CINCIN, rusak: 36 * def.kuat, kawan: false });
        }
        b.tx = jepit(-b.tx * 0.6, 13);
        b.t = 0.95;
      }
      if (--b.sisa <= 0) { b.keadaan = 'pulih'; b.t = (b.serangan === 'kipas' ? 0.9 : 1.5) * cepat; }
    }
  } else {
    b.z += (jauh - b.z) * 2.4 * DT;
    if (b.t <= 0) { b.keadaan = 'jeda'; b.t = 0.5 * cepat; }
  }
}

function gerakTanda(d: Dunia) {
  if (!d.tanda.length) return;
  const kuat = d.bos?.def.kuat ?? d.stage.bos?.kuat ?? 1;
  d.tanda = d.tanda.filter((t) => {
    if ((t.t -= DT) > 0) return true;
    catat(d, 'jatuh', t.x, t.y, 0, JARI_BATU);
    if (Math.hypot(t.x - d.x, t.y - d.y) < JARI_BATU + R_KAPAL * 0.5) lukai(d, 28 * kuat);
    return false;
  });
}

function panduPeluru(d: Dunia, p: Peluru) {
  const b = d.bos && d.bos.keadaan !== 'datang' ? d.bos : null;
  let sasar: { x: number; y: number; z: number } | null = b && b.z > p.z ? b : null, dekat = Infinity;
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
        lukai(d, p.rusak);
      }
      continue;
    }
    const b = d.bos;
    if (b && b.keadaan !== 'datang' && p.z >= b.z - b.def.radius && zLama <= b.z + b.def.radius && Math.hypot(p.x - b.x, p.y - b.y) < b.def.radius) {
      p.r = 0;
      const kritis = b.keadaan === 'pulih'; // jendela hukuman: serang saat boss kehabisan napas
      const rusak = p.rusak * (kritis ? 1.5 : 1);
      b.nyawa -= rusak;
      if (!p.pandu) isiKilat(d, 0.55);
      catat(d, 'kena', p.x, p.y, b.z - b.def.radius, rusak, kritis ? 'kritis' : undefined);
      continue;
    }
    for (const m of d.musuh) {
      if (adalahRintangan(m.jenis)) {
        if (!p.pandu && m.jenis !== 'laser' && p.z >= m.z && zLama < m.z + 1 && selaRintangan(m, p.x, p.y) < p.r) { p.r = 0; catat(d, 'mental', p.x, p.y, m.z, 0); break; }
        continue;
      }
      if (m.nyawa > 0 && p.z >= m.z - m.r && zLama <= m.z + m.r && Math.hypot(p.x - m.x, p.y - m.y) < m.r + p.r) {
        m.nyawa -= p.rusak; p.r = 0;
        catat(d, 'kena', p.x, p.y, m.z, p.rusak);
        if (m.nyawa <= 0) hancurkan(d, m);
        break;
      }
    }
  }
  d.peluru = d.peluru.filter((p) => p.r > 0 && p.z > -8 && p.z < JARAK_MUNCUL);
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
  gerakKapal(d, m);
  d.jarak = Math.min(d.stage.panjang, d.jarak + LAJU_MAJU * DT);
  gerakMusuh(d);
  gerakBos(d);
  gerakTanda(d);
  gerakPeluru(d);
  gerakPungutan(d);
  if (d.nyawa <= 0) return;

  const b = d.bos;
  if (b) {
    if (!b.marah && b.nyawa < b.def.hp / 2) {
      b.marah = true;
      catat(d, 'marah', b.x, b.y, b.z);
      if (d.prolog) { d.hasil = 'menang'; return; } // di prolog Purnama berhenti bermain-main di sini
    }
    if (b.nyawa <= 0) { d.serpih += b.def.serpih; catat(d, 'hancur', b.x, b.y, b.z, b.def.radius, 'bos'); d.bos = null; d.hasil = 'menang'; }
  } else if (d.jarak >= d.stage.panjang) {
    if (!d.stage.bos) d.hasil = 'menang';
    else if (d.musuh.length === 0) {
      d.bos = { def: d.stage.bos, x: 0, y: 0, z: 150, nyawa: d.stage.bos.hp, keadaan: 'datang', t: 2.6, serangan: 'kipas', urut: 0, tx: 0, ty: 0, sisa: 0, marah: false, datar: true };
      catat(d, 'datang', 0, 0, 150);
    }
  }
}
