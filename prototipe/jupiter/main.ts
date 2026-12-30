// Rupa Jupiter: badai ungu tanpa dasar, jalan layang neon, dan sumur yang menarik semuanya.
import * as THREE from 'three';
import { mulai } from '../inti/jalan.ts';
import { kotak, polos } from '../inti/panggung.ts';
import type { Rupa } from '../inti/panggung.ts';
import { bisaMeluncur, palu, sumur, terdorong } from './gravitasi.ts';
import { beriKabar } from '../inti/hud.ts';
import { bidikan, diMata, gerbang, jalurCepat, jariMata } from './kejadian.ts';
import { JUPITER } from './planet.ts';

const JURANG = 0x0c0616, BADAI = 0x3a1460, NEON = 0xe0218a, PITA = 0xff8a3c, PUCAT = 0xbfe0ff, JALI = 0x7fd8e8;
const pasang = <T extends THREE.Object3D>(g: THREE.Object3D, m: T, x: number, y: number, z: number): T => { m.position.set(x, y, z); g.add(m); return m; };
const nyala = (w: number, o = 1) => new THREE.MeshBasicMaterial({ color: w, transparent: o < 1, opacity: o, depthWrite: o === 1, side: THREE.DoubleSide, fog: false, toneMapped: false });

function kapalJali() {
  const g = new THREE.Group(); pasang(g, kotak(1.8, 1.4, 5.2, JALI, 0.35), 0, 0, 0); pasang(g, kotak(7.4, 0.3, 2, JALI, 0.35), 0, 0, 0.8); pasang(g, kotak(0.3, 2, 1.4, 0xf4f4ff, 0.4), 0, 1.3, 1.9); pasang(g, kotak(1.2, 0.8, 1.4, 0x16202c), 0, 0.9, -0.8); for (const x of [-2.2, 2.2]) pasang(g, kotak(1.5, 1.5, 1, 0xffd23c, 1), x, 0, 2.4); // api mesinnya: yang terlihat dari jauh
  for (const s of [-1, 1]) { pasang(g, kotak(1.3, 1.3, 2.6, 0x2a2440, 0.2), s * 2.1, -0.3, 1.6); pasang(g, new THREE.Mesh(new THREE.ConeGeometry(0.5, 2.6, 8).rotateX(Math.PI / 2), nyala(0xfff0c0)), s * 2.1, -0.3, 4); } return g;
}
let lengan: THREE.Object3D | null = null;
function badanIo() {
  const g = new THREE.Group(); pasang(g, kotak(4.4, 4.2, 2.6, 0x7a5a48, 0.25), 0, 0, 0); pasang(g, kotak(5.8, 1.4, 3, 0xffab6b, 0.4), 0, 1.9, 0); pasang(g, kotak(1.9, 1.7, 1.8, 0x4a3a4c, 0.25), 0, 3.6, 0.2); pasang(g, kotak(1.4, 0.3, 0.2, 0xfff2d0, 1), 0, 3.6, 1.2);
  for (const s of [-1, 1]) pasang(g, kotak(1.5, 2.8, 1.8, 0x4a3a4c, 0.25), s * 1.2, -3.4, 0); pasang(g, kotak(1.3, 3.4, 1.5, 0x7a5a48, 0.25), -3.3, 0, 0.4);
  lengan = new THREE.Group(); pasang(lengan, kotak(1.3, 1.3, 3.6, 0x7a5a48, 0.25), 0, 0, 1.6); pasang(lengan, kotak(0.6, 7, 0.6, 0xd8c8ff, 0.4), 0, 2.4, 3.2); pasang(lengan, kotak(4.4, 2.6, 2.6, 0x2a1640, 0.3), 0, 6, 3.2); pasang(lengan, kotak(4.6, 0.4, 2.8, PUCAT, 0.9), 0, 6, 3.2); pasang(g, lengan, 3.4, 1.2, 0); return g;
}
function papanTulis(teks: string, warna: string) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const t = c.getContext('2d')!; t.fillStyle = '#0c0616'; t.fillRect(0, 0, 512, 128); t.fillStyle = warna; t.font = 'bold 96px sans-serif'; t.textAlign = 'center'; t.textBaseline = 'middle'; t.fillText(teks, 256, 70);
  return new THREE.Mesh(new THREE.PlaneGeometry(12, 3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), fog: false, toneMapped: false }));
}

const tambah: Rupa['tambah'] = (adegan) => {
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), u = new THREE.Vector3(), nol = m.clone().makeScale(0, 0, 0);
  const banyak = (g: THREE.BufferGeometry, b: THREE.Material, n: number) => { const x = new THREE.InstancedMesh(g, b, n); x.frustumCulled = false; adegan.add(x); return x; };
  // Planetnya sendiri: bola berpita yang memenuhi ufuk. Redup, supaya tanda merah tetap paling terang.
  const bola = new THREE.SphereGeometry(230, 48, 64), pita = [0x5a2a3c, 0x7a3a30, 0x3a1a48, 0x8a4a2c, 0x4a2048, 0x6a3038], warna = new THREE.Color(), isi: number[] = []; const p = bola.attributes.position!;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) + Math.sin(p.getX(i) * 0.05) * 3; warna.setHex(pita[((Math.floor(y / 11) % 6) + 6) % 6]!).multiplyScalar(0.75); isi.push(warna.r, warna.g, warna.b); }
  bola.setAttribute('color', new THREE.Float32BufferAttribute(isi, 3)); const planet = new THREE.Mesh(bola, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false })); planet.position.set(60, -150, -430); planet.rotation.z = 0.18; planet.renderOrder = -1; adegan.add(planet);
  // Jalan layang: dua rel neon, lampunya berlari ke arah kamera.
  for (const s of [-1, 1]) pasang(adegan, new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 300), nyala(0x8a1c68)), s * 19, -11.6, -140);
  const N = 18, lampu = banyak(new THREE.BoxGeometry(0.7, 0.6, 5), nyala(0xffa0dc), N * 2), iklan = banyak(new THREE.BoxGeometry(9, 5, 0.4), nyala(0xffffff), N), tiang = banyak(new THREE.BoxGeometry(0.6, 16, 0.6), polos(0x2a1640), N); for (let i = 0; i < N; i++) iklan.setColorAt(i, warna.setHex([0x9a1c6a, 0xa8602c, 0x5a3aa0][i % 3]!));
  // Kapal yang jatuh dan tidak pernah sampai.
  const J = 16, jatuh = banyak(new THREE.BoxGeometry(2.4, 0.5, 1.2), polos(0x9a8ab0, 0.25), J);
  // Sumur: inti gelap, pinggir terang, dan lengan yang berputar masuk.
  const lubang = new THREE.Group(), inti = pasang(lubang, new THREE.Mesh(new THREE.CircleGeometry(1, 40), nyala(0x05020a, 0.88)), 0, 0, 0), bibir = pasang(lubang, new THREE.Mesh(new THREE.RingGeometry(0.94, 1.08, 40), nyala(0xb070ff, 0.9)), 0, 0, 0.02), lingkar = nyala(PUCAT, 0.9), pinggir = pasang(lubang, new THREE.Mesh(new THREE.RingGeometry(0.965, 1, 56), lingkar), 0, 0, 0), alas = pasang(lubang, new THREE.Mesh(new THREE.RingGeometry(0.4, 0.97, 56), nyala(0x9a7ad8, 0.16)), 0, 0, -0.02);
  const lengkung = [0, 1, 2].map((i) => { const x = new THREE.Mesh(new THREE.RingGeometry(0.62 + i * 0.1, 0.65 + i * 0.1, 20, 1, i * 2.1, 1.3), lingkar); lubang.add(x); return x; });
  lubang.children.forEach((x) => { x.renderOrder = 3; }); lubang.position.z = -2.2; adegan.add(lubang);
  const orbit = banyak(new THREE.BoxGeometry(0.3, 0.3, 1.1), nyala(0xffe08a), 12), kilat = banyak(new THREE.BoxGeometry(0.5, 1, 0.5), nyala(0xf4ecff), 24);
  // Gerbang taruhan.
  const gapura = [['CEPAT', '#ff8ad0', 0xd040a0], ['AMAN', '#7dffb8', 0x2fae74]].map(([t, w, k], i) => { const g = new THREE.Group(); for (const s of [-1, 1]) pasang(g, kotak(0.7, 20, 0.7, k as number, 0.9), s * 7, 0, 0); pasang(g, kotak(14.6, 0.7, 0.7, k as number, 0.9), 0, 9, 0); pasang(g, papanTulis(t as string, w as string), 0, 11, 0); g.position.x = i ? 8 : -8; adegan.add(g); return g; });
  // Mata badai: tirai gelap di luar lingkarannya, dan awan yang berputar mengelilinginya.
  const tirai = new THREE.Mesh(new THREE.RingGeometry(1, 9, 56), nyala(0x1c0a34, 0.6)), garis = new THREE.Mesh(new THREE.RingGeometry(0.985, 1.02, 72), nyala(0xe8dcff, 0.9)); for (const x of [tirai, garis]) { x.position.z = -3; x.renderOrder = 2; adegan.add(x); }
  const A = 110, awan = banyak(new THREE.BoxGeometry(4.6, 0.16, 0.16), nyala(0x8a6ac0, 0.7), A);
  const kabut = adegan.fog as THREE.Fog; let hentak = 0, dibidik = false;
  return (d, w, tempuh) => {
    const laju = d && (terdorong(d) || jalurCepat(d)) ? 1 : 0; hentak += (laju - hentak) * 0.08; const id = d?.babak.id, k = d?.khas, mata = id === 'mata'; kabut.far = mata ? 170 : 240; planet.visible = !mata;
    for (let i = 0; i < N; i++) {
      const z = -250 + ((i * 15 + tempuh) % 270), a = (i * 0.618) % 1, s = i % 2 ? 1 : -1; for (const t of [0, 1]) { m.makeScale(1, 1, 1 + hentak * 2.4).setPosition(t ? 19 : -19, -11.2, z); lampu.setMatrixAt(i * 2 + t, m); }
      m.compose(v.set(s * (25 + a * 12), 1 + a * 7, z), q.setFromEuler(e.set(0, -s * 0.5, 0)), u.set(1, 1, 1)); iklan.setMatrixAt(i, m); m.makeTranslation(s * (25 + a * 12), -8 + a * 4, z - 0.5); tiang.setMatrixAt(i, m);
    }
    for (let i = 0; i < J; i++) { const a = (i * 0.618) % 1, b = (i * 0.7549) % 1, s = i % 2 ? 1 : -1; m.compose(v.set(s * (22 + a * 46), 26 - ((w * (1.6 + b) + i * 7) % 40), -50 - b * 110), q.setFromEuler(e.set(w * 0.3 + i, i, w * 0.2 * s)), u.setScalar(1 + a)); jatuh.setMatrixAt(i, m); }
    for (const x of [lampu, iklan, tiang, jatuh]) x.instanceMatrix.needsUpdate = true; iklan.visible = tiang.visible = !mata && id !== 'sunyi';
    // Pilihannya ditulis di tengah layar sejak tembakan dikunci. Balon bicara bisa masih mengantre.
    const akhir = !!d && !!bidikan(d); if (akhir && !dibidik) beriKabar('Sebentar lagi: tembak untuk menjatuhkan, diam untuk menahan', 7); dibidik = akhir;
    // Sumur, dari fungsi yang sama dengan aturannya.
    const s = d ? sumur(d)[0] : undefined; lubang.visible = !!s; let o = 0;
    if (s) {
      const siap = s.kuat > 0, dekat = siap && bisaMeluncur(d!); lubang.position.x = s.x; lubang.position.y = s.y; inti.visible = bibir.visible = alas.visible = siap; inti.scale.setScalar(s.inti); bibir.scale.setScalar(s.inti); alas.scale.setScalar(s.pinggir);
      pinggir.scale.setScalar(s.pinggir * (siap ? 1 : 1 + Math.min(1, s.nanti / 2) * 0.5)); lingkar.opacity = siap ? dekat ? 1 : 0.75 : Math.floor(w * 8) % 2 ? 0.55 : 0.2; lingkar.color.setHex(dekat ? 0xffffff : PUCAT);
      lengkung.forEach((x, i) => { x.scale.setScalar(s.pinggir * (1.15 - ((w * 0.5 + i * 0.33) % 1) * 0.6)); x.rotation.z = w * (2.2 + i * 0.5); });
      o = Math.min(12, (k!.orbit ?? 0) + (k!.sangkut ? 3 : 0)); for (let i = 0; i < o; i++) { const a = w * 5 + i * Math.PI * 2 / o; m.makeTranslation(s.x + Math.cos(a) * 3.4, s.y + Math.sin(a) * 3.4, -1.8); orbit.setMatrixAt(i, m); }
    }
    orbit.count = o; orbit.instanceMatrix.needsUpdate = true;
    // Petir yang menyambar: garis patah putih di tengah jalurnya.
    let n = 0; for (const x of d?.serangan ?? []) if (x.id === 'petir' && d!.ketuk >= x.t && d!.ketuk < x.t + x.def.lama && n < 24) for (let i = 0; i < 6; i++) { const z = Math.sin(x.no * 7 + i * 2.4) * 0.9; m.compose(v.set(x.x + z, 12 - i * 4.4, -1), q.setFromEuler(e.set(0, 0, i % 2 ? 0.32 : -0.32)), u.set(1, 4.8, 1)); kilat.setMatrixAt(n++, m); }
    for (let i = n; i < 24; i++) kilat.setMatrixAt(i, nol); kilat.instanceMatrix.needsUpdate = true;
    const g = d ? gerbang(d) : null; for (const x of gapura) { x.visible = g !== null; if (g !== null) x.position.z = -g * d!.spb * 40; }
    tirai.visible = garis.visible = awan.visible = mata; if (mata) {
      const r = Math.max(0.01, jariMata(d!)); tirai.scale.setScalar(r < 1 ? 1 : r); (tirai.material as THREE.MeshBasicMaterial).opacity = diMata(d!) ? 0.62 : 0.4; garis.scale.setScalar(r);
      for (let i = 0; i < A; i++) { const a = (i * 0.618) % 1, b = (i * 0.381) % 1, R = r + 1 + a * 22, t = w * (1.1 - a * 0.5) + b * Math.PI * 2; m.compose(v.set(Math.cos(t) * R, Math.sin(t) * R, -3 - a * 12), q.setFromEuler(e.set(0, 0, t + Math.PI / 2)), u.set(0.6 + b, 1, 1)); awan.setMatrixAt(i, m); } awan.instanceMatrix.needsUpdate = true;
    }
    // Palu Io terangkat selama aba-aba, dan turun tepat saat mendarat.
    if (lengan && id === 'io') { const x = palu(d!), sisa = x ? x.t - d!.ketuk : 9; const tuju = d!.celah ? 1.5 : sisa < 0.25 ? 1.2 : x ? -0.9 : 0; lengan.rotation.x += (tuju - lengan.rotation.x) * (tuju > 0.5 ? 0.45 : 0.08); }
  };
};
mulai(JUPITER, {
  langit: BADAI, lantai: JURANG, garis: 0x3a1c5c, hiasan: 0x1c0c30, kabut: [70, 240], tebal: true, tambah,
  kapal: (p) => { for (const s of [-1, 1]) { const x = kotak(1, 0.9, 2, 0x4a2a78, 0.25); x.position.set(s * 1.1, 0.05, 0.9); p.add(x); const y = kotak(0.7, 0.6, 0.15, PITA, 1); y.position.set(s * 1.1, 0.05, 1.95); p.add(y); } const l = kotak(0.5, 0.12, 0.5, NEON, 0.6); l.position.set(0, 0.42, 0.4); p.add(l); },
  lawan: (id) => id === 'jali' ? kapalJali() : badanIo(),
  benda: { papan: { bentuk: new THREE.BoxGeometry(2.4, 1.5, 0.3), warna: 0xc86a34 }, bongkah: { bentuk: new THREE.IcosahedronGeometry(1.1, 0), warna: 0x6a5a86 } },
});
