// Potret tokoh Mars. Kuasnya di ../lukis.ts, kotaknya 240 x 280.
import { b, g, j, k, mata, mulut, nganga } from '../lukis.ts';

type TokohMars = 'Kompor' | 'Komando' | 'Suster' | 'Fobos' | 'Deimos' | 'Uni Bara';
const sementara = (warna: string) => () => j('M50 290 Q60 200 120 196 Q180 200 190 290Z', '#5a2a1c') + b(120, 120, 56, 62, warna) + mata(98, 116, 11) + mata(142, 116, 11) + mulut(g('M100 150 Q120 158 140 150', '#3a1410', 4), nganga(120, 146, 16, 18)) + k(70, 58, 100, 14, '#3a1c14', 6);
export const GAMBAR_MARS: Record<TokohMars, () => string> = { Kompor: sementara('#d0502c'), Komando: sementara('#8a6a50'), Suster: sementara('#e8d8c8'), Fobos: sementara('#b0603a'), Deimos: sementara('#c89a78'), 'Uni Bara': sementara('#c98a5c') };
export const LATAR_MARS: Record<TokohMars, [string, string]> = { Kompor: ['#e0682c', '#4a120c'], Komando: ['#b0502e', '#2a0e0a'], Suster: ['#8a3a2c', '#1a0a0a'], Fobos: ['#d9772a', '#3a1210'], Deimos: ['#8a5a4a', '#1c1018'], 'Uni Bara': ['#f0a060', '#6a2418'] };
