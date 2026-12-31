// Serangan Mars, dikumpulkan dari bahaya/. Aturannya: bendanya yang dilihat, tandanya cuma membantu.
import { WUJUD, titikLampu, xLindung } from '../../aturan/bahaya.ts';
import type { Dunia } from '../../aturan/simulasi.ts';
import { BATAS } from '../../aturan/tetap.ts';
import { HIJAU, RUPA } from '../tanda.ts';
import { jalan } from './bahaya/jalan.ts';
import { komando } from './bahaya/komando.ts';
import { kompor } from './bahaya/kompor.ts';
import { penjaga } from './bahaya/penjaga.ts';
import { suster } from './bahaya/suster.ts';
import type { AlatBahaya, AlatBunyi, BahayaIni, Ini, KelompokBahaya } from './bahaya/alat.ts';
export type { AlatBahaya, Ini } from './bahaya/alat.ts';

const SEMUA: readonly KelompokBahaya[] = [jalan, kompor, komando, suster, penjaga];
export const BENTUK_BAHAYA = Object.assign({}, ...SEMUA.map((k) => k.bentuk)) as KelompokBahaya['bentuk'];
const GAMBAR = Object.assign({}, ...SEMUA.map((k) => k.gambar)) as KelompokBahaya['gambar'], MENDARAT = Object.assign({}, ...SEMUA.map((k) => k.mendarat)) as KelompokBahaya['mendarat'];
/** Tiap bahaya: bunyi aba-aba, lalu bunyi mendarat. */
export const bunyiBahaya = (a: AlatBunyi) => Object.assign({}, ...SEMUA.map((k) => k.bunyi(a))) as ReturnType<KelompokBahaya['bunyi']>;

export function tiapBahaya(d: Dunia | null, dt: number, a: AlatBahaya) { for (const k of SEMUA) k.tiap?.(d, dt, a); }
export function gambarBahaya(b: BahayaIni, d: Dunia, s: Ini, a: AlatBahaya) { (GAMBAR[b.jenis] ?? polos)(b, d, s, a); }
export function mendaratMars(b: BahayaIni, d: Dunia, a: AlatBahaya) { (MENDARAT[b.jenis] ?? hambur)(b, d, a); }
/** Dipakai selama gambarnya sendiri belum ada: cuma tanda. */
function polos(b: BahayaIni, d: Dunia, s: Ini, a: AlatBahaya) {
  const o = { kuat: s.kuat, maju: s.maju, nyala: s.nyala, kilat: s.kilat, r: b.r, mundur: 3 }, k = d.ketuk;
  switch (WUJUD[b.jenis]) {
    case 'jalur': for (const x of b.xs) { a.tanda.tambah(RUPA.jalur, x, 0, 0, [b.r + 2.2, 0, 0], [0, 21, 0], o); a.tanda.tambah(RUPA.lantai, x, -10, 28, [b.r + 1.2, 0, 0], [0, 0, 30], o); } break;
    case 'baris': for (const y of b.ys) a.tanda.tambah(RUPA.jalur, 0, y, 0, [0, b.r + 2.2, 0], [34, 0, 0], o); break;
    case 'lingkaran': b.xs.forEach((x, i) => a.tanda.tambah(RUPA.sasar, x, b.ys[i]!, 0, [b.r * 3.6, 0, 0], [0, b.r * 3.6, 0], o)); break;
    case 'lindung': { const x = xLindung(b, k); a.tanda.tambah(RUPA.jalan, x, -10, 28, [b.r + 1.2, 0, 0], [0, 0, 30], { w: HIJAU, kuat: s.kuat, r: b.r }); a.tanda.tambah(RUPA.jalan, x, 0, 0, [b.r + 1.2, 0, 0], [0, 16, 0], { w: HIJAU, kuat: s.kuat * 0.4, r: b.r, mundur: 3 }); break; }
    case 'sela': for (const h of [-1, 1]) { const y = b.ys[0]! + h * (b.r + 12); a.tanda.tambah(RUPA.jalur, 0, y, 0, [0, 14, 0], [BATAS.x * 2, 0, 0], { ...o, r: 12 }); } break;
    case 'sorot': { const [x, y] = titikLampu(b, k); a.tanda.tambah(RUPA.aman, x, y, 0, [20, 0, 0], [0, 20, 0], { w: HIJAU, kuat: s.kuat, maju: s.maju, nyala: s.nyala * 0.7, r: b.r, mundur: 3 }); break; }
  }
}
function hambur(b: BahayaIni, _d: Dunia, a: AlatBahaya) {
  for (const [i, x] of b.xs.entries()) a.hambur({ x, y: b.ys[i] ?? -6, z: 2, n: 14, warna: 0xffa050, ukuran: 0.3, laju: 22, umur: 0.5, terang: 5, berat: 10 });
}
