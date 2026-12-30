// Rupa Mars: langit merah sesak, bangkai kapal, pohon antena gosong, dan debu.
import * as THREE from 'three';
import { mulai } from '../inti/jalan.ts';
import { kotak, polos } from '../inti/panggung.ts';
import type { Rupa } from '../inti/panggung.ts';
import { jarakBenda, pada } from '../inti/serangan.ts';
import { MARS } from './planet.ts';

const BARA = 0xffb066, BANGKAI = 0x1c0f0e;
/** Lambung kapal yang tertancap miring, muat di kotak 1 x 1 x 1. */
const lambung = new THREE.CylinderGeometry(0.16, 0.5, 1, 5).applyMatrix4(new THREE.Matrix4().makeShear(0, 0, 0.45, 0, 0.3, 0));
const pasang = (g: THREE.Object3D, m: THREE.Object3D, x: number, y: number, z: number) => { m.position.set(x, y, z); g.add(m); return m; };

/** Tutup toa Kompor. Terbuka berarti boleh ditembak. */ let tutup: THREE.Object3D | null = null;
function kompor() {
  const g = new THREE.Group(); pasang(g, kotak(3, 2.6, 2.4, 0x6b4a3c, 0.1), 0, 0, 0); pasang(g, kotak(1.8, 0.4, 0.3, BARA, 0.9), 0, 0.7, 1.3);
  const toa = new THREE.Mesh(new THREE.ConeGeometry(2, 2.6, 10, 1, true), polos(0xd8c7a8, 0.15)); (toa.material as THREE.Material).side = THREE.DoubleSide; toa.rotation.x = -Math.PI / 2; pasang(g, toa, 0, -1, 2.2); tutup = pasang(g, kotak(4.4, 4.4, 0.3, 0x2a1a18, 0.1), 0, -1, 3.6); pasang(tutup, kotak(3, 0.5, 0.2, 0x8a7a66, 0.2), 0, 0, 0.2); return g;
}
function fobos() {
  const g = new THREE.Group(); pasang(g, kotak(3, 3.2, 2, 0xb5703f, 0.15), 0, 0, 0); pasang(g, kotak(1.6, 0.35, 0.3, 0xffe0b0, 1), 0, 0.8, 1.1);
  for (const s of [-1, 1]) pasang(g, kotak(1.7, 1.7, 2.6, 0x7d4a2c, 0.15), s * 2.7, -0.8, 1); return g;
}
function deimos() {
  const g = new THREE.Group(); pasang(g, kotak(3.4, 6, 2, 0x8c97a5, 0.2), 0, 0, 0); pasang(g, kotak(2, 0.4, 0.3, 0xdfefff, 1), 0, 1.8, 1.1); pasang(g, kotak(1, 1, 9, 0x4c5663, 0.15), 2.6, 0, 3); g.scale.setScalar(1.3); const luar = new THREE.Group(); luar.add(g); return luar;
}
/** Dipanggil sekali. Semua benda dibuat di sini supaya ikut disiapkan di layar memuat. */
const tambah: Rupa['tambah'] = (adegan) => {
  const m = new THREE.Matrix4(), hitam = polos(BANGKAI), banyak = (g: THREE.BufferGeometry, b: THREE.Material, n: number) => { const x = new THREE.InstancedMesh(g, b, n); x.frustumCulled = false; adegan.add(x); return x; };
  const N = 26, tiang = banyak(new THREE.BoxGeometry(0.5, 1, 0.5), hitam, N), dahan = banyak(new THREE.BoxGeometry(1, 0.3, 0.3), hitam, N * 3);
  const debu = banyak(new THREE.BoxGeometry(2.6, 0.07, 0.07), new THREE.MeshBasicMaterial({ color: 0xe0a070 }), 150);
  const tameng = [0, 1].map(() => { const g = new THREE.Group(); pasang(g, new THREE.Mesh(lambung, polos(0x3a211c, 0.1)), 0, 0, 0).scale.set(8, 7, 14); pasang(g, kotak(8.4, 0.5, 0.6, 0x34a86a, 0.6), 0, 3.4, 4); adegan.add(g); return g; });
  const barisan = [0, 1].map(() => { const g = new THREE.Group(); for (let i = 0; i < 12; i++) { const x = (i % 3 - 1) * 2.8, z = -Math.floor(i / 3) * 6; pasang(g, kotak(1.8, 2.6, 2.6, 0x5b4038, 0.1), x, 0, z); pasang(g, kotak(1, 0.3, 0.2, BARA, 0.9), x, 0.7, z + 1.4); } adegan.add(g); return g; });
  const kabut = adegan.fog as THREE.Fog, dekat = kabut.near, jauh = kabut.far; let pekat = 0;
  return (d, w, tempuh) => {
    if (tutup) tutup.position.y += ((d?.celah ? 4.2 : -1) - tutup.position.y) * 0.2;
    for (let i = 0; i < N; i++) {
      const a = (i * 0.618) % 1, sisi = i % 2 ? 1 : -1, x = sisi * (21 + a * 26), t = 13 + a * 13, z = -260 + ((i * 10.8 + tempuh) % 280);
      m.makeScale(1, t, 1).setPosition(x, -13 + t / 2, z); tiang.setMatrixAt(i, m);
      for (let k = 0; k < 3; k++) { m.makeScale(7 - k * 1.8, 1, 1).setPosition(x + (k % 2 ? 1 : -1) * a, -13 + t * (0.62 + k * 0.17), z); dahan.setMatrixAt(i * 3 + k, m); }
    }
    tiang.instanceMatrix.needsUpdate = dahan.instanceMatrix.needsUpdate = true;
    const ada = d?.serangan ?? [], badai = ada.filter((s) => s.id === 'badai' && s.tampil && d!.ketuk < s.t + s.def.lama), kini = badai.some((s) => d!.ketuk > s.t - 1) ? 1 : 0;
    pekat += (kini - pekat) * 0.05; kabut.near = dekat - pekat * dekat * 0.6; kabut.far = jauh - pekat * jauh * 0.35;
    const cepat = 26 + pekat * 70; debu.count = 50 + Math.round(pekat * 100);
    for (let i = 0; i < debu.count; i++) { const p = (i * 0.7549) % 1, q = (i * 0.5698) % 1; m.makeTranslation(((p * 90 + w * cepat) % 90) - 45, -11 + q * 26, -4 - ((i * 0.3247) % 1) * 60); debu.setMatrixAt(i, m); }
    debu.instanceMatrix.needsUpdate = true;
    const letak = (g: THREE.Group[], id: string, bawah: number) => { const s = ada.filter((x) => x.id === id && x.tampil); g.forEach((o, i) => { const x = s[i]; o.visible = !!x; if (x) o.position.set(pada(x, d!.ketuk).x, bawah, -Math.max(6, jarakBenda(x, d!.ketuk, d!.spb))); }); };
    letak(tameng, 'badai', -11.5); letak(barisan, 'barisan', -11.6);
    for (const o of barisan) o.position.y += Math.abs(Math.sin((d?.ketuk ?? 0) * Math.PI)) * 0.5;
  };
};
mulai(MARS, {
  langit: 0x7a1712, lantai: 0x8a3220, garis: 0xa8482c, hiasan: BANGKAI, kabut: [45, 230], tebal: true, bentukHiasan: lambung, tambah,
  kapal: (p) => { for (const s of [-1, 1]) { const pelat = kotak(1.1, 0.3, 1.5, 0x5f6a72, 0.1); pelat.position.set(s * 1.1, 0.12, 0.3); p.add(pelat); } const muka = kotak(1.1, 0.5, 0.4, 0x5f6a72, 0.1); muka.position.set(0, -0.1, -1.3); p.add(muka); },
  lawan: (id, no) => id === 'kompor' ? kompor() : no ? deimos() : fobos(),
  benda: { ranjau: { bentuk: new THREE.IcosahedronGeometry(1, 0), warna: 0x4a2f28 }, mesin: { bentuk: new THREE.BoxGeometry(1.7, 1.7, 1.7), warna: 0x7a5a48 } },
});
