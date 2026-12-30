import type { IdModul } from './barang.ts';

export type Pembicara = 'Sena' | 'Pipit' | 'Purnama' | 'Kala' | 'Sipir' | '';
export type Baris = readonly [Pembicara, string];
export type JenisMusuh = 'puing' | 'drone' | 'turet' | 'penyergap';
export type JenisSerangan = 'kipas' | 'cincin' | 'terjang';

export interface DefBos {
  id: string; nama: string; hp: number; radius: number;
  /** Pengali kerusakan semua serangannya. */ kuat: number;
  serangan: readonly JenisSerangan[]; serpih: number;
}
export interface DefStage {
  nama: string; tujuan: string; panjang: number;
  /** Tata letak selalu sama untuk benih yang sama, supaya kekalahan mengajari sesuatu. */ benih: number;
  isi: Partial<Record<JenisMusuh, number>>;
  /** Pengali kerusakan musuh biasa. */ kuat: number;
  bos?: DefBos; masuk?: readonly Baris[];
}
export interface DefLevel {
  id: string; nama: string; tujuan: string; bos?: boolean;
  bonus: number; inti: number;
  /** Dijual pedagang di pos antar stage. */ dagangan: readonly IdModul[];
  stage: readonly DefStage[]; tamat: readonly Baris[];
}
export interface DefPlanet {
  id: string; nama: string; rasa: string;
  warna: { langit: number; kabut: number; planet: number; daratan: number; puing: number; musuh: number };
  prolog: { stage: DefStage; sebelum: readonly Baris[]; sesudah: readonly Baris[] };
  level: readonly DefLevel[];
  /** Dipakai kalau boss kalah sebelum semua rekaman Kala ditemukan. */ tamatTanpaRekaman: readonly Baris[];
}
