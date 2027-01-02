// Potongan dasar untuk merakit semua benda: kotak, tabung, batu, dan kulitnya. model.ts dan folder planet sama-sama memakai ini.
// Berkas ini tidak mengimpor berkas benda mana pun, jadi folder planet boleh memakainya tanpa saling menunggu.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { buatAcak } from '../aturan/acak.ts';

export const WARNA = { kapal: 0xf0ab2a, krem: 0xf3e6cb, asing: 0x5dffb4, bahaya: 0xff5a36, serpih: 0xffc95a, gelap: 0x1c2529, pos: 0xc8332b };
export type Tiga = readonly [number, number, number];
/** w warna, k kekasaran, l logam, n nyala */
export interface Kulit { w: number; k?: number; l?: number; n?: number }
export const NOL: Tiga = [0, 0, 0], PI = Math.PI;
const warna = new THREE.Color();

/** Skala minus membalik arah segitiga, jadi sisi luarnya hilang kalau tidak dibalik lagi. */
function balik(g: THREE.BufferGeometry) {
  for (const a of Object.values(g.attributes) as THREE.BufferAttribute[]) for (let i = 0, k = a.itemSize, r = a.array; i < r.length; i += k * 3) for (let j = i + k; j < i + k * 2; j++) { const t = r[j]!; r[j] = r[j + k]!; r[j + k] = t; }
}
export function bagian(g: THREE.BufferGeometry, k: Kulit, p: Tiga = NOL, r: Tiga = NOL, s: Tiga | number = 1, halus = false): THREE.BufferGeometry {
  for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a);
  // Dipindah selagi titiknya masih berbagi, jadi hitungannya jauh lebih sedikit.
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s)));
  const h = g.index ? g.toNonIndexed() : g;
  if (typeof s !== 'number' && s[0] * s[1] * s[2] < 0) balik(h);
  if (!halus) h.computeVertexNormals();
  const n = h.attributes.position!.count, w = new Float32Array(n * 3), m = new Float32Array(n * 3);
  warna.set(k.w);
  const kasar = k.k ?? 0.8, logam = k.l ?? 0, terang = k.n ?? 0;
  for (let i = 0; i < n * 3; i += 3) { w[i] = warna.r; w[i + 1] = warna.g; w[i + 2] = warna.b; m[i] = kasar; m[i + 1] = logam; m[i + 2] = terang; }
  h.setAttribute('color', new THREE.BufferAttribute(w, 3));
  h.setAttribute('aMat', new THREE.BufferAttribute(m, 3));
  return h;
}
export const gabung = (...g: THREE.BufferGeometry[]) => mergeGeometries(g)!;

export const kotak = (x: number, y: number, z: number) => new THREE.BoxGeometry(x, y, z);
export const tabung = (a: number, b: number, t: number, n = 12) => new THREE.CylinderGeometry(a, b, t, n);
export const bola = (r: number, n = 12) => new THREE.SphereGeometry(r, n, Math.max(6, n - 4));
export const kerucut = (r: number, t: number, n = 8) => new THREE.ConeGeometry(r, t, n);
export const cincin = (r: number, t: number, n = 24, m = 8, busur = PI * 2) => new THREE.TorusGeometry(r, t, m, n, busur);
/** Benda putar sepanjang z. Titik: [z, jari-jari]. */
export const bubut = (t: readonly (readonly [number, number])[], n = 18) => new THREE.LatheGeometry(t.map(([z, r]) => new THREE.Vector2(r, z)), n).rotateX(PI / 2);
export const papan = (titik: readonly (readonly [number, number])[], tebal: number) => new THREE.ExtrudeGeometry(new THREE.Shape(titik.map(([x, y]) => new THREE.Vector2(x, y))), { depth: tebal, bevelEnabled: true, bevelSize: tebal * 0.35, bevelThickness: tebal * 0.35, bevelSegments: 1 }).rotateX(PI / 2);

/** Batu: bola yang ditarik-tarik derau. */
export function batu(r: number, benih: number, kasar = 0.35, detail = 2, sk: Tiga = [1, 1, 1]): THREE.BufferGeometry {
  const g = mergeVertices(new THREE.IcosahedronGeometry(r, detail).deleteAttribute('uv').deleteAttribute('normal')), p = g.attributes.position!, a = buatAcak(benih), v = new THREE.Vector3();
  const arah = Array.from({ length: 14 }, () => ({ d: new THREE.Vector3(a() - 0.5, a() - 0.5, a() - 0.5).normalize(), t: 0.55 + a() * 0.35 }));
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const n = v.clone().normalize();
    for (const q of arah) { const x = n.dot(q.d); if (x > q.t) v.addScaledVector(q.d, -(x - q.t) * r * (kasar * 2.4)); } // dipapas bidang
    v.multiplyScalar(1 + (a() - 0.5) * kasar * 0.35);
    p.setXYZ(i, v.x * sk[0], v.y * sk[1], v.z * sk[2]);
  }
  return g;
}
/** Tiang tegak bergelombang untuk rintangan. Jari-jari rata-rata sama dengan area kenanya. */
export function tiang(r: number, bawah: number, atas: number, benih: number, kasar: number, nx = 14, ny = 22, bentuk: (t: number) => number = () => 1): THREE.BufferGeometry {
  const g = mergeVertices(new THREE.CylinderGeometry(r, r, atas - bawah, nx, ny).deleteAttribute('uv').deleteAttribute('normal')), p = g.attributes.position!, a = buatAcak(benih);
  const gel = Array.from({ length: 5 }, () => [a() * 6.3, 0.2 + a() * 0.5, Math.floor(1 + a() * 4)] as const);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), sudut = Math.atan2(z, x), t = (y + (atas - bawah) / 2) / (atas - bawah);
    let k = 1; for (const [f, q, n] of gel) k += Math.sin(y * q + f + sudut * n) * kasar * 0.22;
    k *= (1 + (a() - 0.5) * kasar * 0.4) * bentuk(t);
    p.setXYZ(i, x * k, y + (atas + bawah) / 2, z * k);
  }
  return g;
}

/** Kaki batu yang melebar sampai dasar jurang, supaya yang berdiri di atasnya tidak melayang. Dasar terdalam di Mars ada di -98. */
export const kaki = (r: number, atas: number, benih: number) => tiang(r, -106, atas, benih, 0.5, 9, 14, (t) => 1 + 1.7 * Math.max(0, 1 - t) ** 1.6);

export const LOGAM: Kulit = { w: 0x8d979c, k: 0.7, l: 1 }, BESI: Kulit = { w: 0x3a4348, k: 0.75, l: 0.9 }, KULIT_MUSUH: Kulit = { w: 0x4a2a2c, k: 0.6, l: 0.8 }, KARAT: Kulit = { w: 0x8a4a2a, k: 0.95, l: 0.5 };
export const nyala = (w: number, n = 4): Kulit => ({ w, k: 0.4, n });
export const PUTIH = nyala(0xffffff, 1);
