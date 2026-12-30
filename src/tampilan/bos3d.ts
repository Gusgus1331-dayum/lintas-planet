// Badan boss dan geraknya. Letak dan keadaannya dibaca dari Dunia; serangannya digambar di bahaya3d.ts.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { buatAcak } from '../aturan/acak.ts';
import type { Dunia } from '../aturan/simulasi.ts';
import type { BahanPbr, PabrikBahan } from './bahan.ts';
import { BESI, KARAT, LOGAM, WARNA, bagian, batu, bola, bubut, cincin, gabung, kotak, nyala, papan, tabung } from './model.ts';
import type { Kulit } from './model.ts';

const NOL = [0, 0, 0] as const, PI = Math.PI, jepit = (v: number, b: number) => Math.max(-b, Math.min(b, v));

export class Bos3D {
  readonly grup = new THREE.Group(); readonly #pabrik: PabrikBahan; readonly #bahan = new Map<string, BahanPbr>();
  #id = ''; #waktu = 0; #kedip = 0;
  constructor(pabrik: PabrikBahan) { this.#pabrik = pabrik; }
  #ambil = (t: 'batu' | 'logam' | 'karat') => { let m = this.#bahan.get(t); if (!m) this.#bahan.set(t, m = this.#pabrik.buat({ tekstur: t, skala: 0.13, lekuk: 1.3 })); return m; };
  /** Boss kena tembak: badannya berkedip. */
  kena(kritis: boolean) { this.#kedip = kritis ? 1 : 0.5; }
  gambar(d: Dunia | null, dt: number) {
    const b = d?.bos ?? null, id = b?.def.id ?? '';
    if (id !== this.#id) {
      this.grup.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); this.grup.clear(); this.#id = id;
      if (b) { const g = buatBos(id, b.def.radius, this.#ambil); g.scale.setScalar(1.25); this.grup.add(g); } // sedikit lebih besar dari area kenanya supaya terasa mengancam
    }
    if (!d || !b) return;
    const w = this.#waktu += dt, g = this.grup, capek = b.keadaan === 'rehat', mata = g.getObjectByName('mata')!, iris = (g.getObjectByName('iris') as THREE.Mesh).material as THREE.MeshBasicMaterial;
    this.#kedip = Math.max(0, this.#kedip - dt * 7);
    g.position.set(b.x, b.y + Math.sin(w * 1.3) * 0.3, -b.z);
    g.rotation.set(capek ? 0.38 : jepit((b.y - d.y) * 0.02, 0.3), jepit((d.x - b.x) * 0.02, 0.4), capek ? Math.sin(w * 3) * 0.12 : 0);
    let i = 0; g.traverse((c) => { if (c.name.startsWith('cincin')) c.rotateZ((i++ % 2 ? -1 : 1) * (b.marah ? 2.2 : 1) * (capek ? 0.15 : 0.6) * dt); });
    mata.scale.set(1, capek ? 0.22 : 1, 1); // mata menyipit berarti lengah
    iris.color.set(b.marah ? 0xff4a20 : capek ? 0x406a5a : WARNA.asing).multiplyScalar(capek ? 0.8 : 3.4);
    for (const m of this.#bahan.values()) m.userData.kilat.value.setRGB(this.#kedip * 0.5 + (b.marah ? 0.06 : 0), this.#kedip * 0.4, this.#kedip * 0.3);
  }
}

function buatBos(id: string, r: number, bahan: (tekstur: 'batu' | 'logam' | 'karat') => THREE.Material): THREE.Group {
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
