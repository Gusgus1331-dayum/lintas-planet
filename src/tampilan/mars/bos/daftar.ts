// Boneka boss Mars. Kuncinya sama dengan `id` di src/data/bos.ts. Dirakit di awal stage yang ada boss-nya, bukan di layar memuat.
import type { Boneka, Pasang } from '../../boneka.ts';
import { deimos } from './deimos.ts';
import { fobos } from './fobos.ts';
import { komando } from './komando.ts';
import { kompor } from './kompor.ts';
import { suster } from './suster.ts';

export const BONEKA_MARS: Record<string, (pasang: Pasang) => Boneka> = { kompor, komando, suster, fobos, deimos };
