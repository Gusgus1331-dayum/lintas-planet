// Gerbang Debu: bukit pasir di bawah Fobos yang baru terbit.
import type * as THREE from 'three';
import type { IdBenda } from '../../model.ts';
import { sisi } from '../../relief.ts';
import type { DefHias, DefMedan } from '../../relief.ts';
import type { Suasana } from '../../tempat.ts';
import { dasar, pasir } from './dasar.ts';

export const SUASANA: Suasana = { ...dasar, raksasa: { benda: 'fobosJauh', dari: [0.4, 0.12, -1], ke: [0.3, 0.3, -1], jarak: 900, skala: 22, putar: [0.2, 0.5, 0.1] } };
export const MEDAN: DefMedan = pasir;
/** Benda yang cuma dipakai di sini. Namanya tidak boleh sama dengan benda tempat lain. */
export const HIASAN = {} satisfies Record<string, () => THREE.BufferGeometry>;
export const HIAS: DefHias<IdBenda | keyof typeof HIASAN> | undefined = { bahan: { bongkah: [40, 'batu'] }, isi: (a, t, n, h) => { for (let i = 0; i < 20 * n; i++) { const x = sisi(a, 26, 180), s = a() * 80; t('bongkah', x, h(x, s), s, 0.6 + a() * 2, a() * 6, 0xc87048); } } };
