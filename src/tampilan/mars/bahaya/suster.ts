// Milik Suster Nol: jarum, perban, dan lampu. Letaknya selalu dari src/aturan/bahaya.ts.
// Ketiganya bergerak di ayunan yang sama: ketukan satu dan dua bersiap, ketukan tiga mendarat.
import * as THREE from 'three';
import { titikLampu } from '../../../aturan/bahaya.ts';
import { NOL, PI, bagian, bola, cincin, gabung, kerucut, kotak, nyala, tabung } from '../../rakit.ts';
import type { Kulit } from '../../rakit.ts';
import { HIJAU, RUPA, mulus } from '../../tanda.ts';
import type { KelompokBahaya } from './alat.ts';

const HANGAT = 0xffc46a, DINGIN = 0xbfe4ff, SIAGA = 0xff9a3c;
const KROM: Kulit = { w: 0xc9ccca, k: 0.35, l: 0.9 }, ENAMEL: Kulit = { w: 0xe4dccb, k: 0.6, l: 0.2 }, KAIN: Kulit = { w: 0xe6d9c0, k: 0.95 }, NODA: Kulit = { w: 0xa98f6e, k: 0.95 };
/** Tinggi satu helai perban, dan setengah lebar lorong yang ditutupnya. */
const HELAI = 3.5, TEPI = 26;

/** Berdiri di sumbu y, ujung jarumnya di 0. Cairannya bagian yang menyala. */
const jarum = () => gabung(
  bagian(kerucut(0.1, 0.9, 8), KROM, [0, 0.45, 0], [PI, 0, 0]), bagian(tabung(0.2, 0.1, 8.2, 8), KROM, [0, 5, 0], NOL, 1, true), bagian(tabung(0.62, 0.22, 1.1, 14), KROM, [0, 9.6, 0], NOL, 1, true),
  bagian(tabung(0.74, 0.74, 5.4, 16), nyala(0xffffff, 1.5), [0, 13, 0], NOL, 1, true),
  // Kaca tabungnya cuma tulang dan garis takaran, supaya cairannya kelihatan dari mana saja.
  ...[0, 1, 2, 3].map((i) => bagian(kotak(0.16, 7.4, 0.16), ENAMEL, [Math.cos(i * PI / 2 + PI / 4) * 0.98, 13.9, Math.sin(i * PI / 2 + PI / 4) * 0.98])),
  ...[10.2, 12, 13.8, 15.6, 17.6].map((y, i) => bagian(cincin(1, i % 4 ? 0.07 : 0.2, 20, 6), i % 4 ? ENAMEL : KROM, [0, y, 0], [PI / 2, 0, 0], 1, true)),
  bagian(kotak(3.6, 0.32, 1.1), KROM, [0, 17.8, 0]), bagian(tabung(0.24, 0.24, 5.4, 10), KROM, [0, 18.6, 0], NOL, 1, true), bagian(tabung(0.95, 0.95, 0.36, 18), ENAMEL, [0, 21.4, 0], NOL, 1, true));

/** Satu helai sepanjang x dari 0 sampai 1, bergelombang tipis, pinggirnya berserabut dan sedikit menyala. */
function helai(): THREE.BufferGeometry {
  const n = 26, isi = [-1, 1].flatMap((sisi) => Array.from({ length: n }, (_, i) => {
    const u = (i + 0.5) / n, z = Math.sin(u * 19) * 0.16 + Math.sin(u * 47) * 0.07;
    return bagian(new THREE.PlaneGeometry(1.03 / n, HELAI * (0.95 + 0.04 * Math.sin(i * 2.7))), i % 7 === 3 ? NODA : KAIN, [u, Math.sin(i * 1.9) * 0.05, z], [0, sisi > 0 ? 0 : PI, 0]);
  }));
  return gabung(...isi, ...[-1, 1].map((s) => bagian(kotak(1, 0.09, 0.12), nyala(0xffd9a0, 0.9), [0.5, s * HELAI * 0.5, 0.2])));
}
const gulungan = () => gabung(bagian(tabung(1.25, 1.25, HELAI, 22), KAIN, NOL, NOL, 1, true), ...[-1, 1].flatMap((s) => [1.05, 0.72, 0.4].map((r) => bagian(cincin(r, 0.07, 20, 5), NODA, [0, s * HELAI / 2, 0], [PI / 2, 0, 0], 1, true))), bagian(tabung(0.24, 0.24, HELAI + 1, 10), KROM, NOL, NOL, 1, true));

/** Titik gantungnya di 0, apinya di bawah. */
const lentera = () => gabung(
  bagian(cincin(0.55, 0.09, 18, 6), KROM, [0, -0.5, 0], NOL, 1, true), bagian(kerucut(1.15, 0.9, 14), ENAMEL, [0, -1.4, 0], NOL, 1, true), bagian(tabung(1, 1, 0.22, 16), KROM, [0, -1.9, 0], NOL, 1, true),
  bagian(bola(0.72, 16), nyala(0xffffff, 3), [0, -2.8, 0], NOL, [1, 1.15, 1], true), ...[0, 1, 2, 3, 4].map((i) => bagian(kotak(0.1, 1.9, 0.1), KROM, [Math.cos(i * 1.257) * 0.92, -2.85, Math.sin(i * 1.257) * 0.92])), bagian(tabung(1, 0.8, 0.34, 16), ENAMEL, [0, -3.9, 0], NOL, 1, true));

export const suster: KelompokBahaya = {
  bentuk: {
    jarumSuntik: [24, { tekstur: 'logam', skala: 0.2, isi: 0.3 }, jarum],
    helaiPerban: [24, { tekstur: 'polos', skala: 0.5, isi: 0.35 }, helai],
    gulungPerban: [24, { tekstur: 'polos', skala: 0.5, isi: 0.35 }, gulungan],
    lenteraSuster: [3, { tekstur: 'logam', skala: 0.3, isi: 0.3 }, lentera],
    rantaiLentera: [3, { tekstur: 'logam', skala: 0.3, isi: 0.3 }, () => bagian(tabung(0.07, 0.07, 1, 6), KROM, [0, 0.5, 0])],
  },
  gambar: {
    // Turun dari langit-langit, menggantung utuh di kolomnya, menarik diri sebentar, lalu menancap pas ketukan.
    jarum(b, d, s, a) {
      const { q } = s, turun = 1 - mulus(-b.aba, -b.aba + 0.8, q), tarik = mulus(-0.95, -0.3, q), tancap = q < 0 ? mulus(-0.22, 0, q) ** 2 : 1, pulang = mulus(b.lama, b.lama + 0.55, q);
      if (pulang < 1) b.xs.forEach((x, i) => {
        const ayun = Math.cos((d.ketuk - 2) * PI / 3 + i * 0.7) * 0.05 * (1 - tancap), y = 2.6 + turun * 24 + tarik * 2.2 * (1 - tancap) - tancap * 14.5 + pulang * 34;
        a.taruh('jarumSuntik', x, y, 11 - 7 * tancap, 1, 0, i * 0.6, ayun, q > -1 ? SIAGA : DINGIN, 1, (q > -1 ? 1.5 : 0.9) + 0.5 * s.denyut + 1.5 * s.nyala);
        a.tanda.cahaya(x, y + 13, 11 - 7 * tancap, 3.4, q > -1 ? SIAGA : DINGIN, 0.3 * (1 - turun) * (1 - pulang));
      });
      for (const x of b.xs) { a.tanda.tambah(RUPA.lantai, x, -10, 28, [b.r + 1.2, 0, 0], [0, 0, 30], { kuat: s.kuat * 0.4, maju: s.maju, nyala: s.nyala, kilat: s.kilat, r: b.r }); a.tanda.tambah(RUPA.jalur, x, 0, 0, [b.r + 2.2, 0, 0], [0, 21, 0], { kuat: s.kuat * 0.3, maju: s.maju, nyala: s.nyala, kilat: s.kilat, r: b.r, mundur: 3 }); }
    },
    // Digulung keluar dari dua dinding bergantian, sepertiga jalan tiap ketukan, lalu ditarik kencang di ketukan mendarat.
    perban(b, _d, s, a) {
      const { q } = s, n = Math.floor(q), langkah = (n + mulus(0, 0.45, q - n)) / 3 + 1, buka = q < -1 ? Math.max(0, Math.min(0.62, langkah * 0.93)) : 0.62 + 0.38 * mulus(-0.4, 0, q), lepas = mulus(b.lama, b.lama + 0.6, q), y0 = b.ys[0]!;
      if (lepas < 1 && buka > 0) for (const h of [-1, 1]) for (let i = 0; i < 6; i++) {
        const y = y0 + h * (b.r + HELAI * (i + 0.5)); if (Math.abs(y) > 15) break;
        const kiri = (i + (h > 0 ? 1 : 0)) % 2 ? 1 : -1, z = 5 + (1 - buka) * 7 + i % 2 * 0.5, awal = -kiri * TEPI, p = TEPI * 2 * buka * (1 - lepas), ujung = awal + kiri * p;
        a.taruh('helaiPerban', Math.min(awal, ujung), y, z, p, 0, 0, 0, 0xffffff, 1, 0.6 + 0.6 * s.denyut + 2 * s.nyala, 1);
        a.taruh('gulungPerban', ujung, y, z, 1.1 - 0.45 * buka, 0, p * 0.8 * kiri, 0, 0xffffff, 1.1 - 0.45 * buka, 1, 1);
      }
      for (const h of [-1, 1]) a.tanda.tambah(RUPA.jalur, 0, y0 + h * (b.r + 12), 0, [0, 14, 0], [32, 0, 0], { kuat: s.kuat * 0.22, maju: s.maju, nyala: s.nyala * 0.5, r: 12, mundur: 8 });
    },
    // Lentera di rantai panjang. Cahayanya tidak ikut redup di antara ketukan, karena cuma itu pegangan pemain di dalam gelap.
    lampu(b, d, s, a) {
      const { q } = s, [x, y] = titikLampu(b, d.ketuk), kuat = mulus(-b.aba, -b.aba + 0.6, q) * (1 - mulus(b.lama, b.lama + 0.4, q)), hidup = 0.35 + 0.65 * s.maju, r = b.r;
      const [nx, ny] = titikLampu(b, Math.floor(d.ketuk) + 1.5), ayun = (nx - x) * 0.05 * (1 - kuat * 0.3), gy = y + r + 3.4 + (1 - kuat) * 12;
      a.taruh('lenteraSuster', x, gy, 3, 0.9, 0, a.w * 0.3, ayun, HANGAT, 0.9, 0.5 + hidup * (0.8 + 0.3 * s.denyut)); a.taruh('rantaiLentera', x, gy, 3, 1, 0, 0, 0, 0xffffff, 1, 1, 24);
      const t = a.tanda;
      t.cahaya(x, y, 5, r * 1.9, HANGAT, kuat * hidup * (0.42 + 0.1 * s.denyut)); t.cahaya(x, gy - 2.6, 2.6, 4, HANGAT, kuat * hidup);
      t.tambah(RUPA.sorot, x, (gy - 2.6 + y - r) / 2, 4, [r, 0, 0], [0, (gy - 2.6 - y + r) / 2, 0], { w: HANGAT, kuat: kuat * hidup * 0.4, r: 0, ciut: 0.12 });
      t.tambah(RUPA.cahaya, x, -14.4, 6, [r * 1.8, 0, 0], [0, 0, r * 3], { w: HANGAT, kuat: kuat * hidup * 0.7 });
      t.tambah(RUPA.aman, x, y, 0, [20, 0, 0], [0, 20, 0], { w: HIJAU, kuat: kuat * 0.55, maju: s.maju, nyala: 0, r, mundur: 3 });
      // Titik berikutnya mengintip duluan di akhir ketukan, jadi yang memperhatikan lagunya tidak pernah kaget.
      if (q > 0 && q < b.lama - 1) t.cahaya(nx, ny, 5, 2.4, HANGAT, kuat * 0.5 * mulus(0.45, 0.85, q % 1));
    },
  },
  mendarat: {
    jarum(b, _d, a) { for (const x of b.xs) { a.hambur({ x, y: -12.5, z: 4, n: 12, warna: DINGIN, ukuran: 0.24, laju: 16, umur: 0.5, terang: 4, berat: 24, vy: 10 }); a.hambur({ x, y: -12.5, z: 4, n: 3, warna: 0x8a7a70, ukuran: 1.6, laju: 5, umur: 0.7, jenis: 1 }); } },
    perban(b, _d, a) { for (const h of [-1, 1]) for (const x of [-14, -5, 5, 14]) a.hambur({ x, y: b.ys[0]! + h * (b.r + 1), z: 4, n: 4, warna: 0xe6d9c0, ukuran: 0.22, laju: 7, umur: 0.8, terang: 1.4, berat: 5, vy: h * 3 }); },
    lampu(b, _d, a) { a.hambur({ x: b.xs[0]!, y: b.ys[0]!, z: 4, n: 16, warna: HANGAT, ukuran: 0.16, laju: 6, umur: 1.1, terang: 4, berat: -1 }); },
  },
  bunyi: (a) => ({
    // Dentingnya naik selagi jarumnya turun, dan jawabannya satu oktaf di bawah.
    jarum: [() => { a.alat('kaca', a.akor(0, 76), 0.4, 0.4); a.alat('kaca', a.akor(1, 76), 0.4, 0.32, 0.12); a.angin(2600, 5200, 0.3, 0.12, 2, 'bandpass'); }, () => { a.alat('lonceng', a.akor(2, 62), 0.7, 0.5); a.alat('kayu', 0, 0, 0.7); a.angin(4200, 500, 0.2, 0.4); a.nada(170, 52, 0.22, 0.4, 'triangle'); }],
    perban: [() => { a.angin(500, 1900, 0.45, 0.4, 1.2, 'bandpass', 0, 0.35); a.angin(700, 2300, 0.45, 0.35, 1.2, 'bandpass', 0.62, 0.35); a.alat('siter', a.akor(0, 60), 0.5, 0.45); }, () => { a.angin(3600, 380, 0.3, 0.75, 0.9, 'lowpass'); a.alat('sikat', 0, 0, 0.8); a.alat('siter', a.akor(0, 55), 0.6, 0.6); a.alat('siter', a.akor(2, 55), 0.6, 0.5, 0.03); }],
    lampu: [() => { a.alat('kotak', a.akor(0, 72), 0.7, 0.5); a.alat('kotak', a.akor(2, 72), 0.9, 0.45, 0.2); a.angin(300, 900, 0.8, 0.15, 0.8, 'lowpass', 0, 0.6); }, () => { for (let i = 0; i < 3; i++) a.alat('kotak', a.akor(i, 72), 1, 0.4, i * 0.06); a.alat('cap', 0, 0, 0.3); }],
  }),
};
