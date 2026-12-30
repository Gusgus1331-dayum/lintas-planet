// Satu stage terbang. Murni aturan: tidak tahu soal layar, suara, atau browser.
// Koordinat z relatif terhadap kapal: kapal selalu di z = 0, makin besar makin jauh di depan.
import type { DefBos, DefStage, JenisMusuh, JenisSerangan } from '../data/tipe.ts';
import { buatAcak } from './acak.ts';
import type { Kapal } from './kapal.ts';

export const DT = 1 / 60;
export const BATAS = { x: 16, y: 9 };
export const LAJU_MAJU = 40;
export const JARAK_MUNCUL = 170;
const R_KAPAL = 0.9;
/** Tanda di layar memakai angka yang sama dengan area kena, supaya tidak pernah menipu pemain. */
export const JARI_CELAH = 3.4;
export const jariTerjang = (b: DefBos) => b.radius + R_KAPAL;
const R_CINCIN = 0.95;
const LAJU_PELURU = 150;
const JEDA_TEMBAK = 0.16;
const BIAYA_TEMBAK = 4;
const LAMA_HINDAR = 0.28;
const LAMA_PULIH = 0.6;
const NYAWA_PER_SEL = 45;

export interface Masukan { x: number; y: number; tembak: boolean; hindar: boolean; pulih: boolean }
export const DIAM: Masukan = { x: 0, y: 0, tembak: false, hindar: false, pulih: false };

export interface Musuh {
  id: number; jenis: JenisMusuh; x: number; y: number; z: number; r: number; nyawa: number;
  /** Umur sejak posisi tempur. */ t: number; jeda: number; fase: number;
  /** Sisa aba-aba sebelum menyerang. */ aba: number; tx: number; ty: number;
}
export interface Peluru { x: number; y: number; z: number; vx: number; vy: number; vz: number; r: number; rusak: number; kawan: boolean }
export interface Pungutan { x: number; y: number; z: number; serpih: number; bangkai: boolean }
export interface Bos {
  def: DefBos; x: number; y: number; z: number; nyawa: number;
  keadaan: 'datang' | 'jeda' | 'aba' | 'serang' | 'pulih'; t: number; serangan: JenisSerangan; urut: number;
  tx: number; ty: number; sisa: number; marah: boolean;
}
export type Kejadian = { jenis: 'tembak' | 'kena' | 'terluka' | 'hancur' | 'pungut' | 'bangkai' | 'hindar' | 'pulih' | 'lelah' | 'marah'; x: number; y: number; z: number; nilai: number };

interface Jadwal { jenis: JenisMusuh; jarak: number; x: number; y: number }
export interface Dunia {
  stage: DefStage; kapal: Kapal; acak: () => number; waktu: number; jarak: number;
  x: number; y: number; vx: number; vy: number; nyawa: number; tenaga: number; sel: number; lelah: boolean;
  jedaPulihTenaga: number; jedaTembak: number; hindar: number; hx: number; hy: number; kebal: number; memulihkan: number;
  musuh: Musuh[]; peluru: Peluru[]; pungutan: Pungutan[]; bos: Bos | null;
  jadwal: Jadwal[]; berikut: number; bangkai: { jarak: number; serpih: number } | null;
  serpih: number; hasil: 'jalan' | 'menang' | 'kalah'; kejadian: Kejadian[]; idBaru: number; prolog: boolean;
}

const JENIS: Record<JenisMusuh, { nyawa: number; r: number; serpih: number; tabrak: number }> = {
  puing: { nyawa: 20, r: 1.8, serpih: 3, tabrak: 18 },
  drone: { nyawa: 40, r: 1.5, serpih: 14, tabrak: 20 },
  turet: { nyawa: 50, r: 1.9, serpih: 16, tabrak: 20 },
  penyergap: { nyawa: 30, r: 1.4, serpih: 15, tabrak: 28 },
};

export function susunJadwal(st: DefStage): Jadwal[] {
  const acak = buatAcak(st.benih), hasil: Jadwal[] = [];
  for (const [jenis, n] of Object.entries(st.isi) as [JenisMusuh, number][]) {
    const lebar = (st.panjang - 260) / n;
    for (let i = 0; i < n; i++) hasil.push({
      jenis, jarak: 200 + lebar * (i + acak()),
      x: (acak() * 2 - 1) * BATAS.x * 0.9, y: (acak() * 2 - 1) * BATAS.y * 0.9,
    });
  }
  return hasil.sort((a, b) => a.jarak - b.jarak);
}

export function buatDunia(stage: DefStage, kapal: Kapal, opsi: { bangkai?: { jarak: number; serpih: number } | null; prolog?: boolean; benih?: number } = {}): Dunia {
  return {
    stage, kapal, acak: buatAcak(opsi.benih ?? stage.benih + 1000), waktu: 0, jarak: 0,
    x: 0, y: 0, vx: 0, vy: 0, nyawa: kapal.nyawaMaks, tenaga: kapal.tenagaMaks, sel: kapal.sel, lelah: false,
    jedaPulihTenaga: 0, jedaTembak: 0, hindar: 0, hx: 0, hy: 0, kebal: 0, memulihkan: 0,
    musuh: [], peluru: [], pungutan: [], bos: null, jadwal: susunJadwal(stage), berikut: 0,
    // Bangkai ditaruh minimal 200 di depan titik mulai dan sebelum garis akhir, supaya selalu bisa diambil.
    bangkai: opsi.bangkai ? { ...opsi.bangkai, jarak: Math.min(Math.max(opsi.bangkai.jarak, 200), Math.max(200, stage.panjang - 60)) } : null,
    serpih: 0, hasil: 'jalan', kejadian: [], idBaru: 1, prolog: opsi.prolog ?? false,
  };
}

const jepit = (v: number, m: number) => Math.max(-m, Math.min(m, v));
const catat = (d: Dunia, jenis: Kejadian['jenis'], x: number, y: number, z: number, nilai = 0) => { d.kejadian.push({ jenis, x, y, z, nilai }); };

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

function gerakKapal(d: Dunia, m: Masukan) {
  const k = d.kapal, panjang = Math.hypot(m.x, m.y), ax = panjang > 1 ? m.x / panjang : m.x, ay = panjang > 1 ? m.y / panjang : m.y;
  d.kebal = Math.max(0, d.kebal - DT);
  d.jedaTembak -= DT;
  if (d.tenaga > 25) d.lelah = false;

  if (m.hindar && d.hindar <= 0 && !d.lelah && d.memulihkan <= 0) {
    d.tenaga -= k.biayaHindar;
    d.jedaPulihTenaga = 0.45;
    d.hindar = LAMA_HINDAR;
    d.kebal = Math.max(d.kebal, k.kebal);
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
  d.x = jepit(d.x + d.vx * DT, BATAS.x);
  d.y = jepit(d.y + d.vy * DT, BATAS.y);

  if (m.tembak && d.jedaTembak <= 0 && !d.lelah && d.memulihkan <= 0 && d.hindar <= 0) {
    d.jedaTembak = JEDA_TEMBAK;
    d.tenaga -= BIAYA_TEMBAK;
    d.jedaPulihTenaga = 0.35;
    tembak(d);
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
  // Musuh yang menyerang didahulukan; puing hanya kalau tidak ada yang lain.
  for (const m of d.musuh) if (m.jenis !== 'puing') coba(m, m.r);
  if (!pilih) for (const m of d.musuh) if (m.jenis === 'puing') coba(m, m.r);
  return pilih;
}

function tembak(d: Dunia) {
  const s = sasaran(d);
  let vx = 0, vy = 0;
  if (s) { const t = s.z / LAJU_PELURU; vx = (s.x - d.x) / t; vy = (s.y - d.y) / t; }
  d.peluru.push({ x: d.x, y: d.y, z: 1.5, vx, vy, vz: LAJU_PELURU, r: 0.4, rusak: d.kapal.kerusakan, kawan: true });
  catat(d, 'tembak', d.x, d.y, 1.5);
}

function gerakMusuh(d: Dunia) {
  while (d.berikut < d.jadwal.length && d.jadwal[d.berikut]!.jarak <= d.jarak + JARAK_MUNCUL) {
    const j = d.jadwal[d.berikut++]!, def = JENIS[j.jenis];
    const r = j.jenis === 'puing' ? 1.2 + d.acak() * 1.6 : def.r;
    d.musuh.push({ id: d.idBaru++, jenis: j.jenis, x: j.x, y: j.y, z: JARAK_MUNCUL, r, nyawa: def.nyawa, t: 0, jeda: 1 + d.acak(), fase: d.acak() * 6.28, aba: 0, tx: 0, ty: 0 });
  }
  if (d.bangkai && d.bangkai.jarak <= d.jarak + JARAK_MUNCUL) {
    d.pungutan.push({ x: 0, y: 0, z: JARAK_MUNCUL, serpih: d.bangkai.serpih, bangkai: true });
    d.bangkai = null;
  }
  for (const m of d.musuh) {
    if (m.jenis === 'puing') m.z -= LAJU_MAJU * DT;
    else if (m.jenis === 'turet') {
      m.z -= LAJU_MAJU * DT;
      if (m.aba > 0) { if ((m.aba -= DT) <= 0) tembakKe(d, m.x, m.y, m.z, d.x + d.vx * 0.4, d.y + d.vy * 0.4, 62, 16 * d.stage.kuat); }
      else if (m.z < 115 && m.z > 28 && (m.jeda -= DT) <= 0) { m.aba = 0.35; m.jeda = 0.75; }
    } else if (m.jenis === 'drone') {
      if (m.z > 48 && m.t === 0) m.z -= 55 * DT;
      else {
        m.t += DT;
        if (m.t > 10) { m.y += 14 * DT; m.z -= 30 * DT; }
        else {
          m.x += (jepit(d.x + Math.sin(m.t * 1.3 + m.fase) * 7, BATAS.x) - m.x) * 0.9 * DT;
          m.y += (jepit(d.y + Math.cos(m.t * 1.7 + m.fase) * 5, BATAS.y) - m.y) * 0.9 * DT;
          if (m.aba > 0) { if ((m.aba -= DT) <= 0) tembakKe(d, m.x, m.y, m.z, d.x + d.vx * 0.6, d.y + d.vy * 0.6, 46, 16 * d.stage.kuat); }
          else if ((m.jeda -= DT) <= 0) { m.aba = 0.45; m.jeda = 1.6; }
        }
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
    if (m.z < 1.6 && m.z > -1.6 && Math.hypot(m.x - d.x, m.y - d.y) < m.r + R_KAPAL) lukai(d, JENIS[m.jenis].tabrak * d.stage.kuat);
  }
}

function gerakBos(d: Dunia) {
  const b = d.bos;
  if (!b) return;
  const def = b.def, cepat = b.marah ? 0.72 : 1;
  b.t -= DT;
  const jauh = def.id === 'purnama' ? 58 : 50;
  if (b.keadaan === 'datang') {
    b.z += (jauh - b.z) * 2 * DT;
    if (b.t <= 0) { b.keadaan = 'jeda'; b.t = 0.6; }
  } else if (b.keadaan === 'jeda') {
    b.x += (Math.sin(d.waktu * 0.7) * 8 - b.x) * 1.5 * DT; b.y += (Math.cos(d.waktu * 0.9) * 3.5 - b.y) * 1.5 * DT; b.z += (jauh - b.z) * 4 * DT;
    if (b.t <= 0) {
      b.serangan = def.serangan[b.urut++ % def.serangan.length]!;
      b.keadaan = 'aba'; b.t = (b.serangan === 'kipas' ? 0.65 : 0.95) * cepat;
      b.tx = jepit(d.x, 12); b.ty = jepit(d.y, 5.5);
      // Celah cincin tidak pernah tepat di tempat pemain, tapi selalu terjangkau.
      if (b.serangan === 'cincin') { b.tx = jepit(d.x + (d.x > 0 ? -1 : 1) * (6 + d.acak() * 4), 13); b.ty = jepit((d.acak() * 2 - 1) * 6, 6); }
    }
  } else if (b.keadaan === 'aba') {
    if (b.serangan === 'terjang' && b.t > 0.22) { b.tx = d.x; b.ty = d.y; }
    if (b.t <= 0) {
      b.keadaan = 'serang'; b.sisa = b.serangan === 'kipas' ? (b.marah ? 5 : 3) : b.serangan === 'cincin' && b.marah ? 2 : 1;
      b.t = b.serangan === 'terjang' ? 0.34 : 0;
    }
  } else if (b.keadaan === 'serang') {
    if (b.serangan === 'terjang') {
      const n = Math.max(DT, b.t);
      b.x += (b.tx - b.x) / n * DT; b.y += (b.ty - b.y) / n * DT; b.z += (1 - b.z) / n * DT;
      if (b.t <= 0) {
        if (Math.hypot(b.x - d.x, b.y - d.y) < jariTerjang(def)) lukai(d, 52 * def.kuat);
        b.keadaan = 'pulih'; b.t = 1.7 * cepat;
      }
    } else if (b.t <= 0) {
      if (b.serangan === 'kipas') {
        for (let i = -2; i <= 2; i++) tembakKe(d, b.x, b.y, b.z, d.x + d.vx * 0.45 + i * 4.5, d.y + d.vy * 0.45 + (b.sisa % 2 ? 0 : i * 2.2), 60, 30 * def.kuat, 0.9);
        b.t = 0.42;
      } else {
        for (let x = -16; x <= 16; x += 3.2) for (let y = -9; y <= 9; y += 3) {
          if (Math.hypot(x - b.tx, y - b.ty) > JARI_CELAH + R_CINCIN + R_KAPAL * 0.8) d.peluru.push({ x, y, z: b.z, vx: 0, vy: 0, vz: -36, r: R_CINCIN, rusak: 36 * def.kuat, kawan: false });
        }
        b.tx = jepit(-b.tx * 0.6, 13);
        b.t = 0.95;
      }
      if (--b.sisa <= 0) { b.keadaan = 'pulih'; b.t = (b.serangan === 'cincin' ? 1.5 : 0.9) * cepat; }
    }
  } else {
    b.z += (jauh - b.z) * 2.4 * DT;
    if (b.t <= 0) { b.keadaan = 'jeda'; b.t = 0.5 * cepat; }
  }
}

function gerakPeluru(d: Dunia) {
  for (const p of d.peluru) {
    const zLama = p.z;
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
      catat(d, 'kena', p.x, p.y, b.z - b.def.radius, rusak);
      continue;
    }
    for (const m of d.musuh) {
      if (m.nyawa > 0 && p.z >= m.z - m.r && zLama <= m.z + m.r && Math.hypot(p.x - m.x, p.y - m.y) < m.r + p.r) {
        m.nyawa -= p.rusak; p.r = 0;
        catat(d, 'kena', p.x, p.y, m.z, p.rusak);
        if (m.nyawa <= 0) {
          catat(d, 'hancur', m.x, m.y, m.z, m.r);
          d.pungutan.push({ x: m.x, y: m.y, z: m.z, serpih: JENIS[m.jenis].serpih, bangkai: false });
          d.nyawa = Math.min(d.kapal.nyawaMaks, d.nyawa + (m.jenis === 'puing' ? 0 : d.kapal.serap));
        }
        break;
      }
    }
  }
  d.peluru = d.peluru.filter((p) => p.r > 0 && p.z > -8 && p.z < JARAK_MUNCUL);
  d.musuh = d.musuh.filter((m) => m.nyawa > 0 && m.z > -10 && m.y < 40);
}

function gerakPungutan(d: Dunia) {
  d.pungutan = d.pungutan.filter((p) => {
    p.z -= LAJU_MAJU * DT;
    const jauh = Math.hypot(p.x - d.x, p.y - d.y), jangkau = p.bangkai ? 7 : d.kapal.magnet;
    if (p.z < 22 && jauh < jangkau) { const t = 1 - Math.exp(-9 * DT); p.x += (d.x - p.x) * t; p.y += (d.y - p.y) * t; }
    if (p.z < 1.5 && jauh < 2.6) {
      d.serpih += p.serpih;
      catat(d, p.bangkai ? 'bangkai' : 'pungut', p.x, p.y, 0, p.serpih);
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
    if (b.nyawa <= 0) { d.serpih += b.def.serpih; catat(d, 'hancur', b.x, b.y, b.z, b.def.radius); d.bos = null; d.hasil = 'menang'; }
  } else if (d.jarak >= d.stage.panjang) {
    if (!d.stage.bos) d.hasil = 'menang';
    else if (d.musuh.length === 0) d.bos = { def: d.stage.bos, x: 0, y: 0, z: 150, nyawa: d.stage.bos.hp, keadaan: 'datang', t: 2, serangan: 'kipas', urut: 0, tx: 0, ty: 0, sisa: 0, marah: false };
  }
}
