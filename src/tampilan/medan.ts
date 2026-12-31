// Pemandangan yang lewat: medan, air, lorong stasiun, dan hiasannya. Dibuat per petak 80 satuan lalu dipakai ulang terus ke depan.
import * as THREE from 'three';
import { buatAcak } from '../aturan/acak.ts';
import type { IdTempat } from '../data/tipe.ts';
import { HIASAN_MARS, HIAS_MARS, MEDAN_MARS } from './mars/medan.ts';
import { LORONG, lampuPetak, pilihPotong, siluet } from './mars/tempat/benteng.ts';
import { bahanTirai } from './tirai.ts';
import { PabrikBahan, bahanSendiri, bersama, geserJalan } from './bahan.ts';
import type { OpsiBahan } from './bahan.ts';
import { BENDA, BESI, KARAT, LOGAM, bagian, cincin, gabung, kotak, lorong, nyala, papan, tabung } from './model.ts';
import type { IdBenda } from './model.ts';
import { PETAK, campur, fbm, hash, kawah, mulus, pilih, punggung, sisi, teras } from './relief.ts';
import type { BahanHias, DefHias as HiasUmum, DefMedan, GerakHias } from './relief.ts';
import type { Raksasa, Suasana } from './tempat.ts';
import type { JenisTekstur, Tekstur } from './tekstur.ts';


/** Pulau karang: puncak membulat, tebing tegak, tidak pernah masuk jalur terbang. */
function pulau(x: number, s: number, petak: number, tinggi: number, dekat: number): number {
  const wx = x + (fbm(x * 0.06, s * 0.06, 3) - 0.5) * 22, ws = s + (fbm(x * 0.06 + 40, s * 0.06, 3) - 0.5) * 22, i = Math.floor(wx / petak), j = Math.floor(ws / petak); let h = 0;
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
    const k = hash(i + a + petak, j + b); if (k > 0.62) continue;
    const cx = (i + a + 0.25 + 0.5 * hash(i + a, j + b + 11)) * petak, cs = (j + b + 0.25 + 0.5 * hash(i + a + 5, j + b)) * petak, r = petak * (0.2 + 0.24 * hash(i + a + 9, j + b + 2));
    if (Math.abs(cx) - r < dekat) continue;
    const d = Math.hypot(wx - cx, (ws - cs) * 0.8) / r;
    if (d < 1.5) h = Math.max(h, (mulus(1.12, 0.62, d) * (0.62 + 0.38 * mulus(0.75, 0, d)) + mulus(1.5, 0.9, d) * 0.12) * tinggi * (0.5 + k) * (0.86 + 0.28 * fbm(x * 0.07, s * 0.07, 3)) + mulus(1.5, 1, d) * 9);
  }
  return h;
}

const W = (n: number) => new THREE.Color(n);
const [pasir, rumput, rumput2, karst, cadas, salju, basal, basal2, regolit, regolit2, trotoar, lumut] = [0xdcc492, 0x55702f, 0x7f9440, 0x9a978a, 0x5b6273, 0xf4f7ff, 0x2b2524, 0x4a3a34, 0xa9a2b6, 0x746e80, 0x8a7b6a, 0x39512a].map(W) as THREE.Color[];
const LAPIS = [0x7c3a22, 0xb8643a, 0xd69a62, 0x9a4a2c, 0xc77f4c, 0x6d2f22, 0xe0b27c].map(W);

const MEDAN: Record<NonNullable<Suasana['medan']>, DefMedan> = {
  pulau: { lebar: 420, bahan: { tekstur: 'batu', landai: 'tanah', dunia: true, skala: 0.06, kasar: 1, logam: 0, lekuk: 1.3 },
    tinggi: (x, s) => -26 + Math.max(pulau(x, s, 64, 46, 34), pulau(x + 31, s + 47, 112, 92, 62)) + mulus(300, 420, Math.abs(x)) * 10,
    warna: (c, x, y, s, ny) => { c.copy(ny > 0.6 ? rumput! : karst!).lerp(rumput2!, ny > 0.6 ? fbm(x * 0.05, s * 0.05, 2) : mulus(0.4, 0.62, ny) * 0.7).lerp(pasir!, mulus(-8.5, -11.5, y)); } },
  puncak: { lebar: 620, bahan: { tekstur: 'batu', dunia: true, skala: 0.035, kasar: 0.95, logam: 0, lekuk: 1.5, larut: -30 },
    tinggi: (x, s) => -110 + punggung(x * 0.0065 + 3, s * 0.0065, 5) * 190 * mulus(55, 190, Math.abs(x)),
    warna: (c, x, y, s, ny) => { c.copy(cadas!).lerp(salju!, mulus(0.42, 0.66, ny + (fbm(x * 0.04, s * 0.04, 2) - 0.5) * 0.3) * mulus(-48, -18, y)); } },
  hutan: { lebar: 300, bahan: { tekstur: 'batu', landai: 'tanah', dunia: true, skala: 0.08, kasar: 1, logam: 0, lekuk: 1.2 },
    tinggi: (x, s) => -15 + fbm(x * 0.045, s * 0.045, 4) * 4 + mulus(24, 130, Math.abs(x)) * (8 + 58 * fbm(x * 0.011 + 5, s * 0.011, 4)),
    warna: (c, x, _y, s, ny) => { c.copy(lumut!).lerp(rumput!, fbm(x * 0.06, s * 0.06, 3)).lerp(basal2!, mulus(0.72, 0.5, ny)); } },
  ngarai: { lebar: 260, bahan: { tekstur: 'batu', landai: 'tanah', dunia: true, skala: 0.055, kasar: 1, logam: 0, lekuk: 1.6 },
    tinggi: (x, s) => { const a = Math.abs(x), g = x > 0 ? 50 : 0, d = a - 25 - fbm(s * 0.014, g, 3) * 15; const h = mulus(-2, 34, d + (fbm(x * 0.05, s * 0.05, 3) - 0.5) * 12) * (44 + 46 * fbm(s * 0.006 + g, 3, 3)); return -17.5 + fbm(x * 0.06, s * 0.06, 3) * 4 + campur(h, teras(h, 9), 0.75) + mulus(60, 200, a) * 20 * fbm(x * 0.02, s * 0.02, 3); },
    warna: (c, x, y, s, ny) => { const t = y / 6.5 + fbm(x * 0.02, s * 0.02, 3) * 2.4 + 60, i = Math.floor(t); c.copy(LAPIS[i % 7]!).lerp(LAPIS[(i + 1) % 7]!, mulus(0.7, 1, t - i)); if (ny > 0.75) c.lerp(LAPIS[2]!, 0.55); } },
  kawah: { lebar: 240, bahan: { tekstur: 'batu', dunia: true, skala: 0.06, kasar: 0.85, logam: 0, lekuk: 1.8, bara: true },
    tinggi: (x, s) => { const a = Math.abs(x), d = a - 22 - fbm(s * 0.017, x > 0 ? 30 : 0, 3) * 12, h = mulus(0, 30, d + (fbm(x * 0.06, s * 0.06, 3) - 0.5) * 14) * (60 + 50 * fbm(s * 0.008, x > 0 ? 9 : 2, 3)); return -17 + punggung(x * 0.05, s * 0.05, 3) * 5.4 + campur(h, teras(h, 13), 0.6); },
    warna: (c, x, _y, s) => { c.copy(basal!).lerp(basal2!, fbm(x * 0.05, s * 0.05, 3)); } },
  bulan: { lebar: 460, bahan: { tekstur: 'tanah', dunia: true, skala: 0.045, kasar: 1, logam: 0, lekuk: 1.1 },
    tinggi: (x, s) => { const a = Math.abs(x); return Math.min(-10.6 + mulus(20, 60, a) * 60, -15.5 + fbm(x * 0.03, s * 0.03, 4) * 4 + kawah(x, s, 58, 0.62) * 0.9 + kawah(x, s, 21, 0.5) * 0.8 + mulus(45, 230, a) * 74 * fbm(x * 0.008 + 3, s * 0.008, 4)); },
    warna: (c, x, _y, s) => { c.copy(regolit!).lerp(regolit2!, mulus(0.35, 0.7, fbm(x * 0.02, s * 0.02, 4))); } },
  dermaga: { lebar: 700, bahan: { tekstur: 'batu', landai: 'tanah', dunia: true, skala: 0.05, kasar: 1, logam: 0, lekuk: 1.2 },
    tinggi: (x, s) => -26 + mulus(95, 300, Math.abs(x + 20) + mulus(200, 620, s) * 60 + (fbm(x * 0.01, s * 0.01, 3) - 0.5) * 130) * (26 + 86 * fbm(x * 0.009 + 8, s * 0.009, 5)),
    warna: (c, x, y, s, ny) => { c.copy(lumut!).lerp(rumput!, fbm(x * 0.03, s * 0.03, 3) * 0.6).lerp(karst!, mulus(0.7, 0.5, ny) * 0.6).lerp(pasir!, mulus(-9, -12, y) * 0.6); } },
  kota: { lebar: 420, bahan: { tekstur: 'batu', landai: 'tembok', dunia: true, skala: 0.08, kasar: 1, logam: 0 },
    tinggi: (x, s) => { const a = Math.abs(x); return a < 23.6 ? -19 : -10.4 + mulus(95, 300, a) * (20 + 92 * fbm(x * 0.008 + 4, s * 0.008, 4)); },
    warna: (c, x, _y, s) => { c.copy(trotoar!).lerp(lumut!, mulus(110, 150, Math.abs(x)) * 0.8).multiplyScalar(0.8 + 0.3 * fbm(x * 0.1, s * 0.1, 2)); } },
  ...MEDAN_MARS,
};

/** Hiasan yang hanya dipakai di sini. */
const LOKAL = {
  tanggul: () => gabung(...([[2.4, 6, 0, 0x9a8a74], [3, 0.7, 3, 0xb8a78c]] as const).map(([x, y, t, w]) => bagian(kotak(x, y, PETAK), { w, k: 1 }, [0, t, 0])), ...Array.from({ length: 10 }, (_, i) => bagian(kotak(0.5, 1.6, 0.5), { w: 0x5b4634, k: 1 }, [0, 4, i * 8 - 36]))),
  dermagaKayu: () => gabung(...Array.from({ length: 5 }, (_, i) => BENDA.jembatan().translate(0, 0, -i * 10.4))),
  /** Rel tambang di atas tiang kayu, sepanjang satu petak. */
  rel: () => gabung(...[-0.9, 0.9].map((x) => bagian(kotak(0.16, 0.24, PETAK), { w: 0xb0785a, k: 0.45, l: 0.9 }, [x, 0.3, 0])), ...Array.from({ length: 27 }, (_, i) => bagian(kotak(3.1, 0.18, 0.55), { w: i % 3 ? 0x5a3f2a : 0x6d4c32, k: 1 }, [0, 0.08, i * 3 - 39])),
    ...Array.from({ length: 8 }, (_, i) => i * 10 - 35).flatMap((z) => [...[-1, 1].map((x) => bagian(kotak(0.36, 6.4, 0.36), { w: 0x4c3524, k: 1 }, [x * 1.35, -3.1, z], [0, 0, x * 0.1])), bagian(kotak(3.4, 0.36, 0.5), { w: 0x5a3f2a, k: 1 }, [0, -0.2, z]), bagian(kotak(0.2, 4.6, 0.2), { w: 0x5a3f2a, k: 1 }, [0, -2.6, z], [0, 0, 0.6])])),
  lori: () => gabung(...[-1.75, 1.75].map((x) => bagian(kotak(0.14, 1.3, 3), KARAT, [x * 0.72, 1.35, 0], [0, 0, x * -0.12])), ...[-1.5, 1.5].map((z) => bagian(kotak(2.5, 1.3, 0.14), KARAT, [0, 1.35, z])), bagian(kotak(2.2, 0.16, 3), BESI, [0, 0.8, 0]), ...[-0.9, 0.9].flatMap((x) => [-0.9, 0.9].map((z) => bagian(tabung(0.36, 0.36, 0.2, 10), BESI, [x, 0.5, z], [0, 0, Math.PI / 2]))),
    ...[[-0.5, 0.5, 0.7], [0.5, -0.4, 0.8], [0, 0.9, 0.6], [0.1, 0, 0.9], [-0.4, -0.9, 0.6]].map(([x, z, u]) => bagian(new THREE.IcosahedronGeometry(u!, 0), { w: 0xb5683a, k: 1 }, [x!, 1.85, z!]))),
  /** Jembatan rangka baja yang membentang jauh di atas jalur terbang. */
  jembatanBaja: () => gabung(...[-1.6, 1.6].flatMap((z) => [bagian(kotak(84, 0.5, 0.5), KARAT, [0, 0, z]), bagian(kotak(84, 0.4, 0.4), KARAT, [0, 4.2, z]), ...Array.from({ length: 14 }, (_, i) => bagian(kotak(0.24, 7.2, 0.24), i % 2 ? BESI : KARAT, [i * 6 - 39, 2.1, z], [0, 0, i % 2 ? 0.94 : -0.94]))]), bagian(kotak(84, 0.2, 3.4), { w: 0x5a4630, k: 1 }, [0, 0.3, 0]),
    ...Array.from({ length: 7 }, (_, i) => i * 9 - 27).flatMap((x, i) => [bagian(tabung(0.04, 0.04, 1.8 + i % 3, 4), BESI, [x, -1 - (i % 3) / 2, 0]), bagian(new THREE.SphereGeometry(0.42, 10, 8), nyala(0xffb45a, 5), [x, -2.2 - (i % 3), 0], [0, 0, 0], 1, true)])),
  /** Dua pipa sejajar sepanjang petak, dengan sambungan yang bocor. */
  pipaDinding: () => gabung(bagian(tabung(0.95, 0.95, PETAK, 14), { w: 0x8a5a38, k: 0.8, l: 0.6 }, [0, 0, 0], [Math.PI / 2, 0, 0], 1, true), bagian(tabung(0.5, 0.5, PETAK, 10), LOGAM, [0.3, 1.7, 0], [Math.PI / 2, 0, 0], 1, true), ...Array.from({ length: 8 }, (_, i) => i * 10 - 35).flatMap((z, i) => [bagian(tabung(1.25, 1.25, 0.6, 14), BESI, [0, 0, z], [Math.PI / 2, 0, 0]), bagian(kotak(0.4, 9, 0.4), BESI, [0.2, -4.6, z]), ...(i % 3 === 1 ? [bagian(cincin(0.6, 0.1, 14, 5), { w: 0xc8332b, k: 0.5, l: 0.4 }, [-0.9, 0.7, z + 2], [0, Math.PI / 2, 0], 1, true), bagian(kotak(1.98, 1.98, 2.4), { w: 0xd6a63a, k: 0.8 }, [0, 0, z + 5], [0, 0, 0.78])] : [])])),
  lampuTambang: () => gabung(bagian(kotak(0.3, 8.5, 0.3), { w: 0x4c3524, k: 1 }, [0, 4, 0]), bagian(kotak(2.2, 0.24, 0.24), { w: 0x4c3524, k: 1 }, [-0.9, 8, 0]), bagian(kotak(0.2, 1.8, 0.2), { w: 0x4c3524, k: 1 }, [-0.6, 7.3, 0], [0, 0, -0.8]), bagian(tabung(0.12, 0.62, 0.5, 10), BESI, [-1.8, 7.5, 0]), bagian(new THREE.SphereGeometry(0.42, 10, 8), nyala(0xffa94a, 7), [-1.8, 7.1, 0], [0, 0, 0], 1, true)),
  cerobong: () => gabung(bagian(tabung(1.25, 1.9, 22, 14), { w: 0x7a4630, k: 0.95 }, [0, 10, 0], [0, 0, 0], 1, true), ...[4, 11, 18].map((y) => bagian(tabung(1.9 - y * 0.03, 1.94 - y * 0.03, 0.5, 14), BESI, [0, y, 0])), bagian(tabung(1.5, 1.3, 1, 14), BESI, [0, 21, 0]), bagian(kotak(5, 5, 5), KARAT, [2.6, 1, 0]), bagian(kotak(1.6, 1.2, 0.2), nyala(0xff8a3a, 2.4), [2.6, 1.6, 2.5])),
  /** Umbul-umbul: kain panjang di batang bambu yang melengkung. Warnanya dari warna tiap benda. */
  umbul: () => gabung(...Array.from({ length: 7 }, (_, i) => bagian(tabung(0.07 - i * 0.007, 0.08 - i * 0.007, 1.75, 5), { w: 0xd9c98a, k: 0.9 }, [i * i * 0.045, 0.8 + i * 1.6, 0], [0, 0, -0.055 * i])), ...([[2.3, 8.9, 0xffffff, 0], [2.6, 3.3, 0xf6ead0, 0.03], [7.6, 8.1, 0xf6ead0, 0.03]] as const).map(([a, b, w, t]) => {
    // sisi dalam mengikuti lengkung batang, sisi luar makin sempit ke atas dan ujung bawahnya runcing
    const y = Array.from({ length: 7 }, (_, i) => a + (b - a) * i / 6), x = (v: number) => ((v - 0.8) / 1.6) ** 2 * 0.045;
    return bagian(papan([...y.map((v) => [x(v) + 0.04, v] as const), ...y.reverse().map((v) => [x(v) + 1.75 - v * 0.12 + Math.sin(v * 1.9) * 0.06, v - (v === a && !t ? 0.7 : 0)] as const)], 0.05 + t), { w, k: 1, n: 0.12 }, [0, 0, 0], [-Math.PI / 2, 0, 0], 1, true);
  })),
  ...HIASAN_MARS,
};
type IdHias = IdBenda | keyof typeof LOKAL;
type DefHias = HiasUmum<IdHias>;
const KAIN = [0xe8402e, 0xf4b52a, 0x2f9a78, 0x3a78c8, 0xf0e0c0];
const CAT = [0xffffff, 0xf2d9b8, 0xe0b79a, 0xcfe0d8, 0xf0cfa0, 0xd8b0a0, 0xbfcfe0], DAUN = [0xffffff, 0xe6f2c8, 0xcfe0b8, 0xfff0c0, 0xb8d8b0];
const HIAS: Partial<Record<IdTempat, DefHias>> = {
  laut: { bahan: { mercusuar: [1, 'kayu'], palem: [40, 'daun'], semak: [60, 'daun'], perahu: [3, 'kayu'], bagan: [2, 'kayu'], orang: [3, 'kayu'], orangTopi: [3, 'kayu'], bongkah: [14, 'batu'] },
    isi: (a, t, n, h) => {
      for (let i = 0; i < 90 * n; i++) { const x = sisi(a, 32, 180), s = a() * PETAK, y = h(x, s); if (y > -8) t(a() < 0.4 && y < 16 ? 'palem' : 'semak', x, y - 0.5, s, 0.7 + a() * 0.8, a() * 6, pilih(a, DAUN)); }
      if (a() < 0.75) { const x = sisi(a, 23, 60), s = a() * PETAK, r = a() * 6; if (h(x, s) < -16) { t('perahu', x, -12, s, 1.3, r); t(a() < 0.5 ? 'orangTopi' : 'orang', x, -10.8, s, 1.25, a() * 1.4 - 0.7); } }
      if (a() < 0.4) { const x = sisi(a, 30, 80), s = a() * PETAK; if (h(x, s) < -18) { t('bagan', x, -13, s, 1.5, a() * 6); t('orang', x - 2.5, -5.3, s, 1.4, 0); } }
      for (let i = 0; i < 6; i++) { const x = sisi(a, 24, 70), s = a() * PETAK; t('bongkah', x, -13, s, 0.6 + a() * 1.6, a() * 6, 0x8f8a7c); }
      if (a() < 0.22) { const x = sisi(a, 34, 52), s = a() * PETAK; if (h(x, s) < -14) t('mercusuar', x, -13, s, 0.8); }
    } },
  awan: { bahan: { pelampung: [3, 'kayu'] }, isi: (a, t) => { if (a() < 0.7) t('pelampung', sisi(a, 24, 80), -8 + a() * 26, a() * PETAK, 1 + a(), a() * 6); } },
  orbit: { bahan: { satelit: [3, 'logam'], modul: [2, 'logam'], bongkah: [16, 'batu'] },
    isi: (a, t, n) => {
      const luar = (): [number, number] => { const u = a() * Math.PI * 2, r = 30 + a() * 70; return [Math.cos(u) * r * 1.2, Math.sin(u) * r * 0.75 + 2]; };
      for (let i = 0; i < 1 + n; i++) { const [x, y] = luar(); t('satelit', x, y, a() * PETAK, 1.2 + a() * 1.2, a() * 6, 0xffffff, a() * 6, a() * 6); }
      if (a() < 0.45) { const [x, y] = luar(); t('modul', x * 1.3, y * 1.3, a() * PETAK, 1.8 + a() * 2, a() * 6, 0xffffff, a() * 2); }
      for (let i = 0; i < 9 * n; i++) { const [x, y] = luar(); t('bongkah', x, y, a() * PETAK, 0.2 + a() ** 3 * 2.4, a() * 6, 0x6d6a68, a() * 6); }
    } },
  hutan: { bahan: { pohon: [110, 'daun'], pinus: [90, 'daun'], semak: [90, 'daun'], bongkah: [16, 'batu'], tabungHijau: [2, 'kayu'] },
    isi: (a, t, n, h) => {
      for (let i = 0; i < 100 * n; i++) { const x = sisi(a, 23, 190), s = a() * PETAK; t(fbm(x * 0.02, s * 0.02 + 50, 2) > 0.52 ? 'pinus' : 'pohon', x, h(x, s) - 0.8, s, 0.8 + a() * 0.9, a() * 6, pilih(a, DAUN)); }
      for (let i = 0; i < 70 * n; i++) { const x = sisi(a, 0, 70), s = a() * PETAK; t('semak', x, h(x, s) - 0.4, s, (Math.abs(x) < 20 ? 0.45 : 0.8) + a() * 0.5, a() * 6, pilih(a, DAUN)); }
      for (let i = 0; i < 9; i++) { const x = sisi(a, 0, 60), s = a() * PETAK; t('bongkah', x, h(x, s), s, 0.4 + a() * 0.9, a() * 6, 0x77806a); }
      if (a() < 0.4) { const x = sisi(a, 22, 30), s = a() * PETAK; t('tabungHijau', x, h(x, s) - 0.6, s, 1.1, 0, 0xffffff, 0.3, a() - 0.5); }
    } },
  ngarai: { bahan: { rel: [1, 'karat'], lori: [5, 'karat'], jembatanBaja: [1, 'lampu'], pipaDinding: [1, 'karat'], lampuTambang: [9, 'lampu'], cerobong: [2, 'lampu'], derek: [3, 'lampu'], bongkah: [30, 'batu'], tabungHijau: [3, 'kayu'], modul: [1, 'karat'] },
    isi: (a, t, n, h, ke) => {
      t('rel', -18.5, -12.4, PETAK / 2); t('pipaDinding', 21.5, -8.6, PETAK / 2);
      if (a() < 0.7) { const s = 6 + a() * 50; for (let i = 0; i < 2 + a() * 3; i++) t('lori', -18.5, -12, s + i * 3.6); }
      if (ke % 2) t('jembatanBaja', 0, 27 + a() * 4, 20 + a() * 40, 1, (a() - 0.5) * 0.3);
      for (let i = 0; i < 4; i++) for (const k of [-1, 1]) { const x = k * (k < 0 ? 22 : 19), s = 5 + i * 20 + (k > 0 ? 10 : 0); t('lampuTambang', x, h(x, s) - 0.3, s, 1, k > 0 ? 0 : Math.PI); }
      if (a() < 0.6) { const x = sisi(a, 27, 30), s = a() * PETAK; t('cerobong', x, h(x, s) - 1.5, s, 1, x > 0 ? Math.PI : 0); }
      for (const k of [-1, 1]) if (a() < 0.55) { const x = k * (24 + a() * 3), s = a() * PETAK; t('derek', x, h(x, s), s, 0.9, k > 0 ? 0 : Math.PI); }
      for (let i = 0; i < 20 * n; i++) { const x = sisi(a, 0, 60), s = a() * PETAK; t('bongkah', x, h(x, s) - 0.3, s, 0.4 + a() * (Math.abs(x) > 22 ? 2 : 0.6), a() * 6, pilih(a, [0xb0683f, 0x8c4a2c, 0xc98c5c])); }
      if (a() < 0.4) { const x = sisi(a, 20, 26), s = a() * PETAK; t('tabungHijau', x, h(x, s) - 0.3, s, 1, 0, 0xffffff, a() * 0.4, a() * 0.4); }
      if (a() < 0.25) { const x = sisi(a, 24, 30), s = a() * PETAK; t('modul', x, h(x, s) + 1, s, 0.8, a() * 6, 0xffffff, 0.2); }
    } },
  kawah: { bahan: { pipaDinding: [1, 'karat'], cerobong: [2, 'lampu'], lampuTambang: [5, 'lampu'], bongkah: [30, 'batu'], derek: [2, 'lampu'], tabungHijau: [6, 'kayu'] },
    isi: (a, t, n, h) => {
      t('pipaDinding', -21, -8.4, PETAK / 2, 1, Math.PI);
      if (a() < 0.7) { const x = sisi(a, 25, 28), s = a() * PETAK; t('cerobong', x, h(x, s) - 1.5, s, 0.9, x > 0 ? Math.PI : 0); }
      for (let i = 0; i < 4; i++) { const s = 8 + i * 20; t('lampuTambang', 19.5, h(19.5, s) - 0.3, s); }
      for (let i = 0; i < 20 * n; i++) { const x = sisi(a, 8, 60), s = a() * PETAK; t('bongkah', x, h(x, s) - 0.4, s, 0.5 + a() * 2, a() * 6, 0x3a2f2c); }
      if (a() < 0.5) { const x = sisi(a, 22, 26), s = a() * PETAK; t('derek', x, h(x, s), s, 0.9, x > 0 ? 0 : Math.PI); }
      for (let i = 0; i < 3; i++) if (a() < 0.7) { const x = sisi(a, 21, 27), s = a() * PETAK; t('tabungHijau', x, h(x, s) - 0.2, s, 1.1); }
    } },
  bulan: { bahan: { bongkah: [40, 'batu'], antena: [1, 'logam'], modul: [1, 'logam'] },
    isi: (a, t, n, h) => {
      for (let i = 0; i < 28 * n; i++) { const x = sisi(a, 0, 90), s = a() * PETAK; t('bongkah', x, h(x, s), s, 0.2 + a() ** 2 * (Math.abs(x) > 22 ? 2.6 : 0.6), a() * 6, 0x8f8f92); }
      if (a() < 0.3) { const x = sisi(a, 25, 50), s = a() * PETAK; t('antena', x, h(x, s) - 0.5, s, 1.2, a() * 6); }
      if (a() < 0.14) { const x = sisi(a, 30, 50), s = a() * PETAK; t('modul', x, h(x, s) + 1.6, s, 1, a() * 6); }
    } },
  dermaga: { bahan: { rumah: [60, 'rumah'], pohon: [80, 'daun'], palem: [24, 'daun'], mercusuar: [1, 'kayu'], perahu: [3, 'kayu'], dermagaKayu: [1, 'kayu'], umbul: [6, 'kain'], orang: [2, 'kayu'], orangTopi: [2, 'kayu'] },
    isi: (a, t, n, h, ke) => {
      for (let i = 0; i < 130 * n; i++) { const x = sisi(a, 60, 330), s = a() * PETAK, y = h(x, s); if (y > -10) t(a() < 0.36 && y < 34 ? 'rumah' : a() < 0.2 ? 'palem' : 'pohon', x, y - 0.6, s, 0.75 + a() * 0.5, a() * 6, pilih(a, CAT)); }
      if (ke === 2) t('mercusuar', -62, -12, 30, 1.5, 0);
      if (ke === 0) { t('dermagaKayu', 9.5, -10.6, 6, 1, 0); t('orangTopi', 8.6, -10.3, 12, 1, 2.6); t('orang', 10.2, -10.3, 13.4, 1, -2.4); for (let i = 0; i < 5; i++) t('umbul', 12.1, -10.5, 8 + i * 9, 0.85, 0.3, KAIN[i]!); }
      if (ke < 5) for (let i = 0; i < 2; i++) t('perahu', sisi(a, 14, 46), -12, 20 + a() * 60, 1.1, a() * 6);
    } },
  kota: { bahan: { rumah: [44, 'rumah'], gedung: [14, 'rumah'], lampion: [5, 'kain'], umbul: [16, 'kain'], perahu: [3, 'kayu'], palem: [8, 'daun'], pohon: [30, 'daun'], orang: [14, 'kayu'], orangTopi: [14, 'kayu'], orangLain: [14, 'kayu'], tanggul: [2, 'batu'], mercusuar: [1, 'kayu'] },
    isi: (a, t, n, h, ke) => {
      for (const x of [-24.6, 24.6]) t('tanggul', x, -13, PETAK / 2);
      for (const k of [-1, 1]) {
        for (let s = 4; s < PETAK; s += 10) if (a() < 0.9) t('rumah', k * (33 + a() * 2), -10.4, s, 0.95 + a() * 0.25, k * -Math.PI / 2, pilih(a, CAT));
        for (let s = 5; s < PETAK; s += 13) t(a() < 0.45 ? 'gedung' : 'rumah', k * (47 + a() * 4), -10.4, s, 0.9 + a() * 0.55, k * -Math.PI / 2, pilih(a, CAT));
        for (let s = 7; s < PETAK; s += 20) t('gedung', k * (66 + a() * 12), -10.4, s, 1 + a() * 0.6, a() * 0.4, pilih(a, CAT));
        for (let i = 0; i < 9 * n; i++) { const o = pilih(a, ['orang', 'orangTopi', 'orangLain'] as const); t(o, k * (26 + a() * 2.4), -10.4, a() * PETAK, 1.25, k * -Math.PI / 2 + a() - 0.5); }
        for (let s = 5; s < PETAK; s += 12) t('umbul', k * 25.6, -10.2, s, 1.05, k > 0 ? Math.PI : 0, pilih(a, KAIN));
        if (a() < 0.8) t('palem', k * 27.4, -10.4, a() * PETAK, 0.9, a() * 6);
      }
      for (let i = 0; i < 36 * n; i++) { const x = sisi(a, 110, 300), s = a() * PETAK; t(a() < 0.6 ? 'rumah' : 'pohon', x, h(x, s) - 0.6, s, 0.8 + a() * 0.6, a() * 6, pilih(a, CAT)); }
      for (let i = 0; i < 4; i++) t('lampion', 0, 15 + (i % 2) * 3.2, 9 + i * 20 + a() * 4, 1 + (i % 2) * 0.05);
      if (a() < 0.8) t('perahu', (a() < 0.5 ? -1 : 1) * (14 + a() * 6), -12, a() * PETAK, 1.1, a() - 0.5);
      if (ke % 9 === 5) t('mercusuar', 92, -11, 40, 2);
    } },
  ...HIAS_MARS,
};
const BAHAN_HIAS: Record<Exclude<BahanHias, 'tirai'>, OpsiBahan> = {
  daun: { tekstur: 'tanah', skala: 0.22, logam: 0, kalikan: true, lekuk: 1.6, goyang: 0.5 }, batu: { tekstur: 'batu', skala: 0.14, logam: 0, kalikan: true, lekuk: 1.4 }, logam: { tekstur: 'logam', skala: 0.16 },
  karat: { tekstur: 'karat', skala: 0.12 }, rumah: { tekstur: 'tembok', skala: 0.12, logam: 0, kalikan: true, jendela: true, ikut: 0.7 }, kayu: { tekstur: 'polos', skala: 0.3 },
  /** Lampu yang berdenyut mengikuti lagu. */ lampu: { tekstur: 'karat', skala: 0.12, ikut: 0.75 }, kain: { tekstur: 'polos', skala: 0.3, logam: 0, kalikan: true, goyang: 2, ikut: 0.5 },
};

/** PlaneGeometry berdiri tegak; kalau direbahkan ke -z, urutan sudutnya harus dibalik supaya menghadap ke atas. */
function rebah(nx: number, nz: number) { const g = new THREE.PlaneGeometry(1, 1, nx, nz), i = g.index!; for (let k = 0; k < i.count; k += 3) { const a = i.getX(k); i.setX(k, i.getX(k + 1)); i.setX(k + 1, a); } return g; }

interface Petak { ke: number; g: THREE.Group; medan: THREE.Mesh | null; hias: Map<string, THREE.InstancedMesh>; /** Tempat uap keluar: x, tinggi, dan jarak dari awal perjalanan. */ uap: [number, number, number][]; gerak: { m: THREE.InstancedMesh; i: number; s: number; asal: GerakHias; f: (o: GerakHias) => void }[] }
const m4 = new THREE.Matrix4(), v = new THREE.Vector3(), e3 = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(), sk = new THREE.Vector3(), warna = new THREE.Color();

export class Pemandangan {
  readonly grup = new THREE.Group();
  readonly #pabrik: PabrikBahan; readonly #tekstur: () => Record<JenisTekstur, Tekstur>;
  readonly #bahan = new Map<string, THREE.Material>(); readonly #geo = new Map<string, THREE.BufferGeometry>();
  #petak: Petak[] = []; #id: IdTempat = 'dermaga'; #detail = 2; #lorong: THREE.InstancedMesh[] = []; #siluet: THREE.InstancedMesh | null = null; #suasana!: Suasana; #raksasa: { o: Raksasa; m: THREE.Mesh; samar: { value: THREE.Vector2 } }[] = []; #tirai: THREE.ShaderMaterial | null = null; readonly #gerak: GerakHias = { x: 0, y: 0, z: 0, w: 0, rx: 0, ry: 0, rz: 0, skala: 1 };
  #air: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> | null = null;
  constructor(pabrik: PabrikBahan, tekstur: () => Record<JenisTekstur, Tekstur>) { this.#pabrik = pabrik; this.#tekstur = tekstur; }

  #ambilBahan(kunci: string, o: OpsiBahan) { let b = this.#bahan.get(kunci); if (!b) this.#bahan.set(kunci, b = this.#pabrik.buat({ samar: 'ujung', ...o })); return b; }
  /** Bahan hiasan menurut namanya. Yang tembus pandang punya program sendiri. */
  #bahanHias(b: BahanHias) { return b === 'tirai' ? this.#tirai ??= bahanTirai(this.#tekstur().air.warna) : this.#ambilBahan(b, BAHAN_HIAS[b]); }
  #ambilGeo(id: string) {
    let g = this.#geo.get(id);
    if (!g) { g = id in LOKAL ? LOKAL[id as keyof typeof LOKAL]() : BENDA[id as IdBenda](); g.computeBoundingSphere(); this.#geo.set(id, g); }
    return g;
  }
  #bersihkan() {
    for (const p of this.#petak) { p.medan?.geometry.dispose(); for (const h of p.hias.values()) h.dispose(); }
    for (const l of this.#lorong) l.dispose(); this.#siluet?.dispose(); this.#air?.geometry.dispose(); this.#air?.material.dispose();
    this.grup.clear(); this.#petak = []; this.#lorong = []; this.#raksasa = []; this.#siluet = this.#air = null;
  }

  atur(id: IdTempat, detail: number, s: Suasana) {
    this.#bersihkan();
    this.#id = id; this.#detail = detail; this.#suasana = s;
    const banyak = [6, 8, 10, 13][detail]!, ujung = s.lorong ? 325 : banyak * PETAK - 130;
    bersama.uUjung.value.set(ujung, ujung - (s.lorong ? 90 : 170));
    if (s.medan || HIAS[id]) for (let i = 0; i < banyak; i++) this.#petak.push(this.#petakBaru());
    if (s.lorong) {
      const mars = typeof s.lorong === 'string', geo = this.#geo.get('lorong') ?? lorong(); if (!mars) this.#geo.set('lorong', geo);
      const bahan = mars ? this.#ambilBahan('lorongMars', { tekstur: 'tembok', skala: 0.09, lekuk: 0.55 }) : this.#ambilBahan('lorong', { tekstur: 'logam', skala: 0.09, lekuk: 1.2, ikut: 0.8 });
      const pasang = (g: THREE.BufferGeometry, n: number) => { const m = new THREE.InstancedMesh(g, bahan, n); m.frustumCulled = false; m.receiveShadow = true; this.grup.add(m); if (mars) m.setColorAt(0, warna.set(0xffffff)); return m; };
      this.#lorong = (mars ? LORONG[s.lorong as keyof typeof LORONG].map((k) => this.#ambilGeo(k)) : [geo]).map((g) => pasang(g, 9)); if (mars) this.#siluet = pasang(this.#ambilGeo('siluetLorong'), 1);
    }
    if (s.air) this.#buatAir(s.air);
    this.#raksasa = [s.raksasa ?? []].flat().map((o: Raksasa) => {
      const tirai = o.bahan === 'tirai' ? this.#bahanHias('tirai') as THREE.ShaderMaterial : null, pbr = tirai ? null : this.#ambilBahan(`raksasa-${o.benda}`, { tekstur: 'logam', skala: 0.5, samar: false, ...o.bahan as OpsiBahan });
      const m = new THREE.Mesh(this.#ambilGeo(o.benda), tirai ?? pbr!); m.frustumCulled = false; m.rotation.set(...o.putar); this.grup.add(m); return { o, m, samar: (tirai?.uniforms.uSamar ?? pbr!.userData.samar) as { value: THREE.Vector2 } };
    });
    this.maju(0);
  }
  #petakBaru(): Petak {
    const g = new THREE.Group(), id = this.#id, def = this.#suasana.medan, hias = new Map<string, THREE.InstancedMesh>();
    let medan: THREE.Mesh | null = null;
    if (def) {
      const nx = [36, 56, 84, 112][this.#detail]!, nz = [8, 14, 22, 30][this.#detail]!, geo = rebah(nx, nz);
      geo.deleteAttribute('uv');
      const n = geo.attributes.position!.count, mat = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) mat[i * 3] = 1;
      geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute('aMat', new THREE.BufferAttribute(mat, 3));
      medan = new THREE.Mesh(geo, this.#ambilBahan(`medan-${def}`, MEDAN[def].bahan));
      medan.userData = { nx, nz }; medan.receiveShadow = true; medan.castShadow = def === 'ngarai' || def === 'kawah'; g.add(medan);
    }
    for (const [k, [maks, b]] of Object.entries(HIAS[id]?.bahan ?? {})) {
      const m = new THREE.InstancedMesh(this.#ambilGeo(k), this.#bahanHias(b), Math.ceil(maks * (this.#detail === 3 ? 1.5 : 1)));
      m.setColorAt(0, warna.set(0xffffff)); m.castShadow = m.receiveShadow = b !== 'tirai'; hias.set(k, m); g.add(m);
    }
    this.grup.add(g);
    return { ke: NaN, g, medan, hias, uap: [], gerak: [] };
  }

  #isi(p: Petak, nomor: number) {
    p.ke = nomor; const ke = nomor + (this.#suasana.mulai ?? 0);
    const id = this.#id, def = this.#suasana.medan, s0 = ke * PETAK, md = def ? MEDAN[def] : null;
    if (p.medan && md) {
      const { nx, nz } = p.medan.userData as { nx: number; nz: number }, a = p.medan.geometry.attributes, pos = a.position!, nor = a.normal!, col = a.color!;
      const X = (i: number) => { const u = i / nx * 2 - 1, k = Math.abs(u); return Math.sign(u) * md.lebar * (0.2 * k + 0.8 * k ** 2.6); }, dz = PETAK / nz;
      const h = new Float32Array((nx + 3) * (nz + 3));
      for (let j = -1; j <= nz + 1; j++) for (let i = -1; i <= nx + 1; i++) h[(j + 1) * (nx + 3) + i + 1] = md.tinggi(X(i), s0 + j * dz);
      for (let j = 0, k = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, k++) {
        const t = (j + 1) * (nx + 3) + i + 1, x = X(i), y = h[t]!, s = s0 + j * dz;
        v.set(-(h[t + 1]! - h[t - 1]!) / (X(i + 1) - X(i - 1)), 1, (h[t + nx + 3]! - h[t - nx - 3]!) / (2 * dz)).normalize();
        pos.setXYZ(k, x, y, -j * dz); nor.setXYZ(k, v.x, v.y, v.z);
        md.warna(warna, x, y, s, v.y); col.setXYZ(k, warna.r, warna.g, warna.b);
      }
      pos.needsUpdate = nor.needsUpdate = col.needsUpdate = true;
      p.medan.geometry.computeBoundingSphere();
    }
    const hias = HIAS[id];
    if (!hias) return;
    const n = new Map<string, number>(), acak = buatAcak(ke * 7919 + 13); p.uap = []; p.gerak = [];
    hias.isi(acak, (k, x, y, s, skala = 1, ry = 0, w = 0xffffff, rx = 0, rz = 0) => {
      const m = p.hias.get(k)!, i = n.get(k) ?? 0;
      if (i >= m.instanceMatrix.count) return;
      m.setMatrixAt(i, m4.compose(v.set(x, y, -s), q.setFromEuler(e.set(rx, ry, rz)), sk.setScalar(skala)));
      m.setColorAt(i, warna.set(w)); n.set(k, i + 1);
      const f = hias.gerak?.[k]; if (f) p.gerak.push({ m, i, s, asal: { x, y, z: 0, w: 0, rx, ry, rz, skala }, f });
      if (k === 'cerobong') p.uap.push([x, y + 22 * skala, s0 + s]); else if (k === 'pipaDinding') for (const o of [-20, 10]) p.uap.push([x - Math.sign(x) * 0.8, y + 0.9, s0 + s + o]);
    }, [0.35, 0.65, 1, 1.45][this.#detail]!, md ? (x, s) => md.tinggi(x, s0 + s) : () => 0, ke, this.#suasana.ragam ?? 0);
    for (const [k, m] of p.hias) { m.count = n.get(k) ?? 0; m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; m.instanceColor!.needsUpdate = true; if (m.count) m.computeBoundingSphere(); }
  }

  /** Lubang uap yang sedang terlihat di dekat kapal. */
  *uap(tempuh: number): Generator<readonly [x: number, y: number, z: number]> { for (const p of this.#petak) for (const [x, y, s] of p.uap) if (s - tempuh > 4 && s - tempuh < 190) yield [x, y, s - tempuh]; }

  /** Geser semua petak sejauh perjalanan. Petak yang sudah lewat dibuat ulang di ujung depan. `bagian` kemajuan stage 0 sampai 1, `putar` arah langit dilihat dari kapal. */
  maju(tempuh: number, bagian = 0, putar?: THREE.Matrix4) {
    for (const { o, m, samar } of this.#raksasa) { // menempel di langit, jadi lengkung jalan di jarak itu ditiadakan
      const jarak = campur(o.jarak, o.hampir ?? o.jarak, bagian); v.set(...o.dari).lerp(e3.set(...o.ke), bagian).normalize().multiplyScalar(jarak); e3.copy(v); if (putar) v.applyMatrix4(putar);
      const [x, y] = geserJalan(-v.z), besar = 1 + ((o.tumbuh ?? 1) - 1) * bagian; m.position.set(v.x - x, v.y - y, v.z); if (o.hampir) m.position.lerp(e3, mulus(700, 300, jarak)); // yang didatangi pelan-pelan turun dari langit ke ujung jalan
     
      if (typeof o.skala === 'number') m.scale.setScalar(o.skala * besar); else m.scale.set(...o.skala).multiplyScalar(besar);
      if (o.tampak) { const p = Math.max(0, Math.min(1, (bagian - o.tampak[0]) / (o.tampak[1] - o.tampak[0]))); m.visible = p > 0; samar.value.set(p * 1e6 + 1e4, (p - 1) * 1e6 + 1e4); }
    }
    const awal = Math.floor((tempuh - 50) / PETAK), n = this.#petak.length;
    for (let i = 0; i < n; i++) {
      const ke = awal + i, p = this.#petak[((ke % n) + n) % n]!;
      if (p.ke !== ke) this.#isi(p, ke);
      p.g.position.z = -(ke * PETAK - tempuh);
      const regu = p.hias.get('prajurit'); if (regu) { const k = bersama.uDenyut.value.y; regu.geometry = this.#ambilGeo(Math.floor(k) % 2 ? 'prajuritLangkah' : 'prajurit'); regu.position.y = 0.4 * Math.sin((k - Math.floor(k)) * Math.PI); } // ganti kaki tiap ketukan
      for (const { m, i, s, asal, f } of p.gerak) {
        const o = Object.assign(this.#gerak, asal); o.z = ke * PETAK + s - tempuh; o.w = bersama.uWaktu.value; f(o);
        m.setMatrixAt(i, m4.compose(v.set(o.x, o.y, -s), q.setFromEuler(e.set(o.rx, o.ry, o.rz)), sk.setScalar(o.skala))); m.instanceMatrix.needsUpdate = true;
      }
    }
    if (this.#lorong.length) {
      const geser = tempuh % 40, blok = Math.floor(tempuh / 40), mars = typeof this.#suasana.lorong === 'string', [denyut, ketuk] = bersama.uDenyut.value, L = this.#lorong; for (const m of L) m.count = 0;
      for (let i = 0; i < 9; i++) {
        const z = 20 + geser - i * 40, [no, balik] = mars ? pilihPotong(blok + i, L.length) : [0, (blok + i) % 2 > 0], m = L[no]!, k = m.count++;
        m.setMatrixAt(k, (mars ? m4.makeRotationY(balik ? Math.PI : 0) : m4.makeScale(balik ? -1 : 1, 1, 1)).setPosition(0, 0, z));
        if (mars) m.setColorAt(k, warna.set(0xffe4c4).multiplyScalar(lampuPetak(blok + i, ketuk, denyut, this.#suasana.ragam ?? 0)));
      }
      for (const m of L) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
      const o = this.#siluet, q = o && siluet(tempuh, ketuk); if (o) o.visible = !!q;
      if (o && q) { o.setMatrixAt(0, m4.makeTranslation(q[0], -13, -q[1])); o.setColorAt(0, warna.set(0xffe4c4).multiplyScalar(q[2])); o.instanceMatrix.needsUpdate = o.instanceColor!.needsUpdate = true; }
    }
  }
  /** Air memakai gambar yang bisa diganti saat kualitas tekstur berubah. */
  perbaruiTekstur() { if (this.#tirai) this.#tirai.uniforms.tDerau!.value = this.#tekstur().air.warna; if (this.#air) { const t = this.#tekstur().air; this.#air.material.uniforms.tArah!.value = t.arah; this.#air.material.uniforms.tWarna!.value = t.warna; } }

  #buatAir(a: NonNullable<Suasana['air']>) {
    const nx = [40, 70, 110, 150][this.#detail]!, nz = [60, 100, 160, 220][this.#detail]!, g = rebah(nx, nz), p = g.attributes.position!;
    for (let j = 0, k = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, k++) { const u = i / nx * 2 - 1, w = j / nz; p.setXYZ(k, Math.sign(u) * (Math.abs(u) * 110 + Math.abs(u) ** 4 * 1900), 0, 50 - 330 * w - 2200 * w ** 5); }
    const t = this.#tekstur().air;
    this.#air = new THREE.Mesh(g, bahanSendiri({
      uniforms: { tArah: { value: t.arah }, tWarna: { value: t.warna }, dalam: { value: new THREE.Color(a.dalam) }, dangkal: { value: new THREE.Color(a.dangkal) }, ombak: { value: a.ombak }, lampu: { value: a.lampu }, nyala: { value: a.nyala ?? 0 } },
      vertex: /* glsl */`uniform float uWaktu, uTempuh, ombak; varying vec3 vP; varying vec2 vQ; varying float vT;
        void main(){ vec3 p = position; vec2 g = geserJalan(-p.z); p.x -= g.x; float s = p.z - uTempuh, t = uWaktu, k = ombak * (1. - smoothstep(60., 420., -p.z)); vQ = vec2(p.x, s); // permukaannya sama di mana-mana, jadi cukup ombaknya yang ikut belok
          vT = (sin(p.x*.11 + t*.9 + s*.05)*.5 + sin(s*.17 - t*1.3 + p.x*.04)*.4 + sin(p.x*.23 - s*.21 + t*1.7)*.25 + sin(p.x*.41 + s*.37 - t*2.3)*.12) * k;
          vP = vec3(position.x, -12.2 + vT + g.y, p.z); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`,
      fragment: /* glsl */`uniform sampler2D tArah, tWarna; uniform vec3 dalam, dangkal; uniform float uWaktu, uTempuh, ombak, lampu, nyala; varying vec3 vP; varying vec2 vQ; varying float vT;
        void main(){
          vec2 q = vQ; float t = uWaktu, d = length(vP - cameraPosition), p = exp(-d*.0045);
          vec2 n1 = texture2D(tArah, q*.0125 + vec2(t*.006, t*.011)).rg - .5, n2 = texture2D(tArah, vec2(q.y,-q.x)*.031 + vec2(-t*.013, t*.008)).rg - .5, n3 = texture2D(tArah, q*.09 + vec2(t*.02,-t*.016)).rg - .5;
          vec2 m = (n1*.42 + n2*.36*mix(.35,1.,p) + n3*.3*p*p) * mix(.5, .85, ombak); vec3 n = normalize(vec3(m.x, 1., m.y)), v = normalize(cameraPosition - vP);
          float f = .02 + .98*pow(1. - max(dot(n,v), 0.), 5.); vec3 r = reflect(-v, n); r.y = abs(r.y) + .01;
          vec3 langit = textureLod(uLangit, langitKini(normalize(r)), mix(3.5, 1.5, p)).rgb, atas = textureLod(uLangit, vec2(.5, .9), 6.).rgb;
          float hadap = max(dot(r, uSurya), 0.);
          float tinggi = texture2D(tWarna, q*.031 + vec2(-t*.013, t*.008)).r + vT*.35;
          vec3 badan = mix(dalam, dangkal, clamp(.18 + vT*.5 + (tinggi-.45)*.7, 0., 1.)) * (atas*1.7 + uSuryaWarna*.2*(.35 + .65*pow(max(dot(-v, uSurya),0.), 3.)));
          vec3 w = mix(badan, langit, f) + uSuryaWarna * (pow(hadap, 700.)*5. + pow(hadap, 90.)*.2) * smoothstep(-.02,.1,uSurya.y) * (lampu + nyala > .5 ? .22 : 1.);
          if(lampu > 0.){ // Pantulan jendela kota: sinar pantul ditembakkan ke deret rumah di kiri dan kanan.
            float jr = (sign(r.x)*30. - vP.x) / (abs(r.x) < .001 ? .001 : r.x); vec3 k = vP + r*jr; vec2 c = vec2((k.z - uTempuh)/2.4, k.y/2.2);
            float ada = step(k.y, 14.) * smoothstep(220., 40., d), h = acak1(vec3(floor(c), 4.)); w += mix(vec3(1.,.45,.13), vec3(1.,.72,.34), fract(h*9.)) * smoothstep(.5,.6,h) * ada * lampu * f * 5.;
            float g = acak1(vec3(floor((q.y + n1.x*20.)/13.), floor(q.x/9.), 2.)); w += vec3(1.,.5,.18) * step(.86, g) * pow(max(0., 1. - abs(fract(q.x/9.)-.5 + n2.x*1.6)*2.6), 3.) * lampu * .5 * p;
          }
          float buih = smoothstep(.74, 1.05, tinggi*.72 + vT*.42 + ombak*.08) * smoothstep(.45,.85, texture2D(tWarna, q*.11).r) * ombak; w = mix(w, (atas*1.6 + uSuryaWarna*.28), buih*.75) * uTerang;
          if(nyala > 0.) w += vec3(.05,.95,.8) * nyala * (buih*1.6 + .5*smoothstep(.62, .95, tinggi)*texture2D(tWarna, q*.23).r) * (.12 + .9*uDenyut.x) * p;
          gl_FragColor = vec4(beriKabut(w, vP), 1.); /*akhir*/
        }`,
    }));
    this.#air.frustumCulled = false; this.grup.add(this.#air);
  }
}
