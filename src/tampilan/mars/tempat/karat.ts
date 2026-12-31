// Hutan Karat: hutan antena perang yang karatnya gugur seperti daun. Batangnya gelap, jalannya pucat, dan ada yang masih mendengar.
import * as THREE from 'three';
import { buatAcak } from '../../../aturan/acak.ts';
import type { IdBenda } from '../../model.ts';
import { bagian, batu, bola, bubut, cincin, gabung, nyala } from '../../rakit.ts';
import type { Kulit, Tiga } from '../../rakit.ts';
import { PETAK, campur, fbm, mulus, pilih, sisi } from '../../relief.ts';
import type { DefHias, DefMedan } from '../../relief.ts';
import type { Suasana } from '../../tempat.ts';
import { dasar } from './dasar.ts';

export const SUASANA: Suasana = {
  ...dasar, medan: 'karat', ragam: 0,
  surya: [-0.2, 0.2, -0.96], suryaWarna: 0xffb868, suryaKuat: 4.2, piringan: 0.02,
  langit: { atas: 0x7a2418, ufuk: 0xf2a050, tanah: 0x7a3018, terang: 0.85, terangTanah: 0.8, campur: 0.85, hambur: 1, debu: 2, serat: 0.5 }, pantul: 1.25, bintang: 0.25,
  kabut: { padat: 0.0052, susut: 0.03, dasar: -14, batas: 0.95, warna: 0xffe4c0, terang: 0.95 },
  pajanan: 1, film: { terang: [1.06, 0.99, 0.9], gelap: [0.028, 0.008, 0.012], jenuh: 1.14 },
  butir: { jenis: 'gugur', warna: 0xd8441a, warna2: 0xffb040, ukuran: 0.13, jumlah: 520, terang: 0.9, ketukan: 0.22 },
};
/** Ruangan 5 lebih gundul, merah, dan berkabut: yang terdengar cuma antenanya. Ruangan 6 terbuka dan keemasan, supaya pohon tertuanya terlihat sejak awal. */
export const STAGE_KARAT: Record<string, Partial<Suasana>> = {
  'Antena yang Mendengar': {
    ragam: 1, surya: [0.34, 0.13, -0.93], suryaWarna: 0xff9a6c, suryaKuat: 2.4, piringan: 0.03,
    langit: { atas: 0x2a1822, ufuk: 0xc08a72, tanah: 0x40241e, terang: 0.62, terangTanah: 0.6, campur: 0.95, debu: 1.6, serat: 0.8 }, pantul: 1.35, bintang: 0.7,
    kabut: { padat: 0.0105, susut: 0.055, dasar: -14, batas: 0.97, warna: 0xffe6dc, terang: 1 },
    pajanan: 1.14, film: { terang: [1.02, 0.98, 0.97], gelap: [0.024, 0.01, 0.024], jenuh: 0.94 },
    butir: { jenis: 'gugur', warna: 0x9a2416, warna2: 0xe0602a, ukuran: 0.12, jumlah: 300, terang: 0.8, ketukan: 0.5 },
  },
  'Yang Paling Lama Berdiri': {
    ragam: 2, surya: [0.1, 0.17, -0.98], suryaWarna: 0xffd08a, suryaKuat: 4.6, piringan: 0.026,
    langit: { atas: 0x8a3420, ufuk: 0xffc070, tanah: 0x8a4020, terang: 0.92, terangTanah: 0.8, campur: 0.8, hambur: 1.1, debu: 1.8, serat: 0.7 }, pantul: 1.3, bintang: 0.35,
    kabut: { padat: 0.0034, susut: 0.026, dasar: -14, batas: 0.74, warna: 0xffe8c8, terang: 0.95 },
    film: { terang: [1.06, 1, 0.9], gelap: [0.024, 0.01, 0.02], jenuh: 1.14 },
    butir: { jenis: 'gugur', warna: 0xe06a1e, warna2: 0xffd060, ukuran: 0.13, jumlah: 600, terang: 1, ketukan: 0.3 },
    raksasa: { benda: 'pohonTertua', dari: [0, 0, -1], ke: [0, 0, -1], jarak: 2840, hampir: 240, skala: 27, putar: [0, 0, 0] },
  },
};

// ---------- Tanah ----------
/** Tengah jalan pucat di tiap jarak. Kapal terbang lurus, jalannya yang berkelok di bawahnya. */
const jalan = (s: number) => Math.sin(s * 0.019) * 9 + Math.sin(s * 0.0071 + 1) * 6;
const [PUCAT, GEMBUR, LANTAI, LANTAI2, KERING] = [0xffe6c4, 0x7c3218, 0x9a3416, 0xd06a24, 0x3c1712].map((n) => new THREE.Color(n)) as [THREE.Color, THREE.Color, THREE.Color, THREE.Color, THREE.Color];
PUCAT.multiplyScalar(1.7); // jalannya sering tertutup bayangan pohon, tapi tetap harus kelihatan pucat
export const MEDAN: DefMedan = {
  lebar: 300, bahan: { tekstur: 'tanah', dunia: true, skala: 0.07, kasar: 1, logam: 0, lekuk: 1.2 },
  tinggi: (x, s) => { const a = Math.abs(x), d = Math.abs(x - jalan(s)); return Math.min(-10.8 + mulus(20, 34, a) * 90, -14.4 + mulus(4.5, 9, d) * mulus(17, 10, d) * 1.5 + mulus(5, 14, d) * (fbm(x * 0.06, s * 0.06, 3) - 0.3) * 3.4 + mulus(28, 210, a) * (8 + 62 * fbm(x * 0.011 + 5, s * 0.011, 4))); },
  warna: (c, x, _y, s, ny) => {
    const d = Math.abs(x - jalan(s)) + (fbm(x * 0.3, s * 0.3, 2) - 0.5) * 3.4;
    c.copy(LANTAI).lerp(LANTAI2, mulus(0.35, 0.7, fbm(x * 0.05, s * 0.05, 3))).lerp(KERING, mulus(0.8, 0.55, ny) * 0.7).lerp(GEMBUR, mulus(9, 5, d) * 0.7).lerp(PUCAT, mulus(6.2, 3.8, d) * 0.92);
  },
};

// ---------- Rakitan ----------
const RANGKA: Kulit = { w: 0x2e1812, k: 0.95 }, RANGKA2: Kulit = { w: 0x4a261a, k: 0.95 }, INTI: Kulit = { w: 0x7a2410, k: 1, n: 0.12 };
const DAUN = [0xc43a1a, 0xdc5a1e, 0xf08428, 0xf8a838, 0x9a2a16, 0xffc85a, 0xf09030] as const;
const Y = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), Q = new THREE.Vector3(), putar = new THREE.Quaternion();
/** Besi lurus dari satu titik ke titik lain. */
function besi(a: Tiga, b: Tiga, r: number, k: Kulit = RANGKA, r2 = r, n = 3) {
  const l = Q.set(...b).sub(P.set(...a)).length(), g = new THREE.CylinderGeometry(r2, r, l, n, 1, true);
  return bagian(g.applyQuaternion(putar.setFromUnitVectors(Y, Q.normalize())).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), k);
}
/** Besi yang meliuk lewat beberapa titik, makin tipis ke ujung. */
const dahan = (t: readonly Tiga[], r: number, r2: number, k: Kulit = RANGKA, n = 4) => t.slice(1).map((b, i) => besi(t[i]!, b, campur(r, r2, i / (t.length - 1)), k, campur(r, r2, (i + 1) / (t.length - 1)), n));
/** Menara rangka: empat kaki yang menyempit, dengan palang dan silang di tiap tingkat. */
function rangka(lebar: number, atas: number, tinggi: number, tingkat: number, r: number, k: Kulit = RANGKA) {
  const L = (y: number) => campur(lebar, atas, y / tinggi), S = [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const, g: THREE.BufferGeometry[] = [];
  S.forEach(([x, z], i) => {
    const [x2, z2] = S[(i + 1) % 4]!; g.push(besi([x * lebar, 0, z * lebar], [x * atas, tinggi, z * atas], r * 1.5, k, r));
    for (let j = 0; j < tingkat; j++) { const a = tinggi * (j / tingkat) ** 0.85, b = tinggi * ((j + 1) / tingkat) ** 0.85, p = L(a), q = L(b); g.push(besi([x * q, b, z * q], [x2 * q, b, z2 * q], r * 0.7, k), j % 2 ? besi([x * p, a, z * p], [x2 * q, b, z2 * q], r * 0.6, k) : besi([x2 * p, a, z2 * p], [x * q, b, z * q], r * 0.6, k)); }
  });
  return g;
}
/**
 * Lembar-lembar karat kecil. `letak` mengisi titik dan arah keluarnya. Punggung lembar tidak digambar, jadi langit terlihat dari sela-selanya.
 * Sedikit menyala sendiri, karena mataharinya di depan dan daun yang ditembus cahaya terlihat terang dari belakang.
 */
function serpih(n: number, a: () => number, u: number, warna: readonly number[], letak: (p: THREE.Vector3, arah: THREE.Vector3, i: number) => void, tembus = 0.34) {
  const pos = new Float32Array(n * 18), nor = new Float32Array(n * 18), col = new Float32Array(n * 18), mat = new Float32Array(n * 18), p = new THREE.Vector3(), d = new THREE.Vector3(), m = new THREE.Vector3(), t = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Color();
  for (let i = 0, k = 0; i < n; i++) {
    letak(p, d, i); d.normalize(); const gelap = 0.72 + 0.28 * d.y;
    m.set(a() - 0.5, a() - 0.5, a() - 0.5).multiplyScalar(1.3).add(d).normalize(); t.set(a() - 0.5, a() - 0.5, a() - 0.5).cross(m).normalize(); b.crossVectors(m, t);
    const s = u * (0.6 + a() * 0.8), l = 0.3 + a() * 0.28, sudut = [[1, 0], [0.1, l], [-0.8, 0.12], [-0.05, -l]] as const;
    c.set(pilih(a, warna)).multiplyScalar(gelap * (0.8 + a() * 0.4)); d.multiplyScalar(0.7).add(m).normalize();
    for (const j of [0, 1, 2, 0, 2, 3]) { const [e, f] = sudut[j]!; pos.set([p.x + (t.x * e + b.x * f) * s, p.y + (t.y * e + b.y * f) * s, p.z + (t.z * e + b.z * f) * s], k); nor.set([d.x, d.y, d.z], k); col.set([c.r, c.g, c.b], k); mat.set([1, 0, tembus], k); k += 3; }
  }
  const g = new THREE.BufferGeometry();
  for (const [q, r] of [['position', pos], ['normal', nor], ['color', col], ['aMat', mat]] as const) g.setAttribute(q, new THREE.BufferAttribute(r, 3));
  return g;
}
/** Segumpal tajuk: inti gelap yang dibungkus serpih. Bawahnya lebih jarang dan rontok menjuntai. */
const tajuk = (a: () => number, p: Tiga, r: number, n: number, u: number, warna: readonly number[] = DAUN) => [
  bagian(batu(r * 0.54, Math.floor(a() * 999), 0.5, 0, [1, 0.72, 1]), INTI, p),
  serpih(n, a, u, warna, (q, d) => { const y = a() ** 0.8 * 1.75 - 0.75, s = a() * 6.283, l = Math.sqrt(Math.max(0, 1 - y * y)); d.set(Math.cos(s) * l, y, Math.sin(s) * l); q.copy(d).multiplyScalar(r * (0.72 + a() * 0.38)).multiply(P.set(1, 0.78, 1)); if (y < -0.2) q.y -= a() * r * 0.5; q.add(P.set(...p)); }),
];
/** Piringan pendengar menghadap +z: kerangka jari-jari, sebagian lembarnya sudah lepas. */
function piringan(r: number, a: () => number, isi: number, lampu: number, ruas = 14) {
  const T = (i: number, j: number): Tiga => { const s = i / ruas * 6.2832, q = r * j / 3; return [Math.cos(s) * q, Math.sin(s) * q, q * q / r * 0.42]; }, g: THREE.BufferGeometry[] = [];
  for (let i = 0; i < ruas; i++) {
    for (let j = 0; j < 3; j++) {
      g.push(besi(T(i, j), T(i, j + 1), r * 0.014, RANGKA2), besi(T(i, j + 1), T(i + 1, j + 1), r * (j === 2 ? 0.022 : 0.011), RANGKA2));
      if (a() > isi) continue;
      const b = new THREE.BufferGeometry(), [p, q, s, t] = [T(i, j), T(i, j + 1), T(i + 1, j + 1), T(i + 1, j)].map((v) => v.map((n, k) => n * (k < 2 ? 0.99 : 1))) as [number[], number[], number[], number[]];
      b.setAttribute('position', new THREE.BufferAttribute(new Float32Array([...p, ...q, ...s, ...p, ...s, ...t, ...p, ...s, ...q, ...p, ...t, ...s]), 3)); g.push(bagian(b, { w: pilih(a, [0xb0785a, 0x9a5236, 0xc49a78, 0x7c3a24]), k: 0.8, l: 0.4 }));
    }
  }
  for (const i of [0, 1, 2]) g.push(besi(T(i * ruas / 3, 3), [0, 0, r * 0.95], r * 0.013, RANGKA));
  return [...g, bagian(bubut([[r * 0.82, 0], [r * 0.84, r * 0.07], [r * 1.02, r * 0.045], [r * 1.04, 0]], 8), RANGKA2), bagian(bola(r * 0.035, 8), nyala(0xff4a26, lampu), [0, 0, r * 0.82], [0, 0, 0], 1, true)];
}
/** Lengkung tajuk di atas jalan. Sisi dalamnya selalu di luar arena: setinggi 15 ke atas di tengah, dan di luar 21 di samping. */
const LENGKUNG = [[-14.5, 0], [-14.2, 7], [-12.6, 12.5], [-8.6, 16.6], [-3, 18.4], [3, 18.4], [8.6, 16.6], [12.6, 12.5], [14.2, 7], [14.5, 0]] as const;

/** Benda yang cuma dipakai di sini. Namanya tidak boleh sama dengan benda tempat lain. */
export const HIASAN = {
  /** Menara rangka yang tajuknya rimbun. Semua pohon di sini digambar kecil lalu dibesarkan, supaya goyangnya tidak berlebihan. */
  antenaRangka: () => { const a = buatAcak(411), g = rangka(1.25, 0.32, 14, 7, 0.1); return gabung(...g, besi([0, 14, 0], [0, 18.5, 0], 0.07), ...([[0, 15.4, 0, 3], [2.1, 13.2, 0.6, 2.4], [-2, 12.6, -0.5, 2.5], [0.4, 12, -2.2, 2.3], [-0.5, 13, 2, 2.4]] as const).flatMap(([x, y, z, r]) => [besi([0, y - 1.6, 0], [x, y, z], 0.08), ...tajuk(a, [x, y, z], r, 84, 0.82)])); },
  /** Tiang yang bercabang seperti dahan. Tiap dahannya antena sirip ikan. */
  antenaDahan: () => {
    const a = buatAcak(412), g = dahan([[0, 0, 0], [0.25, 5, 0.1], [-0.1, 10, -0.15], [0.2, 15, 0]], 0.42, 0.16, RANGKA, 6);
    for (let i = 0; i < 8; i++) {
      const s = i * 2.4, y = 6.2 + i * 1.1, l = 3.6 - i * 0.12, x = Math.cos(s), z = Math.sin(s), T = (t: number): Tiga => [x * l * t, y + t * t * 2.4, z * l * t];
      g.push(...dahan([T(0), T(0.55), T(1)], 0.12, 0.05)); for (const t of [0.45, 0.65, 0.85]) { const [p, q, r] = T(t), w = 0.75 - t * 0.4; g.push(besi([p - z * w, q, r + x * w], [p + z * w, q, r - x * w], 0.035)); }
      if (i > 1) g.push(...tajuk(a, T(1.02), 1.9 + a() * 0.7, 62, 0.78));
    }
    return gabung(...g, ...tajuk(a, [0.2, 16, 0], 2.7, 80, 0.82));
  },
  /** Yang sudah rontok: tinggal rangka, sirip, dan beberapa lembar yang belum menyerah. */
  antenaGundul: () => {
    const a = buatAcak(413), g = rangka(0.8, 0.16, 17, 8, 0.075);
    for (let i = 0; i < 6; i++) { const s = i * 1.9, y = 8 + i * 1.5, l = 3.4 - i * 0.35, x = Math.cos(s), z = Math.sin(s); g.push(besi([0, y, 0], [x * l, y + 0.9, z * l], 0.06)); for (let j = 1; j < 5; j++) { const t = j / 4.4, w = 0.9 - j * 0.12; g.push(besi([x * l * t - z * w, y + 0.9 * t, z * l * t + x * w], [x * l * t + z * w, y + 0.9 * t, z * l * t - x * w], 0.032)); } }
    return gabung(...g, serpih(34, a, 0.7, DAUN, (p, d) => { const s = a() * 6.283, r = a() * 3; p.set(Math.cos(s) * r, 8 + a() * 8, Math.sin(s) * r); d.set(a() - 0.5, a(), a() - 0.5); }));
  },
  /** Pohon di lereng jauh: sedikit segitiga, serpihnya besar. */
  antenaJauh: () => { const a = buatAcak(414); return gabung(besi([0, 0, 0], [0, 12, 0], 0.34, RANGKA, 0.14), besi([-1.6, 6, 0], [1.6, 7.4, 0], 0.09), besi([0, 5, -1.4], [0, 6.4, 1.4], 0.09), ...tajuk(a, [0, 11, 0], 3.9, 40, 1.75), ...tajuk(a, [1.6, 8.6, 1], 2.4, 16, 1.6)); },
  /** Dua menara yang tajuknya bertemu di atas jalan. */
  antenaTerowong: () => {
    const a = buatAcak(415), g = [...dahan(LENGKUNG.map(([x, y]) => [x * 1.05, y + 0.8, 0.5] as const), 0.3, 0.3, RANGKA, 4), ...dahan(LENGKUNG.map(([x, y]) => [x * 1.12, y + 1.9, -0.7] as const), 0.2, 0.2, RANGKA, 4)];
    for (let i = 0; i < 9; i++) { const [x, y] = LENGKUNG[i]!, [p, q] = LENGKUNG[i + 1]!; g.push(besi([x * 1.05, y + 0.8, 0.5], [p * 1.12, q + 1.9, -0.7], 0.08)); }
    return gabung(...g, serpih(330, a, 0.88, DAUN, (p, d) => { const t = 1.6 + a() * 5.8, i = Math.floor(t), f = t - i, [x, y] = LENGKUNG[i]!, [u, v] = LENGKUNG[i + 1]!, k = a() ** 1.4 * 3.4; p.set(campur(x, u, f), campur(y, v, f), (a() - 0.5) * 5); d.set(p.x * 0.05, 0.9, p.z * 0.25); p.x *= 1.04 + k * 0.05; p.y += 0.9 + k * 0.7 - p.z * p.z * 0.12; if (a() < 0.62) { d.set(-p.x * 0.05, -0.7, 0.5 + a()); p.y -= k * 0.35; } }, 0.36));
  },
  tiangTelinga: () => gabung(...rangka(4.6, 1.5, 30, 7, 0.26, RANGKA2), bagian(bubut([[-1.4, 0], [-1.4, 1.9], [1.2, 1.7], [1.2, 0]], 10).rotateX(-Math.PI / 2), RANGKA2, [0, 30.6, 0]), bagian(cincin(2.6, 0.12, 14, 4), RANGKA2, [0, 27.5, 0], [Math.PI / 2, 0, 0], 1, true)),
  /** Piringan besar yang menoleh. Pusat putarnya di belakang piringan. */
  telinga: () => gabung(...piringan(11, buatAcak(416), 0.86, 5).map((g) => g.translate(0, 0, 2.2)), besi([0, 0, -0.6], [0, 0, 2.6], 0.9, RANGKA2, 1.4, 8), ...[-1, 1].map((s) => besi([s * 1.2, -1.6, 0], [s * 5, 0, 3.2], 0.22, RANGKA2))),
  serakan: () => { const a = buatAcak(417); return serpih(44, a, 0.62, DAUN, (p, d) => { const s = a() * 6.283, r = a() ** 0.7 * 5.4; p.set(Math.cos(s) * r, 0.16 + a() * 0.2, Math.sin(s) * r); d.set((a() - 0.5) * 0.3, 2.4, (a() - 0.5) * 0.3); }, 0.06); },
  gunduk: () => { const a = buatAcak(418); return gabung(bagian(batu(3, 418, 0.3, 1, [1.25, 0.36, 1]), { w: 0x8a3014, k: 1 }), serpih(74, a, 0.72, DAUN, (p, d) => { const y = a() ** 0.7, s = a() * 6.283, l = Math.sqrt(1 - y * y * 0.98); d.set(Math.cos(s) * l, y + 0.7, Math.sin(s) * l); p.set(Math.cos(s) * l * 4, y * 1.2, Math.sin(s) * l * 3.3); }, 0.08)); },
  /** Pohon tertua: satu satuan di sini 27 satuan di dunia. Kakinya mengangkangi jalan, jadi kapal terbang ke bawahnya. */
  pohonTertua: () => {
    const a = buatAcak(419), g: THREE.BufferGeometry[] = [], kaki = [-38, -4, 34, 146, 184, 218].map((s, i): Tiga[] => { const c = Math.cos(s * Math.PI / 180), d = Math.sin(s * Math.PI / 180), R = 5.4 + (i % 3 === 1 ? 1.2 : 0); return [1, 0.72, 0.46, 0.27, 0.17, 0.13].map((k, j) => [c * R * k, [-1.2, 0.9, 3, 5.2, 7.4, 10][j]!, d * R * k] as const); });
    for (const [i, t] of kaki.entries()) { g.push(...dahan(t, 0.34, 0.2, RANGKA, 6), ...dahan(t.map(([x, y, z]) => [x * 1.1 + 0.1, y - 0.25, z * 1.1 + 0.3] as const), 0.12, 0.08, RANGKA2)); const u = kaki[i % 3 === 2 ? i - 1 : i + 1]!; for (let j = 0; j < 5; j++) g.push(besi(t[j]!, u[j + 1]!, 0.07, RANGKA2), besi(t[j + 1]!, u[j + 1]!, 0.06, RANGKA2)); }
    g.push(...rangka(1.15, 0.5, 12, 9, 0.09, RANGKA2).map((q) => q.translate(0, 8, 0)), besi([0, 7, 0], [0, 21, 0], 0.62, RANGKA, 0.24, 8), besi([0, 21, 0], [0, 29, 0], 0.16, RANGKA2, 0.04, 5));
    for (const y of [22.5, 24.4, 26]) g.push(bagian(cincin(1.5 - (y - 22.5) * 0.3, 0.05, 20, 4), RANGKA2, [0, y, 0], [Math.PI / 2, 0, 0], 1, true));
    for (let i = 0; i < 13; i++) {
      const s = i * 2.4 + 0.3, y = 9.5 + i * 0.86, l = 8.6 - Math.abs(i - 4) * 0.52, x = Math.cos(s), z = Math.sin(s) * 0.8, T = (t: number): Tiga => [x * l * t, y + t ** 1.6 * 4.4 - t * 0.4, z * l * t];
      g.push(...dahan([T(0), T(0.3), T(0.6), T(0.85), T(1)], 0.3, 0.08, RANGKA, 5));
      for (const t of [0.6, 0.85, 1.04]) { const [p, q, r] = T(t), h = (a() - 0.5) * 2.6; g.push(besi(T(t * 0.8), [p - z * h, q + 0.5, r + x * h], 0.07), ...tajuk(a, [p - z * h, q + 0.6, r + x * h], 1.6 + a() * 0.9, 150, 0.4)); }
      if (i % 3 === 1) { const [p, q, r] = T(0.52), m = new THREE.Matrix4().makeRotationY(p * 0.12).setPosition(p, q - 1.2, r + 1); g.push(besi(T(0.52), [p, q - 1.2, r + 1], 0.09), ...piringan(1.35, a, 0.8, 7, 9).map((o) => o.applyMatrix4(m))); }
    }
    g.push(...tajuk(a, [0, 21.6, 0], 2.7, 170, 0.38), ...piringan(2.1, a, 0.9, 9).map((o) => o.rotateX(0.16).translate(0, 13.4, 1.7)));
    // lampu kecil di sekujur menara memberi tahu seberapa besar dia sebenarnya
    for (let i = 0; i < 22; i++) { const s = i * 2.1, y = 2 + i * 1.22, r = y < 9 ? campur(3.6, 1.2, y / 9) : 1.05; g.push(bagian(bola(0.07, 6), nyala(i % 3 ? 0xffb050 : 0xff4a26, 9), [Math.cos(s) * r, y, Math.abs(Math.sin(s)) * r], [0, 0, 0], 1, true)); }
    return gabung(...g);
  },
} satisfies Record<string, () => THREE.BufferGeometry>;

// ---------- Isi petak ----------
const RONA = [0xffffff, 0xffe2b0, 0xffc890, 0xf0a898, 0xffd8d0] as const, RONA_EMAS = [0xffffff, 0xffeaa8, 0xffd880, 0xffc890] as const, RONA_MERAH = [0xf0a898, 0xd88878, 0xffb8a0, 0xc87468] as const;
export const HIAS: DefHias<IdBenda | keyof typeof HIASAN> | undefined = {
  bahan: { antenaRangka: [22, 'daun'], antenaDahan: [22, 'daun'], antenaGundul: [26, 'daun'], antenaJauh: [96, 'daun'], antenaTerowong: [7, 'daun'], tiangTelinga: [2, 'karat'], telinga: [2, 'lampu'], serakan: [34, 'daun'], gunduk: [20, 'daun'], bongkah: [10, 'batu'] },
  isi: (a, t, n, h, ke, ragam) => {
    const rona = [RONA, RONA_MERAH, RONA_EMAS][ragam]!, tegak = (id: 'antenaRangka' | 'antenaDahan' | 'antenaGundul' | 'antenaJauh', x: number, s: number, u: number) => t(id, x, h(x, s) - 0.8, s, u, a() * 6, pilih(a, rona), (a() - 0.5) * 0.08, (a() - 0.5) * 0.08);
    const dekat = Math.round([24, 22, 16][ragam]! * Math.min(1.3, n + 0.15)), lorong = ragam === 0 && ke % 6 > 3;
    for (let i = 0; i < dekat; i++) { // berjajar rapat di dua sisi, jadi sela batangnya berganti teratur seperti ketukan
      const k = i % 2 ? 1 : -1, x = k * (31 + a() ** 1.5 * 34 + (ragam === 2 ? 5 : 0)), s = (i + a()) / dekat * PETAK, gundul = a() < [0.12, 0.62, 0.15][ragam]!;
      if (gundul) tegak('antenaGundul', x * 0.92, s, 1.9 + a()); else tegak(a() < 0.5 ? 'antenaRangka' : 'antenaDahan', x, s, 1.9 + a() * 0.6 + (Math.abs(x) - 31) * 0.012);
    }
    for (let i = 0; i < 80 * n; i++) { const x = sisi(a, 64, 285), s = a() * PETAK; tegak('antenaJauh', x, s, 2 + a() * 1.3); }
    if (lorong) for (let s = 6; s < PETAK; s += 15) t('antenaTerowong', 0, -14.6, s + a() * 4, 2, (a() - 0.5) * 0.12 + (a() < 0.5 ? Math.PI : 0), pilih(a, rona));
    if (ragam === 1 ? ke % 2 : ke % 5 === 3) { const x = (ke % 4 > 1 ? 1 : -1) * (43 + a() * 10), s = 20 + a() * 40, y = Math.max(-13, h(x, s)) - 1, u = 0.8 + a() * 0.35; t('tiangTelinga', x, y, s, u, a()); t('telinga', x, y + 33 * u, s, u); }
    for (let i = 0; i < 32 * n; i++) { const x = sisi(a, 0, 58), s = a() * PETAK; t('serakan', x, h(x, s), s, 0.7 + a() * 0.7, a() * 6, pilih(a, rona)); }
    for (let i = 0; i < 18 * n; i++) { const s = a() * PETAK, x = (i % 2 ? 1 : -1) * (9.5 + a() * 7), y = h(x, s); if (Math.abs(x) < 24) t('gunduk', x, y - 0.1, s, 0.5 + a() * 0.6, a() * 6, pilih(a, rona)); }
    for (let i = 0; i < 8; i++) { const x = sisi(a, 18, 60), s = a() * PETAK; t('bongkah', x, h(x, s), s, 0.5 + a() * 1.2, a() * 6, 0x7a3a26); }
  },
  gerak: {
    /** Jauh: menyapu pelan mencari suara. Dekat: berhenti menyapu, lalu ikut menoleh ke kapal sampai lewat. */
    telinga: (o) => { const lihat = mulus(330, 150, o.z), sapu = Math.sin(o.w * 0.35 + o.x) * 0.8; o.ry = campur(sapu, Math.atan2(-o.x, Math.max(6, o.z + 8)), lihat); o.rx = campur(-0.2, Math.atan2(o.y, Math.hypot(o.x, o.z)), lihat); },
  },
};
