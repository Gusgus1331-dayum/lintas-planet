// Kroco: musuh kecil yang datang beramai-ramai. Semuanya mesin tua berwajah. Capek, tapi tetap masuk kerja.
// Wajahnya menghadap +z. Warnanya krem dan biru laut, supaya lepas dari pasir merah dan dari serangan yang oranye.
import * as THREE from 'three';
import type { Musuh } from '../aturan/simulasi.ts';
import { terbuka } from '../aturan/regu.ts';
import type { TaruhMusuh } from './mars/musuh.ts';
import { BESI, LOGAM, NOL, PI, bagian, bola, bubut, cincin, gabung, kerucut, kotak, nyala, papan, tabung } from './rakit.ts';
import type { Kulit, Tiga } from './rakit.ts';

const KREM: Kulit = { w: 0xeadcb8, k: 0.6, l: 0.1, n: 0.06 }, LAUT: Kulit = { w: 0x2a7f92, k: 0.5, l: 0.25, n: 0.05 }, NILA: Kulit = { w: 0x26405e, k: 0.55, l: 0.4 }, BATA: Kulit = { w: 0xc4482c, k: 0.6, l: 0.1, n: 0.1 }, KARET: Kulit = { w: 0x1d1a1e, k: 0.9 };
const PUPIL: Kulit = { w: 0x0b0a10, k: 0.5 }, GURAT: Kulit = { w: 0xa08f6c, k: 0.9 };
const kali = <T>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i)), dua = <T>(f: (s: 1 | -1) => T[]) => [...f(-1), ...f(1)];
const c = (s: number): Tiga => [s, 1, 1];

/** Wajah dari kotak-kotak lampu, seperti layar jadul. Tiap huruf satu kotak: # menyala penuh, + setengah. */
const lampu = (gambar: readonly string[], u: number, z: number) => gambar.flatMap((baris, y) => [...baris].flatMap((h, x) => h === '.' ? [] : [bagian(kotak(u * 0.88, u * 0.88, 0.05), nyala(0xffffff, h === '#' ? 1 : 0.35), [(x - (baris.length - 1) / 2) * u, ((gambar.length - 1) / 2 - y) * u, z])]));
const CAPEK = ['.........', '###...###', '+#+...+#+', '.........', '.........', '..#####..', '.#.....#.'], SEBAL = ['#.......#', '.##...##.', '..#...#..', '.........', '..#####..', '..#+#+#..', '..#####..'];

export const BENDA_KROCO = {
  // ---------- Regu pesawat: gendut, hidungnya bulat, matanya di kaca depan ----------
  regu: () => gabung(
    bagian(bubut([[-1.5, 0.06], [-1.2, 0.2], [-0.5, 0.44], [0.25, 0.56], [0.62, 0.54], [0.8, 0.42]], 16), KREM, NOL, NOL, 1, true), bagian(bubut([[0.7, 0.47], [0.86, 0.45], [0.98, 0.3], [1, 0.12]], 16), LAUT, NOL, NOL, 1, true), bagian(bola(0.15, 10), BATA, [0, 0, 1.06], NOL, [1, 1, 1.2], true),
    // Moncong bawah yang cemberut, dan pipi tempat knalpot.
    bagian(cincin(0.2, 0.035, 12, 5, PI * 0.8), KARET, [0, -0.36, 0.86], [0.3, 0, PI * 0.1], 1, true), ...dua((s) => kali(3, (i) => bagian(tabung(0.05, 0.05, 0.2, 6), KARET, [s * 0.5, -0.08 - i * 0.13, 0.5 - i * 0.02], [PI / 2, 0, 0]))),
    bagian(kotak(1.12, 0.6, 0.5), KREM, [0, 0.66, 0.16]), bagian(kotak(1.0, 0.08, 0.62), LAUT, [0, 0.99, 0.12]),
    // Sayap lurus berujung kotak, dengan setrip.
    ...dua((s) => [bagian(kotak(1.45, 0.1, 0.72), KREM, [s * 1.0, 0.02, 0.02], [0, 0, s * 0.1]), bagian(kotak(0.3, 0.115, 0.735), LAUT, [s * 1.18, 0.038, 0.02], [0, 0, s * 0.1]), bagian(kotak(0.2, 0.2, 0.8), BATA, [s * 1.74, 0.1, 0.02], [0, 0, s * 0.1]),
      bagian(kotak(0.6, 0.07, 0.34), KREM, [s * 0.34, 0.12, -1.24]), bagian(kotak(0.09, 0.3, 0.1), BESI, [s * 0.62, -0.26, 0.1]), bagian(tabung(0.19, 0.19, 0.13, 10), KARET, [s * 0.62, -0.46, 0.1], [0, 0, PI / 2])]),
    bagian(papan([[0, 0], [0.62, 0], [0.5, 0.72], [0.22, 0.72]], 0.08).rotateX(-PI / 2).rotateY(PI / 2), LAUT, [-0.04, 0.12, -0.9]), bagian(tabung(0.1, 0.16, 0.16, 8), nyala(0xff9a50, 2.4), [0, 0, -1.5], [PI / 2, 0, 0])),
  /** Mata di kaca depan: kotak, dan ikut memerah waktu mau menukik. */
  reguMata: () => gabung(...dua((s) => [bagian(kotak(0.48, 0.5, 0.06), nyala(0xffffff, 0.8), [s * 0.27, 0.67, 0.42]), bagian(kotak(0.2, 0.28, 0.05), PUPIL, [s * 0.19, 0.6, 0.46])])),
  /** Satu kelopak. Turun setengah waktu biasa, miring waktu marah. */
  reguKelopak: () => gabung(bagian(kotak(0.52, 0.24, 0.1), LAUT), bagian(kotak(0.52, 0.04, 0.12), KARET, [0, -0.12, 0])),
  reguBaling: () => gabung(...[0, PI / 2].map((a) => bagian(kotak(1.5, 0.13, 0.04), KARET, NOL, [0, 0, a])), ...[0, 1, 2, 3].map((i) => bagian(kotak(0.16, 0.15, 0.05), KREM, [Math.cos(i * PI / 2) * 0.7, Math.sin(i * PI / 2) * 0.7, 0], [0, 0, i * PI / 2])), bagian(bola(0.1, 8), LOGAM, NOL, NOL, 1, true)),

  // ---------- Drone: televisi jadul yang terbang pakai dua kipas ----------
  drone: () => gabung(
    bagian(kotak(1.5, 1.3, 0.9), LAUT), bagian(kotak(1.62, 0.12, 1), KREM, [0, 0.66, 0]), bagian(kotak(1.62, 0.12, 1), KREM, [0, -0.66, 0]), bagian(kotak(1.26, 1.02, 0.08), KREM, [0, 0.02, 0.45]), bagian(kotak(1.12, 0.88, 0.04), { w: 0x0a1418, k: 0.25, l: 0.2 }, [0, 0.02, 0.49]), bagian(tabung(0.34, 0.5, 0.4, 10), NILA, [0, 0, -0.6], [PI / 2, 0, 0]),
    ...dua((s) => [bagian(tabung(0.025, 0.025, 0.8, 5), LOGAM, [s * 0.3, 1.02, -0.1], [0, 0, s * -0.5]), bagian(bola(0.08, 8), BATA, [s * 0.49, 1.37, -0.1]), bagian(kotak(0.5, 0.12, 0.2), BESI, [s * 0.98, 0.1, 0]), bagian(cincin(0.52, 0.09, 20, 6), KREM, [s * 1.62, 0.12, 0], [PI / 2 - 0.25, 0, 0], 1, true), bagian(kotak(0.1, 0.44, 0.1), BESI, [s * 0.5, -0.9, 0.1], [0, 0, s * 0.2]), bagian(kotak(0.34, 0.08, 0.34), KARET, [s * 0.55, -1.12, 0.12])])),
  droneKipas: () => gabung(bagian(kotak(0.98, 0.03, 0.14), KARET), bagian(kotak(0.14, 0.03, 0.98), KARET), bagian(tabung(0.1, 0.1, 0.12, 8), BATA)),
  droneCapek: () => gabung(...lampu(CAPEK, 0.108, 0.53)), droneSebal: () => gabung(...lampu(SEBAL, 0.108, 0.53)),

  // ---------- Turet: kepala botak bergurat, larasnya kumis ----------
  turet: () => gabung(
    bagian(tabung(0.8, 1.15, 0.5, 8), NILA, [0, -0.86, 0]), bagian(tabung(1.0, 1.0, 0.16, 16), BATA, [0, -0.54, 0]), bagian(bola(0.86, 18), KREM, [0, 0.02, -0.05], NOL, [1, 1.12, 0.98], true),
    // Gurat dahi, kantong mata, dan alis yang turun ke luar.
    ...[0.62, 0.74, 0.85].map((y, i) => bagian(cincin(0.5 - i * 0.1, 0.022, 14, 4, PI * 0.5), GURAT, [0, y - 0.42 + i * 0.03, 0.42 - i * 0.12], [-0.55 - i * 0.1, 0, PI * 0.25], 1, true)),
    ...dua((s) => [bagian(kotak(0.36, 0.24, 0.08), nyala(0xffffff, 1.1), [s * 0.31, 0.2, 0.74], [-0.1, s * 0.3, 0]), bagian(kotak(0.14, 0.16, 0.06), PUPIL, [s * 0.27, 0.17, 0.8], [-0.1, s * 0.3, 0]), bagian(kotak(0.42, 0.11, 0.14), GURAT, [s * 0.32, 0.36, 0.72], [0, s * 0.3, s * -0.28]), bagian(cincin(0.17, 0.025, 10, 4, PI), GURAT, [s * 0.32, 0.05, 0.77], [0, s * 0.3, PI], 1, true),
      bagian(bola(0.2, 10), KREM, [s * 0.84, 0.04, 0], NOL, [0.6, 1, 0.8], true), bagian(tabung(0.15, 0.2, 1.5, 10), NILA, [s * 0.3, -0.26, 1.0], [PI / 2, 0, 0], 1, true), bagian(cincin(0.17, 0.05, 14, 5), LOGAM, [s * 0.3, -0.26, 1.72], NOL, 1, true), bagian(tabung(0.12, 0.12, 0.06, 10), nyala(0xff8a40, 3), [s * 0.3, -0.26, 1.75], [PI / 2, 0, 0])])),

  // ---------- Penyergap: pesawat kertas dari baja, matanya menyipit ----------
  penyergap: () => gabung(
    bagian(kerucut(0.52, 2.5, 4).rotateY(PI / 4).rotateX(PI / 2), NILA, [0, 0, 0.3], NOL, [1.15, 0.8, 1]), bagian(kerucut(0.2, 0.75, 4).rotateY(PI / 4).rotateX(PI / 2), BATA, [0, 0, 1.24], NOL, [1.15, 0.8, 1]),
    ...dua((s) => [bagian(papan([[0, 1.15], [1.75, -0.75], [1.3, -0.62], [0.9, -0.95], [0, -0.5]], 0.07), KREM, [s * 0.1, 0, 0], [0, 0, s * 0.22], c(s)), bagian(papan([[1.12, -0.06], [1.75, -0.75], [1.3, -0.62], [0.94, -0.34]], 0.09), BATA, [s * 0.1, 0.005, 0], [0, 0, s * 0.22], c(s)),
      bagian(kotak(0.4, 0.15, 0.1), nyala(0xffffff, 1.6), [s * 0.27, 0.36, 0.38], [-0.5, s * 0.35, s * 0.42]), bagian(kotak(0.11, 0.14, 0.08), PUPIL, [s * 0.2, 0.34, 0.45], [-0.5, s * 0.35, s * 0.42]), bagian(papan([[0, 0], [0.55, 0], [0.12, 0.62]], 0.06).rotateX(-PI / 2).rotateY(PI / 2), LAUT, [s * 0.34, 0.1, -0.5], [0, 0, s * -0.35])]),
    // Deret gigi di bawah moncong.
    ...kali(5, (i) => bagian(kerucut(0.07, 0.17, 4), { w: 0xfff6e0, k: 0.5, n: 0.3 }, [(i - 2) * 0.13, -0.22, 0.82 - Math.abs(i - 2) * 0.12], [PI, 0, 0])), bagian(tabung(0.26, 0.2, 0.2, 8), nyala(0xff8a40, 3), [0, 0, -0.98], [PI / 2, 0, 0])),

  // ---------- Nyamuk ----------
  nyamuk: () => gabung(
    bagian(bola(0.36, 12), NILA, [0, 0, 0.25], NOL, 1, true), bagian(bubut([[-1.15, 0.04], [-0.7, 0.22], [0, 0.28], [0.2, 0.1]], 10), BATA, NOL, [-0.35, 0, 0], 1, true), ...[-0.3, -0.62].map((z, i) => bagian(cincin(0.25 - i * 0.05, 0.045, 12, 5), KREM, [0, z * 0.36, z], [-0.35, 0, 0], 1, true)), bagian(tabung(0.015, 0.06, 0.8, 6), LOGAM, [0, -0.16, 0.85], [PI / 2 + 0.25, 0, 0]),
    ...dua((s) => [bagian(kotak(0.26, 0.26, 0.08), nyala(0xffe8c0, 2.2), [s * 0.17, 0.1, 0.55], [0, s * 0.3, 0]), bagian(kotak(0.1, 0.13, 0.06), PUPIL, [s * 0.14, 0.05, 0.6], [0, s * 0.3, 0]), bagian(kotak(0.3, 0.1, 0.12), BATA, [s * 0.17, 0.22, 0.55], [0, s * 0.3, s * -0.2]), bagian(papan([[0, 0], [1.15, -0.28], [1.3, 0.05], [0.9, 0.3], [0, 0.16]], 0.02), { w: 0xcfeaf0, k: 0.25, l: 0.2, n: 0.3 }, [s * 0.12, 0.26, 0], [0, 0, s * 0.35], c(s))])),

  /** Lembar ringan yang terbawa angin: daun di Bumi, sobekan selebaran di Mars. Warnanya dari warna instance. */
  lembar: () => gabung(bagian(papan([[-1, 0], [-0.45, 0.34], [0.4, 0.3], [1, 0], [0.4, -0.3], [-0.45, -0.34]], 0.03), { w: 0xffffff, k: 0.9, n: 0.25 }, NOL, [0.25, 0, 0]), bagian(papan([[-0.9, 0.02], [0.9, 0.02], [0.9, -0.02], [-0.9, -0.02]], 0.05), { w: 0x8a7a70, k: 0.9 }, [0, 0, 0.02])),
} satisfies Record<string, () => THREE.BufferGeometry>;
export type BendaKroco = keyof typeof BENDA_KROCO;

const TENANG = 0xfff1d0, GALAK = 0xff6a34, LAYAR = 0x7fe8e0;
/** Wajahnya bereaksi: mengantuk waktu berbaris, kaget waktu berkedip, lalu melotot waktu menukik. Mengembalikan false kalau bukan kroco. */
export function gambarKroco(m: Musuh, d: { x: number; y: number; ketuk: number }, w: number, siaga: number, taruh: TaruhMusuh): boolean {
  const f = d.ketuk - Math.floor(d.ketuk), hentak = Math.exp(-f * 5), awas = m.aba > 0;
  if (m.jenis === 'regu') {
    const S = 1.5, serang = m.t === 1, datang = m.t === 0, ular = m.pola === 1, sisi = m.regu?.sisi ?? 1;
    // Berangkat membelakangi pemain, lalu berbalik di tempatnya. Barisan ular terbang menyamping.
    const ry = datang ? PI * Math.min(1, Math.max(0, 1.5 - m.z / 40)) : ular ? -sisi * 1.05 : serang ? 0 : Math.atan2(d.x - m.x, m.z + 14) * 0.8, rz = ular ? Math.sin(d.ketuk * 1.6 + m.urut) * 0.35 : serang ? (m.tx - m.x) * -0.06 : Math.sin(d.ketuk * PI + m.urut) * 0.1, rx = serang ? 0.12 : awas ? -0.28 : 0.05;
    const y = m.y + (serang || datang ? 0 : hentak * 0.35), k = Math.cos(ry), s = Math.sin(ry), W = serang ? GALAK : siaga ? 0xffffff : awas ? GALAK : TENANG;
    const di = (px: number, py: number, pz: number): [number, number, number] => { const a = px * Math.cos(rz) - py * Math.sin(rz), b = px * Math.sin(rz) + py * Math.cos(rz); return [m.x + (a * k + pz * s) * S, y + (b - pz * Math.sin(rx)) * S, -(pz * k - a * s) * S]; };
    taruh('regu', m.x, y, S, rx, ry, rz, 0xffffff, S, serang ? 1.8 : 1); taruh('reguMata', m.x, y, S, rx, ry, rz, W, S, siaga ? 2.4 : serang ? 1.7 : 1);
    for (const q of [-1, 1]) { const [ex, ey, ez] = di(q * 0.27, serang || awas ? 0.94 : 0.83, 0.48); taruh('reguKelopak', ex, ey, S, rx, ry, rz + (serang ? q * 0.42 : awas ? 0 : q * -0.14), 0xffffff, S, 1, S, ez); }
    const [bx, by, bz] = di(0, 0, 1.04); taruh('reguBaling', bx, by, S, rx, ry, rz + w * 24 + m.urut, 0xffffff, S, 1, S, bz);
    return true;
  }
  if (m.jenis === 'drone') {
    const S = 1.35, rz = Math.sin(w * 2.1 + m.fase) * 0.12, y = m.y + hentak * 0.2, ry = Math.atan2(d.x - m.x, m.z + 12);
    taruh('drone', m.x, y, S, 0, ry, rz); taruh(awas ? 'droneSebal' : 'droneCapek', m.x, y, S, 0, ry, rz, awas ? GALAK : LAYAR, S, siaga ? 4 : 2.2);
    for (const q of [-1, 1]) taruh('droneKipas', m.x + q * 1.62 * S * Math.cos(rz), y + (0.12 + q * 1.62 * Math.sin(rz)) * S, S, -0.25, q * w * 26, rz);
    return true;
  }
  return false;
}

/** Titik lemah terbuka: cincin emas menciut ke musuhnya tiap ketukan. Selalu sama untuk semua musuh besar, artinya "tembak sekarang". */
export function tandaLemah(m: Musuh, d: { ketuk: number }, taruh: TaruhMusuh) {
  if (!terbuka(m, d.ketuk) || m.z < 4) return;
  const f = d.ketuk - Math.floor(d.ketuk), S = m.r * (2.1 - 0.95 * (1 - (1 - f) ** 3));
  taruh('toaGema', m.x, m.y, S, 0, 0, 0, 0xffd24a, S, 2.6, S, -m.r * 0.8, Math.min(1, f * 6));
}
