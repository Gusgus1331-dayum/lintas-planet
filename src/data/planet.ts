import { BUMI } from './bumi.ts';
import { MARS } from './mars.ts';
import type { DefLevel, DefPlanet } from './tipe.ts';

/** Planet yang sudah bisa dimainkan. Planet baru: buat berkasnya, lalu tambahkan di sini. */
export const PLANET: readonly [DefPlanet, ...DefPlanet[]] = [BUMI, MARS];

/** Busur cerita penuh. Rinciannya di docs/CERITA.md. */
export const RUTE = [
  ['Bumi', 'Menyangkal'], ['Mars', 'Marah'], ['Merkurius', 'Nekat'], ['Venus', 'Bertanya'],
  ['Jupiter', 'Terpuruk'], ['Saturnus', 'Merenung'], ['Uranus', 'Melepaskan'], ['Neptunus', 'Merelakan'],
] as const;

export function cariLevel(id: string): DefLevel {
  for (const p of PLANET) for (const l of p.level) if (l.id === id) return l;
  throw new Error(`Level "${id}" tidak ada. Daftarkan di src/data/<planet>.ts`);
}
