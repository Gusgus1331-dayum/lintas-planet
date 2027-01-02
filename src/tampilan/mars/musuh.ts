// Musuh Mars: bentuknya, dan cara menggambarnya tiap frame. Letak dan tingkahnya dihitung src/aturan/simulasi.ts.
import * as THREE from 'three';
import { seragamTampak, tamengTurun } from '../../aturan/simulasi.ts';
import type { Dunia, Musuh } from '../../aturan/simulasi.ts';
import type { JenisMusuh } from '../../data/tipe.ts';
import type { OpsiBahan } from '../bahan.ts';
import type { BendaKroco } from '../kroco.ts';
import { KARAT, LOGAM, NOL, PI, PUTIH, bagian, batu, bola, bubut, cincin, gabung, kaki, kerucut, kotak, nyala, papan, tabung, tiang } from '../rakit.ts';
import type { Kulit, Tiga } from '../rakit.ts';

const LOGAM_MUSUH: OpsiBahan = { tekstur: 'logam', skala: 0.32, lekuk: 0.9, isi: 0.3 }, KAIN: OpsiBahan = { tekstur: 'polos', skala: 0.5, isi: 0.3 }, BATU: OpsiBahan = { tekstur: 'batu', skala: 0.11, logam: 0, lekuk: 1.8 };
const SERDADU: Kulit = { w: 0x8496a4, k: 0.6, l: 0.25 }, TUA: Kulit = { w: 0x47525c, k: 0.7, l: 0.4 }, GADING: Kulit = { w: 0xd9c9a4, k: 0.7, l: 0.15 }, EMAS: Kulit = { w: 0xd2a044, k: 0.38, l: 1 }, TOA: Kulit = { w: 0xb0482c, k: 0.55, l: 0.3 }, HAMPA: Kulit = { w: 0x07080b, k: 1 };
const JAS: Kulit = { w: 0x54657e, k: 0.95 }, JAS_TUA: Kulit = { w: 0x35425a, k: 0.95 };
const kali = <T>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i)), dua = <T>(f: (s: 1 | -1) => T[]) => [...f(-1), ...f(1)];
/** Benda putar yang berdiri. Titik: [tinggi, jari-jari]. Naik berarti sisi luar, turun berarti sisi dalam yang ikut kelihatan. */
const guci = (t: readonly (readonly [number, number])[], n = 18) => bubut(t, n).rotateX(-PI / 2);
const tegak = (t: readonly (readonly [number, number])[], tebal: number) => papan(t, tebal).rotateX(-PI / 2);
const kancing = (terang: number) => [...dua((s) => kali(3, (i) => bagian(bola(0.085, 8), nyala(0xffd9a0, terang), [s * 0.23, 0.48 - i * 0.36, 0.47 - i * 0.03], NOL, [1, 1, 0.6], true))), bagian(kotak(0.24, 0.11, 0.05), nyala(0xffb870, terang), [-0.4, 0.72, 0.42], [0, -0.3, 0.1])];

/** Tameng penyok: lembar melengkung, engselnya di bawah. Penyoknya satu, di tempat yang dulu kena. */
function pelatTameng(): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(2.5, 2.9, 0.16, 14, 14, 1).deleteAttribute('uv') as THREE.BoxGeometry, p = g.attributes.position!;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), pojok = Math.max(0, Math.abs(x) / 1.25 + Math.abs(y) / 1.45 - 1.62), h = Math.hypot(x - 0.5, y - 0.45);
    p.setXYZ(i, x * (1 - pojok * 0.3), y * (1 - pojok * 0.3) + 1.45, p.getZ(i) - x * x * 0.2 - 0.34 * Math.exp(-h * h * 7) + 0.03 * Math.sin(x * 5 + y * 3));
  }
  return g;
}
const PALANG_TAMENG = (y: number, k: Kulit) => kali(7, (i) => { const x = (i - 3) * 0.34; return bagian(kotak(0.36, 0.3, 0.05), k, [x, y, 0.1 - x * x * 0.2], [0, Math.atan(x * 0.4), 0]); });

/** Tiang rangka sepanjang y: empat kaki, palang, dan silang. */
export function rangka(r: number, bawah: number, atas: number, ruas: number, tebal: number, warna: (i: number) => Kulit): THREE.BufferGeometry[] {
  const t = (atas - bawah) / ruas, g: THREE.BufferGeometry[] = [], miring = Math.atan2(r * 2, t), panjang = Math.hypot(r * 2, t);
  for (let i = 0; i < ruas; i++) {
    const y = bawah + (i + 0.5) * t, k = warna(i);
    for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) g.push(bagian(kotak(tebal, t, tebal), k, [x * r, y, z * r]));
    for (const s of [1, -1]) g.push(bagian(kotak(r * 2, tebal * 0.7, tebal * 0.7), k, [0, y + t / 2, s * r]), bagian(kotak(tebal * 0.7, tebal * 0.7, r * 2), k, [s * r, y + t / 2, 0]),
      bagian(kotak(tebal * 0.55, panjang, tebal * 0.55), k, [0, y, s * r], [0, 0, i % 2 ? miring : -miring]), bagian(kotak(tebal * 0.55, panjang, tebal * 0.55), k, [s * r, y, 0], [i % 2 ? miring : -miring, 0, 0]));
  }
  return g;
}

export const BENDA_MUSUH = {
  // ---------- Prajurit Tameng: ketel tua berkumis yang masih merasa bertugas ----------
  tameng: () => gabung(
    bagian(guci([[-0.95, 0], [-0.95, 0.6], [-0.7, 0.78], [0.35, 0.8], [0.7, 0.66], [0.82, 0.3]], 20), SERDADU, NOL, NOL, 1, true), ...[-0.62, 0.36].map((y) => bagian(cincin(0.8, 0.055, 22, 6), TUA, [0, y, 0], [PI / 2, 0, 0], 1, true)),
    bagian(tabung(0.46, 0.5, 0.16, 18), TUA, [0, -0.16, 0.76], [PI / 2, 0, 0]), bagian(tabung(0.36, 0.36, 0.05, 18), nyala(0xff9a2e, 4.5), [0, -0.16, 0.85], [PI / 2, 0, 0]), ...kali(3, (i) => bagian(kotak(0.07, 0.7, 0.05), TUA, [(i - 1) * 0.2, -0.16, 0.9])),
    // Kepala: helm bertepi lebar, mata celah, dan kumis putih.
    bagian(bola(0.44, 14), { w: 0x8d8478, k: 0.6, l: 0.4 }, [0, 0.98, 0.1], NOL, [1, 1, 1], true), bagian(new THREE.SphereGeometry(0.56, 18, 8, 0, PI * 2, 0, PI / 2), SERDADU, [0, 1.26, 0], NOL, [1, 0.9, 1.05], true), bagian(tabung(0.6, 0.78, 0.1, 20), SERDADU, [0, 1.26, -0.02], [-0.16, 0, 0]),
    bagian(kerucut(0.09, 0.34, 6), EMAS, [0, 1.9, 0]), bagian(tabung(0.13, 0.13, 0.04, 10), EMAS, [0, 1.52, 0.52], [PI / 2 - 0.45, 0, 0]),
    ...dua((s) => [
      bagian(kotak(0.25, 0.13, 0.08), nyala(0xffc860, 5), [s * 0.18, 1.08, 0.5], [0, 0, s * 0.2]), bagian(tegak([[0, 0.1], [0.3, 0.08], [0.56, -0.12], [0.6, -0.02], [0.52, -0.24], [0.26, -0.16], [0, -0.08]], 0.09), { w: 0xf2ebdc, k: 0.95 }, [0, 0.78, 0.5], NOL, [s, 1, 1]),
      bagian(bola(0.36, 12), TUA, [s * 0.98, 0.5, 0], NOL, [1, 0.85, 1], true), bagian(tabung(0.15, 0.17, 0.75, 8), SERDADU, [s * 1.08, 0.1, 0.24], [-0.6, 0, s * 0.08]), bagian(tabung(0.2, 0.15, 0.55, 8), TUA, [s * 1.0, -0.36, 0.72], [PI / 2 - 0.1, 0, 0]), bagian(kotak(0.42, 0.06, 0.5), EMAS, [s * 1.0, 0.82, 0], [0, 0, s * -0.18]),
      bagian(tabung(0.2, 0.26, 0.9, 10), TUA, [s * 0.36, -0.1, -0.86]), bagian(kerucut(0.17, 0.5, 8), nyala(0xff8a30, 4), [s * 0.36, -0.78, -0.86], [PI, 0, 0]),
    ]),
    ...kali(3, (i) => bagian(tabung(0.075, 0.075, 0.04, 8), i === 1 ? LOGAM : EMAS, [-0.5 + i * 0.19, 0.42, 0.64 + i * 0.06], [PI / 2, 0, 0])), ...kali(3, (i) => bagian(kotak(0.1, 0.13, 0.03), { w: [0x9a3a2a, 0xd9c9a4, 0x40607a][i]!, k: 0.9 }, [-0.5 + i * 0.19, 0.55, 0.61 + i * 0.05], [-0.2, 0, 0])),
    bagian(tabung(0.12, 0.15, 0.9, 10), TUA, [0.86, 0.98, 0.3], [PI / 2, 0, 0]), bagian(tabung(0.09, 0.09, 0.05, 10), nyala(0xffa040, 3), [0.86, 0.98, 0.76], [PI / 2, 0, 0])),
  tamengPelat: () => gabung(bagian(pelatTameng(), GADING, NOL, NOL, 1, true), ...PALANG_TAMENG(0.62, KARAT), ...PALANG_TAMENG(2.34, TUA), bagian(cincin(0.44, 0.07, 22, 6), KARAT, [0, 1.48, 0.13], NOL, 1, true), bagian(tegak([[-0.24, -0.2], [0, 0.26], [0.24, -0.2], [0, -0.08]], 0.05), KARAT, [0, 1.48, 0.12]),
    ...dua((s) => [0.2, 2.72].map((y) => bagian(bola(0.075, 7), TUA, [s * 0.95, y, -0.06]))), bagian(kotak(0.03, 0.5, 0.04), TUA, [0.72, 1.7, 0.02], [0, 0, 0.5]), bagian(kotak(1.5, 0.12, 0.12), TUA, [0, 0.95, -0.2]), bagian(kotak(1.4, 0.12, 0.12), TUA, [0, 2.05, -0.2])),
  /** Lampu di pojok atas tameng. Padam satu-satu sampai tamengnya turun. */
  tamengLampu: () => bagian(bola(0.13, 8), nyala(0xffffff, 1), NOL, NOL, 1, true),
  tamengKaki: () => gabung(bagian(bola(0.22, 10), TUA, NOL, NOL, 1, true), bagian(tabung(0.17, 0.2, 0.7, 8), SERDADU, [0, -0.36, 0]), bagian(kotak(0.42, 0.24, 0.74), TUA, [0, -0.8, 0.14])),
  /** Kaki yang diganti pipa ledeng. */
  tamengPincang: () => gabung(bagian(bola(0.2, 10), KARAT, NOL, NOL, 1, true), bagian(tabung(0.085, 0.085, 0.8, 8), KARAT, [0, -0.4, 0]), bagian(tabung(0.13, 0.13, 0.1, 8), LOGAM, [0, -0.3, 0]), bagian(tabung(0.12, 0.2, 0.14, 10), { w: 0x201c1a, k: 0.9 }, [0, -0.84, 0])),

  // ---------- Mortir Tua: gendut, ngantuk, dan batuk ----------
  penembak: () => gabung(
    bagian(bola(1, 18), SERDADU, [0, -0.1, 0], NOL, [1.02, 0.72, 0.95], true), bagian(cincin(0.98, 0.1, 24, 6), GADING, [0, -0.28, 0], [PI / 2, 0, 0], [1.03, 0.96, 1], true), bagian(tabung(0.66, 0.78, 0.24, 18), TUA, [0, 0.55, 0]),
    ...kali(10, (i) => bagian(bola(0.06, 6), EMAS, [Math.sin(i * PI / 5) * 0.72, 0.68, Math.cos(i * PI / 5) * 0.72])),
    ...dua((s) => [
      bagian(tabung(0.88, 0.88, 0.34, 20), { w: 0x2a2320, k: 0.9 }, [s * 1.24, -0.42, -0.05], [0, 0, PI / 2]), bagian(tabung(0.6, 0.6, 0.4, 16), KARAT, [s * 1.24, -0.42, -0.05], [0, 0, PI / 2]), bagian(tabung(0.2, 0.2, 0.5, 10), EMAS, [s * 1.24, -0.42, -0.05], [0, 0, PI / 2]),
      ...kali(8, (i) => bagian(kotak(0.42, 0.2, 0.16), TUA, [s * 1.24, -0.42 + Math.sin(i * PI / 4) * 0.88, -0.05 + Math.cos(i * PI / 4) * 0.88], [-i * PI / 4, 0, 0])),
      // Mata mengantuk: kelopaknya turun setengah.
      bagian(bola(0.2, 12), nyala(0xffd890, 3.4), [s * 0.36, 0.1, 0.84], NOL, [1.4, 1.4, 0.7], true), bagian(bola(0.1, 8), HAMPA, [s * 0.33, 0.03, 0.98]), bagian(new THREE.SphereGeometry(0.235, 12, 6, 0, PI * 2, 0, PI / 2), GADING, [s * 0.36, 0.13, 0.84], [0.35, 0, s * -0.22], [1.4, 1.3, 0.95], true),
    ]),
    bagian(tabung(0.05, 0.05, 0.36, 6), KARAT, [0, -0.4, 0.82], [0, 0, PI / 2]), bagian(kotak(0.5, 0.12, 1.2), TUA, [0, -0.7, -0.9], [0.25, 0, 0])),
  penembakLaras: () => gabung(
    bagian(guci([[-0.1, 0.5], [0.2, 0.68], [0.7, 0.66], [1.5, 0.52], [1.6, 0.66], [1.86, 0.68], [1.88, 0.52], [1.6, 0.44], [1.5, 0]], 20), TUA, NOL, NOL, 1, true), ...[[0.34, 0.69], [0.9, 0.64], [1.72, 0.7]].map(([y, r]) => bagian(cincin(r!, 0.065, 22, 6), EMAS, [0, y!, 0], [PI / 2, 0, 0], 1, true)),
    bagian(tabung(0.36, 0.36, 0.04, 16), nyala(0xff8430, 2.6), [0, 1.54, 0]), bagian(guci([[1.02, 0.62], [1.12, 0.61], [1.3, 0.585], [1.4, 0.565]], 20), GADING, NOL, NOL, 1.03, true)),

  // ---------- Toa Kecil ----------
  toa: () => gabung(
    bagian(bubut([[-1.25, 0], [-1.2, 0.3], [-1.05, 0.42], [-0.55, 0.42], [-0.4, 0.26], [-0.2, 0.2]], 16), GADING, NOL, NOL, 1, true), bagian(cincin(0.42, 0.05, 18, 6), TUA, [0, 0, -0.8], NOL, 1, true), bagian(cincin(0.36, 0.07, 14, 6, PI), TUA, [0, -0.36, -0.78], [0, PI / 2, PI], 1, true),
    bagian(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, -0.4, -1], [0.2, -1, -0.8], [-0.2, -1.5, -0.6], [0.1, -1.95, -0.5]].map((q) => new THREE.Vector3(...q as [number, number, number]))), 14, 0.035, 5), TUA, NOL, NOL, 1, true), bagian(bola(0.16, 10), LOGAM, [0.1, -2.1, -0.5], NOL, [1, 1.2, 1], true), bagian(tabung(0.08, 0.06, 0.3, 8), TUA, [0.1, -1.88, -0.5])),
  /** Corongnya terpisah, supaya bisa mengembang sendiri tiap ketukan. */
  toaCorong: () => gabung(
    bagian(bubut([[-0.3, 0.19], [0, 0.25], [0.35, 0.42], [0.62, 0.72], [0.76, 1.08], [0.84, 1.1]], 26), TOA, NOL, NOL, 1, true), bagian(bubut([[0.84, 1.1], [0.8, 1.0], [0.72, 0.84]], 26), GADING, NOL, NOL, 1, true), bagian(bubut([[0.72, 0.84], [0.62, 0.64], [0.5, 0.48]], 26), { w: 0xd0683c, k: 0.7 }, NOL, NOL, 1, true), bagian(bubut([[0.5, 0.48], [0.36, 0.35], [0, 0.18], [-0.05, 0]], 26), { w: 0x5a1f16, k: 0.9 }, NOL, NOL, 1, true), bagian(cincin(1.1, 0.055, 30, 6), EMAS, [0, 0, 0.82], NOL, 1, true),
    bagian(bola(0.17, 12), nyala(0xffb45a, 3), [0, 0, 0.3], NOL, [1, 1, 1.5], true)),
  toaMata: () => gabung(...dua((s) => [bagian(bola(0.3, 14), { w: 0xfaf4e6, k: 0.3, n: 0.35 }, [s * 0.31, 0, 0], NOL, [1, 1.12, 0.8], true), bagian(bola(0.11, 10), HAMPA, [s * 0.26, -0.03, 0.2], NOL, [1, 1, 0.6], true), bagian(kotak(0.52, 0.12, 0.14), TUA, [s * 0.33, 0.3, 0.14], [0, 0, s * 0.42])])),
  ...Object.fromEntries((['toaKiri', 'toaKanan'] as const).map((id, i) => [id, () => { const s = i * 2 - 1, c: Tiga = [s, 1, 1]; return gabung(bagian(tegak([[0, -0.14], [0.6, -0.42], [1.9, -0.2], [2.5, 0.5], [1.5, 0.55], [0.5, 0.4], [0, 0.16]], 0.05), GADING, NOL, NOL, c), ...kali(3, (j) => bagian(kotak(0.05, 0.64 - j * 0.05, 0.1), TUA, [s * (0.7 + j * 0.4), 0.02 + j * 0.06, 0.03], [0, 0, s * -0.3])), bagian(tegak([[1.6, -0.24], [1.92, -0.18], [2.5, 0.5], [1.9, 0.52]], 0.07), TOA, NOL, NOL, c)); }])) as Record<'toaKiri' | 'toaKanan', () => THREE.BufferGeometry>,
  toaGema: () => bagian(cincin(1, 0.022, 40, 5), nyala(0xffffff, 1), NOL, NOL, 1, true),

  // ---------- Seragam Kosong: tidak ada siapa-siapa di dalamnya ----------
  seragam: () => gabung(
    bagian(guci([[-1.75, 1.02], [-1.2, 0.82], [-0.35, 0.56], [0.2, 0.66], [0.62, 0.72], [0.82, 0.56], [0.92, 0.3]], 14), JAS, NOL, NOL, [1, 1, 0.62], true), bagian(guci([[0.92, 0.29], [0.6, 0.55], [-0.35, 0.5], [-1.75, 0.99]], 14), HAMPA, NOL, NOL, [1, 1, 0.62], true),
    bagian(guci([[0.8, 0.36], [1.02, 0.34], [1.2, 0.44], [1.2, 0.4], [1.02, 0.3], [0.8, 0.3]], 14), JAS_TUA, NOL, NOL, [1, 1, 0.8], true), bagian(cincin(0.575, 0.075, 20, 6), { w: 0x2c2018, k: 0.7 }, [0, -0.34, 0], [PI / 2, 0, 0], [1, 0.64, 1.4], true), bagian(kotak(0.24, 0.2, 0.06), EMAS, [0, -0.34, 0.4]),
    bagian(kotak(0.05, 1.3, 0.03), JAS_TUA, [0.02, -1.06, 0.53], [-0.2, 0, 0.03]), ...dua((s) => [bagian(kotak(0.44, 0.07, 0.4), EMAS, [s * 0.66, 0.82, 0], [0, 0, s * -0.3]), ...kali(4, (i) => bagian(kotak(0.05, 0.17, 0.05), EMAS, [s * 0.86, 0.66, (i - 1.5) * 0.1])), bagian(tegak([[0, 0], [0.26, 0.05], [0.12, -0.42]], 0.03), JAS_TUA, [s * 0.05, 0.86, 0.42], [0.1, 0, 0], [s, 1, 1])]), ...kancing(2.4)),
  /** Ketukan ganjil: cuma kancing dan lencananya yang masih kelihatan. */
  seragamSamar: () => gabung(...kancing(5)),
  seragamLengan: () => gabung(bagian(guci([[-1.35, 0.27], [-0.7, 0.2], [0, 0.23], [0.12, 0.1]], 12), JAS, NOL, NOL, 1, true), bagian(guci([[-0.6, 0.02], [-1.35, 0.255]], 12), HAMPA, NOL, NOL, 1, true), bagian(tabung(0.265, 0.285, 0.26, 12), JAS_TUA, [0, -1.18, 0]), bagian(cincin(0.28, 0.03, 14, 5), EMAS, [0, -1.02, 0], [PI / 2, 0, 0], 1, true)),
  seragamTopi: () => gabung(bagian(guci([[0, 0.36], [0.16, 0.38], [0.36, 0.56], [0.46, 0.5], [0.5, 0]], 18), JAS, NOL, NOL, [1, 1, 0.95], true), bagian(guci([[0.2, 0], [0, 0.35]], 16), HAMPA), bagian(cincin(0.375, 0.05, 20, 6), JAS_TUA, [0, 0.07, 0], [PI / 2, 0, 0], [1, 0.95, 1.4], true), bagian(new THREE.SphereGeometry(0.44, 14, 4, PI, PI, PI / 2 - 0.35, 0.3), HAMPA, [0, -0.02, 0.06], [0.2, PI, 0], [1, 0.8, 1.35], true), bagian(tegak([[0, 0.13], [0.12, 0], [0, -0.13], [-0.12, 0]], 0.05), nyala(0xffb870, 2), [0, 0.24, 0.44], [-0.35, 0, 0])),

  // ---------- Tiang rintangan tiap tempat. Jari-jarinya sama dengan area kenanya ----------
  tiangPasir: () => gabung(...kali(7, (i) => bagian(tiang([2.6, 2, 2.45, 1.85, 2.3, 1.7, 2.1][i]!, -28 + i * 7, -20.6 + i * 7, 40 + i, 0.7, 14, 6), { w: [0x9c4f2e, 0xc67a48, 0x8a4228, 0xb8683c, 0xd08a55, 0x94492c, 0xb8683c][i]!, k: 1 })), bagian(batu(3.6, 47, 0.35, 2, [1, 0.5, 1]), { w: 0x7c3a24, k: 1 }, [0.3, 22.4, 0])),
  tiangAntena: () => gabung(...rangka(1.55, -30, 27, 16, 0.34, (i) => i % 4 < 2 ? KARAT : { w: 0xb9a583, k: 0.9, l: 0.3 }), bagian(tabung(0.4, 0.4, 57, 8), TUA, [0, -1.5, 0]), ...[-9, 5].map((y) => bagian(tabung(2.3, 2.3, 0.3, 10), KARAT, [0, y, 0])), bagian(bola(0.5, 8), nyala(0xffb45a, 5), [0, 28, 0])),
  tiangRusuk: () => gabung(bagian(kotak(1.1, 58, 3.4), { w: 0xa07a66, k: 0.9, l: 0.2 }), ...dua((s) => [bagian(kotak(0.5, 58, 3.9), KARAT, [s * 1.4, 0, 0]), ...kali(9, (i) => bagian(tegak([[0, 0], [2.4, 0.4], [2.1, 2.2], [0, 2.8]], 0.22), i % 2 ? { w: 0xc0a890, k: 0.85, l: 0.2 } : KARAT, [s * 0.2, -26 + i * 6 + s, 1.86], NOL, [s * 0.9, 1, 1]))]), ...kali(6, (i) => bagian(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[1.6, 4, 1], [2.3, 0, 1.2], [1.9, -3, 0.8]].map((q) => new THREE.Vector3(...q as [number, number, number]))), 8, 0.09, 5), TUA, [0, -22 + i * 9, 0], [0, i * 2.3, 0]))),
  tiangTebing: () => gabung(bagian(kaki(2.1, -27, 68), { w: 0x87402c, k: 1 }), ...kali(9, (i) => bagian(tiang(1.85 + ((i * 37) % 7) * 0.12, -28 + i * 6, -21.6 + i * 6, 60 + i, 0.45, 7, 4), { w: [0xa04a32, 0x87402c, 0xc06a4a][i % 3]!, k: 1 }, [((i * 13) % 5 - 2) * 0.12, 0, 0], [0, i * 0.7, 0])), ...[-16, -4, 9].map((y, i) => bagian(batu(2.75, 80 + i, 0.4, 1, [1, 0.3, 1]), { w: 0xcc7a58, k: 1 }, [0, y, 0]))),
  tiangBeton: () => gabung(bagian(tabung(1.9, 1.9, 58, 8), { w: 0xb4a998, k: 0.95 }), ...kali(7, (i) => bagian(tabung(2.2, 2.2, 0.8, 8), { w: 0x7a7066, k: 0.9 }, [0, -25 + i * 8.5, 0])), ...[-13.5, 3.5, 12].map((y) => bagian(tabung(1.98, 1.98, 2.4, 8), { w: 0x8a4334, k: 0.9 }, [0, y - 2.6, 0])), ...kali(4, (i) => bagian(kotak(0.5, 1.2, 0.16), nyala(0xffe2b0, 2), [Math.sin(i * PI / 2) * 1.84, 5.4, Math.cos(i * PI / 2) * 1.84], [0, i * PI / 2, 0]))),
  tiangBasal: () => gabung(bagian(kaki(2.3, -23, 98), { w: 0x6c4a44, k: 1 }), ...kali(7, (i) => { const a = i * PI / 3, r = i ? 1.28 : 0, atas = 12 + ((i * 29) % 20); return bagian(tabung(0.76, 0.76, atas + 28, 6), { w: [0x85706e, 0xa08880, 0x6c5a5c][i % 3]!, k: 0.95 }, [Math.sin(a) * r, (atas - 28) / 2, Math.cos(a) * r]); }), ...kali(5, (i) => bagian(tiang(2.12, -24 + i * 10, -23.2 + i * 10, 90 + i, 0.2, 6, 1), { w: 0xa45c44, k: 1 }))),

  /** Kepala palu yang lepas dari gagangnya: silinder melintang berbibir tebal, terbang berguling. */
  pelPalu: () => gabung(bagian(tabung(0.3, 0.3, 0.86, 8), PUTIH, [0, 0, 0], [0, 0, PI / 2]), ...[-1, 1].map((s) => bagian(tabung(0.37, 0.37, 0.16, 8), PUTIH, [s * 0.46, 0, 0], [0, 0, PI / 2])), bagian(tabung(0.07, 0.09, 0.8, 6), PUTIH, [0, 0, 0.6], [PI / 2, 0, 0]), bagian(cincin(0.12, 0.05, 8, 4), PUTIH, [0, 0, 0.98])),
  /** Amarah yang dilempar balik: inti bulat dengan enam lidah api yang terpilin ke belakang. */
  pelBalas: () => gabung(bagian(bola(0.42, 12), PUTIH, [0, 0, -0.1], [0, 0, 0], 1, true), bagian(cincin(0.5, 0.05, 18, 5), PUTIH, [0, 0, 0.05]), ...Array.from({ length: 6 }, (_, i) => { const a = i * PI / 3, r = i % 2 ? 0.34 : 0.42; return bagian(kerucut(0.17, i % 2 ? 0.75 : 1.15, 4), PUTIH, [Math.sin(a) * r, Math.cos(a) * r, i % 2 ? 0.35 : 0.5], [PI / 2 - Math.cos(a) * 0.32, 0, Math.sin(a) * 0.32], [0.55, 1, 1]); }), bagian(kerucut(0.3, 1.3, 7), PUTIH, [0, 0, 0.7], [PI / 2, 0, 0])),
} satisfies Record<string, () => THREE.BufferGeometry>;
type Benda = keyof typeof BENDA_MUSUH;
const besi = (maks: number): [string, number, OpsiBahan] => ['musuh', maks, LOGAM_MUSUH], kain = (maks: number): [string, number, OpsiBahan] => ['kain', maks, KAIN], cadas = (): [string, number, OpsiBahan] => ['tiangBatu', 14, BATU], rongsok = (): [string, number, OpsiBahan] => ['karat', 14, { tekstur: 'karat', skala: 0.35 }];
export const RUPA_MUSUH: Record<Benda, [bahan: string, maks: number, opsi?: OpsiBahan]> = {
  tameng: besi(16), tamengPelat: besi(16), tamengLampu: ['energi', 40], tamengKaki: besi(16), tamengPincang: besi(16), penembak: besi(12), penembakLaras: besi(12),
  toa: besi(16), toaCorong: besi(16), toaMata: besi(16), toaKiri: besi(16), toaKanan: besi(16), toaGema: kain(48), seragam: kain(24), seragamSamar: kain(24), seragamLengan: kain(48), seragamTopi: kain(24),
  tiangPasir: cadas(), tiangAntena: rongsok(), tiangRusuk: rongsok(), tiangTebing: cadas(), tiangBeton: ['tembok', 14, { tekstur: 'tembok', skala: 0.14 }], tiangBasal: cadas(),
  pelPalu: ['energi', 24], pelBalas: ['energi', 8],
};
export const LEDAK_MUSUH: Partial<Record<JenisMusuh, number>> = { tameng: 0xffb050, penembak: 0xff7a30, toa: 0xffd070, seragam: 0x9fb8ff };

/** Menaruh benda di letak musuh yang sedang digambar. `dz` ke depan musuh menjauhi pemain, `pudar` 0 hilang sampai 1 utuh. */
export type TaruhMusuh = (id: Benda | BendaKroco, x: number, y: number, s: number, rx?: number, ry?: number, rz?: number, warna?: number, sz?: number, terang?: number, sy?: number, dz?: number, pudar?: number) => void;
const mulus = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** `siaga` 0 atau 1: berkedip karena akan menyerang. Mengembalikan false kalau bukan musuh Mars. */
export function gambarMusuh(m: Musuh, d: Dunia, w: number, siaga: number, taruh: TaruhMusuh): boolean {
  const W = siaga ? 0xfff0c0 : 0xffffff, T = siaga ? 2.6 : 1, bar = ((d.ketuk % 4) + 4) % 4, f = bar % 1, hentak = Math.exp(-f * 5), hadap = Math.atan2(d.x - m.x, m.z + 12);
  switch (m.jenis) {
    case 'tameng': {
      // Mulai bergerak sedikit sebelum aturannya berubah, jadi pas ketukannya datang sudah kebuka.
      const buka = Math.max(mulus(1.8, 2.06, bar) - mulus(3.8, 3.98, bar), 0), kaget = tamengTurun(d.ketuk) ? Math.exp(-(bar - 2) * 6) : 0, S = 1.6, ganjil = Math.floor(bar) % 2, pincang = ganjil ? 0.13 * hentak : -0.04 * hentak, y = m.y - (ganjil ? 0.26 : 0.1) * hentak * S;
      const di = (px: number, py: number): [number, number] => [m.x + (px * Math.cos(pincang) - py * Math.sin(pincang)) * S, y + (px * Math.sin(pincang) + py * Math.cos(pincang)) * S], langkah = Math.sin(d.ketuk * PI) * 0.6;
      taruh('tameng', m.x, y, S, 0.06 + kaget * 0.16, 0, pincang, W, S, siaga ? T : 0.35 + buka * 1.3);
      taruh('tamengKaki', ...di(-0.38, -0.95), S, langkah, 0, pincang); taruh('tamengPincang', ...di(0.38, -0.95), S, -langkah * 0.75, 0, pincang * 2.4);
      const [px, py] = di(0, -1.35), rx = -0.05 + buka * 1.86 + kaget * Math.sin(bar * 26) * 0.16;
      taruh('tamengPelat', px, py, S, rx, 0, pincang * 0.6, 0xffffff, S, 1, S, -1.12 * S);
      if (buka < 0.5) for (let i = 0; i < 2; i++) { const nyalakan = i >= Math.floor(bar), [lx, ly] = di((i - 0.5) * 0.7, 1.52); taruh('tamengLampu', lx, ly, S, 0, 0, 0, 0xffc060, S, nyalakan ? 4 : 0.25, S, -1.28 * S); }
      return true;
    }
    case 'penembak': {
      const S = 1.95, baru = m.jeda === Math.floor(d.ketuk / 4) && m.t >= bar * d.spb, isi = mulus(2.4, 3.9, bar), batuk = baru ? Math.max(Math.exp(-bar * 5), bar > 0.5 ? 0.45 * Math.exp(-(bar - 0.5) * 9) : 0, bar > 0.75 ? 0.35 * Math.exp(-(bar - 0.75) * 9) : 0) : 0, gigil = isi * Math.sin(w * 46) * 0.035;
      taruh('penembak', m.x, m.y - batuk * 0.4, S * (1 + batuk * 0.12), -batuk * 0.12, hadap, gigil, W, S, T * (1 - isi * 0.3 + batuk), S * (1 - batuk * 0.16 + isi * 0.05), batuk * 0.9);
      taruh('penembakLaras', m.x, m.y + (0.42 - batuk * 0.36) * S, S * (1 + isi * 0.2 - batuk * 0.12), 0.85 - batuk * 0.3 - isi * 0.15, hadap, gigil * 2, W, S * (1 + isi * 0.2 - batuk * 0.12), 0.5 + isi * 3 + batuk * 5, S * (1 - isi * 0.16 + batuk * 0.14), batuk * 0.9);
      return true;
    }
    case 'toa': {
      const S = 1.7, oceh = Math.max(hentak, 0.55 * Math.max(0, Math.sin(w * 31 + m.fase)) * (f < 0.7 ? 1 : 0)), rz = Math.sin(d.ketuk * PI + m.fase) * 0.16, x = m.x, y = m.y + Math.abs(Math.sin(d.ketuk * PI)) * 0.4, C = S * (0.86 + oceh * 0.3), kepak = Math.cos(d.ketuk * PI * 4) * 0.55 + 0.15;
      taruh('toa', x, y, S, -0.06, hadap, rz); taruh('toaCorong', x, y, C, -0.06 - hentak * 0.12, hadap, rz, 0xffffff, S * (0.92 + oceh * 0.24), 1 + hentak * 2);
      taruh('toaMata', x - Math.sin(rz) * C * 1.12, y + Math.cos(rz) * C * 1.12, S * 1.05, 0, hadap, rz, 0xffffff, S, 1, S * (1.05 + hentak * 0.2), -S * 0.55);
      const c = Math.cos(rz), s = Math.sin(rz); taruh('toaKiri', x - 0.36 * S * c, y - 0.36 * S * s, S, 0, 0, rz - kepak, 0xffffff, S, 1, S, S * 0.8); taruh('toaKanan', x + 0.36 * S * c, y + 0.36 * S * s, S, 0, 0, rz + kepak, 0xffffff, S, 1, S, S * 0.8);
      if (m.t > 0) for (let i = 0; i < 3; i++) { const g = f - i * 0.13; if (g > 0 && g < 0.8) taruh('toaGema', x + Math.sin(hadap) * g * 12, y - 0.3, S * (1 + g * 2.2), 0, hadap, 0, 0xffdca0, S, 1.3 - i * 0.3, S * (1 + g * 2.2), -1.4 - g * 12, 1 - g / 0.8); }
      return true;
    }
    case 'seragam': {
      const S = 1.55, tampak = seragamTampak(m, d.ketuk), nekat = m.pola === 2, k = nekat ? 1 : mulus(0, 0.12, f) * (1 - mulus(0.84, 1, f)), n = Math.floor(d.ketuk / 2), acak = Math.sin(n * 12.9 + m.fase * 7), rz = acak * 0.14 + Math.sin(w * 1.3 + m.fase) * 0.05, ry = hadap + acak * 0.25;
      if (!tampak) { taruh('seragamSamar', m.x, m.y, S, 0, hadap, rz, 0xffffff, S, 0.7 + Math.max(0, Math.sin(w * 11 + m.fase)) * 1.6); return true; }
      const dekat = mulus(60, 24, m.z), raih = nekat ? 1.55 : 0.12 + dekat * 0.75, rx = nekat ? 0.35 : 0;
      taruh('seragam', m.x, m.y, S, rx, ry, rz, W, S, T, S, 0, k);
      for (const s of [-1, 1]) taruh('seragamLengan', m.x + s * 0.76 * S * Math.cos(rz), m.y + (0.66 + s * 0.76 * Math.sin(rz)) * S, S, -raih - (s > 0 ? acak * 0.15 : 0), 0, s * 0.22 * (1 - raih * 0.4) + rz, W, S, 1, S, 0, k);
      taruh('seragamTopi', m.x - Math.sin(rz) * 1.8 * S, m.y + (1.8 + 0.07 * Math.sin(w * 2 + m.fase)) * S, S, 0.12 + acak * 0.12, ry, rz - acak * 0.55, W, S, T, S, nekat ? -0.5 : 0, k);
      return true;
    }
    default: return false;
  }
}
