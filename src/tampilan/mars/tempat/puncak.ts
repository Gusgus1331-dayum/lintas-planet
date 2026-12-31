// Puncak Olympus: di atas badai, di bawah dua bulan.
import type * as THREE from 'three';
import type { IdBenda } from '../../model.ts';
import type { DefHias, DefMedan } from '../../relief.ts';
import type { Suasana } from '../../tempat.ts';
import { bukit, dasar, pasir } from './dasar.ts';

export const SUASANA: Suasana = { ...dasar, medan: 'olympus', bintang: 1.8, langit: { ...dasar.langit, atas: 0x0c0608, ufuk: 0xa83a20 } };
export const MEDAN: DefMedan = { ...pasir, tinggi: (x, s) => bukit(x, s) - 14 };
/** Benda yang cuma dipakai di sini. Namanya tidak boleh sama dengan benda tempat lain. */
export const HIASAN = {} satisfies Record<string, () => THREE.BufferGeometry>;
export const HIAS: DefHias<IdBenda | keyof typeof HIASAN> | undefined = undefined;
