// Valles Marineris: tebing berlapis setinggi langit. Di teras-terasnya pasukan mesin masih jalan di tempat sejak perangnya selesai.
import * as THREE from 'three';
import { BESI, KARAT, PI, bagian, bola, gabung, kotak, nyala, papan, tabung } from '../../rakit.ts';
import type { Kulit } from '../../rakit.ts';
import type { IdBenda } from '../../model.ts';
import { PETAK, fbm, hash, mulus, pilih, punggung, sisi } from '../../relief.ts';
import type { DefHias, DefMedan } from '../../relief.ts';
import type { Suasana } from '../../tempat.ts';
import { lembar } from '../../tirai.ts';
import { dasar, pasir } from './dasar.ts';

export const SUASANA: Suasana = {
  ...dasar, medan: 'jurang', larut: [-1e6, -54, -15], surya: [0.52, 0.4, -0.76], suryaWarna: 0xffc48a, suryaKuat: 5, piringan: 0.016, bintang: 0.3,
  langit: { atas: 0x8a2a1a, ufuk: 0xf0a060, tanah: 0x8a4424, terang: 0.8, terangTanah: 0.8, campur: 0.85, debu: 1.4, serat: 0.7 }, pantul: 1.7,
  kabut: { padat: 0.0026, susut: 0.032, dasar: -14, batas: 0.97, warna: 0xffe6cc, terang: 0.92 },
  pajanan: 0.95, film: { terang: [1.06, 0.99, 0.9], gelap: [0.026, 0.012, 0.018], jenuh: 1.02 },
  butir: { jenis: 'debu', warna: 0xffb878, warna2: 0xffe0b0, ukuran: 0.055, jumlah: 340, terang: 0.7 },
};
/** Makin dalam makin sore: siang keemasan, lalu matahari tepat di ujung ngarai, lalu sisa cahaya merah tua waktu boss. */
export const STAGE: Record<string, Partial<Suasana>> = {
  'Tangga Marineris': { ragam: 0, menuju: { surya: [0.5, 0.3, -0.8], kuat: 4.4 } },
  'Jembatan Seribu Regu': {
    ragam: 1, surya: [0.1, 0.17, -0.98], suryaWarna: 0xff9a50, suryaKuat: 4.6, piringan: 0.026, langit: { atas: 0x7a2214, ufuk: 0xff9040, tanah: 0x7a3418, terang: 0.78, terangTanah: 0.9, campur: 0.85, debu: 2, serat: 0.8 }, pantul: 1.75,
    kabut: { padat: 0.0036, susut: 0.034, dasar: -16, batas: 0.97, warna: 0xffd8b0, terang: 0.95 }, menuju: { surya: [0.04, 0.1, -0.99], kuat: 4 },
  },
  'Perintah Terakhir': {
    ragam: 2, surya: [-0.72, 0.24, -0.5], suryaWarna: 0xff8a50, suryaKuat: 4.2, piringan: 0, bintang: 1, langit: { atas: 0x3a141a, ufuk: 0xd8642e, tanah: 0x5a2a1c, terang: 0.8, terangTanah: 0.8, campur: 0.95, debu: 1.4, serat: 0.9 }, pantul: 1.9,
    kabut: { padat: 0.0034, susut: 0.034, dasar: -14, batas: 0.97, warna: 0xffc8b0, terang: 0.95 }, pajanan: 1.05, film: { terang: [1.04, 0.99, 0.97], gelap: [0.024, 0.008, 0.02], jenuh: 1 },
  },
};

/** Tinggi tiap teras, dan letak tepinya di satu sisi. */
const TERAS = [-10, 48, 128] as const;
const tepi = (n: number, sisi: number, s: number) => 38 + 12 * fbm(s * 0.011 + (sisi > 0 ? 40 : 0), 3, 2) + (n > 0 ? 30 + 9 * fbm(s * 0.009 + sisi * 20 + 60, 7, 2) : 0) + (n > 1 ? 31 + 12 * fbm(s * 0.007 + sisi * 30 + 90, 11, 2) : 0);
const LAPIS = [0x7c3524, 0xc07050, 0xf0cfa4, 0x9c4c34, 0xdca074, 0x74301f, 0xf2cba0, 0xb0603e].map((n) => new THREE.Color(n)), SERBUK = new THREE.Color(0xc87848), warnaLapis = (y: number) => LAPIS[Math.floor(hash(Math.floor(y), 71) * LAPIS.length)]!;
export const MEDAN: DefMedan = {
  ...pasir, bahan: { tekstur: 'batu', landai: 'tanah', dunia: true, skala: 0.05, kasar: 1, logam: 0, lekuk: 1.3 },
  tinggi: (x, s) => {
    const a = Math.abs(x), k = Math.sign(x) || 1; let h = -74 + fbm(x * 0.03, s * 0.03, 3) * 9;
    if (a > 30) { h += mulus(8, 15, a - tepi(0, k, s)) * 62; h += mulus(8, 15, a - tepi(1, k, s)) * 58; const d = a - tepi(2, k, s); h += mulus(8, 15, d) * 78 + mulus(50, 190, d) * 70 * fbm(x * 0.012, s * 0.012, 3); }
    return h;
  },
  warna: (c, x, y, s, ny) => { c.copy(warnaLapis(y / 5 + fbm(x * 0.03, s * 0.03, 2) * 2 + 60)).lerp(SERBUK, mulus(0.5, 0.9, ny) * (0.7 + 0.3 * fbm(x * 0.08, s * 0.08, 2))); },
};

/**
 * Sepotong dinding ngarai, wajahnya ke +z, kakinya di y 0, dan puncaknya rata ke belakang. Tiap lapisan batu maju atau mundur sendiri,
 * dan urutannya sama di semua potongan, jadi garis lapisannya menyambung sepanjang jurang.
 */
function tebing(benih: number): THREE.BufferGeometry {
  const L = 48, T = 62, nx = 26, y: number[] = [0], lapis: number[] = []; for (let i = 0; y[y.length - 1]! < T; i++) { y.push(Math.min(T, y[y.length - 1]! + 1.6 + 4.4 * hash(i, 31))); lapis.push(i); }
  const muka = (x: number, i: number, u: number) => {
    const parit = punggung(x * 0.045 + benih * 7, benih, 3), t = u / T;
    return (1 - t) * 11 + (hash(i, 37) - 0.4) * 3.4 + (parit - 0.5) * (9 - 3 * t) + (fbm(x * 0.16 + i * 0.4, benih + i * 0.23, 2) - 0.5) * 3.2 - 5 * mulus(L / 2 - 7, L / 2, Math.abs(x));
  };
  const p: number[] = [], w: number[] = [], c = new THREE.Color(), titik = (x: number, yy: number, i: number, gelap = 1) => { const z = muka(x, i, yy); p.push(x, yy, z); c.copy(LAPIS[Math.floor(hash(i, 71) * LAPIS.length)]!).multiplyScalar(gelap * (0.62 + 0.5 * mulus(-5, 9, z - (1 - yy / T) * 11)) * (0.9 + 0.2 * hash(Math.round(x * 3), i))); w.push(c.r, c.g, c.b); };
  const datar = (x: number, yy: number, i: number, z?: number) => { p.push(x, yy, z ?? muka(x, i, yy)); c.copy(SERBUK).multiplyScalar(z === undefined ? 1 : 0.92); w.push(c.r, c.g, c.b); };
  for (let k = 0; k < nx; k++) {
    const a = (k / nx - 0.5) * L, b = ((k + 1) / nx - 0.5) * L;
    for (const i of lapis) {
      const d = y[i]!, e = y[i + 1]!;
      titik(a, d, i, 0.88); titik(b, d, i, 0.88); titik(b, e, i); titik(a, d, i, 0.88); titik(b, e, i); titik(a, e, i);
      if (i + 1 < lapis.length) { datar(a, e, i); datar(b, e, i); datar(b, e, i + 1); datar(a, e, i); datar(b, e, i + 1); datar(a, e, i + 1); }
    }
    const n = lapis.length - 1; datar(a, T, n); datar(b, T, n); datar(b, T, n, -20); datar(a, T, n); datar(b, T, n, -20); datar(a, T, n, -20);
  }
  // Tangga antar lapisan bisa menghadap ke bawah kalau lapisan atasnya menonjol. Urutannya dibalik di situ supaya tetap terlihat.
  for (let i = 0; i < p.length; i += 9) { const naik = p[i + 1] === p[i + 4] && p[i + 1] === p[i + 7]; if (naik && p[i + 1]! < T && p[i + 8]! > p[i + 5]!) for (const [q, l] of [[p, 3], [w, 3]] as const) for (let j = 0; j < l; j++) { const t = q[i + 3 + j]!; q[i + 3 + j] = q[i + 6 + j]!; q[i + 6 + j] = t; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals();
  const h = bagian(g, { w: 0xffffff, k: 1 }); (h.attributes.color!.array as Float32Array).set(w); return h;
}
const SERAGAM: Kulit = { w: 0x6e3c2a, k: 0.8, l: 0.5 }, GELAP: Kulit = { w: 0x2c1a16, k: 0.85, l: 0.5 }, PUDAR: Kulit = { w: 0x9a6a48, k: 0.85, l: 0.4 };
/** Prajurit mesin tua. Dua pose bergantian tiap ketukan, jadi seluruh barisan melangkah serempak. */
function prajurit(kiri: number): THREE.BufferGeometry {
  return gabung(...[-1, 1].flatMap((s) => { const angkat = s === kiri; return angkat ? [bagian(kotak(0.75, 1.7, 0.85), SERAGAM, [s * 0.62, 2.75, 0.62], [-1.05, 0, 0]), bagian(kotak(0.62, 1.7, 0.7), GELAP, [s * 0.62, 1.75, 1.35]), bagian(kotak(0.75, 0.35, 1.3), GELAP, [s * 0.62, 0.95, 1.6])] : [bagian(kotak(0.75, 3, 0.85), SERAGAM, [s * 0.62, 1.7, 0]), bagian(kotak(0.8, 0.35, 1.4), GELAP, [s * 0.62, 0.18, 0.2])]; }),
    bagian(kotak(2, 0.6, 1.15), GELAP, [0, 3.3, 0]), bagian(tabung(1.35, 0.95, 2.3, 6), SERAGAM, [0, 4.6, 0], [0, PI / 6, 0], [1, 1, 0.72]), bagian(kotak(1.3, 0.8, 0.2), PUDAR, [0, 4.9, 0.95]), bagian(kotak(1.3, 1.7, 0.6), GELAP, [0, 4.7, -1.05]),
    ...[-1, 1].map((s) => bagian(kotak(0.8, 0.55, 1), PUDAR, [s * 1.4, 5.6, 0], [0, 0, s * -0.3])), bagian(kotak(0.5, 2.1, 0.55), SERAGAM, [-1.55, 4.4, -kiri * 0.5], [kiri * 0.55, 0, 0]), bagian(kotak(0.5, 1.6, 0.55), SERAGAM, [1.5, 4.6, 0.4], [-0.9, 0, 0]),
    bagian(bola(0.72, 6), PUDAR, [0, 6.55, 0], [0, 0, 0], [1, 0.95, 1.05]), bagian(tabung(0.95, 0.98, 0.14, 8), GELAP, [0, 6.55, 0.08]), bagian(kotak(0.95, 0.26, 0.3), nyala(0xffa050, 5), [0, 6.3, 0.6]),
    bagian(kotak(0.18, 5, 0.26), GELAP, [1.35, 6, 0.55], [-0.12, 0, 0.05]), bagian(kotak(0.08, 1.3, 0.1), { w: 0xc8b8a0, k: 0.35, l: 1 }, [1.18, 9, 0.25], [-0.12, 0, 0.05]));
}
/** Tinggi lantai jembatan di letak x. Tengahnya melendut. */
const lendut = (x: number) => -15 * (1 - (x / 86) ** 2);
export const HIASAN = {
  tebingA: () => tebing(1), tebingB: () => tebing(2),
  prajurit: () => prajurit(1), prajuritLangkah: () => prajurit(-1),
  jembatanGantung: () => {
    const b: THREE.BufferGeometry[] = [], batang = (x: number, y: number, x2: number, y2: number, z: number, r: number, k: Kulit) => bagian(kotak(Math.hypot(x2 - x, y2 - y), r, r), k, [(x + x2) / 2, (y + y2) / 2, z], [0, 0, Math.atan2(y2 - y, x2 - x)]);
    for (let i = 0; i < 43; i++) { const x = -84 + i * 4; if (i % 13 !== 6) b.push(bagian(kotak(3.5, 0.4, 7.4), { w: i % 3 ? 0x5e3a28 : 0x744a32, k: 1 }, [x, lendut(x), 0], [0, 0, 0.348 * x / 86 + (hash(i, 5) - 0.5) * 0.08])); }
    for (const z of [-3.6, 3.6]) for (let i = 0; i < 20; i++) { const x = -86 + i * 8.6, u = x + 8.6, t = (v: number) => 26 * (v / 86) ** 2 - 9; b.push(batang(x, t(x), u, t(u), z, 0.42, BESI), batang(x, lendut(x) + 0.3, u, lendut(u) + 0.3, z, 0.3, KARAT)); if (i) b.push(bagian(kotak(0.16, t(x) - lendut(x), 0.16), BESI, [x, (t(x) + lendut(x)) / 2, z])); }
    for (const x of [-52, -17, 17, 52]) b.push(bagian(kotak(0.12, 2.2, 0.12), BESI, [x, lendut(x) - 1.2, 3.6]), bagian(bola(0.6, 8), nyala(0xffb060, 5), [x, lendut(x) - 2.6, 3.6], [0, 0, 0], 1, true));
    return gabung(...b);
  },
  /** Kabel telepon lapangan dengan bendera sinyal yang sudah sobek. */
  kabelLintang: () => gabung(...[0, 1, 2].flatMap((k) => { const y = (x: number) => k * 2.4 - (9 + k * 2) * (1 - (x / 90) ** 2), z = k * 3 - 3; return [...Array.from({ length: 18 }, (_, i) => { const x = -90 + i * 10, u = x + 10; return bagian(kotak(Math.hypot(10, y(u) - y(x)), 0.2, 0.2), BESI, [x + 5, (y(x) + y(u)) / 2, z], [0, 0, Math.atan2(y(u) - y(x), 10)]); }),
    ...(k === 1 ? Array.from({ length: 13 }, (_, i) => { const x = -60 + i * 10; return bagian(papan([[-1.3, 0], [1.3, 0], [0.9 - hash(i, 3), -3.4], [0.1, -2.2 - hash(i, 4) * 2], [-0.9, -3.8 + hash(i, 5)]], 0.05), { w: [0xb84a2a, 0xe0b080, 0x7a2a1c][i % 3]!, k: 1 }, [x, y(x) - 0.1, z], [-PI / 2, 0, 0]); }) : [])]; })),
  panji: () => gabung(bagian(tabung(0.12, 0.16, 17, 6), BESI, [0, 8.5, 0]), bagian(kotak(4.2, 0.2, 0.2), BESI, [0, 16, 0.2]), bagian(papan([[-1.9, 0], [1.9, 0], [1.9, -7.4], [1.1, -9.8], [0.3, -8], [-0.5, -10.6], [-1.2, -8.4], [-1.9, -9.4]], 0.08), { w: 0xffffff, k: 1 }, [0, 15.9, 0.25], [-PI / 2, 0, 0]), bagian(kotak(2.2, 0.5, 0.06), { w: 0x3a1410, k: 1 }, [0, 12.6, 0.42], [0, 0, 0.78]), bagian(kotak(2.2, 0.5, 0.06), { w: 0x3a1410, k: 1 }, [0, 12.6, 0.42], [0, 0, -0.78])),
  /** Air terjun pasir dari tepi teras, dengan debu yang mengepul di kakinya. */
  pasirTerjun: () => { const t = 60, g = lembar('jatuh', 13, t, 0xffc48c, 0.92, 2), p = g.attributes.position!; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + 4 + 15 * (1 - p.getY(i) / t) ** 1.4); return gabung(g, lembar('kabut', 34, 24, 0xe89a62, 0.6).translate(0, -7, 21), lembar('kabut', 22, 15, 0xf0b078, 0.5).translate(3, -4, 24)); },
  berkas: () => gabung(...[[0, 24, 0.3], [30, 13, 0.24], [-27, 17, 0.2]].map(([x, l, k], i) => lembar('berkas', l!, 230, 0xffc890, k!).translate(x!, 0, i * -9))),
  kabutDasar: () => gabung(lembar('kabut', 120, 46, 0xe08a50, 0.75), lembar('kabut', 80, 30, 0xf0a868, 0.6).translate(24, 8, -26)),
} satisfies Record<string, () => THREE.BufferGeometry>;
const RONA = [0xffffff, 0xf4e2d4, 0xe8cfc0, 0xfff0e0];
export const HIAS: DefHias<IdBenda | keyof typeof HIASAN> = {
  bahan: { tebingA: [8, 'batu'], tebingB: [8, 'batu'], bongkah: [26, 'batu'], prajurit: [190, 'lampu'], jembatanGantung: [2, 'lampu'], kabelLintang: [2, 'lampu'], panji: [10, 'kain'], pasirTerjun: [4, 'tirai'], berkas: [2, 'tirai'], kabutDasar: [2, 'tirai'] },
  isi: (a, t, n, h, ke, ragam) => {
    const s0 = ke * PETAK, L = (i: number, k: number, s: number) => tepi(i, k, s0 + s), miring = (i: number, k: number, s: number) => -k * (L(i, k, s + 4) - L(i, k, s - 4)) / 8, hadap = (k: number) => k * (-PI / 2 + 0.5);
    for (const k of [-1, 1]) {
      for (let i = 0; i < 3; i++) for (const s of [20, 60]) { const u = [1, 0.94, 1.3][i]!; t((ke + i + (s > 40 ? 1 : 0) + (k > 0 ? 1 : 0)) % 2 ? 'tebingA' : 'tebingB', k * L(i, k, s), TERAS[i]! - 62 * u, s, u, k * -PI / 2 + miring(i, k, s), pilih(a, RONA)); }
      // Barisan di teras bawah, dan yang berjaga di bibir teras atas. Sebagian tempatnya kosong.
      const baris = [1, 2, 2][ragam]!, padat = [0.62, 0.97, 0.9][ragam]!;
      for (let r = 0; r < baris; r++) for (let s = 2.5; s < PETAK; s += 5) if (a() < padat) t('prajurit', k * (L(0, k, s) + 3.5 + r * 4.6), TERAS[0], s, 0.96 + a() * 0.08, hadap(k), a() < 0.1 ? 0x201008 : 0xffffff);
      if (ragam) for (let s = 4; s < PETAK; s += 8) if (a() < 0.8) t('prajurit', k * (L(1, k, s) + 2.5), TERAS[1], s, 1.1, hadap(k));
      for (let s = 10; s < PETAK; s += ragam ? 20 : 40) t('panji', k * (L(0, k, s) + 17), TERAS[0], s, 1, k * (-PI / 2 + 0.7), pilih(a, [0xb83a22, 0x9a2c1c, 0xc85a30]));
      if (a() < [0.7, 0.45, 0.3][ragam]!) { const s = 12 + a() * 56; t('pasirTerjun', k * L(1, k, s), TERAS[0], s, 0.96, k * -PI / 2); }
      if (a() < 0.35) { const s = 12 + a() * 56; t('pasirTerjun', k * L(0, k, s), TERAS[0] - 60, s, 1, k * -PI / 2); }
    }
    for (let i = 0; i < 18 * n; i++) { const k = a() < 0.5 ? -1 : 1, s = a() * PETAK, x = L(0, k, s) + 20 + a() * 8; t('bongkah', k * x, h(k * x, s), s, 0.4 + a() * 1.1, a() * 6, 0xb4643c); }
    for (let i = 0; i < 5; i++) { const x = sisi(a, 0, 26); t('bongkah', x, -72, a() * PETAK, 1 + a() * 2.4, a() * 6, 0x9a5030); }
    if ((ragam === 1 && ke % 2 === 0) || (ke % 3 === 1 && ragam < 2) || ke % 5 === 2) {
      const s = 18 + a() * 40, y = TERAS[1] + 1 + a() * 6, r = (a() - 0.5) * 0.16; t('jembatanGantung', 0, y, s, 1, r);
      if (ragam === 1) for (let x = -58; x < 60; x += 5) if (a() < 0.9) t('prajurit', x, y + lendut(x) + 0.2, s + x * Math.sin(r), 0.92, PI / 2 + r);
    }
    if (a() < 0.3) t('kabelLintang', 0, 36 + a() * 12, a() * PETAK, 1, (a() - 0.5) * 0.4);
    if (ragam < 2 && ke % 2) t('berkas', -78 + a() * 24, -90, 20 + a() * 40, 1, 0, 0xffffff, 0, -0.72 - a() * 0.1);
    t('kabutDasar', (a() - 0.5) * 40, -74, a() * PETAK, 1); t('kabutDasar', (a() - 0.5) * 50, -62, a() * PETAK, 0.8);
  },
};
