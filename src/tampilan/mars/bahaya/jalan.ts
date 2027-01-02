// Serangan di jalan: antena tumbang, tebing runtuh, badai pasir, dan mortir. Letaknya selalu dari src/aturan/bahaya.ts.
// Bendanya sudah berdiri di jalan jauh sebelum aba-aba, lalu roboh di depan mata. Tandanya sengaja tipis.
import * as THREE from 'three';
import { xLindung, zJalan } from '../../../aturan/bahaya.ts';
import type { Bahaya } from '../../../aturan/bahaya.ts';
import type { Dunia } from '../../../aturan/simulasi.ts';
import type { IdTempat } from '../../../data/tipe.ts';
import { bahanSendiri, bersama } from '../../bahan.ts';
import type { OpsiBahan } from '../../bahan.ts';
import { BESI, KARAT, NOL, PI, bagian, batu, bola, bubut, cincin, gabung, kaki, kotak, nyala, papan, tabung, tiang } from '../../rakit.ts';
import type { Kulit } from '../../rakit.ts';
import { HIJAU, RUPA, mulus } from '../../tanda.ts';
import { rangka } from '../musuh.ts';
import type { AlatBahaya, AlatBunyi, KelompokBahaya } from './alat.ts';

const TANAH = -12.5, TINGGI = { antena: 46, runtuh: 36 }, RUAS = 26;
const RONGSOK: OpsiBahan = { tekstur: 'karat', skala: 0.35, isi: 0.55, samar: 'benda' }, CADAS: OpsiBahan = { tekstur: 'batu', skala: 0.11, logam: 0, lekuk: 1.8, isi: 0.5, samar: 'benda' };
const KREM: Kulit = { w: 0xc9b38c, k: 0.85, l: 0.2 }, LAMBUNG: Kulit = { w: 0x9a7260, k: 0.85, l: 0.2 }, GELAP: Kulit = { w: 0x40353a, k: 0.9, l: 0.3 }, TEBING: Kulit = { w: 0xb4603e, k: 1 }, TEBING_TUA: Kulit = { w: 0x86402c, k: 1 };
const kali = <T>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i)), acak = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const tegak = (t: readonly (readonly [number, number])[], tebal: number) => papan(t, tebal).rotateX(-PI / 2);
/** Di tempat ini yang roboh bangkai kapal. Selain itu tebing batu. */
const KAPAL_MATI = new Set<IdTempat>(['karat', 'bangkai', 'benteng']);
/** Di sini jalannya melayang jauh di atas dasar jurang, jadi semua yang berdiri butuh kaki batu. */
const DALAM = new Set<IdTempat>(['jurang', 'puncak']);

/** Rusuk lengkung: setengah lingkaran di atas, kaki lurus di bawah. */
const lengkung = (r: number, tebal: number, k: Kulit, z: number) => [bagian(cincin(r, tebal, 14, 6, PI), k, [0, 5, z], NOL, [1, 1.45, 1]), ...[-1, 1].map((s) => bagian(kotak(tebal * 2, 22, tebal * 2), k, [s * r, -6, z]))];

/** Lampu kecil hijau di dinding lorong: di sini aman. */
const lentera = (r: number) => [-1, 1].flatMap((s) => kali(3, (i) => bagian(kotak(0.14, 0.7, 0.3), nyala(HIJAU, 2.4), [s * r, 3.4, -2 - i * 8.6])));

// ---------- Badai ----------
/** Satu bahan untuk dinding badai dan goresan pasir. Warna benda: merah = kepekatan, hijau = 1 untuk dinding. */
const bahanBadai = () => bahanSendiri({
  vertex: `varying vec3 vP, vN; varying vec2 vU; void main(){ vec4 d = modelMatrix * instanceMatrix * vec4(position, 1.); vP = d.xyz; vU = uv; vN = instanceColor - floor(instanceColor/64.)*64.; gl_Position = layarkan(d); }`,
  fragment: `varying vec3 vP, vN; varying vec2 vU; uniform float uWaktu;
void main(){
  if(vN.g < .01){ float a = smoothstep(0., .5, vU.x)*smoothstep(1., .9, vU.x)*(1. - abs(vU.y*2. - 1.)); gl_FragColor = vec4(vec3(1.15,.62,.3), a*vN.r); }
  else {
    float t = uWaktu, z = floor(vN.b/vN.r*40.); vec2 q = vP.xy*.042 + z*3.7;
    float g = abs(2.*derau(vec3(q*1.1 + vec2(t*.12, -t*.35), t*.22 + z), 256.) - 1.), h = abs(2.*derau(vec3(q*2.7 + g*1.4 + vec2(-t*.2, -t*.7), t*.4), 256.) - 1.), i = derau(vec3(q*7. + h*2. + vec2(t*.5, -t*1.4), t), 256.);
    float b = g*.46 + h*.34 + i*.27, y = vP.y + 12.;
    // Pucaknya bergulung, jadi langit masih kelihatan di atasnya selagi dia jauh.
    float atas = 34. + z*9. + 58.*derau(vec3(vP.x*.017 + z, t*.12, 3.), 256.) + 20.*derau(vec3(vP.x*.06 - z, t*.3, 9.), 256.) + b*22., a = smoothstep(atas, atas - 14., y)*smoothstep(1., .8, abs(vU.x*2. - 1.));
    vec3 c = mix(vec3(.10,.028,.014), vec3(.62,.23,.085), smoothstep(.18, .85, b)); c += vec3(1.05,.5,.2)*pow(max(0., 1. - b), 5.)*.16*smoothstep(0., 60., y);
    // Kilat di dalam gumpalan, satu tempat tiap ketukan.
    float n = floor(uDenyut.y) + z*7.; vec2 k = vec2(fract(sin(n*12.9)*437.5) - .5, fract(sin(n*78.2)*437.5)); c += vec3(1.5,.95,.6)*uDenyut.x*exp(-length((vP.xy - vec2(k.x*110., 8. + k.y*34.))*vec2(1., .8))*.075)*(.35 + b*1.5);
    c *= smoothstep(-6., 26., y)*.55 + .45;
    gl_FragColor = vec4(c, min(1., a*(.8 + b*.4))*vN.r);
  }
  /*akhir*/ }`,
  lain: { transparent: true, depthWrite: false, side: THREE.DoubleSide },
});
const dasar = { padat: 0, batas: 0, tulis: -1, tulisBatas: -1 };
/** Kabut tempat ini ditebalkan sebentar. Tempat baru menulis angkanya sendiri, dan itu jadi dasar yang baru. */
function kabuti(n: number) {
  const u = bersama.uKabut.value; if (u.x !== dasar.tulis || u.w !== dasar.tulisBatas) { dasar.padat = u.x; dasar.batas = u.w; }
  u.x = dasar.padat + (Math.max(0.017, dasar.padat) - dasar.padat) * n; u.w = dasar.batas + (1 - dasar.batas) * n; dasar.tulis = u.x; dasar.tulisBatas = u.w; bersama.uTerang.value *= 1 - 0.42 * n;
}

// ---------- Roboh ----------
/** Kemiringan dari tegak (0) sampai rebah: retak selangkah tiap ketukan, lalu tumbang di ketukan terakhir. Bidang kapal dilewati pas mendarat. */
function rebah(q: number, aba: number, goyang: number): number {
  const s = q + aba; if (s <= 0) return 0;
  const n = Math.floor(Math.min(s, aba - 1)), f = s - n, awal = 0.06 * (n + 1), sisa = Math.exp(-Math.min(f, 1) * 6);
  if (q < -1) return awal - 0.06 * sisa + Math.sin(f * 34) * 0.012 * goyang * sisa;
  const u = Math.min(1, (q + 1) / 1.08), lepas = Math.max(0, q - 0.08);
  return awal + (PI * 0.492 - awal) * u ** 3.2 - (u >= 1 ? Math.abs(Math.sin(lepas * 9)) * 0.05 * Math.exp(-lepas * 5) : 0);
}
interface Berdiri { sejak: number; x0: number; z0: number; retak: number }
const berdiri = new WeakMap<Bahaya, Berdiri[]>(), asal = new WeakMap<Bahaya, readonly [number, number, number]>();
const incar = (b: Bahaya, i: number) => b.kejarX[i] && !b.tampil ? 0 : b.xs[i]!;
function tegakkan(b: Bahaya, a: AlatBahaya): Berdiri[] {
  let s = berdiri.get(b);
  if (!s) berdiri.set(b, s = b.xs.map((_, i) => { const x = incar(b, i), sisi = b.kejarX[i] || Math.abs(x) < 1 ? (b.id + i) % 2 ? 1 : -1 : Math.sign(x); return { sejak: a.w, x0: b.kejarX[i] ? sisi * 15 : x + sisi * 8.5, z0: 0, retak: -1 }; }));
  return s;
}
const debu = (a: AlatBahaya, x: number, y: number, z: number, n: number, ukuran = 3, warna = 0x8a5238) => a.hambur({ x, y, z, n, warna, ukuran, laju: 11, umur: 1.2, terang: 0.6, jenis: 1, sebar: 2.5, vz: -14 });

function gambarAntena(b: Bahaya, d: Dunia, a: AlatBahaya, dt: number) {
  const q = d.ketuk - b.t, satu = d.spb * 40, H = TINGGI.antena;
  tegakkan(b, a).forEach((s, i) => {
    const z = 20 - q * satu; if (z < -30 || z > 230) return;
    const x = incar(b, i), putar = Math.atan2(x - s.x0, Math.max(6, z)), m = rebah(q, b.aba, 1), ada = Math.min(1, (a.w - s.sejak) / 0.8, mulus(230, 170, z)), kedip = 0.5 + 4 * Math.exp(-(((d.ketuk * (q > -1 ? 4 : q > -b.aba ? 2 : 1)) % 1 + 1) % 1) * 4);
    const ex = Math.sin(putar) * Math.sin(m), ey = Math.cos(m), ez = Math.cos(putar) * Math.sin(m), rz = -Math.asin(ex), rx = Math.atan2(ez, ey);
    a.taruh('jlMenara', s.x0, TANAH, z, 1, rx, 0, rz, 0xffffff, 1, 1, 1, ada); a.taruh('jlTapak', s.x0, TANAH, z, 1, 0, 0, 0, 0xffffff, 1, 1, 1, ada);
    if (DALAM.has(d.stage.tempat)) a.taruh('jlKaki', s.x0, 0, z, 1, 0, b.id + i, 0, 0xffffff, 1, 1, 1, ada);
    a.taruh('jlLampu', s.x0 + ex * (H + 2.4), TANAH + ey * (H + 2.4), z - ez * (H + 2.4), 1.1, 0, 0, 0, 0xffb860, 1.1, kedip * ada);
    if (!dt || a.tenang) return;
    const langkah = Math.floor(q + b.aba); if (q >= -b.aba && langkah !== s.retak && q < 0) { s.retak = langkah; debu(a, s.x0, TANAH + 1, z - 1, 4, 2.4); a.hambur({ x: s.x0, y: TANAH + 2, z: z - 2, n: 9, warna: 0xffb050, ukuran: 0.22, laju: 17, umur: 0.6, terang: 6, berat: 18 }); }
    if (q > -0.55 && q < 0.05) for (const t of [0.5, 0.8]) a.hambur({ x: s.x0 + ex * H * t, y: TANAH + ey * H * t, z: z - ez * H * t, n: 1, warna: 0xb0714a, ukuran: 1.6, laju: 4, umur: 0.6, terang: 0.7, jenis: 1, sebar: 1.2 });
  });
}
function gambarRuntuh(b: Bahaya, d: Dunia, a: AlatBahaya, dt: number) {
  const q = d.ketuk - b.t, satu = d.spb * 40, kapal = KAPAL_MATI.has(d.stage.tempat), dalam = DALAM.has(d.stage.tempat), H = TINGGI.runtuh;
  tegakkan(b, a).forEach((s, i) => {
    const z = 15 - q * satu, x = incar(b, i); if (z > 230) return;
    const m = rebah(q, b.aba, 0.6), ada = Math.min(1, (a.w - s.sejak) / 0.8, mulus(230, 170, z));
    if (z > -30) { a.taruh(kapal ? 'jlLempeng' : 'jlTebing', x, TANAH - 1, z, 1, m, 0, 0, 0xffffff, 1, 1, 1, ada); a.taruh(kapal ? 'jlPuing' : 'jlBatu', x, TANAH - 0.5, z + 1.5, 4.6, 0.4, b.id, 0, 0xffffff, 3, 1, 1.6, ada); if (dalam) a.taruh('jlKaki', x, 0, z, 1.7, 0, b.id + i, 0, 0xffffff, 1.2, 1, 1, ada); }
    // Bongkahannya lepas waktu mendarat dan memantul melewati kapal, tetap di dalam lajurnya.
    if (q > -0.5) for (let n = 0; n < 11; n++) {
      const u = (q + 0.5 - acak(n + b.id) * 0.35) * d.spb; if (u < 0 || u > 1.7) continue;
      const bx = x + (acak(n * 3 + b.id) - 0.5) * 8.4, tinggi = 14 - n * 1.5, T = Math.sqrt((tinggi + 11) / 32), y = dalam || u < T ? tinggi - 32 * u * u : TANAH + 1.5 + Math.abs(Math.sin((u - T) * 5)) * 5 * Math.exp(-(u - T) * 2.4);
      a.taruh(kapal ? 'jlPuing' : 'jlBatu', bx, y, 13 - acak(n * 7 + b.id) * 12 - u * 24, 0.55 + acak(n * 5 + b.id) * 1.15, u * (4 + n % 3), n, u * 3, 0xffffff, undefined, 1, undefined, Math.min(1, u * 9));
    }
    if (!dt || a.tenang) return;
    const langkah = Math.floor(q + b.aba); if (q >= -b.aba && langkah !== s.retak && q < 0) { s.retak = langkah; for (const e of [-3, 0, 3]) debu(a, x + e, TANAH + 6 + (e + 3) * 3, z - 2, 3, 2); a.hambur({ x, y: 8, z: z - 2, n: 8, warna: kapal ? 0xffb050 : 0xc07048, ukuran: 0.4, laju: 9, umur: 0.9, terang: kapal ? 5 : 1, berat: 24, sebar: 4 }); }
    if (q > -0.6 && q < 0.05) a.hambur({ x: x + (Math.random() - 0.5) * 9, y: TANAH + Math.cos(m) * H * 0.8, z: z - Math.sin(m) * H * 0.8, n: 1, warna: 0xa8623c, ukuran: 2.6, laju: 5, umur: 0.7, terang: 0.7, jenis: 1, sebar: 2 });
  });
}
function gambarMortir(b: Bahaya, d: Dunia, a: AlatBahaya, dt: number) {
  const q = d.ketuk - b.t; if (!b.tampil || q > 0) return;
  let s = asal.get(b);
  if (!s) { const p = d.musuh.filter((m) => m.jenis === 'penembak' && m.jeda === Math.floor(b.awal / 4) && m.t > 0), m = p[b.id % (p.length || 1)]; asal.set(b, s = m ? [m.x, m.y + 2.6, m.z - 1.6] : [b.xs[0]! * 0.4 + (b.id % 2 ? 26 : -26), TANAH, 120]); if (dt) a.hambur({ x: s[0], y: s[1], z: s[2] - 1, n: 7, warna: 0xb8a090, ukuran: 2.2, laju: 7, umur: 1, terang: 0.9, jenis: 1, vy: 9 }); }
  const u = Math.max(0, 1 + q / b.aba), letak = (t: number, x: number, y: number) => [s[0] + (x - s[0]) * t, s[1] + (y - s[1]) * t + 88 * t * (1 - t), s[2] * (1 - t)] as const;
  b.xs.forEach((bx, i) => {
    const by = b.ys[i] ?? b.ys[0]!, [x, y, z] = letak(u, bx, by), [x1, y1, z1] = letak(u + 0.02, bx, by), datar = Math.hypot(x1 - x, z1 - z), miring = Math.atan2(datar, y1 - y);
    a.taruh('jlBom', x, y, z, 2 * mulus(0, 0.06, u), miring, Math.atan2(x1 - x, z - z1) * -0.5, a.w * 5, 0xffffff, undefined, 0.8 + 3.4 * Math.exp(-(((d.ketuk * 2) % 1 + 1) % 1) * 4));
    if (dt && !a.tenang) a.hambur({ x, y, z: z + 1, n: 1, warna: 0xc8a284, ukuran: 0.9, laju: 1.2, umur: 0.9, terang: 0.8, jenis: 1 });
  });
}

let panas = 0;
/** Dinding badai datang, menelan layar, lalu lewat. Mengembalikan setebal apa pasirnya di sekitar kapal. */
function gambarBadai(b: Bahaya, d: Dunia, a: AlatBahaya): number {
  const q = d.ketuk - b.t, satu = d.spb * 40, z = zJalan(b, d.ketuk, d.spb), [s] = tegakkan(b, a), muda = Math.min(1, (a.w - s!.sejak) / 0.8), kapal = KAPAL_MATI.has(d.stage.tempat);
  // Lorong perlindungannya benda sungguhan yang ikut jalan: satu ruas tiap ketukan, di tempat amannya ketukan itu.
  for (let i = 0; i < Math.ceil(b.lama); i++) {
    const zi = z + i * satu; if (zi > 240 || zi < -satu - 14) continue;
    const x = xLindung(b, b.t + i + 0.99), ada = muda * mulus(240, 180, zi); a.taruh(kapal ? 'jlLorong' : 'jlCeruk', x, 0, zi, 1, 0, 0, 0, 0xffffff, satu / RUAS, 1, 1, ada);
    if (!i) a.taruh('jlBibir', x, 0, zi - 0.4, 1, 0, 0, 0, HIJAU, 1, ada * (q < 0 ? 0.7 + 0.9 * Math.exp(-(((d.ketuk % 1) + 1) % 1) * 3) : 0.5));
  }
  const datang = -q * d.spb * 85, habis = mulus(b.lama + 0.5, b.lama - 0.25, q), telan = mulus(-0.55, 0.1, q) * habis; if (datang > 520 || habis <= 0) return 0;
  const jauh = mulus(520, 300, datang);
  // Lapisan paling belakang digambar lebih dulu.
  for (let i = 2; i >= 0; i--) { const zi = Math.max(datang + i * 26, 62 + i * 30 - telan * 8), tipis = (0.94 - (zi < 90 && q > 0 ? 0.25 : 0)) * jauh * habis; dinding(a, 0, 34, zi, 420 + zi * 2.4, 170, tipis, i); }
  if (datang < 62 && datang > 4) dinding(a, 0, 34, datang, 420, 170, 0.9 * mulus(4, 34, datang) * habis, 3); // yang menyapu melewati kapal
  // Pasir berlari di luar lorong. Di lajur amannya tidak ada.
  if (telan > 0.02) { const xl = xLindung(b, d.ketuk); for (let i = 0; i < 90; i++) { const t = (a.w * (2.1 + acak(i) * 1.4) + acak(i + 50)) % 1, sisi = i % 2 ? 1 : -1, gx = xl + sisi * (6.6 + acak(i + 100) ** 1.6 * 26), gy = -11 + acak(i + 150) * 26; a.taruh('jlPasir', gx, gy, 95 - t * 112, 9 + acak(i + 200) * 12, 0, PI / 2, 0, 0xff0000, 1, telan * (0.35 + 0.5 * acak(i + 250)), 0.16 + acak(i + 300) * 0.24); } }
  return telan;
}
const dinding = (a: AlatBahaya, x: number, y: number, z: number, l: number, t: number, tebal: number, lapis: number) => a.taruh('jlPasir', x, y, z, l, 0, 0, 0, [0xffff00, 0xffff30, 0xffff48, 0xffff5a][lapis]!, 1, Math.max(0.011, tebal), t);

export const jalan: KelompokBahaya = {
  bentuk: {
    jlMenara: [8, RONGSOK, () => gabung(...rangka(1.5, 0, 34, 10, 0.36, (i) => i % 4 < 2 ? KARAT : KREM), ...rangka(0.95, 34, 46, 5, 0.26, (i) => i % 2 ? KREM : KARAT), bagian(tabung(0.34, 0.34, 46, 7), GELAP, [0, 23, 0]),
      bagian(bubut([[-0.6, 0.3], [0, 1.6], [0.9, 3.3], [1.7, 4.2]], 22), KREM, [0, 38, 1.2], NOL, 1, true), bagian(bubut([[1.7, 4.2], [0.95, 3.2], [0.1, 1.5], [-0.4, 0]], 22), LAMBUNG, [0, 38, 1.2], NOL, 1, true), bagian(cincin(4.2, 0.16, 26, 6), KARAT, [0, 38, 2.9], NOL, 1, true), bagian(tabung(0.1, 0.1, 3.4, 5), BESI, [0, 38, 2.6], [PI / 2, 0, 0]), bagian(bola(0.4, 8), KREM, [0, 38, 4.2]),
      bagian(tabung(0.12, 0.12, 9, 5), BESI, [0, 44.5, 0], [0, 0, PI / 2]), bagian(tabung(0.12, 0.12, 6, 5), BESI, [0, 42, 0], [0, 0, PI / 2]), bagian(tabung(2.4, 2.4, 0.3, 10), LAMBUNG, [0, 26, 0]))],
    jlTapak: [8, RONGSOK, () => gabung(bagian(kotak(5.4, 1.6, 5.4), GELAP, [0, -0.6, 0]), bagian(kotak(4.2, 18, 4.2), LAMBUNG, [0, -10, 0]), ...kali(4, (i) => bagian(kotak(0.5, 2.6, 0.5), KARAT, [i % 2 ? 2 : -2, 0.8, i < 2 ? 2 : -2])))],
    jlKaki: [14, CADAS, () => gabung(bagian(kaki(3.3, TANAH - 1.2, 145), TEBING_TUA), bagian(batu(4.2, 146, 0.4, 2, [1, 0.3, 1]), TEBING, [0, TANAH - 1.6, 0]))],
    jlLampu: [8, { tekstur: 'polos', samar: 'benda' }, () => bagian(bola(0.62, 10), nyala(0xffffff, 1), NOL, NOL, 1, true)],
    // Lambung kapal yang berdiri tegak: tepi atasnya sobek, rusuknya kelihatan, jendelanya bolong.
    jlLempeng: [6, RONGSOK, () => gabung(bagian(tegak([[-5, 0], [5, 0], [5.2, 28], [3.6, 31], [3.1, 29], [1.6, 36], [0.2, 31.5], [-1.4, 34], [-2.4, 30], [-4.2, 32.5], [-5.1, 26]], 1), LAMBUNG), ...kali(6, (i) => bagian(kotak(10.4, 0.7, 1.5), i % 2 ? KARAT : GELAP, [0, 3 + i * 4.8, 0.7])), ...[-3.6, 3.6].map((x) => bagian(kotak(0.6, 29, 1.4), KARAT, [x, 14.5, 0.8])),
      ...kali(5, (i) => bagian(tabung(0.95, 0.95, 0.5, 12), GELAP, [0, 5.4 + i * 4.8, 0.75], [PI / 2, 0, 0])), ...kali(5, (i) => bagian(cincin(1, 0.18, 16, 5), KREM, [0, 5.4 + i * 4.8, 1.05])), bagian(kotak(8.8, 2.2, 0.3), KREM, [0, 25.2, 1.1]))],
    jlTebing: [6, CADAS, () => gabung(...kali(6, (i) => bagian(tiang(4.9 - i * 0.35, i * 6 - 1, i * 6 + 5.8, 130 + i, 0.55, 9, 5), i % 2 ? TEBING : TEBING_TUA, [(acak(i) - 0.5) * 0.9, 0, 0], NOL, [1, 1, 0.5])), bagian(batu(4, 141, 0.4, 2, [1, 0.6, 0.6]), TEBING, [0.4, 35, 0]))],
    jlPuing: [70, RONGSOK, () => gabung(bagian(tegak([[-1, -0.5], [0.3, -0.9], [1.1, -0.1], [0.6, 0.8], [-0.4, 0.5], [-1, 0.7]], 0.25), LAMBUNG), bagian(kotak(0.24, 1.9, 0.3), KARAT, [0.2, 0, 0.25], [0, 0, 1]), bagian(kotak(0.24, 1.2, 0.3), GELAP, [-0.45, 0, 0.25], [0, 0, 0.1]))],
    jlBatu: [70, CADAS, () => bagian(batu(1, 150, 0.45, 1), TEBING)],
    jlBom: [16, { tekstur: 'logam', skala: 0.32, lekuk: 0.9, isi: 0.3, samar: 'benda' }, () => gabung(bagian(bubut([[-1.1, 0.16], [-0.7, 0.4], [0, 0.78], [0.5, 0.74], [0.95, 0.42], [1.2, 0]], 16).rotateX(-PI / 2), { w: 0x59646c, k: 0.6, l: 0.5 }, NOL, NOL, 1, true), bagian(cincin(0.8, 0.09, 20, 6), nyala(0xffa040, 2.4), [0, 0.2, 0], [PI / 2, 0, 0], 1, true), bagian(bola(0.2, 8), nyala(0xffd080, 3), [0, 1.2, 0]), ...kali(4, (i) => bagian(kotak(0.07, 0.8, 0.62), KARAT, [Math.sin(i * PI / 2) * 0.42, -1.15, Math.cos(i * PI / 2) * 0.42], [0, i * PI / 2, 0])))],
    // Lorong sepanjang RUAS satuan, mulutnya di z 0 dan masuk menjauhi pemain.
    jlLorong: [12, RONGSOK, () => gabung(...kali(4, (i) => lengkung(7, i % 2 ? 0.42 : 0.62, i % 2 ? KARAT : LAMBUNG, -1 - i * 8)).flat(), ...[-1, 1].flatMap((s) => [bagian(kotak(0.5, 17, RUAS), LAMBUNG, [s * 7.4, -9.5, -RUAS / 2]), ...kali(3, (i) => bagian(kotak(0.3, 1.2, RUAS), i % 2 ? KARAT : GELAP, [s * 7.05, -14 + i * 5.4, -RUAS / 2])), bagian(kotak(0.4, 5.4, RUAS), GELAP, [s * 7.1, 3.4, -RUAS / 2]), ...kali(3, (i) => bagian(kotak(0.5, 5, 5.4), KARAT, [s * 5.7, 11.2, -4.5 - i * 8.6], [0, 0, s * 0.62]))]), bagian(kotak(5, 0.5, RUAS), LAMBUNG, [0, 15.4, -RUAS / 2]), ...lentera(6.3))],
    jlCeruk: [12, CADAS, () => gabung(...[-1, 1].flatMap((s) => kali(4, (i) => bagian(tiang(2.9, -26, 14 + (i * 7 + s) % 5, 160 + i * 2 + s, 0.45, 8, 10, (t) => 1.15 - 0.25 * t), i % 2 ? TEBING : TEBING_TUA, [s * 8.9, 0, -3.2 - i * 6.6], NOL, [1, 1, 1.35]))), ...[-1, 1].flatMap((s) => [0, 1].map((i) => bagian(kaki(3.4, -22, 190 + i * 2 + s), TEBING_TUA, [s * 9.6, 0, -6.5 - i * 13.2], NOL, [1, 1, 1.9]))), ...kali(3, (i) => bagian(batu(5.4, 175 + i, 0.4, 2, [1.9, 0.5, 0.9]), i % 2 ? TEBING_TUA : TEBING, [0, 17 + i % 2, -4.5 - i * 8.5])), ...lentera(5.7))],
    jlBibir: [6, { tekstur: 'polos', samar: 'benda' }, () => gabung(...[-1, 1].map((s) => bagian(kotak(0.16, 20, 0.16), nyala(0xffffff, 1.6), [s * 5.6, -2, 0])), bagian(cincin(5.6, 0.08, 20, 5, PI), nyala(0xffffff, 1.6), [0, 8, 0], NOL, [1, 0.8, 1], true))],
    jlPasir: [220, bahanBadai, () => new THREE.PlaneGeometry(1, 1, 10, 6)],
  },
  gambar: {
    antena: (b, _d, s, a) => { for (const x of b.xs) a.tanda.tambah(RUPA.lantai, x, -10, 28, [b.r + 1, 0, 0], [0, 0, 30], { kuat: s.kuat * 0.55, maju: s.maju, nyala: s.nyala * 0.4, kilat: s.kilat * 0.6, r: b.r }); },
    runtuh: (b, _d, s, a) => { for (const x of b.xs) a.tanda.tambah(RUPA.lantai, x, -10, 28, [b.r + 1, 0, 0], [0, 0, 30], { kuat: s.kuat * 0.55, maju: s.maju, nyala: s.nyala * 0.4, kilat: s.kilat * 0.6, r: b.r }); },
    mortir: (b, _d, s, a) => b.xs.forEach((x, i) => a.tanda.tambah(RUPA.sasar, x, b.ys[i] ?? b.ys[0]!, 0, [b.r * 3.6, 0, 0], [0, b.r * 3.6, 0], { kuat: s.kuat * 0.55, maju: s.maju, nyala: s.nyala, kilat: s.kilat, r: b.r, mundur: 3 })),
    badai: (b, d, s, a) => a.tanda.tambah(RUPA.jalan, xLindung(b, d.ketuk), -10, 28, [b.r + 1, 0, 0], [0, 0, 30], { w: HIJAU, kuat: s.kuat * 0.5, r: b.r }),
  },
  mendarat: {
    antena: (b, _d, a) => { for (const x of b.xs) { for (const z of [4, 10, 16]) debu(a, x, TANAH + 1, z, 6, 3.4); a.hambur({ x, y: TANAH + 2, z: 6, n: 26, warna: 0xffb458, ukuran: 0.24, laju: 26, umur: 0.7, terang: 7, berat: 26, sebar: 2, vy: 10 }); a.hambur({ x, y: TANAH + 1, z: 6, n: 1, warna: 0xffc890, ukuran: 9, laju: 0, umur: 0.45, terang: 1.6, jenis: 2 }); } },
    runtuh: (b, _d, a) => { for (const x of b.xs) { for (let i = 0; i < 5; i++) debu(a, x + (i - 2) * 2.2, TANAH + 1, 4 + (i % 3) * 5, 7, 4.4); a.hambur({ x, y: TANAH + 2, z: 6, n: 30, warna: 0xc87848, ukuran: 0.5, laju: 22, umur: 0.9, terang: 1.4, berat: 30, sebar: 4, vy: 14 }); a.hambur({ x, y: TANAH + 1, z: 6, n: 1, warna: 0xffb880, ukuran: 13, laju: 0, umur: 0.5, terang: 1.3, jenis: 2 }); } },
    mortir: (b, _d, a) => b.xs.forEach((x, i) => { const y = b.ys[i] ?? b.ys[0]!; a.hambur({ x, y, z: 3, n: 26, warna: 0xffa040, ukuran: 0.34, laju: 25, umur: 0.5, terang: 7, berat: 9 }); a.hambur({ x, y, z: 4, n: 9, warna: 0x9a6a50, ukuran: 2.6, laju: 9, umur: 0.9, terang: 0.8, jenis: 1 }); a.hambur({ x, y, z: 3, n: 1, warna: 0xffcf90, ukuran: b.r * 2, laju: 0, umur: 0.35, terang: 3, jenis: 2 }); a.hambur({ x, y, z: 3, n: 1, warna: 0xffd8a0, ukuran: 4, laju: 0, umur: 0.18, terang: 5, jenis: 3 }); }),
    badai: () => {},
  },
  tiap: (d, dt, a) => {
    let tebal = 0;
    if (d) for (const b of d.bahaya) { if (b.t - d.ketuk > 12) continue; if (b.jenis === 'antena') gambarAntena(b, d, a, dt); else if (b.jenis === 'runtuh') gambarRuntuh(b, d, a, dt); else if (b.jenis === 'mortir') gambarMortir(b, d, a, dt); else if (b.jenis === 'badai') tebal = Math.max(tebal, gambarBadai(b, d, a)); }
    // Bahan badai disiapkan di awal, bukan waktu badainya pertama datang.
    if (panas < 4) { panas++; dinding(a, 0, 0, 40, 0.01, 0.01, 0.02, 0); }
    kabuti(tebal);
  },
  bunyi: (a: AlatBunyi) => {
    // Aba-aba memanggil satu nada, mendaratnya menjawab nada yang sama. Yang dipanggil duluan dijawab duluan.
    let ke = 0; const antre: Record<string, number[]> = {};
    const panggil = (j: string) => { const n = ke++ % 4, s = antre[j] ??= []; s.push(n); if (s.length > 4) s.shift(); return n; }, jawab = (j: string) => antre[j]?.shift() ?? 0;
    return {
      antena: [() => { const n = panggil('antena'); a.alat('siter', a.akor(n + 2), 0.5, 0.55); a.alat('besi', 0, 0, 0.3); a.angin(500, 1500, 0.22, 0.22, 9, 'bandpass'); }, () => { const n = jawab('antena'); a.alat('tom', 0, 0, 0.9); a.alat('besi', 0, 0, 0.55); a.alat('siter', a.akor(n, 60), 0.7, 0.6); a.angin(1600, 120, 0.4, 0.45); }],
      runtuh: [() => { const n = panggil('runtuh'); a.alat('tuba', a.akor(n, 48), 0.35, 0.5); a.angin(90, 240, 0.8, 0.5, 1, 'lowpass', 0, 0.3); a.alat('kayu', 0, 0, 0.45); }, () => { const n = jawab('runtuh'); a.alat('kickKeras', 0, 0, 0.9); a.alat('tom', 0, 0, 0.8, 0.06); a.alat('tuba', a.akor(n, 36), 0.5, 0.6); a.angin(900, 60, 0.9, 0.7); }],
      badai: [() => { panggil('badai'); a.angin(160, 1500, 2.6, 0.5, 0.8, 'bandpass', 0, 2.2); a.alat('paduan', a.akor(0, 48), 2.4, 0.3); a.alat('paduan', a.akor(2, 48), 2.4, 0.25); }, () => { jawab('badai'); a.tunduk(0.6, 1.2); a.alat('krash', 0, 0, 0.7); a.alat('gong', 0, 0, 0.6); a.angin(1500, 380, 2.2, 0.6, 0.7, 'bandpass'); }],
      mortir: [() => { const n = panggil('mortir'); a.alat('tuba', a.akor(n, 48), 0.16, 0.6); a.alat('uap', 0, 0, 0.4); a.nada(1300, 420, 1.3, 0.07, 'sine', 0.35); }, () => { const n = jawab('mortir'); a.alat('tom', 0, 0, 0.8); a.alat('basPetik', a.akor(n, 36), 0.3, 0.6); a.angin(1400, 150, 0.35, 0.45); }],
    };
  },
};
