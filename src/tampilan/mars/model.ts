// Semua bentuk benda Mars, digabung ke BENDA di ../model.ts.
import { BENDA_DUNIA } from './dunia.ts';
import { BENDA_MUSUH } from './musuh.ts';

export const BENDA_MARS = { ...BENDA_MUSUH, ...BENDA_DUNIA };
