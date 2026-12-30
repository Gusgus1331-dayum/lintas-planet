// Bentuk polos sementara. Ganti isi berkas ini saat grafik sungguhan dibuat; aturan game tidak ikut berubah.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { buatAcak } from '../aturan/acak.ts';

export const WARNA = { kapal: 0xf2c14e, krem: 0xf6efdc, asing: 0x8fe3bf, bahaya: 0xff7a5c, serpih: 0xffe9a8, gelap: 0x24323d };
export const polos = (color: number, lain: THREE.MeshLambertMaterialParameters = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...lain });

function taruh(g: THREE.BufferGeometry, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  return (g.index ? g.toNonIndexed() : g).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
}
const gabung = (...g: THREE.BufferGeometry[]) => mergeGeometries(g)!;

/** Moncong menghadap -z (ke depan). */
export function buatKapal(bentuk: number): THREE.Group {
  const g = new THREE.Group(), tambah = (geo: THREE.BufferGeometry, w: number, lain = {}) => g.add(new THREE.Mesh(geo, polos(w, lain)));
  const badan = taruh(new THREE.ConeGeometry(0.62, 3, 6), 0, 0, -0.5, -Math.PI / 2);
  const sayap = (sisi: number) => taruh(new THREE.BoxGeometry(1.7, 0.12, 0.9), sisi * 1.1, -0.05, 0.5, 0, sisi * -0.35, sisi * 0.08);
  tambah(gabung(badan, taruh(new THREE.BoxGeometry(0.8, 0.55, 1.1), 0, 0, 0.7)), WARNA.kapal);
  tambah(taruh(new THREE.SphereGeometry(0.34, 8, 6), 0, 0.36, 0.1), WARNA.gelap);
  tambah(bentuk >= 2 ? sayap(-1) : gabung(sayap(-1), sayap(1), taruh(new THREE.BoxGeometry(0.1, 0.7, 0.6), 0, 0.5, 1)), WARNA.krem);
  const kristal = (x: number, y: number, z: number, p: number, miring: number) => taruh(new THREE.ConeGeometry(0.2, p, 5), x, y, z, Math.PI / 2.4, 0, miring);
  const menyala = { emissive: WARNA.asing, emissiveIntensity: 0.35 };
  if (bentuk === 1) tambah(gabung(kristal(1.5, 0.15, 0.6, 1.5, -0.5), kristal(1.9, 0.05, 0.5, 1, -0.9), kristal(0.7, 0.3, 0.9, 0.9, -0.2)), WARNA.asing, menyala);
  if (bentuk >= 2) {
    const lengkung = (s: number) => taruh(new THREE.TorusGeometry(1.5, 0.17, 5, 9, 2.1), s * 0.9, 0, 0.9, Math.PI / 2, 0, s > 0 ? -1.3 : 2.35);
    tambah(gabung(lengkung(1), lengkung(-1), kristal(0, 0.6, 1, 1.8, 0), kristal(0.5, 0.45, 1.2, 1.2, -0.3), kristal(-0.5, 0.45, 1.2, 1.2, 0.3)), WARNA.asing, menyala);
  }
  const api = new THREE.Mesh(taruh(new THREE.ConeGeometry(0.3, 1.6, 6), 0, 0, 2, Math.PI / 2), new THREE.MeshBasicMaterial({ color: bentuk >= 1 ? WARNA.asing : WARNA.serpih }));
  api.name = 'api';
  g.add(api);
  return g;
}

export const GEO = {
  puing: () => gabung(taruh(new THREE.BoxGeometry(1.3, 0.8, 1), 0, 0, 0, 0.3, 0.4), taruh(new THREE.BoxGeometry(0.4, 1.5, 0.4), 0.3, 0.1, 0.1, 0, 0, 0.7)),
  drone: () => gabung(taruh(new THREE.OctahedronGeometry(0.75)), taruh(new THREE.TorusGeometry(1.05, 0.13, 5, 8))),
  turet: () => gabung(taruh(new THREE.CylinderGeometry(0.95, 1.1, 0.7, 6), 0, -0.4, 0), taruh(new THREE.BoxGeometry(0.4, 0.4, 1.9), 0, 0.2, 0.7), taruh(new THREE.SphereGeometry(0.55, 6, 5), 0, 0.1, 0)),
  penyergap: () => gabung(taruh(new THREE.ConeGeometry(0.6, 2.4, 4), 0, 0, 0.3, Math.PI / 2), taruh(new THREE.BoxGeometry(2.4, 0.15, 0.6), 0, 0, -0.5)),
  bulat: () => new THREE.IcosahedronGeometry(1, 1),
  serpih: () => new THREE.OctahedronGeometry(0.5),
  balok: () => new THREE.BoxGeometry(1, 1, 1),
};

export function buatPlanet(jari: number, laut: number, darat: number, benih: number): THREE.Mesh {
  const g = new THREE.IcosahedronGeometry(jari, 7), p = g.attributes.position!, w = new Float32Array(p.count * 3), acak = buatAcak(benih);
  const benua = Array.from({ length: 9 }, () => ({ v: new THREE.Vector3(acak() - 0.5, acak() - 0.5, acak() - 0.5).normalize(), r: 0.82 + acak() * 0.12 }));
  const t = new THREE.Vector3(), a = new THREE.Color(laut), b = new THREE.Color(darat);
  for (let i = 0; i < p.count; i += 3) {
    t.set(p.getX(i) + p.getX(i + 1) + p.getX(i + 2), p.getY(i) + p.getY(i + 1) + p.getY(i + 2), p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)).normalize();
    const c = benua.some((q) => q.v.dot(t) > q.r) ? b : a;
    for (let k = 0; k < 3; k++) c.toArray(w, (i + k) * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(w, 3));
  return new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, fog: false }));
}

export function buatBos(id: string, r: number): THREE.Group {
  const g = new THREE.Group(), purnama = id === 'purnama', acak = buatAcak(7);
  g.add(new THREE.Mesh(purnama ? new THREE.IcosahedronGeometry(r, 3) : new THREE.CylinderGeometry(r * 0.75, r, r * 1.5, 6), polos(purnama ? 0xe4decb : 0x8a9aa3)));
  if (purnama) for (let i = 0; i < 9; i++) {
    const v = new THREE.Vector3(acak() * 2 - 1, acak() * 2 - 1, acak() * 0.9).normalize();
    if (v.z > 0.85) continue; // jangan menutupi mata
    const k = new THREE.Mesh(new THREE.CircleGeometry(0.6 + acak() * 1.1, 7), polos(0xc4bca6));
    k.position.copy(v).multiplyScalar(r * 0.995); k.lookAt(v.multiplyScalar(r * 2));
    g.add(k);
  } else for (const s of [-1, 1]) {
    const j = new THREE.Mesh(new THREE.BoxGeometry(1.4, r * 1.9, 1.4), polos(0x66757e));
    j.position.x = s * r; g.add(j);
  }
  const mata = new THREE.Group();
  mata.name = 'mata';
  mata.add(new THREE.Mesh(new THREE.CircleGeometry(r * 0.42, 20), new THREE.MeshBasicMaterial({ color: WARNA.gelap })));
  const iris = new THREE.Mesh(new THREE.CircleGeometry(r * 0.22, 16), new THREE.MeshBasicMaterial({ color: WARNA.asing }));
  iris.name = 'iris'; iris.position.z = 0.05;
  mata.add(iris);
  mata.position.z = r * 1.02;
  g.add(mata);
  return g;
}
