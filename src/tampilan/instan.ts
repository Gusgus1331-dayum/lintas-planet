import * as THREE from 'three';
import { geserJalan } from './bahan.ts';

export const hitung = { digambar: 0, dibuang: 0 };
const bola = new THREE.Sphere(), m4 = new THREE.Matrix4(), pos = new THREE.Vector3(), putar = new THREE.Quaternion(), skala = new THREE.Vector3(), euler = new THREE.Euler(), warna = new THREE.Color();

/**
 * Banyak benda sejenis dalam satu perintah gambar.
 * Three.js hanya bisa membuang seluruh kumpulan sekaligus, jadi pemeriksaan pandangan kamera dilakukan per benda di sini.
 */
export class Kumpulan {
  readonly mesh: THREE.InstancedMesh;
  readonly #radius: number;
  #n = 0;
  constructor(induk: THREE.Object3D, geometri: THREE.BufferGeometry, bahan: THREE.Material, maks: number, bayangan = true) {
    geometri.computeBoundingSphere();
    this.#radius = geometri.boundingSphere!.radius + geometri.boundingSphere!.center.length();
    this.mesh = new THREE.InstancedMesh(geometri, bahan, maks);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = this.mesh.receiveShadow = bayangan;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.setColorAt(0, warna.set(0xffffff)); // siapkan buffer warna sebelum shader dirakit
    induk.add(this.mesh);
  }
  mulai() { this.#n = 0; }
  /** `w` mewarnai bagian yang menyala, `terang` mengalikannya. `ada` 0 belum terlihat sampai 1 utuh, `putih` kedipan kena tembak. */
  tambah(pandangan: THREE.Frustum, x: number, y: number, z: number, s: number, rx = 0, ry = 0, rz = 0, w = 0xffffff, sz = s, terang = 1, sy = s, ada = 1, putih = 0) {
    if (ada <= 0) return;
    const [gx, gy] = geserJalan(z);
    pos.set(x, y, -z);
    bola.center.set(x + gx, y + gy, -z); bola.radius = this.#radius * Math.max(s, sz, sy);
    if (!pandangan.intersectsSphere(bola)) { hitung.dibuang++; return; }
    if (this.#n >= this.mesh.instanceMatrix.count) return;
    m4.compose(pos, putar.setFromEuler(euler.set(rx, ry, rz)), skala.set(s, sy, sz));
    this.mesh.setMatrixAt(this.#n, m4);
    // Samar dan kedip menumpang di warna sebagai kelipatan 64, jadi tidak perlu atribut dan program tambahan.
    warna.set(w).multiplyScalar(terang); warna.r += 64 * Math.round((1 - ada) * 255); warna.g += 64 * Math.round(putih * 255);
    this.mesh.setColorAt(this.#n++, warna);
    hitung.digambar++;
  }
  selesai() {
    this.mesh.count = this.#n;
    this.mesh.visible = this.#n > 0;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mesh.instanceColor!.needsUpdate = true;
  }
}
