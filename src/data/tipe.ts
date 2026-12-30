import type { IdModul } from './barang.ts';

export type Pembicara = 'Sena' | 'Pipit' | 'Purnama' | 'Kala' | 'Sipir' | 'Elang' | 'Dara' | 'Togar' | 'Mbok Obeng' | 'Jali' | 'Panen' | '';
export type Baris = readonly [Pembicara, string];
/** Rintangan tidak bisa dihancurkan. Bentuk 3D-nya mengikuti tempat: tiang jadi karang, pohon, pipa, atau menara. */
export type JenisRintangan = 'tiang' | 'palang' | 'pintu' | 'laser';
export type JenisMusuh = 'puing' | 'drone' | 'turet' | 'penyergap' | 'nyamuk' | 'maling' | 'ranjau' | JenisRintangan;
export type JenisSerangan = 'kipas' | 'cincin' | 'terjang' | 'sapu' | 'hujan';
export type IdTempat = 'dermaga' | 'laut' | 'awan' | 'orbit' | 'stasiun' | 'hutan' | 'ngarai' | 'kawah' | 'bulan' | 'kota';

export interface DefBos {
  id: string; nama: string; gelar: string; hp: number; radius: number;
  /** Pengali kerusakan semua serangannya. */ kuat: number;
  serangan: readonly JenisSerangan[]; /** Jurus tambahan saat nyawanya tinggal separuh. */ tambahMarah?: readonly JenisSerangan[]; serpih: number;
}
export interface DefStage {
  nama: string; tujuan: string; panjang: number; tempat: IdTempat;
  /** Tata letak selalu sama untuk benih yang sama, supaya kekalahan mengajari sesuatu. */ benih: number;
  /** Untuk nyamuk, angkanya jumlah barisan, bukan jumlah ekor. */ isi: Partial<Record<JenisMusuh, number>>;
  /** Pengali kerusakan musuh biasa. */ kuat: number;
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
