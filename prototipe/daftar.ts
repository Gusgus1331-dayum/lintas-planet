// Daftar semua planet prototipe. Menambah planet: buat foldernya, lalu tambah satu baris di sini.
import type { DefPlanet } from './inti/tipe.ts';
import { ARENA } from './arena/planet.ts';
import { MARS } from './mars/planet.ts';
import { MERKURIUS } from './merkurius/planet.ts';
import { NEPTUNUS } from './neptunus/planet.ts';

export const DAFTAR: readonly DefPlanet[] = [
  ARENA,
  MARS,
  MERKURIUS,
  NEPTUNUS,
];
