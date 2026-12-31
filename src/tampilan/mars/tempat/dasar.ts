// Titik awal untuk rasa dan tanah semua tempat di Mars. Tiap tempat boleh mengganti semuanya.
import * as THREE from 'three';
import { fbm, mulus, punggung } from '../../relief.ts';
import type { DefMedan } from '../../relief.ts';
import type { Suasana } from '../../tempat.ts';

export const dasar: Suasana = {
  surya: [-0.5, 0.16, -0.85], suryaWarna: 0xffb070, suryaKuat: 3.6, piringan: 0.014,
  langit: { atas: 0x7a1712, ufuk: 0xe8874a, tanah: 0x5a2418, terang: 0.7, campur: 0.9, debu: 1.2, serat: 0.6 }, pantul: 1.2, bintang: 0.5,
  kabut: { padat: 0.0032, susut: 0.02, dasar: -12, batas: 0.95, warna: 0xffffff, terang: 0.95 },
  pajanan: 1, film: { terang: [1.06, 0.98, 0.92], gelap: [0.03, 0.01, 0.01], jenuh: 1.12 },
  medan: 'gurun', butir: { jenis: 'debu', warna: 0xffa060, warna2: 0xffd0a0, ukuran: 0.06, jumlah: 320, terang: 0.7 },
};
const TUA = new THREE.Color(0x7a2a18), MUDA = new THREE.Color(0xd06a3c);
export const bukit = (x: number, s: number) => -16 + (fbm(x * 0.018, s * 0.018) - 0.4) * 14 + mulus(30, 200, Math.abs(x)) * 24 * punggung(x * 0.006, s * 0.006, 3);
export const pasir: DefMedan = { lebar: 420, bahan: { tekstur: 'tanah', dunia: true, skala: 0.05, kasar: 1, logam: 0, lekuk: 1.1 }, tinggi: bukit, warna: (c, x, _y, s, ny) => { c.copy(TUA).lerp(MUDA, fbm(x * 0.03, s * 0.03, 3) * 0.6 + ny * 0.4); } };
