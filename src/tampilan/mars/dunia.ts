// Benda pemandangan Mars yang dipakai di luar petak medan: bulan raksasa di langit dan tiang rintangan.
import type * as THREE from 'three';
import { bagian, batu } from '../rakit.ts';

export const BENDA_DUNIA = {
  fobosJauh: () => bagian(batu(10, 901, 0.4, 3, [1.25, 1, 1.05]), { w: 0xb0603a, k: 1 }),
  deimosJauh: () => bagian(batu(10, 902, 0.25, 3, [1.1, 0.95, 1]), { w: 0xc89a78, k: 1 }),
} satisfies Record<string, () => THREE.BufferGeometry>;
