// Dua bola yang dilihat dari jauh: Mars waktu kapal baru datang, dan Deimos di atas Olympus. Warnanya dilukis per titik.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { buatAcak } from '../../aturan/acak.ts';
import { bagian } from '../rakit.ts';
import { fbm, mulus, punggung } from '../relief.ts';

/** Bola bertitik rapat. `bentuk` memberi jari-jari dan mengisi warna untuk satu arah. */
export function bola(rinci: number, bentuk: (n: THREE.Vector3, c: THREE.Color) => number): THREE.BufferGeometry {
  const g = mergeVertices(new THREE.IcosahedronGeometry(1, rinci).deleteAttribute('uv').deleteAttribute('normal')), p = g.attributes.position!, n = new THREE.Vector3(), c = new THREE.Color(), w = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { n.fromBufferAttribute(p, i).normalize(); const r = bentuk(n, c); p.setXYZ(i, n.x * r, n.y * r, n.z * r); w.set([c.r, c.g, c.b], i * 3); }
  g.computeVertexNormals(); const urut = g.index!.array, h = bagian(g, { w: 0xffffff, k: 1 }, [0, 0, 0], [0, 0, 0], 1, true), t = h.attributes.color!.array as Float32Array;
  for (let i = 0; i < urut.length; i++) for (let j = 0; j < 3; j++) t[i * 3 + j] = w[urut[i]! * 3 + j]!;
  return h;
}

const TERANG = new THREE.Color(0xc8683a), KARAT = new THREE.Color(0x923618), GELAP = new THREE.Color(0x34140e), ES = new THREE.Color(0xf4e6d8), JURANG = new THREE.Color(0x240a06);
/** Mars, jari-jari 10. Sisi +z menghadap pemain: Valles Marineris melintang di tengah, tiga gunung Tharsis di kirinya. */
export const mars = () => bola(56, (n, c) => {
  const u = Math.atan2(n.x, n.z), v = Math.asin(Math.max(-1, Math.min(1, n.y))), k = Math.cos(v), a = fbm(n.x * 2.1 + 9 + n.z, n.y * 2.6 + 5 - n.z * 0.7, 5), b = fbm(n.x * 7 + 3 - n.z * 2, n.y * 7 + 20, 4);
  c.copy(KARAT).lerp(TERANG, mulus(0.3, 0.65, a * 0.7 + b * 0.35)).lerp(GELAP, 0.85 * mulus(0.5, 0.64, fbm(n.x * 1.7 + 31 + n.z * 0.8, n.y * 2.4 + 12, 5) + (b - 0.5) * 0.18 - n.y * 0.1));
  let r = 10 + (b - 0.5) * 0.05;
  const lebar = 0.085 * mulus(-0.55, -0.25, u) * mulus(0.95, 0.5, u) * (0.5 + punggung(u * 5, 4, 3)), jalur = Math.abs(v + 0.1 + (fbm(u * 4, 8, 3) - 0.5) * 0.16 - u * 0.08);
  if (lebar > 0 && k > 0) { const d = 1 - mulus(lebar * 0.35, lebar, jalur); c.lerp(JURANG, d * 0.92); r -= d * 0.09; }
  for (const [x, y, j] of [[-0.62, 0.02, 0.07], [-0.5, 0.17, 0.065], [-0.74, -0.14, 0.065], [-0.98, 0.32, 0.12]] as const) { const d = Math.hypot((u - x) * k, v - y) / j; if (d < 1.7) { r += 0.14 * mulus(1.7, 0.2, d) - 0.09 * mulus(0.22, 0.1, d); c.lerp(d < 0.2 ? JURANG : TERANG, d < 0.2 ? 0.6 : 0.5 * mulus(1.7, 0.7, d)); } }
  c.lerp(ES, mulus(1.2, 1.3, v + (b - 0.5) * 0.3)); c.lerp(ES, mulus(1.28, 1.36, -v + (b - 0.5) * 0.25)); return r;
});

const KRIM = new THREE.Color(0xdcccba), DEBU = new THREE.Color(0x96887c);
/** Deimos lebih kecil dan lebih halus dari Fobos: kawahnya dangkal, setengah tertimbun debu. */
export function deimos(): THREE.BufferGeometry {
  const a = buatAcak(902), kawah = Array.from({ length: 34 }, () => ({ d: new THREE.Vector3(a() * 2 - 1, a() * 2 - 1, a() * 2 - 1).normalize(), r: 0.07 + 0.24 * a() ** 2.4 }));
  return bola(24, (n, c) => {
    let h = 1 + 0.09 * Math.sin(n.x * 2.6 + 1) + 0.07 * Math.sin(n.y * 3.4 + n.z * 2) - 0.06 * mulus(0.5, 1, n.z), w = 0.5 + (fbm(n.x * 4 + 8, n.y * 4 + n.z * 3 + 8, 4) - 0.5) * 0.9;
    for (const o of kawah) { const t = Math.acos(Math.min(1, n.dot(o.d))) / o.r; if (t < 1.4) { h += o.r * (t < 1 ? 0.13 * (t * t - 1) + 0.03 * t * t : 0.03 * (1 - (t - 1) / 0.4)); w += t < 0.8 ? -0.22 : 0.25 * mulus(1.4, 1, t); } }
    c.copy(DEBU).lerp(KRIM, Math.max(0, Math.min(1, w))); return h * 10 * (1 + 0.16 * n.x * n.x);
  });
}
