// Lagu tempat-tempat di Mars. Lagu boss ada di mars/, satu berkas dengan jurusnya. Bentuk datanya dijelaskan di lagu.ts.
import type { DefLagu } from './lagu.ts';
import { LAGU_KOMANDO } from './mars/komando.ts';
import { LAGU_KOMPOR } from './mars/kompor.ts';
import { LAGU_PENJAGA } from './mars/penjaga.ts';
import { sementara } from './mars/sementara.ts';
import { LAGU_SUSTER } from './mars/suster.ts';
import type { IdLaguMars } from './tipe.ts';

export const LAGU_MARS: Record<IdLaguMars, DefLagu> = {
  barak: sementara(96), gurun: sementara(112), karat: sementara(100), bangkai: sementara(92), jurang: sementara(118), benteng: sementara(84), puncak: sementara(126), senja: sementara(76),
  ...LAGU_KOMPOR, ...LAGU_KOMANDO, ...LAGU_SUSTER, ...LAGU_PENJAGA,
};
