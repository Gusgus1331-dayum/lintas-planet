// Rupa Uranus: dunia yang rebah. Bawahnya bisa pindah, langitnya lebih dekat dari tanahnya, dan modul yang dilepas pindah ke badan lawan.
import * as THREE from 'three';
import { tenang } from '../../src/tampilan/dialog.ts';
import { setelan } from '../../src/tampilan/setelan.ts';
import type { Laga } from '../inti/laga.ts';
import { mulai } from '../inti/jalan.ts';
import { kotak, polos } from '../inti/panggung.ts';
import type { Rupa } from '../inti/panggung.ts';
import { LIPAT, akanPindah, dalamLipatan, pintuKini, seloNanti, tepi } from './lipatan.ts';
import { BAWAH, ID_MODUL, MODUL, BEKU, SINYAL, TAWARAN, akanPutar, benangTarik, bawah, garisSinyal, jendela, lingkarBeku, naikBeku, nomorBarang, sinyal, tawaran, tengahLajur, terlepas, terpasang } from './modul.ts';
import type { IdModul } from './modul.ts';
import { URANUS } from './planet.ts';

const LANGIT = 0x1b2a5c, ES = 0x7fd8e8, BUNGA = 0xa78bfa, NAPAS = 0xe9f6ff, GELAP = 0x24366e, KUNING = 0xffd24a;
const pasang = <T extends THREE.Object3D>(g: THREE.Object3D, m: T, x: number, y: number, z: number): T => { m.position.set(x, y, z); g.add(m); return m; };
const terang = (w: number, o = 1) => new THREE.MeshBasicMaterial({ color: w, transparent: true, opacity: o, depthWrite: false, fog: false, side: THREE.DoubleSide });
const BENTUK: Record<IdModul, (g: THREE.Group) => void> = {
  laras: (g) => { for (const s of [-1, 1]) pasang(g, kotak(0.24, 0.24, 1.7, 0x9fb0c4, 0.25), s * 0.35, 0, 0); pasang(g, kotak(1, 0.3, 0.4, 0x5b6c86, 0.2), 0, 0, 0.5); },
  mesin: (g) => { for (const s of [-1, 1]) { pasang(g, kotak(0.5, 0.5, 1.1, 0x5b6c86, 0.2), s * 0.6, 0, 0); pasang(g, kotak(0.34, 0.34, 0.2, 0xffc95a, 1), s * 0.6, 0, 0.6); } },
  pelat: (g) => { pasang(g, kotak(1.5, 1, 0.24, 0x8a97a8, 0.2), 0, 0, 0); pasang(g, kotak(0.5, 0.3, 0.1, 0x4e5a6c, 0.1), 0.3, 0.1, 0.16); },
  pemanas: (g) => { pasang(g, kotak(0.8, 0.6, 0.9, 0x5b6c86, 0.2), 0, 0, 0); for (const y of [-0.15, 0.1]) pasang(g, kotak(0.86, 0.1, 0.94, 0xffa23c, 1), 0, y, 0); },
  pegas: (g) => { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) pasang(g, kotak(0.7, 0.08, 0.5, 0xd8c8ff, 0.4), s * 0.45, i * 0.22 - 0.2, 0).rotation.z = (i % 2 ? 1 : -1) * 0.3; },
};
const bentuk = (id: IdModul, skala = 1) => { const g = new THREE.Group(), isi = new THREE.Group(); BENTUK[id](isi); isi.scale.setScalar(skala); g.add(isi); return g; };

/** Papan tulisan. Digambar ulang cuma kalau isinya berubah. */
function papan(lebar: number, tinggi: number, L = 512, T = 160) {
  const k = document.createElement('canvas'); k.width = L; k.height = T; const c = k.getContext('2d')!, t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(lebar, tinggi), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false, toneMapped: false })); m.renderOrder = 14; let lama = '';
  const tulis = (baris: readonly (readonly [string, number, string])[], alas = '#101a3cd8') => {
    const kunci = JSON.stringify([baris, alas]); if (kunci === lama) return; lama = kunci; c.clearRect(0, 0, L, T); if (alas) { c.fillStyle = alas; c.fillRect(0, 0, L, T); } c.textAlign = 'center'; c.textBaseline = 'middle';
    const jumlah = baris.reduce((n, b) => n + b[1] * 1.12, 0); let y = (T - jumlah) / 2; for (const [teks, besar, warna] of baris) { c.font = `600 ${besar}px "Grenze Gotisch", Georgia, serif`; if (!alas) { c.lineWidth = besar * 0.12; c.lineJoin = 'round'; c.strokeStyle = '#14204a'; c.strokeText(teks, L / 2, y + besar * 0.6, L - 24); } c.fillStyle = warna; c.fillText(teks, L / 2, y + besar * 0.6, L - 24); y += besar * 1.12; } t.needsUpdate = true;
  };
  void document.fonts.ready.then(() => { lama = ''; }); return { m, tulis };
}

// ---------- Kapal ----------
let modulKapal: Partial<Record<IdModul, THREE.Object3D>> = {}, sayapKapal: THREE.Object3D | null = null, es: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> | null = null;
const LETAK: Record<IdModul, readonly [number, number, number]> = { laras: [0, -0.4, -0.9], mesin: [0, 0.22, 1], pelat: [0, 0, -1.5], pemanas: [0, 0.6, 0.35], pegas: [0, 0.1, 0.4] };
function kapal(p: THREE.Group) {
  modulKapal = Object.fromEntries(ID_MODUL.map((id) => { const g = bentuk(id); g.position.set(...LETAK[id]); if (id === 'pegas') g.scale.set(3, 1, 1); if (id === 'mesin') g.scale.set(1.9, 1, 1); p.add(g); return [id, g]; }));
  sayapKapal = p.children[1]!; for (const s of [-1, 1]) pasang(p, kotak(0.18, 0.2, 0.1, 0x1c1210), s * 0.22, 0.08, -1.32);
  es = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.9, 4), terang(0xbfeffa, 0)); es.visible = false; p.add(es);
}

// ---------- Lawan ----------
let lenganMiranda: Partial<Record<IdModul, THREE.Object3D>> = {}, jahitan: Partial<Record<IdModul, THREE.Object3D>>[] = [], kelopak: THREE.Object3D[] = [], daun: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = [];
function mangSelo() {
  const g = new THREE.Group(); pasang(g, kotak(2.6, 3, 1.8, 0x6b5a8e, 0.12), 0, -1.2, 0); for (const y of [-2.2, -1.2, -0.2]) pasang(g, kotak(2.64, 0.18, 1.84, 0xe7c48a, 0.25), 0, y, 0); // sarung kotak-kotak
  pasang(g, kotak(2, 1.7, 1.7, 0xc99a6a, 0.12), 0, 1.3, 0); pasang(g, kotak(2.2, 0.6, 1.9, 0x3a2f54, 0.1), 0, 2.3, 0); // kupluk
  kelopak = [-0.5, 0.5].map((x) => { pasang(g, kotak(0.5, 0.34, 0.1, 0xffffff, 0.5), x, 1.35, 0.88); pasang(g, kotak(0.18, 0.24, 0.1, 0x1c1210), x, 1.3, 0.94); return pasang(g, kotak(0.54, 0.24, 0.12, 0xb98858, 0.1), x, 1.5, 0.96); });
  pasang(g, kotak(3.6, 0.7, 0.5, 0xe7c48a, 0.2), 0, 0.3, 1).rotation.z = 0.5; // sarung diikat
  for (const [x, w] of [[-2.4, 0x3f7fd0], [2.4, 0xe9e2d0]] as const) { pasang(g, kotak(0.7, 2, 0.7, 0xc99a6a, 0.12), x, -0.6, 0.2); const s = pasang(g, kotak(1, 0.25, 2, w, 0.25), x, -1.8, 0.8); s.rotation.x = 0.4; } return g;
}
function daunPintu(masuk: boolean) {
  const g = new THREE.Group(), w = masuk ? 0xf0e8ff : 0x6d5fae, r = LIPAT.r; for (const s of [-1, 1]) { pasang(g, new THREE.Mesh(new THREE.BoxGeometry(0.4, 8, 0.4), terang(w)), s * r, 0, 0); pasang(g, new THREE.Mesh(new THREE.BoxGeometry(r * 2, 0.4, 0.4), terang(w)), 0, s * 4, 0); }
  if (masuk) daun.push(pasang(g, new THREE.Mesh(new THREE.PlaneGeometry(r * 2, 8), terang(BUNGA, 0.45)), 0, 0, 0)); else for (const s of [-1, 1]) pasang(g, new THREE.Mesh(new THREE.BoxGeometry(0.3, 9.4, 0.2), terang(w, 0.8)), 0, 0, 0).rotation.z = s * 0.66; return g;
}
function tubuhMiranda() {
  const g = new THREE.Group(), tambal: readonly [number, number, number, number, number, number, number][] = [[3, 2.2, 2, 0x5f86a8, 0, -0.6, 0], [2, 1.4, 2.2, 0x9ab8c8, -1.3, 0.9, 0], [1.9, 1.6, 2.1, 0x4a5f8c, 1.2, 0.8, 0], [2.4, 1.6, 1.8, 0x7a90a8, 0.3, -2.3, 0], [1.4, 2.4, 1.5, 0x3d4f78, -0.6, 2.7, 0], [1.3, 2.2, 1.6, 0xbfe9f2, 0.7, 2.6, 0]];
  for (const [w, h, t, c, x, y, z] of tambal) pasang(g, kotak(w, h, t, c, 0.18), x, y, z).rotation.z = (x + y) * 0.06; pasang(g, kotak(0.3, 0.3, 0.1, NAPAS, 1), 0.7, 2.8, 0.85); pasang(g, new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.1, 6, 12), polos(0xd8c7a8, 0.3)), -0.6, 2.8, 0.8); // sebelah wajahnya pintu kapal
  for (const s of [-1, 1]) pasang(g, kotak(3, 0.6, 0.8, 0x5f86a8, 0.15), s * 3, 0.6, 0.2).rotation.z = s * -0.25; for (let i = 0; i < 5; i++) pasang(g, kotak(0.1, 0.7, 0.1, NAPAS, 0.7), -1 + i * 0.5, 0.2 + (i % 2) * 0.2, 1.15).rotation.z = 0.6;
  lenganMiranda = Object.fromEntries(ID_MODUL.map((id, i) => { const m = bentuk(id, 2.2); m.position.set([-4.4, 4.4, 0, -2.6, 2.6][i]!, [0.6, 0.6, -0.5, 2, 2][i]!, 1.8); g.add(m); return [id, m]; })); return g;
}
function lawan(babak: string, no: number): THREE.Object3D {
  if (babak === 'selo') { if (no) return daunPintu(no === 1); daun = []; return mangSelo(); }
  if (!no) { jahitan = []; return tubuhMiranda(); }
  const g = new THREE.Group(); jahitan.push(Object.fromEntries(ID_MODUL.map((id) => { const m = bentuk(id, 2.6); g.add(m); return [id, m]; }))); pasang(g, new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.12, 5, 20), polos(ES, 0.6)), 0, 0, 0); return g;
}

/** Dipanggil sekali. Semua benda dibuat di sini supaya ikut disiapkan di layar memuat. */
const tambah: Rupa['tambah'] = (adegan) => {
  const m = new THREE.Matrix4(), putar = new THREE.Quaternion(), sumbu = new THREE.Vector3(0, 0, 1), letak = new THREE.Vector3(), skala = new THREE.Vector3(), ada = <T extends THREE.Object3D>(o: T) => { adegan.add(o); o.visible = false; return o; };
  const banyak = (g: THREE.BufferGeometry, b: THREE.Material, n: number, ke: THREE.Object3D = adegan) => { const x = new THREE.InstancedMesh(g, b, n); x.frustumCulled = false; ke.add(x); return x; };
  // Lantai, garis, dan bangunan dipindah ke satu wadah, supaya dunianya bisa berputar mengelilingi kapal.
  const dunia = new THREE.Group(), tanah = new THREE.Group(), langit = new THREE.Group(); for (const o of [...adegan.children]) if (o instanceof THREE.Mesh && (o.geometry instanceof THREE.PlaneGeometry || o instanceof THREE.InstancedMesh && (o.count === 14 || o.count === 70))) tanah.add(o); dunia.add(tanah, langit); adegan.add(dunia);
  const N = 60, bunga = banyak(new THREE.ConeGeometry(0.9, 1.6, 5), polos(BUNGA, 0.9), N, tanah), awan = banyak(new THREE.BoxGeometry(1, 0.5, 1), polos(0x34509c, 0.35), 34, langit), salju = banyak(new THREE.BoxGeometry(0.1, 0.9, 0.1), new THREE.MeshBasicMaterial({ color: NAPAS }), 170);
  // Panah putih ke arah bawah yang baru.
  const panah = ada(new THREE.Group()), kerucut = new THREE.ConeGeometry(1.1, 1.8, 3); for (let i = 0; i < 5; i++) pasang(panah, new THREE.Mesh(kerucut, terang(NAPAS, 0.95)), (i - 2) * 4, -Math.abs(i - 2) * 0.5, 0).rotation.z = Math.PI;
  const pajang = Object.fromEntries(ID_MODUL.map((id) => { const g = ada(new THREE.Group()), b = pasang(g, bentuk(id, 1.5), 0, 0, 0), p = papan(5.4, 1.9); pasang(g, p.m, 0, -2.3, 0); return [id, { g, b, p }]; })) as Record<IdModul, { g: THREE.Group; b: THREE.Group; p: ReturnType<typeof papan> }>;
  const sekat = Array.from({ length: 4 }, () => ada(new THREE.Mesh(new THREE.BoxGeometry(0.08, 26, 0.08), terang(BUNGA, 0.5)))), cincin = ada(new THREE.Mesh(new THREE.TorusGeometry(TAWARAN.r, 0.16, 6, 28), terang(KUNING)));
  const angka = papan(64, 24, 512, 192); ada(angka.m); angka.m.position.set(0, 7, -55); angka.m.renderOrder = 0;
  const garis = banyak(new THREE.BoxGeometry(0.22, 0.22, 3.4), terang(0xcdbcff, 0.9), 56); garis.count = 0;
  // Lipatan Mang Selo.
  const papanMasuk = papan(5.6, 1.7), papanKeluar = papan(5.6, 1.7); papanMasuk.tulis([['MASUK', 110, '#1b1436']], '#f0e8ff'); papanKeluar.tulis([['KELUAR', 104, '#c9bdf0']], '#2c2350'); ada(papanMasuk.m); ada(papanKeluar.m);
  const calonPintu = [0, 1].map((i) => { const g = ada(new THREE.Group()); for (const s of [-1, 1]) pasang(g, new THREE.Mesh(new THREE.BoxGeometry(0.14, 8, 0.14), terang(i ? 0x8d7fd0 : 0xf0e8ff, 0.8)), s * LIPAT.r, 0, 0); pasang(g, new THREE.Mesh(new THREE.BoxGeometry(LIPAT.r * 2, 0.14, 0.14), terang(i ? 0x8d7fd0 : 0xf0e8ff, 0.8)), 0, 4, 0); return g; });
  const bayangSelo = ada(new THREE.Mesh(new THREE.BoxGeometry(3, 6.4, 0.1), terang(BUNGA, 0.35))), balik = banyak(new THREE.BoxGeometry(0.4, 0.4, 3), terang(0xf0e8ff), 12); balik.count = 0; const pintuBelakang = ada(new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.2, 4, 4), terang(BUNGA, 0.9)));
  const pinggir = [-1, 1].map((s) => { const x = ada(new THREE.Mesh(new THREE.PlaneGeometry(90, 40), terang(BUNGA, 0.3))); x.rotation.y = Math.PI / 2; x.position.set(s * 17.2, 0, -35); return x; }), lipat = ada(new THREE.Mesh(new THREE.BoxGeometry(0.16, 34, 0.16), terang(0xf0e8ff, 0.9)));
  const hantu = ada(new THREE.Group()); for (const [a, b, c, z] of [[0.9, 0.7, 2.6, 0], [3.6, 0.14, 1, 0.3]] as const) pasang(hantu, new THREE.Mesh(new THREE.BoxGeometry(a, b, c), terang(0xd9ccff, 0.7)), 0, 0, z);
  const benang = [0, 1].map(() => ada(new THREE.Mesh(new THREE.BoxGeometry(1, 0.12, 0.12), terang(NAPAS, 0.8))));
  const tali = ada(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 1), terang(NAPAS, 0.95)));
  // Tempat kapal berdiam. Segi enam, supaya tidak tertukar dengan lingkaran serangan. Segi enam luarnya merapat sampai kapal beku.
  const lingkar = ada(new THREE.Mesh(new THREE.TorusGeometry(BEKU.r, 0.08, 4, 6), terang(ES, 0.5))), jarum = ada(new THREE.Mesh(new THREE.TorusGeometry(BEKU.r, 0.14, 4, 6), terang(ES, 0.9)));
  let sudut = 0, turun = 0, alasLangit = 14;
  const gambarLepas = (d: Laga, w: number) => {
    const j = jendela(d), t = tawaran(d), sejak = d.ketuk - (d.khas.lepasPada || -99), jatuh = sejak >= 0 && sejak < 3 ? ID_MODUL[d.khas.lepasNo ?? 0]! : null, b = bawah(d);
    // Kotak bicara selalu di bawah kapal, jadi pajangannya selalu di atasnya.
    const tinggiPajang = Math.max(4.4, d.y + 6.5);
    for (const id of ID_MODUL) {
      const { g, b: model, p } = pajang[id], i = j ? j.calon.indexOf(id) : -1; model.rotation.y = w * 1.4; g.visible = i >= 0 || t?.id === id || jatuh === id; p.m.visible = i >= 0 || t?.id === id; if (!g.visible) continue;
      if (i >= 0) { const kini = j!.pilih === id; g.position.set(tengahLajur(i, j!.calon.length), tinggiPajang + (kini ? Math.sin(w * 6) * 0.15 : 0), -7); g.scale.setScalar(kini ? 1.12 : 0.92); p.tulis([[MODUL[id].nama, 60, kini ? '#1b1436' : '#e9f6ff'], [MODUL[id].guna, 40, kini ? '#3a2f66' : '#b9c8ea'], [`Jadi: ${MODUL[id].ancam}`, 40, kini ? '#3a2f66' : '#b9c8ea']], kini ? '#f0e8ff' : '#101a3cd8'); }
      else if (t?.id === id) { const datang = Math.max(0, 1 - (1 - t.sisa) * TAWARAN.usai / TAWARAN.mulai); g.position.set(TAWARAN.x, TAWARAN.y, -datang * 34); g.scale.setScalar(1); p.tulis([[MODUL[id].nama, 60, '#1b1436'], [t.bisa ? 'Sentuh untuk mengambil lagi' : 'Sebentar lagi bisa disentuh', 38, '#4a3a10'], ['Sinyalnya akan putus', 38, '#4a3a10']], t.bisa ? '#ffd24a' : '#b9a878'); }
      else { g.position.set(d.x + b.dx * sejak ** 2 * 5, d.y + b.dy * sejak ** 2 * 5, -sejak * 14); g.scale.setScalar(0.9); model.rotation.z = sejak * 3; }
    }
    sekat.forEach((s, i) => { s.visible = !!j && i < j.calon.length - 1; if (s.visible) s.position.set(tengahLajur(i, j!.calon.length) + 16 / j!.calon.length, 0, -7); });
    cincin.visible = !!t; if (t) { cincin.position.copy(pajang[t.id].g.position); cincin.scale.setScalar(t.bisa ? 1 + Math.sin(w * 7) * 0.05 : 0.7); }
  };
  const gambarLipatan = (d: Laga | null, w: number) => {
    const main = d?.babak.id === 'selo' && d.hasil === 'jalan' ? d : null, p = main ? pintuKini(main) : null, kelap = Math.floor(w * 7) % 2 === 0;
    for (const [b, x] of [[papanMasuk.m, p?.masuk], [papanKeluar.m, p?.keluar]] as const) { b.visible = !!p?.buka && x != null && !(p.kedip && kelap); if (b.visible) b.position.set(x!, 5.4, -LIPAT.z + 0.4); }
    calonPintu.forEach((g, i) => { const x = i ? p?.nanti?.keluar : p?.nanti?.masuk; g.visible = x != null; if (x != null) g.position.set(x, 0, -LIPAT.z - 1); }); for (const x of daun) x.material.opacity = p?.kedip && kelap ? 0.12 : 0.45;
    const s = main ? seloNanti(main) : null, l = main?.lawan[0]; bayangSelo.visible = s !== null; if (s !== null) { bayangSelo.position.set(s, 1.5, -l!.z); (bayangSelo.material as THREE.MeshBasicMaterial).opacity = kelap ? 0.4 : 0.2; } kelopak.forEach((o) => { o.scale.y = d?.celah ? 1.9 : 1; o.position.y = d?.celah ? 1.38 : 1.5; });
    const q = main ? dalamLipatan(main) : []; balik.count = q.length; q.forEach((v, i) => { m.makeTranslation(l!.x, l!.y, -(l!.z + 15 * (1 - v))); balik.setMatrixAt(i, m); }); balik.instanceMatrix.needsUpdate = true; pintuBelakang.visible = q.length > 0; if (l) pintuBelakang.position.set(l.x, l.y, -l.z - 15);
    const t = main ? tepi(main) : null; for (const x of pinggir) { x.visible = !!t; (x.material as THREE.MeshBasicMaterial).opacity = t === 'sambung' ? 0.42 : kelap ? 0.22 : 0.06; }
    const n = main ? akanPindah(main) : null; hantu.visible = lipat.visible = n !== null; if (n !== null) { hantu.position.set(-main!.x, main!.y, 0); lipat.position.set(0, 0, 0); for (const o of hantu.children) ((o as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.3 + 0.5 * (1 - n / LIPAT.pindah); }
  };
  const gambarMiranda = (d: Laga | null, w: number) => {
    const main = d?.babak.id === 'miranda' ? d : null, punya = main ? terlepas(main) : [], bakal = (id: IdModul, no: number) => main!.serangan.some((s) => !s.mendarat && (s.id === MODUL[id].jadi || nomorBarang(s.id) === no));
    if (main) for (const id of ID_MODUL) { const no = punya.indexOf(id) + 1, o = lenganMiranda[id]; if (o) { o.visible = no > 0 && main.fase > 0; o.scale.setScalar(no && bakal(id, no) ? 1.15 + Math.sin(w * 12) * 0.15 : 1); } }
    const t = main && main.hasil === 'jalan' ? benangTarik(main) : null; tali.visible = t === 'ikat' || t === 'aba' && Math.floor(w * 8) % 2 === 0; if (tali.visible) { const a = main!.lawan[0]!; tali.position.set((a.x + main!.x) / 2, (a.y + main!.y) / 2, -a.z / 2); tali.lookAt(a.x, a.y, -a.z); tali.scale.set(t === 'ikat' ? 1.6 : 0.6, t === 'ikat' ? 1.6 : 0.6, Math.hypot(a.x - main!.x, a.y - main!.y, a.z)); }
    benang.forEach((b, i) => { const l = main?.lawan[i + 1], a = main?.lawan[0], id = punya[i]; b.visible = !!l && l.x < 900 && main!.hasil === 'jalan'; if (id) for (const x of ID_MODUL) { const o = jahitan[i]?.[x]; if (o) { o.visible = x === id; o.rotation.y = w; o.scale.setScalar(bakal(id, i + 1) ? 1.2 + Math.sin(w * 12) * 0.2 : 1); } } if (!b.visible) return; const dx = l!.x - a!.x, dy = l!.y - a!.y; b.position.set((l!.x + a!.x) / 2, (l!.y + a!.y) / 2, -(l!.z + a!.z) / 2); b.scale.x = Math.hypot(dx, dy); b.rotation.z = Math.atan2(dy, dx); });
  };
  return (d, w, tempuh) => {
    // Yang minta gerakannya dikurangi melihat dunianya langsung pindah, tanpa ikut berputar.
    const b = d ? bawah(d) : { sudut: 0, dx: 0, dy: -1 }, diam = tenang.matches || setelan.guncang === 0; sudut = diam ? Math.round(b.sudut) : b.sudut; dunia.rotation.z = sudut * Math.PI / 2;
    const s = d ? sinyal(d) : null, nol = d?.babak.id === 'nol', samping = Math.abs(Math.sin(sudut * Math.PI / 2)); turun += ((nol && s !== null && s < 60 ? 60 - s : 0) - turun) * 0.03; tanah.position.y = -4 - samping * 6 - turun * 1.6; alasLangit = 13.5 + samping * 6.5; langit.position.y = alasLangit + turun * 1.6;
    for (let i = 0; i < N; i++) { const a = (i * 0.618) % 1, c = (i * 0.381) % 1, x = (a - 0.5) * 120, z = -250 + ((i * 4.5 + tempuh) % 270), h = 1 + c * 1.6; m.compose(letak.set(x, -13 + h * 0.8, z), putar.identity(), skala.set(h, h, h)); bunga.setMatrixAt(i, m); }
    for (let i = 0; i < 34; i++) { const a = (i * 0.618) % 1, c = (i * 0.27) % 1; m.compose(letak.set((a - 0.5) * 130, c * 3, -250 + ((i * 8 + tempuh * 0.8) % 270)), putar.identity(), skala.set(8 + c * 14, 1, 10 + a * 16)); awan.setMatrixAt(i, m); }
    putar.setFromAxisAngle(sumbu, sudut * Math.PI / 2); const lambat = d?.khas.nol ? 0.15 : 1;
    for (let i = 0; i < 170; i++) { const a = (i * 0.7549) % 1, c = (i * 0.5698) % 1, u = ((a * 60 + w * (9 + c * 8) * lambat) % 60) - 30, v = (c - 0.5) * 60; m.compose(letak.set(b.dx * u - b.dy * v, b.dy * u + b.dx * v, 4 - ((i * 0.3247 + tempuh * 0.004) % 1) * 70), putar, skala.set(1, 1, 1)); salju.setMatrixAt(i, m); }
    for (const x of [bunga, awan, salju]) x.instanceMatrix.needsUpdate = true;
    const p = d ? akanPutar(d) : null; panah.visible = !!p; if (p) { const a = p.ke * Math.PI / 2, jauh = (p.ke % 2 ? 12.5 : 7.5) + (diam ? 0 : (1 - p.sisa % 1) * 1.6); panah.position.set(Math.sin(a) * jauh, -Math.cos(a) * jauh, -5); panah.rotation.z = a; panah.scale.setScalar(p.sisa < BAWAH.aba ? 1 : 0.8); }
    if (d) gambarLepas(d, w); else { for (const id of ID_MODUL) pajang[id].g.visible = false; for (const x of sekat) x.visible = false; cincin.visible = false; }
    gambarLipatan(d, w); gambarMiranda(d, w);
    angka.m.visible = s !== null && (nol || d?.babak.id === 'padang') && !(d && jendela(d)); if (angka.m.visible) { angka.tulis([[`${s} m`, 170, nol && s! <= 30 ? '#ffd24a' : '#e9f6ff']], ''); angka.m.position.x = d!.x * 0.3; angka.m.scale.setScalar(nol ? 0.42 : 0.28); }
    garis.count = nol && s! > 0 ? 56 : 0; for (let i = 0; i < garis.count; i++) { const z = (i >> 1) * 6 - 6 - (tempuh % 6), x = garisSinyal(d!, d!.ketuk + Math.max(0, z) / 40 / d!.spb); m.makeTranslation(x + (i % 2 ? 1 : -1) * SINYAL.r, -3.5, -z); garis.setMatrixAt(i, m); } garis.instanceMatrix.needsUpdate = true;
    // Modul di kapal. Tanpa modul, sayapnya pun tinggal pendek: badan dan wajahnya saja.
    const punya = d ? terpasang(d) : ID_MODUL; for (const id of ID_MODUL) { const o = modulKapal[id]; if (o) o.visible = punya.includes(id); } if (sayapKapal) sayapKapal.scale.x += ((punya.length ? 1 : 0.42) - sayapKapal.scale.x) * 0.05;
    const tempat = d && d.hasil === 'jalan' && !jendela(d) && !d.khas.beku ? lingkarBeku(d) : null, naik = d ? naikBeku(d) : 0; lingkar.visible = !!tempat && naik > 0.15; jarum.visible = !!tempat && naik > 0.15;
    if (tempat) { lingkar.position.set(tempat.x, tempat.y, 0); jarum.position.copy(lingkar.position); lingkar.material.opacity = 0.25 + naik * 0.5; jarum.scale.setScalar(1.7 - naik * 0.7); jarum.material.opacity = naik * 0.9; }
    if (es) { const k = d?.khas, f = k?.beku ? 1 : Math.max(0, naik - 0.4), pecah = d ? d.ketuk - (k!.pecahEs ?? -99) : 99; es.visible = f > 0.02 || pecah < 0.5; es.material.opacity = pecah < 0.5 ? 0.6 * (1 - pecah * 2) : f * 0.62; es.scale.setScalar(pecah < 0.5 ? 1 + pecah * 1.6 : 1); es.rotation.z = k?.cair ? Math.sin(w * 60) * 0.06 : 0; }
  };
};
const rebah = new THREE.BoxGeometry(1, 1, 1).applyMatrix4(new THREE.Matrix4().makeShear(0, 0, 0.6, 0, 0, 0));
mulai(URANUS, {
  langit: LANGIT, lantai: 0x9fd4e6, garis: 0x7fb6d8, hiasan: GELAP, kabut: [60, 235], tebal: true, bentukHiasan: rebah, tambah, kapal, lawan,
  benda: { bongkah: { bentuk: new THREE.IcosahedronGeometry(1, 0), warna: 0xd6f4fb } },
});
