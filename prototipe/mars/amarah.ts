// Amarah: harga khas Mars. Naik kalau kena, meleset, atau diejek. Turun kalau menghindar pas ketukan atau berhenti menembak.
import type { Masukan } from '../../src/aturan/simulasi.ts';
import { habiskan, ucap } from '../inti/laga.ts';
import type { Laga } from '../inti/laga.ts';
import { pada } from '../inti/serangan.ts';

export const AMARAH = {
  panas: 40, penuh: 100, kena: 22, luput: 6, ejek: 10, pas: 18, /** Per ketukan, setelah berhenti menembak selama `sabar` ketukan. */ reda: 2, sabar: 2,
  tenang: { hindar: 0.8 }, panasnya: { rusak: 1.5, hindar: 1.5 }, meledak: { rusak: 2, ketukan: 8, sisa: 30 },
  /** Ketukan di luar perlindungan sampai mesinnya kemasukan pasir. */ pasir: 4,
} as const;
export type Tingkat = 'Tenang' | 'Panas' | 'Meledak';
export const tingkat = (d: Laga): Tingkat => d.khas.ledak ? 'Meledak' : (d.khas.marah ?? 0) >= AMARAH.panas ? 'Panas' : 'Tenang';

export function amarah(d: Laga, m: Masukan) {
  const k = d.khas, h = d.hitung, luka = d.kena + (d.planet.kapal!.perisai - d.perisai), lalu = k.ketuk ?? d.ketuk, dk = d.ketuk - lalu; k.ketuk = d.ketuk;
  const naik = (id: string, kini: number) => { const n = kini - (k[id] ?? kini); k[id] = kini; return n; };
  k.diam = m.tembak ? 0 : (k.diam ?? 0) + dk;
  const tambah = naik('luka', luka) * AMARAH.kena + naik('luput', h.luput) * AMARAH.luput + (d.babak.id === 'kompor' ? naik('ejek', h.ucap) * AMARAH.ejek : 0) - naik('pas', h.pas) * AMARAH.pas - (k.diam > AMARAH.sabar ? AMARAH.reda * dk : 0);
  if (k.ledak) {
    if (d.ketuk >= k.ledak) { k.ledak = 0; k.marah = AMARAH.meledak.sisa; habiskan(d, d.tenaga); }
  } else {
    k.marah = Math.max(0, (k.marah ?? 0) + tambah);
    if (k.marah >= AMARAH.penuh) { k.ledak = d.ketuk + AMARAH.meledak.ketukan; if (!k.pernah) { k.pernah = 1; ucap(d, ['Pipit', 'Sena. Napas dulu. Tenaganya bakal habis.']); } }
  }
  const t = tingkat(d);
  if (t === 'Tenang') d.pengali.hindar = AMARAH.tenang.hindar;
  else if (t === 'Panas') { d.pengali.rusak = AMARAH.panasnya.rusak; d.pengali.hindar = AMARAH.panasnya.hindar; }
  else { d.pengali.rusak = AMARAH.meledak.rusak; d.kunciPulih = true; }
  pasir(d, dk);
}
/** Pasir di mesin: tiap ketukan keempat tembakan macet, sampai berhenti menembak dua ketukan. */
function pasir(d: Laga, dk: number) {
  const k = d.khas, badai = d.serangan.find((s) => s.id === 'badai' && s.tampil && d.ketuk < s.t + s.def.lama);
  // Di balik bangkai pasirnya berhenti masuk. Baru rontok pelan-pelan setelah badainya lewat.
  const luar = !!badai && Math.abs(d.x - pada(badai, d.ketuk).x) > badai.def.r; k.pasir = Math.max(0, (k.pasir ?? 0) + (luar ? dk / AMARAH.pasir : badai ? 0 : -dk / 40));
  if ((k.pasir ?? 0) >= 1 && !k.macet) { k.macet = 1; k.bersih = 0; ucap(d, ['Pipit', 'Pasirnya masuk mesin. Jangan nembak dulu, dua ketukan.']); }
  if (k.macet) { k.bersih = k.diam ? k.bersih! + dk : 0; if (k.bersih >= 2) k.macet = k.pasir = 0; }
  d.macet = !!k.macet && ((Math.floor(d.ketuk) % 4) + 4) % 4 === 3;
}
const WARNA: Record<Tingkat, string> = { Tenang: 'linear-gradient(#9fb4c8, #5f7890)', Panas: 'linear-gradient(#ffc06a, #d9772a)', Meledak: 'linear-gradient(#fff1d0, #ffb066)' };
export const meterAmarah = (d: Laga) => { const t = tingkat(d); return { nama: `${t}${d.khas.macet ? ', mesin berpasir' : ''}`, isi: d.khas.ledak ? (d.khas.ledak - d.ketuk) / AMARAH.meledak.ketukan : (d.khas.marah ?? 0) / AMARAH.penuh, warna: WARNA[t] }; };
/** Makin marah, makin banyak drumnya. */
export const rasaAmarah = (d: Laga) => { const t = tingkat(d); return { lapis: t === 'Tenang' ? 1 : t === 'Panas' ? 2 : 3, marah: t === 'Meledak' }; };
