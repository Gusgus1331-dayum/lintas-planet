// Suara dan ucapan tokoh Mars. Digabung ke TOKOH dan UCAP_BOS di tokoh.ts.
import type { DefTokoh, UcapBos } from './tokoh.ts';

type NamaMars = 'Kompor' | 'Komando' | 'Suster' | 'Fobos' | 'Deimos' | 'Uni Bara';
export const TOKOH_MARS: Record<NamaMars, DefTokoh> = {
  Kompor: { panggilan: 'Kompor', warna: '#ff7a4a', tempo: 20, suara: { bunyi: 'gerigi', dasar: 62, rentang: 9, lama: 0.04, tiap: 2, kuat: 0.6 } },
  Komando: { panggilan: 'Radio Komando', warna: '#e0b890', tempo: 48, suara: { bunyi: 'cap', dasar: 41, rentang: 2, lama: 0.1, tiap: 3, kuat: 0.6 } },
  Suster: { panggilan: 'Suster Nol', warna: '#ffe0d0', tempo: 54, suara: { bunyi: 'bip', dasar: 64, rentang: 3, lama: 0.12, tiap: 3, kuat: 0.5, gema: 0.5 } },
  Fobos: { panggilan: 'Fobos', warna: '#ff9a5a', tempo: 26, suara: { bunyi: 'mulut', rongga: 0.86, dasar: 48, rentang: 6, lama: 0.06, tiap: 2, kuat: 0.6 } },
  Deimos: { panggilan: 'Deimos', warna: '#d8b8a0', tempo: 56, suara: { bunyi: 'mulut', rongga: 0.76, dasar: 40, rentang: 2, lama: 0.16, tiap: 3, kuat: 0.5, gema: 0.4 } },
  'Uni Bara': { panggilan: 'Uni Bara', warna: '#ffc070', tempo: 34, suara: { bunyi: 'mulut', rongga: 1.2, dasar: 55, rentang: 6, lama: 0.08, tiap: 2, kuat: 0.55 } },
};
/** Celetukan Uni Bara di warungnya. */
export const CELETUKAN_BARA: readonly string[] = ['...'];
const kosong: UcapBos = { datang: [], marah: [], rehat: [['Pipit', 'Sekarang, Sena!']], hampir: [], kalah: [] };
export const UCAP_MARS: Record<string, UcapBos> = { kompor: kosong, komando: kosong, suster: kosong, fobos: kosong };
