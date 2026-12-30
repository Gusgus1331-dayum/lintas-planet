import type { IdModul } from './barang.ts';

export type Pembicara = 'Sena' | 'Pipit' | 'Purnama' | 'Kala' | 'Sipir' | 'Elang' | 'Dara' | 'Togar' | 'Mbok Obeng' | 'Jali' | 'Panen' | '';
export type Baris = readonly [Pembicara, string];
/** Rintangan tidak bisa dihancurkan. Bentuk 3D-nya mengikuti tempat: tiang jadi karang, pohon, pipa, atau menara. */
export type JenisRintangan = 'tiang' | 'palang' | 'pintu' | 'laser';
export type JenisMusuh = 'puing' | 'drone' | 'turet' | 'penyergap' | 'nyamuk' | 'maling' | 'ranjau' | JenisRintangan;
/** Serangan dan kejadian yang mendarat pas ketukan. Bentuk dan ukurannya di src/aturan/bahaya.ts. */
export type JenisBahaya = 'tinju' | 'lempar' | 'laser' | 'diam' | 'jalan' | 'cincin' | 'pasang' | 'pintuIrama' | 'kereta' | 'lengan' | 'ombak' | 'tikung' | 'dorong' | 'rehat' | 'gelap';
/** Yang melukai pemain. Nama dan kiatnya di src/data/sebab.ts, tampil saat kapal hancur. */
export type IdSebab = JenisMusuh | JenisBahaya | 'peluru' | 'pohon';
export type IdLagu = 'menu' | 'dermaga' | 'laut' | 'awan' | 'orbit' | 'stasiun' | 'hutan' | 'ngarai' | 'kawah' | 'bulan' | 'gelap' | 'kota' | 'laron' | 'sendu' | 'jatuh' | 'panen' | 'sipir' | 'purnama';
export type Titik = number | 'kamu';
/** x, y: letak di bidang terbang (32 x 18). 'kamu' mengincar pemain sampai serangannya terkunci. aba dan lama dalam ketukan. */
export interface OpsiPola {
  x?: Titik | readonly Titik[]; y?: Titik | readonly Titik[]; aba?: number; lama?: number;
  /** Pasang: air naik dari sisi mana. */ sisi?: 'kiri' | 'kanan' | 'atas' | 'bawah';
  /** Dorong: arah tarikan. Tikung: arah belokan jalan. */ f?: readonly [number, number];
  /** Lengan: sudut akhir dalam derajat. */ sudut?: number; teks?: string;
}
export interface Frasa {
  nama: string; /** Dalam ketukan. Bawaan 8. */ panjang?: number;
  /** [apa, ketukan mendarat, pilihan]. Nama musuh memunculkan musuh itu. */ isi: readonly (readonly [JenisBahaya | JenisMusuh, number, OpsiPola?])[];
}
export type IdTempat = 'dermaga' | 'laut' | 'awan' | 'orbit' | 'stasiun' | 'hutan' | 'ngarai' | 'kawah' | 'bulan' | 'kota';

export interface FaseBos { acak: readonly string[]; tutup: string }
export interface DefBos {
  id: string; nama: string; gelar: string; hp: number; radius: number;
  /** Pengali kerusakan semua serangannya. */ kuat: number;
  lagu: IdLagu; serpih: number;
  /** Fase kedua mulai saat nyawanya separuh. `acak` dikocok tanpa berulang, `tutup` selalu jadi celah menyerang. */ fase: readonly [FaseBos, FaseBos];
}
export interface DefStage {
  nama: string; tujuan: string; panjang: number; tempat: IdTempat;
  /** Tata letak selalu sama untuk benih yang sama, supaya kekalahan mengajari sesuatu. */ benih: number;
  /** Untuk nyamuk, angkanya jumlah barisan, bukan jumlah ekor. */ isi: Partial<Record<JenisMusuh, number>>;
  /** Pengali kerusakan musuh biasa. */ kuat: number;
  /** Kalau kosong, lagunya mengikuti tempat. */ lagu?: IdLagu;
  /** Urutan frasa di src/data/pola.ts. Diputar berurutan sampai stage habis. */ pola?: readonly string[];
  /** Saran jumlah upgrade, tampil di peta dan pos. */ saran?: number;
  /** Dorongan angin ke samping, satuan per detik. */ angin?: number;
  /** Stage cerita: pemain yang diam tidak harus kalah. */ tenang?: boolean;
  /** Nyamuk tampil sebagai laron. */ laron?: boolean;
  /** Tempat Surat Telat level ini. */ surat?: { jarak: number; x: number; y: number };
  /** Rumah yang menunggu surat. */ antar?: readonly { jarak: number; x: number; y: number; teks: string }[];
  /** Obrolan radio saat terbang. */ radio?: readonly { jarak: number; baris: Baris }[];
  bos?: DefBos; masuk?: readonly Baris[];
}
export interface DefLevel {
  id: string; nama: string; tujuan: string; bos?: boolean;
  /** Dibuka setelah boss kalah, dan tidak dihitung sebagai rekaman Kala. */ epilog?: boolean;
  bintang: 1 | 2 | 3; /** Letak di peta, dalam persen. */ peta: { x: number; y: number };
  bonus: number; inti: number;
  /** Dijual pedagang di pos antar stage. */ dagangan: readonly IdModul[];
  surat?: { untuk: string; isi: string; balasan: string; upah: number };
  stage: readonly DefStage[]; tamat: readonly Baris[];
}
export interface DefPlanet {
  id: string; nama: string; rasa: string;
  prolog: { stage: DefStage; sebelum: readonly Baris[]; sesudah: readonly Baris[] };
  level: readonly DefLevel[];
  /** Dipakai kalau boss kalah sebelum semua rekaman Kala ditemukan. */ tamatTanpaRekaman: readonly Baris[];
}
