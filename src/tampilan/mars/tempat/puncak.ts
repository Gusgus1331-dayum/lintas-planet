// Puncak Olympus: bibir kawah tertinggi di tata surya, muncul dari lautan debu, di bawah langit hitam dan dua bulan.
import * as THREE from 'three';
import { BESI, KARAT, PI, bagian, bola, gabung, kotak, nyala, tabung } from '../../rakit.ts';
import type { IdBenda } from '../../model.ts';
import { PETAK, fbm, mulus, pilih, punggung } from '../../relief.ts';
import type { DefHias, DefMedan } from '../../relief.ts';
import type { Raksasa, Suasana } from '../../tempat.ts';
import { lembar } from '../../tirai.ts';
import { KULIT_FOBOS, dasar } from './dasar.ts';

const LAUT = -34, KULIT = { tekstur: 'batu', skala: 0.12, kasar: 1, logam: 0, lekuk: 0.9 } as const;
const fobos: Raksasa = { benda: 'fobosJauh', dari: [0.56, 0.34, -0.95], ke: [0.42, 0.33, -0.95], jarak: 900, skala: 17, putar: [0.2, 0.5, 0.3], bahan: KULIT_FOBOS };
const deimos: Raksasa = { benda: 'deimosJauh', dari: [-0.2, 0.3, -1], ke: [-0.3, 0.32, -1], jarak: 900, skala: 5.5, putar: [0.4, 0.2, -0.3], bahan: KULIT };

export const SUASANA: Suasana = {
  ...dasar, medan: 'olympus', larut: [LAUT - 4, LAUT - 2, -11], surya: [0.8, 0.34, 0.42], suryaWarna: 0xffc898, suryaKuat: 5, piringan: 0.012, bintang: 1.45, galaksi: [0.62, 0.62, 0.42],
  langit: { atas: 0x020207, ufuk: 0xd0683a, tanah: 0xa8542c, terang: 0.7, terangTanah: 0.8, campur: 1, tipis: 1 }, pantul: 1.4,
  kabut: { padat: 0.0022, susut: 0.05, dasar: LAUT, batas: 0.96, warna: 0xffd8b8, terang: 0.9 },
  awan: { bawah: -96, atas: -2, tutup: 0.9, padat: 2.4, teduh: 0xa8522c, terang: 0.55, menara: true, kilat: 5 },
  pajanan: 1, film: { terang: [1.04, 1, 0.97], gelap: [0.012, 0.006, 0.02], jenuh: 1.08 },
  butir: { jenis: 'laju', warna: 0xffd0a0, warna2: 0xffffff, ukuran: 0.05, jumlah: 220, terang: 0.55 },
  raksasa: [fobos, deimos],
};
/** Di dalam badai: jarak pandang pendek, langitnya cuma debu cokelat yang sesekali disambar kilat. */
const BADAI: Partial<Suasana> = {
  suryaKuat: 1.1, piringan: 0, bintang: 0, langit: { atas: 0x6a2c18, ufuk: 0xa85a30, tanah: 0x6a3018, terang: 0.62, terangTanah: 0.7, campur: 1, serat: 1 }, pantul: 1.7,
  kabut: { padat: 0.0125, susut: 0, dasar: 0, batas: 1, warna: 0xffffff, terang: 1 }, awan: { bawah: -96, atas: 150, tutup: 0.9, padat: 1.5, teduh: 0x8a4424, terang: 0.62, kilat: 9 },
  film: { terang: [1.06, 0.98, 0.9], gelap: [0.03, 0.012, 0.01], jenuh: 1.05 }, butir: { jenis: 'laju', warna: 0xffb070, warna2: 0xffe0b0, ukuran: 0.075, jumlah: 520, terang: 0.8 },
};
/** Ruang hampa sebelum masuk atmosfer. Awannya sudah ada tapi kosong, supaya bisa menebal waktu turun. */
const HAMPA: Partial<Suasana> = {
  medan: undefined, ragam: 2, surya: [-0.62, 0.5, 0.5], suryaWarna: 0xfff0dc, suryaKuat: 3.6, piringan: 0.012, bintang: 1.7, galaksi: [0.55, 0.8, 0.2], pantul: 0.5,
  langit: { atas: 0x010206, ufuk: 0x02030a, tanah: 0x5a2414, terang: 0.4, terangTanah: 0.6, campur: 1, tipis: 1 }, kabut: { padat: 0, susut: 0, dasar: 0, batas: 0, warna: 0xffffff, terang: 1 },
  awan: { bawah: -96, atas: -2, tutup: 0, padat: 2.4, teduh: 0xa8522c, terang: 0.55, menara: true }, film: { terang: [1.02, 1, 1.02], gelap: [0.004, 0.006, 0.02], jenuh: 1.1 },
};
const TURUN: Suasana = { ...SUASANA, bintang: 0, langit: { atas: 0x5a1c12, ufuk: 0xe08a4c, tanah: 0x8a4424, terang: 0.72, terangTanah: 0.8, campur: 1, serat: 0.7 }, butir: BADAI.butir!, raksasa: undefined };
const planet = (benda: 'marsJauh' | 'udaraMars'): Raksasa => ({ benda, dari: [0.24, -0.1, -1], ke: [0.02, -0.62, -1], jarak: 1500, skala: 52, tumbuh: 2.7, putar: [0.12, 0.1, 0.32], tampak: [0.6, 0.42], bahan: benda === 'marsJauh' ? { tekstur: 'tanah', skala: 0.03, kasar: 1, logam: 0, lekuk: 0.8 } : 'tirai' });
export const STAGE: Record<string, Partial<Suasana>> = {
  'Masuk Atmosfer': { ...HAMPA, raksasa: [planet('marsJauh'), planet('udaraMars')], menuju: { surya: [-0.7, 0.3, -0.62], kuat: 4.2, jadi: TURUN, antara: [0.3, 0.72] } },
  'Di Atas Badai': { ...BADAI, raksasa: [{ ...fobos, tampak: [0.36, 0.52] }, { ...deimos, tampak: [0.4, 0.56] }], menuju: { surya: SUASANA.surya, kuat: SUASANA.suryaKuat, jadi: SUASANA, antara: [0.24, 0.5] } },
  'Dua yang Tidak Bicara': { ragam: 1, raksasa: [{ ...fobos, dari: [0.76, 0.3, -0.95], ke: [0.76, 0.3, -0.95] }, { ...deimos, dari: [-0.42, 0.27, -1], ke: [-0.42, 0.27, -1] }] },
};

const BASAL = new THREE.Color(0x4a2820), TANAH = new THREE.Color(0xa85a38), PUCAT = new THREE.Color(0xd49468);
/** Bibir kawah berteras di kiri. Di kanan cuma meja-meja batu yang muncul dari debu. */
export const MEDAN: DefMedan = {
  lebar: 620, bahan: { tekstur: 'batu', landai: 'tanah', dunia: true, skala: 0.04, kasar: 1, logam: 0, lekuk: 1.4, larut: LAUT - 4 },
  tinggi: (x, s) => {
    const p = punggung(x * 0.011 + 4, s * 0.011, 4), d = (x < 0 ? -x : 0) - 44 - 34 * fbm(s * 0.008, 5, 3);
    return -98 + 9 * p + mulus(-4, 13, d) * (72 + 16 * p) + mulus(38, 62, d) * (26 + 26 * p) + mulus(90, 230, d) * 70 * p + mulus(70, 120, x) * mulus(0.5, 0.58, fbm(x * 0.009 + 20, s * 0.009, 3)) * (68 + 34 * p);
  },
  warna: (c, x, y, s, ny) => { c.copy(BASAL).lerp(TANAH, mulus(0.45, 0.8, ny) * 0.9).lerp(PUCAT, mulus(0.8, 0.95, ny) * fbm(x * 0.05, s * 0.05, 2) * 0.8 + 0.12 * Math.sin(y * 0.8)); },
};
/** Benda yang cuma dipakai di sini. */
export const HIASAN = {
  /** Tiang pemancar tua di bibir kawah. Lampunya masih menyala di tiap ketukan. */
  pemancar: () => gabung(...[0, 1, 2].map((i) => { const a = i * PI * 2 / 3; return bagian(tabung(0.12, 0.3, 40, 5), BESI, [Math.cos(a) * 1.5, 20, Math.sin(a) * 1.5], [Math.sin(a) * -0.06, 0, Math.cos(a) * 0.06]); }), ...Array.from({ length: 12 }, (_, i) => bagian(kotak(3.6 - i * 0.2, 0.18, 0.18), KARAT, [0, 2 + i * 3.2, 0], [0, i * 2.1, i % 2 ? 0.6 : -0.6])),
    ...[24, 31].map((y, i) => bagian(new THREE.SphereGeometry(3 - i, 12, 6, 0, PI * 2, 0, 1), { w: 0xa8907c, k: 0.6, l: 0.5 }, [1.6, y, 0.6], [1.9 + i * 0.3, 0.4, i - 0.4])), bagian(bola(0.55, 8), nyala(0xff4a2a, 7), [0, 40.6, 0], [0, 0, 0], 1, true)),
  gumpalDebu: () => gabung(lembar('kabut', 130, 30, 0xe09058, 0.7), lembar('kabut', 90, 20, 0xf4b880, 0.55).translate(-26, 5, -18)),
} satisfies Record<string, () => THREE.BufferGeometry>;
export const HIAS: DefHias<IdBenda | keyof typeof HIASAN> = {
  bahan: { bongkah: [26, 'batu'], pemancar: [2, 'lampu'], gumpalDebu: [4, 'tirai'] },
  isi: (a, t, n, h, ke, ragam) => {
    if (ragam === 2) return; // masih di ruang hampa
    for (let i = 0; i < 24 * n; i++) { const x = -52 - a() * 90, s = a() * PETAK, y = h(x, s); if (y > LAUT + 18) t('bongkah', x, y - 1, s, 0.4 + a() ** 3 * 3, a() * 6, pilih(a, [0x9a5a40, 0x7a4030, 0xb87858])); }
    if (ke % 2 === 0 || ragam) { const s = a() * PETAK; for (let x = -62; x > -130; x -= 6) if (h(x, s) > -8) { t('pemancar', x, h(x, s) - 1, s, 0.9 + a() * 0.4, a() * 6, 0xffffff, 0, (a() - 0.5) * 0.14); break; } }
    for (let i = 0; i < 4; i++) t('gumpalDebu', (i % 2 ? 1 : -1) * (30 + a() * 90), LAUT - 12 + a() * 9, (i + a()) * PETAK / 4, 0.8 + a() * 0.6);
  },
};
