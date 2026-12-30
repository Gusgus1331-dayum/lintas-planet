// Semua bentuk benda, dirakit dari potongan sederhana. Tiap potongan membawa warna, kekasaran, logam, dan nyalanya sendiri,
// jadi satu benda utuh cukup satu perintah gambar. Moncong kapal menghadap -z, wajah musuh menghadap +z (ke pemain).
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { buatAcak } from '../aturan/acak.ts';

export const WARNA = { kapal: 0xf0ab2a, krem: 0xf3e6cb, asing: 0x5dffb4, bahaya: 0xff5a36, serpih: 0xffc95a, gelap: 0x1c2529, pos: 0xc8332b };
type Tiga = readonly [number, number, number];
/** w warna, k kekasaran, l logam, n nyala */
export interface Kulit { w: number; k?: number; l?: number; n?: number }
const NOL: Tiga = [0, 0, 0], warna = new THREE.Color(), PI = Math.PI;

export function bagian(g: THREE.BufferGeometry, k: Kulit, p: Tiga = NOL, r: Tiga = NOL, s: Tiga | number = 1, halus = false): THREE.BufferGeometry {
  const h = g.index ? g.toNonIndexed() : g;
  if (!halus) h.computeVertexNormals();
  h.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s)));
  const n = h.attributes.position!.count, w = new Float32Array(n * 3), m = new Float32Array(n * 3);
  warna.set(k.w);
  for (let i = 0; i < n; i++) { warna.toArray(w, i * 3); m[i * 3] = k.k ?? 0.8; m[i * 3 + 1] = k.l ?? 0; m[i * 3 + 2] = k.n ?? 0; }
  for (const a of Object.keys(h.attributes)) if (a !== 'position' && a !== 'normal') h.deleteAttribute(a);
  h.setAttribute('color', new THREE.BufferAttribute(w, 3));
  h.setAttribute('aMat', new THREE.BufferAttribute(m, 3));
  return h;
}
export const gabung = (...g: THREE.BufferGeometry[]) => mergeGeometries(g)!;

const kotak = (x: number, y: number, z: number) => new THREE.BoxGeometry(x, y, z);
const tabung = (a: number, b: number, t: number, n = 12) => new THREE.CylinderGeometry(a, b, t, n);
const bola = (r: number, n = 12) => new THREE.SphereGeometry(r, n, Math.max(6, n - 4));
const kerucut = (r: number, t: number, n = 8) => new THREE.ConeGeometry(r, t, n);
const cincin = (r: number, t: number, n = 24, m = 8, busur = PI * 2) => new THREE.TorusGeometry(r, t, m, n, busur);
/** Benda putar sepanjang z. Titik: [z, jari-jari]. */
const bubut = (t: readonly (readonly [number, number])[], n = 18) => new THREE.LatheGeometry(t.map(([z, r]) => new THREE.Vector2(r, z)), n).rotateX(PI / 2);
const papan = (titik: readonly (readonly [number, number])[], tebal: number) => new THREE.ExtrudeGeometry(new THREE.Shape(titik.map(([x, y]) => new THREE.Vector2(x, y))), { depth: tebal, bevelEnabled: true, bevelSize: tebal * 0.35, bevelThickness: tebal * 0.35, bevelSegments: 1 }).rotateX(PI / 2);

/** Batu: bola yang ditarik-tarik derau. */
function batu(r: number, benih: number, kasar = 0.35, detail = 2, sk: Tiga = [1, 1, 1]): THREE.BufferGeometry {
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
function tiang(r: number, bawah: number, atas: number, benih: number, kasar: number, nx = 14, ny = 22, bentuk: (t: number) => number = () => 1): THREE.BufferGeometry {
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

const LOGAM: Kulit = { w: 0x8d979c, k: 0.7, l: 1 }, BESI: Kulit = { w: 0x3a4348, k: 0.75, l: 0.9 }, KULIT_MUSUH: Kulit = { w: 0x4a2a2c, k: 0.6, l: 0.8 }, KARAT: Kulit = { w: 0x8a4a2a, k: 0.95, l: 0.5 };
const nyala = (w: number, n = 4): Kulit => ({ w, k: 0.4, n });

// ---------- Pipit ----------
export function kapal(bentuk: number): THREE.BufferGeometry {
  const kuning: Kulit = { w: WARNA.kapal, k: 0.55, l: 0.25 }, krem: Kulit = { w: WARNA.krem, k: 0.6, l: 0.15 }, merah: Kulit = { w: WARNA.pos, k: 0.55, l: 0.2 };
  const g: THREE.BufferGeometry[] = [
    bagian(bubut([[-2.5, 0], [-2.46, 0.16], [-2.3, 0.3]]), LOGAM, NOL, NOL, 1, true),
    bagian(bubut([[-2.3, 0.3], [-1.9, 0.46], [-1.3, 0.6], [-0.5, 0.68], [0.35, 0.66]]), kuning, NOL, NOL, [1, 0.86, 1], true),
    bagian(bubut([[0.35, 0.68], [0.55, 0.665]]), krem, NOL, NOL, [1, 0.86, 1], true),
    bagian(bubut([[0.55, 0.67], [0.78, 0.635]]), merah, NOL, NOL, [1, 0.86, 1], true),
    bagian(bubut([[0.78, 0.64], [0.98, 0.6]]), krem, NOL, NOL, [1, 0.86, 1], true),
    bagian(bubut([[0.98, 0.6], [1.6, 0.44], [2.0, 0.34]]), kuning, NOL, NOL, [1, 0.86, 1], true),
    // Kokpit terbuka: bibir, kaca depan, dan Sena dengan syalnya.
    bagian(cincin(0.4, 0.07, 18, 6), { w: 0x5a3620, k: 0.7 }, [0, 0.5, -0.35], [PI / 2, 0, 0], [0.95, 1.3, 1], true),
    bagian(bola(0.38, 14), { w: 0x15100c, k: 1 }, [0, 0.46, -0.35], NOL, [0.95, 0.12, 1.3], true),
    bagian(new THREE.SphereGeometry(0.5, 14, 8, 0, PI, 0.5, 0.95), { w: 0x9fd4dc, k: 0.12, l: 0.4 }, [0, 0.42, -0.62], [0.25, PI, 0], [0.85, 0.9, 0.7], true),
    bagian(bola(0.2), { w: 0x9a6338, k: 0.7 }, [0, 0.82, -0.3], NOL, 1, true),
    bagian(bola(0.225), { w: 0x241812, k: 0.85 }, [0, 0.87, -0.255], NOL, [1, 0.95, 1], true),
    bagian(cincin(0.2, 0.035, 14, 5), { w: 0x6b4526, k: 0.6 }, [0, 0.87, -0.3], [PI / 2 - 0.2, 0, 0], [1.08, 1.08, 1], true),
    bagian(cincin(0.17, 0.075, 14, 6), merah, [0, 0.63, -0.28], [PI / 2, 0, 0], 1, true),
    bagian(kotak(0.17, 0.045, 0.75), merah, [0.1, 0.68, 0.18], [0.12, 0.16, 0.2]),
    bagian(kotak(0.13, 0.04, 0.55), merah, [0.04, 0.62, 0.12], [0.02, -0.12, -0.1]),
    // Tas surat di punggung.
    bagian(kotak(0.62, 0.34, 0.66), { w: 0x7a4a26, k: 0.85 }, [0, 0.62, 0.72], [-0.12, 0, 0]),
    bagian(kotak(0.66, 0.08, 0.5), { w: 0x5e371b, k: 0.85 }, [0, 0.8, 0.78], [-0.12, 0, 0]),
    bagian(kotak(0.3, 0.2, 0.02), krem, [0.08, 0.84, 0.44], [-0.7, 0.12, 0.1]),
    // Ekor bercabang seperti burung.
    ...[-1, 1].map((s) => bagian(papan([[0, 0], [0.14, 0], [0.95, 0.75], [1.05, 1.15], [0.8, 1.15], [0, 0.72]], 0.07), kuning, [s * 0.12, 0.12, 1.25], [0, 0, s * 0.62], [s, 1, 1])),
    ...[-1, 1].map((s) => bagian(papan([[0.72, 0.72], [0.95, 0.75], [1.07, 1.17], [0.86, 1.17]], 0.085), merah, [s * 0.12, 0.125, 1.25], [0, 0, s * 0.62], [s, 1, 1])),
    bagian(tabung(0.3, 0.36, 0.34, 14), BESI, [0, 0, 2.06], [PI / 2, 0, 0], 1, true),
    bagian(tabung(0.26, 0.26, 0.02, 14), nyala(bentuk ? WARNA.asing : 0xffa040, 2.6), [0, 0, 2.24], [PI / 2, 0, 0]),
  ];
  const sayap = (s: number) => {
    const p: Tiga = [s * 0.5, -0.06, 0], r: Tiga = [0, 0, s * 0.09], t: Tiga = [s, 1, 1];
    g.push(
      bagian(papan([[0, -0.75], [1.5, -0.3], [1.5, 0.52], [0, 0.72]], 0.11), kuning, p, r, t),
      bagian(papan([[1.5, -0.3], [1.72, -0.235], [1.72, 0.49], [1.5, 0.52]], 0.115), krem, p, r, t),
      bagian(papan([[1.72, -0.235], [1.94, -0.17], [1.94, 0.46], [1.72, 0.49]], 0.115), merah, p, r, t),
      bagian(papan([[1.94, -0.17], [2.3, 0], [2.36, 0.3], [2.2, 0.42], [1.94, 0.46]], 0.115), krem, p, r, t),
      bagian(bubut([[-1, 0.1], [-0.92, 0.2], [-0.3, 0.27], [0.5, 0.25], [0.85, 0.19]], 12), BESI, [s * 1.35, -0.2, 0.05], NOL, 1, true),
      bagian(tabung(0.15, 0.15, 0.02, 12), nyala(bentuk ? WARNA.asing : 0xffa040, 2.4), [s * 1.35, -0.2, 0.91], [PI / 2, 0, 0]),
      bagian(tabung(0.045, 0.045, 0.7, 8), LOGAM, [s * 0.62, -0.16, -1], [PI / 2, 0, 0], 1, true),
      bagian(bola(0.06, 8), nyala(s < 0 ? 0xff3020 : 0x40ff80, 6), [s * 2.84, 0.16, 0.2]),
    );
  };
  if (bentuk < 2) { sayap(-1); sayap(1); }
  // Tambalan tutup panci dari Mbok Obeng.
  if (bentuk < 2) g.push(bagian(tabung(0.36, 0.36, 0.05, 20), { w: 0xc9d0d2, k: 0.35, l: 1 }, [-1.25, 0.11, -0.05], [0, 0, 0.09 * -1], 1, true), bagian(bola(0.07, 8), { w: 0x2a2320, k: 0.6 }, [-1.25, 0.16, -0.05]));
  const kristal = (x: number, y: number, z: number, p: number, rx: number, rz: number, r = 0.16) => { g.push(bagian(tabung(0, r, p, 5), nyala(WARNA.asing, 0.75), [x, y, z], [rx, 0, rz]), bagian(tabung(0, r * 0.6, p * 0.55, 5), nyala(0xc8ffe4, 1.6), [x + 0.12, y - 0.03, z + 0.12], [rx + 0.3, 0, rz - 0.4])); };
  if (bentuk === 1) { kristal(1.55, 0.32, 0.3, 1.1, 0.9, -0.35); kristal(1.95, 0.25, 0.25, 0.75, 1, -0.7); kristal(1.1, 0.3, 0.42, 0.7, 0.9, 0.1); kristal(0.5, 0.35, 1.1, 0.6, 1.1, -0.5); }
  if (bentuk >= 2) {
    for (const s of [-1, 1]) {
      const p: Tiga = [s * 0.42, 0, 0], t: Tiga = [s, 1, 1], daging: Kulit = { w: 0x1d3a35, k: 0.45, l: 0.5 };
      g.push(
        bagian(papan([[0, -0.8], [0.9, -0.55], [1.9, 0.1], [2.7, 1.35], [1.8, 0.95], [1.1, 0.8], [0, 0.8]], 0.12), daging, p, [0, 0, s * 0.16], t),
        bagian(papan([[0, -0.86], [0.9, -0.62], [1.95, 0.05], [2.78, 1.42], [1.86, 0.2], [0.9, -0.42], [0, -0.66]], 0.13), kuning, p, [0, 0, s * 0.16], t),
        bagian(papan([[0.3, 0.1], [1.2, 0.25], [2.3, 1.02], [1.15, 0.42], [0.3, 0.26]], 0.15), nyala(WARNA.asing, 1.5), p, [0, 0, s * 0.16], t),
        bagian(papan([[0, 0], [0.7, 0.3], [1.25, 1.1], [0.55, 0.62], [0, 0.5]], 0.08), daging, [s * 0.4, 0.2, 0.7], [0, 0, s * 0.8], t),
      );
      kristal(s * 0.5, 0.42, 1.0, 0.9, 1.15, s * -0.4); kristal(s * 1.5, 0.35, 0.35, 0.8, 1, s * -0.5);
    }
    kristal(0, 0.55, 1.35, 1.3, 1.2, 0, 0.2);
  }
  return gabung(...g);
}

// ---------- Musuh dan benda terbang ----------
const mataMerah = nyala(0xff3a20, 6);
export const BENDA = {
  puing: () => gabung(
    bagian(kotak(1.25, 0.72, 0.95), KARAT, NOL, [0.3, 0.4, 0]), bagian(kotak(1.5, 0.06, 0.8), { w: 0x27415a, k: 0.35, l: 0.7 }, [-0.75, 0.3, 0.1], [0.5, 0.2, 0.7]),
    bagian(tabung(0.12, 0.12, 1.9, 8), LOGAM, [0.35, 0.1, 0.1], [0.2, 0, 0.8]), bagian(cincin(0.5, 0.09, 12, 5, 4), BESI, [0.3, -0.45, -0.1], [0.8, 0.4, 0]), bagian(tabung(0.42, 0.3, 0.5, 8), LOGAM, [-0.2, 0.5, -0.35], [0.4, 0, 0.3])),
  drone: () => gabung(
    bagian(new THREE.OctahedronGeometry(0.72, 1), KULIT_MUSUH, NOL, NOL, [1, 1, 0.8]), bagian(tabung(0.34, 0.42, 0.3, 14), BESI, [0, 0, 0.5], [PI / 2, 0, 0], 1, true), bagian(bola(0.28, 12), mataMerah, [0, 0, 0.62], NOL, [1, 1, 0.6], true),
    bagian(cincin(1.08, 0.075, 28, 6), LOGAM, NOL, NOL, 1, true),
    ...[0, 1, 2].flatMap((i) => { const a = i * 2.094 + 0.52; return [bagian(kotak(0.14, 0.62, 0.3), BESI, [Math.sin(a) * 0.86, Math.cos(a) * 0.86, 0], [0, 0, -a]), bagian(kerucut(0.13, 0.7, 4), KULIT_MUSUH, [Math.sin(a) * 1.4, Math.cos(a) * 1.4, 0], [0, 0, -a]), bagian(kotak(0.1, 0.1, 0.12), nyala(0xff5030, 3), [Math.sin(a) * 1.08, Math.cos(a) * 1.08, 0.08], [0, 0, -a])]; })),
  turet: () => gabung(
    bagian(tabung(0.85, 1.15, 0.6, 8), BESI, [0, -0.62, 0]), bagian(tabung(0.62, 0.78, 0.3, 8), KULIT_MUSUH, [0, -0.22, 0]), bagian(bola(0.62, 14), LOGAM, [0, 0.12, 0], NOL, [1, 0.85, 1], true),
    ...[-0.26, 0.26].flatMap((x) => [bagian(tabung(0.13, 0.17, 1.6, 10), BESI, [x, 0.18, 0.95], [PI / 2, 0, 0], 1, true), bagian(tabung(0.1, 0.1, 0.06, 10), mataMerah, [x, 0.18, 1.77], [PI / 2, 0, 0])]), bagian(kotak(0.5, 0.1, 0.12), nyala(0xff5030, 4), [0, 0.45, 0.5], [-0.6, 0, 0])),
  penyergap: () => gabung(
    bagian(tabung(0, 0.5, 2.3, 5), KULIT_MUSUH, [0, 0, 0.35], [PI / 2, 0, 0]), bagian(kerucut(0.16, 0.7, 5), nyala(0xff4020, 5), [0, 0, 1.45], [PI / 2, 0, 0]),
    ...[-1, 1].flatMap((s) => [bagian(papan([[0, -0.2], [1.5, 0.9], [1.35, 1.15], [0, 0.6]], 0.08), BESI, [s * 0.25, 0, -0.3], [0, 0, s * 0.3], [s, 1, 1]), bagian(papan([[0.55, 0.2], [1.5, 0.9], [1.42, 1.03], [0.55, 0.42]], 0.1), nyala(0xff3a20, 1.8), [s * 0.25, 0.01, -0.3], [0, 0, s * 0.3], [s, 1, 1])]), bagian(kotak(0.1, 0.8, 0.7), BESI, [0, 0.4, -0.6], [0.4, 0, 0])),
  nyamuk: () => gabung(
    bagian(bola(0.34, 10), KULIT_MUSUH, [0, 0, 0.25], NOL, 1, true), bagian(bubut([[-1.1, 0.04], [-0.7, 0.2], [0, 0.26], [0.2, 0.1]], 10), { w: 0x6a2f22, k: 0.5, l: 0.5 }, NOL, [-0.35, 0, 0], 1, true), bagian(tabung(0.015, 0.05, 0.9, 6), LOGAM, [0, -0.12, 0.85], [PI / 2 + 0.2, 0, 0]),
    ...[-1, 1].flatMap((s) => [bagian(bola(0.13, 8), nyala(0xff7a30, 5), [s * 0.2, 0.1, 0.46], NOL, 1, true), bagian(papan([[0, 0], [1.15, -0.28], [1.3, 0.05], [0.9, 0.3], [0, 0.16]], 0.02), { w: 0xffb48a, k: 0.25, l: 0.2, n: 0.35 }, [s * 0.12, 0.26, 0], [0, 0, s * 0.35], [s, 1, 1])])),
  laron: () => gabung(
    bagian(bubut([[-1.2, 0.03], [-0.8, 0.24], [0, 0.36], [0.5, 0.3], [0.7, 0.05]], 12), { w: 0xcdb08a, k: 1 }, NOL, [-0.2, 0, 0], 1, true),
    ...[-1, 1].flatMap((s) => [bagian(papan([[0, -0.2], [1, -1], [2.1, -0.9], [2.2, -0.2], [1.2, 0.35], [0, 0.25]], 0.03), { w: 0xe9c48c, k: 0.7, n: 0.35 }, [s * 0.2, 0.2, 0], [0, 0, s * 0.3], [s, 1, 1]), bagian(papan([[0, 0.2], [1.2, 0.35], [1.4, 1], [0.7, 1.3], [0, 0.6]], 0.03), { w: 0xb98a5c, k: 0.7, n: 0.25 }, [s * 0.2, 0.18, 0], [0, 0, s * 0.2], [s, 1, 1]),
      bagian(tabung(0.24, 0.24, 0.05, 12), nyala(0xffe0a0, 1.6), [s * 1.65, 0.7, -0.5], [0, 0, s * 0.3]), bagian(tabung(0.01, 0.03, 0.8, 5), { w: 0x6a4a30 }, [s * 0.2, 0.25, 0.9], [1.1, 0, s * -0.5]), bagian(bola(0.09, 8), nyala(0x9affc8, 4), [s * 0.16, 0.08, 0.64])])),
  maling: () => gabung(
    bagian(bola(0.62, 14), { w: 0x2c3140, k: 0.5, l: 0.7 }, NOL, NOL, [1, 0.8, 1], true), bagian(kotak(1.05, 0.2, 0.5), { w: 0x0c0d12, k: 0.6 }, [0, 0.12, 0.4]), ...[-0.22, 0.22].map((x) => bagian(bola(0.1, 8), nyala(0x40e8ff, 6), [x, 0.13, 0.64])),
    bagian(bola(0.6, 10), { w: 0x8a6a3c, k: 1 }, [0, 0.55, -0.55], NOL, [0.9, 1.05, 0.9], true), bagian(tabung(0.14, 0.24, 0.24, 8), { w: 0x5c4424, k: 1 }, [0, 1.18, -0.6]), ...[-1, 1].flatMap((s) => [bagian(tabung(0.05, 0.05, 0.9, 6), LOGAM, [s * 0.75, -0.25, 0.3], [0.9, 0, s * 0.5]), bagian(cincin(0.2, 0.05, 10, 5, 4.4), LOGAM, [s * 0.95, -0.5, 0.65], [0, s * 0.6, 1])])),
  ranjau: () => gabung(bagian(new THREE.IcosahedronGeometry(0.86, 1), { w: 0x2f2a2b, k: 0.7, l: 0.7 }), bagian(cincin(0.9, 0.06, 20, 5), nyala(0xff2a1a, 3.5), NOL, [PI / 2, 0, 0]),
    ...[[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [0.6, 0.6, 0.55], [-0.6, 0.6, 0.55], [0.6, -0.6, 0.55], [-0.6, -0.6, 0.55]].map(([x, y, z]) => { const v = new THREE.Vector3(x, y, z).normalize(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v)); return bagian(kerucut(0.16, 0.6, 5), LOGAM, v.multiplyScalar(1.08).toArray(), [e.x, e.y, e.z]); })),
  laser: () => gabung(...[-1, 1].flatMap((s) => [bagian(kotak(1.6, 2.6, 2.6), BESI, [s * 20, 0, 0]), bagian(tabung(0.5, 0.8, 1.6, 10), LOGAM, [s * 18.6, 0, 0], [0, 0, s * PI / 2]), bagian(tabung(0.45, 0.45, 0.1, 10), mataMerah, [s * 17.8, 0, 0], [0, 0, PI / 2])])),
  sinar: () => bagian(tabung(1, 1, 36, 8), nyala(0xff2a18, 1), NOL, [0, 0, PI / 2]),
  pintu: () => {
    const s = new THREE.Shape([[-46, -32], [46, -32], [46, 32], [-46, 32]].map(([x, y]) => new THREE.Vector2(x, y))); s.holes.push(new THREE.Path().absarc(0, 0, 4.8, 0, PI * 2, true));
    return gabung(bagian(new THREE.ExtrudeGeometry(s, { depth: 1.4, bevelEnabled: false, curveSegments: 40 }), { w: 0x55636a, k: 0.8, l: 0.8 }, [0, 0, -0.7]), bagian(cincin(5.1, 0.42, 48, 8), { w: 0xd8a02a, k: 0.6, l: 0.4 }, [0, 0, 0.7], NOL, 1, true), bagian(cincin(4.86, 0.09, 48, 6), nyala(0xffc060, 5), [0, 0, 1], NOL, 1, true),
      ...Array.from({ length: 12 }, (_, i) => bagian(kotak(0.5, 1.5, 0.5), BESI, [Math.cos(i * PI / 6) * 6.2, Math.sin(i * PI / 6) * 6.2, 0.9], [0, 0, i * PI / 6 + PI / 2])),
      ...[-1, 1].flatMap((x) => [-1, 1].map((y) => bagian(kotak(14, 1.2, 1.2), KARAT, [x * 14, y * 9, 0.8], [0, 0, x * y * 0.6]))));
  },
  peluru: () => bagian(new THREE.CapsuleGeometry(0.5, 1, 3, 8), nyala(0xffffff, 1), NOL, [PI / 2, 0, 0], 1, true),
  bulat: () => bagian(new THREE.IcosahedronGeometry(1, 2), nyala(0xffffff, 1), NOL, NOL, 1, true),
  paket: () => gabung(bagian(kotak(1.1, 0.75, 0.75), { w: 0xc89a5c, k: 0.9, n: 0.4 }), bagian(kotak(1.14, 0.79, 0.16), { w: WARNA.pos, n: 1.5 }), bagian(kotak(0.16, 0.79, 0.79), { w: WARNA.pos, n: 1.5 })),
  serpih: () => gabung(bagian(new THREE.OctahedronGeometry(0.42), nyala(0xffb83a, 1.6), NOL, NOL, [0.8, 1.3, 0.8]), bagian(new THREE.OctahedronGeometry(0.2), nyala(0xfff0c0, 4))),
  bangkai: () => gabung(bagian(kotak(1, 0.8, 0.8), KARAT), bagian(kotak(1.05, 0.12, 0.85), nyala(WARNA.asing, 3)), bagian(kotak(0.12, 0.85, 0.85), nyala(WARNA.asing, 3))),
  surat: () => gabung(bagian(kotak(1.7, 1.1, 0.08), { w: 0xf6ecd2, k: 0.9, n: 0.7 }), ...[-1, 1].map((s) => bagian(kotak(1, 0.05, 0.1), { w: 0xb89a6a, n: 0.3 }, [s * 0.42, 0.18, 0.02], [0, 0, s * 0.62])), bagian(tabung(0.17, 0.17, 0.12, 14), nyala(WARNA.pos, 2), [0, -0.05, 0.05], [PI / 2, 0, 0]),
    ...Array.from({ length: 6 }, (_, i) => bagian(kotak(0.14, 0.08, 0.1), { w: i % 2 ? 0x2a5a9a : WARNA.pos, n: 0.8 }, [-0.7 + i * 0.28, -0.52, 0]))),
  gelang: () => gabung(bagian(cincin(4.6, 0.09, 48, 6), { w: 0x6b4a2a, k: 0.9 }), ...Array.from({ length: 12 }, (_, i) => bagian(bola(0.42, 10), nyala(i % 3 ? 0xff9a3c : 0xff5a3a, 3.2), [Math.cos(i * PI / 6) * 4.6, Math.sin(i * PI / 6) * 4.6, 0], NOL, [1, 1.15, 1], true))),

  // ---------- Rintangan per tempat ----------
  karang: () => gabung(bagian(tiang(2.15, -26, 26, 4, 0.5, 18, 40, (t) => 1.25 - 0.45 * t), { w: 0x8b8a7c, k: 1 }), bagian(batu(4.4, 3, 0.3, 2, [1, 0.5, 1]), { w: 0x47692c, k: 1 }, [0.4, 27, 0]), bagian(batu(3, 5, 0.3, 2, [1, 0.55, 1]), { w: 0x5a7d33, k: 1 }, [-1.8, 24.4, 0.8]), bagian(batu(1.7, 6, 0.3, 1, [1, 0.8, 1]), { w: 0x4f7430, k: 1 }, [2, 13, 0.7])),
  batang: () => gabung(bagian(tiang(2.1, -24, 34, 9, 0.55, 14, 24, (t) => 1.55 - 0.7 * Math.min(1, t * 2.2)), { w: 0x5a4530, k: 1 }), ...[0, 1, 2, 3, 4].map((i) => bagian(tabung(0.2, 0.85, 9, 7), { w: 0x5a4530, k: 1 }, [Math.sin(i * 1.3) * 1.8, -14, Math.cos(i * 1.3) * 1.8], [Math.cos(i * 1.3) * -0.4, 0, Math.sin(i * 1.3) * 0.4])),
    ...[0, 1, 2, 3].map((i) => bagian(batu(6 + i, 20 + i, 0.4, 2, [1, 0.55, 1]), { w: [0x3f6a2c, 0x527f33, 0x35592a, 0x668f3c][i]!, k: 1 }, [Math.sin(i * 1.9) * 6, 25 + i * 3, Math.cos(i * 1.9) * 5])), bagian(tiang(2.28, -9, -3, 3, 0.6, 14, 4), { w: 0x5f8a3a, k: 1 })),
  cadas: () => bagian(tiang(2.15, -28, 30, 12, 1.1, 14, 28, (t) => 1.35 - 0.6 * Math.sin(t * PI)), { w: 0xa85a34, k: 1 }),
  taring: () => bagian(tiang(2.1, -26, 22, 15, 0.8, 12, 20, (t) => 1.55 - 1.35 * t * t), { w: 0x8c8c90, k: 1 }),
  menara: () => gabung(bagian(tiang(2.05, -20, 15, 2, 0, 10, 2), { w: 0x7c4a35, k: 0.9 }), ...[-6, 0, 6, 12].map((y) => bagian(tabung(2.3, 2.3, 0.5, 10), { w: 0xc9b28a, k: 0.8 }, [0, y, 0])), bagian(tabung(2.9, 2.4, 4, 12), KARAT, [0, 18, 0]), bagian(kerucut(3.2, 2.4, 12), { w: 0x8a3a28, k: 0.8 }, [0, 21.2, 0]), bagian(bola(0.4, 8), nyala(0xff4030, 6), [0, 22.8, 0]), ...[-3, 3, 9].map((y) => bagian(tabung(2.12, 2.12, 0.7, 10), nyala(0xffb45a, 1.6), [0, y, 0]))),
  pipa: () => gabung(bagian(tabung(1.2, 1.2, 130, 16), { w: 0x7d5a3c, k: 0.8, l: 0.7 }, NOL, [0, 0, PI / 2], 1, true), ...Array.from({ length: 11 }, (_, i) => bagian(tabung(1.5, 1.5, 0.7, 16), BESI, [-50 + i * 10, 0, 0], [0, 0, PI / 2])), ...[-7, 13].map((x) => bagian(cincin(0.7, 0.12, 16, 6), { w: WARNA.pos, k: 0.5, l: 0.4 }, [x, 1.9, 0], [PI / 2, 0, 0], 1, true)), bagian(tabung(1.27, 1.27, 3, 16), { w: 0xd6a63a, k: 0.7 }, [3, 0, 0], [0, 0, PI / 2])),

  // ---------- Hiasan ----------
  pohon: () => gabung(bagian(tabung(0.35, 0.7, 9, 7), { w: 0x4d3a28, k: 1 }, [0, 3.5, 0]), ...[[0, 9.5, 0, 4.4], [2.6, 7.6, 1, 3], [-2.4, 8, -1, 3.2], [0.4, 12.2, -0.4, 3]].map(([x, y, z, r], i) => bagian(batu(r!, 30 + i, 0.4, 2, [1, 0.72, 1]), { w: [0x3e6529, 0x52792f, 0x46702c, 0x688a38][i]!, k: 1 }, [x!, y!, z!]))),
  pinus: () => gabung(bagian(tabung(0.25, 0.55, 6, 6), { w: 0x40301f, k: 1 }, [0, 2, 0]), ...[0, 1, 2, 3, 4].map((i) => bagian(kerucut(4 - i * 0.72, 4.4, 9), { w: i % 2 ? 0x2f5236 : 0x27452f, k: 1 }, [Math.sin(i * 2) * 0.2, 4.4 + i * 2.5, 0], [0, i, 0]))),
  palem: () => gabung(...[0, 1, 2, 3, 4].map((i) => bagian(tabung(0.24 - i * 0.02, 0.3 - i * 0.02, 2.2, 7), { w: 0x7d6446, k: 1 }, [i * i * 0.09, 1 + i * 2, 0], [0, 0, -0.09 * i])), ...Array.from({ length: 8 }, (_, i) => bagian(papan([[0, -0.1], [1.6, -0.5], [3.6, 0], [1.6, 0.5], [0, 0.1]], 0.05), { w: i % 2 ? 0x4c7a30 : 0x5f8f38, k: 0.9 }, [1.6, 10.1, 0], [0, i * 0.785, -0.42 - (i % 3) * 0.12]))),
  semak: () => gabung(...[0, 1, 2].map((i) => bagian(batu(1.5 - i * 0.2, 50 + i, 0.5, 1, [1, 0.7, 1]), { w: [0x44692c, 0x587f34, 0x37562a][i]!, k: 1 }, [i * 1.4 - 1.2, 0.5, (i % 2) * 1.1]))),
  bongkah: () => bagian(batu(2, 71, 0.5, 2, [1.2, 0.8, 1]), { w: 0xffffff, k: 1 }),
  rumah: () => gabung(bagian(kotak(8, 7, 9), { w: 0xe6d3b4, k: 0.95 }, [0, 3.5, 0]), bagian(new THREE.CylinderGeometry(0.2, 6.3, 3.6, 4, 1).rotateY(PI / 4), { w: 0x9a4a2e, k: 0.9 }, [0, 8.7, 0], NOL, [1.02, 1, 1.12]), bagian(kotak(8.4, 0.35, 9.4), { w: 0x6b4a34, k: 0.9 }, [0, 0.2, 0]), bagian(kotak(9.2, 0.25, 2.2), { w: 0x8a3a30, k: 0.85 }, [0, 3.7, 5.2], [0.3, 0, 0]), bagian(tabung(0.35, 0.4, 2, 6), { w: 0x6a4a3a }, [2.4, 9.6, -1.6])),
  gedung: () => gabung(bagian(kotak(10, 26, 10), { w: 0xb9a68e, k: 0.95 }, [0, 13, 0]), bagian(kotak(10.8, 0.8, 10.8), { w: 0x8c5a42, k: 0.9 }, [0, 26.2, 0]), bagian(kotak(10.5, 0.4, 10.5), { w: 0x8c6a50, k: 0.9 }, [0, 9.5, 0]), bagian(tabung(1.5, 1.5, 2.8, 10), KARAT, [2.4, 28.4, 1.6]), bagian(kerucut(1.7, 1, 10), BESI, [2.4, 30.3, 1.6]), bagian(tabung(0.06, 0.1, 6, 5), BESI, [-3, 29.4, -2]), bagian(bola(0.25, 6), nyala(0xff4030, 5), [-3, 32.5, -2])),
  mercusuar: () => gabung(bagian(bubut([[0, 3.4], [16, 2]], 16).rotateX(-PI / 2), { w: 0xf0e6d4, k: 0.8 }, NOL, NOL, 1, true), ...[3, 9].map((y) => bagian(tabung(3 - y * 0.085, 3.32 - y * 0.085, 3, 16), { w: 0xb83a2c, k: 0.8 }, [0, y + 1.5, 0], NOL, 1.02, true)), bagian(tabung(2.7, 2.7, 0.4, 16), BESI, [0, 16.2, 0]), bagian(tabung(1.4, 1.4, 2.4, 12), nyala(0xffd890, 7), [0, 17.6, 0], NOL, 1, true), bagian(kerucut(2.1, 1.8, 12), { w: 0x8c2f24, k: 0.7 }, [0, 19.7, 0]), bagian(batu(6, 80, 0.5, 2, [1, 0.5, 1]), { w: 0x6f6a60, k: 1 })),
  perahu: () => gabung(bagian(papan([[0, -4.4], [0.8, -3], [1.25, -0.6], [1.15, 2.2], [0.8, 3.4], [-0.8, 3.4], [-1.15, 2.2], [-1.25, -0.6], [-0.8, -3]], 0.9), { w: 0x2f6f86, k: 0.8 }, [0, 0.75, 0]), bagian(papan([[0, -4], [0.7, -2.8], [1.05, -0.6], [1, 2], [0.65, 3.1], [-0.65, 3.1], [-1, 2], [-1.05, -0.6], [-0.7, -2.8]], 0.1), { w: 0x8a6a44, k: 1 }, [0, 0.95, 0]), bagian(kotak(1.7, 0.14, 2), { w: 0xc8442f, k: 0.8 }, [0, 2.9, 1.2], [0.06, 0, 0]), ...[-0.75, 0.75].flatMap((x) => [0.4, 2].map((z) => bagian(tabung(0.05, 0.05, 2, 5), { w: 0x5a4430 }, [x, 1.9, z]))),
    bagian(tabung(0.05, 0.07, 3.6, 5), { w: 0x5a4430 }, [0, 2.4, -1.8]), bagian(bola(0.26, 8), nyala(0xffb858, 7), [0, 4.1, -1.8]), ...[-1, 1].flatMap((s) => [bagian(tabung(0.09, 0.09, 6.4, 6), { w: 0xe0d2b0 }, [s * 3, 0.5, 0], [PI / 2, 0, 0]), bagian(tabung(0.05, 0.05, 3, 5), { w: 0xe0d2b0 }, [s * 1.7, 0.95, 0.8], [0, 0, PI / 2 + s * 0.2])])),
  bagan: () => gabung(...[-3, 3].flatMap((x) => [-3, 3].map((z) => bagian(tabung(0.14, 0.18, 10, 6), { w: 0x5a4632, k: 1 }, [x, 1, z], [z * 0.01, 0, x * -0.01]))), bagian(kotak(7.4, 0.25, 7.4), { w: 0x7d6242, k: 1 }, [0, 5, 0]), bagian(kotak(3.4, 2.4, 3), { w: 0x9a7a52, k: 1 }, [1, 6.4, 1]), bagian(new THREE.CylinderGeometry(0.1, 3, 1.4, 4, 1).rotateY(PI / 4), { w: 0x6f5230, k: 1 }, [1, 8.2, 1]), bagian(bola(0.3, 8), nyala(0xffc870, 7), [-2.6, 6.4, 2.6]), bagian(tabung(0.05, 0.05, 1.6, 5), { w: 0x5a4430 }, [-2.6, 5.8, 2.6])),
  satelit: () => gabung(bagian(kotak(3, 3.4, 3), { w: 0xc9a24a, k: 0.45, l: 0.9 }), bagian(tabung(0.9, 1.3, 1.4, 12), BESI, [0, -2.3, 0]), ...[-1, 1].flatMap((s) => [bagian(tabung(0.16, 0.16, 3, 6), LOGAM, [s * 2.8, 0, 0], [0, 0, PI / 2]), ...[0, 1, 2].map((i) => bagian(kotak(3.4, 0.12, 4.4), { w: 0x1c3a68, k: 0.28, l: 0.6 }, [s * (5.4 + i * 3.6), i * i * s * 0.25, 0], [i * 0.12, 0, s * i * 0.16]))]), bagian(new THREE.SphereGeometry(2.2, 18, 8, 0, PI * 2, 0, 0.9), { w: 0xe3e0d6, k: 0.6, l: 0.2 }, [0, 0.8, 2], [PI / 2 + 0.6, 0, 0], 1, true), bagian(bola(0.18, 6), nyala(0xff3020, 6), [0, 2, 1.6])),
  modul: () => gabung(bagian(bubut([[-8, 0.6], [-7.4, 2.4], [-6.6, 3], [6.6, 3], [7.4, 2.4], [8, 0.6]], 18), { w: 0xc3c8c6, k: 0.7, l: 0.6 }, NOL, NOL, 1, true), ...[-4, 0, 4].map((z) => bagian(cincin(3.06, 0.22, 24, 6), KARAT, [0, 0, z], NOL, 1, true)), ...[-1, 1].map((s) => bagian(kotak(0.2, 7, 4), { w: 0x20406c, k: 0.3, l: 0.6 }, [s * 6.6, 0, 1], [0, 0, 0.1])), bagian(tabung(0.2, 0.2, 13, 6), LOGAM, [0, 0, 1], [0, 0, PI / 2]), ...[-5, -2, 2, 5].map((z) => bagian(bola(0.4, 8), nyala(0xffc878, 1.4), [0, 2.75, z]))),
  pelampung: () => gabung(bagian(bola(2.6, 16), { w: 0xc8402e, k: 0.75 }, [0, 3, 0], NOL, [1, 1.12, 1], true), ...[0, 1, 2, 3].map((i) => bagian(cincin(2.66, 0.1, 24, 5), { w: 0xf0dfbc, k: 0.8 }, [0, 3, 0], [0, i * PI / 4, 0], [1, 1.12, 1], true)), bagian(kotak(1.6, 1.2, 1.6), { w: 0x7a5632, k: 1 }, [0, -1.6, 0]), bagian(bola(0.4, 8), nyala(0xffc060, 8), [0, -0.5, 0]), ...[-0.7, 0.7].flatMap((x) => [-0.7, 0.7].map((z) => bagian(tabung(0.04, 0.04, 1.8, 4), { w: 0xd8c9a0 }, [x, -0.2, z])))),
  derek: () => gabung(bagian(kotak(3.4, 1.6, 3.4), KARAT, [0, 0.6, 0]), ...[-1, 1].flatMap((x) => [-1, 1].map((z) => bagian(tabung(0.16, 0.2, 18, 5), KARAT, [x * 1.1, 10, z * 1.1], [z * -0.03, 0, x * 0.03]))), ...[3, 7, 11, 15].map((y) => bagian(kotak(2.4, 0.16, 2.4), KARAT, [0, y, 0])), bagian(kotak(16, 0.7, 1), { w: 0xb8862c, k: 0.85, l: 0.4 }, [-4, 19, 0]), bagian(kotak(2.4, 2, 2), { w: 0xb8862c, k: 0.85 }, [2.6, 17.6, 0]), bagian(tabung(0.05, 0.05, 9, 4), BESI, [-10, 14.4, 0]), bagian(kotak(1.4, 1, 1.4), BESI, [-10, 9.8, 0]), bagian(bola(0.25, 6), nyala(0xff5030, 5), [-11.8, 19.6, 0])),
  tabungHijau: () => gabung(bagian(tabung(1.3, 1.5, 0.9, 12), BESI, [0, 0.4, 0]), bagian(tabung(1, 1, 4, 14), { w: 0x4affaa, k: 0.15, n: 0.55 }, [0, 2.8, 0], NOL, 1, true), bagian(tabung(1.2, 1.2, 0.6, 12), BESI, [0, 5, 0]), bagian(batu(0.6, 90, 0.5, 1), nyala(0xc8ffe0, 2), [0, 2.8, 0])),
  antena: () => gabung(bagian(tabung(0.2, 0.35, 7, 6), LOGAM, [0, 3, 0]), bagian(new THREE.SphereGeometry(3, 18, 8, 0, PI * 2, 0, 0.95), { w: 0xd9dcdc, k: 0.6, l: 0.3 }, [0, 5, 0], [0.6, 0, 0.3], 1, true), bagian(bola(0.2, 6), nyala(0xff4030, 6), [0, 7.4, 0])),
  lampion: () => gabung(...Array.from({ length: 11 }, (_, i) => { const t = i / 10, x = -26 + t * 52, y = -Math.sin(t * PI) * 5; return gabung(bagian(bola(0.62, 10), nyala([0xff8a34, 0xff5a38, 0xffb850][i % 3]!, 2.6), [x, y - 0.9, 0], NOL, [1, 1.15, 1], true), bagian(kotak(5.3, 0.05, 0.05), { w: 0x2a2018 }, [x + 2.6, y - Math.cos((t + 0.05) * PI) * 0.8, 0], [0, 0, -Math.cos((t + 0.05) * PI) * 0.29])); })),
  orang: () => orang(0xc8442f, false), orangTopi: () => orang(0x2f7a78, true), orangLain: () => orang(0xe0b040, false),
  jembatan: () => gabung(...Array.from({ length: 8 }, (_, i) => bagian(kotak(5, 0.3, 1.2), { w: i % 2 ? 0x7a5c3c : 0x6a4e32, k: 1 }, [0, 0, i * 1.3 - 4.6])), ...[-2.4, 2.4].flatMap((x) => [-4, 3].map((z) => bagian(tabung(0.2, 0.24, 8, 6), { w: 0x54402a, k: 1 }, [x, -2.6, z])))),
} satisfies Record<string, () => THREE.BufferGeometry>;
export type IdBenda = keyof typeof BENDA;

function orang(baju: number, topi: boolean): THREE.BufferGeometry {
  const kulit: Kulit = { w: 0x9c6a42, k: 0.8 }, celana: Kulit = { w: 0x33405a, k: 0.95 };
  return gabung(...[-0.13, 0.13].map((x) => bagian(tabung(0.1, 0.12, 0.8, 7), celana, [x, 0.4, 0])), bagian(bubut([[0, 0.24], [0.35, 0.29], [0.62, 0.26], [0.72, 0.1]], 10).rotateX(-PI / 2), { w: baju, k: 0.9 }, [0, 0.76, 0], NOL, [1, 1, 0.7], true), bagian(bola(0.19, 10), kulit, [0, 1.68, 0], NOL, 1, true), bagian(bola(0.2, 10), { w: 0x1d1612, k: 0.9 }, [0, 1.73, -0.03], NOL, 1, true),
    bagian(tabung(0.06, 0.07, 0.62, 6), kulit, [-0.36, 1.66, 0], [0, 0, 0.35]), bagian(tabung(0.06, 0.07, 0.62, 6), kulit, [0.34, 1.12, 0.04], [0, 0, 0.18]), ...(topi ? [bagian(kerucut(0.52, 0.3, 14), { w: 0xcfae72, k: 1 }, [0, 1.95, 0], NOL, 1, true)] : []));
}

/** Potongan lorong stasiun sepanjang 40, diulang terus ke depan. */
export function lorong(): THREE.BufferGeometry {
  const g: THREE.BufferGeometry[] = [], dinding: Kulit = { w: 0x6d7c80, k: 0.75, l: 0.75 }, gelap: Kulit = { w: 0x2c3538, k: 0.8, l: 0.8 }, a = buatAcak(8);
  for (const s of [-1, 1]) {
    g.push(bagian(kotak(1, 9, 40), dinding, [s * 24, -9.5, 0]), bagian(kotak(1, 6, 40), dinding, [s * 24, 11, 0]), bagian(kotak(1, 13, 14), dinding, [s * 24, 1.5, -13]), bagian(kotak(9, 1, 40), dinding, [s * 21, 14, 0], [0, 0, s * -0.7]), bagian(kotak(9, 1, 40), dinding, [s * 21, -14, 0], [0, 0, s * 0.7]));
    for (const z of [4, 12]) g.push(bagian(kotak(1.2, 13, 0.8), gelap, [s * 23.8, 1.5, z]));
    for (let i = 0; i < 3; i++) g.push(bagian(tabung(0.35 + i * 0.12, 0.35 + i * 0.12, 40, 10), i === 1 ? KARAT : gelap, [s * (22.6 - i * 0.9), 11.4 + i * 0.9, 0], [PI / 2, 0, 0], 1, true));
    g.push(bagian(kotak(0.25, 0.35, 9), nyala(0xff3a24, 5), [s * 23.3, 7.6, -13]), bagian(kotak(0.3, 0.2, 38), nyala(0x4adfc0, 1.4), [s * 23.2, -5.2, 0]));
    for (let i = 0; i < 5; i++) g.push(bagian(kotak(1.2, 1.5 + a() * 2.4, 1.6 + a() * 3), i % 2 ? gelap : KARAT, [s * 23.1, -11 + a() * 4, -17 + i * 8 + a() * 3]));
    // Akar asing yang merambat.
    for (let k = 0; k < 3; k++) {
      const t = Array.from({ length: 7 }, (_, i) => new THREE.Vector3(s * (23 - a() * 2.4), -13 + (k * 9 + i * (2 + a() * 2.4)) % 26, -19 + i * 6.3 + a() * 2));
      g.push(bagian(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(t), 34, 0.28 + a() * 0.3, 6), { w: 0x1f4a38, k: 0.6, n: 0.12 }, NOL, NOL, 1, true));
      for (const p of t) if (a() < 0.6) g.push(bagian(bola(0.3 + a() * 0.3, 8), nyala(0x58ffb0, 2.4), [p.x - s * 0.5, p.y, p.z]));
    }
  }
  g.push(bagian(kotak(38, 1, 40), gelap, [0, 16, 0]), bagian(kotak(38, 1, 40), dinding, [0, -16.2, 0]));
  for (const z of [-20, 0]) g.push(bagian(kotak(44, 1.6, 1.8), gelap, [0, 14.8, z]), bagian(kotak(44, 1, 1.8), gelap, [0, -15.4, z]), ...[-1, 1].map((s) => bagian(kotak(1.8, 30, 1.8), gelap, [s * 23, 0, z])));
  for (const z of [-12, 9]) g.push(bagian(kotak(7, 0.3, 1.4), nyala(0xd8fff0, z < 0 ? 0.25 : 2.2), [z < 0 ? -6 : 5, 15.3, z], [0, 0, z < 0 ? 0.12 : 0]));
  return gabung(...g);
}

// ---------- Boss ----------
export function buatBos(id: string, r: number, bahan: (tekstur: 'batu' | 'logam' | 'karat') => THREE.Material): THREE.Group {
  const g = new THREE.Group(), pasang = (geo: THREE.BufferGeometry, t: 'batu' | 'logam' | 'karat', induk: THREE.Object3D = g) => { const m = new THREE.Mesh(geo, bahan(t)); m.castShadow = m.receiveShadow = true; induk.add(m); return m; };
  const putar = (nama: string) => { const p = new THREE.Group(); p.name = nama; g.add(p); return p; };
  const mata = new THREE.Group(); mata.name = 'mata';
  const iris = new THREE.Mesh(new THREE.CircleGeometry(r * 0.2, 32), new THREE.MeshBasicMaterial()); iris.name = 'iris'; iris.position.z = r * 0.1;
  if (id === 'purnama') {
    // Bulan kecil berkawah dengan mata mesin dan pecahan batu yang mengelilinginya.
    const b = mergeVertices(new THREE.IcosahedronGeometry(r, 24).deleteAttribute('uv').deleteAttribute('normal')), p = b.attributes.position!, a = buatAcak(7), v = new THREE.Vector3();
    const kawah = Array.from({ length: 46 }, () => ({ d: new THREE.Vector3(a() * 2 - 1, a() * 2 - 1, a() * 2 - 1).normalize(), r: 0.08 + a() ** 3 * 0.34 }));
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).normalize(); let t = 0;
      for (const k of kawah) { const x = Math.acos(Math.min(1, v.dot(k.d))) / k.r; if (x < 1.35) t += (x < 1 ? (x * x - 1) * 0.55 + 0.18 : 0.18 * (1 - (x - 1) / 0.35)) * k.r; }
      const m = Math.acos(Math.min(1, v.z)); if (m < 0.62) t = Math.min(t, 0) - 0.09 * (1 - m / 0.62);
      v.multiplyScalar(r * (1 + t * 0.34)); p.setXYZ(i, v.x, v.y, v.z);
    }
    b.computeVertexNormals(); pasang(bagian(b, { w: 0xd9cdb2, k: 0.95 }, NOL, NOL, 1, true), 'batu');
    pasang(gabung(bagian(cincin(r * 0.5, r * 0.07, 40, 10), LOGAM, [0, 0, r * 0.86], NOL, 1, true), bagian(cincin(r * 0.56, r * 0.025, 40, 6), nyala(0xffd890, 2.4), [0, 0, r * 0.84], NOL, 1, true), ...Array.from({ length: 8 }, (_, i) => bagian(kotak(r * 0.09, r * 0.2, r * 0.1), BESI, [Math.cos(i * PI / 4) * r * 0.6, Math.sin(i * PI / 4) * r * 0.6, r * 0.78], [0, 0, i * PI / 4 + PI / 2]))), 'logam');
    for (const [nama, jari, n, miring] of [['cincin1', 1.5, 22, 0.3], ['cincin2', 1.85, 15, -0.5]] as const) {
      const c = putar(nama); c.rotation.x = PI / 2 - miring;
      pasang(gabung(...Array.from({ length: n }, (_, i) => { const u = i / n * PI * 2; return bagian(batu(r * (0.07 + a() * 0.09), 100 + i, 0.5, 1, [1.5, 1, 0.8]), { w: 0xb8aa8c, k: 0.95 }, [Math.cos(u) * r * jari, Math.sin(u) * r * jari, (a() - 0.5) * r * 0.16], [a() * 6, a() * 6, u]); })), 'batu', c);
      pasang(bagian(cincin(r * jari, r * 0.012, 80, 5), nyala(0xffe2a8, 1.4), NOL, NOL, 1, true), 'logam', c);
    }
    mata.position.z = r * 0.84;
  } else if (id === 'sipir') {
    // Gembok raksasa. Lubang kuncinya adalah matanya, dan anak kunci berputar di sekelilingnya.
    const kuningan: Kulit = { w: 0xa8803a, k: 0.5, l: 0.9 };
    pasang(gabung(bagian(kotak(r * 1.9, r * 1.55, r * 0.9), kuningan, [0, -r * 0.22, 0]), bagian(kotak(r * 2.02, r * 0.2, r), BESI, [0, r * 0.42, 0]), bagian(kotak(r * 2.02, r * 0.2, r), BESI, [0, -r * 0.88, 0]), bagian(tabung(r * 0.62, r * 0.66, r * 0.2, 28), BESI, [0, -r * 0.2, r * 0.5], [PI / 2, 0, 0], 1, true),
      ...[-1, 1].flatMap((x) => [-0.72, 0.28].map((y) => bagian(tabung(r * 0.1, r * 0.1, r * 0.1, 10), LOGAM, [x * r * 0.8, r * y, r * 0.48], [PI / 2, 0, 0])))), 'logam');
    pasang(gabung(bagian(cincin(r * 0.66, r * 0.17, 24, 12, PI), LOGAM, [0, r * 0.9, 0], NOL, 1, true), ...[-1, 1].map((s) => bagian(tabung(r * 0.17, r * 0.17, r * 0.5, 12), LOGAM, [s * r * 0.66, r * 0.68, 0], NOL, 1, true)), ...[-1, 1].map((s) => bagian(cincin(r * 0.18, r * 0.05, 12, 6), KARAT, [s * r * 1.12, -r * 0.2, 0], [0, PI / 2, 0]))), 'karat');
    const c = putar('cincin1');
    for (let i = 0; i < 4; i++) { const k = new THREE.Group(), u = i * PI / 2; k.position.set(Math.cos(u) * r * 1.9, Math.sin(u) * r * 1.9, 0); k.rotation.z = u + PI / 2; c.add(k);
      pasang(gabung(bagian(cincin(r * 0.24, r * 0.07, 18, 8), kuningan, [0, r * 0.5, 0], NOL, 1, true), bagian(tabung(r * 0.07, r * 0.07, r * 0.9, 8), kuningan, [0, -r * 0.15, 0], NOL, 1, true), bagian(kotak(r * 0.26, r * 0.1, r * 0.08), nyala(0xffa040, 2), [r * 0.12, -r * 0.42, 0]), bagian(kotak(r * 0.2, r * 0.1, r * 0.08), nyala(0xffa040, 2), [r * 0.1, -r * 0.6, 0])), 'logam', k); }
    mata.add(new THREE.Mesh(new THREE.CircleGeometry(r * 0.36, 28), new THREE.MeshBasicMaterial({ color: 0x050607 })));
    mata.position.set(0, -r * 0.2, r * 0.62);
  } else {
    // Mesin panen: kepala bulat bergaris kuning, empat lengan pencapit, dan tabung hijau di punggung.
    const cat: Kulit = { w: 0xc48a24, k: 0.8, l: 0.5 };
    pasang(gabung(bagian(bubut([[-r * 0.8, r * 0.3], [-r * 0.6, r * 0.75], [r * 0.2, r * 0.85], [r * 0.5, r * 0.62], [r * 0.6, r * 0.5]], 20), cat, NOL, NOL, 1, true), bagian(cincin(r * 0.87, r * 0.09, 30, 8), BESI, [0, 0, r * 0.05], NOL, 1, true), bagian(cincin(r * 0.55, r * 0.08, 28, 8), LOGAM, [0, 0, r * 0.58], NOL, 1, true), bagian(kotak(r * 0.5, r * 0.4, r * 0.8), BESI, [0, r * 0.95, -r * 0.2])), 'karat');
    pasang(gabung(...[-1, 0, 1].map((i) => bagian(tabung(r * 0.13, r * 0.13, r * 0.8, 12), { w: 0x3affa0, k: 0.15, n: 1.1 }, [i * r * 0.36, r * 1.3 - Math.abs(i) * r * 0.12, -r * 0.35], NOL, 1, true)), ...[-1, 0, 1].map((i) => bagian(tabung(r * 0.16, r * 0.16, r * 0.1, 12), BESI, [i * r * 0.36, r * 1.72 - Math.abs(i) * r * 0.12, -r * 0.35]))), 'logam');
    const c = putar('cincin1');
    for (let i = 0; i < 4; i++) { const k = new THREE.Group(), u = PI / 4 + i * PI / 2; k.rotation.z = u; c.add(k);
      pasang(gabung(bagian(tabung(r * 0.11, r * 0.15, r * 0.9, 8), BESI, [r * 1.2, 0, 0], [0, 0, PI / 2], 1, true), bagian(bola(r * 0.2, 12), LOGAM, [r * 1.62, 0, 0], NOL, 1, true), bagian(tabung(r * 0.08, r * 0.12, r * 0.9, 8), BESI, [r * 1.72, 0, r * 0.42], [PI / 2, 0, 0], 1, true), ...[-1, 1].map((s) => bagian(papan([[0, 0], [r * 0.16, r * 0.1], [r * 0.2, r * 0.5], [0, r * 0.75], [r * 0.06, r * 0.4]], r * 0.08), cat, [r * 1.72, s * r * 0.05, r * 0.85], [0, 0, s * PI / 2], [1, 1, 1])), bagian(cincin(r * 0.13, r * 0.03, 12, 5), nyala(0x58ffb0, 3), [r * 1.72, 0, r * 0.86])), 'karat', k); }
    mata.add(new THREE.Mesh(new THREE.CircleGeometry(r * 0.46, 28), new THREE.MeshBasicMaterial({ color: 0x050607 })));
    mata.position.z = r * 0.62;
  }
  if (id === 'purnama') mata.add(new THREE.Mesh(new THREE.CircleGeometry(r * 0.46, 40), new THREE.MeshBasicMaterial({ color: 0x0a0d12 })));
  const lingkar = new THREE.Mesh(new THREE.RingGeometry(r * 0.27, r * 0.31, 40), iris.material); lingkar.position.z = r * 0.06;
  mata.add(iris, lingkar); g.add(mata);
  return g;
}
