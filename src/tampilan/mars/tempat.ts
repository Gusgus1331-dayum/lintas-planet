// Rasa tiap tempat di Mars, dikumpulkan dari tempat/. Rancangannya di docs/MARS.md bagian Tempat.
import type { IdTempatMars } from '../../data/tipe.ts';
import type { Suasana } from '../tempat.ts';
import { SUASANA as bangkai } from './tempat/bangkai.ts';
import { SUASANA as barak } from './tempat/barak.ts';
import { STAGE as stageBenteng, SUASANA as benteng } from './tempat/benteng.ts';
import { STAGE as stageGurun, SUASANA as gurun } from './tempat/gurun.ts';
import { STAGE as stageJurang, SUASANA as jurang } from './tempat/jurang.ts';
import { STAGE_KARAT, SUASANA as karat } from './tempat/karat.ts';
import { STAGE as stagePuncak, SUASANA as puncak } from './tempat/puncak.ts';
import { SUASANA as senja } from './tempat/senja.ts';

export const TEMPAT_MARS: Record<IdTempatMars, Suasana> = { barak, gurun, karat, bangkai, jurang, benteng, puncak };
/** Rasa khusus satu stage, kuncinya nama stage di src/data/mars.ts. */
export const STAGE_MARS: Record<string, Partial<Suasana>> = { ...stageGurun, ...stageBenteng, ...stageJurang, ...stagePuncak, ...STAGE_KARAT, 'Senja Biru': senja };
