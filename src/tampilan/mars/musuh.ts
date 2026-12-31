// Musuh Mars: bentuknya, dan cara menggambarnya tiap frame. Letak dan tingkahnya dihitung src/aturan/simulasi.ts.
import type * as THREE from 'three';
import { seragamTampak, tamengTurun } from '../../aturan/simulasi.ts';
import type { Dunia, Musuh } from '../../aturan/simulasi.ts';
import type { JenisMusuh } from '../../data/tipe.ts';
import type { OpsiBahan } from '../bahan.ts';
import { BESI, KULIT_MUSUH, LOGAM, PUTIH, bagian, bola, cincin, gabung, kerucut, kotak, nyala, tabung } from '../rakit.ts';

const PI = Math.PI, LOGAM_MUSUH: OpsiBahan = { tekstur: 'logam', skala: 0.32, lekuk: 0.9, isi: 0.3 };
export const BENDA_MUSUH = {
  tameng: () => gabung(bagian(kotak(1.1, 1.5, 0.9), KULIT_MUSUH), bagian(bola(0.3), nyala(0xffb040, 5), [0, 0.35, 0.5])),
  tamengPelat: () => gabung(bagian(kotak(2.2, 2.4, 0.2), LOGAM), bagian(cincin(0.7, 0.08), BESI, [0, 0, 0.14])),
  penembak: () => gabung(bagian(kotak(1.6, 0.9, 1.6), KULIT_MUSUH), bagian(tabung(0.35, 0.45, 2.2), BESI, [0, 0.9, 0.2], [0.5, 0, 0]), bagian(bola(0.24), nyala(0xff7a30, 5), [0, 0.1, 0.85])),
  toa: () => gabung(bagian(kerucut(0.9, 1.4, 16), { w: 0xc8452a, k: 0.6, l: 0.4 }, [0, 0, 0.3], [-PI / 2, 0, 0], 1, true), bagian(bola(0.3), nyala(0xffd070, 4), [0, 0, 0.7])),
  seragam: () => gabung(bagian(kotak(1.2, 1.6, 0.4), { w: 0x7a4a34, k: 1 }), bagian(bola(0.26), nyala(0xffe0b0, 3), [0, 1.05, 0.1])),
  /** Bayangan samar di ketukan ganjil: cuma dua kancing yang masih kelihatan. */
  seragamSamar: () => gabung(...[0.3, -0.1].map((y) => bagian(bola(0.09, 6), nyala(0xffe0b0, 2), [0, y, 0.24]))),
  /** Kepala palu yang lepas dari gagangnya: silinder melintang berbibir tebal, terbang berguling. */
  pelPalu: () => gabung(bagian(tabung(0.3, 0.3, 0.86, 8), PUTIH, [0, 0, 0], [0, 0, PI / 2]), ...[-1, 1].map((s) => bagian(tabung(0.37, 0.37, 0.16, 8), PUTIH, [s * 0.46, 0, 0], [0, 0, PI / 2])), bagian(tabung(0.07, 0.09, 0.8, 6), PUTIH, [0, 0, 0.6], [PI / 2, 0, 0]), bagian(cincin(0.12, 0.05, 8, 4), PUTIH, [0, 0, 0.98])),
  /** Amarah yang dilempar balik: inti bulat dengan enam lidah api yang terpilin ke belakang. */
  pelBalas: () => gabung(bagian(bola(0.42, 12), PUTIH, [0, 0, -0.1], [0, 0, 0], 1, true), bagian(cincin(0.5, 0.05, 18, 5), PUTIH, [0, 0, 0.05]), ...Array.from({ length: 6 }, (_, i) => { const a = i * PI / 3, r = i % 2 ? 0.34 : 0.42; return bagian(kerucut(0.17, i % 2 ? 0.75 : 1.15, 4), PUTIH, [Math.sin(a) * r, Math.cos(a) * r, i % 2 ? 0.35 : 0.5], [PI / 2 - Math.cos(a) * 0.32, 0, Math.sin(a) * 0.32], [0.55, 1, 1]); }), bagian(kerucut(0.3, 1.3, 7), PUTIH, [0, 0, 0.7], [PI / 2, 0, 0])),
} satisfies Record<string, () => THREE.BufferGeometry>;
type Benda = keyof typeof BENDA_MUSUH;
export const RUPA_MUSUH: Record<Benda, [bahan: string, maks: number, opsi?: OpsiBahan]> = {
  tameng: ['musuh', 16, LOGAM_MUSUH], tamengPelat: ['musuh', 16, LOGAM_MUSUH], penembak: ['musuh', 16, LOGAM_MUSUH], toa: ['musuh', 16, LOGAM_MUSUH], seragam: ['musuh', 24, LOGAM_MUSUH], seragamSamar: ['musuh', 24, LOGAM_MUSUH],
  pelPalu: ['energi', 24], pelBalas: ['energi', 8],
};
export const LEDAK_MUSUH: Partial<Record<JenisMusuh, number>> = { tameng: 0xffb050, penembak: 0xff7a30, toa: 0xffd070, seragam: 0xffe0b0 };

/** Menaruh benda di letak musuh yang sedang digambar. */
export type TaruhMusuh = (id: Benda, x: number, y: number, s: number, rx?: number, ry?: number, rz?: number, warna?: number, sz?: number, terang?: number, sy?: number) => void;
/** `siaga` 0 atau 1: berkedip karena akan menyerang. Mengembalikan false kalau bukan musuh Mars. */
export function gambarMusuh(m: Musuh, d: Dunia, w: number, siaga: number, taruh: TaruhMusuh): boolean {
  const W = siaga ? 0xfff0c0 : 0xffffff, T = siaga ? 2.6 : 1;
  switch (m.jenis) {
    case 'tameng': {
      const buka = tamengTurun(d.ketuk); taruh('tameng', m.x, m.y, 1.4, 0, 0, 0, W, 1.4, T);
      taruh('tamengPelat', m.x + (buka ? 2.2 : 0), m.y - (buka ? 0.8 : 0), 1.4, 0, 0, buka ? -0.5 : 0, 0xffffff, 1.4); return true;
    }
    case 'penembak': taruh('penembak', m.x, m.y, 1.6, 0, 0, 0, W, 1.6, T); return true;
    case 'toa': { const s = 1.3 + 0.25 * Math.max(0, 1 - (d.ketuk - Math.floor(d.ketuk)) * 3); taruh('toa', m.x, m.y, s, 0, Math.sin(w * 2 + m.fase) * 0.2); return true; }
    case 'seragam': taruh(seragamTampak(m, d.ketuk) ? 'seragam' : 'seragamSamar', m.x, m.y, 1.4, m.pola === 2 ? -0.5 : 0, 0, Math.sin(w * 3 + m.fase) * 0.12, W, 1.4, T); return true;
    default: return false;
  }
}
