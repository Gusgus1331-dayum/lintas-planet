// Titik awal untuk rasa dan tanah semua tempat di Mars. Tiap tempat boleh mengganti semuanya.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { bagian } from '../../rakit.ts';
import type { Tiga } from '../../rakit.ts';
import { derau, fbm, hash, mulus, punggung } from '../../relief.ts';
import type { OpsiBahan } from '../../bahan.ts';
import type { DefMedan } from '../../relief.ts';
import type { Suasana } from '../../tempat.ts';

export const dasar: Suasana = {
  surya: [-0.5, 0.16, -0.85], suryaWarna: 0xffb070, suryaKuat: 3.6, piringan: 0.014,
  langit: { atas: 0x7a1712, ufuk: 0xe8874a, tanah: 0x5a2418, terang: 0.7, campur: 0.9, debu: 1.2, serat: 0.6 }, pantul: 1.2, bintang: 0.7, kelip: 1,
  kabut: { padat: 0.0032, susut: 0.02, dasar: -12, batas: 0.95, warna: 0xffffff, terang: 0.95 },
  pajanan: 1, film: { terang: [1.06, 0.98, 0.92], gelap: [0.03, 0.01, 0.01], jenuh: 1.12 },
  medan: 'gurun', butir: { jenis: 'debu', warna: 0xffa060, warna2: 0xffd0a0, ukuran: 0.06, jumlah: 320, terang: 0.7 },
};
/** Kulit Fobos di langit. Satu untuk semua tempat, karena bahannya dipakai bersama. */
export const KULIT_FOBOS: OpsiBahan = { tekstur: 'tanah', skala: 0.07, kasar: 1, logam: 0, lekuk: 0.7 };
const TUA = new THREE.Color(0x7a2a18), MUDA = new THREE.Color(0xd06a3c);
export const bukit = (x: number, s: number) => -16 + (fbm(x * 0.018, s * 0.018) - 0.4) * 14 + mulus(30, 200, Math.abs(x)) * 24 * punggung(x * 0.006, s * 0.006, 3);
export const pasir: DefMedan = { lebar: 420, bahan: { tekstur: 'tanah', dunia: true, skala: 0.05, kasar: 1, logam: 0, lekuk: 1.1 }, tinggi: bukit, warna: (c, x, _y, s, ny) => { c.copy(TUA).lerp(MUDA, fbm(x * 0.03, s * 0.03, 3) * 0.6 + ny * 0.4); } };

/** Bukit pasir berpunggung tajam: curam di sisi teduh, landai di sisi yang menghadap angin. `arah` dan `jarak` mengatur letak punggungnya. */
export function gunduk(x: number, s: number, jarak: number, arah: readonly [number, number], benih: number): number {
  const w = (x * arah[0] + s * arah[1]) / jarak + (fbm(x * 0.7 / jarak + benih, s * 0.7 / jarak, 2) - 0.5) * 1.9, i = Math.floor(w), f = w - i, c = 0.34;
  const u = f / c, h = f < c ? 0.55 * mulus(0, 1, u) + 0.45 * u : ((1 - f) / (1 - c)) ** 1.35;
  // Tiap punggung naik turun sendiri di sepanjang jalurnya. Di kakinya tinggi selalu nol, jadi sambungannya tidak kelihatan.
  return h * mulus(0.22, 0.78, derau((x * arah[1] - s * arah[0]) / jarak * 0.8 + i * 5.3, i * 3.7 + benih));
}

/** Warnai benda yang sudah dirakit menurut letak titiknya. */
export function cat(g: THREE.BufferGeometry, f: (c: THREE.Color, x: number, y: number, z: number, ny: number) => void): THREE.BufferGeometry {
  const p = g.attributes.position!, n = g.attributes.normal!, w = g.attributes.color!, c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { c.setRGB(w.getX(i), w.getY(i), w.getZ(i)); f(c, p.getX(i), p.getY(i), p.getZ(i), n.getY(i)); w.setXYZ(i, c.r, c.g, c.b); }
  return g;
}
const LAPIS = [0xa8482a, 0xd08050, 0x8a3420, 0xe0a070, 0xb85a34, 0x742a1c].map((n) => new THREE.Color(n)), SERBUK = new THREE.Color(0xcf7446);
/** Warna batu berlapis di ketinggian ini. Bagian yang datar tertutup pasir. */
export const lapisan = (tebal: number, benih: number) => (c: THREE.Color, x: number, y: number, z: number, ny: number) => {
  const t = y / tebal + Math.sin(x * 0.11 + z * 0.07) * 0.35 + 90; c.copy(LAPIS[Math.floor(hash(Math.floor(t), benih) * 6)]!).lerp(SERBUK, mulus(0.55, 0.95, ny) * 0.8);
};
/** Batu berlapis yang dikikis angin. Lapisan keras menonjol, yang lunak masuk ke dalam. `bentuk` jari-jari menurut tinggi 0 sampai 1. */
export function berlapis(r: number, t: number, lapis: number, benih: number, bentuk: (u: number) => number, nx = 16, sk: Tiga = [1, 1, 1]): THREE.BufferGeometry {
  const g = mergeVertices(new THREE.CylinderGeometry(r, r, t, nx, lapis * 2 - 1).deleteAttribute('uv').deleteAttribute('normal')), p = g.attributes.position!;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), j = Math.round((p.getY(i) / t + 0.5) * (lapis * 2 - 1)), k = j >> 1, u = (k + (j % 2 ? 0.86 : 0.04)) / lapis, a = Math.atan2(z, x);
    const q = bentuk(u) * (0.8 + 0.26 * hash(k, benih)) * (0.78 + 0.5 * derau(Math.cos(a) * 1.7 + 9 + benih, Math.sin(a) * 1.7 + u * 1.2 + 9)) * (1 + (hash(i, benih) - 0.5) * 0.07);
    p.setXYZ(i, x * q * sk[0], u * t * sk[1], z * q * sk[2]);
  }
  return cat(bagian(g, { w: 0xffffff, k: 1 }), lapisan(t * sk[1] / lapis, benih));
}
