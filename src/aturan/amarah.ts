// Amarah dan pasir: aturan khas Mars. Marah bikin kuat, lalu bikin rugi. Rancangannya di docs/MARS.md.
import type { Kapal } from './kapal.ts';
import type { Dunia } from './simulasi.ts';
import { DT } from './tetap.ts';

export const AMARAH = {
  panas: 40, /** Batas panas dengan Sumbu Pendek. */ sumbu: 30, penuh: 100,
  kena: 22, mental: 6, ejek: 10, /** Per ketukan, untuk tiap Toa Kecil yang hidup. */ toa: 2.5,
  pas: 18, /** Per ketukan, setelah berhenti menembak selama `sabar` ketukan. */ reda: 3, sabar: 2, /** Dipakai satu tembakan balas. */ balas: 30,
  hindarTenang: 0.8, hindarPanas: 1.5, rusakPanas: 1.5, rusakSumbu: 1.7, rusakLedak: 2,
  /** Lama meledak dalam ketukan, dan amarah sesudahnya. */ ledak: 8, sisa: 30,
  /** Ketukan di luar perlindungan sampai macet, ketukan sampai pasirnya rontok sendiri, dan lama berhenti menembak untuk membersihkannya. */ pasir: 4, rontok: 40, bersih: 2,
} as const;
export type Tingkat = 'Tenang' | 'Panas' | 'Meledak';
export interface Amarah {
  /** 0 sampai 100. */ nilai: number; tingkat: Tingkat; /** Sisa ketukan meledak. */ ledak: number; /** Ketukan sejak tembakan terakhir. */ diam: number;
  /** 0 sampai 1, penuh berarti macet. */ pasir: number; macet: boolean; bersih: number;
  /** Ketukan terakhir yang tembakannya memantul, supaya satu ketukan cuma dihitung sekali. */ mental: number;
}

export const batasPanas = (k: Kapal) => k.sumbu ? AMARAH.sumbu : AMARAH.panas;
const tingkat = (a: Amarah, k: Kapal): Tingkat => a.ledak > 0 ? 'Meledak' : a.nilai >= batasPanas(k) ? 'Panas' : 'Tenang';
export function amarahBaru(k: Kapal): Amarah {
  const a: Amarah = { nilai: k.mulaiPanas ? batasPanas(k) + 5 : 0, tingkat: 'Tenang', ledak: 0, diam: 0, pasir: 0, macet: false, bersih: 0, mental: -99 };
  a.tingkat = tingkat(a, k); return a;
}
/** Yang sedang meledak tidak bisa tambah marah. */
export function tambahAmarah(d: Dunia, n: number) {
  const a = d.amarah; if (!a || a.ledak > 0) return;
  a.nilai = Math.max(0, Math.min(AMARAH.penuh, a.nilai + (n > 0 ? n * d.kapal.amarahNaik : n))); a.tingkat = tingkat(a, d.kapal);
}
export const kaliRusak = (d: Dunia) => !d.amarah || d.amarah.tingkat === 'Tenang' ? 1 : d.amarah.tingkat === 'Meledak' ? AMARAH.rusakLedak : d.kapal.sumbu ? AMARAH.rusakSumbu : AMARAH.rusakPanas;
export const kaliHindar = (d: Dunia) => !d.amarah || d.amarah.tingkat === 'Meledak' ? 1 : d.amarah.tingkat === 'Tenang' ? AMARAH.hindarTenang : AMARAH.hindarPanas;
/** Mesin berpasir macet di tiap ketukan keempat. */
export const sedangMacet = (d: Dunia) => !!d.amarah?.macet && ((Math.floor(d.ketuk) % 4) + 4) % 4 === 3;

/** Satu langkah. `badai`: true kalau kapal di luar perlindungan, false kalau terlindung, null kalau tidak ada badai. Mengembalikan kejadian yang baru terjadi. */
export function urusAmarah(d: Dunia, menembak: boolean, badai: boolean | null): 'meledak' | 'habis' | 'macet' | 'bersih' | null {
  const a = d.amarah; if (!a) return null;
  const dk = DT / d.spb, k = d.kapal; let kabar: ReturnType<typeof urusAmarah> = null;
  a.diam = menembak ? 0 : a.diam + dk;
  if (a.ledak > 0) { if ((a.ledak -= dk) <= 0) { a.ledak = 0; a.nilai = AMARAH.sisa; d.tenaga = 0; kabar = 'habis'; } }
  else {
    if (a.diam > AMARAH.sabar) a.nilai = Math.max(0, a.nilai - AMARAH.reda * k.reda * dk);
    if (a.nilai >= AMARAH.penuh) { a.ledak = AMARAH.ledak; kabar = 'meledak'; }
  }
  a.tingkat = tingkat(a, k);
  if (a.macet) { a.bersih = a.diam > 0 ? a.bersih + dk : 0; if (a.bersih >= AMARAH.bersih) { a.macet = false; a.pasir = a.bersih = 0; kabar = 'bersih'; } }
  else {
    // Di balik perlindungan pasirnya berhenti masuk. Baru rontok pelan-pelan setelah badainya lewat.
    a.pasir = Math.max(0, a.pasir + (badai ? k.kelambu ? 0 : dk / (AMARAH.pasir * k.saring) : badai === null ? -dk / AMARAH.rontok : 0));
    if (a.pasir >= 1) { a.macet = true; a.pasir = 1; a.bersih = 0; kabar = 'macet'; }
  }
  return kabar;
}
