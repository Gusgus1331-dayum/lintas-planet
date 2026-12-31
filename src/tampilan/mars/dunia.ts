// Benda pemandangan Mars yang dipakai di luar petak medan: bulan raksasa di langit dan tiang rintangan.
import type * as THREE from 'three';
import { bagian, batu } from '../rakit.ts';
import { selubung } from '../tirai.ts';
import { deimos, mars } from './bola.ts';

export const BENDA_DUNIA = {
  fobosJauh: () => bagian(batu(10, 901, 0.4, 3, [1.25, 1, 1.05]), { w: 0xb0603a, k: 1 }),
  deimosJauh: deimos,
  /** Bola Mars di pembuka, dan udara tipis yang membungkusnya. */
  marsJauh: mars, udaraMars: () => selubung(10.35, 0xff8a50, 0.5),
} satisfies Record<string, () => THREE.BufferGeometry>;
