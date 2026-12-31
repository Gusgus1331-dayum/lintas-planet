// Benda pemandangan Mars yang dipakai di luar petak medan: bulan raksasa di langit dan tiang rintangan.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { buatAcak } from '../../aturan/acak.ts';
import { bagian, batu } from '../rakit.ts';
import { mulus } from '../relief.ts';
import { cat } from './tempat/dasar.ts';

/** Fobos: kentang batu penuh kawah. Kawah terbesarnya, Stickney, menghadap ke pemain, dan alur-alur panjang menyebar dari sana. */
function fobos(): THREE.BufferGeometry {
  const g = mergeVertices(new THREE.IcosahedronGeometry(1, 42).deleteAttribute('uv').deleteAttribute('normal')), p = g.attributes.position!, a = buatAcak(901), v = new THREE.Vector3(), n = new THREE.Vector3();
  const arah = () => new THREE.Vector3(a() * 2 - 1, a() * 2 - 1, a() * 2 - 1).normalize(), stik = new THREE.Vector3(-0.42, 0.2, 0.88).normalize();
  const kawah = [{ d: stik, r: 0.5, t: 0.17 }, { d: new THREE.Vector3(0.5, -0.32, 0.8).normalize(), r: 0.26, t: 0.08 }, ...Array.from({ length: 90 }, () => { const r = 0.04 + 0.17 * a() ** 3; return { d: arah(), r, t: r * (0.2 + 0.12 * a()) }; })];
  const gel = Array.from({ length: 7 }, (_, i) => ({ d: arah().multiplyScalar(1.6 + i * 0.75), f: a() * 6, k: 0.05 / (1 + i * 0.45) })), terang = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    n.fromBufferAttribute(p, i); let h = 1, w = 0;
    for (const o of gel) h += Math.sin(n.dot(o.d) * 2 + o.f) * o.k;
    for (const o of kawah) {
      const c = n.dot(o.d); if (c < Math.cos(o.r * 1.7)) continue;
      const u = Math.acos(Math.min(1, c)) / o.r;
      if (u < 1) { h += (u * u - 1) * o.t + o.t * 0.28 * u ** 6; w += mulus(0.75, 1, u) * 0.5 - (1 - u) * 0.35; } else { h += o.t * 0.28 * (1 - (u - 1) / 0.7) ** 2; w += 0.5 * (1 - (u - 1) / 0.7) ** 2; }
    }
    const j = Math.acos(Math.min(1, n.dot(stik))); if (j > 0.55) { const alur = Math.max(0, Math.sin(Math.atan2(n.dot(v.set(0, 1, 0)), n.x) * 26 + Math.sin(j * 5) * 0.8)) ** 4 * mulus(0.55, 0.75, j) * mulus(1.9, 1.1, j); h -= alur * 0.012; w -= alur * 0.25; }
    terang[i] = w; p.setXYZ(i, n.x * h * 12.6, n.y * h * 10, n.z * h * 10.6);
  }
  g.computeVertexNormals();
  g.setAttribute('uv', new THREE.BufferAttribute(terang, 1));
  const f = g.toNonIndexed(), t = (f.attributes.uv!.array as Float32Array).slice(), tua = new THREE.Color(0x6a3a28), muda = new THREE.Color(0xe0a27a); let i = 0;
  return cat(bagian(g, { w: 0xb0603a, k: 1 }, [0, 0, 0], [0, 0, 0], 1, true), (c) => { const w = t[i++]!; c.lerp(w > 0 ? muda : tua, Math.min(1, Math.abs(w))); });
}

export const BENDA_DUNIA = {
  fobosJauh: fobos,
  deimosJauh: () => bagian(batu(10, 902, 0.25, 3, [1.1, 0.95, 1]), { w: 0xc89a78, k: 1 }),
} satisfies Record<string, () => THREE.BufferGeometry>;
