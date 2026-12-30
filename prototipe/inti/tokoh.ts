// Lagu dan tokoh milik planet prototipe didaftarkan saat halamannya dibuka, supaya game utama tidak ikut membesar.
import { LAGU } from '../../src/data/lagu.ts';
import type { DefLagu } from '../../src/data/lagu.ts';
import { TOKOH } from '../../src/data/tokoh.ts';
import { potret } from '../../src/tampilan/potret.ts';
import type { DefPlanet, DefTokoh } from './tipe.ts';

const semua = TOKOH as unknown as Record<string, DefTokoh>, asli = new Set(Object.keys(TOKOH));
export function daftarkan(p: DefPlanet) { Object.assign(LAGU as Record<string, DefLagu>, p.lagu); Object.assign(semua, p.tokoh); }
export const tokoh = (siapa: string): DefTokoh => semua[siapa]!;
/** Tokoh yang belum punya potret memakai wajah polos sewarna namanya. */
export function gambarTokoh(siapa: string): string {
  if (asli.has(siapa)) return potret(siapa as keyof typeof TOKOH);
  const w = tokoh(siapa).warna;
  return `<svg class="potret" viewBox="0 0 240 280" role="img" aria-label="${tokoh(siapa).panggilan}"><rect width="240" height="280" fill="#2b2326"/><rect x="45" y="62" width="150" height="160" rx="18" fill="${w}"/><g class="alis"><rect x="74" y="104" width="34" height="8" fill="#1c1210"/><rect x="132" y="104" width="34" height="8" fill="#1c1210"/></g><circle cx="91" cy="130" r="11" fill="#1c1210"/><circle cx="149" cy="130" r="11" fill="#1c1210"/><rect class="mulut-diam" x="92" y="176" width="56" height="8" fill="#1c1210"/><rect class="mulut-buka" x="96" y="166" width="48" height="28" rx="8" fill="#1c1210"/></svg>`;
}
