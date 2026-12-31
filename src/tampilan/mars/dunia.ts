// Benda pemandangan Mars yang dipakai di luar petak medan: bulan raksasa di langit dan bola Mars di pembuka.
import * as THREE from 'three';
import { buatAcak } from '../../aturan/acak.ts';
import { mulus } from '../relief.ts';
import { selubung } from '../tirai.ts';
import { bola, deimos, mars } from './bola.ts';

const TUA = new THREE.Color(0x5a3a30), DASAR = new THREE.Color(0xb47a5c), MUDA = new THREE.Color(0xf0cba8);
/** Fobos: kentang batu penuh kawah. Kawah terbesarnya, Stickney, menghadap ke pemain, dan alur-alur panjang menyebar dari sana. */
function fobos(): THREE.BufferGeometry {
  const a = buatAcak(901), arah = () => new THREE.Vector3(a() * 2 - 1, a() * 2 - 1, a() * 2 - 1).normalize(), stik = new THREE.Vector3(-0.42, 0.2, 0.88).normalize();
  const kawah = [{ d: stik, r: 0.46, t: 0.13 }, { d: new THREE.Vector3(0.5, -0.32, 0.8).normalize(), r: 0.25, t: 0.07 }, { d: new THREE.Vector3(0.25, 0.62, 0.74).normalize(), r: 0.2, t: 0.055 }, ...Array.from({ length: 170 }, () => { const r = 0.035 + 0.15 * a() ** 3; return { d: arah(), r, t: r * (0.2 + 0.12 * a()) }; })];
  const gel = Array.from({ length: 7 }, (_, i) => ({ d: arah().multiplyScalar(1.4 + i * 0.7), f: a() * 6, k: 0.035 / (1 + i * 0.45) }));
  return bola(46, (n, c) => {
    let h = 1, w = 0;
    for (const o of gel) h += Math.sin(n.dot(o.d) * 2 + o.f) * o.k;
    for (const o of kawah) {
      const k = n.dot(o.d); if (k < Math.cos(o.r * 1.7)) continue;
      const u = Math.acos(Math.min(1, k)) / o.r, bibir = u < 1 ? u ** 6 : Math.max(0, 1 - (u - 1) / 0.7) ** 2;
      h += o.t * 0.28 * bibir + (u < 1 ? (u * u - 1) * o.t : 0); w += 0.55 * bibir - (u < 1 ? (1 - u) * 0.45 : 0);
    }
    const j = Math.acos(Math.min(1, n.dot(stik))), alur = Math.max(0, Math.sin(Math.atan2(n.y, n.x) * 26 + Math.sin(j * 5) * 0.8)) ** 4 * mulus(0.55, 0.75, j) * mulus(1.9, 1.1, j);
    w -= alur * 0.3; c.copy(DASAR).lerp(w > 0 ? MUDA : TUA, Math.min(0.9, Math.abs(w))); return (h - alur * 0.012) * 10;
  }).scale(1.24, 1, 1.05);
}

export const BENDA_DUNIA = {
  fobosJauh: fobos, deimosJauh: deimos,
  /** Bola Mars di pembuka, dan udara tipis yang membungkusnya. */
  marsJauh: mars, udaraMars: () => selubung(10.35, 0xff8a50, 0.5),
} satisfies Record<string, () => THREE.BufferGeometry>;
