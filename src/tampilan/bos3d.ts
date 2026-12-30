// Badan boss dan geraknya. Letak dan keadaannya dibaca dari Dunia; tanda serangannya digambar di bahaya3d.ts.
// Ketiganya dirakit sekali di layar memuat, lalu bergoyang mengikuti ketukan lagunya sendiri.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { buatAcak } from '../aturan/acak.ts';
import { zLempar } from '../aturan/bahaya.ts';
import type { Bahaya } from '../aturan/bahaya.ts';
import type { Bos, Dunia } from '../aturan/simulasi.ts';
import { PURNAMA, SIPIR } from '../data/bos.ts';
import { bahanSendiri } from './bahan.ts';
import type { BahanPbr, PabrikBahan } from './bahan.ts';
import { BESI, KARAT, LOGAM, bagian, batu, bola, bubut, cincin, gabung, kerucut, kotak, nyala, tabung } from './model.ts';
import type { Kulit } from './model.ts';
import { HIJAU, MERAH, RUPA, Tanda, mulus } from './tanda.ts';

const NOL = [0, 0, 0] as const, PI = Math.PI, V = THREE.Vector3, jepit = (v: number, b: number) => Math.max(-b, Math.min(b, v)), campur = (a: number, b: number, t: number) => a + (b - a) * t;
/** Badannya digambar sedikit lebih besar dari area kenanya supaya terasa mengancam. */
const BESAR = 1.25;

// ---------- Letak yang dipakai bersama bahaya3d.ts ----------
/** Rongsokan lemparan: diangkat dulu sampai sejajar dengan sasarannya, lalu terbang lurus. */
export function letakLempar(h: Bahaya, d: Dunia, hasil: THREE.Vector3): THREE.Vector3 {
  const k = d.ketuk, q = k - h.t, bos = d.bos, zb = bos?.z ?? 90, x = h.xs[0]!, y = h.ys[0]!;
  if (h.balik) { const u = Math.min(1, k - h.balik); return hasil.set(campur(x, bos?.x ?? x, u), campur(y, bos?.y ?? y, u), campur((h.t - h.balik) / 2 * zb, zb, u)); }
  if (q >= 0) return hasil.set(x, y, -q / 2 * zb); // yang luput lewat terus ke belakang kamera
  if (q > -2) return hasil.set(x, y, zLempar(h, k, zb));
  const u = mulus(-h.aba, -2.15, q), s = h.id % 2 ? 1 : -1;
  return bos ? hasil.set(campur(bos.x + s * 8, x, u), campur(bos.y - 6, y, u) + Math.sin(u * PI) * 4, zb) : hasil.set(x, y, campur(170, 90, u));
}
/** Pemancar laser. Nomornya urut: garis tegak dulu, lalu garis mendatar. Hasilnya seberapa siap dia, 0 sampai 1. */
export function letakPemancar(h: Bahaya, n: number, d: Dunia, hasil: THREE.Vector3): number {
  const q = d.ketuk - h.t, siap = mulus(-h.aba, -h.aba + 0.6, q) * (1 - mulus(h.lama + 0.2, h.lama + 0.9, q)), tegak = n < h.xs.length, v = tegak ? h.xs[n]! : h.ys[n - h.xs.length]!, s = n % 2 ? 1 : -1, b = d.bos;
  if (b) hasil.set(tegak ? v : b.x + s * 12, tegak ? 12.5 : v, b.z - 9); else hasil.set(tegak ? v : s * campur(60, 20, siap), tegak ? campur(45, 12.5, siap) : v, 46);
  return siap;
}

// ---------- Boneka ----------
const JINGGA = new THREE.Color(1, 0.62, 0.18), BIRU = new THREE.Color(0.3, 0.6, 1);
interface Rasa { d: Dunia; b: Bos; dt: number; w: number; k: number; /** 1 pas ketukan, lalu meluruh. */ denyut: number; /** Semuanya 0 sampai 1 dan berubah halus. */ rehat: number; marah: number; muncul: number; /** Detik sejak kalah. */ mati: number; tanda: Tanda; tenang: boolean }
interface Boneka { grup: THREE.Group; gambar(r: Rasa): void; /** Kembali utuh untuk pertarungan baru. */ ulang(): void }
type Pasang = (geo: THREE.BufferGeometry, t: 'batu' | 'logam' | 'karat' | 'polos', induk: THREE.Object3D) => THREE.Mesh;

/** Mata: bola gelap, iris menyala yang bisa melirik, dan kelopak yang bisa menyipit, sedih, atau terpejam. */
function mata(jari: number, warna: number, kelopak: number, sisi = 1) {
  const u = { lihat: { value: new THREE.Vector2() }, buka: { value: 1 }, miring: { value: 0 }, terang: { value: 1 }, warna: { value: new THREE.Color(warna) }, kelopak: { value: new THREE.Color(kelopak) }, sisi: { value: sisi } };
  const m = new THREE.Mesh(new THREE.CircleGeometry(jari, 40), bahanSendiri({ uniforms: u, vertex: `varying vec2 vP; void main(){ vP = position.xy/${jari.toFixed(2)}; gl_Position = layarkan(modelMatrix*vec4(position,1.)); }`,
    fragment: `varying vec2 vP; uniform vec2 lihat; uniform float buka, miring, terang, sisi; uniform vec3 warna, kelopak;
      void main(){ float r = length(vP); vec2 m = vP - lihat*.4; float i = length(m);
        vec3 k = vec3(.01,.012,.014) + warna*terang*(.05*(1.-r) + smoothstep(.6,.54,i)*(.5 + .9*smoothstep(.16,.5,i))*smoothstep(.2,.25,i) + .5*smoothstep(.06,.0,abs(i-.68)));
        k += vec3(2.2)*min(1.,terang)*smoothstep(.15,.1,length(m - vec2(-.2,.24)));
        float l = .32*vP.x*vP.x - .2, atas = mix(l, 1.12, buka) - miring*vP.x*sisi, bawah = mix(l, -1.25, buka), t = max(vP.y - atas, bawah - vP.y), f = fwidth(vP.y)*1.2;
        vec3 q = kelopak*(.35 + .4*(vP.y*.5+.5) + .12*smoothstep(.1,.0,abs(fract(vP.y*2.5)-.5))); q = mix(warna*terang*.8, q, smoothstep(.0, .07, t));
        k = mix(k, q, smoothstep(-f, f, t)); k *= smoothstep(1., .93, r)*.85 + .15;
        gl_FragColor = vec4(k, 1.); /*akhir*/ }` }));
  return { m, u };
}
const grupBaru = (induk: THREE.Object3D, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.userData.asal = g.position.clone(); induk.add(g); return g; };
/** Bagian yang terlepas saat kalah: melayang menjauh, jatuh, dan berputar. */
function rontok(g: THREE.Object3D, i: number, t: number) {
  const a: THREE.Vector3 = g.userData.asal, s = Math.sin(i * 12.9) * 0.5 + 0.5, u = i * 2.4;
  g.position.set(a.x + Math.cos(u) * (5 + s * 7) * t, a.y + (6 + s * 7) * t - 17 * t * t, a.z + Math.sin(u) * 6 * t); g.rotation.set(t * (2 + s * 3), t * (s * 4 - 2), t * (3 - s * 5));
}

/** Panen-07: mesin panen bermata beda sebelah. Lengannya selang besi, tangannya sebesar badannya. */
function panen(pasang: Pasang): Boneka {
  const g = new THREE.Group(), badan = grupBaru(g); badan.scale.setScalar(BESAR);
  // Catnya menyala tipis sendiri. Tanpa itu dia tenggelam di cahaya lava.
  const cat: Kulit = { w: 0xd08a2c, k: 0.8, l: 0.35, n: 0.3 }, tua: Kulit = { w: 0x8a5030, k: 0.95, l: 0.4, n: 0.2 }, gelap: Kulit = { w: 0x17110e, k: 0.9 }, gigi: Kulit = { w: 0xe6dcc4, k: 0.6, n: 0.35 };
  pasang(gabung(bagian(bubut([[-3.4, 1.4], [-2.6, 3.3], [0.4, 3.95], [1.7, 3.7], [2.5, 3.1]], 26), cat, NOL, NOL, 1, true), bagian(cincin(3.9, 0.34, 34, 8), BESI, [0, 0, 0.6], NOL, 1, true), bagian(cincin(3.15, 0.3, 32, 8), LOGAM, [0, 0, 2.45], NOL, 1, true), bagian(tabung(3, 3, 0.3, 30), tua, [0, 0, 2.35], [PI / 2, 0, 0], 1, true),
    ...Array.from({ length: 14 }, (_, i) => bagian(bola(0.17, 6), LOGAM, [Math.cos(i * PI / 7) * 3.15, Math.sin(i * PI / 7) * 3.15, 2.72])), bagian(kotak(4.1, 1.5, 0.5), gelap, [0, -1.65, 2.45]), bagian(kotak(4.5, 0.22, 0.7), BESI, [0, -0.85, 2.6]),
    ...Array.from({ length: 7 }, (_, i) => bagian(kerucut(0.28, 0.62, 4), gigi, [-1.65 + i * 0.55, -1.16, 2.78], [PI, 0, 0])),
    // Roda rantai, cerobong, dan gantungan bel di atas kepala.
    ...[-1, 1].flatMap((s) => [bagian(kotak(1.5, 1.7, 5.4), BESI, [s * 2.5, -3.9, -0.3]), ...[-1.8, 0, 1.8].map((z) => bagian(tabung(0.72, 0.72, 1.7, 14), KARAT, [s * 2.5, -3.9, z - 0.3], [0, 0, PI / 2]))]),
    bagian(kotak(5.4, 0.9, 1.2), { w: 0xe0b038, k: 0.8, l: 0.3 }, [0, -3.25, 1.9]), ...[-2, -1, 0, 1, 2].map((i) => bagian(kotak(0.5, 1, 1.24), gelap, [i * 1.05, -3.25, 1.9], [0, 0, 0.6])),
    ...[-1, 1].map((s) => bagian(bola(1.15, 14), BESI, [s * 3.9, -0.2, -0.4], NOL, 1, true)), bagian(tabung(0.42, 0.5, 2.6, 10), BESI, [2.4, 4.2, -1.2], [0, 0, -0.16]), bagian(tabung(0.6, 0.42, 0.5, 10), KARAT, [2.62, 5.6, -1.2], [0, 0, -0.16]),
    bagian(tabung(0.12, 0.14, 2.9, 6), BESI, [-2.7, 4.3, 0.6]), bagian(kotak(1.7, 0.18, 0.2), BESI, [-2, 5.7, 0.6])), 'karat', badan);
  pasang(gabung(...[-1, 0, 1].flatMap((i) => [bagian(tabung(0.52, 0.52, 3, 14), { w: 0x7fe86a, k: 0.15, n: 0.85 }, [i * 1.35, 4.8 - Math.abs(i) * 0.4, -2.3], NOL, 1, true), bagian(tabung(0.66, 0.66, 0.4, 14), BESI, [i * 1.35, 6.4 - Math.abs(i) * 0.4, -2.3])]), bagian(tabung(0.09, 0.12, 2.2, 6), BESI, [0, 4.6, 1])), 'logam', badan);
  const rahang = grupBaru(badan), alis = [-1, 1].map((s) => { const a = grupBaru(badan, s < 0 ? -1.35 : 1.6, s < 0 ? 2.75 : 2.05, 3.1); pasang(bagian(kotak(s < 0 ? 2.9 : 1.9, 0.42, 0.5), cat), 'karat', a); return a; });
  pasang(gabung(bagian(kotak(4.3, 0.7, 0.8), cat, [0, -2.6, 2.75]), ...Array.from({ length: 6 }, (_, i) => bagian(kerucut(0.26, 0.55, 4), gigi, [-1.37 + i * 0.55, -2.05, 2.86]))), 'karat', rahang);
  const bel = grupBaru(badan, -1.3, 5.6, 0.6); pasang(gabung(bagian(bubut([[0, 0.2], [0.25, 0.5], [0.8, 0.62], [1.15, 0.95]], 16).rotateX(PI / 2), { w: 0xe0b44a, k: 0.35, l: 1 }, [0, -0.1, 0], NOL, 1, true), bagian(bola(0.24, 8), BESI, [0, -1.3, 0])), 'logam', bel);
  const m1 = mata(1.72, 0x9bff72, 0x9a5a24, -1), m2 = mata(1.08, 0x9bff72, 0x9a5a24); m1.m.position.set(-1.32, 0.95, 2.95); m2.m.position.set(1.6, 0.7, 2.95); badan.add(m1.m, m2.m);
  pasang(gabung(bagian(cincin(1.78, 0.22, 26, 8), LOGAM, [-1.32, 0.95, 2.85], NOL, 1, true), bagian(cincin(1.14, 0.18, 22, 8), KARAT, [1.6, 0.7, 2.85], NOL, 1, true)), 'logam', badan);
  const lampu = new THREE.MeshBasicMaterial(), sirene = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 10), lampu), antena = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 8), new THREE.MeshBasicMaterial()); sirene.position.set(0, 5.9, 1); antena.position.set(3.7, 2.4, 0.8); badan.add(sirene, antena);
  // Kepalan menghadap pemain. Lebarnya 9,2, sama dengan jalur tinjunya.
  const kepal = () => gabung(bagian(kotak(8.4, 6.4, 5), cat, [0, 0, -0.8]), bagian(kotak(8.7, 1.5, 5.3), BESI, [0, 2.5, -0.8]), ...[0, 1, 2, 3].flatMap((i) => [bagian(kotak(2, 3.4, 3), i % 2 ? cat : tua, [-3.3 + i * 2.2, 0.9, 2.6]), bagian(kotak(1.9, 2.6, 2.4), BESI, [-3.3 + i * 2.2, -2, 2.3]), bagian(tabung(0.75, 0.75, 0.5, 10), LOGAM, [-3.3 + i * 2.2, 1.3, 4.1], [PI / 2, 0, 0], 1, true)]),
    bagian(kotak(2.2, 2.2, 5), tua, [0, -3.4, 1], [0, PI / 2, 0]), bagian(tabung(2.7, 3.2, 2.6, 16), BESI, [0, 0, -4], [PI / 2, 0, 0], 1, true), ...[-1, 1].map((s) => bagian(kotak(0.4, 1, 1), nyala(0xffa040, 1.8), [s * 4.3, 0, -0.6])));
  const tangan = [-1, 1].map((s) => { const t = grupBaru(g); pasang(kepal(), 'karat', t); return { t, s, tugas: 0, dari: new V(), pukul: false }; });
  const RUAS = 11, ruas = new THREE.InstancedMesh(gabung(bagian(tabung(0.86, 0.86, 1.1, 10), BESI, NOL, [PI / 2, 0, 0], 1, true), bagian(cincin(0.95, 0.26, 14, 6), KARAT, NOL, NOL, 1, true)), (rahang.children[0] as THREE.Mesh).material, RUAS * 2);
  ruas.setColorAt(0, new THREE.Color(1, 1, 1)); ruas.frustumCulled = false; ruas.castShadow = true; g.add(ruas);
  const o = new THREE.Object3D(), a = new V(), c = new V(), e = new V(), p = new V(), buka = { v: 1 };
  const ambil = (x: number, sibuk: Set<number>) => { const i = x < -1 ? 0 : x > 1 ? 1 : -1, pilih = i >= 0 ? [i, 1 - i] : [0, 1]; return pilih.find((n) => !sibuk.has(n)) ?? -1; };
  const kerja = new Map<number, number>();
  return {
    grup: g, ulang() { kerja.clear(); for (const t of tangan) { t.t.position.set(t.s * 10, 0, -150); t.t.rotation.set(0, 0, 0); t.t.scale.setScalar(0.6); t.pukul = false; } for (const q of [badan, rahang, bel, ...alis]) { q.position.copy(q.userData.asal); q.rotation.set(0, 0, 0); } badan.visible = true; },
    gambar({ d, b, dt, w, k, denyut, rehat, marah, muncul, mati, tanda }) {
      const goyang = Math.sin(k * PI), lebur = 1 - Math.exp(-dt * 11), duduk = rehat * (1 - mati);
      if (mati > 0) { // lampunya padam satu-satu. Akhirnya ada yang mematikannya
        [rahang, bel, ...alis].forEach((q, i) => rontok(q, i + 1, mati)); badan.rotation.set(mati * 0.5, 0, mati * 0.7); badan.position.set(b.x, b.y - 13 * mati * mati, -b.z);
        tangan.forEach((t, i) => { t.t.position.y -= 26 * mati * dt; t.t.position.x += t.s * 9 * dt; t.t.rotation.z += t.s * (2 + i) * dt; });
      } else {
        badan.position.set(b.x + Math.sin(k * PI / 2) * 0.9 * (1 - duduk), b.y - duduk * 3.4 + Math.abs(goyang) * 0.55 * (1 - duduk) + Math.sin(w * 1.5) * 0.3 * duduk, -b.z);
        badan.scale.set(BESAR * (1 + 0.05 * denyut * (1 - duduk)), BESAR * (1 - 0.06 * denyut * (1 - duduk) - 0.05 * duduk), BESAR);
        badan.rotation.set(jepit((b.y - d.y) * 0.02, 0.3) * (1 - duduk) + duduk * 0.34, jepit((d.x - b.x) * 0.025, 0.4), goyang * 0.09 * (1 - duduk) + duduk * 0.13 + marah * Math.sin(w * 41) * 0.012);
        rahang.position.y = -0.45 * denyut * (1 - duduk) - marah * 0.25 - duduk * 0.12; bel.rotation.z = Math.sin(w * (duduk > 0.5 ? 13 : 3)) * (duduk > 0.5 ? 0.75 : 0.12);
      }
      // Dia meringis tiap kali tinjunya turun: badannya bekerja, matanya tidak mau lihat.
      let ringis = 0; const sibuk = new Set<number>();
      if (!mati) {
        for (const id of kerja.keys()) if (!d.bahaya.some((h) => h.id === Math.floor(id / 4))) kerja.delete(id);
        for (const h of d.bahaya) { const q = k - h.t; if (h.jenis === 'tinju') ringis = Math.max(ringis, mulus(-0.5, -0.15, q) * (1 - mulus(0.3, 0.6, q))); }
        const mau: { h: Bahaya; x: number; kunci: number; q: number }[] = [];
        for (const h of d.bahaya) if (h.tampil && !h.balik) { const q = k - h.t; if (h.jenis === 'tinju' && q < h.lama + 0.3) h.xs.forEach((x, i) => mau.push({ h, x, kunci: h.id * 4 + i, q })); else if (h.jenis === 'lempar' && q < -1.7) mau.push({ h, x: h.id % 2 ? 2 : -2, kunci: h.id * 4, q }); }
        mau.sort((m, n) => n.q - m.q || m.x - n.x);
        for (const m of mau) { const i = kerja.get(m.kunci); if (i !== undefined) sibuk.add(i); }
        for (const m of mau) {
          let i = kerja.get(m.kunci); if (i === undefined) { i = ambil(m.x, sibuk); if (i < 0) continue; kerja.set(m.kunci, i); sibuk.add(i); }
          const t = tangan[i]!, u = t.t, q = m.q;
          if (m.h.jenis === 'lempar') { letakLempar(m.h, d, e); if (q > -2) e.set(m.h.xs[0]!, m.h.ys[0]!, b.z - 9 * mulus(-2, -1.85, q)); u.position.lerp(a.set(e.x, e.y + 0.6, -(e.z + 4.2)), 1 - Math.exp(-dt * 20)); u.scale.lerp(c.setScalar(0.62), lebur); u.rotation.x = campur(u.rotation.x, q > -2 ? 0.7 : -0.25, lebur); t.pukul = false; continue; }
          if (q < -0.32) { // terangkat di atas jalurnya, bergetar, lalu makin tinggi sebelum jatuh
            const siap = mulus(-0.9, -0.4, q); t.pukul = false;
            u.position.lerp(a.set(m.x + Math.sin(w * 47) * 0.16 * siap, 9.5 + siap * 3.4 + denyut * 0.7, -26 - siap * 4), lebur); u.scale.lerp(c.setScalar(0.92), lebur); u.rotation.x = campur(u.rotation.x, -0.45 - siap * 0.35, lebur); u.rotation.z *= 1 - lebur;
          } else {
            if (!t.pukul) { t.pukul = true; t.dari.copy(u.position); }
            const f = Math.min(1, (q + 0.32) / 0.32) ** 2, n = mulus(0, 0.2, q); // menyapu seluruh tinggi jalur selama berbahaya
            u.position.set(campur(t.dari.x, m.x, f), campur(t.dari.y, 1.6, f) - n * 8, campur(t.dari.z, -2.4, f)); u.scale.setScalar(campur(0.92, 1, f)); u.rotation.x = campur(-0.8, 0.25, f) + n * 0.3;
          }
        }
      }
      badan.updateMatrix();
      tangan.forEach((t, i) => {
        if (!mati && !sibuk.has(i)) { // menganggur: ikut joget, atau ditaruh di pangkuan
          t.pukul = false; const ayun = Math.sin(k * PI + (t.s > 0 ? PI : 0)); a.set(badan.position.x + t.s * campur(8.8, 4, duduk), badan.position.y - campur(0.6 - ayun * 1.5, 4.2, duduk), badan.position.z + campur(3, 6, duduk));
          t.t.position.lerp(a, 1 - Math.exp(-dt * 7)); t.t.scale.lerp(c.setScalar(0.56), lebur); t.t.rotation.x = campur(t.t.rotation.x, duduk * 0.5, lebur); t.t.rotation.z = campur(t.t.rotation.z, ayun * 0.16 * (1 - duduk) + t.s * duduk * 0.3, lebur);
        }
        // Selang lengan: melengkung dari bahu ke pergelangan.
        a.set(t.s * 3.9, -0.2, -0.4).applyMatrix4(badan.matrix); e.set(0, 0, -5.2).multiplyScalar(t.t.scale.x).applyEuler(t.t.rotation).add(t.t.position); c.lerpVectors(a, e, 0.45); c.x += t.s * 3.4; c.y -= 2.8 - a.distanceTo(e) * 0.05;
        const titik = (u: number, h: THREE.Vector3) => h.set((1 - u) ** 2 * a.x + 2 * u * (1 - u) * c.x + u * u * e.x, (1 - u) ** 2 * a.y + 2 * u * (1 - u) * c.y + u * u * e.y, (1 - u) ** 2 * a.z + 2 * u * (1 - u) * c.z + u * u * e.z);
        for (let j = 0; j < RUAS; j++) { titik(j / RUAS, p); titik((j + 1) / RUAS, o.position); const l = p.distanceTo(o.position); o.up.set(0, 1, 0.01); o.lookAt(p); o.position.lerp(p, 0.5); o.scale.set(1 + marah * 0.1, 1 + marah * 0.1, mati ? 0.001 : l * 0.96); o.updateMatrix(); ruas.setMatrixAt(i * RUAS + j, o.matrix); }
      }); ruas.instanceMatrix.needsUpdate = true;
      buka.v = campur(buka.v, mati ? 0 : Math.max(0.06, (duduk > 0.5 ? (b.marah ? 0.34 : 0.05) : 0.9) * muncul - ringis * 0.85), 1 - Math.exp(-dt * 16));
      for (const [m, s] of [[m1.u, 1], [m2.u, 0.8]] as const) { m.buka.value = Math.min(1, buka.v * (s < 1 ? 0.75 : 1)); m.miring.value = 0.2 + ringis * 0.15; m.lihat.value.set(jepit((d.x - b.x) * 0.05, 0.8), jepit((d.y - b.y) * 0.06, 0.7) - duduk * 0.5); m.warna.value.setRGB(0.35, 1, 0.2).lerp(new THREE.Color(1, 0.22, 0.05), marah); m.terang.value = (s < 1 ? 0.7 : 1.5) * muncul * (1 + denyut * 0.5) * Math.max(0, 1 - mati * 1.6) * (1 - duduk * 0.5); }
      if (!mati) alis.forEach((q, i) => { q.rotation.z = (i ? -1 : 1) * (0.2 + ringis * 0.25 - duduk * 0.1); q.position.y = q.userData.asal.y - duduk * 0.75 - ringis * 0.4 + denyut * 0.14; });
      const nadi = marah * (0.35 + 0.65 * denyut) * (mati ? 0 : 1); lampu.color.setRGB(0.12 + 5 * nadi, 0.05 + 0.35 * nadi, 0.04 + 0.2 * nadi); (antena.material as THREE.MeshBasicMaterial).color.setRGB(0.4, 1, 0.3).multiplyScalar(mati ? 0.02 : 0.4 + 2.2 * denyut);
      if (marah > 0.02 && !mati) { a.set(0, 5.9, 1.2).applyMatrix4(badan.matrix); tanda.cahaya(a.x, a.y, -a.z, 9, MERAH, nadi * 0.7); for (const s of [0, PI]) { const u = w * 5 + s; tanda.tambah(RUPA.sorot, a.x + Math.cos(u) * 11, a.y - 1, -a.z + Math.sin(u) * 3, [0, 3.6, 0], [-Math.cos(u) * 11, 1, -Math.sin(u) * 3], { w: MERAH, kuat: marah * 0.55, ciut: 0.1, r: 0 }); } }
    },
  };
}

/** Sipir Gembok: gembok raksasa bertopi petugas. Matanya di celah, lubang kuncinya mulut. */
function sipir(pasang: Pasang): Boneka {
  const r = SIPIR.radius, g = new THREE.Group(), badan = grupBaru(g); badan.scale.setScalar(BESAR);
  const baja: Kulit = { w: 0x8ba2ae, k: 0.55, l: 0.6, n: 0.16 }, gelap: Kulit = { w: 0x12181c, k: 0.9 }, emas: Kulit = { w: 0xd8a640, k: 0.4, l: 1 }, topi: Kulit = { w: 0x27406a, k: 0.85, n: 0.2 };
  const X = r * 0.98, Y = r * 0.92, s = 0.8, bentuk = new THREE.Shape(); bentuk.moveTo(-X + s, -Y); bentuk.lineTo(X - s, -Y); bentuk.quadraticCurveTo(X, -Y, X, -Y + s); bentuk.lineTo(X, Y - s); bentuk.quadraticCurveTo(X, Y, X - s, Y); bentuk.lineTo(-X + s, Y); bentuk.quadraticCurveTo(-X, Y, -X, Y - s); bentuk.lineTo(-X, -Y + s); bentuk.quadraticCurveTo(-X, -Y, -X + s, -Y);
  pasang(gabung(bagian(new THREE.ExtrudeGeometry(bentuk, { depth: 2.4, bevelSize: 0.3, bevelThickness: 0.35, bevelSegments: 2, curveSegments: 6 }), baja, [0, 0, -1.2]), bagian(kotak(5.8, 1.7, 0.5), BESI, [0, 1.35, 1.6]), bagian(kotak(5.3, 1.25, 0.3), gelap, [0, 1.35, 1.78]), bagian(cincin(1.25, 0.2, 26, 8), emas, [0, -1.35, 1.6], NOL, 1, true), bagian(kotak(X * 2 + 0.7, 0.42, 3.2), BESI, [0, -2.9, 0]), bagian(kotak(X * 2 + 0.7, 0.36, 3.2), BESI, [0, 2.95, 0]),
    ...[-1, 1].flatMap((a) => [-1, 1].map((b) => bagian(tabung(0.3, 0.3, 0.3, 10), emas, [a * 2.95, b * 2.4, 1.6], [PI / 2, 0, 0], 1, true))),
    // Rantai emas petugas di dada bawah.
    ...Array.from({ length: 9 }, (_, i) => { const u = i / 8 * 2 - 1; return bagian(cincin(0.32, 0.1, 12, 6), emas, [u * 3.1, -2.45 - (1 - u * u) * 1.2, 1.8], [i % 2 ? 1.1 : 0, 0, u * 0.6], [1.35, 0.9, 1], true); }),
    // Rumah lampu perintah di kedua bahu.
    ...[-1, 1].flatMap((a) => [bagian(kotak(0.5, 1, 0.5), BESI, [a * 3, 3.4, 0.4]), bagian(tabung(1.15, 1.15, 0.9, 20), gelap, [a * 3.1, 4.7, 0.2], [PI / 2, 0, 0], 1, true), bagian(cincin(1.12, 0.14, 22, 6), LOGAM, [a * 3.1, 4.7, 0.65], NOL, 1, true), bagian(new THREE.CylinderGeometry(1.22, 1.22, 1, 18, 1, true, 0, PI), BESI, [a * 3.1, 4.75, 1], [PI / 2, PI / 2, 0], 1, true)])), 'logam', badan);
  const gelang = grupBaru(badan, -1.75, 3, 0); pasang(gabung(bagian(cincin(1.75, 0.55, 22, 12, PI), LOGAM, [1.75, 1.6, 0], NOL, 1, true), ...[0, 3.5].map((x) => bagian(tabung(0.55, 0.55, 2.6, 14), LOGAM, [x, 0.4, 0], NOL, 1, true))), 'logam', gelang);
  const pet = grupBaru(gelang, 1.75, 3.75, 0.1); pasang(gabung(bagian(bubut([[0, 1.45], [0.5, 1.55], [0.9, 2.15], [1.2, 1.9], [1.35, 0.3]], 20).rotateX(-PI / 2), topi, NOL, NOL, [1, 1, 0.9], true), bagian(tabung(1.52, 1.52, 0.3, 20), emas, [0, 0.2, 0], NOL, [1, 1, 0.9], true), bagian(new THREE.CylinderGeometry(1.75, 1.95, 0.12, 18, 1, false, -PI / 2, PI), gelap, [0, 0.02, 0.5], [0.22, 0, 0]), bagian(bola(0.36, 8), nyala(0xffd070, 1.6), [0, 0.75, 1.75], NOL, [1, 1, 0.5])), 'polos', pet);
  const alis = [-1, 1].map((a) => { const q = grupBaru(badan, a * 1.35, 2.25, 1.95); pasang(bagian(kotak(2.4, 0.6, 0.5), { w: 0xb4c6ce, k: 0.5, l: 0.5, n: 0.3 }), 'logam', q); return q; });
  const mt = [-1, 1].map((a) => { const m = mata(0.9, 0xff6a28, 0x5c6c74, a); m.m.position.set(a * 1.35, 1.35, 1.97); badan.add(m.m); return m; });
  const mulut = new THREE.MeshBasicMaterial(), lubang = new THREE.Mesh(new THREE.ShapeGeometry((() => { const q = new THREE.Shape(); q.absarc(0, 0.25, 0.55, -PI * 0.3, PI * 1.3, false); q.lineTo(-0.62, -1); q.lineTo(0.62, -1); return q; })()), mulut); lubang.position.set(0, -1.3, 1.72); badan.add(lubang);
  const lampu = [MERAH, HIJAU].map((_, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 26), new THREE.MeshBasicMaterial()); m.position.set(i ? 3.1 : -3.1, 4.7, 0.7); badan.add(m); return m; });
  // Meja, tumpukan berkas, dan stempelnya. Naik ke depan cuma waktu dia sibuk mengecap.
  const meja = grupBaru(g), cap = grupBaru(meja), kayu: Kulit = { w: 0x8a5632, k: 0.8, n: 0.12 }, kertas: Kulit = { w: 0xf2ead6, k: 0.95, n: 0.22 };
  pasang(gabung(bagian(kotak(12, 0.7, 5), kayu), ...[-5, 5].map((x) => bagian(kotak(0.8, 6, 4), kayu, [x, -3.2, 0])), ...Array.from({ length: 9 }, (_, i) => bagian(kotak(3, 0.16, 3.4), kertas, [-4 + Math.sin(i * 5) * 0.2, 0.5 + i * 0.22, 0], [0, Math.sin(i * 3) * 0.12, 0])), ...Array.from({ length: 4 }, (_, i) => bagian(kotak(3, 0.16, 3.4), kertas, [4 + Math.sin(i * 7) * 0.2, 0.5 + i * 0.22, 0], [0, Math.sin(i * 4) * 0.15, 0])), bagian(kotak(3.6, 0.14, 3.6), kertas, [0, 0.45, 0]), bagian(tabung(1.15, 1.15, 0.06, 22), nyala(0xff3a20, 0.9), [0, 0.56, 0.2])), 'polos', meja);
  pasang(gabung(bagian(tabung(1.7, 1.8, 0.9, 20), kayu, [0, 0.45, 0]), bagian(tabung(1.75, 1.75, 0.25, 20), nyala(0xff3a20, 0.8), [0, 0, 0]), bagian(bubut([[0.9, 0.9], [1.6, 0.5], [3, 0.55], [3.6, 1.1], [4.4, 1], [4.8, 0.3]], 18).rotateX(-PI / 2), { w: 0xb8642e, k: 0.5, n: 0.15 }, NOL, NOL, 1, true)), 'polos', cap);
  const lembar = new THREE.InstancedMesh(bagian(kotak(2.6, 0.08, 3), kertas), (cap.children[0] as THREE.Mesh).material, 6), kunci = new THREE.InstancedMesh(gabung(bagian(cincin(1.05, 0.32, 20, 8), emas, [0, 2.3, 0], NOL, 1, true), bagian(tabung(0.3, 0.3, 4.2, 10), emas, [0, -0.6, 0], NOL, 1, true), bagian(kotak(1.1, 0.42, 0.34), nyala(0xffb050, 1.4), [0.55, -1.7, 0]), bagian(kotak(0.85, 0.42, 0.34), nyala(0xffb050, 1.4), [0.45, -2.45, 0])), (badan.children[0] as THREE.Mesh).material, 6);
  for (const q of [lembar, kunci]) { q.setColorAt(0, new THREE.Color(1, 1, 1)); q.frustumCulled = false; q.castShadow = true; g.add(q); }
  const o = new THREE.Object3D(), a = new V(), c = new V(), putar = new THREE.Euler(), arah = new THREE.Quaternion(), arah2 = new THREE.Quaternion(); let bukaan = 1, sudut = 0;
  return {
    grup: g, ulang() { sudut = 0; for (const q of [badan, gelang, pet, meja, cap, ...alis]) { q.position.copy(q.userData.asal); q.rotation.set(0, 0, 0); } },
    gambar({ d, b, dt, w, k, denyut, rehat, marah, muncul, mati, tanda, tenang }) {
      const p = d.perintah, laku = !!p && p.sisa <= 0, beku = laku && p!.jenis === 'diam' ? 0 : 1, riang = laku && p!.jenis === 'jalan' ? 1.8 : 1, goyang = Math.sin(k * PI) * beku * (1 - rehat), f = ((k % 1) + 1) % 1; // waktu DIAM dia sendiri ikut membeku
      sudut += dt * (0.5 + 0.5 * riang) * beku * (1 + marah) * (1 - rehat * 0.7);
      if (mati > 0) { [gelang, pet, ...alis].forEach((q, i) => rontok(q, i + 2, mati)); badan.position.set(b.x, b.y + 3 * mati - 15 * mati * mati, -b.z); badan.rotation.set(mati * 0.4, mati * 0.6, -mati * 1.1); }
      else {
        badan.position.set(b.x + Math.sin(k * PI / 2) * 0.6 * beku * (1 - rehat), b.y + Math.abs(goyang) * 0.7 * riang + rehat * 1.2 - rehat * mulus(0.25, 0, f) * 0.5, -b.z); badan.scale.set(BESAR * (1 + 0.035 * denyut * beku), BESAR * (1 - 0.05 * denyut * beku), BESAR);
        badan.rotation.set(jepit((b.y - d.y) * 0.02, 0.3) * (1 - rehat) + rehat * 0.2, jepit((d.x - b.x) * 0.02, 0.35) * (1 - rehat), goyang * 0.07 * riang + marah * Math.sin(w * 37) * 0.01);
        // Gelangnya terbuka berarti dia lengah. Selain itu terkancing dan menghentak tiap ketukan.
        gelang.position.y = 3 + rehat * 1.1 + denyut * 0.28 * beku * (1 - rehat); gelang.rotation.y = rehat * 0.75; pet.rotation.z = Math.sin(w * 2) * 0.03 + marah * 0.28 + rehat * 0.16; pet.position.y = 3.75 + denyut * 0.35 * beku;
      }
      bukaan = campur(bukaan, mati ? 0 : (rehat > 0.5 ? 0.2 : laku ? 1 : 0.62) * muncul, 1 - Math.exp(-dt * 14));
      mt.forEach((m) => { m.u.buka.value = bukaan; m.u.miring.value = campur(-0.32, 0.05, rehat); m.u.lihat.value.set(jepit((d.x - b.x) * 0.05, 0.8) * (1 - rehat), campur(jepit((d.y - b.y) * 0.05, 0.6), -0.9, rehat)); m.u.warna.value.setRGB(1, 0.36, 0.08).lerp(new THREE.Color(1, 0.05, 0.03), marah); m.u.terang.value = 1.7 * muncul * (1 + denyut * 0.4) * Math.max(0, 1 - mati * 2); });
      if (!mati) alis.forEach((q, i) => { q.rotation.z = (i ? 1 : -1) * campur(0.3, 0.05, rehat); q.position.y = 2.25 - (laku ? 0 : 0.22) - rehat * 0.1; });
      mulut.color.setRGB(1, 0.3, 0.06).multiplyScalar(mati ? 0.01 : (0.12 + 0.9 * denyut * (1 - rehat)) * (1 + marah));
      // Lampu perintah: berkedip menghitung, lalu menyala penuh selama berlaku.
      lampu.forEach((m, i) => { const ini = p && (p.jenis === 'jalan') === !!i, n = !ini || mati ? 0.03 : laku ? 1 : tenang ? 0.4 : 0.12 + 0.7 * denyut; (m.material as THREE.MeshBasicMaterial).color.set(i ? HIJAU : MERAH).multiplyScalar(n * 3.4); if (ini && !mati) { m.updateWorldMatrix(true, false); a.setFromMatrixPosition(m.matrixWorld); tanda.cahaya(a.x, a.y, -a.z - 0.5, 9 + 5 * n, i ? HIJAU : MERAH, n); } });
      // Kunci-kunci mengitarinya, lalu terbang jadi pemancar laser.
      for (let i = 0; i < 6; i++) {
        const u = sudut + i * PI / 3; o.position.set(badan.position.x + Math.cos(u) * 8.6, badan.position.y + 0.8 + Math.sin(u) * 6.8, badan.position.z + 1); arah.setFromEuler(putar.set(0, 0, u + PI / 2)); let ukuran = 0.8, siap = 0;
        for (const h of d.bahaya) if (h.jenis === 'laser' && h.tampil && !mati) { const n = i - h.id % 2 * 3; if (n < 0 || n >= h.xs.length + h.ys.length) continue; siap = letakPemancar(h, n, d, a); if (siap <= 0) continue; const q = k - h.t; o.position.lerp(c.set(a.x, a.y, -a.z), siap); arah.slerp(arah2.setFromEuler(putar.set(-1.15 + (q > 0 ? 0.3 * mulus(0.5, 0, q) : 0), 0, n < h.xs.length ? 0 : n % 2 ? -0.5 : 0.5)), siap); ukuran = 0.8 + 0.3 * siap; tanda.cahaya(o.position.x, o.position.y - 1.6, -o.position.z - 2.4, 2 + 2.4 * mulus(-1.2, 0, q) + (q > 0 ? 3 : 0), MERAH, siap * (0.5 + mulus(-h.aba, 0, q))); break; }
        if (mati) { o.position.x += Math.cos(u) * 22 * mati; o.position.y += Math.sin(u) * 16 * mati - 20 * mati * mati; arah.setFromEuler(putar.set(mati * 6, u, mati * 9)); }
        o.quaternion.copy(arah); o.scale.setScalar(ukuran * muncul); o.updateMatrix(); kunci.setMatrixAt(i, o.matrix);
      } kunci.instanceMatrix.needsUpdate = true;
      // Tok! Satu berkas tiap ketukan.
      const kerja = rehat * (mati ? 0 : 1); meja.visible = lembar.visible = kerja > 0.01; meja.position.set(b.x, b.y - 5.6 - (1 - kerja) * 16, -b.z + 6.5); cap.position.y = 0.75 + 4.6 * mulus(0.12, 0.55, f) * (1 - mulus(0.8, 1, f)); cap.rotation.z = Math.sin(k * PI) * 0.12 * mulus(0.1, 0.4, f);
      for (let i = 0; i < 6; i++) { const u = ((k + i) % 6 + 6) % 6 / 3, s2 = Math.floor((k + i) / 6) * 3 + i; if (u > 1) o.scale.setScalar(0.001); else o.scale.setScalar(kerja); o.position.set(meja.position.x + (i % 2 ? 1 : -1) * (1.5 + u * 9), meja.position.y + 1 + Math.sin(u * PI) * 5 - u * 5, meja.position.z + 1 + u * 3); o.rotation.set(u * 5 + s2, u * 3, Math.sin(u * 7) * 0.8); o.updateMatrix(); lembar.setMatrixAt(i, o.matrix); } lembar.instanceMatrix.needsUpdate = true;
    },
  };
}

/** Purnama: bulan tua bermata satu. Dia menahan diri, jadi geraknya lambat dan berat. */
function purnama(pasang: Pasang): Boneka {
  const r = PURNAMA.radius, g = new THREE.Group(), badan = grupBaru(g); badan.scale.setScalar(BESAR); const ac = buatAcak(7), v = new V();
  const kawah = Array.from({ length: 46 }, () => ({ d: new V(ac() * 2 - 1, ac() * 2 - 1, ac() * 2 - 1).normalize(), r: 0.08 + ac() ** 3 * 0.34 }));
  const tinggi = (n: THREE.Vector3) => { let t = 0; for (const k of kawah) { const x = Math.acos(Math.min(1, n.dot(k.d))) / k.r; if (x < 1.35) t += (x < 1 ? (x * x - 1) * 0.55 + 0.18 : 0.18 * (1 - (x - 1) / 0.35)) * k.r; } const m = Math.acos(Math.min(1, n.z)); if (m < 0.75) t = Math.min(t, 0) * mulus(0.4, 0.75, m) - 0.12 * mulus(0.72, 0.5, m); return r * (1 + t * 0.34); };
  const geo = mergeVertices(new THREE.IcosahedronGeometry(r, 24).deleteAttribute('uv').deleteAttribute('normal')), p = geo.attributes.position!; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); v.multiplyScalar(tinggi(v)); p.setXYZ(i, v.x, v.y, v.z); } geo.computeVertexNormals();
  pasang(gabung(bagian(geo, { w: 0xe2d6ba, k: 0.95, n: 0.07 }, NOL, NOL, 1, true)), 'batu', badan);
  // Retakan menjalar dari matanya. Gelap di awal, menyala di fase dua.
  const retak = new THREE.MeshBasicMaterial({ color: 0x100c08 }), garis = Array.from({ length: 13 }, (_, i) => { const u0 = i / 13 * PI * 2 + ac() * 0.4, n = 6 + Math.floor(ac() * 5), t = Array.from({ length: n }, (_, j) => { const m = 0.62 + j / n * (0.7 + (i % 3) * 0.45), u = u0 + (ac() - 0.5) * 0.42; v.set(Math.cos(u) * Math.sin(m), Math.sin(u) * Math.sin(m), Math.cos(m)); return v.clone().multiplyScalar(tinggi(v) * 1.004); }); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(t, false, 'catmullrom', 0.2), n * 5, 0.05 + ac() * 0.06, 4); });
  badan.add(new THREE.Mesh(gabung(...garis.map((q) => bagian(q, nyala(0xffffff, 0)))), retak));
  pasang(gabung(bagian(cincin(3.45, 0.42, 44, 10), LOGAM, [0, 0, r * 0.95], NOL, 1, true), bagian(cincin(3.95, 0.16, 44, 6), nyala(0xffd890, 1.4), [0, 0, r * 0.88], NOL, 1, true), ...Array.from({ length: 12 }, (_, i) => bagian(kotak(0.55, 1, 0.6), BESI, [Math.cos(i * PI / 6) * 3.95, Math.sin(i * PI / 6) * 3.95, r * 0.8], [0, 0, i * PI / 6 + PI / 2]))), 'logam', badan);
  const alis = [-1, 1].map((s) => { const a = grupBaru(badan, s * 1.75, 3.9, r * 0.9); pasang(bagian(batu(1, 210 + s, 0.45, 2, [2.3, 0.62, 0.8]), { w: 0xcfc2a4, k: 0.95 }), 'batu', a); return a; });
  const m = mata(3.2, 0x7ff0c4, 0xa89a7e); m.m.position.z = r * 0.97; badan.add(m.m);
  const ring = ([[1.5, 22, 0.3], [1.9, 15, -0.5]] as const).map(([jari, n, miring], i) => { const c = grupBaru(badan), dalam = new THREE.Group(); c.add(dalam); c.userData.miring = PI / 2 - miring;
    pasang(gabung(...Array.from({ length: n }, (_, j) => { const u = j / n * PI * 2; return bagian(batu(r * (0.07 + ac() * 0.09), 100 + j + i * 40, 0.5, 1, [1.5, 1, 0.8]), { w: 0xb8aa8c, k: 0.95 }, [Math.cos(u) * r * jari, Math.sin(u) * r * jari, (ac() - 0.5) * r * 0.16], [ac() * 6, ac() * 6, u]); })), 'batu', dalam); pasang(bagian(cincin(r * jari, r * 0.014, 80, 5), nyala(0xffe2a8, 1.6), NOL, NOL, 1, true), 'logam', dalam); return { c, dalam, jari }; });
  let buka = 1, mundur = 0, hadap = 0, sisi = 0, biru = 0;
  return {
    grup: g, ulang() { mundur = hadap = sisi = biru = 0; for (const q of ring) { q.c.position.set(0, 0, 0); q.c.scale.setScalar(1); q.c.rotation.set(q.c.userData.miring, 0, 0); } for (const q of alis) { q.position.copy(q.userData.asal); q.rotation.set(0, 0, 0); } badan.rotation.set(0, 0, 0); },
    gambar({ d, b, dt, w, k, denyut, rehat, marah, muncul, mati, tanda }) {
      let lepas = 0, air = 0, mau = 0;
      for (const h of d.bahaya) { const q = k - h.t; if (!h.tampil || q > 0.6) continue; if (h.jenis === 'cincin') lepas = Math.max(lepas, mulus(-h.aba, -h.aba + 0.8, q) * (1 - mulus(-0.4, 0.5, q))); if (h.jenis === 'pasang') { air = Math.max(air, mulus(-h.aba, 0, q)); mau = h.sisi === 'kiri' ? 1 : h.sisi === 'kanan' ? -1 : h.sisi === 'atas' ? 0.5 : -0.5; } }
      const pelan = 1 - Math.exp(-dt * 4); hadap += (lepas - hadap) * pelan; sisi += (mau * air - sisi) * pelan; biru += (air - biru) * pelan; mundur += (rehat - mundur) * (1 - Math.exp(-dt * 2.4));
      const goyang = Math.sin(k * PI * 2 / 3) * (1 - mundur); // waltz: satu ayunan tiap bar
      badan.position.set(b.x + goyang * 0.8, b.y + Math.sin(w * 0.9) * 0.4 + denyut * 0.25 * (1 - mundur) - mundur * 1.5 - mati * mati * 7, -b.z - mundur * 5 - mati * 6);
      badan.scale.setScalar(BESAR * (1 + 0.015 * denyut * (1 - mundur))); badan.rotation.set(jepit((b.y - d.y) * 0.022, 0.32) * (1 - mundur) + mundur * 0.3, jepit((d.x - b.x) * 0.024, 0.45) * (1 - mundur), goyang * 0.05 + sisi * 0.35 + (mati ? Math.sin(mati * 30) * 0.03 : 0));
      ring.forEach((q, i) => {
        const s = i ? -1 : 1, deras = (0.35 + marah * 0.8 + hadap * 2.6 + (d.dorong[0] || d.dorong[1] ? 1.4 : 0)) * (1 - mundur * 0.85);
        q.dalam.rotation.z += s * deras * dt; if (mati) { rontok(q.c, i + 3, mati * 0.8); q.c.scale.setScalar(1 + mati * 0.6); return; }
        // Cincinnya menghadap pemain sebelum yang besar dilepas, dan memiring ke arah air yang dipanggilnya.
        q.c.rotation.x = campur(q.c.userData.miring + Math.sin(w * 0.5 + i) * 0.08, 0, i ? hadap * 0.4 : hadap); q.c.rotation.y = sisi * 0.9; q.c.scale.setScalar(1 + (i ? 0.1 : 0.28) * hadap - mundur * 0.12);
      });
      buka = campur(buka, mati ? 0 : (rehat > 0.5 ? 0 : 0.72 + marah * 0.16 + hadap * 0.1) * muncul, 1 - Math.exp(-dt * (rehat > 0.5 ? 4 : 7)));
      m.u.buka.value = buka; m.u.sisi.value = 1; m.u.miring.value = 0; m.u.lihat.value.set(jepit((d.x - b.x) * 0.05, 0.85), jepit((d.y - b.y) * 0.06, 0.75)); // ke mana pun pemain pergi, dia tahu
      m.u.warna.value.setRGB(0.24, 0.95, 0.62).lerp(JINGGA, marah).lerp(BIRU, biru * 0.7); m.u.terang.value = (1.2 + 0.7 * denyut + hadap) * muncul * (1 - mundur * 0.6) * Math.max(0, 1 - mati);
      if (!mati) alis.forEach((q, i) => { q.rotation.z = (i ? -1 : 1) * (0.3 + mundur * 0.12); q.position.y = 3.9 - mundur * 0.35 + denyut * 0.1; });
      const nyalaRetak = marah * (0.35 + 0.75 * denyut) * (1 - mundur * 0.6) + (mati ? 2 * (1 - mati * 0.6) : 0); retak.color.setRGB(0.05 + 4.6 * nyalaRetak, 0.04 + 1.7 * nyalaRetak, 0.03 + 0.4 * nyalaRetak);
      const q = badan.position; tanda.cahaya(q.x, q.y, -q.z + 7, 24, marah > 0.5 ? 0xffa040 : biru > 0.4 ? 0x6fa0ff : 0xffe2a8, (0.13 + 0.07 * denyut) * (1 - mundur * 0.7) * muncul); // cahayanya sendiri di belakang badannya
    },
  };
}

export class Bos3D {
  readonly grup = new THREE.Group(); readonly #boneka: Record<string, Boneka>; readonly #bahan = new Map<Boneka, BahanPbr[]>(); readonly #tanda = new Tanda(); readonly #tenang = matchMedia('(prefers-reduced-motion: reduce)');
  #kini: Boneka | null = null; #bos: Bos | null = null; #waktu = 0; #kedip = 0; #rehat = 0; #marah = 0; #mati = 0;
  constructor(pabrik: PabrikBahan) {
    // Bahannya sendiri untuk tiap boss, supaya kedipnya tidak menular.
    const rakit = (buat: (p: Pasang) => Boneka) => {
      const milik = new Map<string, BahanPbr>(), pasang: Pasang = (geo, t, induk) => { let m = milik.get(t); if (!m) milik.set(t, m = pabrik.buat({ tekstur: t, skala: 0.13, lekuk: 1.3 })); const j = new THREE.Mesh(geo, m); j.castShadow = j.receiveShadow = true; j.frustumCulled = false; induk.add(j); return j; };
      const b = buat(pasang); this.#bahan.set(b, [...milik.values()]); b.grup.visible = false; this.grup.add(b.grup); return b;
    };
    this.#boneka = { panen: rakit(panen), sipir: rakit(sipir), purnama: rakit(purnama) }; this.grup.add(this.#tanda.mesh);
  }
  /** Boss kena tembak: badannya berkedip. */
  kena(kritis: boolean) { this.#kedip = kritis ? 1 : 0.5; }
  gambar(d: Dunia | null, dt: number) {
    const b = d?.bos ?? (d?.hasil === 'menang' ? this.#bos : null), n = b ? this.#boneka[b.def.id]! : null;
    if (n !== this.#kini) { if (this.#kini) this.#kini.grup.visible = false; this.#kini = n; if (n) { n.grup.visible = true; n.ulang(); } this.#rehat = this.#marah = this.#mati = 0; }
    this.#bos = b; this.#tanda.mulai(0);
    if (d && b && n) {
      const h = 1 - Math.exp(-dt * 6), k = d.ketuk, denyut = Math.exp(-(((k % 1) + 1) % 1) * 3.4);
      this.#waktu += dt; this.#kedip = Math.max(0, this.#kedip - dt * 7); this.#rehat += ((b.keadaan === 'rehat' ? 1 : 0) - this.#rehat) * h; this.#marah += ((b.marah ? 1 : 0) - this.#marah) * h * 0.6; if (!d.bos) this.#mati += dt;
      n.gambar({ d, b, dt, w: this.#waktu, k, denyut, rehat: this.#rehat, marah: this.#marah, muncul: b.keadaan === 'datang' ? mulus(1.6, 0.3, b.t) : 1, mati: this.#mati, tanda: this.#tanda, tenang: this.#tenang.matches });
      for (const m of this.#bahan.get(n)!) m.userData.kilat.value.setRGB(this.#kedip * 0.5 + this.#marah * 0.05, this.#kedip * 0.4, this.#kedip * 0.3);
    }
    this.#tanda.selesai();
  }
}
