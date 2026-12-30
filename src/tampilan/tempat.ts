// Rasa tiap tempat: matahari, langit, kabut, warna akhir, dan apa yang memenuhi pemandangan. Ubah warna game di sini.
import type { IdTempat } from '../data/tipe.ts';

type V3 = [number, number, number];
export interface Suasana {
  /** Arah matahari atau bulan. z negatif = di depan kapal. */ surya: V3; suryaWarna: number; suryaKuat: number; /** Jari-jari piringan matahari. */ piringan?: number;
  /** campur 0 = hamburan atmosfer murni, 1 = warna atas dan ufuk saja. */
  langit: { atas: number; ufuk: number; tanah: number; terang: number; terangTanah?: number; campur: number; hambur?: number; debu?: number; serat?: number };
  /** Kekuatan cahaya pantul dari langit. */ pantul: number;
  bintang?: number; bumi?: [number, number, number, number]; bulan?: V3;
  kabut: { padat: number; susut: number; dasar: number; batas: number; warna: number; terang: number };
  pajanan: number; /** Warna film: pengali terang, warna bayangan, kejenuhan. */ film: { terang: V3; gelap: V3; jenuh: number };
  awan?: { bawah: number; atas: number; tutup: number; padat: number; teduh: number; terang: number; menara?: boolean };
  medan?: 'pulau' | 'puncak' | 'hutan' | 'ngarai' | 'kawah' | 'bulan' | 'dermaga' | 'kota';
  air?: { dalam: number; dangkal: number; ombak: number; lampu: number };
  lorong?: boolean; hias?: 'orbit' | 'pelampung';
  /** Butiran di udara. */ butir: { jenis: 'debu' | 'spora' | 'bara' | 'percik' | 'lampion' | 'laju'; warna: number; warna2: number; ukuran: number; jumlah: number; terang: number };
  /** Lampu tambahan yang lewat di sepanjang jalan. */ lampu?: { warna: readonly number[]; kuat: number; jarak: number };
}

export const TEMPAT: Record<IdTempat, Suasana> = {
  dermaga: {
    surya: [-0.62, 0.075, -0.9], suryaWarna: 0xffa25c, suryaKuat: 3.2, piringan: 0.02,
    langit: { atas: 0x24386e, ufuk: 0xff9a66, tanah: 0x2a2f3e, terang: 0.55, campur: 0.35, hambur: 1.5, debu: 1.6, serat: 1 }, pantul: 1.15, bintang: 0.5,
    kabut: { padat: 0.0022, susut: 0.02, dasar: -12, batas: 0.92, warna: 0xffffff, terang: 0.9 },
    pajanan: 1.05, film: { terang: [1.06, 0.99, 0.94], gelap: [0.02, 0.018, 0.045], jenuh: 1.1 },
    awan: { bawah: 120, atas: 210, tutup: 0.6, padat: 1.5, teduh: 0x7d7aa8, terang: 0.55 },
    medan: 'dermaga', air: { dalam: 0x06222c, dangkal: 0x1f6a68, ombak: 0.55, lampu: 0.25 },
    butir: { jenis: 'debu', warna: 0xffc98a, warna2: 0xffe9c4, ukuran: 0.05, jumlah: 220, terang: 0.6 },
  },
  laut: {
    surya: [-0.5, 0.2, -0.85], suryaWarna: 0xffb878, suryaKuat: 4, piringan: 0.018,
    langit: { atas: 0x2f64a8, ufuk: 0xffb27a, tanah: 0x24504f, terang: 0.7, campur: 0.25, hambur: 1.35, debu: 1.3, serat: 0.9 }, pantul: 1.2,
    kabut: { padat: 0.0021, susut: 0.018, dasar: -12, batas: 0.94, warna: 0xffffff, terang: 0.95 },
    pajanan: 0.95, film: { terang: [1.05, 1, 0.94], gelap: [0.005, 0.02, 0.035], jenuh: 1.12 },
    awan: { bawah: 110, atas: 205, tutup: 0.62, padat: 1.7, teduh: 0x9fa3c4, terang: 0.75 },
    medan: 'pulau', air: { dalam: 0x052a34, dangkal: 0x1f8f86, ombak: 1, lampu: 0 },
    butir: { jenis: 'percik', warna: 0xfff1dc, warna2: 0xffffff, ukuran: 0.05, jumlah: 260, terang: 0.7 },
  },
  awan: {
    surya: [-0.55, 0.42, -0.72], suryaWarna: 0xffe2b8, suryaKuat: 4.6, piringan: 0.02,
    langit: { atas: 0x2f6cc0, ufuk: 0xffe0bd, tanah: 0xd9dbe6, terang: 0.9, terangTanah: 0.7, campur: 0.2, hambur: 1.15, debu: 0.8, serat: 0.7 }, pantul: 1.15,
    kabut: { padat: 0.006, susut: 0.05, dasar: -34, batas: 1, warna: 0xffffff, terang: 1.05 },
    pajanan: 0.85, film: { terang: [1.03, 1, 0.97], gelap: [0.01, 0.02, 0.045], jenuh: 1.12 },
    awan: { bawah: -80, atas: 85, tutup: 0.86, padat: 2.4, teduh: 0x9db6de, terang: 0.95, menara: true },
    medan: 'puncak', hias: 'pelampung',
    butir: { jenis: 'laju', warna: 0xffffff, warna2: 0xffe9d0, ukuran: 0.06, jumlah: 260, terang: 0.55 },
  },
  orbit: {
    surya: [-0.7, 0.5, 0.3], suryaWarna: 0xfff1dc, suryaKuat: 4.4, piringan: 0.014,
    langit: { atas: 0x020409, ufuk: 0x0a1626, tanah: 0x2c5f9c, terang: 0.4, terangTanah: 0.8, campur: 1 }, pantul: 1.1, bintang: 1.6, bumi: [260, -900, -900, 860],
    kabut: { padat: 0, susut: 0, dasar: 0, batas: 0, warna: 0xffffff, terang: 1 },
    pajanan: 1, film: { terang: [1, 1, 1.03], gelap: [0.004, 0.01, 0.026], jenuh: 1.08 }, hias: 'orbit',
    butir: { jenis: 'laju', warna: 0xbfd8ff, warna2: 0xffe2b0, ukuran: 0.05, jumlah: 300, terang: 0.8 },
  },
  stasiun: {
    surya: [0.75, 0.35, -0.55], suryaWarna: 0xcfe2ff, suryaKuat: 1.6, piringan: 0.014,
    langit: { atas: 0x04070c, ufuk: 0x0b1a22, tanah: 0x0c1a1c, terang: 0.7, campur: 1 }, pantul: 1.3, bintang: 1.6, bumi: [1300, -420, -700, 900],
    kabut: { padat: 0.009, susut: 0, dasar: 0, batas: 1, warna: 0x8fd6cf, terang: 1.5 },
    pajanan: 1.25, film: { terang: [1, 1.02, 1], gelap: [0.002, 0.016, 0.02], jenuh: 1.1 }, lorong: true,
    butir: { jenis: 'spora', warna: 0x7dffc0, warna2: 0xc8ffd8, ukuran: 0.07, jumlah: 260, terang: 2.2 },
    lampu: { warna: [0xff3a22, 0x6affc9, 0xff5a30], kuat: 900, jarak: 60 },
  },
  hutan: {
    surya: [-0.45, 0.32, -0.83], suryaWarna: 0xffe0a0, suryaKuat: 4.2, piringan: 0.022,
    langit: { atas: 0x6f9aa0, ufuk: 0xe9dca8, tanah: 0x26331c, terang: 0.8, campur: 0.55, hambur: 1, debu: 2.4, serat: 0.4 }, pantul: 1.05,
    kabut: { padat: 0.0085, susut: 0.045, dasar: -14, batas: 0.98, warna: 0xf4f5dc, terang: 0.72 },
    pajanan: 0.98, film: { terang: [1.04, 1.02, 0.9], gelap: [0.004, 0.022, 0.018], jenuh: 1.08 }, medan: 'hutan',
    butir: { jenis: 'spora', warna: 0xfff0a8, warna2: 0xd4ff9a, ukuran: 0.07, jumlah: 360, terang: 1.7 },
  },
  ngarai: {
    surya: [-0.42, 0.66, -0.45], suryaWarna: 0xffc890, suryaKuat: 4.6, piringan: 0.02,
    langit: { atas: 0x3d8296, ufuk: 0xf3bd84, tanah: 0x6b3218, terang: 0.85, terangTanah: 0.8, campur: 0.6, hambur: 1, debu: 2, serat: 0.8 }, pantul: 1,
    kabut: { padat: 0.0045, susut: 0.022, dasar: -16, batas: 0.95, warna: 0xffd7b0, terang: 0.85 },
    pajanan: 0.92, film: { terang: [1.06, 1, 0.92], gelap: [0.022, 0.012, 0.035], jenuh: 1.14 }, medan: 'ngarai',
    butir: { jenis: 'debu', warna: 0xffc48a, warna2: 0xffe2bd, ukuran: 0.06, jumlah: 420, terang: 0.7 },
  },
  kawah: {
    surya: [0.35, 0.8, -0.35], suryaWarna: 0xff9d68, suryaKuat: 1.5, piringan: 0,
    langit: { atas: 0x120c12, ufuk: 0x7a2a16, tanah: 0xff5a18, terang: 0.55, terangTanah: 0.75, campur: 1, serat: 0.9 }, pantul: 1.25,
    kabut: { padat: 0.0075, susut: 0.03, dasar: -16, batas: 0.97, warna: 0xff9b66, terang: 0.95 },
    pajanan: 1.08, film: { terang: [1.08, 0.98, 0.9], gelap: [0.02, 0.006, 0.014], jenuh: 1.12 }, medan: 'kawah',
    butir: { jenis: 'bara', warna: 0xff7a24, warna2: 0xffd060, ukuran: 0.075, jumlah: 520, terang: 5 },
    lampu: { warna: [0xff5a18, 0xff7a2a, 0xff4a10], kuat: 1100, jarak: 70 },
  },
  bulan: {
    surya: [-0.72, 0.42, 0.46], suryaWarna: 0xfff4e2, suryaKuat: 4.4, piringan: 0.013,
    langit: { atas: 0x010204, ufuk: 0x05080e, tanah: 0x59595e, terang: 0.3, terangTanah: 0.55, campur: 1 }, pantul: 1.9, bintang: 1.7, bumi: [260, 300, -1000, 120],
    kabut: { padat: 0.0006, susut: 0, dasar: 0, batas: 0.75, warna: 0xffffff, terang: 1 },
    pajanan: 0.95, film: { terang: [1, 1, 1.02], gelap: [0.004, 0.009, 0.026], jenuh: 1.04 }, medan: 'bulan',
    butir: { jenis: 'debu', warna: 0xdfe6f2, warna2: 0xffffff, ukuran: 0.045, jumlah: 260, terang: 0.6 },
  },
  kota: {
    surya: [0.4, 0.42, -0.75], suryaWarna: 0x9fb8ff, suryaKuat: 1.15, piringan: 0,
    langit: { atas: 0x070d24, ufuk: 0x3b3a6e, tanah: 0x2a1c1c, terang: 0.75, campur: 1, serat: 0.7 }, pantul: 1.2, bintang: 1, bulan: [0.4, 0.42, -0.75],
    kabut: { padat: 0.0034, susut: 0.02, dasar: -12, batas: 0.92, warna: 0xffffff, terang: 1.05 },
    pajanan: 1.2, film: { terang: [1.06, 1, 0.95], gelap: [0.01, 0.01, 0.04], jenuh: 1.15 },
    medan: 'kota', air: { dalam: 0x050d1c, dangkal: 0x14304a, ombak: 0.4, lampu: 1 },
    butir: { jenis: 'lampion', warna: 0xffa040, warna2: 0xffd070, ukuran: 0.55, jumlah: 90, terang: 3 },
    lampu: { warna: [0xffa04a, 0xffc070, 0xff8a4a], kuat: 700, jarak: 50 },
  },
};
