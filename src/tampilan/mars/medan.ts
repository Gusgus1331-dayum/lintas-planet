// Tanah dan hiasan Mars, dikumpulkan dari tempat/. Petaknya diurus ../medan.ts.
import type { IdTempatMars } from '../../data/tipe.ts';
import type { IdBenda } from '../model.ts';
import type { DefHias, DefMedan } from '../relief.ts';
import * as bangkai from './tempat/bangkai.ts';
import * as barak from './tempat/barak.ts';
import * as benteng from './tempat/benteng.ts';
import * as gurun from './tempat/gurun.ts';
import * as jurang from './tempat/jurang.ts';
import * as karat from './tempat/karat.ts';
import * as puncak from './tempat/puncak.ts';

export type IdMedanMars = 'barak' | 'gurun' | 'karat' | 'bangkai' | 'jurang' | 'olympus';
export const MEDAN_MARS: Record<IdMedanMars, DefMedan> = { barak: barak.MEDAN, gurun: gurun.MEDAN, karat: karat.MEDAN, bangkai: bangkai.MEDAN, jurang: jurang.MEDAN, olympus: puncak.MEDAN };
/** Hiasan yang cuma dipakai di Mars. */
export const HIASAN_MARS = { ...barak.HIASAN, ...gurun.HIASAN, ...karat.HIASAN, ...bangkai.HIASAN, ...jurang.HIASAN, ...benteng.HIASAN, ...puncak.HIASAN };
type Id = IdBenda | keyof typeof HIASAN_MARS;
export const HIAS_MARS: Partial<Record<IdTempatMars, DefHias<Id>>> = { barak: barak.HIAS, gurun: gurun.HIAS, karat: karat.HIAS, bangkai: bangkai.HIAS, jurang: jurang.HIAS, puncak: puncak.HIAS };
