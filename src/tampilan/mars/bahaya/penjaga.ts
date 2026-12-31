// Milik Fobos dan Deimos: hantam dan laras. Letaknya selalu dari src/aturan/bahaya.ts.
// Tinju dan meriamnya dirakit di sini, karena yang tersisa memungut alat saudaranya dan bonekanya memakai rakitan yang sama.
import type { Bos, Dunia } from '../../../aturan/simulasi.ts';
import { BESAR, campur } from '../../boneka.ts';
import { BESI, KARAT, LOGAM, NOL, PI, bagian, bola, cincin, gabung, kotak, nyala, tabung } from '../../rakit.ts';
import type { Kulit, Tiga } from '../../rakit.ts';
import { RUPA, mulus } from '../../tanda.ts';
import type { KelompokBahaya } from './alat.ts';

const MERAH_TUA: Kulit = { w: 0xa8402a, k: 0.65, l: 0.4, n: 0.12 }, PUCAT: Kulit = { w: 0xcfc3ae, k: 0.6, l: 0.4, n: 0.1 }, EMAS: Kulit = { w: 0xe0a040, k: 0.4, l: 0.7, n: 0.2 };
const JINGGA = 0xff8a34, BIRU = 0x9fd8ff;
/** Ketukan yang dipakai tinjunya terbang. Panjang meriam dari engsel sampai moncong. */
export const TERBANG = 0.75, PANJANG = 9;
/** Ukuran badan dan alatnya. Deimos lebih besar karena berdirinya jauh. Cocokkan dengan `radius` di src/data/bos.ts. */
export const UKURAN = { fobos: BESAR * 1.35, deimos: BESAR * 1.65 };
const ukuran = (b: Bos) => b.def.id === 'deimos' ? UKURAN.deimos : UKURAN.fobos;

/** Sarung tinju besi, menghadap kamera. Jari-jarinya sekitar 1,5. */
export const tinju = () => gabung(
  bagian(kotak(2.3, 2.1, 1.5), MERAH_TUA, [0, 0, 0]), ...[0, 1, 2, 3].map((i) => bagian(bola(0.42, 10), MERAH_TUA, [-0.87 + i * 0.58, 0.55, 0.78], NOL, [0.8, 1.2, 1], true)), ...[0, 1, 2, 3].map((i) => bagian(kotak(0.44, 0.9, 0.5), BESI, [-0.87 + i * 0.58, -0.35, 0.82])),
  bagian(bola(0.5, 10), MERAH_TUA, [-1.1, -0.65, 0.6], [0, 0, 0.6], [0.8, 1.5, 0.9], true), bagian(kotak(2.4, 0.22, 0.2), EMAS, [0, 1.02, 0.7]),
  bagian(tabung(0.85, 1.15, 1.1, 14), BESI, [0, 0, -1.2], [PI / 2, 0, 0], 1, true), bagian(cincin(1.05, 0.17, 20, 6), EMAS, [0, 0, -1.65], NOL, 1, true), bagian(tabung(0.6, 0.75, 0.3, 14), nyala(0xff7a2a, 3), [0, 0, -1.85], [PI / 2, 0, 0]));
/** Engselnya di 0, moncongnya di z positif. */
export const meriam = () => gabung(
  bagian(tabung(0.95, 1.2, 3, 16), PUCAT, [0, 0, 0.2], [PI / 2, 0, 0], 1, true), bagian(tabung(0.52, 0.72, 6.6, 14), BESI, [0, 0, 5], [PI / 2, 0, 0], 1, true), ...[2.2, 4.2, 6.2].map((z) => bagian(cincin(0.76, 0.13, 18, 6), EMAS, [0, 0, z], NOL, 1, true)),
  bagian(tabung(0.95, 0.72, 1.1, 14), PUCAT, [0, 0, 8.4], [PI / 2, 0, 0], 1, true), bagian(tabung(0.55, 0.55, 0.1, 14), nyala(BIRU, 2.4), [0, 0, 8.93], [PI / 2, 0, 0]), bagian(bola(1.25, 14), LOGAM, [0, 0, -1.4], NOL, [1, 1, 0.8], true),
  bagian(tabung(0.24, 0.24, 2.6, 10), BESI, [0, 1.35, 1], [PI / 2, 0, 0]), bagian(tabung(0.3, 0.3, 0.12, 12), nyala(BIRU, 2), [0, 1.35, 2.32], [PI / 2, 0, 0]), ...[-1, 1].map((s) => bagian(kotak(0.24, 1.3, 1.7), KARAT, [s * 1.12, -0.3, -0.5], [0.2, 0, 0])));

/** Pemilik jurusnya. Kalau dia sudah tumbang, saudaranya yang memakai. */
export const pemilik = (d: Dunia, id: 'fobos' | 'deimos'): Bos | null => [d.bos, d.kembar].find((b) => b?.def.id === id) ?? d.bos;
/** Letak tinju waktu menunggu, sisi -1 kiri dan 1 kanan. Deimos cuma punya satu, dan ditaruh terlalu tinggi. */
export const letakTinju = (b: Bos, sisi: number): Tiga => b.def.id === 'fobos' ? [b.x + sisi * 8.4, b.y - 0.8, b.z - 3] : [b.x + 10.5, b.y + 3.6, b.z - 1];
/** Engsel meriam dan arahnya ke jalur `x`, dalam sumbu Three.js. */
export function bidik(b: Bos, x: number, y = 0) {
  const p: Tiga = b.def.id === 'deimos' ? [b.x - 8.6, b.y - 3, b.z - 2] : [b.x, b.y + 7, b.z - 1];
  const dx = x - p[0], dy = y - p[1], l = Math.hypot(dx, dy, p[2]), n = PANJANG * ukuran(b) / l;
  return { p, rx: Math.atan2(-dy, p[2]), ry: Math.asin(dx / l), ujung: [p[0] + dx * n, p[1] + dy * n, p[2] - p[2] * n] as Tiga };
}

export const penjaga: KelompokBahaya = {
  bentuk: {
    tinjuFobos: [6, { tekstur: 'logam', skala: 0.3, isi: 0.35 }, tinju],
    sinarLaras: [60, { tekstur: 'polos', skala: 1, isi: 0.2 }, () => bagian(tabung(0.5, 0.5, 1, 8), nyala(0xffffff, 1.6), [0, 0, 0.5], [PI / 2, 0, 0])],
  },
  gambar: {
    // Ditarik ke belakang, melesat lurus ke tandanya, menghantam pas ketukan, lalu mental pulang.
    hantam(b, d, s, a) {
      const f = pemilik(d, 'fobos'), sisi = b.id % 2 ? 1 : -1, asli = f?.def.id !== 'deimos';
      b.xs.forEach((x, i) => {
        const y = b.ys[i]!; a.tanda.tambah(RUPA.sasar, x, y, 0, [b.r * 3.6, 0, 0], [0, b.r * 3.6, 0], { kuat: s.kuat, maju: s.maju, nyala: s.nyala, kilat: s.kilat, r: b.r, mundur: 3 });
        if (!f || i) return;
        const [ax, ay, az] = letakTinju(f, sisi), tarik = mulus(-b.aba, -TERBANG - 0.1, s.q) * (s.q < -TERBANG ? 1 : 0), u = s.q < 0 ? Math.max(0, 1 + s.q / TERBANG) ** 1.7 : 1 - mulus(0.12, 0.8, s.q);
        if (s.q > 0.8) return;
        const oleng = asli ? 0 : Math.sin(u * PI) * 5, px = campur(ax, x, u) + oleng, py = campur(ay, y, u) + (asli ? 0 : oleng * 0.5), pz = campur(az + tarik * 4, 1.5, u), besar = campur(ukuran(f), 1.75, u) * (1 + tarik * 0.15);
        a.taruh('tinjuFobos', px, py, pz, besar, 0, 0, sisi * (u * 0.5 - tarik * 0.4) + (asli ? 0 : u * 5));
        if (u > 0.02 && s.q < 0) { for (let e = 1; e < (a.tenang ? 2 : 4); e++) a.tanda.cahaya(px, py, pz + 3 * e, 3.4 - e * 0.6, JINGGA, 0.6 / e); if (Math.random() < s.dt * 60) a.hambur({ x: px, y: py, z: pz + 3, n: 2, warna: 0xffa040, ukuran: 0.24, laju: 6, umur: 0.4, terang: 5 }); }
        a.tanda.bayang(px, pz, 2, 2.6, s.kuat * u);
      });
    },
    // Garis bidiknya tipis dan ikut bergeser. Setelah terkunci garisnya diam dan mengumpul, lalu seluruh jalurnya tersapu.
    laras(b, d, s, a) {
      const f = pemilik(d, 'deimos'), kunci = s.q > -1.5, tembak = s.q >= 0 && s.q < b.lama + 0.2, padam = 1 - mulus(b.lama - 0.2, b.lama + 0.2, s.q);
      for (const x of b.xs) {
        a.tanda.tambah(RUPA.jalur, x, 0, 0, [b.r + 2.2, 0, 0], [0, 21, 0], { kuat: s.kuat * 0.8, maju: s.maju, nyala: s.nyala, kilat: s.kilat, r: b.r, mundur: 3 }); a.tanda.tambah(RUPA.lantai, x, -10, 28, [b.r + 1.2, 0, 0], [0, 0, 30], { kuat: s.kuat * 0.6, maju: s.maju, nyala: s.nyala, r: b.r });
        if (!f) continue;
        const garis = (y: number, tebal: number, terang: number, w: number) => { const { ujung: [ax, ay, az] } = bidik(f, b.xs[0]!), dx = x - ax, dy = y - ay, dz = az + 6, l = Math.hypot(dx, dy, dz); a.taruh('sinarLaras', ax, ay, az, tebal, Math.atan2(-dy, dz), Math.asin(dx / l), 0, w, l, terang); };
        if (tembak) for (const y of [-12, -8, -4, 0, 4, 8, 12]) garis(y, 0.75 * padam, 0.6 * padam, y % 8 ? 0xffc890 : BIRU);
        else if (s.q < 0) for (const y of kunci ? [-9, 0, 9] : [0]) garis(y, 0.12 + (kunci ? 0.1 * s.denyut : 0), kunci ? 1.5 : 0.6 + 0.4 * s.denyut, kunci ? JINGGA : BIRU);
      }
      if (f) { const [x, y, z] = bidik(f, b.xs[0]!).ujung, isi = mulus(-b.aba, 0, s.q); a.tanda.cahaya(x, y, z, tembak ? 5 * padam : 1.5 + 3 * isi, tembak ? 0xffe0b0 : kunci ? JINGGA : BIRU, tembak ? 0.6 : s.q < 0 ? isi : 0); }
    },
  },
  mendarat: {
    hantam(b, _d, a) { const x = b.xs[0]!, y = b.ys[0]!; a.hambur({ x, y, z: 1, n: 1, warna: 0xffc890, ukuran: 8, laju: 0, umur: 0.4, terang: 1.8, jenis: 2 }); a.hambur({ x, y, z: 1, n: 26, warna: 0xffa040, ukuran: 0.26, laju: 24, umur: 0.6, terang: 6, berat: 16 }); a.hambur({ x, y, z: 2, n: 5, warna: 0x8a5a44, ukuran: 1.5, laju: 6, umur: 0.7, jenis: 1 }); },
    laras(b, _d, a) { for (const x of b.xs) { for (const z of [2, 10, 20]) a.hambur({ x, y: -11.5, z, n: 5, warna: 0x9a6a50, ukuran: 2, laju: 9, umur: 1, jenis: 1, vy: 6 }); a.hambur({ x, y: -11, z: 4, n: 22, warna: 0xffd0a0, ukuran: 0.24, laju: 20, umur: 0.8, terang: 6, berat: 20, vy: 14 }); } },
  },
  bunyi: (a) => ({
    // Fobos pendek dan kering, Deimos panjang dan mengambang. Bedanya kedengaran tanpa melihat.
    hantam: [() => { a.alat('kayu', 0, 0, 0.7); a.angin(300, 1400, 0.25, 0.3, 1.2, 'bandpass'); }, () => { a.alat('tom', 0, 0, 1); a.alat('besi', 0, 0, 0.5); a.nada(150, 40, 0.25, 0.6, 'triangle'); a.angin(1800, 200, 0.18, 0.5); }],
    laras: [() => { a.nada(220, 440, 1.1, 0.14, 'sine'); a.alat('kaca', a.akor(2, 72), 0.9, 0.35); }, () => { a.alat('gong', 0, 0, 0.6); a.nada(880, 60, 0.5, 0.35, 'sawtooth', 0, 1800); a.angin(5200, 200, 0.7, 0.7); a.tunduk(0.35, 0.3); }],
  }),
};
