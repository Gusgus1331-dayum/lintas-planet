// Milik Radio Komando: salvo dan barisan. Letaknya selalu dari src/aturan/bahaya.ts.
import { xLindung } from '../../../aturan/bahaya.ts';
import { BESI, KARAT, LOGAM, NOL, PI, bagian, bola, bubut, gabung, kerucut, kotak, nyala, tabung } from '../../rakit.ts';
import type { Kulit } from '../../rakit.ts';
import { HIJAU, MERAH, RUPA, mulus } from '../../tanda.ts';
import type { KelompokBahaya } from './alat.ts';

const ZAITUN: Kulit = { w: 0x7d8a60, k: 0.85, l: 0.3, n: 0.12 }, TUA: Kulit = { w: 0x4a523d, k: 0.9, l: 0.3 }, KREM: Kulit = { w: 0xe6d8b8, k: 0.85, n: 0.12 }, BATA: Kulit = { w: 0xb84a2a, k: 0.85, l: 0.2, n: 0.14 };
/** Jauhnya satu langkah barisan, jarak antar prajurit, dan jarak antar roket. */
const LANGKAH = 14, JAJAR = 3.3, RENTANG = 4.7;
/** Roket menunggu sejajar di sini, lalu melesat sekian ketukan sebelum mendarat. */
const SIAP = 62, LESAT = 1.3;
const acak = (n: number) => { const s = Math.sin(n * 91.7) * 4375.5; return s - Math.floor(s); };

export const komando: KelompokBahaya = {
  bentuk: {
    // Radio kecil berhelm di atas kaki panjang. Badannya di bawah, senapannya setinggi arena, jadi boss-nya tetap terlihat tapi jelas tidak bisa dilompati.
    prajurit: [120, { isi: 0.3, tekstur: 'karat', skala: 0.3 }, () => gabung(bagian(kotak(2.3, 3.8, 1.7), ZAITUN, [0, -5.6, 0]), bagian(kotak(1.5, 2.4, 0.9), TUA, [0, -5.4, -1.2]), bagian(kotak(2.5, 0.5, 1.9), KARAT, [0, -7.3, 0]), ...[0, 1, 2].map((i) => bagian(kotak(1.3, 0.14, 0.1), LOGAM, [-0.3, -6 - i * 0.32, 0.9])), bagian(tabung(0.3, 0.3, 0.12, 10), nyala(0xffffff, 1), [0.6, -4.6, 0.9], [PI / 2, 0, 0]),
      bagian(kotak(1.5, 1.3, 1.4), TUA, [0, -2.9, 0]), bagian(bola(1.15, 12), ZAITUN, [0, -2.4, 0], NOL, [1, 0.75, 1], true), bagian(tabung(1.3, 1.38, 0.16, 14), ZAITUN, [0, -2.45, 0.05], [0.08, 0, 0], 1, true), bagian(kotak(1.05, 0.3, 0.12), nyala(0xffffff, 3.2), [0, -2.95, 0.72]),
      ...[-1, 1].map((s) => bagian(tabung(0.34, 0.3, 2.6, 7), TUA, [s * 1.45, -5.1, 0.35], [-0.5, 0, s * 0.12])), bagian(tabung(0.13, 0.17, 14, 7), BESI, [1.35, 0.6, 0.6]), bagian(kotak(0.42, 3, 0.6), KARAT, [1.35, -5.6, 0.6]), bagian(kerucut(0.3, 2.1, 4), KREM, [1.35, 8.5, 0.6]), bagian(bola(0.2, 6), nyala(0xffffff, 3), [1.35, 7.3, 0.6]))],
    tungkai: [240, { isi: 0.3, tekstur: 'karat', skala: 0.3 }, () => gabung(bagian(tabung(0.36, 0.5, 16, 8), BESI, [0, -8, 0]), bagian(bola(0.62, 8), KARAT, [0, -16, 0]), bagian(tabung(0.28, 0.4, 15, 8), TUA, [0, -23.5, 0]), bagian(kotak(1.3, 0.9, 2.6), BATA, [0, -31.2, 0.5]))],
    // Panji regu: kain pudar berujung lancip dengan garis pangkat.
    panji: [40, { isi: 0.3, tekstur: 'polos', skala: 0.3 }, () => gabung(bagian(kotak(2.5, 0.16, 0.16), KARAT, [0.1, 6.9, 0.7]), ...Array.from({ length: 6 }, (_, i) => bagian(kotak(2.2 - i * 0.36, 0.72, 0.08), i % 2 ? TUA : { w: 0xc98a34, k: 0.9, n: 0.12 }, [0.1 + (i % 3 - 1) * 0.05, 6.5 - i * 0.7, 0.7])))],
    // Moncongnya ke arah pemain.
    roket: [90, { isi: 0.3, tekstur: 'karat', skala: 0.35 }, () => gabung(bagian(bubut([[-3.4, 0.75], [-2.6, 1.15], [1.4, 1.25], [2, 1.2]], 14), ZAITUN, NOL, NOL, 1, true), bagian(bubut([[2, 1.22], [3, 1], [3.9, 0.55], [4.4, 0]], 14), BATA, NOL, NOL, 1, true), bagian(tabung(1.3, 1.3, 0.5, 14), KREM, [0, 0, 1.2], [PI / 2, 0, 0], 1, true), bagian(tabung(1.28, 1.24, 0.35, 14), KARAT, [0, 0, -1.8], [PI / 2, 0, 0], 1, true),
      ...[0, 1, 2, 3].map((i) => { const u = i * PI / 2 + PI / 4; return bagian(kotak(1.7, 0.22, 2.2), BATA, [Math.cos(u) * 1.6, Math.sin(u) * 1.6, -2.6], [0, 0, u]); }), bagian(tabung(0.8, 0.6, 0.3, 12), nyala(0xffffff, 3), [0, 0, -3.5], [PI / 2, 0, 0]), bagian(kerucut(0.95, 5, 10), nyala(0xffffff, 1.6), [0, 0, -6], [-PI / 2, 0, 0], 1, true), bagian(bola(0.24, 6), nyala(0xffffff, 3), [0, 0, 4.4]))],
  },
  gambar: {
    barisan(b, d, s, a) {
      const f = s.q - Math.floor(s.q), pindah = mulus(0.45, 1, f), kacau = d.bos?.marah ? 1 : 0, ganjil = Math.floor(s.q) % 2 ? 1 : -1;
      // Baris ke-n sampai di pemain tepat n ketukan sesudah yang pertama, dan celahnya celah ketukan itu.
      for (let n = 0; n < b.lama; n++) {
        const z = LANGKAH * (n - Math.floor(s.q) - pindah), x = xLindung(b, b.t + n + 0.5); if (z > 60 || z < -9) continue;
        const turun = -34 * mulus(42, 60, z) - 34 * mulus(-0.5, -6.5, z), jauh = 1 - Math.max(0, z) / 70;
        a.tanda.tambah(RUPA.jalan, x, -10, z, [b.r + 1.2, 0, 0], [0, 0, LANGKAH / 2], { w: HIJAU, kuat: s.kuat * jauh * mulus(-9, -2, z), r: b.r });
        for (const sisi of [-1, 1]) for (let i = 0; i < 9; i++) {
          const px = x + sisi * (b.r + 1.5 + i * JAJAR), nomor = b.id * 7 + n * 31 + i * 3 + sisi; if (Math.abs(px) > 26) break;
          const luntur = kacau * (acak(nomor) - 0.5), pz = z + luntur * 3, y = turun + Math.sin(pindah * PI) * 0.7 + luntur, miring = luntur * 0.22, tepi = i ? 0xff7a30 : HIJAU;
          a.taruh('prajurit', px, y, pz, 1, 0, 0, miring, tepi, 1, i ? 1 : 1.5); if (i % 3 === 1) a.taruh('panji', px + 1.35, y, pz, 1, 0, Math.sin(a.w * 3 + nomor) * 0.15, miring);
          for (const k of [-1, 1]) a.taruh('tungkai', px + k * 0.65, y - 7.4 + (k === ganjil ? Math.sin(pindah * PI) * 2.6 : 0), pz, 1, k * ganjil * Math.sin(pindah * PI) * 0.2, 0, 0);
        }
      }
      // Barisan sambungan: gerbang hijaunya baru muncul waktu yang sebelumnya hampir lewat, jadi cuma ada satu.
      if (!d.bahaya.some((o) => o.jenis === 'barisan' && o.t < b.t && d.ketuk < b.t - 0.6)) a.tanda.tambah(RUPA.jalan, xLindung(b, d.ketuk), 0, 0, [b.r + 2.2, 0, 0], [0, 16, 0], { w: HIJAU, kuat: s.kuat * 0.5, maju: s.maju, r: b.r, mundur: 3 });
    },
    salvo(b, d, s, a) {
      const mulai = Math.max(-b.aba, -2.7), kumpul = mulus(mulai, mulai + 1, s.q), lesat = Math.max(0, (s.q + LESAT) / LESAT), z = s.q < 0 ? SIAP * (1 - lesat ** 1.3) : -s.q * SIAP, api = mulus(-LESAT - 0.15, -LESAT + 0.1, s.q), o = d.bos;
      for (const [j, y] of b.ys.entries()) {
        a.tanda.tambah(RUPA.jalur, 0, y, 0, [0, b.r + 2.2, 0], [34, 0, 0], { kuat: s.kuat * 0.75, maju: s.maju, nyala: s.nyala, kilat: s.kilat, r: b.r, mundur: 3 }); if (z < -10) continue;
        a.tanda.bayang(0, z, 24, 2.4, s.kuat * api * 0.7);
        for (let i = -5; i <= 5; i++) {
          const x = i * RENTANG, n = b.id * 11 + j * 5 + i, goyang = Math.sin(a.w * 7 + n * 2) * 0.25 * (1 - api), dari = o ? [o.x + i * 0.9, o.y + 5, SIAP + 6] as const : [x * 1.4, -38, SIAP] as const;
          const px = dari[0] + (x - dari[0]) * kumpul, py = dari[1] + (y - dari[1]) * kumpul + Math.sin(kumpul * PI) * 7 + goyang, pz = z + (dari[2] - SIAP) * (1 - kumpul);
          a.taruh('roket', px, py, pz, Math.max(0.01, 0.35 + 0.65 * kumpul), (1 - kumpul) * -1.2, 0, a.w * 2.5 * api + n, 0xff8a34, undefined, 0.35 + api * 1.5 + s.kilat);
          if (kumpul > 0.5) a.tanda.cahaya(px, py, pz + 1.5, 2.6 + api * 1.6, MERAH, s.kuat * (0.14 + api * 0.3));
          if (s.dt && api > 0.5 && z > 3 && Math.random() < 0.3) a.hambur({ x: px, y: py, z: pz + 4, n: 1, warna: 0xb08a70, ukuran: 1, laju: 1, umur: 0.55, terang: 0.5, jenis: 1 });
        }
      }
    },
  },
  mendarat: {
    barisan(b, _d, a) { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) a.hambur({ x: b.xs[0]! + s * (b.r + 2 + i * 4), y: -8, z: 3, n: 4, warna: 0xc07a4c, ukuran: 1.3, laju: 7, umur: 0.7, terang: 0.7, jenis: 1, sebar: 1.4 }); },
    salvo(b, _d, a) { for (const y of b.ys) for (let i = -3; i <= 3; i++) a.hambur({ x: i * 7, y, z: 1, n: 5, warna: 0xffa850, ukuran: 0.24, laju: 20, umur: 0.4, terang: 5, vz: -20, berat: 6 }); },
  },
  bunyi: (a) => {
    const hz = (i: number, rendah: number) => 440 * 2 ** ((a.akor(i, rendah) - 69) / 12);
    return {
      // Tanduk memanggil barisan, lalu ribuan sepatu menapak bareng.
      barisan: [() => { a.alat('tanduk', a.akor(0, 45), 0.7, 0.55); a.alat('tanduk', a.akor(2, 45), 0.5, 0.4, 0.29); }, () => { a.alat('tanah', 0, 0, 0.9); a.alat('cap', 0, 0, 0.7); a.alat('tuba', a.akor(0, 29), 0.35, 0.5); }],
      // Sumbu mendesis dan siulan yang turun ke nada akar, lalu dentuman lewat.
      salvo: [() => { a.angin(900, 3600, 0.5, 0.22); a.nada(hz(2, 72), hz(1, 72), 0.55, 0.22, 'triangle'); }, () => { a.alat('kickKeras', 0, 0, 0.8); a.angin(2600, 160, 0.38, 0.55); a.nada(hz(0, 36) * 1.5, hz(0, 36), 0.3, 0.5, 'triangle'); }],
    };
  },
};
