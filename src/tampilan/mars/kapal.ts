// Bagian kapal yang datang dari Mars: pelat Pipit Baja, wujud upgrade tingkat 6 dan 7, Palu Pawai, dan lima modul Uni Bara. Badan dasarnya di ../model.ts.
import * as THREE from 'three';
import { BAJA, KARET, KAYU, KUNINGAN, TEMBAGA, kali, pipaZ, selang, taruh } from '../bagianKapal.ts';
import type { Potong } from '../bagianKapal.ts';
import { BESI, NOL, PI, WARNA, bagian, bola, bubut, cincin, kerucut, kotak, nyala, papan, tabung } from '../rakit.ts';
import type { Kulit, Tiga } from '../rakit.ts';

type Titik = readonly [number, number];
export const KARATAN: Kulit = { w: 0x9c3d24, k: 0.72, l: 0.55 };
const GELAP: Kulit = { w: 0x4d565e, k: 0.55, l: 0.85 }, CAT: Kulit = { w: WARNA.kapal, k: 0.6, l: 0.2, n: 0.06 }, LAS: Kulit = { w: 0xc9b08c, k: 0.5, l: 0.8 }, BARA = 0xff8a2e;
const dua = (f: (s: number) => Potong[]) => [...f(-1), ...f(1)];
/** Paku keling: delapan segitiga, jadi boleh banyak. */
const keling = (p: Tiga, k: Kulit = BAJA, r = 0.042) => bagian(new THREE.OctahedronGeometry(r), k, p, [0, 0.6, 0]);
/** Bekas las: butiran yang menumpuk sepanjang garis. */
const las = (a: Tiga, b: Tiga, n: number) => kali(n, (i) => { const t = i / (n - 1), g = i % 2 ? 0.012 : -0.012; return bagian(new THREE.OctahedronGeometry(0.034), LAS, [a[0] + (b[0] - a[0]) * t + g, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], [0, i, 0], [1, 0.7, 1]); });
/** Tambalan yang dijahit kawat, menghadap +y. */
const tambal = (x: number, z: number) => [bagian(kotak(x, 0.035, z), BAJA), ...[-1, 1].flatMap((s) => [...kali(3, (i) => bagian(kotak(0.13, 0.03, 0.03), KARET, [s * x / 2, 0.022, (i - 1) * z * 0.32], [0, s * 0.25, 0])), ...kali(3, (i) => bagian(kotak(0.03, 0.03, 0.13), KARET, [(i - 1) * x * 0.32, 0.022, s * z / 2], [0, s * 0.25, 0]))])];
/** Nilai garis patah di x. */
const garis = (t: readonly Titik[], x: number) => { let i = 1; while (i < t.length - 1 && t[i]![0] < x) i++; const [a, p] = t[i - 1]!, [b, q] = t[i]!; return p + (q - p) * (x - a) / (b - a); };

/** Bidang sayap tiap wujud: pangkal, kemiringan, tebal ke atas, dan garis depannya [ke luar, z]. */
const SAYAP = [
  { p: [0.5, -0.06], miring: 0.09, atas: 0.03, depan: [[0.3, -0.66], [1.5, -0.3], [1.94, -0.17], [2.3, 0]] },
  { p: [0.42, 0], miring: 0.16, atas: 0.04, depan: [[0.4, -0.77], [0.9, -0.62], [1.95, 0.05], [2.6, 1.1]] },
  { p: [0.5, -0.02], miring: 0.13, atas: 0.13, depan: [[0, -1], [0.8, -0.82], [1.5, -0.42], [2.2, 0.16], [2.62, 0.98]] },
] as const satisfies readonly { p: Titik; miring: number; atas: number; depan: readonly Titik[] }[];
const sayap = (bentuk: number) => SAYAP[Math.max(0, bentuk - 1)]!;
/** Titik di permukaan atas sayap. */
const diSayap = (bentuk: number, s: number, x: number, z: number, naik = 0): Tiga => { const w = sayap(bentuk); return [s * (w.p[0] + x * Math.cos(w.miring)), w.p[1] + x * Math.sin(w.miring) + w.atas + naik, z]; };

// ---------- Pipit Baja ----------
const BELAKANG: readonly Titik[] = [[0, 1], [0.9, 0.98], [1.7, 1.08], [2.3, 1.24], [2.9, 1.66]], CAT_DEPAN: readonly Titik[] = [[0, 0.42], [0.8, 0.44], [1.6, 0.66], [2.75, 1.2]], CAT_BELAKANG: readonly Titik[] = [[0, 0.74], [0.8, 0.76], [1.6, 0.94], [2.9, 1.5]];
/** Pelat sayap yang bertumpuk dari pangkal ke ujung: dari, sampai, tinggi, tebal, kulit. */
const LEMPENG: readonly [number, number, number, number, Kulit][] = [[-0.12, 0.8, 0.09, 0.2, KARATAN], [0.66, 1.5, 0.05, 0.17, GELAP], [1.36, 2.14, 0.015, 0.14, KARATAN]];
/** Semua yang membungkus Pipit: paruh, sabuk pelat, sayap berlapis, dan rumah mesin. Muka kuningnya dibiarkan terbuka. */
export function badanBaja(tubuh: Tiga): Potong[] {
  const g: Potong[] = [], sabuk = (z: number, a: number, z2: number, b: number, k: Kulit, tebal = 0.07) => g.push(bagian(bubut([[z, a], [z + 0.025, a + tebal], [z2 - 0.03, b + tebal], [z2, b]], 20), k, NOL, NOL, tubuh, true));
  const lingkar = (z: number, r: number, k: Kulit) => g.push(...kali(11, (i) => { const a = (i - 5) * 0.4; return keling([Math.sin(a) * r * tubuh[0], Math.cos(a) * r * tubuh[1], z], k); }));
  g.push(bagian(bubut([[-3, 0], [-2.86, 0.1], [-2.5, 0.27], [-2.2, 0.41]], 8), GELAP, NOL, NOL, tubuh), bagian(cincin(0.4, 0.05, 16, 6), BAJA, [0, 0, -2.2], NOL, tubuh, true), bagian(kotak(0.07, 0.09, 0.9), BAJA, [0, 0.23, -2.55], [0.36, 0, 0]));
  g.push(bagian(bubut([[-2.45, 0.22], [-1.9, 0.48], [-1.3, 0.64], [-0.5, 0.74], [0.4, 0.74], [1.05, 0.64]], 14), GELAP, [0, -0.17, 0], NOL, [0.93, 0.72, 1], true));
  sabuk(-1.42, 0.57, -0.8, 0.655, KARATAN); sabuk(-0.84, 0.65, -0.12, 0.685, GELAP, 0.085); sabuk(-0.18, 0.68, 0.43, 0.655, KARATAN); sabuk(0.42, 0.65, 0.75, 0.635, CAT, 0.045); sabuk(0.74, 0.63, 1.08, 0.58, GELAP, 0.08);
  g.push(bagian(bubut([[0.9, 0.58], [1.6, 0.44], [2, 0.34]]), BESI, NOL, NOL, tubuh, true)); sabuk(1.17, 0.54, 1.5, 0.465, KARATAN, 0.075); sabuk(1.6, 0.44, 1.95, 0.35, GELAP, 0.07);
  // Inti asing masih hidup di bawah bajanya.
  for (const [z, r] of [[1.125, 0.585], [1.55, 0.485]] as const) g.push(bagian(cincin(r, 0.026, 20, 5), nyala(WARNA.asing, 1.5), [0, 0, z], NOL, tubuh, true));
  lingkar(-1.3, 0.665, BAJA); lingkar(0.32, 0.74, BAJA); lingkar(0.98, 0.67, KUNINGAN);
  g.push(taruh(tambal(0.34, 0.3), [-0.5, 0.2, -1.52], [0.16, 0, 1.05]), ...las([0.28, 0.68, -0.98], [0.62, 0.42, -0.8], 9));
  g.push(...dua((s) => {
    const w = sayap(3), p: Tiga = [s * w.p[0], w.p[1], 0], r: Tiga = [0, 0, s * w.miring], c: Tiga = [s, 1, 1], diatas = (y: number): Tiga => [p[0], p[1] + y, 0];
    return [
      bagian(papan([[0, -0.93], [0.8, -0.74], [1.5, -0.34], [2.2, 0.24], [2.62, 1.1], [2.2, 1.12], [1.6, 1], [0, 0.94]], 0.1), BESI, diatas(-0.08), r, c),
      bagian(papan([[2, 0.02], [2.34, 0.36], [2.98, 1.78], [2.5, 1.42], [2, 1.18]], 0.11), GELAP, diatas(-0.02), r, c),
      bagian(papan([[2.2, 0.16], [2.34, 0.34], [2.98, 1.78], [2.78, 1.46], [2.24, 0.42]], 0.14), BAJA, diatas(0), r, c),
      ...LEMPENG.flatMap(([a, b, y, t, k], i) => {
        const d = garis(w.depan, b), e = garis(BELAKANG, b), m = (d + e) / 2, atas = y + t * 0.35;
        return [
          bagian(papan([[a, garis(w.depan, Math.max(0, a))], [b, d], [b + 0.14, m], [b, e], [a, garis(BELAKANG, Math.max(0, a))]], t), k, diatas(y), r, c),
          bagian(papan([[b - 0.1, d + 0.03], [b - 0.02, d + 0.02], [b + 0.12, m], [b - 0.02, e - 0.02], [b - 0.1, e - 0.03], [b + 0.03, m]], 0.03), BAJA, diatas(atas + 0.02), r, c),
          ...kali(5, (j) => { const u = 0.1 + j * 0.2, z = d + (e - d) * u; return keling([p[0] + s * (b - 0.17 + 0.13 * (1 - Math.abs(u - 0.5) * 2)), p[1] + atas + 0.02 + (b - 0.1) * Math.sin(w.miring), z], i === 1 ? KUNINGAN : BAJA); }),
          // Satu garis cat kuning dari ujung ke ujung, terputus di sambungan pelat.
          bagian(papan([[Math.max(0, a), garis(CAT_DEPAN, Math.max(0, a))], [b - 0.05, garis(CAT_DEPAN, b - 0.05)], [b - 0.05, garis(CAT_BELAKANG, b - 0.05)], [Math.max(0, a), garis(CAT_BELAKANG, Math.max(0, a))]], 0.02), CAT, diatas(atas + 0.012), r, c),
        ];
      }),
      bagian(papan([[2.2, 0.94], [2.66, 1.17], [2.8, 1.45], [2.2, 1.19]], 0.02), CAT, diatas(0.04), r, c),
      // Sirip perisai di belakang sayap, ditekuk ke bawah seperti ujung bulu.
      ...kali(4, (i) => { const x = 0.42 + i * 0.6, q = diSayap(3, s, x, garis(BELAKANG, x) + 0.02, -0.13 - i * 0.015); return bagian(papan([[-0.29, -0.3], [0.29, -0.3], [0.32, 0.2], [0, 0.5], [-0.32, 0.2]], 0.09), i % 2 ? KARATAN : GELAP, q, [0.3, s * -0.12 * i, s * w.miring], c); }),
      // Rumah mesin: bibir baja, sabuk, dan celah yang masih merah panas.
      bagian(bubut([[-1.24, 0.13], [-1.16, 0.25], [-0.5, 0.31], [0.5, 0.3], [0.9, 0.22]], 14), GELAP, [s * 1.35, -0.2, 0.05], NOL, 1, true), bagian(cincin(0.215, 0.05, 14, 6), BAJA, [s * 1.35, -0.2, -1.16], NOL, 1, true), bagian(pipaZ(0.17, 0.17, 0.04, 12), nyala(BARA, 0.5), [s * 1.35, -0.2, -1.1]),
      bagian(pipaZ(0.335, 0.335, 0.12, 14), KARATAN, [s * 1.35, -0.2, -0.62], NOL, 1, true),
      ...kali(3, (i) => bagian(kotak(0.05, 0.07, 0.24), nyala(BARA, 2), [s * (1.35 + 0.285), -0.2, 0.02 + i * 0.27], [0, 0, 0])),
      // Kelopak di sekitar lubang mesin besar.
      ...kali(4, (i) => { const a = s * (0.39 + i * 0.785); return bagian(kotak(0.27, 0.06, 0.4), i % 2 ? GELAP : KARATAN, [Math.sin(a) * 0.5, Math.cos(a) * 0.5, 2.02], [Math.cos(a) * -0.16, Math.sin(a) * 0.16, -a]); }),
    ];
  }));
  // Amplop di sayap kiri dan tambalan di sayap kanan.
  const cap: Kulit = { w: WARNA.krem, k: 0.8 };
  g.push(taruh([...[-1, 1].flatMap((s) => [bagian(kotak(0.5, 0.02, 0.045), cap, [0, 0, s * 0.16]), bagian(kotak(0.045, 0.02, 0.36), cap, [s * 0.23, 0, 0]), bagian(kotak(0.3, 0.02, 0.045), cap, [s * 0.115, 0, -0.06], [0, s * 0.62, 0])])], diSayap(3, -1, 1.12, -0.08, 0.03), [0, 0.42, -0.13]),
    taruh(tambal(0.36, 0.44), diSayap(3, 1, 1.84, 0.42, -0.05), [0, -0.4, 0.13]), ...las(diSayap(3, 1, 0.12, -0.5, 0.05), diSayap(3, 1, 0.55, -0.2, 0.05), 11), ...las(diSayap(3, -1, 1.62, 0.3, -0.04), diSayap(3, -1, 2, 0.62, -0.05), 9));
  return g;
}

// ---------- Upgrade tingkat 6 dan 7 ----------
/** 6: bibir baja di sepanjang depan sayap. 7: kerangka baja dan dua lampu sorot di atas kokpit. */
export function lambungJauh(L: number, bentuk: number): Potong[] {
  const w = sayap(bentuk), g: Potong[] = [];
  if (L > 5) g.push(...dua((s) => [
    bagian(papan([...w.depan.map(([x, z]) => [x, z - 0.12] as const), ...w.depan.toReversed().map(([x, z]) => [x, z + 0.11] as const)], 0.2), BAJA, [s * w.p[0], w.p[1] + w.atas + 0.02, 0], [0, 0, s * w.miring], [s, 1, 1]),
    ...w.depan.slice(0, -1).flatMap(([x, z], i) => { const [x2, z2] = w.depan[i + 1]!; return [0.2, 0.75].map((t) => keling(diSayap(bentuk, s, x + (x2 - x) * t, z + (z2 - z) * t, 0.09), KUNINGAN, 0.06)); })]));
  if (L > 6) g.push(bagian(cincin(0.66, 0.055, 18, 6, PI), BAJA, [0, 0.42, 0.3], NOL, [1, 1.3, 1], true), ...dua((s) => [
    bagian(selang([[s * 0.34, 1.16, 0.3], [s * 0.36, 1.12, -0.35], [s * 0.34, 0.74, -0.88]], 0.042, 8), BAJA, NOL, NOL, 1, true), keling([s * 0.34, 1.2, 0.3], KUNINGAN, 0.08), keling([s * 0.66, 0.5, 0.3], KUNINGAN, 0.08),
    bagian(pipaZ(0.13, 0.1, 0.16, 12), KUNINGAN, [s * 0.17, 1.4, 0.3], NOL, 1, true), ...[-1, 1].map((a) => bagian(pipaZ(0.105, 0.105, 0.02, 12), nyala(0xffd9a0, 2.4), [s * 0.17, 1.4, 0.3 + a * 0.085]))]));
  return g;
}
/** 6: dua mesin kecil di bawah pangkal sayap. 7: gelang besar kedua yang mengelilingi ekor. */
export function reaktorJauh(R: number, api: number): Potong[] {
  const g: Potong[] = [];
  if (R > 5) g.push(...dua((s) => [bagian(bubut([[-0.5, 0.05], [-0.36, 0.13], [0.3, 0.17], [0.52, 0.14]], 12), TEMBAGA, [s * 0.88, -0.56, 0.5], NOL, 1, true), bagian(cincin(0.15, 0.035, 14, 6), BAJA, [s * 0.88, -0.56, 1], NOL, 1, true), bagian(pipaZ(0.13, 0.13, 0.02, 12), nyala(api, 4.4), [s * 0.88, -0.56, 1.02]), bagian(kotak(0.08, 0.4, 0.34), BESI, [s * 0.88, -0.28, 0.45])]));
  if (R > 6) g.push(bagian(cincin(1.2, 0.045, 36, 6), nyala(api, 2.2), [0, 0, 1.72], NOL, 1, true), bagian(cincin(1.2, 0.04, 36, 6), TEMBAGA, [0, 0, 1.63], NOL, 1.02, true), ...kali(6, (i) => { const a = (i + 0.5) * PI / 3; return bagian(kotak(0.06, 0.34, 0.12), TEMBAGA, [Math.sin(a) * 1.03, Math.cos(a) * 1.03, 1.67], [0, 0, -a]); }));
  return g;
}
/** 6: dua bulu ekor panjang. 7: sirip tegak di kedua sayap. */
export function siripJauh(S: number, bentuk: number, kulit: Kulit, api: number): Potong[] {
  const z = bentuk > 1 ? 0.42 : 0.26;
  return dua((s) => [
    ...(S > 5 ? [bagian(papan([[0.3, 0.7], [0.56, 0.7], [0.98, 1.9], [0.9, 2.02], [0.72, 1.9]], 0.06), kulit, [s * 0.12, 0.05, 1.25], [0, 0, s * 0.5], [s, 1, 1]), bagian(papan([[0.72, 1.9], [0.98, 1.9], [1.12, 2.32], [0.9, 2.12]], 0.07), nyala(api, 2.4), [s * 0.12, 0.055, 1.25], [0, 0, s * 0.5], [s, 1, 1])] : []),
    ...(S > 6 ? [bagian(papan([[0, z], [0.62, z + 0.34], [0.86, z + 0.72], [0.5, z + 0.62], [0, z + 0.5]], 0.08), kulit, diSayap(bentuk, s, 1.92, 0, -0.04), [0, 0, s * (PI / 2 - 0.16)], [s, 1, 1]), bagian(papan([[0.62, z + 0.34], [1.02, z + 0.84], [0.86, z + 0.72], [0.5, z + 0.62]], 0.09), nyala(api, 2.4), diSayap(bentuk, s, 1.92, 0, -0.04), [0, 0, s * (PI / 2 - 0.16)], [s, 1, 1])] : []),
  ]);
}
/** 6: dua tabung pendingin di sisi laras. 7: mahkota menyala di ujungnya. `z` letak ujung laras, `r` jari-jarinya. */
export function meriamJauh(m: number, api: number, z: number, r: number, tepi: number): Potong[] {
  return [
    ...(m > 5 ? dua((s) => [bagian(pipaZ(0.06, 0.06, -z * 0.52, 8), TEMBAGA, [s * tepi, -0.06, z * 0.46], NOL, 1, true), ...[0.24, 0.68].map((t) => bagian(kotak(0.16, 0.1, 0.08), BAJA, [s * (tepi - 0.03), -0.05, z * t]))]) : []),
    ...(m > 6 ? [bagian(cincin(r + 0.1, 0.034, 20, 6), nyala(api, 2.6), [0, 0, z + 0.04], NOL, 1, true), ...kali(4, (i) => { const a = (i + 0.5) * PI / 2; return bagian(kotak(0.06, 0.13, 0.3), KUNINGAN, [Math.sin(a) * (r + 0.07), Math.cos(a) * (r + 0.07), z + 0.12], [0, 0, -a]); })] : []),
  ];
}

// ---------- Palu Pawai ----------
/** Rumah pistonnya, pangkal di titik nol dan mengarah ke -z. Kepala palunya `KEPALA_PALU`, terpisah supaya bisa memukul. */
export const PUCUK_PALU = (m: number, api: number): Potong[] => [
  bagian(bubut([[-0.95, 0.12], [-0.92, 0.2], [-0.8, 0.21], [0.12, 0.21], [0.24, 0.14], [0.26, 0]], 8), GELAP), bagian(pipaZ(0.225, 0.225, 0.12, 8), KARATAN, [0, 0, -0.12]), bagian(cincin(0.15, 0.045, 12, 6), KUNINGAN, [0, 0, -0.96], NOL, 1, true),
  ...dua((s) => [bagian(pipaZ(0.035, 0.035, 0.7, 6), TEMBAGA, [s * 0.235, 0.09, -0.42]), bagian(kotak(0.1, 0.12, 0.1), KUNINGAN, [s * 0.22, 0.09, -0.05])]), bagian(tabung(0.05, 0.05, 0.22, 6), TEMBAGA, [0, 0.27, -0.02]), bagian(kerucut(0.08, 0.1, 8), nyala(api, 1.6), [0, 0.4, -0.02]),
  ...kali(m, (i) => bagian(cincin(0.215, 0.028, 12, 5), nyala(BARA, 1 + m * 0.16), [0, 0, -0.26 - i * 0.095], NOL, 1, true)),
];
/** Pemukul drum barisan depan: gagang berbalut kulit, kepala baja selebar bahu, dan muka pukul yang membara. */
export const KEPALA_PALU = (m: number): Potong[] => {
  const p = 1.42 + m * 0.05, r = 0.2 + m * 0.012, l = 0.62 + m * 0.035, silang = (a: number, b: number, t: number) => tabung(a, b, t, 8).rotateY(PI / 8).rotateZ(PI / 2);
  return [bagian(pipaZ(0.07, 0.07, p, 8), BAJA, [0, 0, -p / 2], NOL, 1, true), bagian(pipaZ(0.095, 0.095, 0.26, 8), KAYU, [0, 0, -p + 0.36], NOL, 1, true),
    bagian(silang(r, r, l), GELAP, [0, 0, -p]), bagian(silang(r * 1.03, r * 1.03, l * 0.24), { w: WARNA.pos, k: 0.7 }, [0, 0, -p]), ...dua((s) => [bagian(silang(r * 1.13, r * 1.13, 0.1), BAJA, [s * l * 0.46, 0, -p]), bagian(silang(r * 0.86, r * 0.86, 0.03), nyala(BARA, 1.8), [s * (l * 0.46 + 0.06), 0, -p])]),
    bagian(kotak(l * 0.8, r * 1.1, 0.06), nyala(BARA, 2.6), [0, 0, -p - r * 0.92]), ...dua((s) => [-1, 1].map((y) => keling([s * l * 0.3, y * r * 0.5, -p - r * 0.98], KUNINGAN, 0.05)))];
};

// ---------- Modul Uni Bara ----------
const ENAMEL: Kulit = { w: 0xf6f2e6, k: 0.3 }, BIRU: Kulit = { w: 0x2f62a8, k: 0.35 };
/** Piring kaleng menghadap +z. */
const piring = (r: number) => [bagian(bubut([[-0.03, 0], [-0.03, r * 0.55], [0.05, r * 0.98], [0.07, r]], 20), { w: 0xc9c4b4, k: 0.4 }, NOL, NOL, 1, true), bagian(bubut([[0.07, r], [0.05, r * 0.95], [-0.01, r * 0.56], [-0.01, 0]], 20), ENAMEL, NOL, NOL, 1, true), bagian(cincin(r, 0.022, 20, 5), BIRU, [0, 0, 0.065], NOL, 1, true), bagian(cincin(r * 0.58, 0.01, 18, 4), BIRU, [0, 0, 0]) ];
/** Tempatnya tidak boleh bertabrakan dengan modul Bumi di ../model.ts. */
export const HIAS_MODUL: Record<'radiator' | 'saringan' | 'sumbu' | 'piring' | 'gema', () => Potong[]> = {
  // Berdiri di atas tas surat, tepat di belakang Sena.
  radiator: () => [taruh([bagian(kotak(0.74, 0.07, 0.17), TEMBAGA, [0, 0.2, 0]), bagian(kotak(0.74, 0.06, 0.17), TEMBAGA, [0, -0.2, 0]), ...dua((s) => [bagian(kotak(0.06, 0.46, 0.18), GELAP, [s * 0.37, 0, 0]), bagian(selang([[s * 0.38, -0.14, 0], [s * 0.52, -0.2, 0.02], [s * 0.5, -0.5, 0.02]], 0.035, 6), KARET)]), ...kali(7, (i) => bagian(kotak(0.05, 0.36, 0.05), nyala(0xff7a2a, 1.5), [(i - 3) * 0.095, 0, 0])), ...kali(4, (i) => bagian(kotak(0.68, 0.016, 0.13), BAJA, [0, -0.12 + i * 0.08, 0])),
    bagian(tabung(0.08, 0.08, 0.07, 10), { w: WARNA.pos, k: 0.5, l: 0.2 }, [0.2, 0.27, 0]), bagian(tabung(0.1, 0.1, 0.03, 10), BAJA, [0.2, 0.31, 0])], [0, 1.13, 0.68], [-0.1, 0, 0])],
  // Corong napas: mangkuk kacanya sudah setengah penuh pasir.
  saringan: () => [bagian(selang([[-0.58, 0.16, 0.62], [-0.8, 0.22, 0.62], [-0.88, 0.42, 0.62], [-0.88, 0.8, 0.62]], 0.06, 10), BAJA, NOL, NOL, 1, true), taruh([bagian(tabung(0.17, 0.14, 0.12, 14), { w: 0xe0853a, k: 1, n: 0.1 }, [0, 0.06, 0], NOL, 1, true), bagian(tabung(0.185, 0.172, 0.1, 14), { w: 0xcfe9ea, k: 0.1, l: 0.3, n: 0.12 }, [0, 0.17, 0], NOL, 1, true), bagian(tabung(0.2, 0.2, 0.03, 14), KUNINGAN, [0, 0.23, 0]), bagian(tabung(0.13, 0.13, 0.12, 10), KARET, [0, 0.3, 0]), ...kali(8, (i) => bagian(kotak(0.03, 0.12, 0.03), BAJA, [Math.sin(i * PI / 4) * 0.16, 0.3, Math.cos(i * PI / 4) * 0.16])), bagian(new THREE.SphereGeometry(0.24, 14, 4, 0, PI * 2, 0, PI / 2), KARATAN, [0, 0.36, 0], NOL, [1, 0.55, 1], true), bagian(tabung(0.24, 0.22, 0.03, 14), GELAP, [0, 0.355, 0])], [-0.88, 0.78, 0.62])],
  // Bom bulat di sayap kanan, sumbunya tinggal sejengkal.
  sumbu: () => [taruh([bagian(bola(0.21, 12), { w: 0x23262b, k: 0.35, l: 0.6 }, NOL, NOL, 1, true), bagian(tabung(0.08, 0.09, 0.09, 10), BAJA, [0, 0.21, 0]), bagian(cincin(0.215, 0.03, 16, 5), { w: WARNA.pos, k: 0.6 }, NOL, [PI / 2, 0, 0], 1, true), bagian(selang([[0, 0.24, 0], [0.02, 0.34, 0.02], [0.1, 0.38, 0.05], [0.14, 0.47, 0.06]], 0.026, 8), { w: 0xe8d5a8, k: 1 }), ...[0, 1, 2].map((i) => bagian(new THREE.OctahedronGeometry(0.1), nyala(i ? 0xff8a20 : 0xfff0b0, i ? 4 : 6), [0.15, 0.51, 0.06], [0, i, i * 1.05], [0.3, 1.5, 0.3])), bagian(tabung(0.05, 0.12, 0.34, 8), GELAP, [0, -0.34, 0])], [1.42, 0.66, 0.5])],
  // Piring makan seribu porsi, sendok dan garpunya ikut dibaut. Yang kiri telurnya belum dihabiskan.
  piring: () => dua((s) => [taruh([...piring(0.4), ...dua((a) => [bagian(kotak(0.05, 0.86, 0.02), BAJA, [0, 0, -0.07], [0, 0, a * 0.72])]), bagian(bola(0.09, 10), BAJA, [-0.32, 0.37, -0.06], [0, 0, 0.72], [0.8, 1.25, 0.3], true), ...[-1, 0, 1].map((i) => bagian(kotak(0.022, 0.18, 0.02), BAJA, [0.33 + i * 0.036, 0.38 + i * -0.032, -0.07], [0, 0, -0.72])), bagian(kotak(0.12, 0.05, 0.02), BAJA, [0.27, 0.31, -0.07], [0, 0, -0.72]),
    ...(s < 0 ? [bagian(tabung(0.17, 0.18, 0.02, 9).rotateX(PI / 2), { w: 0xffffff, k: 0.5, n: 0.1 }, [0.02, -0.02, 0.01], [0, 0, 0.3], [1.1, 0.85, 1]), bagian(bola(0.075, 10), { w: 0xffb01e, k: 0.25, n: 0.35 }, [0.04, 0, 0.02], NOL, [1, 1, 0.6], true)] : [bagian(cincin(0.13, 0.02, 14, 4, 4), { w: WARNA.pos, k: 0.4 }, [0, 0, 0.005], [0, 0, 0.5]), bagian(kotak(0.06, 0.05, 0.02), { w: 0x4c8a3a, k: 0.6 }, [0.1, -0.12, 0.005], [0, 0, 0.6])]), bagian(tabung(0.03, 0.03, 0.5, 6), GELAP, [0, 0.3, -0.05])], [s * 2.5, -0.36, 0.34], [-0.16, s * 0.12, 0]),
    taruh([...piring(0.3)], [s * 2.12, -0.3, 0.42], [-0.16, s * -0.1, s * 0.2])]),
  // Dua corong saling membelakangi: satu buat musuh, satu buat yang di belakang.
  gema: () => [taruh([...dua((s) => [taruh([bagian(bubut([[0, 0.07], [0.12, 0.09], [0.24, 0.15], [0.34, 0.27]], 16), { w: 0xc8452a, k: 0.55, l: 0.3 }, NOL, NOL, 1, true), bagian(bubut([[0.34, 0.26], [0.2, 0.12], [0.06, 0.06]], 16), { w: 0xf3dcae, k: 0.7, n: 0.12 }, NOL, NOL, 1, true), bagian(cincin(0.265, 0.02, 18, 5), KUNINGAN, [0, 0, 0.34], NOL, 1, true), bagian(bola(0.07, 8), nyala(0xffb850, 3), [0, 0, 0.13], NOL, 1, true)], NOL, [0, s > 0 ? 0 : PI, 0])]), bagian(tabung(0.12, 0.12, 0.2, 12), GELAP, NOL, NOL, 1, true), bagian(tabung(0.035, 0.045, 0.62, 6), BAJA, [0, -0.38, 0])], [0.96, 0.95, 0.62], [0, 0.22, 0])],
};
