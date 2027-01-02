// Rasa tiap tempat: matahari, langit, kabut, warna akhir, dan apa yang memenuhi pemandangan. Ubah warna game di sini.
import type { IdTempat } from '../data/tipe.ts';
import { STAGE_MARS, TEMPAT_MARS } from './mars/tempat.ts';
import type { HIASAN_MARS, IdMedanMars } from './mars/medan.ts';
import type { OpsiBahan } from './bahan.ts';
import type { IdBenda } from './model.ts';

type V3 = [number, number, number];
/** Benda raksasa yang diam di langit, bergeser dari arah pertama ke arah kedua sepanjang stage. */
export interface Raksasa {
  benda: IdBenda | keyof typeof HIASAN_MARS; dari: V3; ke: V3; jarak: number; /** Jarak di akhir stage, untuk benda yang memang didatangi. */ hampir?: number; skala: V3 | number; putar: V3; /** Tanpa ini bendanya berkulit pelat logam. */ bahan?: OpsiBahan | 'tirai';
  /** Besarnya di akhir stage dibanding di awal. */ tumbuh?: number;
  /** Mulai dan selesai muncul, dalam bagian stage. Dibalik berarti menghilang. */ tampak?: readonly [nol: number, utuh: number];
}
export interface Suasana {
  /** Arah matahari atau bulan. z negatif = di depan kapal. */ surya: V3; suryaWarna: number; suryaKuat: number; /** Jari-jari piringan matahari. */ piringan?: number;
  /** campur 0 = hamburan atmosfer murni, 1 = warna atas dan ufuk saja. */
  langit: { atas: number; ufuk: number; tanah: number; terang: number; terangTanah?: number; campur: number; hambur?: number; debu?: number; serat?: number; /** 1 = atmosfer setipis kulit, warnanya cuma segaris di cakrawala. */ tipis?: number };
  /** Kekuatan cahaya pantul dari langit. */ pantul: number;
  bintang?: number; /** Bintang besar yang berkelip dan tembus langit terang. */ kelip?: number; /** Sumbu sabuk galaksi. Sabuknya melingkar tegak lurus dari arah ini. */ galaksi?: V3; bumi?: [number, number, number, number]; bulan?: V3;
  /** Cahaya warna lain di sekitar matahari. Lebar dalam radian. */ halo?: { warna: number; lebar: number; kuat: number };
  /** Gunung samar di cakrawala. Arah dan lebar dalam radian, arah 0 di depan dan positif ke kanan. */ gunung?: { arah: number; lebar: number; tinggi: number; tebal: number };
  /** Puting debu yang berputar di cakrawala, 0 sampai 1. */ puting?: number;
  kabut: { padat: number; susut: number; dasar: number; batas: number; warna: number; terang: number };
  pajanan: number; /** Warna film: pengali terang, warna bayangan, kejenuhan. */ film: { terang: V3; gelap: V3; jenuh: number };
  /** Kabut yang menelan kaki benda: tinggi bendanya habis (-1e6 kalau dasarnya tanah), tinggi kabutnya penuh, tinggi mulainya. */ larut?: readonly [number, number, number];
  awan?: { bawah: number; atas: number; tutup: number; padat: number; teduh: number; terang: number; /** Awan jadi lantai di tengah dan menjulang di samping, 0 sampai 1. */ menara?: boolean | number; /** Kilat jauh di dalam awan, pas ketukan. */ kilat?: number };
  medan?: 'pulau' | 'puncak' | 'hutan' | 'ngarai' | 'kawah' | 'bulan' | 'dermaga' | 'kota' | IdMedanMars;
  air?: { dalam: number; dangkal: number; ombak: number; lampu: number; /** Buih yang menyala di tiap ketukan. */ nyala?: number };
  /** Lorong tertutup menggantikan medan. */ lorong?: boolean | 'benteng' | 'bangsal';
  /** Versi hiasan untuk stage ini, diteruskan ke `isi`. */ ragam?: number;
  /** Butiran di udara. */ butir: { jenis: 'debu' | 'spora' | 'bara' | 'percik' | 'lampion' | 'laju' | 'gugur'; warna: number; warna2: number; ukuran: number; jumlah: number; terang: number; /** Menyala bergantian pas ketukan, 0 sampai 1. */ ketukan?: number };
  /** Lampu tambahan yang lewat di sepanjang jalan. */ lampu?: { warna: readonly number[]; kuat: number; jarak: number; /** Berdenyut mengikuti ketukan, 0 sampai 1. */ ikut?: number };
  /** Matahari bergerak sepanjang stage, dari `surya` ke sini. */ menuju?: { surya: V3; kuat: number; /** Rasa yang dituju, dan di bagian mana perpindahannya. */ jadi?: Suasana; antara?: readonly [number, number] };
  raksasa?: Raksasa | readonly Raksasa[];
  /** Petak pertama jalan. Stage di tempat yang sama bisa mulai di petak berbeda, jadi pemandangannya tidak berulang. */ mulai?: number;
}

export const TEMPAT: Record<IdTempat, Suasana> = {
  ...TEMPAT_MARS,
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
    surya: [-0.64, 0.2, -0.76], suryaWarna: 0xffb878, suryaKuat: 4, piringan: 0.018,
    langit: { atas: 0x2f64a8, ufuk: 0xffb27a, tanah: 0x24504f, terang: 0.7, campur: 0.25, hambur: 1.35, debu: 0.9, serat: 0.9 }, pantul: 1.2,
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
    medan: 'puncak',
    butir: { jenis: 'laju', warna: 0xffffff, warna2: 0xffe9d0, ukuran: 0.06, jumlah: 260, terang: 0.55 },
  },
  orbit: {
    surya: [-0.7, 0.5, 0.3], suryaWarna: 0xfff1dc, suryaKuat: 4.4, piringan: 0.014,
    langit: { atas: 0x020409, ufuk: 0x0a1626, tanah: 0x2c5f9c, terang: 0.4, terangTanah: 0.8, campur: 1 }, pantul: 1.1, bintang: 1.6, bumi: [260, -900, -900, 860],
    kabut: { padat: 0, susut: 0, dasar: 0, batas: 0, warna: 0xffffff, terang: 1 },
    pajanan: 1, film: { terang: [1, 1, 1.03], gelap: [0.004, 0.01, 0.026], jenuh: 1.08 },
    butir: { jenis: 'laju', warna: 0xbfd8ff, warna2: 0xffe2b0, ukuran: 0.05, jumlah: 300, terang: 0.8 },
  },
  stasiun: {
    surya: [0.75, 0.35, -0.55], suryaWarna: 0xcfe2ff, suryaKuat: 1.6, piringan: 0.014,
    langit: { atas: 0x0a1420, ufuk: 0x12283a, tanah: 0x14282c, terang: 0.7, campur: 1 }, pantul: 2, bintang: 1.6, bumi: [1300, -420, -700, 900],
    kabut: { padat: 0.009, susut: 0, dasar: 0, batas: 1, warna: 0x8fd6cf, terang: 1.5 },
    pajanan: 1.25, film: { terang: [1, 1.02, 1], gelap: [0.002, 0.016, 0.02], jenuh: 1.1 }, lorong: true,
    butir: { jenis: 'spora', warna: 0x7dffc0, warna2: 0xc8ffd8, ukuran: 0.07, jumlah: 260, terang: 2.2, ketukan: 0.6 },
    lampu: { warna: [0xff3a22, 0x6affc9, 0xff5a30], kuat: 1500, jarak: 60, ikut: 0.85 },
  },
  hutan: {
    surya: [-0.45, 0.19, -0.87], suryaWarna: 0xffbe74, suryaKuat: 3.6, piringan: 0.022,
    langit: { atas: 0x4c7590, ufuk: 0xf2c48c, tanah: 0x26331c, terang: 0.72, campur: 0.6, hambur: 1, debu: 2.4, serat: 0.4 }, pantul: 1.05,
    kabut: { padat: 0.0085, susut: 0.045, dasar: -14, batas: 0.98, warna: 0xf4f5dc, terang: 0.72 },
    pajanan: 0.98, film: { terang: [1.04, 1.02, 0.9], gelap: [0.004, 0.022, 0.018], jenuh: 1.08 }, medan: 'hutan',
    butir: { jenis: 'spora', warna: 0xffe070, warna2: 0xb4ff60, ukuran: 0.14, jumlah: 460, terang: 2.4, ketukan: 0.95 },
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
    langit: { atas: 0x3a3046, ufuk: 0x6e3222, tanah: 0xe8703a, terang: 0.6, terangTanah: 0.6, campur: 1, serat: 0.9 }, pantul: 1.7,
    kabut: { padat: 0.0075, susut: 0.03, dasar: -16, batas: 0.97, warna: 0xff9b66, terang: 0.95 },
    pajanan: 1.08, film: { terang: [1.04, 1, 0.95], gelap: [0.016, 0.008, 0.022], jenuh: 1.04 }, medan: 'kawah',
    butir: { jenis: 'bara', warna: 0xff7a24, warna2: 0xffd060, ukuran: 0.075, jumlah: 520, terang: 5, ketukan: 0.35 },
    lampu: { warna: [0xff8a3a, 0xffa050, 0xff7a30], kuat: 900, jarak: 70, ikut: 0.6 },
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
    butir: { jenis: 'lampion', warna: 0xffa040, warna2: 0xffd070, ukuran: 0.55, jumlah: 90, terang: 3, ketukan: 0.25 },
    lampu: { warna: [0xffa04a, 0xffc070, 0xff8a4a], kuat: 800, jarak: 50, ikut: 0.4 },
  },
};

/** Stage yang rasanya beda dari tempatnya: hari makin malam, matahari terbit, lampu mulai redup. */
const STAGE: Record<string, Partial<Suasana>> = {
  'Selat Karang': {
    surya: [-0.3, 0.05, -0.95], suryaWarna: 0xff6f45, suryaKuat: 2.8, piringan: 0.026,
    langit: { atas: 0x2b2f74, ufuk: 0xff7f62, tanah: 0x1c3148, terang: 0.62, campur: 0.6, hambur: 1.2, debu: 1.8, serat: 1 }, pantul: 1.35, bintang: 0.35,
    pajanan: 1.05, film: { terang: [1.05, 0.98, 1], gelap: [0.018, 0.008, 0.05], jenuh: 1.16 },
    awan: { bawah: 110, atas: 205, tutup: 0.58, padat: 1.6, teduh: 0x7a6fae, terang: 0.62 }, air: { dalam: 0x0a1836, dangkal: 0x35608c, ombak: 0.9, lampu: 0 },
    butir: { jenis: 'percik', warna: 0xffc9a8, warna2: 0xffe6e0, ukuran: 0.05, jumlah: 240, terang: 0.7 },
  },
  'Menara Radar': {
    surya: [0.42, 0.36, -0.83], suryaWarna: 0xafc6ff, suryaKuat: 1.7, piringan: 0, bulan: [0.42, 0.36, -0.83], bintang: 1.2,
    langit: { atas: 0x070d26, ufuk: 0x2c4a78, tanah: 0x10222e, terang: 0.8, campur: 1, serat: 0.7 }, pantul: 1.7,
    kabut: { padat: 0.0024, susut: 0.02, dasar: -12, batas: 0.92, warna: 0xffffff, terang: 0.95 },
    pajanan: 1.25, film: { terang: [1, 1, 1.05], gelap: [0.004, 0.012, 0.04], jenuh: 1.12 },
    awan: { bawah: 110, atas: 205, tutup: 0.52, padat: 1.4, teduh: 0x42568c, terang: 0.35 }, air: { dalam: 0x03101f, dangkal: 0x10485e, ombak: 1, lampu: 0, nyala: 1 },
    butir: { jenis: 'spora', warna: 0x4cf0e0, warna2: 0x9affea, ukuran: 0.06, jumlah: 200, terang: 1.8, ketukan: 0.8 },
  },
  'Pulang Lewat Awan': {
    surya: [-0.42, 0.13, -0.9], suryaWarna: 0xffa878, suryaKuat: 4, piringan: 0.024,
    langit: { atas: 0x4a5fb4, ufuk: 0xffb79a, tanah: 0xc8b4cc, terang: 0.8, terangTanah: 0.7, campur: 0.45, hambur: 1.1, debu: 1.4, serat: 0.9 },
    film: { terang: [1.05, 0.99, 0.98], gelap: [0.02, 0.012, 0.045], jenuh: 1.14 }, awan: { bawah: -80, atas: 85, tutup: 0.86, padat: 2.4, teduh: 0xa99fd6, terang: 0.85, menara: true },
  },
  'Kuburan Satelit': {
    surya: [-0.36, -0.1, -0.93], suryaWarna: 0xffd9ae, suryaKuat: 3.4, piringan: 0.022, pantul: 2.6, menuju: { surya: [-0.42, 0.42, -0.8], kuat: 5.5 }, pajanan: 1.15,
    langit: { atas: 0x0a1230, ufuk: 0x32406e, tanah: 0x4a86cc, terang: 0.5, terangTanah: 1.1, campur: 1 },
    raksasa: { benda: 'satelit', dari: [-0.34, 0.06, -0.93], ke: [-0.62, 0.3, -0.8], jarak: 640, skala: 15, putar: [0.5, 0.5, 0.35] },
  },
  'Lambung Luar': {
    surya: [0.66, 0.34, 0.25], suryaWarna: 0xe8f0ff, bumi: [-700, -760, -760, 820],
    raksasa: { benda: 'modul', dari: [0.05, 0.05, -1], ke: [0.02, 0.02, -1], jarak: 900, skala: [16, 16, 16], putar: [0.25, 0.9, 0.2] },
  },
  'Ruang Kendali': {
    kabut: { padat: 0.0085, susut: 0, dasar: 0, batas: 1, warna: 0x9affc0, terang: 1.6 }, film: { terang: [0.98, 1.04, 0.98], gelap: [0.002, 0.022, 0.014], jenuh: 1.14 },
    lampu: { warna: [0x58ffb0, 0xff3a22, 0x40ffa0], kuat: 1500, jarak: 60, ikut: 0.7 },
  },
  'Sisi Terang': { surya: [-0.72, 0.62, -0.2], suryaKuat: 7, pajanan: 1.02, pantul: 2.2, film: { terang: [1.04, 1.01, 0.97], gelap: [0.004, 0.008, 0.02], jenuh: 1.02 } },
  'Garis Bayang': {
    surya: [-0.93, 0.16, -0.32], suryaWarna: 0xffe2c0, suryaKuat: 3.6, menuju: { surya: [-0.93, 0.02, -0.36], kuat: 0.5 }, pantul: 1.5,
    langit: { atas: 0x010206, ufuk: 0x070c1c, tanah: 0x2f4370, terang: 0.35, terangTanah: 0.6, campur: 1 }, pajanan: 1.15, film: { terang: [0.98, 1, 1.06], gelap: [0.004, 0.01, 0.036], jenuh: 1.08 },
    butir: { jenis: 'spora', warna: 0x9ab8ff, warna2: 0xffffff, ukuran: 0.045, jumlah: 260, terang: 1.1, ketukan: 0.6 },
  },
  'Tamu di Lampu': {
    kabut: { padat: 0.0062, susut: 0.03, dasar: -12, batas: 0.95, warna: 0xd8d2e8, terang: 1 }, film: { terang: [1.02, 1, 0.9], gelap: [0.008, 0.012, 0.03], jenuh: 1.02 }, pajanan: 1.1,
    butir: { jenis: 'spora', warna: 0xffe2a8, warna2: 0xffc070, ukuran: 0.07, jumlah: 420, terang: 1.5, ketukan: 0.5 },
  },
};
/** Rasa untuk satu stage. Tanpa nama stage, rasa asli tempatnya. */
export const suasana = (id: IdTempat, stage?: string): Suasana => ({ ...TEMPAT[id], ...(stage ? STAGE[stage] ?? STAGE_MARS[stage] : undefined) });
