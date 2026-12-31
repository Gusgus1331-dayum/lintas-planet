// Ladang Bangkai: ratusan kapal mati, semua hidungnya ke arah yang sama.
import type * as THREE from 'three';
import type { IdBenda } from '../../model.ts';
import type { DefHias, DefMedan } from '../../relief.ts';
import type { Suasana } from '../../tempat.ts';
import { dasar, pasir } from './dasar.ts';

export const SUASANA: Suasana = { ...dasar, medan: 'bangkai' };
export const MEDAN: DefMedan = pasir;
/** Benda yang cuma dipakai di sini. Namanya tidak boleh sama dengan benda tempat lain. */
export const HIASAN = {} satisfies Record<string, () => THREE.BufferGeometry>;
export const HIAS: DefHias<IdBenda | keyof typeof HIASAN> | undefined = undefined;
