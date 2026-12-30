// Daftar semua planet prototipe. Menambah planet: buat foldernya, lalu tambah satu baris di sini.
import type { DefPlanet } from './inti/tipe.ts';
import { ARENA } from './arena/planet.ts';
import { JUPITER } from './jupiter/planet.ts';
import { MARS } from './mars/planet.ts';
import { MERKURIUS } from './merkurius/planet.ts';
import { VENUS } from './venus/planet.ts';
import { BUMI_PADAM } from './bumi-padam/planet.ts';
import { SATURNUS } from './saturnus/planet.ts';
import { URANUS } from './uranus/planet.ts';
import { NEPTUNUS } from './neptunus/planet.ts';

export const DAFTAR: readonly DefPlanet[] = [
  ARENA,
  MARS,
  MERKURIUS,
  VENUS,
  JUPITER,
  BUMI_PADAM,
  SATURNUS,
  URANUS,
  NEPTUNUS,
];
