// Gerbang Debu: bukit pasir di bawah Fobos yang baru terbit. Satu jalan panjang untuk empat stage, tiap stage mulai di petak yang berbeda:
// 0 tempat mendarat, 26 ladang ranjau, 56 gerbangnya, 100 padang sepi untuk Senja Biru.
import * as THREE from 'three';
import type { IdBenda } from '../../model.ts';
import { BESI, KARAT, NOL, PI, bagian, batu, bola, bubut, cincin, gabung, kotak, nyala, papan, tabung } from '../../rakit.ts';
import type { Kulit, Tiga } from '../../rakit.ts';
import { PETAK, derau, fbm, hash, kawah, mulus, pilih, sisi } from '../../relief.ts';
import type { DefHias, DefMedan } from '../../relief.ts';
import type { Raksasa, Suasana } from '../../tempat.ts';
import { KULIT_FOBOS, berlapis, cat, dasar, gunduk, lapisan, pasir } from './dasar.ts';

const fobos: Raksasa = { benda: 'fobosJauh', dari: [0.42, 0.07, -1], ke: [0.36, 0.3, -1], jarak: 900, skala: 24, putar: [0.12, 0.1, 0.16], bahan: KULIT_FOBOS };
export const SUASANA: Suasana = {
  ...dasar, surya: [-0.86, 0.2, -0.42], suryaWarna: 0xffb67a, suryaKuat: 4.4, bintang: 0.9, kelip: 1.15, puting: 0.8,
  langit: { atas: 0x5c1418, ufuk: 0xf09a62, tanah: 0x7c4636, terang: 0.72, campur: 0.94, debu: 1.2, serat: 0.45 }, pantul: 1.1,
  kabut: { padat: 0.0021, susut: 0.026, dasar: -13, batas: 0.95, warna: 0xffffff, terang: 0.98 },
  gunung: { arah: -0.2, lebar: 0.62, tinggi: 0.1, tebal: 0.5 },
  film: { terang: [1.04, 1, 0.94], gelap: [0.03, 0.014, 0.026], jenuh: 1.04 }, raksasa: fobos,
};
/** Rasa tiap stage di sini: pagi jernih, siang berdebu, lalu sore yang menyala menjelang Kompor. */
export const STAGE: Record<string, Partial<Suasana>> = {
  'Ladang Ranjau': {
    mulai: 26, surya: [-0.42, 0.62, -0.66], suryaWarna: 0xffd0a0, suryaKuat: 4, piringan: 0.012, bintang: 0.25, kelip: 0.5, puting: 1,
    langit: { atas: 0x9a4a2a, ufuk: 0xf2b27c, tanah: 0x7a3a22, terang: 0.82, campur: 0.95, debu: 2, serat: 0.8 }, pantul: 1.15,
    kabut: { padat: 0.0052, susut: 0.016, dasar: -13, batas: 0.97, warna: 0xffffff, terang: 0.98 },
    pajanan: 0.94, film: { terang: [1.05, 0.99, 0.9], gelap: [0.035, 0.016, 0.01], jenuh: 1.02 },
    gunung: { arah: 0.45, lebar: 0.62, tinggi: 0.1, tebal: 0.22 },
    butir: { jenis: 'debu', warna: 0xffb070, warna2: 0xffe0b8, ukuran: 0.075, jumlah: 640, terang: 0.8 },
    raksasa: { ...fobos, dari: [-0.4, 0.2, -1], ke: [-0.3, 0.32, -1], skala: 12 },
  },
  'Toa di Gerbang': {
    mulai: 56, surya: [-0.2, 0.085, -0.97], suryaWarna: 0xff7a3c, suryaKuat: 4.2, piringan: 0.024, bintang: 1.1, kelip: 1.5, puting: 0.6,
    langit: { atas: 0x380c1c, ufuk: 0xff7a38, tanah: 0x6a3230, terang: 0.7, campur: 0.92, debu: 2, serat: 0.9 }, pantul: 1.25,
    kabut: { padat: 0.003, susut: 0.022, dasar: -13, batas: 0.95, warna: 0xffffff, terang: 0.95 },
    pajanan: 1.04, film: { terang: [1.05, 0.98, 0.94], gelap: [0.036, 0.012, 0.034], jenuh: 1.03 },
    gunung: { arah: -0.72, lebar: 0.5, tinggi: 0.09, tebal: 0.5 },
    butir: { jenis: 'bara', warna: 0xff6a24, warna2: 0xffb050, ukuran: 0.05, jumlah: 260, terang: 2.6, ketukan: 0.5 },
    raksasa: { ...fobos, dari: [0.62, 0.3, -1], ke: [0.52, 0.38, -1], skala: 18 },
  },
};

const HITAM = new THREE.Color(0x46261f), TUA = new THREE.Color(0x96452a), MUDA = new THREE.Color(0xe39a62);
export const MEDAN: DefMedan = {
  ...pasir, bahan: { ...pasir.bahan, riak: 0.6, lekuk: 0.8 },
  tinggi: (x, s) => {
    const a = Math.abs(x), ladang = mulus(26, 28, s / PETAK) * mulus(57, 54, s / PETAK);
    const h = -13.4 + (fbm(x * 0.02, s * 0.02, 3) - 0.5) * 2.4 + gunduk(x, s, 44, [-0.86, 0.5], 3) * (1.8 + 7 * mulus(16, 70, a)) + gunduk(x, s, 150, [-0.8, 0.6], 11) * mulus(24, 140, a) * 38 + (ladang > 0 ? kawah(x, s, 30, 0.5) * 0.85 * ladang : 0);
    const atap = -10.6 + Math.max(0, a - 18) * 0.28 + Math.max(0, a - 52) * 0.7; // yang jauh di depan tidak boleh tertutup bukit, juga waktu jalannya menikung
    return h < atap ? h : atap + (h - atap) * 0.2;
  },
  warna: (c, x, y, s, ny) => { c.copy(TUA).lerp(MUDA, mulus(0.72, 1, ny) * (0.35 + 0.65 * fbm(x * 0.03, s * 0.03, 3))).lerp(HITAM, mulus(0.52, 0.72, fbm(x * 0.016 + 40, s * 0.03, 3)) * mulus(-9, -13.5, y) * 0.75); },
};

const CAT_TUA: Kulit = { w: 0x8a5f48, k: 0.85, l: 0.5 }, KREM: Kulit = { w: 0xd2b494, k: 0.9, l: 0.2 }, ARANG: Kulit = { w: 0x231a18, k: 0.95, l: 0.3 }, KAYU: Kulit = { w: 0x5a3a2a, k: 1 };
const corong = (p: Tiga, r: Tiga, s = 1) => gabung(bagian(bubut([[0, 0.28], [0.9, 0.42], [1.9, 0.95], [2.4, 1.55], [2.46, 1.5], [1.9, 0.8], [0.6, 0.2]], 14), KARAT, p, r, s, true), bagian(tabung(0.42, 0.42, 0.9, 10), BESI, p, [r[0] + PI / 2, r[1], r[2]], s));
/** Batang tipis dari titik ke titik. */
const kawat = (a: Tiga, b: Tiga, t: number, k: Kulit) => { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), l = d.length(), m = A.addScaledVector(d, 0.5), q = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); return bagian(kotak(t, l, t), k, [m.x, m.y, m.z], [q.x, q.y, q.z]); };

/** Lengkung batu yang melangkahi jalan. Kakinya di luar arena dan perutnya jauh di atas kapal. */
function lengkung(): THREE.BufferGeometry {
  const n = 44, m = 12, g = new THREE.CylinderGeometry(1, 1, 1, m, n, true).deleteAttribute('uv').deleteAttribute('normal'), p = g.attributes.position!;
  const titik = (t: number): [number, number] => [-Math.cos(t * PI) * (43 + Math.sin(t * 9) * 1.5), Math.sin(t * PI) ** 0.62 * (45 + 4 * Math.sin(t * PI * 1.4)) - 4];
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) + 0.5, a = Math.atan2(p.getZ(i), p.getX(i)), [x, y] = titik(t), [x2, y2] = titik(Math.min(1, t + 0.01)), [x1, y1] = titik(Math.max(0, t - 0.01)), l = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / l, ny = (x2 - x1) / l;
    const c = Math.cos(a), k = Math.abs(t * 2 - 1), tebal = (4.4 + 6.5 * k ** 3 + 1.6 * Math.sin(t * 13)) * (0.72 + 0.5 * derau(c * 1.6 + t * 14 + 20, Math.sin(a) * 1.6 + 20)), py = y + ny * c * tebal, ledeng = 0.86 + 0.26 * hash(Math.floor(py / 2.6), 5);
    p.setXYZ(i, x + nx * c * tebal * ledeng, py, Math.sin(a) * tebal * 1.35 * ledeng);
  }
  return cat(bagian(g, { w: 0xffffff, k: 1 }), lapisan(2.6, 5));
}
/** Prajurit raksasa yang terkubur sampai dada, tangannya masih menggapai ke atas. */
function patung(): THREE.BufferGeometry {
  const jari = (x: number, k: number, l: number) => [bagian(kotak(0.95, l, 1), BESI, [x, 25.4 + l / 2, 1.2], [0.25, 0, k]), bagian(kotak(0.85, l * 0.8, 0.9), CAT_TUA, [x - Math.sin(k) * l, 25.4 + l * 1.25, 2.6], [1.1, 0, k])];
  const tangan = gabung(bagian(tabung(2.1, 2.5, 9, 10), BESI, [0, 8.5, 0]), bagian(kotak(4.2, 9.6, 4), CAT_TUA, [0, 16.6, 0]), bagian(kotak(4.5, 1.2, 4.4), KREM, [0, 19.4, 0]), bagian(tabung(1.2, 1.2, 1.8, 8), BESI, [0, 22, 0]), bagian(kotak(4.8, 3.4, 1.8), CAT_TUA, [0, 24, 0.4]), ...jari(-1.8, 0.16, 2.5), ...jari(-0.6, 0.04, 3), ...jari(0.6, -0.06, 2.8), ...jari(1.8, -0.2, 2.2), bagian(kotak(1, 3, 1), BESI, [3, 24.6, 1.2], [0.4, 0, -0.8]));
  return gabung(
    bagian(tabung(7, 9, 13, 10), CAT_TUA, [0, -0.6, 0], NOL, [1, 1, 0.72]), bagian(kotak(12.4, 6.4, 2.6), CAT_TUA, [0, 1.6, 5.4], [-0.16, 0, 0]), bagian(kotak(5.4, 2.4, 0.5), KREM, [-2.6, 2.4, 6.9], [-0.16, 0, 0]), ...[0, 1, 2].map((i) => bagian(kotak(3.4, 0.34, 0.5), ARANG, [3.6, 0.9 + i * 0.9, 6.9 - i * 0.12], [-0.16, 0, 0])),
    bagian(cincin(3.5, 0.9, 16, 6), BESI, [0, 6, 0.4], [PI / 2, 0, 0]), bagian(tabung(2.4, 2.8, 2.4, 10), ARANG, [0, 6.8, 0.4]),
    bagian(bola(4.8, 16), CAT_TUA, [0, 11.2, 0.4], NOL, [1, 0.94, 1.02], true), bagian(tabung(5.1, 5.5, 1.1, 18), KARAT, [0, 12, 0.4]), bagian(kotak(1, 2.2, 8), KREM, [0, 15.4, 0]), bagian(kotak(7, 4.6, 2.6), BESI, [0, 9.4, 4]), bagian(kotak(6, 1.1, 0.5), ARANG, [0, 10.5, 5.2]), bagian(bola(0.5, 10), nyala(0xff7a34, 1.6), [1.6, 10.5, 5.4], NOL, 1, true), ...[-1.8, -0.6, 0.6, 1.8].map((x) => bagian(kotak(0.4, 1.9, 0.4), ARANG, [x, 8.3, 5.3])),
    bagian(tabung(0.12, 0.16, 7, 5), BESI, [-4.8, 16.6, 0], [0, 0, 0.24]), bagian(tabung(0.1, 0.12, 3, 5), BESI, [-6.6, 20.4, 0], [0, 0, 1.3]),
    ...[-1, 1].flatMap((s) => [bagian(bola(4.9, 14), CAT_TUA, [s * 10.2, 4.4, 0], [0, 0, s * -0.3], [1, 0.9, 1], true), bagian(cincin(4.3, 0.6, 18, 6), KARAT, [s * 10.5, 2.8, 0], [PI / 2, s * 0.3, 0])]), tangan.applyMatrix4(new THREE.Matrix4().makeRotationZ(-0.42).setPosition(12, -2.4, 0)));
}
function tank(): THREE.BufferGeometry {
  const rantai = (x: number) => Array.from({ length: 34 }, (_, i) => { const u = i / 34 * 2, atas = u < 1, t = u % 1; return bagian(kotak(2.5, 0.34, 0.78), i % 9 ? BESI : KARAT, [x, atas ? 3.5 - Math.max(0, Math.abs(t - 0.5) - 0.38) * 6 : 0.2 + Math.max(0, Math.abs(t - 0.5) - 0.38) * 7, (atas ? t - 0.5 : 0.5 - t) * 15], [0, 0, 0]); });
  return gabung(bagian(kotak(6.4, 2.4, 13), CAT_TUA, [0, 2.6, 0]), bagian(kotak(8.8, 0.7, 13.6), KARAT, [0, 4, 0]), bagian(kotak(6.2, 2.4, 3.2), CAT_TUA, [0, 3, 6.8], [0.7, 0, 0]), bagian(tabung(2.7, 3.7, 2.2, 8), CAT_TUA, [0, 5.4, -0.6]), bagian(kotak(2.6, 1.4, 1.4), BESI, [0, 5.4, 2.6]), bagian(tabung(0.42, 0.55, 9, 10), BESI, [0.2, 4.6, 7], [PI / 2 + 0.2, 0, 0.03]), bagian(tabung(0.7, 0.7, 1, 10), KARAT, [0.34, 3.7, 11.2], [PI / 2 + 0.2, 0, 0.03]), bagian(tabung(1.1, 1.1, 0.24, 12), KARAT, [-0.8, 7, -1.8], [1.1, 0, 0]), bagian(tabung(0.06, 0.08, 6, 4), BESI, [1.9, 8.6, -2], [-0.2, 0, -0.3]),
    ...[-3.9, 3.9].flatMap((x) => [...rantai(x), ...[-5.4, -2.7, 0, 2.7, 5.4].map((z) => bagian(tabung(1.25, 1.25, 1.7, 12), z ? KARAT : BESI, [x, 1.75, z], [0, 0, PI / 2]))]), bagian(kotak(3, 1.4, 0.1), KREM, [-2.2, 5.6, 2.1], [0, 0.5, 0]));
}
/** Tiang pengeras suara. Yang di gerbang masih menyala, yang di gurun sudah miring. */
const toa = (hidup: boolean) => gabung(bagian(tabung(0.24, 0.36, 15, 8), KARAT, [0, 6.6, 0]), bagian(kotak(4.6, 0.3, 0.3), BESI, [0, 12.6, 0]), bagian(kotak(0.24, 2.6, 0.24), BESI, [1.2, 11.6, 0], [0, 0, 0.8]), corong([-1.9, 12.6, 0.2], [0.12, -0.5, 0]), corong([1.9, 12.7, 0.2], [0.1, 0.5, 0]), corong([0, 14, 0.2], [0.05, 0, 0], 1.25), bagian(kotak(1.3, 1.8, 0.9), CAT_TUA, [0, 4, 0.4]), bagian(bola(0.24, 8), hidup ? nyala(0xff4a24, 6) : ARANG, [0.3, 4.4, 0.95]), kawat([-2.2, 12.5, 0], [-3.4, 5.5, 0.6], 0.07, ARANG), kawat([-3.4, 5.5, 0.6], [-3.1, 2.2, 0.8], 0.07, ARANG));
/** Gerbang markas lama: dua menara di luar arena dan palang di atasnya, penuh corong yang menghadap ke yang datang. */
function gerbang(): THREE.BufferGeometry {
  const menara = (s: number) => { const x = s * 37; return [bagian(kotak(15, 30, 14), CAT_TUA, [x, 9, 0]), bagian(kotak(12.4, 26, 11.6), CAT_TUA, [x, 34, 0]), ...[-4, 8, 20.6, 31, 42].map((y, i) => bagian(kotak(i > 2 ? 13.4 : 16, 1.5, i > 2 ? 12.6 : 15), KARAT, [x, y, 0])), ...[-1, 0, 1].map((k) => bagian(kotak(1.1, 28, 1.2), BESI, [x + k * 5, 9, 7.2])),
    bagian(kotak(7, 3, 0.6), ARANG, [x, 37, 6]), bagian(kotak(5.8, 0.7, 0.4), nyala(0xff6a2c, 3.4), [x, 37, 6.3]), bagian(kotak(3, 9, 0.5), KREM, [x - s * 2, 24, 6.2]), bagian(tabung(0.2, 0.3, 14, 6), BESI, [x + s * 3, 53, 0]), bagian(bola(0.5, 8), nyala(0xff3a1c, 7), [x + s * 3, 60, 0], NOL, 1, true), bagian(batu(9, 40 + s, 0.4, 2, [1.3, 0.5, 1.1]), { w: 0x8c3a22, k: 1 }, [x + s * 4, -3, 8])]; };
  return gabung(...menara(-1), ...menara(1), ...[41, 46.4].flatMap((y) => [-2.4, 2.4].map((z) => bagian(kotak(62, 1.1, 1.1), KARAT, [0, y, z]))), ...Array.from({ length: 14 }, (_, i) => bagian(kotak(0.5, 6.8, 0.5), i % 2 ? BESI : KARAT, [i * 4.6 - 29.9, 43.7, i % 2 ? 2.4 : -2.4], [0, 0, i % 2 ? 0.64 : -0.64])), bagian(kotak(20, 5.4, 1), CAT_TUA, [0, 48, 2.8]), bagian(kotak(18.4, 0.5, 0.3), KREM, [0, 49.8, 3.4]), bagian(kotak(18.4, 0.5, 0.3), KREM, [0, 46.2, 3.4]),
    ...Array.from({ length: 5 }, (_, i) => corong([i * 3.6 - 7.2, 48, 3.4], [0.28, (i - 2) * 0.12, 0], 1.1)), ...[-26, -21, 21, 26].map((x) => corong([x, 40.4, 3], [0.4, x * -0.01, 0], 1.9)), ...[-15, 14].flatMap((x, i) => Array.from({ length: 4 + i * 3 }, (_, j) => bagian(cincin(0.55, 0.16, 8, 4), BESI, [x, 39.8 - j * 0.95, 0], [0, j % 2 ? PI / 2 : 0, 0]))));
}
/** Pagar kawat berduri, empat tiang miring sepanjang 15 satuan. */
function pagar(): THREE.BufferGeometry {
  const tiang = [[-0.2, 3.3], [0.35, 3.1], [-0.1, 3.5], [0.7, 2.4]] as const, z = (i: number) => 7.5 - i * 5, pucuk = (i: number, u: number): Tiga => [tiang[i]![0] * u, tiang[i]![1] * u, z(i)];
  return gabung(...tiang.map(([x, y], i) => kawat([-x * 0.2, -1, z(i)], [x * 1.1, y * 1.08, z(i)], 0.3, i % 2 ? KAYU : KARAT)), ...[0, 1, 2].flatMap((i) => [0.92, 0.55].flatMap((u, j) => { if (i === 2 && !j) return []; const a = pucuk(i, u), b = pucuk(i + 1, u), m: Tiga = [(a[0] + b[0]) / 2 + 0.1, (a[1] + b[1]) / 2 - 0.45 - j * 0.2, (a[2] + b[2]) / 2]; return [kawat(a, m, 0.07, BESI), kawat(m, b, 0.07, BESI), ...[a, m, b].map((q, k) => bagian(kotak(0.05, 0.5, 0.05), KARAT, [q[0], q[1], q[2] - 1.2], [0.7, 0, k + 0.7]))]; })));
}

/** Benda yang cuma dipakai di sini. Namanya tidak boleh sama dengan benda tempat lain. */
export const HIASAN = {
  gurunMesa: () => berlapis(27, 46, 10, 21, (u) => 1.28 - 0.5 * u + 0.1 * Math.sin(u * 9), 22, [1.25, 1, 1]),
  gurunMenara: () => berlapis(9, 58, 14, 33, (u) => 1.5 - 1.15 * u ** 0.6 + 0.2 * mulus(0.7, 0.86, u), 13),
  gurunJamur: () => berlapis(4.2, 11, 7, 47, (u) => 1 - 0.62 * mulus(0, 0.42, u) + 0.72 * mulus(0.4, 0.74, u) - 0.62 * mulus(0.74, 1, u), 13, [1.25, 1.1, 0.85]),
  gurunSirip: () => berlapis(5, 9, 6, 58, (u) => 1.1 - 0.7 * u ** 1.4, 14, [0.7, 1, 2.6]),
  gurunLengkung: lengkung, gurunPatung: patung, gurunTank: tank, gurunGerbang: gerbang, gurunPagar: pagar, gurunToa: () => toa(false), gurunToaHidup: () => toa(true),
  /** Bekas rantai di pasir, sepanjang empat satuan. */
  gurunJejak: () => gabung(...[-2.4, 2.4].flatMap((x) => [...Array.from({ length: 5 }, (_, i) => bagian(kotak(1.5, 0.5, 0.36), { w: 0x6a2a1a, k: 1 }, [x, -0.16, i * 0.8 - 1.6])), bagian(kotak(0.24, 0.5, 4), { w: 0x8c3a22, k: 1 }, [x + 0.95 * Math.sign(x), -0.1, 0])])),
  gurunLandak: () => gabung(...([[0.62, 0, 0.62], [-0.62, 0.5, 0.62], [0, 0.3, -0.95]] as const).map((r) => bagian(kotak(0.5, 6.4, 0.5), KARAT, [0, 1.6, 0], [...r]))),
  gurunHelm: () => gabung(bagian(kotak(0.16, 2.6, 0.16), KAYU, [0, 1, 0]), bagian(kotak(1, 0.14, 0.14), KAYU, [0, 1.7, 0]), bagian(new THREE.SphereGeometry(0.62, 10, 5, 0, PI * 2, 0, PI * 0.55), CAT_TUA, [0.05, 2.1, 0], [0.12, 0, 0.16], 1, true), bagian(tabung(0.72, 0.76, 0.14, 12), KARAT, [0.05, 2.06, 0], [0.12, 0, 0.16])),
  gurunPapan: () => gabung(bagian(kotak(0.18, 3.6, 0.18), KAYU, [0, 1.2, 0]), bagian(papan([[-1.15, 0], [1.15, 0], [0, 1.95]], 0.1), { w: 0xe0a83a, k: 0.9, n: 0.1 }, [0, 2.1, 0.1], [-PI / 2, 0, 0]), bagian(kotak(0.2, 0.75, 0.1), ARANG, [0, 3, 0.26]), bagian(kotak(0.2, 0.2, 0.1), ARANG, [0, 2.42, 0.26])),
  /** Kain panji robek yang masih tergantung di gerbang. */
  gurunPanji: () => gabung(bagian(kotak(6, 0.3, 0.3), BESI, [0, 0, 0]), bagian(papan([[-2.7, 0], [2.7, 0], [2.6, -9], [1.6, -13.4], [0.9, -9.6], [-0.2, -15], [-1.1, -10.4], [-2, -12.6], [-2.6, -7]], 0.06), { w: 0xffffff, k: 1, n: 0.06 }, NOL, [-PI / 2, 0, 0])),
} satisfies Record<string, () => THREE.BufferGeometry>;

const BATU = [0xd88a5c, 0xb86040, 0xe8a878, 0x9c4c34], PUTIH = 0xffffff, miring = (h: (x: number, s: number) => number, x: number, s: number) => Math.atan((h(x, s + 2) - h(x, s - 2)) / 4);
const jalur = (s: number) => 12 * Math.sin(s * 0.0075) + 6 * Math.sin(s * 0.019 + 1);
export const HIAS: DefHias<IdBenda | keyof typeof HIASAN> | undefined = {
  bahan: { bongkah: [44, 'batu'], gurunMesa: [3, 'batu'], gurunMenara: [3, 'batu'], gurunJamur: [9, 'batu'], gurunSirip: [8, 'batu'], gurunLengkung: [1, 'batu'], gurunPatung: [1, 'karat'], gurunTank: [2, 'karat'], gurunGerbang: [1, 'lampu'], gurunPagar: [10, 'karat'], gurunToa: [2, 'karat'], gurunToaHidup: [3, 'lampu'], gurunJejak: [20, 'batu'], gurunLandak: [9, 'karat'], gurunHelm: [70, 'karat'], gurunPapan: [5, 'kayu'], gurunPanji: [3, 'kain'] },
  isi: (a, t, n, h, ke) => {
    const ladang = ke >= 26 && ke < 55, markas = ke >= 56 && ke < 98, sepi = ke >= 98;
    /** Pemandangan yang diingat. Petak yang memilikinya tidak diisi batu besar atau pagar, supaya lapang. */
    const utama = ({ 7: 'lengkung', 13: 'patung', 19: 'tank', 31: 'helm', 37: 'tank', 43: 'patung', 50: 'lengkung', 63: 'gerbang', 104: 'patung', 110: 'lengkung' } as Record<number, string>)[ke] ?? (ke % 9 === 3 ? 'kebun' : '');
    for (const k of [-1, 1]) if (a() < 0.55) { const x = k * (165 + a() * 150), s = a() * PETAK; t('gurunMesa', x, h(x, s) - 9, s, 0.7 + a() * 0.8, a() * 6, pilih(a, BATU)); }
    if (a() < 0.4) { const x = sisi(a, 110, 240), s = a() * PETAK; t('gurunMenara', x, h(x, s) - 5, s, 0.6 + a() * 0.6, a() * 6, pilih(a, BATU)); }
    for (let i = 0; i < (utama ? 12 : 26) * n; i++) { const x = sisi(a, utama ? 40 : 21, 150), s = a() * PETAK; t('bongkah', x, h(x, s) - 0.3, s, (Math.abs(x) < 30 ? 0.3 : 0.45) + a() ** 3 * 2.2, a() * 6, pilih(a, BATU), a() * 0.5); }
    for (let i = 0; i < 6; i++) { const x = (a() - 0.5) * 34, s = a() * PETAK; t('bongkah', x, h(x, s), s, 0.14 + a() * 0.22, a() * 6, pilih(a, BATU)); }
    if (!utama) for (let i = 0; i < 2 * n; i++) if (a() < 0.5) { const x = sisi(a, 40, 100), s = a() * PETAK; t(a() < 0.5 ? 'gurunSirip' : 'gurunJamur', x, h(x, s) - 1, s, 0.8 + a() * 0.9, -0.5 + a() * 0.5, pilih(a, BATU)); }
    // Jejak rantai memotong gurun, tenggelam di beberapa tempat, dan berakhir di bangkai yang membuatnya.
    if (!sepi && ke !== 20 && ke !== 38) for (let s = 2; s < (utama === 'tank' ? 40 : PETAK); s += 4) { const g = ke * PETAK + s, x = jalur(g) + (utama === 'tank' ? mulus(0, 44, s) * 26 : 0); if (derau(g * 0.035, 7) > 0.42) t('gurunJejak', x, h(x, s), s, 1, -Math.atan((jalur(g + 2) - jalur(g - 2)) / 4), PUTIH, miring(h, x, s), Math.atan((h(x + 2, s) - h(x - 2, s)) / 4)); }
    if (!utama && !sepi && (ladang || markas || ke % 5 < 2)) for (const k of ladang ? [-1, 1] : [ke % 2 ? 1 : -1]) for (let i = 0; i < 5; i++) if (a() < 0.78) { const s = i * 16 + 8, x = k * (25.5 + derau(ke + i * 0.2, k) * 5); t('gurunPagar', x, h(x, s) - 0.2, s, 1, (a() - 0.5) * 0.16, PUTIH, miring(h, x, s), (a() - 0.5) * 0.3); }
    if (ladang && !utama) { for (let i = 0; i < 3; i++) { const x = (a() < 0.5 ? -1 : 1) * (23 + a() * 2), s = a() * PETAK; t('gurunPapan', x, h(x, s) - 0.4, s, 1.1, (a() - 0.5) * 0.8, PUTIH, 0, (a() - 0.5) * 0.5); } }
    if ((ladang || markas) && !utama) for (let i = 0; i < 3 * n; i++) { const x = sisi(a, 30, 62), s = a() * PETAK; t('gurunLandak', x, h(x, s), s, 0.9 + a() * 0.5, a() * 6, PUTIH, a() * 0.3); }
    if (!markas && !sepi && !utama && a() < 0.3) { const x = sisi(a, 34, 44), s = a() * PETAK; t('gurunToa', x, h(x, s) - 1, s, 1, x > 0 ? -0.5 : 0.5, PUTIH, (a() - 0.5) * 0.3, x > 0 ? 0.22 : -0.22); }
    if (markas && utama !== 'gerbang') for (const k of [-1, 1]) if ((ke + (k > 0 ? 1 : 0)) % 2) { const x = k * 33, s = 30 + a() * 20; t('gurunToaHidup', x, h(x, s) - 1, s, 1.35, k * -0.4); }
    if (utama === 'kebun') for (let i = 0; i < 7; i++) { const x = sisi(a, 30, 84), s = a() * PETAK; t('gurunJamur', x, h(x, s) - 0.8, s, 0.7 + a() ** 2 * 1.5, a() * 6, pilih(a, BATU)); }
    else if (utama === 'lengkung') t('gurunLengkung', 0, -14, 40, 1, (ke % 3 - 1) * 0.14);
    else if (utama === 'patung') { const k = ke === 13 ? -1 : 1, x = k * 47; t('gurunPatung', x, h(x, 40) - 2.4, 40, ke === 13 ? 1.25 : 1.05, k * -0.5, PUTIH, -0.12, k * 0.16); for (let i = 0; i < 3; i++) { const u = k * (30 + a() * 34), s = 20 + a() * 40; t('gurunLandak', u, h(u, s) - 0.6, s, 1, a() * 6); } }
    else if (utama === 'tank') { const x = jalur(ke * PETAK + 44) + 26; t('gurunTank', x, h(x, 46) - 0.9, 46, 1.15, PI - 0.35, PUTIH, -0.1, 0.14); }
    else if (utama === 'helm') for (let i = 0; i < 60; i++) { const x = (i % 2 ? 1 : -1) * (25 + (i % 10 >> 1) * 5), s = 8 + Math.floor(i / 10) * 11; t('gurunHelm', x, h(x, s) - 0.3, s, 1.5, (a() - 0.5) * 0.3, PUTIH, (a() - 0.5) * 0.2, (a() - 0.5) * 0.3); }
    else if (utama === 'gerbang') { t('gurunGerbang', 0, -14, 40); for (const x of [-37, 37, 0]) t('gurunPanji', x, x ? 13.5 : 26.4, x ? 32.4 : 40, x ? 1.25 : 0.62, 0, 0xc83a24); }
  },
};
