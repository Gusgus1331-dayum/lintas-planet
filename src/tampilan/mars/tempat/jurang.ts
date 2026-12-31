// Valles Marineris: tebing berlapis setinggi langit.
import type * as THREE from 'three';
import type { IdBenda } from '../../model.ts';
import { fbm, mulus, teras } from '../../relief.ts';
import type { DefHias, DefMedan } from '../../relief.ts';
import type { Suasana } from '../../tempat.ts';
import { dasar, pasir } from './dasar.ts';

export const SUASANA: Suasana = { ...dasar, medan: 'jurang' };
export const MEDAN: DefMedan = { ...pasir, tinggi: (x, s) => -40 + teras(mulus(24, 130, Math.abs(x)) * 120 * (0.7 + 0.6 * fbm(x * 0.02, s * 0.012)), 14) };
/** Benda yang cuma dipakai di sini. Namanya tidak boleh sama dengan benda tempat lain. */
export const HIASAN = {} satisfies Record<string, () => THREE.BufferGeometry>;
export const HIAS: DefHias<IdBenda | keyof typeof HIASAN> | undefined = undefined;
