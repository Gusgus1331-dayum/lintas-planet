// Semua serangan dan kejadian berketukan di Dunia.bahaya. Letaknya dihitung src/aturan/bahaya.ts, jadi yang terlihat selalu sama dengan yang kena.
import * as THREE from 'three';
import { BATAS_PASANG, SIFAT, bahayaMars, sudutLengan, xPintu, zJalan } from '../aturan/bahaya.ts';
import type { Bahaya, JenisMars } from '../aturan/bahaya.ts';
import { LAJU_MAJU } from '../aturan/simulasi.ts';
import { BATAS } from '../aturan/tetap.ts';
import type { Dunia, Kejadian } from '../aturan/simulasi.ts';
import type { IdTempat } from '../data/tipe.ts';
import { bahanSendiri, bersama } from './bahan.ts';
import type { OpsiBahan, PabrikBahan } from './bahan.ts';
import { letakLempar, letakPemancar } from './bos3d.ts';
import { Kumpulan } from './instan.ts';
import { BENTUK_BAHAYA, gambarBahaya, mendaratMars, tiapBahaya } from './mars/bahaya.ts';
import type { AlatBahaya, Ini } from './mars/bahaya.ts';
import { BENDA, BESI, KARAT, LOGAM, bagian, batu, bola, cincin, gabung, kerucut, kotak, nyala, tabung } from './model.ts';
import type { Kulit } from './model.ts';
import { Partikel } from './partikel.ts';
import { HIJAU, MERAH, RUPA, Tanda, mulus } from './tanda.ts';
import { TEMPAT } from './tempat.ts';

const NOL = [0, 0, 0] as const, PI = Math.PI, TAU = PI * 2;
/** Semua digambar: bendanya sedikit dan besar-besar, jadi tidak perlu disaring. */
const SEMUA = { intersectsSphere: () => true } as unknown as THREE.Frustum;
/** Kereta melaju lebih cepat dari jalan. Ujung depannya tetap di kapal tepat di ketukannya. */
const LAJU_KERETA = 72;
const GERBONG = 17, POHON = 84;
type Benda = 'rongsok' | 'cincin' | 'baja' | 'gapura' | 'loko' | 'gerbong' | 'pohon' | 'lengan' | 'mercusuar' | 'pemancar';

/** `isi`: cahaya dari arah kamera, supaya bendanya tidak tinggal siluet gelap waktu membelakangi matahari. */
const BENTUK: Record<Benda, [maks: number, bahan: OpsiBahan, buat: () => THREE.BufferGeometry]> = {
  rongsok: [8, { isi: 0.3, tekstur: 'karat', skala: 0.4, kalikan: true }, () => gabung(bagian(batu(1.75, 301, 0.7, 2), { w: 0x9a6a48, k: 0.9, l: 0.4 }), bagian(cincin(1.75, 0.34, 20, 8), { w: 0x2a2c2e, k: 0.9 }, [0.3, 0.2, 0], [0.5, 0.4, 0], 1, true), bagian(tabung(0.42, 0.42, 4.6, 10), BESI, [0, 0, 0], [0.4, 0, 1.1], 1, true), bagian(kotak(2.6, 1.5, 0.3), { w: 0xc8912c, k: 0.7, l: 0.4 }, [-0.5, 0.9, 1.2], [0.5, 0.3, 0.6]), bagian(kotak(1, 2.4, 0.3), KARAT, [1.3, -0.8, 1], [0.2, 0.9, 0.2]), ...Array.from({ length: 8 }, (_, i) => bagian(kotak(0.5, 0.5, 0.5), LOGAM, [Math.cos(i * PI / 4) * 1.15 - 0.9, Math.sin(i * PI / 4) * 1.15 - 0.9, 1.1])), bagian(bola(0.5, 8), nyala(0xffa050, 2.4), [0.8, 0.6, 1.5]))],
  cincin: [4, { tekstur: 'batu', skala: 0.3, logam: 0, lekuk: 1.5 }, () => gabung(bagian(cincin(1.1, 0.045, 64, 8), { w: 0xc4b594, k: 0.95 }, NOL, NOL, 1, true), bagian(cincin(1.03, 0.012, 64, 5), nyala(0xffe2a8, 3), NOL, NOL, 1, true), ...Array.from({ length: 26 }, (_, i) => { const u = i / 26 * TAU; return bagian(batu(0.07 + (i * 7 % 5) * 0.018, 400 + i, 0.5, 1, [1.6, 1, 1]), { w: 0xcdbf9e, k: 0.95 }, [Math.cos(u) * 1.13, Math.sin(u) * 1.13, (i % 3 - 1) * 0.05], [i, i * 2, u + PI / 2]); }))],
  baja: [3, { isi: 0.3, tekstur: 'logam', skala: 0.09, lekuk: 1.3 }, () => dinding({ w: 0x5d6a70, k: 0.7, l: 0.8 }, 1.6, (g) => { for (let i = 0; i < 12; i++) { const u = i * PI / 6 + PI / 12; g.push(bagian(kotak(17, 1, 0.9), { w: 0x343e43, k: 0.8, l: 0.8 }, [Math.cos(u) * 15.6, Math.sin(u) * 15.6, 1.1], [0, 0, u])); } g.push(bagian(cincin(5.9, 0.75, 48, 4), { w: 0x2a3338, k: 0.7, l: 0.9 }, [0, 0, 0.9], NOL, 1)); for (let i = 0; i < 16; i++) { const u = i * PI / 8; g.push(bagian(kotak(1.5, 1.1, 0.5), i % 2 ? { w: 0xe0a92c, k: 0.7, l: 0.2 } : { w: 0x1a1d1f, k: 0.8 }, [Math.cos(u) * 5.9, Math.sin(u) * 5.9, 1.6], [0, 0, u + PI / 2])); } })],
  gapura: [3, { isi: 0.3, tekstur: 'batu', skala: 0.05, logam: 0, lekuk: 1.8 }, () => dinding({ w: 0x6f6e72, k: 1 }, 3, (g) => { for (let j = 0; j < 7; j++) for (let i = -13; i <= 13; i++) { const x = i * 14 + j % 2 * 7, y = j * 8 - 15; if (Math.hypot(x, y) > 14) g.push(bagian(kotak(13.4, 7.4, 1.4 + (i * 7 + j * 5 + 90) % 4 * 0.5), { w: [0x86868c, 0x7b7a80, 0x918f90, 0x807d7c][(i * 3 + j * 7 + 78) % 4]!, k: 1 }, [x, y, 1.7])); } for (let i = 0; i < 18; i++) { const u = i * TAU / 18, t = 1 + (i * 5 % 3) * 0.18; g.push(bagian(kotak(2.05 * t, 1.75, 2.2), { w: i % 2 ? 0xb9b4a8 : 0xa29d92, k: 1 }, [Math.cos(u) * 6.1, Math.sin(u) * 6.1, 1.5], [0, 0, u])); } for (let i = 0; i < 26; i++) g.push(bagian(batu(2.4 + i % 4, 500 + i, 0.6, 1, [1.3, 1, 0.5]), { w: 0x8b8a8e, k: 1 }, [((i * 37) % 53 - 26) * 2, (i * 29 % 41 - 20) + (Math.abs((i * 37) % 53 - 26) < 6 ? (i % 2 ? 17 : -17) : 0), 2.6], [i, i * 2, i])); }, 190)],
  loko: [2, { isi: 0.3, tekstur: 'karat', skala: 0.16 }, () => { const hijau: Kulit = { w: 0x35505a, k: 0.7, l: 0.5 }, emas: Kulit = { w: 0xe0a92c, k: 0.7, l: 0.3 }, hitam: Kulit = { w: 0x121416, k: 0.9 }; return gabung(...rangka(), bagian(kotak(6.2, 11, 15.5), hijau, [0, -3.5, -8.2]), bagian(tabung(3, 3, 14, 22), hijau, [0, 2.4, -7.2], [PI / 2, 0, 0], 1, true), bagian(kotak(6.7, 8, 5), hijau, [0, 5.4, -13]), bagian(kotak(7.2, 0.7, 6), KARAT, [0, 9.7, -13]), ...[-1.6, 1.6].map((x) => bagian(kotak(2.1, 2.6, 0.2), nyala(0xffc060, 1.3), [x, 6.6, -10.4])),
    bagian(tabung(0.9, 0.7, 5.4, 12), hitam, [0, 7.2, -3.4]), bagian(tabung(1.35, 0.9, 1.2, 12), hitam, [0, 10.2, -3.4]), bagian(tabung(2.5, 2.7, 0.8, 24), hitam, [0, 2.4, 0], [PI / 2, 0, 0], 1, true), bagian(cincin(1.75, 0.3, 24, 8), LOGAM, [0, 2.4, 0.4], NOL, 1, true), bagian(tabung(1.6, 1.6, 0.3, 24), nyala(0xfff0c0, 7), [0, 2.4, 0.4], [PI / 2, 0, 0], 1, true), bagian(kotak(6.8, 1.5, 0.9), emas, [0, -2.6, -0.1]), ...[-2, -1, 0, 1, 2].map((i) => bagian(kotak(0.65, 1.7, 0.95), hitam, [i * 1.35, -2.6, -0.08], [0, 0, 0.6])), ...[-1, 1].map((s) => bagian(bola(0.55, 10), nyala(0xff3a20, 6), [s * 2.5, -4.6, -0.1])), bagian(new THREE.CylinderGeometry(0.6, 4.2, 6, 4, 1).rotateY(PI / 4), KARAT, [0, -9.4, -1.6], NOL, [0.95, 1, 0.8])); }],
  gerbong: [18, { isi: 0.3, tekstur: 'karat', skala: 0.16 }, () => { const bak: Kulit = { w: 0x8a4428, k: 0.9, l: 0.5 }, bijih: Kulit = { w: 0x4a4038, k: 1 }; return gabung(...rangka(), bagian(kotak(6.6, 8.4, 15.4), bak, [0, -5, -8.2]), ...[-6.2, -2.1, 2.1, 6.2].map((z) => bagian(kotak(6.95, 8.8, 0.6), BESI, [0, -5, z - 8.2])), ...Array.from({ length: 9 }, (_, i) => bagian(batu(2.5, 600 + i, 0.7, 1, [1.1, 1, 1.1]), bijih, [(i % 3 - 1) * 1.3, -0.4 + i % 2 * 1.2, -2.4 - i * 1.5], [i, i, 0])), ...Array.from({ length: 5 }, (_, i) => bagian(batu(0.8, 640 + i, 0.6, 1), nyala(0x5affa0, 1.3), [(i % 3 - 1) * 1.9, 1.7, -3 - i * 2.6])),
    // Kerangka tinggi di atas muatannya, supaya jelas tidak bisa dilewati dari atas.
    ...[-3, 3].flatMap((x) => [-1.6, -8.2, -14.8].map((z) => bagian(tabung(0.24, 0.24, 11, 7), BESI, [x, 4.6, z]))), ...[2.6, 6.4, 10].flatMap((y) => [bagian(kotak(0.4, 0.4, 14), BESI, [-3, y, -8.2]), bagian(kotak(0.4, 0.4, 14), BESI, [3, y, -8.2])]), bagian(kotak(6.8, 0.5, 14.4), bak, [0, 10.3, -8.2]), ...[-1, 1].map((s) => bagian(bola(0.34, 8), nyala(0xff5a30, 5), [s * 3.3, 6.4, -1.4]))); }],
  // Rebah di sepanjang jalan. Pangkalnya di titik nol, pucuknya mengarah ke pemain.
  pohon: [3, { isi: 0.3, tekstur: 'tanah', skala: 0.16, logam: 0, lekuk: 1.8 }, () => { const kulit: Kulit = { w: 0x6b4c32, k: 1 }, daun = [0x4d7a30, 0x5f8f38, 0x3e6529]; return gabung(bagian(new THREE.CylinderGeometry(2.6, 3.4, POHON, 16, 12), kulit, [0, -2.5, POHON / 2], [PI / 2, 0, 0], [1, 1, 2.1], true), ...Array.from({ length: 13 }, (_, i) => { const z = 5 + i * 6.2, s = i % 2 ? 1 : -1; return gabung(bagian(tabung(0.42, 0.95, 11, 8), kulit, [s * 1.1, 6.4, z], [0.25, 0, s * -0.12]), bagian(batu(2.6, 700 + i, 0.5, 1, [1.05, 1, 1.3]), { w: daun[i % 3]!, k: 1 }, [s * 0.6, 9.6 + i % 2, z + 1.2]), bagian(batu(1.9, 720 + i, 0.5, 1, [1.1, 0.9, 1.4]), { w: daun[(i + 1) % 3]!, k: 1 }, [s * -1.1, 5.6, z - 1.6])); }), ...Array.from({ length: 9 }, (_, i) => { const u = i / 9 * TAU; return bagian(kerucut(0.9, 8, 6), kulit, [Math.cos(u) * 2.4, -2 + Math.sin(u) * 6, -2.4], [-PI / 2 + Math.sin(u) * 0.7, 0, -Math.cos(u) * 0.7]); })); }],
  lengan: [3, { isi: 0.3, tekstur: 'logam', skala: 0.2, lekuk: 1 }, () => { const emas: Kulit = { w: 0xc9a24a, k: 0.45, l: 0.9 }, sel: Kulit = { w: 0x1f4478, k: 0.28, l: 0.6 }; return gabung(bagian(kotak(6, 5.4, 5), emas), bagian(new THREE.SphereGeometry(2.9, 20, 8, 0, TAU, 0, 0.95), { w: 0xe3e0d6, k: 0.6, l: 0.2 }, [0, 0, 1.6], [PI / 2, 0, 0], 1, true), bagian(tabung(0.12, 0.2, 2.6, 6), LOGAM, [0, 0, 3.6], [PI / 2, 0, 0]), bagian(bola(0.5, 10), nyala(0xff3020, 7), [0, 0, 5]), ...[-1, 1].flatMap((s) => [bagian(kotak(23, 0.5, 0.7), LOGAM, [s * 14, 0, 0]), ...[0, 1, 2, 3, 4].flatMap((i) => [bagian(kotak(3.7, 4.2, 0.2), sel, [s * (5.4 + i * 4), 0, 0.1], [i % 2 * 0.1, 0, 0]), bagian(kotak(0.24, 4.5, 0.4), LOGAM, [s * (3.5 + i * 4), 0, 0.1]), bagian(kotak(3.7, 0.16, 0.36), LOGAM, [s * (5.4 + i * 4), 2.15, 0.1]), bagian(kotak(3.7, 0.16, 0.36), LOGAM, [s * (5.4 + i * 4), -2.15, 0.1])]), bagian(kotak(1.4, 4.6, 1.4), { w: 0xe0a92c, k: 0.7, l: 0.3 }, [s * 24.6, 0, 0]), bagian(bola(1.15, 14), nyala(0xff3020, 6), [s * 25.8, 0, 0], NOL, 1, true)])); }],
  mercusuar: [3, { tekstur: 'polos', skala: 0.4 }, () => BENDA.mercusuar()],
  pemancar: [6, { isi: 0.3, tekstur: 'logam', skala: 0.32 }, () => gabung(bagian(kotak(2.6, 1.9, 2.4), { w: 0x4a565c, k: 0.7, l: 0.8 }), bagian(tabung(0.95, 1.1, 1.6, 16), BESI, [0, 0, 1.7], [PI / 2, 0, 0], 1, true), bagian(tabung(0.75, 0.75, 0.2, 16), nyala(0xff2a18, 7), [0, 0, 2.5], [PI / 2, 0, 0], 1, true), bagian(kotak(3.4, 0.4, 1), KARAT, [0, 1.2, 0]), bagian(bola(0.22, 6), nyala(0xff5030, 6), [1, 1.6, 0.6]))],
};
/** Dinding raksasa berlubang bundar, r 4,8 seperti area lolosnya. */
function dinding(kulit: Kulit, tebal: number, hias: (g: THREE.BufferGeometry[]) => void, runtuh = 0) {
  const L = runtuh || 70, s = new THREE.Shape(); s.moveTo(-L, -34); s.lineTo(L, -34); s.lineTo(L, 34);
  // Puncak yang sudah gompal, bertingkat seperti susunan batu.
  if (runtuh) for (let i = 13; i >= -13; i--) { const y = 34 + (i * i * 7 + i * 3 + 200) % 5 * 4; s.lineTo(i * 14 + 7, y); s.lineTo(i * 14 - 7, y); }
  s.lineTo(-L, 34); s.closePath(); const l = new THREE.Path(); l.absarc(0, 0, 4.8, 0, TAU, true); s.holes.push(l);
  const g = [bagian(new THREE.ExtrudeGeometry(s, { depth: tebal, bevelEnabled: false, curveSegments: 40 }), kulit, [0, 0, -tebal / 2])]; hias(g); return gabung(...g);
}
/** Roda dan sasis, sama untuk lokomotif dan gerbong. Ujung depannya di z 0. */
const rangka = () => [bagian(kotak(5.4, 0.9, 15.8), BESI, [0, -10, -8.2]), ...[-2.5, -5.6, -10.8, -13.9].flatMap((z) => [-1, 1].map((s) => bagian(tabung(1.4, 1.4, 0.6, 16), { w: 0x2a2624, k: 0.7, l: 0.8 }, [s * 2.7, -11.4, z], [0, 0, PI / 2], 1, true)))];

/** Bahan yang muncul samar mulai jarak tertentu. Bahan biasa memulainya terlalu jauh untuk benda berketukan. */
function samar(pabrik: PabrikBahan, o: OpsiBahan) {
  const uJauh = { value: 200 }, b = pabrik.buat(o), asli = b.onBeforeCompile;
  b.onBeforeCompile = (s, r) => { asli.call(b, s, r); s.uniforms.uJauh = uJauh; s.fragmentShader = s.fragmentShader.replace('varying vec3 vMat,', 'uniform float uJauh; varying vec3 vMat,').replace('vec3 no = normalize(vNo)', 'if(smoothstep(uJauh, uJauh*.76, -vPosDunia.z) < fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))))) discard;\n vec3 no = normalize(vNo)'); };
  b.customProgramCacheKey = () => 'samar';
  return { b, uJauh };
}

/** Ombak raksasa melintang. Di celahnya airnya rendah. */
function ombak() {
  const garis = new THREE.SplineCurve(([[7, -14], [4.2, -10], [2.2, -5], [1.3, 0], [1.6, 5], [3, 8.6], [5.4, 10.4], [6.4, 9.4], [4.4, 10.9], [1.4, 11.4], [-3, 9.4], [-8, 2], [-13, -8], [-17, -14]] as const).map(([z, y]) => new THREE.Vector2(z, y))), nx = 260, ny = 44, p: number[] = [], i: number[] = [];
  for (let y = 0; y <= ny; y++) { const q = garis.getPoint(y / ny); for (let x = 0; x <= nx; x++) p.push((x / nx * 2 - 1) * 170, q.y, q.x - 3); }
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const a = y * (nx + 1) + x; i.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(i);
  return g;
}

export class Bahaya3D {
  readonly grup = new THREE.Group(); readonly #tanda = new Tanda(); readonly #percik = new Partikel(); readonly #kumpulan = {} as Record<Benda, Kumpulan>; readonly #jauh = new Map<Benda, { value: number }>();
  readonly #pabrik: PabrikBahan; readonly #mars = new Map<string, Kumpulan>();
  readonly #ombak: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>[]; readonly #tenang = matchMedia('(prefers-reduced-motion: reduce)'); readonly #v = new THREE.Vector3();
  #tempat: IdTempat = 'laut'; #gelap = 0; #pudar = 0; #debu = 0; #dorong = [0, 0]; #alir = 0;
  constructor(pabrik: PabrikBahan) {
    this.#pabrik = pabrik; const dari = new Map<string, ReturnType<typeof samar>>();
    for (const id of Object.keys(BENTUK) as Benda[]) {
      const [maks, o, buat] = BENTUK[id], jauh = ['baja', 'gapura', 'lengan', 'mercusuar', 'pohon', 'loko', 'gerbong'].includes(id);
      let b: THREE.Material; if (jauh) { const s = samar(pabrik, o); dari.set(id, s); this.#jauh.set(id, s.uJauh); b = s.b; } else b = pabrik.buat(o);
      const k = this.#kumpulan[id] = new Kumpulan(this.grup, buat(), b, maks); k.mulai(); k.selesai();
    }
    const air = ombak();
    this.#ombak = [0, 1, 2].map(() => {
      const m = new THREE.Mesh(air, bahanSendiri({ uniforms: { celah: { value: 0 }, lebar: { value: 5 }, letak: { value: 0 }, jauh: { value: 160 }, dalam: { value: new THREE.Color() }, dangkal: { value: new THREE.Color() } }, lain: { side: THREE.DoubleSide },
        vertex: /* glsl */`uniform float celah, lebar, letak, uWaktu; varying vec3 vPos; varying float vH, vT;
          void main(){ vec3 p = position; float d = abs(p.x - celah), h = mix(.1, 1., smoothstep(lebar - .9, lebar + 1.1, d)); vH = h; vT = clamp((p.y + 14.)/25.4, 0., 1.);
            float o = sin(p.x*.23 + uWaktu*1.7)*.8 + sin(p.x*.61 - uWaktu*2.6)*.4; p.y = -14. + (p.y + 14.)*h*(1. + o*.045); p.z *= mix(.5, 1., h); p.z += o*.5*vT - letak; vPos = p; gl_Position = layarkan(vec4(p, 1.)); }`,
        fragment: /* glsl */`uniform vec3 dalam, dangkal; uniform float celah, lebar, jauh, uWaktu; varying vec3 vPos; varying float vH, vT;
          void main(){
            if(smoothstep(jauh, jauh*.78, -vPos.z) < fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))))) discard;
            vec3 n = normalize(cross(dFdx(vPos), dFdy(vPos))), v = normalize(vPos - cameraPosition); if(dot(n, v) > 0.) n = -n;
            float a = fbm(vec3(vPos.x*.22, vPos.y*.13 - uWaktu*1.1, uWaktu*.2), 256., 4), s = fbm(vec3(vPos.x*.42 + a*2.5, vPos.y*.2 - uWaktu*1.5, 5.), 256., 4);
            vec3 langit = textureLod(uLangit, titikLangit(vec3(reflect(v, n).x, abs(reflect(v, n).y) + .1, reflect(v, n).z)), 4.).rgb; float fr = pow(1. - max(0., dot(-v, n)), 4.);
            float tembus = pow(max(0., dot(v, uSurya)*.5 + .5), 2.)*smoothstep(.35, .95, vT);
            vec3 w = mix(dalam*1.4, dangkal*1.25, clamp(vT*.75 + a*.5 - .2, 0., 1.))*(.55 + uSuryaWarna*.16*max(0., dot(n, uSurya) + .5)) + dangkal*uSuryaWarna*tembus*.42 + langit*fr*.5;
            float d = abs(vPos.x - celah), buih = smoothstep(.86, 1., vT + (a - .5)*.3)*vH + smoothstep(.52, .68, s)*(.12 + .6*vT*vT)*vH + smoothstep(1.7, .2, abs(d - lebar - .4) + (a - .5)*2.2)*.9 + smoothstep(.17, .02, vT + (a - .5)*.12)*.4;
            w = mix(w, vec3(.95, .93, .88)*(.55 + uSuryaWarna*.3), clamp(buih, 0., 1.)); gl_FragColor = vec4(beriKabut(w, vPos), 1.); /*akhir*/ }` }));
      m.frustumCulled = false; m.visible = false; this.grup.add(m); return m;
    });
    this.#percik.mesh.visible = false; this.grup.add(this.#tanda.mesh, this.#percik.mesh);
  }
  readonly #alat: AlatBahaya = {
    tanda: this.#tanda, tenang: false, w: 0, hambur: (o) => this.#hambur(o),
    taruh: (id, x, y, z, s = 1, rx = 0, ry = 0, rz = 0, w = 0xffffff, sz = s, terang = 1, sy = s, ada = 1) => this.#mars.get(id)!.tambah(SEMUA, x, y, z, s, rx, ry, rz, w, sz, terang, sy, ada),
  };
  /** Benda serangan Mars baru dirakit waktu pemain sampai di sana, jadi layar memuat tidak ikut lama. */
  #siapkanMars() {
    if (!this.#mars.size) for (const [id, [maks, o, buat]] of Object.entries(BENTUK_BAHAYA)) { const jadi = typeof o === 'function', k = new Kumpulan(this.grup, buat(), jadi ? o() : this.#pabrik.buat(o), maks, !jadi); k.mulai(); k.selesai(); this.#mars.set(id, k); }
  }
  aturTempat(id: IdTempat, mars = false) {
    this.#tempat = id; if (mars) this.#siapkanMars(); const a = TEMPAT[id].air;
    if (a) for (const o of this.#ombak) { o.material.uniforms.dalam!.value.set(a.dalam); o.material.uniforms.dangkal!.value.set(a.dangkal); }
  }

  /** Dipanggil tiap frame. d null berarti di menu: semuanya disembunyikan. */
  gambar(d: Dunia | null, dt: number) {
    const t = this.#tanda, k = d?.ketuk ?? 0, tenang = this.#tenang.matches, denyut = Math.exp(-(((k % 1) + 1) % 1) * 3.2) * (tenang ? 0.4 : 1); let ombak = 0;
    this.#pudar = d?.hasil === 'menang' ? Math.max(0, this.#pudar - dt * 7) : 1; // boss tumbang: serangannya ikut padam
    // Di tempat gelap semuanya cuma berpendar di ketukannya, tapi tidak pernah hilang sama sekali.
    this.#gelap += ((d?.gelap ? 1 : 0) - this.#gelap) * (1 - Math.exp(-dt * 5)); const terang = this.#pudar * (1 - this.#gelap * 0.82 * (1 - denyut / (tenang ? 0.4 : 1)));
    t.mulai(denyut); for (const q of Object.values(this.#kumpulan)) q.mulai(); for (const q of this.#mars.values()) q.mulai(); for (const o of this.#ombak) o.visible = false;
    this.#alat.tenang = tenang; this.#alat.w = bersama.uWaktu.value;
    if (d && this.#pudar > 0) {
      for (const b of d.bahaya) {
        if (!b.tampil) continue;
        const q = k - b.t, maju = Math.min(1, Math.max(0, 1 + q / (b.aba || 1))), nyala = q >= 0 ? 1 - mulus(b.lama, b.lama + 0.35, q) : 0, kilat = b.terkunci && SIFAT[b.jenis].kunci ? Math.exp(-Math.max(0, q + SIFAT[b.jenis].kunci) * 4) * (tenang ? 0.4 : 1) : 0, muncul = mulus(-b.aba, -b.aba + 0.35, q);
        // Dua serangan sejenis yang bertumpuk: yang belakangan redup dulu, supaya jelas mana yang harus dihindari sekarang.
        let giliran = 1; for (const o of d.bahaya) if (o.jenis === b.jenis && o.t < b.t - 0.2 && o.t > k - 0.3) giliran = Math.min(giliran, 0.3 + 0.7 * mulus(0, 0.3, k - o.t));
        const s: Ini = { q, maju, nyala, kilat, kuat: terang * muncul * giliran * (q > b.lama ? 1 - mulus(b.lama, b.lama + 0.4, q) : 1), denyut, dt };
        t.sisa = -q; if (b.jenis === 'ombak') { const o = this.#ombak[ombak++]; if (o) this.#gambarOmbak(o, b, d, s); } else if (bahayaMars(b.jenis)) gambarBahaya(b as Bahaya & { jenis: JenisMars }, d, s, this.#alat); else this.#JENIS[b.jenis]?.(b, d, s);
      }
      this.#aliran(d, dt, terang);
    }
    if (this.#mars.size) tiapBahaya(d, dt, this.#alat);
    t.selesai(); for (const q of Object.values(this.#kumpulan)) q.selesai(); for (const q of this.#mars.values()) q.selesai();
    this.#debu = Math.max(0, this.#debu - dt); this.#percik.mesh.visible = this.#debu > 0; this.#percik.kirim();
  }

  readonly #JENIS: Partial<Record<Bahaya['jenis'], (b: Bahaya, d: Dunia, s: Ini) => void>> = {
    tinju: (b, _d, s) => {
      // Letaknya mengikuti kepalan di bos3d.ts: menggantung di atas jalurnya, lalu jatuh ke kapal di sepertiga ketukan terakhir.
      const f = Math.max(0, Math.min(1, (s.q + 0.32) / 0.32)) ** 2;
      for (const x of b.xs) { this.#jalur(x, b.r, 60, s); this.#sorot(x, 10 - 8 * f, 30 * (1 - f) + 3, 10, b.r, s); }
      // Dua tangan sekaligus: sela terlebar yang tersisa digelari karpet hijau.
      if (b.xs.length < 2 || s.q > 0.2) return;
      const tepi = [-BATAS.x, ...[...b.xs].sort((p, q) => p - q).flatMap((x) => [x - b.r, x + b.r]), BATAS.x]; let x = 0, r = 0;
      for (let i = 0; i < tepi.length; i += 2) if ((tepi[i + 1]! - tepi[i]!) / 2 > r) { r = (tepi[i + 1]! - tepi[i]!) / 2; x = tepi[i]! + r; }
      this.#tanda.tambah(RUPA.jalan, x, -10, 28, [r + 1.2, 0, 0], [0, 0, 30], { w: HIJAU, kuat: s.kuat * 0.9, r: r - 0.4 }); this.#tanda.tambah(RUPA.jalan, x, 0, 0, [r + 1.2, 0, 0], [0, 16, 0], { w: HIJAU, kuat: s.kuat * 0.2, r: r - 0.4, mundur: 3 });
    },
    lempar: (b, d, s) => {
      const { x, y, z } = letakLempar(b, d, this.#v), w = bersama.uWaktu.value, milik = d.kapal.bentuk ? 0x6affc0 : 0xffc84a; if (z < -9 || (b.balik && d.ketuk - b.balik >= 1)) return;
      this.#kumpulan.rongsok.tambah(SEMUA, x, y, z, 1.12 * mulus(-b.aba, -b.aba + 0.5, s.q), w * 3 + b.id, w * 2, 0, b.balik ? milik : 0xffffff, undefined, b.balik ? 2.4 : 1.8);
      if (b.balik) this.#tanda.cahaya(x, y, z + 1.5, 9, milik, 0.8 * s.kuat); else if (s.q < 0.2) this.#sorot(x, y, z + 1.5, 5 + z * 0.05, b.r, s);
      if (s.dt && (s.q > -2 || b.balik) && z > 2) this.#hambur({ x, y, z: z + (b.balik ? -2 : 2), n: 1, warna: b.balik ? milik : 0xff8a40, ukuran: 1.1, laju: 2, umur: 0.4, terang: 2.4, jenis: 3, sebar: 0.8 });
      if (!b.balik && s.q < b.lama) this.#tanda.tambah(RUPA.sasar, b.xs[0]!, b.ys[0]!, 0, [9, 0, 0], [0, 9, 0], { kuat: s.kuat, maju: s.maju, nyala: s.nyala, kilat: s.kilat, r: b.r, mundur: 3 });
    },
    laser: (b, d, s) => {
      const v = this.#v, garis = [...b.xs.map((x) => [x, true] as const), ...b.ys.map((y) => [y, false] as const)];
      garis.forEach(([n, tegak], i) => {
        const siap = letakPemancar(b, i, d, v), o = { kuat: s.kuat, maju: s.maju, nyala: s.nyala, kilat: s.kilat, r: b.r, mundur: 3 };
        this.#tanda.tambah(RUPA.garis, tegak ? n : d.x, tegak ? d.y : n, 0, tegak ? [4.5, 0, 0] : [0, 4.5, 0], tegak ? [0, 30, 0] : [40, 0, 0], o);
        // Lembar cahaya dari pemancarnya ke garis itu, supaya kelihatan datang dari mana.
        const h = [(tegak ? n : d.x) - v.x, (tegak ? d.y * 0.6 : n) - v.y, -v.z] as const; this.#tanda.tambah(RUPA.sorot, v.x + h[0] / 2, v.y + h[1] / 2, v.z / 2, tegak ? [0, 12, 0] : [18, 0, 0], [-h[0] / 2, -h[1] / 2, -h[2] / 2], { kuat: s.kuat * siap * 0.55, maju: s.maju * s.maju, nyala: s.nyala, r: 1, ciut: 0.02 });
        if (!d.bos) { this.#kumpulan.pemancar.tambah(SEMUA, v.x, v.y, v.z, 1.25, Math.atan2(v.y - d.y * 0.5, v.z) * 0.8, Math.atan2((tegak ? n : 0) - v.x, v.z) * 0.6, 0, 0xffffff, undefined, 0.3 + s.maju + s.nyala * 2); this.#tanda.cahaya(v.x, v.y, v.z - 4, 2.4 + 4 * s.nyala, MERAH, siap * s.kuat * (0.4 + s.maju)); }
      });
    },
    diam: (b, _d, s) => this.#perintah(b, s, MERAH), jalan: (b, _d, s) => this.#perintah(b, s, HIJAU),
    cincin: (b, d, s) => {
      const x = b.xs[0]!, y = b.ys[0]!, m = s.maju, o = d.bos, z = (1 - m) * (o?.z ?? 90), u = 1 - (1 - m) ** 1.6, R = b.r + (1 - m) * 11;
      this.#tanda.tambah(RUPA.luar, x, y, 0, [46, 0, 0], [0, 34, 0], { kuat: s.kuat, maju: m, nyala: s.nyala, r: b.r, mundur: 5 });
      this.#tanda.tambah(RUPA.aman, x, y, 0, [20, 0, 0], [0, 20, 0], { w: HIJAU, kuat: s.kuat, maju: m, nyala: s.nyala * 0.7, r: b.r, mundur: 3 });
      if (s.q < 0.3) this.#kumpulan.cincin.tambah(SEMUA, (o?.x ?? x) + (x - (o?.x ?? x)) * u, (o?.y ?? y) + (y - (o?.y ?? y)) * u, s.q > 0 ? -s.q * 30 : z, R * mulus(-b.aba, -b.aba + 0.4, s.q), 0, 0, d.ketuk * 0.9, 0xffffff, undefined, (0.6 + 1.6 * m) * (0.25 + 0.75 * s.kuat));
    },
    pasang: (b, d, s) => {
      const surut = mulus(b.lama, b.lama + 1, s.q), tinggi = (mulus(0.2, 1, s.maju) - 1) * 13 - surut * 14, c = { bawah: [0, 1], atas: [0, -1], kiri: [1, 0], kanan: [-1, 0] }[b.sisi] as [number, number], [ax, ay] = c, X = ax * BATAS_PASANG, Y = ay * BATAS_PASANG, biru = 0x3f86ff, kuat = s.kuat * (surut ? 1 - surut : 1), kuatAir = Math.max(kuat, s.q > 0 ? (1 - surut) * this.#pudar : 0);
      this.#tanda.tambah(RUPA.air, X, Y, 0, ay ? [48, 0, 0] : [0, 34, 0], [ax * 26, ay * 26, 0], { w: biru, kuat: kuatAir, maju: s.maju, nyala: s.nyala, r: tinggi, mundur: 3 });
      // Permukaannya menjorok sampai ke Purnama, jadi kelihatan naik dari jauh.
      this.#tanda.tambah(RUPA.muka, X + ax * tinggi, Y + ay * tinggi, 44, ay ? [52, 0, 0] : [0, 30, 0], [0, 0, 44], { w: biru, kuat: kuatAir * 0.9 });
      if (s.dt && s.q > -0.6 && s.q < 0.5 && !this.#tenang.matches) for (let i = 0; i < 2; i++) { const g = (Math.random() * 2 - 1) * 15; this.#hambur({ x: X + ax * tinggi + (ay ? d.x + g : 0), y: Y + ay * tinggi + (ay ? 0 : d.y + g), z: 1, n: 1, warna: 0xcfe4ff, ukuran: 0.3, laju: 5, umur: 0.5, terang: 3, vx: ax * 7, vy: ay * 7, berat: 9 }); }
    },
    pintuIrama: (b, d, s) => {
      const z = zJalan(b, d.ketuk, d.spb), x = xPintu(b, d.ketuk), y = b.ys[0]!, benda = d.stage.tempat === 'bulan' ? 'gapura' : 'baja'; if (z < -9) return;
      this.#datang(benda, b, d); this.#kumpulan[benda].tambah(SEMUA, x, y, z, 1, 0, 0, 0, 0xffffff, undefined, 1);
      const w = b.terkunci ? HIJAU : 0xffb020, dekat = mulus(b.aba * d.spb * LAJU_MAJU, b.aba * d.spb * LAJU_MAJU * 0.76, z) * (s.q > 0 ? 1 - mulus(0, 0.2, s.q) : 1) * this.#terangGelap(s);
      this.#tanda.tambah(RUPA.pintu, x, y, z - 2.4, [10, 0, 0], [0, 10, 0], { w, kuat: dekat * 1.15, nyala: b.terkunci ? 1 : 0, kilat: s.kilat, r: b.r }); this.#tanda.cahaya(x, y, z + 1, 9 + z * 0.05, w, dekat * (0.12 + 0.3 * s.denyut));
      // Dua ketukan terakhir: lubangnya diproyeksikan ke tempat kapal.
      if (b.terkunci && s.q < 0) this.#tanda.tambah(RUPA.aman, x, y, 0, [18, 0, 0], [0, 18, 0], { w: HIJAU, kuat: 0.55 * this.#terangGelap(s), maju: 1, r: b.r, mundur: 3 });
    },
    kereta: (b, d, s) => {
      const x = b.xs[0]!, hutan = d.stage.tempat === 'hutan', laju = hutan ? LAJU_MAJU : LAJU_KERETA, z = -s.q * d.spb * laju, panjang = b.lama * d.spb * laju;
      if (s.q < b.lama) this.#jalur(x, b.r, 90, { ...s, nyala: s.nyala * 0.25, kuat: s.kuat * (s.q > 0 ? 0.6 : 1) });
      if (hutan) {
        const u = mulus(0, 1, Math.min(1, (s.q + b.aba) / Math.min(1.7, b.aba * 0.55)) ** 1.7), pangkal = z + panjang, mantul = u >= 1 ? Math.exp(-(s.q + b.aba - 1.7) * 3) * Math.abs(Math.sin((s.q + b.aba) * 7)) * 0.03 : 0; if (pangkal < -12) return;
        this.#jauh.get('pohon')!.value = b.aba * d.spb * laju + panjang + 30; this.#kumpulan.pohon.tambah(SEMUA, x, 0, pangkal, 1, -PI / 2 * (1 - u) - mantul, 0, 0, 0xffffff, panjang / POHON);
        const tiba = s.q + b.aba - Math.min(1.7, b.aba * 0.55); if (s.dt && tiba >= 0 && tiba < s.dt / d.spb + 0.001) for (let i = 0; i < 9; i++) this.#hambur({ x, y: -11, z: Math.max(4, z) + i * 7, n: 5, warna: i % 2 ? 0x9a8a60 : 0x6f8a48, ukuran: 3, laju: 14, umur: 1.1, terang: 0.7, jenis: 1, sebar: 3 });
        return;
      }
      this.#datang('loko', b, d, laju, 0); this.#jauh.get('gerbong')!.value = this.#jauh.get('loko')!.value;
      for (let i = 0, n = Math.round(panjang / GERBONG); i < n; i++) { const zi = z + i * panjang / n, goyang = Math.sin(bersama.uWaktu.value * 11 + i * 1.7) * 0.012; if (zi > -26 && zi < 240) this.#kumpulan[i ? 'gerbong' : 'loko'].tambah(SEMUA, x, 0, zi, 1, 0, 0, goyang, 0xffffff, panjang / n / GERBONG); }
      if (z > -4) { const w = 0xfff0c0; this.#tanda.cahaya(x, 2.4, z - 1.5, 9 + z * 0.07, w, s.kuat); this.#tanda.tambah(RUPA.sorot, x, 1, z - 16, [5, 0, 0], [0, 1.4, 16], { w, kuat: 0.5 * s.kuat, r: 0, ciut: 0.3 }); }
      if (s.dt && z > -4 && z < 170) this.#hambur({ x, y: 11, z: z + 4, n: 1, warna: 0x6a625c, ukuran: 1.6, laju: 3, umur: 0.9, terang: 0.5, jenis: 1, vz: 22, vy: 5 });
    },
    lengan: (b, d, s) => {
      const z = zJalan(b, d.ketuk, d.spb), x = b.xs[0]!, y = b.ys[0]!, a = sudutLengan(b, d.ketuk), c = Math.cos(a), n = Math.sin(a); if (z < -9) return;
      this.#datang('lengan', b, d); this.#kumpulan.lengan.tambah(SEMUA, x, y, z, 1, 0, 0, a, 0xffffff, undefined, 0.7 + 1.6 * s.denyut);
      const kuat = mulus(b.aba * d.spb * LAJU_MAJU, b.aba * d.spb * LAJU_MAJU * 0.76, z) * this.#terangGelap(s) * (s.q > 0 ? 1 - mulus(0, 0.3, s.q) : 1);
      for (const h of [-1, 1]) this.#tanda.cahaya(x + c * h * 25.8, y + n * h * 25.8, z - 1, 4 + z * 0.04 + 3 * s.denyut, MERAH, kuat);
      // Sapuannya digambar di bidang baling, lalu di tempat kapal begitu dia berhenti berputar.
      if (b.terkunci && s.q < b.lama) this.#tanda.tambah(RUPA.jalur, x, y, 0, [-n * (b.r + 2), c * (b.r + 2), 0], [c * 34, n * 34, 0], { kuat: kuat * 0.9, maju: 1 + s.q / 2, nyala: s.nyala, kilat: s.kilat, r: b.r, mundur: 3 });
      else this.#tanda.tambah(RUPA.jalur, x, y, z - 1, [-n * (b.r + 2), c * (b.r + 2), 0], [c * 25, n * 25, 0], { kuat: kuat * (0.35 + 0.4 * s.denyut), maju: 0, r: b.r });
    },
  };
  #terangGelap(s: Ini) { return this.#pudar * (1 - this.#gelap * 0.82 * (1 - Math.min(1, s.denyut * (this.#tenang.matches ? 2.5 : 1)))); }
  /** Jarak mulai terlihat, sama dengan jarak benda ini saat aba-abanya mulai. */
  #datang(id: Benda, b: Bahaya, d: Dunia, laju: number = LAJU_MAJU, tambah = 0) { this.#jauh.get(id)!.value = b.aba * d.spb * laju + tambah; }

  /** Jalur tegak dari kapal sampai jauh ke depan: dinding di tempat kapal dan lantai yang merambat mendekat. */
  #jalur(x: number, r: number, panjang: number, s: Ini) {
    const o = { kuat: s.kuat, maju: s.maju, nyala: s.nyala, kilat: s.kilat, r };
    this.#tanda.tambah(RUPA.jalur, x, 0, 0, [r + 2.2, 0, 0], [0, 21, 0], { ...o, mundur: 3 });
    this.#tanda.tambah(RUPA.lantai, x, -10, panjang / 2 - 2, [r + 1.2, 0, 0], [0, 0, panjang / 2], o);
  }
  /** Cahaya tepi di balik benda yang datang dan bayangannya di lantai: siluetnya lepas dari latar, dan jauhnya terbaca. */
  #sorot(x: number, y: number, z: number, r: number, lebar: number, s: Ini) { this.#tanda.cahaya(x, y, z, r, MERAH, (0.3 + 0.2 * s.denyut) * s.kuat); this.#tanda.bayang(x, z, lebar, lebar * 0.8 + z * 0.05, s.kuat); }
  #perintah(b: Bahaya, s: Ini, w: number) { const jalan = b.jenis === 'jalan'; this.#tanda.tambah(RUPA.layar, 0, 0, 0, [1, 0, 0], [0, 1, 0], { w, kuat: s.kuat * (s.q >= b.lama ? 1 - mulus(b.lama, b.lama + 0.3, s.q) : 1), maju: s.q < 0 ? s.maju : 1 - Math.min(1, s.q / b.lama), nyala: s.nyala, kilat: jalan ? 1 : 0, r: innerWidth / innerHeight }); }
  #gambarOmbak(o: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>, b: Bahaya, d: Dunia, s: Ini) {
    const z = zJalan(b, d.ketuk, d.spb), x = b.xs[0]!, u = o.material.uniforms, jauh = b.aba * d.spb * LAJU_MAJU, sisi = x > 0 ? 1 : -1, X = sisi * 40, Z = z + 26; if (z < -26) return;
    o.visible = true; u.celah!.value = x; u.lebar!.value = b.r; u.letak!.value = z; u.jauh!.value = jauh;
    const muncul = mulus(jauh, jauh * 0.76, z), kuat = muncul * this.#pudar * (s.q > 0 ? 1 - mulus(0, 0.4, s.q) : 1), kuning = 0xffe2a0;
    // Mercusuarnya berdiri di balik ombak. Sinarnya jatuh persis di celah, dan jalan hijaunya sampai ke kapal.
    this.#jauh.get('mercusuar')!.value = jauh + 26; this.#kumpulan.mercusuar.tambah(SEMUA, X, -9, Z, 1.9, 0, 0, 0, 0xffffff, undefined, 1.4); this.#tanda.cahaya(X, 24.4, Z - 4, 16, kuning, muncul * this.#pudar * (0.6 + 0.4 * s.denyut));
    const l = [x - X, -8 - 24.4, z - Z] as const; for (const [lebar, n] of [[b.r, 0.5], [b.r * 0.55, 0.5]] as const) this.#tanda.tambah(RUPA.sorot, X + l[0] / 2, 24.4 + l[1] / 2, Z + l[2] / 2, [lebar, 0, 0], [-l[0] / 2, -l[1] / 2, -l[2] / 2], { w: kuning, kuat: kuat * n, ciut: 0.12, r: 0 });
    this.#tanda.tambah(RUPA.jalan, x, -10.4, z / 2 + 4, [b.r + 1.5, 0, 0], [0, 0, Math.max(2, z / 2 + 6)], { w: HIJAU, kuat: kuat * 0.85, r: b.r }); this.#tanda.cahaya(x, -3, z - 2, 10, HIJAU, kuat * 0.28);
    if (s.q > -2 && s.q < 0) this.#tanda.tambah(RUPA.jalan, x, 0, 0, [b.r + 1.5, 0, 0], [0, 16, 0], { w: HIJAU, kuat: kuat * 0.4 * mulus(-2, -1.2, s.q), r: b.r, mundur: 3 });
  }
  /** Garis-garis yang mengalir searah gaya dorong, supaya kelihatan ke mana kapal terseret. */
  #aliran(d: Dunia, dt: number, terang: number) {
    const h = 1 - Math.exp(-dt * 5), a = this.#dorong; a[0]! += (d.dorong[0] + d.angin - a[0]!) * h; a[1]! += (d.dorong[1] - a[1]!) * h; const g = Math.hypot(a[0]!, a[1]!), kuat = mulus(1, 5, g) * Math.max(0.35, terang); if (kuat < 0.02) return;
    this.#alir += dt * g * (this.#tenang.matches ? 0.12 : 0.3); const x = a[0]! / g, y = a[1]! / g, w = this.#tempat === 'kawah' ? 0xffb060 : this.#tempat === 'bulan' ? 0xa8b8ff : 0xffffff;
    for (let i = 0; i < 36; i++) { const s = ((i * 0.618 + this.#alir * (0.05 + (i % 5) * 0.008)) % 1) * 2 - 1, l = ((i * 0.381) % 1 * 2 - 1) * 15, z = 1 + (i * 7 % 10) * 3.4, p = 2.6 + g * 0.3, j = s * (22 + z * 0.5); this.#tanda.tambah(RUPA.alir, d.x * 0.6 + x * j - y * l * (1 + z * 0.03), d.y * 0.6 + y * j + x * l * (1 + z * 0.03), z, [-y * 0.2, x * 0.2, 0], [x * p, y * p, 0], { w, kuat: kuat * (1 - Math.abs(s) ** 3) }); }
  }
  #hambur(o: Parameters<Partikel['sembur']>[1]) { this.#debu = 2.2; this.#percik.sembur(bersama.uWaktu.value, o); }

  /** Balasan sekejap saat bahaya muncul, terkunci, mendarat, atau dipantulkan. */
  tanggapi(k: Kejadian, d: Dunia) {
    if (k.jenis === 'pantul') { const { x, y } = d.bos ?? k; this.#hambur({ x, y, z: k.z - 5, n: 40, warna: 0xffd070, ukuran: 0.4, laju: 34, umur: 0.8, terang: 7, berat: 8 }); this.#hambur({ x, y, z: k.z - 6, n: 2, warna: 0xffe0a0, ukuran: 15, laju: 0, umur: 0.5, terang: 2.4, jenis: 2 }); return; }
    if (k.jenis === 'balik') { const { x, y, z } = k; this.#hambur({ x, y, z, n: 1, warna: 0xfff0c0, ukuran: 9, laju: 0, umur: 0.35, terang: 3, jenis: 2 }); this.#hambur({ x, y, z, n: 16, warna: 0xffd070, ukuran: 0.25, laju: 24, umur: 0.5, terang: 6 }); return; }
    if (k.jenis !== 'mendarat') return;
    const b = d.bahaya.find((q) => q.id === k.nilai); if (!b) return;
    if (bahayaMars(b.jenis)) mendaratMars(b as Bahaya & { jenis: JenisMars }, d, this.#alat);
    else if (b.jenis === 'tinju') for (const x of b.xs) { for (const s of [-1, 1]) this.#hambur({ x: x + s * 3, y: -8, z: 5, n: 7, warna: 0xa08070, ukuran: 2.2, laju: 9, umur: 0.7, terang: 0.7, jenis: 1, vx: s * 14, sebar: 2 }); this.#hambur({ x, y: -6, z: 3, n: 34, warna: 0xffa050, ukuran: 0.24, laju: 34, umur: 0.6, terang: 7, berat: 16 }); }
    else if (b.jenis === 'lempar') this.#hambur({ x: b.xs[0]!, y: b.ys[0]!, z: 0, n: 18, warna: 0xff9040, ukuran: 0.2, laju: 20, umur: 0.45, terang: 6, vz: -20 });
    else if (b.jenis === 'cincin') this.#hambur({ x: b.xs[0]!, y: b.ys[0]!, z: 0, n: 36, warna: 0xffe2a8, ukuran: 0.2, laju: 30, umur: 0.5, terang: 5, sebar: 5 });
    else if (b.jenis === 'ombak') this.#hambur({ x: b.xs[0]!, y: -5, z: 2, n: 30, warna: 0xf4f8ff, ukuran: 0.5, laju: 14, umur: 0.7, terang: 1.6, berat: 10, sebar: 5 });
  }
}

