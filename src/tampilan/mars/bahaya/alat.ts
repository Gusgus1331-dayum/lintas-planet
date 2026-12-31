// Yang dipegang tiap berkas bahaya: cara menggambar, menghamburkan percikan, dan membunyikan. Satu berkas satu pemilik serangan.
import type * as THREE from 'three';
import type { Bahaya, JenisMars } from '../../../aturan/bahaya.ts';
import type { Dunia } from '../../../aturan/simulasi.ts';
import type { IdAlat } from '../../../data/lagu.ts';
import type { OpsiBahan } from '../../bahan.ts';
import type { Semburan } from '../../partikel.ts';
import type { Tanda } from '../../tanda.ts';

/** Keadaan satu bahaya di frame ini. `q` ketukan sejak mendarat, negatif berarti belum. */
export interface Ini { q: number; maju: number; nyala: number; kilat: number; kuat: number; denyut: number; dt: number }
export interface AlatBahaya {
  tanda: Tanda; tenang: boolean; /** Detik sejak game dibuka. */ w: number;
  /** z ke depan positif. `terang` mengalikan bagian yang menyala. */
  taruh(benda: string, x: number, y: number, z: number, s?: number, rx?: number, ry?: number, rz?: number, warna?: number, sz?: number, terang?: number, sy?: number, /** 0 belum kelihatan, 1 utuh. */ ada?: number): void;
  hambur(o: Semburan): void;
}
export interface AlatBunyi {
  /** Nada yang meluncur dari f0 ke f1. */ nada(f0: number, f1: number, lama: number, kuat: number, bentuk?: OscillatorType, nanti?: number, redup?: number): void;
  /** Derau yang tapisnya bergerak. */ angin(f0: number, f1: number, lama: number, kuat: number, q?: number, jenis?: BiquadFilterType, nanti?: number, naik?: number): void;
  alat(id: IdAlat, nada: number, lama: number, kuat: number, nanti?: number): void; /** Nada ke-i dari akor yang sedang bunyi. */ akor(i: number, rendah?: number): number;
  /** Musik mengecil sebentar. */ tunduk(dalam: number, lama: number): void; peluit(lama: number, nanti?: number): void;
}

/** Benda yang ikut serangan. Dirakit waktu pemain pertama kali masuk Mars. Namanya tidak boleh sama dengan milik berkas lain. Bahan berupa fungsi dipakai apa adanya, tanpa bayangan. */
export type Bentuk = [maks: number, bahan: OpsiBahan | (() => THREE.Material), buat: () => THREE.BufferGeometry];
export type BahayaIni = Bahaya & { jenis: JenisMars };
/** Isi satu berkas bahaya. `gambar` tiap frame, `mendarat` sekali pas mendarat, `bunyi` sepasang: aba-aba lalu mendarat. */
export interface KelompokBahaya {
  bentuk: Record<string, Bentuk>;
  gambar: Partial<Record<JenisMars, (b: BahayaIni, d: Dunia, s: Ini, a: AlatBahaya) => void>>;
  mendarat: Partial<Record<JenisMars, (b: BahayaIni, d: Dunia, a: AlatBahaya) => void>>;
  /** Tiap frame walau serangannya sedang tidak ada. d null berarti di menu. */ tiap?: (d: Dunia | null, dt: number, a: AlatBahaya) => void;
  bunyi: (a: AlatBunyi) => Partial<Record<JenisMars, readonly [() => void, () => void]>>;
}
