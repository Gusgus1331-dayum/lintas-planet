// Bangsal Nol: lorong markas yang lampunya masih menunggu pasien. Tertutup, jadi tidak punya medan.
// Lorongnya potongan 40 satuan yang diacak urutannya. Cahaya lampu neon dipanggang ke tiap potongan, jadi seluruh ruangannya ikut mati waktu lampunya mati.
import * as THREE from 'three';
import { buatAcak } from '../../../aturan/acak.ts';
import { BESI, KARAT, LOGAM, PI, bagian, bola, bubut, cincin, gabung, kotak, nyala, papan, tabung } from '../../rakit.ts';
import type { Kulit, Tiga } from '../../rakit.ts';
import { hash, mulus } from '../../relief.ts';
import type { Suasana } from '../../tempat.ts';
import { dasar } from './dasar.ts';

export const SUASANA: Suasana = {
  ...dasar, medan: undefined, lorong: 'benteng', surya: [0.2, 0.9, -0.3], suryaKuat: 0.08, piringan: 0, bintang: 0,
  langit: { atas: 0x120706, ufuk: 0x1a0a07, tanah: 0x1c0e0a, terang: 0.5, campur: 1 }, pantul: 0.9,
  kabut: { padat: 0.0085, susut: 0, dasar: 0, batas: 1, warna: 0xffffff, terang: 0.55 },
  pajanan: 1.15, film: { terang: [1.05, 1, 0.9], gelap: [0.012, 0.006, 0.008], jenuh: 0.96 },
  lampu: { warna: [0xffe0b0, 0xff5a36, 0xffe8c4], kuat: 620, jarak: 40, ikut: 0.5 },
  butir: { jenis: 'debu', warna: 0xffe0b0, warna2: 0xc8a888, ukuran: 0.04, jumlah: 240, terang: 0.5 },
};
/** Stage kedua: lampunya cuma hidup bergiliran. Stage boss: bangsal dengan ranjang berderet dan cahaya jingga dari jendela. */
export const STAGE: Record<string, Partial<Suasana>> = {
  'Lorong Seragam': { ragam: 0 },
  'Lampu Berkedip': {
    ragam: 1, kabut: { padat: 0.0075, susut: 0, dasar: 0, batas: 1, warna: 0xffffff, terang: 0.35 }, film: { terang: [0.98, 1, 1.02], gelap: [0.004, 0.006, 0.014], jenuh: 0.8 }, pantul: 0.55,
    lampu: { warna: [0xe8ecf4, 0xd8e4f4, 0xe8ecf4], kuat: 760, jarak: 40, ikut: 1 }, butir: { jenis: 'debu', warna: 0xdfe4ec, warna2: 0xb8b0a8, ukuran: 0.04, jumlah: 200, terang: 0.4 },
  },
  'Bangsal Nol': {
    ragam: 2, lorong: 'bangsal', langit: { atas: 0x1c0806, ufuk: 0x2c0e08, tanah: 0x1c0a08, terang: 0.6, campur: 1 }, kabut: { padat: 0.0095, susut: 0, dasar: 0, batas: 1, warna: 0xffffff, terang: 0.8 },
    film: { terang: [1.08, 0.98, 0.9], gelap: [0.02, 0.004, 0.006], jenuh: 1.06 }, lampu: { warna: [0xff5a36, 0xffd0a0, 0xff4a2a], kuat: 700, jarak: 40, ikut: 0.7 },
  },
};

const LEBAR = 23.5, LANTAI = -13, ATAP = 14, N = 2.5;
const UBIN: Kulit = { w: 0xc9b797, k: 0.42 }, UBIN2: Kulit = { w: 0x7c3826, k: 0.5 }, TEMBOK: Kulit = { w: 0x8c7a68, k: 0.95 }, RONGGA: Kulit = { w: 0x0a0605, k: 1 }, KAIN: Kulit = { w: 0xd6c6aa, k: 1 }, KASUR: Kulit = { w: 0xb9aa92, k: 1 }, CAT: Kulit = { w: 0x9aa09a, k: 0.6, l: 0.3 };
type Lampu = readonly [x: number, y: number, z: number, kuat: number];
type Potong = THREE.BufferGeometry[];
const kali = <T>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));
/** Menaruh rakitan kecil yang sudah jadi. */
const taruh = (b: Potong, p: Tiga, ry = 0, rz = 0) => gabung(...b).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, rz)), new THREE.Vector3(1, 1, 1)));
/** Sebidang ubin menghadap satu arah. Cukup satu sisi, karena belakangnya tidak pernah kelihatan. */
const ubin = (k: Kulit, w: number, h: number, p: Tiga, r: Tiga) => bagian(new THREE.PlaneGeometry(w, h), k, p, r);
const redup = (k: Kulit, f: number): Kulit => ({ ...k, w: new THREE.Color(k.w).multiplyScalar(f).getHex() });

/** Cahaya lampu ditambahkan ke tiap titik yang belum menyala sendiri. */
function panggang(g: THREE.BufferGeometry, lampu: readonly Lampu[]) {
  const p = g.attributes.position!, n = g.attributes.normal!, m = g.attributes.aMat!;
  for (let i = 0; i < p.count; i++) {
    if (m.getZ(i) > 0) continue; let t = 0;
    for (const [x, y, z, kuat] of lampu) { const a = x - p.getX(i), b = y - p.getY(i), c = z - p.getZ(i), d = Math.hypot(a, b, c) || 1; t += kuat * 1.8 * Math.max(0.06, (a * n.getX(i) + b * n.getY(i) + c * n.getZ(i)) / d) / (1 + d * d / 45); }
    m.setZ(i, t);
  }
  return g;
}

/** Lantai, dinding, atap, dan gawang di kedua ujung. `pecah` bagian ubin yang hilang, `pintu` letak ceruk pintu di dinding: [sisi, z]. */
function cangkang(b: Potong, benih: number, pecah: number, pintu: readonly (readonly [number, number])[] = []) {
  const a = buatAcak(benih), miring = (): number => (a() < 0.12 ? (a() - 0.5) * 0.16 : 0);
  b.push(ubin(redup(UBIN, 0.12), LEBAR * 2, 40, [0, LANTAI - 0.18, 0], [-PI / 2, 0, 0]));
  for (let i = -9; i < 10; i++) for (let j = 0; j < 16; j++) {
    if (a() < pecah) { if (a() < 0.5) b.push(ubin(redup(UBIN, 0.5), 1.1, 0.9, [i * N + a() - 0.5, LANTAI + 0.05, j * N - 18.75 + a() - 0.5], [-PI / 2 + (a() - 0.5) * 0.4, 0, a() * 6])); continue; }
    b.push(ubin(redup((i + j) % 2 ? UBIN : UBIN2, 0.62 + 0.38 * a()), 2.42, 2.42, [i * N, LANTAI, j * N - 18.75], [-PI / 2 + miring(), miring(), 0]));
  }
  for (const s of [-1, 1]) {
    const celah = pintu.filter((q) => q[0] === s).map((q) => q[1]);
    b.push(ubin(redup(TEMBOK, 0.14), 40, 27, [s * (LEBAR + 0.2), 0.5, 0], [0, -s * PI / 2, 0]));
    for (let j = 0; j < 16; j++) for (let i = 0; i < 11; i++) {
      const y = LANTAI + 1.25 + i * N, z = j * N - 18.75; if (y < -1 && celah.some((c) => Math.abs(c - z) < 3.7)) continue;
      const bawah = i < 5; if (a() < pecah * (bawah ? 1 : 0.35)) continue;
      b.push(ubin(i === 5 ? redup(UBIN2, 0.8 + a() * 0.2) : redup(bawah ? UBIN : TEMBOK, 0.55 + 0.4 * a()), bawah ? 2.42 : 2.5, bawah ? 2.42 : 2.5, [s * LEBAR, y, z], [miring() * 0.6, -s * PI / 2, 0]));
    }
    for (const c of celah) b.push(ubin(RONGGA, 7.4, 12.6, [s * (LEBAR + 0.15), LANTAI + 6.2, c], [0, -s * PI / 2, 0]), ...[-3.9, 3.9].map((z) => bagian(kotak(1, 12.8, 0.6), BESI, [s * (LEBAR - 0.2), LANTAI + 6.3, c + z])), bagian(kotak(1, 0.7, 8.4), BESI, [s * (LEBAR - 0.2), LANTAI + 12.8, c]));
    // Pipa di sudut atas, dan palang pegangan di dinding.
    for (let i = 0; i < 3; i++) b.push(bagian(tabung(0.5 - i * 0.1, 0.5 - i * 0.1, 40, 9), i === 1 ? KARAT : LOGAM, [s * (22.6 - i * 1.25), 12.7 - i * 0.15, 0], [PI / 2, 0, 0], 1, true), bagian(tabung(0.68 - i * 0.1, 0.68 - i * 0.1, 0.5, 9), BESI, [s * (22.6 - i * 1.25), 12.7 - i * 0.15, -11 + i * 9], [PI / 2, 0, 0]));
    if (!celah.length) b.push(bagian(tabung(0.2, 0.2, 38, 7), CAT, [s * (LEBAR - 0.8), -7.4, 0], [PI / 2, 0, 0], 1, true));
    b.push(bagian(kotak(1.7, 27, 1.8), redup(TEMBOK, 0.5), [s * (LEBAR - 0.6), 0.5, -19.1]));
  }
  for (let i = -4; i <= 4; i++) for (let j = 0; j < 8; j++) if (a() > pecah * 1.3) b.push(ubin(redup(TEMBOK, 0.6 + 0.35 * a()), 4.9, 4.8, [i * 5, ATAP + (a() < 0.08 ? -0.3 : 0), j * 5 - 17.5], [PI / 2 + miring(), miring(), 0]));
  b.push(ubin(RONGGA, 47, 40, [0, ATAP + 1, 0], [PI / 2, 0, 0]), bagian(kotak(47, 1.7, 1.8), redup(TEMBOK, 0.5), [0, ATAP - 0.6, -19.1]));
}

const neon = (p: Tiga, rz = 0, ry = 0, hidup = 1): THREE.BufferGeometry => taruh([bagian(kotak(1.7, 0.4, 9.6), CAT), ...[-0.45, 0.45].map((x) => bagian(tabung(0.17, 0.17, 9, 7), hidup ? nyala(0xfff0d8, 5 * hidup) : { w: 0x3a3430, k: 0.4 }, [x, -0.34, 0], [PI / 2, 0, 0], 1, true)), ...[-3.6, 3.6].map((z) => bagian(kotak(0.07, 2.2, 0.07), BESI, [0, 1.2, z]))], p, ry, rz);
/** Seragam di gantungan: bahu, lengan yang jatuh lemas, kerah, kancing, kadang topinya masih ada. */
function seragam(w: number, topi: boolean): THREE.BufferGeometry {
  const k: Kulit = { w, k: 1 }, gelap = redup(k, 0.45), KUNINGAN: Kulit = { w: 0xc89a4a, k: 0.35, l: 0.9 };
  return gabung(bagian(cincin(0.22, 0.05, 10, 5, 4.4), LOGAM, [0, 0.35, 0]), bagian(papan([[-0.3, -0.1], [-1.35, -0.55], [-1.5, -0.95], [-1.15, -2.4], [-1.3, -5], [-0.1, -5.15], [0, -3.4], [0.1, -5.15], [1.3, -5], [1.15, -2.4], [1.5, -0.95], [1.35, -0.55], [0.3, -0.1]], 0.55), k, [0, 0, -0.28], [-PI / 2, 0, 0]),
    ...[-1, 1].flatMap((s) => [bagian(tabung(0.36, 0.42, 3.4, 7), redup(k, 0.85), [s * 1.52, -2.4, 0.05], [0.05, 0, s * 0.1], 1, true), bagian(tabung(0.45, 0.45, 0.3, 7), gelap, [s * 1.69, -4, 0.05]), bagian(kotak(0.8, 0.14, 0.7), gelap, [s * 1, -0.42, 0.05], [0, 0, s * -0.38])]),
    bagian(kotak(0.95, 0.3, 0.8), gelap, [0, -0.25, 0.05]), bagian(kotak(2.5, 0.26, 0.95), gelap, [0, -2.55, 0]), ...kali(4, (i) => bagian(bola(0.09, 6), KUNINGAN, [0.24, -0.9 - i * 0.5, 0.42])),
    ...(topi ? [bagian(tabung(0.85, 0.62, 0.45, 12), k, [0, 0.95, 0]), bagian(kotak(1, 0.08, 0.5), gelap, [0, 0.74, 0.62], [0.25, 0, 0])] : []));
}
/** Ranjang dorong. Kepalanya di -z. */
const brankar = (kusut: number) => [...[-1.5, 1.5].flatMap((x) => [bagian(tabung(0.11, 0.11, 8.4, 6), CAT, [x, 3, 0], [PI / 2, 0, 0]), bagian(tabung(0.08, 0.08, 5, 6), CAT, [x * 1.08, 4.3, 0.6], [PI / 2, 0, 0]), ...[-3.4, 3.4].flatMap((z) => [bagian(tabung(0.1, 0.1, 2.6, 6), CAT, [x, 1.7, z]), bagian(tabung(0.36, 0.36, 0.2, 10), BESI, [x, 0.36, z], [0, 0, PI / 2])])]), bagian(kotak(3, 0.55, 8), KASUR, [0, 3.35, 0]), bagian(kotak(2.2, 0.45, 1.6), KAIN, [0, 3.85, -3], [0.1, 0.1, 0]),
  bagian(kotak(3.25, 0.12, 4.6), KAIN, [0.1, 3.72, 1.4 + kusut], [0, kusut * 0.1, 0.02]), bagian(kotak(0.1, 2.1, 4.2), redup(KAIN, 0.85), [1.68, 2.75, 1.5 + kusut], [0, kusut * 0.1, 0.06]), bagian(tabung(0.07, 0.07, 3, 5), CAT, [0, 4.6, -4.2], [0, 0, PI / 2])];
const infus = () => [bagian(tabung(0.07, 0.07, 8, 6), CAT, [0, 4, 0]), ...kali(4, (i) => bagian(kotak(0.12, 0.12, 1.2), CAT, [Math.sin(i * PI / 2) * 0.5, 0.15, Math.cos(i * PI / 2) * 0.5], [0, i * PI / 2, 0])), bagian(kotak(1, 0.06, 0.06), CAT, [0, 7.9, 0]), bagian(kotak(0.5, 0.9, 0.16), { w: 0xd8c8a8, k: 0.3 }, [0.45, 7.3, 0]), bagian(tabung(0.025, 0.025, 4, 4), KAIN, [0.45, 4.9, 0.1], [0.05, 0, 0.04])];
const kursiRoda = () => [...[-1.1, 1.1].flatMap((x) => [bagian(cincin(1.35, 0.08, 20, 5), CAT, [x, 1.4, 0.2], [0, PI / 2, 0]), bagian(cincin(0.4, 0.07, 10, 5), BESI, [x, 0.42, 2], [0, PI / 2, 0]), bagian(tabung(0.07, 0.07, 4.2, 5), CAT, [x * 0.9, 3, -0.9]), bagian(kotak(0.16, 0.12, 2), BESI, [x * 0.9, 3.1, 0.3])]), bagian(kotak(1.9, 0.2, 2), { w: 0x5a2f24, k: 0.9 }, [0, 2, 0.4]), bagian(kotak(1.9, 2.4, 0.16), { w: 0x5a2f24, k: 0.9 }, [0, 3.5, -0.9]), bagian(kotak(1.6, 0.1, 0.8), CAT, [0, 0.5, 2.4])];
/** Tirai berlipat yang menggantung dari y 0. Tepi bawahnya robek tidak rata. */
function tirai(w: number, t: number, benih: number, k: Kulit = KAIN): THREE.BufferGeometry {
  const nx = Math.round(w * 3), g = new THREE.PlaneGeometry(w, t, nx, 5), p = g.attributes.position!;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), u = 0.5 - p.getY(i) / t, l = Math.round((x / w + 0.5) * nx); p.setXYZ(i, x + Math.sin(x * 1.3 + benih) * u * 0.25, -u * t * (1 - 0.13 * hash(l >> 1, benih) * u), Math.sin(x * 2.9 + benih) * (0.32 + 0.2 * u)); }
  const g2 = g.clone(); g2.index!.array.reverse();
  return gabung(bagian(g, k), bagian(g2, redup(k, 0.75)));
}
const papanTanda = (panah: number) => [bagian(kotak(8.4, 2.4, 0.5), BESI), bagian(kotak(8, 2, 0.1), nyala(0xe8b070, 0.42), [0, 0, 0.26]), ...(panah ? [bagian(kotak(3.4, 0.4, 0.06), RONGGA, [-1.6 * panah, 0, 0.33]), ...[-1, 1].map((s) => bagian(kotak(1.3, 0.36, 0.06), RONGGA, [-3 * panah + 0.05 * panah, s * 0.36, 0.33], [0, 0, s * panah * -0.75]))] : []), ...[-3, 3].map((x) => bagian(kotak(0.1, 2.4, 0.1), BESI, [x, 2.2, 0]))];
/** Daun pintu dengan jendela bulat. `cahaya` lebih dari nol berarti ada lampu di baliknya. */
const daunPintu = (cahaya: number) => [bagian(kotak(3.6, 12.2, 0.3), { w: 0x6a4a3a, k: 0.7 }, [1.8, 6.1, 0]), bagian(tabung(0.95, 0.95, 0.36, 18), cahaya ? nyala(0xffb070, cahaya) : RONGGA, [1.8, 8.4, 0], [PI / 2, 0, 0]), bagian(cincin(1, 0.13, 18, 6), CAT, [1.8, 8.4, 0.16], [0, 0, 0], 1, true), bagian(kotak(2.6, 1.6, 0.06), CAT, [1.8, 1.3, 0.18]), bagian(kotak(0.2, 1.8, 0.3), CAT, [3.2, 5.6, 0.25])];
const kabelJuntai = (p: Tiga, t: number, benih: number) => bagian(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(kali(5, (i) => new THREE.Vector3(p[0] + Math.sin(i * 1.9 + benih) * 0.5 * i * 0.4, p[1] - t * i / 4, p[2] + Math.cos(i * 1.4 + benih) * 0.3 * i * 0.4))), 10, 0.07, 4), BESI);
const lampuDarurat = (p: Tiga) => [bagian(kotak(0.5, 0.9, 1.1), BESI, p), bagian(bola(0.42, 10), nyala(0xff3a20, 3), [p[0] - Math.sign(p[0]) * 0.35, p[1], p[2]], [0, 0, 0], 1, true)];

const SERAGAM = [0x6a4a34, 0x5a4a3e, 0x7a3e2c, 0x4e4438];
/** Rel panjang dengan seragam berderet. Beberapa gantungannya kosong. */
function rel(b: Potong, s: number, benih: number, isi: number) {
  const a = buatAcak(benih); b.push(bagian(tabung(0.13, 0.13, 37, 6), LOGAM, [s * 20.6, 3.4, 0], [PI / 2, 0, 0], 1, true), ...[-17, -6, 6, 17].map((z) => bagian(kotak(3, 0.16, 0.16), LOGAM, [s * 22, 3.6, z])));
  for (let i = 0; i < 9; i++) if (a() < isi) b.push(taruh([seragam(SERAGAM[Math.floor(a() * 4)]!, a() < 0.35)], [s * 20.6, 3, i * 4 - 16 + a() * 1.2], -s * PI / 2 + (a() - 0.5) * 0.9, (a() - 0.5) * 0.08)); else b.push(bagian(cincin(0.24, 0.05, 10, 5, 4.4), LOGAM, [s * 20.6, 3.2, i * 4 - 16]));
}
const jendela = (s: number, z: number): Potong => [bagian(kotak(0.2, 11, 5.4), nyala(0xc8481c, 0.55), [s * (LEBAR - 0.05), 3.5, z]), ...[-2.8, 0, 2.8].map((d) => bagian(kotak(0.7, 11.4, 0.4), BESI, [s * (LEBAR - 0.25), 3.5, z + d])), ...[-2.2, 1.6, 5.4, 9.2].map((y) => bagian(kotak(0.7, 0.36, 5.9), BESI, [s * (LEBAR - 0.25), y, z]))];
const lampuBedah = (p: Tiga, rz: number) => taruh([bagian(bubut([[-0.2, 3.6], [0.5, 3.2], [0.9, 1.2], [1, 0]], 24).rotateX(-PI / 2), CAT, [0, 0, 0], [0, 0, 0], 1, true), ...kali(7, (i) => bagian(tabung(0.78, 0.78, 0.1, 14), nyala(0xfff0d8, 4.2), i < 6 ? [Math.cos(i * PI / 3) * 2.2, -0.1, Math.sin(i * PI / 3) * 2.2] : [0, -0.1, 0])), bagian(tabung(0.2, 0.2, 4, 7), CAT, [0, 2.8, 0])], p, 0, rz);

/** Satu potongan utuh: isinya dirakit, lalu cahaya lampunya dipanggang. */
const potongan = (isi: (b: Potong) => readonly Lampu[]) => () => { const b: Potong = [], l = isi(b); return panggang(gabung(...b), l); };
export const HIASAN = {
  /** Seragam berderet di kiri dan kanan, lampunya masih utuh. */
  lorongGantung: potongan((b) => { cangkang(b, 3, 0.05); rel(b, -1, 5, 0.85); rel(b, 1, 9, 0.8); b.push(neon([0, 12.2, 0])); return [[0, 11.4, -3, 1.7], [0, 11.4, 3, 1.7]]; }),
  /** Ranjang dorong ditinggal melintang, satu lampu tergantung sebelah. */
  lorongRanjang: potongan((b) => {
    cangkang(b, 11, 0.12, [[-1, -8], [1, 7]]); b.push(taruh(brankar(0.4), [-19.6, LANTAI, 7], 0.12), taruh(brankar(-0.6), [19.4, LANTAI, -9], 3.3), taruh(infus(), [-17, LANTAI, 1.4]), taruh(kursiRoda(), [18.6, LANTAI, 14.5], -1.9), taruh(daunPintu(0), [-LEBAR + 0.2, LANTAI, -4.3], 0.7), taruh(daunPintu(0.9), [LEBAR - 0.3, LANTAI, 3.3], -PI / 2), taruh(daunPintu(0), [LEBAR - 0.3, LANTAI, 10.8], PI + 0.5),
      neon([-7, 9.6, 1], 0.42), neon([8, 12.2, -6], 0, 0, 0), kabelJuntai([-3.4, 13.6, 3], 5, 2), ...lampuDarurat([22.6, 8.6, -12])); return [[-7, 8.8, 1, 3]]; }),
  /** Tirai menutup satu sisi, papan tanda bersinar redup di atas. */
  lorongTirai: potongan((b) => {
    cangkang(b, 17, 0.07, [[1, -9]]); b.push(bagian(tabung(0.12, 0.12, 38, 6), LOGAM, [-19.6, 6.2, 0], [PI / 2, 0, 0], 1, true)); for (const [z, w] of [[-14, 8], [-5.6, 6.4], [6, 9.5], [15.4, 5]] as const) b.push(taruh([tirai(w, 17.6, z)], [-19.6, 6.1, z], PI / 2));
    b.push(taruh(papanTanda(1), [6, 10.6, 12]), taruh(daunPintu(0), [LEBAR - 0.3, LANTAI, -12.8], -PI / 2), taruh(daunPintu(1.1), [LEBAR - 0.3, LANTAI, -5.2], PI / 2), taruh(infus(), [20.4, LANTAI, 4]), taruh(brankar(0.2), [20, LANTAI, 11], 0.05), neon([4, 12.2, -8])); return [[4, 11.4, -8, 3]]; }),
  /** Langit-langit runtuh, kabel dan pipa keluar. Hampir gelap. */
  lorongPipa: potongan((b) => {
    cangkang(b, 23, 0.26, [[-1, 9]]); for (const [x, z, t, n] of [[-9, -4, 5, 1], [-7.6, -3, 4.5, 4], [11, 8, 5, 7], [16, -12, 8, 3], [-15, 13, 5, 5]] as const) b.push(kabelJuntai([x, 14.4, z], t, n));
    b.push(bagian(tabung(0.7, 0.7, 24, 10), KARAT, [18.6, 6.5, 4], [PI / 2 + 0.34, 0, 0.1], 1, true), bagian(tabung(0.45, 0.45, 40, 9), LOGAM, [-20, 9, 0], [PI / 2, 0, 0], 1, true), taruh(papanTanda(0), [-7, 11.6, -8], 0, 0.3), ...kali(7, (i) => bagian(kotak(2.2 + i % 3, 0.25, 2 + i % 2), redup(TEMBOK, 0.6), [Math.sin(i * 2.3) * 19, LANTAI + 0.3 + (i % 3) * 0.2, i * 5 - 17], [i * 0.2 % 0.4, i, (i % 3) * 0.1])),
      taruh([seragam(SERAGAM[1]!, true)], [20.4, 3, -14], -2), neon([10, 11.6, -2], -0.16, 0.2, 0.5), ...lampuDarurat([-22.6, 7.6, 1])); return [[10, 11, -2, 1.1]]; }),
  /** Bangsal: ranjang berderet menghadap jalan, dipisah tirai, di bawah lampu bedah. */
  bangsalRanjang: potongan((b) => {
    cangkang(b, 31, 0.05); for (const s of [-1, 1]) for (const z of [-13, 0, 13]) b.push(taruh(brankar((z + s * 3) * 0.04), [s * 18.8, LANTAI, z], s * -PI / 2), ...jendela(s, z), taruh(infus(), [s * 21.6, LANTAI, z + 3.2]));
    for (const s of [-1, 1]) for (const z of [-6.6, 6.6]) if (s * z > 0) b.push(taruh([tirai(6.6, 13, z)], [s * 19.6, 1.6, z]), bagian(tabung(0.1, 0.1, 7.4, 6), LOGAM, [s * 19.8, 1.7, z], [0, 0, PI / 2]));
    b.push(lampuBedah([0, 11, 0], 0.14)); return [[0, 10, 0, 3.4]]; }),
  bangsalTirai: potongan((b) => {
    cangkang(b, 37, 0.1); for (const s of [-1, 1]) { b.push(taruh([tirai(11, 17, s * 3)], [s * 20.4, 5, s * -9], PI / 2), taruh([tirai(7, 17, s * 5)], [s * 20.4, 5, s * 12], PI / 2), bagian(tabung(0.12, 0.12, 38, 6), LOGAM, [s * 20.4, 5.1, 0], [PI / 2, 0, 0], 1, true), taruh(brankar(s), [s * 19.4, LANTAI, s * 3], s * 0.2)); }
    b.push(taruh(kursiRoda(), [-18.4, LANTAI, -15], 0.8), ...lampuDarurat([22.6, 9, 14]), ...lampuDarurat([-22.6, 9, -14]), neon([0, 12.2, 0])); return [[0, 11.4, 0, 2.6]]; }),
  /** Yang berdiri di ujung lorong: mantel panjang tanpa isi di depan ambang yang bersinar pucat. Hilang sebelum sempat didekati. */
  siluetLorong: () => gabung(bagian(papan([[-4.6, 0], [4.6, 0], [4.6, 15], [-4.6, 15]], 0.2), nyala(0xffe0b0, 0.55), [0, 0, -5], [-PI / 2, 0, 0]), ...[[-5, 7.5, 0.9, 16], [5, 7.5, 0.9, 16]].map(([x, y, w, h]) => bagian(kotak(w!, h!, 1), RONGGA, [x!, y!, -4.8])), bagian(kotak(11, 0.9, 1), RONGGA, [0, 15.4, -4.8]),
    bagian(papan([[-0.5, 9], [-1.7, 8.3], [-1.9, 5], [-1.6, 0.2], [1.6, 0.2], [1.9, 5], [1.7, 8.3], [0.5, 9]], 0.8), RONGGA, [0, 0, 0], [-PI / 2, 0, 0]), ...[-1, 1].map((s) => bagian(tabung(0.34, 0.26, 5.6, 7), RONGGA, [s * 2.1, 5.6, 0], [0, 0, s * 0.07])), bagian(bola(0.85, 10), RONGGA, [0, 10, 0], [0, 0, 0], [0.9, 1.15, 0.9], true), bagian(tabung(1.1, 0.95, 0.5, 14), RONGGA, [0, 10.9, 0])),
};

/** Potongan yang dipakai tiap jenis lorong. */
export const LORONG: Record<'benteng' | 'bangsal', readonly (keyof typeof HIASAN)[]> = { benteng: ['lorongGantung', 'lorongRanjang', 'lorongTirai', 'lorongPipa'], bangsal: ['bangsalRanjang', 'bangsalTirai'] };
/** Potongan ke berapa yang dipasang di petak ini, dan apakah diputar balik. Tidak pernah sama dua kali berturut-turut. */
export function pilihPotong(petak: number, n: number): [no: number, balik: boolean] { const p = (i: number) => (n > 2 ? Math.floor(hash(i, 41) * (n - 1)) + (i % 2 ? 1 : 0) : Math.abs(i) % n); return [p(petak) === p(petak - 1) && n > 2 ? (p(petak) + 2) % n : p(petak), hash(petak, 43) < 0.5]; }
/** Terang lampu satu petak, 0 sampai 1. Berkedipnya ikut ketukan, tapi tiap petak punya tabiat sendiri. */
export function lampuPetak(petak: number, ketuk: number, denyut: number, ragam: number): number {
  const k = Math.floor(ketuk), f = ketuk - k, h = hash(petak, 47);
  if (ragam === 1) return (k + petak) % 2 ? 0.05 : 0.18 + 0.95 * denyut; // hidup bergiliran, jadi cahayanya berjalan di lorong
  if (ragam === 2) return h < 0.3 ? 0.25 + 0.6 * denyut : 0.62 + 0.3 * denyut;
  if (h < 0.22) return hash(k, petak) < 0.4 ? 0.06 + 0.8 * denyut : 0.05; // hampir mati
  if (h < 0.6) return hash(k, petak) < 0.3 && f < 0.36 ? (f < 0.1 || (f > 0.18 && f < 0.24) ? 0.08 : 0.8) : 0.85; // tersendat di sebagian ketukan
  return 0.8 + 0.2 * denyut;
}
/** Siluet yang sedang terlihat: letak menyamping, jarak di depan, dan terangnya. Selalu padam sebelum kapal sampai. */
export function siluet(tempuh: number, ketuk: number): readonly [x: number, z: number, terang: number] | null {
  const JEDA = 520, i = Math.floor((tempuh + 260) / JEDA), z = i * JEDA + 160 * hash(i, 53) - tempuh + 40; if (i < 1 || z < 95 || z > 240) return null;
  const k = Math.floor(ketuk), padam = z < 125 && k % 2 === 1; return padam ? null : [(hash(i, 59) - 0.5) * 14, z, mulus(240, 205, z) * (hash(k, 61) < 0.25 ? 0.15 : 1)];
}
