// Rupa Merkurius: silau di mana-mana, satu lajur bayangan yang berpindah, dan lawan yang cuma kelihatan bayangannya.
import * as THREE from 'three';
import { mulai } from '../inti/jalan.ts';
import { kotak, polos } from '../inti/panggung.ts';
import type { Rupa } from '../inti/panggung.ts';
import { PANAS, bayangan, cahaya, siripTerbuka, teduh } from './panas.ts';
import { MERKURIUS, panasBangkai, terpanas } from './planet.ts';

const LANGIT = 0xf3dcae, BAYANG = 0x2b2430, BATU = 0x6a4a3c, KACA = 0xe8f4ff;
const pasang = (g: THREE.Object3D, m: THREE.Object3D, x: number, y: number, z: number) => { m.position.set(x, y, z); g.add(m); return m; };
const bahan = (m: THREE.Object3D) => (m as THREE.Mesh).material as THREE.MeshLambertMaterial;

let bangkai: THREE.Object3D[] = [], sayap: THREE.Object3D[] = [], laron: THREE.MeshLambertMaterial | null = null;
function suluh() {
  const g = new THREE.Group(); pasang(g, kotak(3.4, 3, 2.4, 0x7a6a5c, 0.1), 0, 0, 0); pasang(g, kotak(2.2, 0.7, 0.3, 0xffffff, 0.8), 0, 0.6, 1.3);
  pasang(g, kotak(0.6, 0.6, 3, 0x4a4048, 0.1), 0, 2.3, 0.6); pasang(g, kotak(1.6, 1.2, 0.5, 0xffd08a, 1), 0, 2.3, 2.2);
  for (const s of [-1, 1]) { pasang(g, kotak(0.5, 3.4, 0.5, 0x4a4048, 0.1), s * 2.3, -1, 0.6); pasang(g, kotak(1.6, 0.3, 1.2, 0xd8c7a8, 0.2), s * 2.3, -2.8, 0.8); } return g;
}
function indukLaron() {
  const g = new THREE.Group(); laron = polos(LANGIT, 0.8); laron.side = THREE.DoubleSide; const badan = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4, 0), laron); badan.scale.set(0.9, 1.9, 0.9); g.add(badan);
  sayap = [-1, 1].map((s) => { const p = new THREE.Group(); for (const [y, w, h] of [[1.4, 7.5, 4], [-1.8, 5, 2.8]] as const) { const b = new THREE.BoxGeometry(w, h, 0.12); b.translate(s * w / 2, 0, 0); const m = new THREE.Mesh(b, laron!); m.rotation.z = s * (y > 0 ? 0.35 : -0.3); pasang(p, m, 0, y, 0); } g.add(p); return p; });
  for (const s of [-1, 1]) pasang(g, kotak(0.35, 0.35, 0.3, 0xffb454, 1), s * 0.5, 1.5, 1.2); return g;
}
/** Sirip cermin Pipit dan apinya saat terbakar. */ let sirip: THREE.Object3D[] = [], api: THREE.Object3D | null = null;

/** Dipanggil sekali. Semua benda dibuat di sini supaya ikut disiapkan di layar memuat. */
const tambah: Rupa['tambah'] = (adegan) => {
  const m = new THREE.Matrix4(), langit = adegan.background as THREE.Color, kabut = adegan.fog as THREE.Fog, siang = new THREE.Color(LANGIT), malam = new THREE.Color(0x1d1828), gelap = new THREE.Color(0x4a3a4c), tuju = new THREE.Color();
  const lampu = adegan.children.filter((o): o is THREE.Light => o instanceof THREE.Light).map((l) => ({ l, terang: l.intensity }));
  const tembus = (w: number, o: number) => new THREE.MeshBasicMaterial({ color: w, transparent: true, opacity: o, depthWrite: false, fog: false });
  const datar = (g: THREE.BufferGeometry, b: THREE.Material, y: number, urut: number) => { const x = new THREE.Mesh(g, b); x.rotation.x = -Math.PI / 2; x.position.y = y; x.renderOrder = urut; adegan.add(x); return x; };
  // Bayangan di tanah, lalu beberapa lembar tipis supaya lajurnya tetap terlihat saat kapal terbang tinggi.
  const lantai = datar(new THREE.PlaneGeometry(PANAS.r * 2, 260), tembus(BAYANG, 0.72), -12.6, 1); lantai.position.z = -120;
  const lembar = [-3, -30].map((z) => { const x = new THREE.Mesh(new THREE.PlaneGeometry(PANAS.r * 2, 44), tembus(BAYANG, 0.2)); x.position.set(0, 4, z); x.renderOrder = 1; adegan.add(x); return x; });
  // Tujuan berikutnya: dua garis pinggir.
  const nanti = [-1, 1].flatMap((s) => [{ s, o: pasang(adegan, new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.1, 200), tembus(BAYANG, 0.9)), 0, -12.4, -100) }, { s, o: pasang(adegan, new THREE.Mesh(new THREE.BoxGeometry(0.16, 44, 0.16), tembus(BAYANG, 0.75)), 0, 4, -3) }]);
  const surya = new THREE.Mesh(new THREE.CircleGeometry(26, 40), new THREE.MeshBasicMaterial({ color: 0xfffbea, fog: false, toneMapped: false })); surya.position.set(34, 62, -300); adegan.add(surya);
  // Bayangan Induk Laron: badan dan dua sayap, satu-satunya yang jelas di fase pertama.
  const bayangLaron = new THREE.Group(), hitam = tembus(BAYANG, 0.62); for (const [x, w, h] of [[0, 3, 9], [-5.5, 9, 6], [5.5, 9, 6]] as const) { const b = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20), hitam); b.scale.set(w, h, 1); b.position.x = x; b.renderOrder = 2; bayangLaron.add(b); } bayangLaron.rotation.x = -Math.PI / 2; bayangLaron.position.y = -12.3; adegan.add(bayangLaron);
  const N = 18, cermin = new THREE.InstancedMesh(new THREE.BoxGeometry(9, 7, 0.4), polos(KACA, 0.35), N), tiang = new THREE.InstancedMesh(new THREE.BoxGeometry(0.6, 9, 0.6), polos(BATU), N); for (const x of [cermin, tiang]) { x.frustumCulled = false; adegan.add(x); }
  const putar = new THREE.Quaternion(), satu = new THREE.Vector3(1, 1, 1), letak = new THREE.Vector3(), sudut = new THREE.Euler();
  let redup = 0, tampak = 0;
  return (d, w, tempuh) => {
    const c = d ? cahaya(d) : 'lajur', b = d && c === 'lajur' ? bayangan(d.ketuk) : null;
    // Langit dan lampu mengikuti cahaya. Di Garis Fajar makin dekat siangnya, makin terang.
    if (c === 'malam') tuju.copy(malam).lerp(siang, Math.max(0, 1 - (d!.khas.jarak ?? PANAS.fajar.awal) / PANAS.fajar.awal) ** 2 * 0.7); else tuju.copy(c === 'gelap' ? gelap : siang);
    langit.lerp(tuju, 0.05); kabut.color.copy(langit); redup += ((c === 'malam' || c === 'gelap' ? 0.6 : d && teduh(d) ? 0.35 : 0) - redup) * 0.1; for (const x of lampu) x.l.intensity = x.terang * (1 - redup);
    surya.visible = c === 'lajur' || c === 'siang';
    lantai.visible = !!b; for (const x of lembar) x.visible = !!b; if (b) for (const x of [lantai, ...lembar]) x.position.x = b.x;
    for (const { s, o } of nanti) { o.visible = b?.nanti != null && Math.floor(w * 6) % 3 > 0; if (o.visible) o.position.x = b!.nanti! + s * PANAS.r; }
    const kebun = d?.babak.id === 'kebun'; cermin.visible = tiang.visible = kebun || !d;
    if (cermin.visible) for (let i = 0; i < N; i++) {
      const a = (i * 0.618) % 1, s = i % 2 ? 1 : -1, x = s * (20 + a * 14), z = -250 + ((i * 15 + tempuh) % 270);
      m.compose(letak.set(x, -3 + a * 3, z), putar.setFromEuler(sudut.set(-0.35, -s * (0.5 + a * 0.4), 0)), satu); cermin.setMatrixAt(i, m); m.makeTranslation(x, -9, z - 0.6); tiang.setMatrixAt(i, m);
    }
    cermin.instanceMatrix.needsUpdate = tiang.instanceMatrix.needsUpdate = true;
    // Bangkai memerah sesuai panasnya, dan yang sedang disorot paling terang.
    if (d?.babak.id === 'suluh') bangkai.forEach((g, i) => { const p = panasBangkai(d, i + 1) / 100, x = bahan(g.children[0]!); x.emissive.setHex(0xff5a1e); x.emissiveIntensity = p * 1.2 + (terpanas(d) === i + 1 ? 0.3 : 0) + (d.ketuk - (d.khas[`ledak${i + 1}`] ?? -99) < 0.6 ? 2 : 0); });
    const l = d?.babak.id === 'laron' ? d.lawan[0]! : null; bayangLaron.visible = !!l && !l.tumbang; if (l) {
      bayangLaron.position.x = l.x; bayangLaron.position.z = -l.z; const kepak = Math.sin(d!.ketuk * Math.PI) * 0.45; bayangLaron.scale.x = 1 - Math.abs(kepak) * 0.4; sayap.forEach((o, i) => { o.rotation.y = (i ? -1 : 1) * kepak; });
      tampak += ((c === 'gelap' || d!.celah || l.tumbang ? 1 : 0) - tampak) * 0.06; if (laron) { laron.color.copy(siang).lerp(tuju.setHex(0x2a2032), tampak); laron.emissive.copy(laron.color); laron.emissiveIntensity = 0.75 - tampak * 0.55; }
    } else tampak = 0;
    const buka = !!d && siripTerbuka(d); sirip.forEach((o, i) => { o.scale.setScalar(o.scale.x + ((buka ? 1 : 0.02) - o.scale.x) * 0.35); o.rotation.z = (i ? -1 : 1) * 0.35; });
    if (api) { api.visible = !!d?.khas.bakar; api.scale.setScalar(0.9 + Math.sin(w * 31) * 0.2); }
  };
};
mulai(MERKURIUS, {
  langit: LANGIT, lantai: 0xc98f5a, garis: 0xb87a48, hiasan: BATU, kabut: [70, 250], bentukHiasan: new THREE.ConeGeometry(0.6, 1, 5), tebal: true, tambah,
  kapal: (p) => {
    sirip = [-1, 1].map((s) => { const o = kotak(2.6, 2.2, 0.12, KACA, 0.6); o.position.set(s * 1.6, 0.6, -1.4); o.scale.setScalar(0.02); p.add(o); return o; });
    api = new THREE.Mesh(new THREE.ConeGeometry(0.7, 2.4, 7), new THREE.MeshBasicMaterial({ color: 0xff7a2a })); api.rotation.x = Math.PI / 2; api.position.set(0, 0.5, 1.6); p.add(api);
  },
  lawan: (id, no) => { if (id === 'laron') return indukLaron(); if (!no) { bangkai = []; return suluh(); } const g = new THREE.Group(); pasang(g, kotak(3.6, 2.2, 3.4, 0x54463f, 0), 0, 0, 0); pasang(g, kotak(1.2, 1.4, 1.2, 0x3a302c, 0), 0.6, 1.7, 0); bangkai.push(g); return g; },
  benda: { cermin: { bentuk: new THREE.BoxGeometry(2, 2, 0.25), warna: KACA }, perawat: { bentuk: new THREE.BoxGeometry(1.5, 1.2, 1.5), warna: 0x8a6a4c }, batu: { bentuk: new THREE.IcosahedronGeometry(1, 0), warna: 0x4a342c } },
});
