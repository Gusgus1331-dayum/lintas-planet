// Rupa Bumi Padam: kota gelap, satu lampu kecil, dan kawanan yang jaraknya terlihat. Belokan jalannya sama dengan di Bumi.
import * as THREE from 'three';
import { bersama, lengkungkan } from '../../src/tampilan/bahan.ts';
import { BELOK } from '../../src/tampilan/glsl.ts';
import { mulai } from '../inti/jalan.ts';
import { kotak, polos } from '../inti/panggung.ts';
import type { Rupa } from '../inti/panggung.ts';
import { LAMPU, dipancing, kawananTidur, kotaNyala, menempel, terang } from './lampu.ts';
import { BUMI_PADAM, reguBubar } from './planet.ts';
import { GERHANA, longgar } from './purnama.ts';
import { jadwalBelok } from './rute.ts';

const LANGIT = 0x0d0b10, KOTA = 0x2c2126, LAMPUNYA = 0xffcf6b, SAYAP = 0x7a7090, BULAN = 0xcfd3e6;
const pasang = (g: THREE.Object3D, m: THREE.Object3D, x: number, y: number, z: number) => { m.position.set(x, y, z); g.add(m); return m; };
const nyala = (w: number, o = 1) => new THREE.MeshBasicMaterial({ color: w, transparent: o < 1, opacity: o, depthWrite: o === 1 });
/** Sepasang sayap terbuka, lebar 2 satuan. */
function bentukSayap() {
  const g = new THREE.BufferGeometry(), t = [[0, .5, 0, 1, .7, .3, .9, -.2, .3], [0, .5, 0, .9, -.2, .3, 0, -.6, 0], [0, -.1, 0, .7, -.3, .2, .4, -.9, .15]];
  g.setAttribute('position', new THREE.Float32BufferAttribute([...t.flat(), ...t.flatMap(([a, b, c, d, e, f, h, i, j]) => [-a!, b!, c!, -h!, i!, j!, -d!, e!, f!])], 3)); g.computeVertexNormals(); return g;
}
const kulitSayap = (pijar: number) => { const b = polos(SAYAP, pijar); b.side = THREE.DoubleSide; return b; };
/** Benda ikut membelok di tikungan, sama seperti di Bumi. */
function ikutBelok(b: THREE.Material) {
  if (b instanceof THREE.ShaderMaterial) return;
  b.onBeforeCompile = (s) => { s.uniforms.uBelok = bersama.uBelok; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${BELOK}`).replace('#include <project_vertex>', '#include <project_vertex>\nmvPosition.xyz = belokkan(mvPosition.xyz); gl_Position = projectionMatrix * mvPosition;'); };
  b.customProgramCacheKey = () => 'belok';
}

let hinggapan: THREE.Object3D[] = [], sorot: THREE.Mesh | null = null, purnama: THREE.Group | null = null, mata: THREE.Object3D[] = [], regu: THREE.Object3D[] = [];
function kapalUpacara(no: number) {
  const g = new THREE.Group(), badan = [0xd9d2c4, 0xb8b0a4][no % 2]!; pasang(g, kotak(1.5, 1, 2.6, badan, 0.12), 0, 0, 0); pasang(g, kotak(3, 0.16, 1, badan, 0.12), 0, 0, -0.3);
  pasang(g, new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), nyala(LAMPUNYA)), 0, 0.7, 1); pasang(g, kotak(0.1, 1.8, 0.1, 0xe6c778, 0.3), 0, 1.2, -0.6); pasang(g, kotak(1.1, 0.6, 0.06, 0xe6c778, 0.3), 0.55, 1.8, -0.6); return g;
}
function badanPurnama() {
  const g = new THREE.Group(), kulit = kulitSayap(0.1); mata = [];
  pasang(g, new THREE.Mesh(new THREE.IcosahedronGeometry(3.3, 2), polos(BULAN, 0.28)), 0, 0, 0); pasang(g, new THREE.Mesh(new THREE.TorusGeometry(4.5, 0.09, 6, 48), nyala(LAMPUNYA)), 0, 0, -0.6);
  for (const s of [-1, 1]) mata.push(pasang(g, new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), nyala(0x14101c)), s * 1.1, 0.5, 3.05));
  // Selimut sayap di pinggirnya. Wajahnya dibiarkan terlihat, supaya jelas siapa yang jangan ditembak.
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, m = new THREE.Mesh(bentukSayap(), kulit.clone()); m.scale.setScalar(1.3); m.rotation.z = a; pasang(g, m, Math.cos(a) * 2.9, Math.sin(a) * 2.9, 1.5); } return g;
}

/** Dipanggil sekali. Semua benda dibuat di sini supaya ikut disiapkan di layar memuat. */
const tambah: Rupa['tambah'] = (adegan) => {
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), u = new THREE.Vector3(), langit = adegan.background as THREE.Color, kabut = adegan.fog as THREE.Fog;
  const gelap = new THREE.Color(LANGIT), remang = new THREE.Color(0x211a26), jingga = new THREE.Color(0x3a2a22), tuju = new THREE.Color();
  const lampuAdegan = adegan.children.filter((o): o is THREE.Light => o instanceof THREE.Light).map((l) => ({ l, asli: l.intensity }));
  const tanah = adegan.children.filter((o) => o instanceof THREE.Mesh && (!(o instanceof THREE.InstancedMesh) ? o.geometry instanceof THREE.PlaneGeometry : o.count === 14 || o.count === 70)), hias = tanah.at(-1)!;
  const banyak = (g: THREE.BufferGeometry, b: THREE.Material, n: number) => { const x = new THREE.InstancedMesh(g, b, n); x.frustumCulled = false; adegan.add(x); return x; };
  const taruh = (x: THREE.InstancedMesh, i: number, px: number, py: number, pz: number, sx: number, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => x.setMatrixAt(i, m.compose(p.set(px, py, pz), q.setFromEuler(e.set(rx, ry, rz)), u.set(sx, sy, sz)));
  const lampuPipit = new THREE.PointLight(LAMPUNYA, 60, 90, 1); adegan.add(lampuPipit);
  // Kota: rumah di kiri dan kanan jalan, dengan jendela yang menyala cuma kalau lampu kotanya dinyalakan.
  const R = 44, rumah = banyak(new THREE.BoxGeometry(1, 1, 1), polos(KOTA, 0.12), R), kaca = nyala(0x1a1418), jendela = banyak(new THREE.PlaneGeometry(1, 1), kaca, R * 4), bunga = banyak(new THREE.BoxGeometry(1, 0.4, 1), polos(0x7a2028, 0.1), 60);
  const T = 22, tiang = banyak(new THREE.BoxGeometry(0.3, 9, 0.3), polos(0x4a4048, 0.1), T), bohlam = nyala(0x3a3034), kepala = banyak(new THREE.SphereGeometry(0.7, 8, 6), bohlam, T);
  // Kawanan yang mendekat, dan sayap-sayap besar yang menyelimuti langit.
  const N = 70, kawanan = banyak(bentukSayap(), kulitSayap(0.22), N), B = 34, besar = banyak(bentukSayap(), kulitSayap(0.05), B), G = 14, kelompok = banyak(bentukSayap(), kulitSayap(0.5), G * 3), kena = [0, 0, 0], isiLalu = [0, 0, 0];
  const karpet = new THREE.Mesh(new THREE.PlaneGeometry(9, 260), polos(0x3a3a4c, 0.1)); karpet.rotation.x = -Math.PI / 2; karpet.position.set(0, -12.7, -110); adegan.add(karpet);
  const suar = new THREE.Mesh(new THREE.BoxGeometry(2.4, 220, 2.4), new THREE.MeshBasicMaterial({ color: 0xfff1c4, fog: false })); suar.position.set(-34, 20, -250); adegan.add(suar);
  adegan.traverse((o) => { if (o instanceof THREE.Mesh) for (const b of [o.material].flat()) ikutBelok(b as THREE.Material); });
  let k = 0, bangun = 0, terkumpul = 0;
  return (d, w, tempuh) => {
    const id = d?.babak.id ?? 'pulang', t = d ? terang(d) : 1, kota = !!d && kotaNyala(d), langitTinggi = id === 'sayap' || id === 'gerhana', festival = id === 'festival';
    lengkungkan(festival && d ? { ketuk: d.ketuk, spb: d.spb, bahaya: jadwalBelok } as unknown as Parameters<typeof lengkungkan>[0] : null);
    // Lampu: seberapa jauh dunia terlihat.
    tuju.copy(kota ? jingga : t > 0.5 ? remang : gelap); langit.lerp(tuju, 0.08); kabut.color.copy(langit); const lihat = kota ? 1 : t; kabut.near = 20 + 30 * lihat; kabut.far = 105 + 135 * lihat;
    for (const x of lampuAdegan) x.l.intensity = x.asli * (0.2 + 0.32 * lihat); lampuPipit.intensity = 60 * t; lampuPipit.position.set(d?.x ?? 5, (d?.y ?? 0) + 2, -7); if (sorot) { sorot.visible = t > 0.02; (sorot.material as THREE.MeshBasicMaterial).opacity = 0.13 * t; }
    for (const x of tanah) x.visible = !langitTinggi; hias.visible = id === 'pulang' || id === 'upacara'; karpet.visible = id === 'upacara'; suar.visible = id === 'gerhana' && d?.hasil !== 'menang';
    for (const x of [rumah, jendela, tiang, kepala, bunga]) x.visible = festival;
    if (festival) {
      kaca.color.lerp(tuju.setHex(kota ? 0xffc870 : 0x1a1418), 0.04); bohlam.color.lerp(tuju.setHex(kota ? 0xffe2a0 : 0x3a3034), 0.04);
      for (let i = 0; i < R; i++) {
        const a = (i * 0.618) % 1, s = i % 2 ? 1 : -1, tinggi = 9 + a * 15, x = s * (27 + a * 9), z = -250 + ((i * 270 / R + tempuh) % 270); taruh(rumah, i, x, -13 + tinggi / 2, z, 9, tinggi, 9);
        for (let j = 0; j < 4; j++) taruh(jendela, i * 4 + j, x + (j % 2 ? 2 : -2), -13 + tinggi * (j < 2 ? 0.45 : 0.75), z + 4.6, 1.5, 1.9, 1);
      }
      for (let i = 0; i < T; i++) { const s = i % 2 ? 1 : -1, z = -250 + ((i * 270 / T + tempuh) % 270); taruh(tiang, i, s * 20, -8.5, z, 1); taruh(kepala, i, s * 20, -3.8, z, 1); }
      for (let i = 0; i < 60; i++) { const a = (i * 0.618) % 1, s = i % 2 ? 1 : -1; taruh(bunga, i, s * (4 + a * 14), -12.8, -250 + ((i * 4.5 + tempuh) % 270), 0.8 + a); }
      for (const x of [rumah, jendela, tiang, kepala, bunga]) x.instanceMatrix.needsUpdate = true;
    }
    besar.visible = langitTinggi; if (langitTinggi) {
      bangun += ((d && kawananTidur(d) ? 0.15 + t * 0.85 : 0.5) - bangun) * 0.08; // yang tidur cuma bernapas, yang kena cahaya gemetar
      for (let i = 0; i < B; i++) { const a = (i * 0.618) % 1, s = i % 3, z = -250 + ((i * 270 / B + tempuh * 0.8) % 270), napas = Math.sin(w * (1 + bangun * 7) + i) * (0.05 + bangun * 0.12), n = 14 + a * 12; taruh(besar, i, s === 2 ? (a - 0.5) * 60 : (s ? 1 : -1) * (30 + a * 14), s === 2 ? -21 - a * 6 : -8 + a * 26, z, n, n, n, s === 2 ? -1.4 : 0, (s === 2 ? 0 : s ? -0.7 : 0.7) + napas, napas); }
      besar.instanceMatrix.needsUpdate = true;
    }
    // Jarak kawanan persis isi meternya. Kalau ada tiang yang menyala, mereka mengerubungi tiang itu.
    const isi = d ? (d.khas.kawanan ?? 0) / LAMPU.penuh : 0; k += (isi - k) * 0.12; const pancing = !!d && dipancing(d), tz = pancing ? Math.max(-26, -60 + (d!.ketuk - d!.khas.pancing! + LAMPU.pancing) * 8) : 0, serbu = !!d && id === 'upacara' && reguBubar(d);
    kawanan.visible = !!d && (isi > 0.02 || pancing || serbu); if (kawanan.visible) for (let i = 0; i < N; i++) {
      const a = i * 2.4 + w * (0.5 + (i % 5) * 0.14), b = (i * 0.618) % 1, kepak = Math.sin(w * 16 + i * 2) * 0.7, r = pancing ? 1.5 + b * 4 : serbu ? 2 + b * 6 : 6 + (1 - k) * 26 + b * 9, l = d!.lawan[0];
      const ax = pancing ? d!.khas.px! : serbu ? l!.x : d!.x, ay = pancing ? d!.khas.py! : serbu ? l!.y : d!.y, az = pancing ? tz : serbu ? -l!.z + 3 : -10 - b * 26; taruh(kawanan, i, ax + Math.cos(a) * r, ay + Math.sin(a) * r * 0.7, az, 0.55 + b * 0.4, 0.55 + b * 0.4, 0.6, 0, kepak, Math.sin(a) * 0.5);
    }
    kawanan.instanceMatrix.needsUpdate = true; hinggapan.forEach((o, i) => { o.visible = !!d && menempel(d) > i; o.rotation.y = Math.sin(w * 20 + i) * 0.5; });
    regu.forEach((o, i) => { const bubar = d && (reguBubar(d) || d.celah), a = i * 2.1; o.position.set((i - 2) * 3.4 + (bubar ? Math.sin(w * 4 + a) * 2 : 0), (i % 2 ? 0.9 : 0) + (bubar ? Math.cos(w * 5 + a) * 1.8 : 0), 0); o.rotation.z = bubar ? Math.sin(w * 6 + a) * 0.8 : 0; });
    kelompok.visible = id === 'gerhana'; if (id === 'gerhana' && d && purnama) {
      const l = d.lawan[0]!; if (d.hasil === 'menang') { terkumpul += 0.02; purnama.visible = true; purnama.position.set(l.x, l.y + Math.sin(w) * 0.3, -l.z); purnama.rotation.set(0, 0, 0); } else terkumpul = 0;
      const buka = !!d.celah || d.hasil === 'menang', sakit = d.ketuk - (d.khas.kenaDia ?? -99) < 0.8; mata.forEach((o) => { (((o as THREE.Mesh).material) as THREE.MeshBasicMaterial).color.setHex(buka ? 0xfff1c4 : longgar(d) ? 0x8fb0ff : 0x14101c); o.scale.set(1, sakit ? 0.15 : buka ? 1.3 : 0.6, 1); });
      for (let n = 0; n < 3; n++) {
        const g = d.lawan[n + 1]!, isiKini = d.khas[`isi${n + 1}`] ?? 0; if (isiKini !== isiLalu[n]) { isiLalu[n] = isiKini; kena[n] = 1; } kena[n]! *= 0.85;
        const ada = !g.tumbang || terkumpul > 0, ox = purnama.position.x + g.x - l.x, oy = purnama.position.y + g.y - l.y, oz = -g.z, sebar = 1 + terkumpul * 6;
        for (let i = 0; i < G; i++) { const a = i * 2.4 + w * 1.6, b = ((i * 0.618) % 1) ** 0.5 * GERHANA.rKelompok * 0.85 * sebar; taruh(kelompok, n * G + i, ox + Math.cos(a) * b, oy + Math.sin(a) * b + terkumpul * 8, oz + Math.sin(i) * 1.2, ada ? (1.15 + kena[n]! * 0.5) * Math.max(0, 1 - terkumpul * 0.25) : 0.001, undefined, undefined, 0, Math.sin(w * 14 + i) * 0.7, a); }
      }
      kelompok.instanceMatrix.needsUpdate = true;
    }
  };
};
mulai(BUMI_PADAM, {
  langit: LANGIT, lantai: 0x1a1519, garis: 0x2a2229, hiasan: KOTA, kabut: [50, 240], tebal: false, tambah,
  kapal: (p) => {
    const g = new THREE.ConeGeometry(4.5, 26, 20, 1, true); g.translate(0, -13, 0); sorot = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: LAMPUNYA, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); sorot.rotation.x = Math.PI / 2; sorot.position.z = -1.4; p.add(sorot);
    hinggapan = ([[-1.1, 0.4, 0.2], [1.2, 0.4, 0.5], [0, 0.8, 0.2]] as const).map(([x, y, z]) => { const o = new THREE.Mesh(bentukSayap(), kulitSayap(0.5)); o.scale.setScalar(0.75); o.rotation.x = -1; pasang(p, o, x, y, z); return o; });
  },
  lawan: (id, no) => { const g = new THREE.Group(); if (id === 'upacara') { regu = [0, 1, 2, 3, 4].map((i) => pasang(g, kapalUpacara(i), 0, 0, 0)); return g; } if (!no) return purnama = badanPurnama(); return g; }, // kelompok laron digambar di `tambah`
  benda: { laron: { bentuk: bentukSayap(), warna: 0xa79cc4 }, tiang: { bentuk: new THREE.CylinderGeometry(0.25, 0.4, 3.4, 6), warna: 0xd8b878 }, puing: { bentuk: new THREE.BoxGeometry(1.6, 1.2, 1.4), warna: 0x8a8490 } },
});
