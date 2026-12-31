// Kompor: kompor minyak tua yang dijadikan drone pengejek. Api di kepala, satu mata, empat toa di ujung selang, dan satu corong besar di perut.
// Corong perutnya tertutup kelopak baja selama dia mengoceh. Waktu dia mengambil napas, kelopaknya mekar dan intinya kelihatan: di situ dia bisa ditembak.
// Ocehannya mengikuti melodi lagunya (src/data/mars/kompor.ts): bicara dua ketukan pertama tiap bar, diam, lalu memukul di ketukan keempat.
import * as THREE from 'three';
import { bahanNyala } from '../../bahan.ts';
import { BESAR, campur, grupBaru, jepit, mata, rontok } from '../../boneka.ts';
import type { Boneka, Pasang } from '../../boneka.ts';
import { BESI, KARAT, LOGAM, NOL, PI, bagian, bola, bubut, cincin, gabung, kotak, tabung } from '../../rakit.ts';
import type { Kulit, Tiga } from '../../rakit.ts';
import { MERAH, mulus } from '../../tanda.ts';
import { TEMPUH, letakToa } from '../bahaya/kompor.ts';

const V = THREE.Vector3, KELOPAK = 6, RUAS = 9;
/** Pukulan suku katanya di dua ketukan pertama tiap bar, sama dengan irama melodinya. */
const SUKU = [0, 0.5, 0.75, 1, 1.5];
const MURKA = new THREE.Color(1, 0.08, 0.02);
const letusan = (p: number, t: number, cepat: number) => p < t ? 0 : Math.exp((t - p) * cepat);

/** Kaleng yang pernah terbentur: tiap penyok [letak, jari-jari, dalam] mendorong permukaannya masuk. */
function penyok(g: THREE.BufferGeometry, isi: readonly (readonly [Tiga, number, number])[]) {
  const p = g.attributes.position!, v = new V(), c = new V();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); for (const [l, r, dalam] of isi) { const j = v.distanceTo(c.set(...l)); if (j < r) v.multiplyScalar(1 - dalam * (1 - (j / r) ** 2) ** 2); } p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}
/** Tempelan yang mengikuti lengkung badannya. `a` sudut dari depan, ke kanan positif. */
const tempel = (r: number, a: number, lebar: number, tinggi: number, y: number, k: Kulit) => bagian(new THREE.CylinderGeometry(r, r, tinggi, 8, 1, true, a - lebar / 2, lebar), k, [0, y, 0], NOL, 1, true);

export function kompor(pasang: Pasang): Boneka {
  const g = new THREE.Group(), badan = grupBaru(g); badan.scale.setScalar(BESAR);
  const cat: Kulit = { w: 0x2fa2be, k: 0.6, l: 0.15, n: 0.42 }, tua: Kulit = { w: 0x2c6c80, k: 0.8, l: 0.2, n: 0.24 }, krem: Kulit = { w: 0xeadfc2, k: 0.7, n: 0.3 }, merah: Kulit = { w: 0xd8402a, k: 0.7, n: 0.36 }, gelap: Kulit = { w: 0x14100f, k: 0.95 }, emas: Kulit = { w: 0xffb43c, k: 0.4, l: 0.3, n: 0.5 }, kuning: Kulit = { w: 0xf0b428, k: 0.8, n: 0.4 };
  const drum = penyok(bubut([[-2.95, 0], [-2.95, 2.3], [-2.6, 2.9], [-1.5, 3.2], [-0.4, 3.3], [0.7, 3.25], [1.7, 3], [2.35, 2.45], [2.5, 1.9], [2.5, 0]], 44).rotateX(-PI / 2), [[[-2.7, 1.2, 1.9], 1.5, 0.16], [[3.1, -1, 1], 1.7, 0.17], [[1.6, 2.4, 1.6], 1.1, 0.12], [[-2.6, -2, 1.4], 1.2, 0.12]]);
  pasang(gabung(bagian(drum, cat, NOL, NOL, 1, true), bagian(cincin(3.02, 0.17, 44, 6), krem, [0, 1.72, 0], [PI / 2, 0, 0], 1, true), bagian(cincin(3.16, 0.2, 44, 6), tua, [0, -1.9, 0], [PI / 2, 0, 0], 1, true),
    // Tempelan: garis balap, plester silang, hati yang sudah pudar, dan stiker garis bahaya.
    tempel(3.36, 1.22, 0.42, 1.5, 0.1, krem), tempel(3.38, 1.22, 0.16, 1.5, 0.1, merah), ...[-1, 1].map((s) => bagian(kotak(1.5, 0.3, 0.06), krem, [-2.62, 0.35, 2.02], [0, -0.92, s * 0.7])),
    ...[-1, 1].map((s) => bagian(tabung(0.24, 0.24, 0.07, 12), merah, [2.5 + s * 0.13, 0.62, 2.13 - s * 0.16], [PI / 2, 0, -0.87]))), 'logam', badan);
  pasang(gabung(bagian(tabung(1.95, 2.1, 0.5, 24), BESI, [0, 2.7, 0], NOL, 1, true), bagian(tabung(1.2, 1.5, 0.5, 18), KARAT, [0, 3.1, 0], NOL, 1, true), bagian(cincin(1.75, 0.12, 26, 6), LOGAM, [0, 3.45, 0], [PI / 2, 0, 0], 1, true),
    ...Array.from({ length: 6 }, (_, i) => bagian(kotak(0.16, 0.75, 0.7), BESI, [Math.sin(i * PI / 3) * 1.75, 3.3, Math.cos(i * PI / 3) * 1.75], [0, i * PI / 3, 0])),
    ...[-0.9, 0.9, PI].map((a) => bagian(tabung(0.24, 0.36, 1.2, 8), BESI, [Math.sin(a) * 2.1, -3.3, Math.cos(a) * 2.1], [-Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3])),
    ...[-1, 1].flatMap((s) => [bagian(kotak(2.2, 0.3, 0.5), BESI, [s * 3.7, 0.3, -1.6]), bagian(bola(0.62, 10), KARAT, [s * 2.7, 1.5, -0.9], NOL, 1, true), bagian(bola(0.62, 10), KARAT, [s * 2.8, -1.2, -0.9], NOL, 1, true)]),
    // Kenop pengatur api, mentok di paling besar.
    bagian(tabung(0.42, 0.46, 0.4, 12), merah, [2.35, -2.35, 2], [PI / 2, 0, -0.8], 1, true)), 'karat', badan);

  // Corong perut dan kelopaknya. Engselnya di bibir corong, ujungnya bertemu di tengah.
  const corong = grupBaru(badan, 0, -0.95, 2.5), inti = bahanNyala(), isi = new THREE.Mesh(new THREE.SphereGeometry(0.85, 20, 14), inti); isi.position.z = 0.25; corong.add(isi);
  pasang(gabung(bagian(bubut([[-0.4, 1.3], [0.9, 1.75], [1.5, 2.12], [1.62, 2.1], [1.5, 1.86], [0.7, 1.35], [0, 0.95], [-0.1, 0]], 30), emas, NOL, NOL, 1, true), bagian(cincin(2.08, 0.16, 34, 8), BESI, [0, 0, 1.45], NOL, 1, true)), 'logam', corong);
  const bentuk = new THREE.Shape([[-1.04, 0], [1.04, 0], [0.62, -1.02], [0, -1.78], [-0.62, -1.02]].map(([x, y]) => new THREE.Vector2(x, y)));
  const kelopak = Array.from({ length: KELOPAK }, (_, i) => {
    const putar = new THREE.Group(); putar.rotation.z = (i + 0.5) * PI * 2 / KELOPAK; putar.position.z = 1.6; corong.add(putar); const q = grupBaru(putar, 0, 1.8, 0);
    pasang(gabung(bagian(new THREE.ExtrudeGeometry(bentuk, { depth: 0.12, bevelSize: 0.03, bevelThickness: 0.04, bevelSegments: 1 }), i % 2 ? { w: 0x3a3634, k: 0.6, l: 0.6, n: 0.12 } : kuning, NOL), bagian(new THREE.ExtrudeGeometry(bentuk, { depth: 0.05, bevelEnabled: false }), emas, [0, 0, -0.1], NOL, [0.92, 0.92, 1]), bagian(tabung(0.13, 0.13, 1.5, 8), BESI, [0, 0, 0.05], [0, 0, PI / 2], 1, true)), 'logam', q); return q;
  });

  // Mata, alis, dan sirene kecil di dua sisi kompornya.
  const m = mata(1.12, 0xff9a2c, 0x35606e); m.m.position.set(0, 1.72, 3.2); m.m.rotation.x = -0.12; badan.add(m.m);
  pasang(bagian(cincin(1.16, 0.2, 28, 8), krem, [0, 1.72, 3.1], [-0.12, 0, 0], 1, true), 'polos', badan);
  const alis = grupBaru(badan, 0, 2.75, 3.6); pasang(gabung(bagian(kotak(2.7, 0.42, 0.5), merah), bagian(kotak(0.5, 0.46, 0.54), krem, [0.85, 0, 0])), 'polos', alis);
  const sirene = [-1, 1].map((s) => { const b = bahanNyala(), q = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 8), b); q.position.set(s * 2.35, 2.75, 1.1); badan.add(q); return b; });
  const untai = [0, 1].map((n) => { const b = bahanNyala(); badan.add(new THREE.Mesh(gabung(...Array.from({ length: 11 }, (_, i) => i).filter((i) => i % 2 === n).map((i) => { const a = (i - 5) * 0.27; return bagian(bola(0.17, 8), krem, [Math.sin(a) * 3.36, -2.02 - Math.cos((i - 5) * PI) * 0.06, Math.cos(a) * 3.36], NOL, 1, true); })), b)); return b; });

  // Api kepala: lidah luar jingga, lidah dalam kuning.
  const api = grupBaru(badan, 0, 3.2, 0), warnaApi = [bahanNyala(), bahanNyala()], lidah = Array.from({ length: 7 }, (_, i) => {
    const dalam = i > 4, a = i * PI * 2 / 5, q = new THREE.Mesh(new THREE.ConeGeometry(dalam ? 0.5 : 0.62, dalam ? 1.5 : 2, 7).translate(0, dalam ? 0.75 : 1, 0), warnaApi[+dalam]); q.position.set(dalam ? (i - 5.5) * 0.5 : Math.sin(a) * 0.8, 0, dalam ? 0.75 : Math.cos(a) * 0.8); api.add(q); return q;
  });
  const kipas = [-1, 1].map((s) => { const q = grupBaru(badan, s * 5.2, 0.4, -1.6); q.rotation.set(0.5, 0, -s * 0.15); pasang(bagian(cincin(1.25, 0.24, 26, 8), tua, NOL, [PI / 2, 0, 0], [1, 1, 1], true), 'logam', q); const bilah = grupBaru(q); pasang(gabung(...[0, 1, 2].map((i) => bagian(kotak(2.2, 0.07, 0.34), LOGAM, NOL, [0.3, i * PI / 3, 0])), bagian(bola(0.3, 8), BESI)), 'logam', bilah); return bilah; });
  // Kabel colokan yang tidak pernah menemukan stopkontak.
  const kabel = grupBaru(badan, -1.2, -2.9, 1); pasang(gabung(bagian(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V(0, 0, 0), new V(-0.3, -0.9, 0.2), new V(0.35, -1.7, 0.1), new V(0, -2.5, 0.2)]), 18, 0.11, 6), gelap, NOL, NOL, 1, true), bagian(kotak(0.5, 0.55, 0.4), krem, [0, -2.7, 0.2]), ...[-1, 1].map((s) => bagian(tabung(0.05, 0.05, 0.4, 6), LOGAM, [s * 0.13, -3.1, 0.2]))), 'polos', kabel);

  const toa = [0, 1, 2, 3].map((i) => {
    const s = i < 2 ? -1 : 1, t = grupBaru(g), rumah = new V(s * 6.2, i % 2 ? -3.3 : 3.6, 1.6);
    pasang(gabung(bagian(bubut([[-1.5, 0], [-1.5, 0.62], [-0.7, 0.62], [-0.5, 0.5], [0.3, 0.8], [0.95, 1.2], [1.4, 1.72], [1.5, 1.74], [1.42, 1.58], [0.9, 1.06], [0.2, 0.62], [0, 0]], 26), krem, NOL, NOL, 1, true), bagian(cincin(1.7, 0.13, 30, 6), i % 3 ? merah : krem, [0, 0, 1.46], NOL, 1, true), bagian(cincin(0.68, 0.1, 18, 6), BESI, [0, 0, -0.9], NOL, 1, true)), 'polos', t);
    const n = bahanNyala(), suara = new THREE.Mesh(new THREE.CircleGeometry(0.72, 20), n); suara.position.z = 0.42; t.add(suara);
    // Tutup panci, supaya dia bisa pura-pura tutup mulut.
    const tutup = grupBaru(t, 0, 1.62, 1.55); pasang(gabung(bagian(bubut([[0, 1.72], [0.1, 1.7], [0.42, 0.9], [0.5, 0]], 24), i % 3 ? krem : merah, [0, -1.62, 0], NOL, 1, true), bagian(cincin(1.1, 0.09, 26, 5), i % 3 ? tua : krem, [0, -1.62, 0.34], NOL, 1, true), bagian(bola(0.28, 8), gelap, [0, -1.62, 0.62], NOL, 1, true)), 'logam', tutup);
    return { t, tutup, n, rumah, s, buka: 0, pangkal: new V(s * 2.75, i % 2 ? -1.2 : 1.5, -0.9), jatuh: false };
  });
  const ruas = new THREE.InstancedMesh(gabung(bagian(tabung(0.34, 0.34, 1.05, 8), gelap, NOL, [PI / 2, 0, 0], 1, true), bagian(cincin(0.4, 0.12, 12, 6), KARAT, NOL, NOL, 1, true)), (alis.children[0] as THREE.Mesh).material, RUAS * 4);
  ruas.setColorAt(0, new THREE.Color(1, 1, 1)); ruas.frustumCulled = false; ruas.castShadow = true; g.add(ruas);

  const o = new THREE.Object3D(), a = new V(), c = new V(), e = new V(), p = new V(), u = new V(); let mekar = 0, laju = 0, buka = 1;
  return {
    grup: g, ulang() {
      mekar = laju = 0; buka = 1; badan.scale.setScalar(BESAR); badan.rotation.set(0, 0, 0); ruas.visible = true;
      for (const q of [...kelopak, alis, kabel, api]) { q.position.copy(q.userData.asal); q.rotation.set(0, 0, 0); q.visible = true; }
      for (const t of toa) { t.t.position.set(t.rumah.x * 2, t.rumah.y, -150); t.t.rotation.set(0, 0, 0); t.t.scale.setScalar(1); t.jatuh = false; t.buka = 0; }
    },
    gambar({ d, b, dt, w, k, denyut, rehat, marah, muncul, mati, tanda, tenang }) {
      const hidup = mati ? 0 : 1, bar = ((k % 4) + 4) % 4, bicara = hidup * (1 - rehat), ribut = tenang ? 0.25 : 1;
      const oceh = Math.max(...SUKU.map((t) => letusan(bar, t, 6))) * bicara, pukul = letusan(bar, 3, 3.5) * bicara;
      // Badannya membocorkan serangan berikutnya: menggembung sebelum teriak, apinya membesar sebelum melempar.
      let kembung = 0, hentak = 0, kobar = 0, lempar = 0, tipu = 0;
      const tugas: ({ x: number; y: number; z: number; q: number; h: (typeof d.bahaya)[number] } | undefined)[] = [];
      if (hidup) for (const h of d.bahaya) {
        const q = k - h.t; if (!h.tampil) continue;
        if (h.jenis === 'teriak' && q < h.lama + 0.3) {
          kembung = Math.max(kembung, mulus(-h.aba + 0.2, -TEMPUH - 0.1, q) * (1 - mulus(-TEMPUH, -TEMPUH + 0.25, q))); hentak = Math.max(hentak, letusan(q, -TEMPUH, 3)); if (h.aba > 3) tipu = Math.max(tipu, mulus(-h.aba, -h.aba + 0.5, q) * (1 - mulus(-2.4, -2.1, q)));
          h.ys.forEach((_, n) => { const l = letakToa(h, n, d); if (!tugas[l.i] || tugas[l.i]!.h.t > h.t) tugas[l.i] = { ...l, q, h }; });
        }
        if (h.jenis === 'percik' && q < 0) { kobar = Math.max(kobar, mulus(-h.aba, -TEMPUH, q) * (1 - mulus(-TEMPUH, -TEMPUH + 0.5, q))); lempar = Math.max(lempar, letusan(q, -TEMPUH, 4)); }
      }
      // ---------- Kelopak: pegas, jadi mekarnya melewati batas sedikit lalu kembali ----------
      const h = Math.min(dt, 0.033), mau = mati ? 1 : b.keadaan === 'rehat' ? 1 : 0; laju += ((mau - mekar) * 210 - laju * 15) * h; mekar = Math.max(-0.02, mekar + laju * h);
      const napas = Math.sin(k * PI * (b.marah ? 2 : 1)) * rehat * hidup, getar = (marah * 0.05 + kembung * 0.09) * ribut * bicara;
      if (mati < 0.5) kelopak.forEach((q, i) => { q.rotation.x = -2.35 * mekar - 0.07 * oceh - tipu * (0.2 + 0.08 * Math.sin(w * 30 + i)) - napas * 0.12 - hentak * 0.1 * bicara; }); else kelopak.forEach((q, i) => rontok(q, i, (mati - 0.5) * 1.2));
      const terbuka = Math.min(1, Math.max(0, mekar)) * hidup; inti.color.setRGB(3.6, 2.1, 0.7).multiplyScalar(0.03 + terbuka * (0.75 + 0.4 * denyut + 0.2 * napas)); isi.scale.setScalar(0.7 + 0.3 * terbuka + 0.12 * napas + 0.1 * denyut * terbuka);

      // ---------- Badan ----------
      const angguk = Math.sin(k * PI) * bicara, goyang = Math.sin(k * PI / 2) * bicara;
      if (!mati) {
        badan.position.set(b.x + goyang * 0.7 + Math.sin(w * 43) * getar, b.y + denyut * 0.45 * bicara + Math.sin(w * 1.7) * 0.25 + napas * 0.35 - rehat * 0.9 + (1 - muncul) * 6, -b.z - hentak * 1.6 + pukul * 0.5);
        const g1 = 1 + kembung * 0.17 + 0.05 * denyut * bicara + napas * 0.05, g2 = 1 + kembung * 0.1 - 0.07 * denyut * bicara + napas * 0.07 - hentak * 0.08; badan.scale.set(BESAR * g1, BESAR * g2, BESAR * g1);
        badan.rotation.set(jepit((b.y - d.y) * 0.02, 0.3) * bicara - kembung * 0.22 + hentak * 0.12 + lempar * 0.4 + pukul * 0.1 - rehat * 0.06, jepit((d.x - b.x) * 0.025, 0.4) + oceh * 0.08 * Math.sin(k * 7), angguk * 0.1 + goyang * 0.06 + (1 - muncul) * PI * 2 + Math.sin(w * 37) * getar * 0.4 + rehat * 0.07 * Math.sin(w * 1.3));
      } else if (mati < 0.5) { // menahan malu: makin gembung, makin bergetar
        const t = mati / 0.5; badan.scale.setScalar(BESAR * (1 + 0.38 * t * t)); badan.position.set(b.x + Math.sin(w * 60) * 0.25 * t * ribut, b.y + t, -b.z); badan.rotation.z = Math.sin(w * 50) * 0.08 * t * ribut;
      } else { // meletus: melesat berputar seperti balon bocor, lalu jatuh
        const t = mati - 0.5, r = Math.min(t, 1.5) * 7, s = t * 9 * (tenang ? 0.4 : 1), jatuh = Math.max(0, t - 1.4); badan.scale.setScalar(BESAR * Math.max(0.72, 1.3 - t * 1.6));
        badan.position.set(b.x + Math.sin(s) * r, b.y + 1 + (1 - Math.cos(s)) * r * 0.45 + t * 2 - 15 * jatuh * jatuh, -b.z - t * 5); badan.rotation.set(t * 3, 0, -s * 1.3); rontok(alis, 3, t); rontok(kabel, 7, t);
      }
      badan.visible = ruas.visible = mati < 4; badan.updateMatrix();
      kabel.rotation.z = mati ? kabel.rotation.z : -angguk * 0.3 + Math.sin(w * 2.1) * 0.12; kabel.rotation.x = mati ? kabel.rotation.x : hentak * 0.6; for (const [i, q] of kipas.entries()) q.rotation.y = w * (i ? -1 : 1) * (mati ? 4 : 17 - rehat * 9 + marah * 8);

      // ---------- Muka ----------
      buka = campur(buka, mati ? (mati < 0.5 ? 1 : 0.1) : (rehat > 0.5 ? 0.3 + 0.12 * napas : 0.74 + kembung * 0.26 - oceh * 0.14 - hentak * 0.3 + marah * 0.14) * muncul * (Math.sin(w * 0.9) > 0.995 ? 0 : 1), 1 - Math.exp(-dt * 18));
      m.u.buka.value = Math.max(0.04, Math.min(1, buka)); m.u.miring.value = (0.22 + oceh * 0.12) * bicara * (Math.floor(k / 4) % 2 ? 1 : -1); m.u.lihat.value.set(jepit((d.x - b.x) * 0.055, 0.85) + napas * 0.1, rehat > 0.5 ? 0.35 : jepit((d.y - b.y) * 0.06, 0.75)); if (mati > 0.5) m.u.lihat.value.set(Math.cos(w * 20) * 0.6, Math.sin(w * 20) * 0.6);
      m.u.warna.value.setRGB(1, 0.36, 0.03).lerp(MURKA, marah * bicara); m.u.terang.value = (1.35 + 0.5 * denyut + kembung) * muncul * (1 - rehat * 0.45) * Math.max(0, 1 - Math.max(0, mati - 1.4));
      if (!mati) { alis.rotation.z = (Math.floor(k / 4) % 2 ? 1 : -1) * (0.2 + oceh * 0.12) * bicara + rehat * 0.05; alis.position.y = 2.75 + oceh * 0.28 + kembung * 0.3 - marah * 0.15 * bicara + rehat * 0.18 - hentak * 0.3; }

      // ---------- Api dan lampu ----------
      const besar = hidup * (1 + marah * 0.35 - rehat * 0.62) * (0.8 + 0.3 * denyut) + kobar * 0.95 + (mati && mati < 0.5 ? 1 : 0);
      lidah.forEach((q, i) => { const s = 0.85 + 0.25 * Math.sin(w * (13 + i * 2.3) + i * 1.9); q.scale.set(0.75 + besar * 0.3, Math.max(0.01, besar * s), 0.75 + besar * 0.3); q.rotation.set(Math.sin(w * 7 + i) * 0.1, i, Math.sin(w * 9 + i * 2) * 0.12 - goyang * 0.15); });
      warnaApi[0]!.color.setRGB(2.6, 0.42 + kobar * 0.4, 0.04); warnaApi[1]!.color.setRGB(3, 1.5 + kobar * 0.6, 0.25); api.visible = besar > 0.03;
      const genap = Math.floor(k) % 2; untai.forEach((q, i) => q.color.setRGB(2.4, 1.3, 0.4).multiplyScalar(mati ? 0.05 : i === genap ? 0.25 + 0.75 * denyut : 0.12)); const nadi = marah * hidup * (0.25 + 0.75 * denyut); sirene.forEach((q, i) => q.color.setRGB(0.2 + 4 * nadi * (i === genap ? 1 : 0.15), 0.05 + 0.2 * nadi, 0.04));
      a.set(0, 4.4, 0.5).applyMatrix4(badan.matrix); if (besar > 0.1) tanda.cahaya(a.x, a.y, -a.z, 3.4 + besar * 1.6, 0xff8a30, 0.22 + kobar * 0.4); if (nadi > 0.05) tanda.cahaya(a.x, a.y - 1, -a.z, 9, MERAH, nadi * 0.3);
      if (terbuka > 0.05) { a.set(0, -0.95, 5).applyMatrix4(badan.matrix); tanda.cahaya(a.x, a.y, -a.z, 6.5, 0xffc050, terbuka * (0.5 + 0.3 * denyut)); }

      // ---------- Toa samping: mengoceh ikut lagu, dan yang kebagian baris pindah ke barisnya ----------
      toa.forEach((t, i) => {
        const j = tugas[i], lebur = 1 - Math.exp(-dt * (j ? 13 : 7)); let mauBuka = 0, terang = 0;
        if (mati > 0.5) { if (!t.jatuh) { t.jatuh = true; (t.t.userData.asal as THREE.Vector3).copy(t.t.position); } rontok(t.t, i * 3 + 1, mati - 0.5); t.n.color.setRGB(0.02, 0.02, 0.02); }
        else {
          const giliran = letusan(bar, SUKU[i]!, 7) * bicara;
          if (j) { // menarik napas ke belakang, lalu menyentak maju
            const siap = mulus(-j.h.aba + 0.6, -TEMPUH - 0.1, j.q) * (j.q < -TEMPUH ? 1 : 0), keras = j.q >= -TEMPUH ? 1 - mulus(j.h.lama - 0.2, j.h.lama + 0.3, j.q) * 0.8 : 0;
            a.set(j.x + Math.sin(w * 51 + i) * 0.14 * keras * ribut, j.y, -(j.z + 2.2 + siap * 2.4 - keras * 0.6)); mauBuka = 0.35 * siap + keras; terang = siap * 0.5 + keras * (1 + 0.4 * denyut); e.setScalar(1.12 + siap * 0.12 + keras * 0.34); t.t.rotation.x = campur(t.t.rotation.x, 0, lebur); t.t.rotation.y = campur(t.t.rotation.y, 0, lebur); t.t.rotation.z = campur(t.t.rotation.z, 0, lebur);
          } else {
            const ayun = Math.sin(k * PI + i * PI / 2) * bicara; a.set(badan.position.x + t.rumah.x + t.s * (ayun * 0.4 + kembung * 0.8), badan.position.y + t.rumah.y - rehat * (i % 2 ? 1.6 : 3.4) + ayun * 0.7 + giliran * 0.5, badan.position.z + t.rumah.z + giliran * 0.8);
            mauBuka = giliran * 0.75 + rehat * hidup * 0.16 + (mati ? 1 : 0); terang = giliran * 0.8; e.setScalar(1 + giliran * 0.12); const nd = jepit((d.y - t.t.position.y) * 0.02, 0.25);
            t.t.rotation.x = campur(t.t.rotation.x, -nd * bicara + rehat * 0.75, lebur); t.t.rotation.y = campur(t.t.rotation.y, jepit((d.x - t.t.position.x) * 0.025, 0.45) * bicara + t.s * rehat * 0.3, lebur); t.t.rotation.z = campur(t.t.rotation.z, ayun * 0.16 + t.s * rehat * 0.35, lebur);
          }
          t.t.position.lerp(a, b.keadaan === 'datang' ? 1 - Math.exp(-dt * 16) : lebur); t.t.scale.lerp(e, 1 - Math.exp(-dt * 20)); t.n.color.setRGB(3, 0.9, 0.2).multiplyScalar(0.04 + terang);
        }
        t.t.visible = mati < 4; t.buka = campur(t.buka, mauBuka, 1 - Math.exp(-dt * 26)); t.tutup.rotation.x = -2.1 * t.buka;
        // Selang dari badan ke punggung toa, melengkung ke bawah. Putus waktu dia meletus.
        a.copy(t.pangkal).applyMatrix4(badan.matrix); e.set(0, 0, -1.5).multiplyScalar(t.t.scale.x).applyEuler(t.t.rotation).add(t.t.position); c.lerpVectors(a, e, 0.5); c.z -= 1.4; c.y -= 1.5 - Math.min(1.4, a.distanceTo(e) * 0.12); c.x += t.s * 0.8;
        const titik = (f: number, v: THREE.Vector3) => v.set((1 - f) ** 2 * a.x + 2 * f * (1 - f) * c.x + f * f * e.x, (1 - f) ** 2 * a.y + 2 * f * (1 - f) * c.y + f * f * e.y, (1 - f) ** 2 * a.z + 2 * f * (1 - f) * c.z + f * f * e.z);
        for (let n = 0; n < RUAS; n++) { titik(n / RUAS, p); titik((n + 1) / RUAS, u); const l = p.distanceTo(u); o.position.copy(u); o.up.set(0, 1, 0.01); o.lookAt(p); o.position.lerp(p, 0.5); o.scale.set(1, 1, l); if (mati > 0.5) o.scale.setScalar(0.001); o.updateMatrix(); ruas.setMatrixAt(i * RUAS + n, o.matrix); }
      }); ruas.instanceMatrix.needsUpdate = true;
    },
  };
}
