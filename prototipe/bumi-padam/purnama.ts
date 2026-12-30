// Purnama Gerhana: penjaga yang tertutup kawanan. Yang ditembak kawanannya, bukan dia.
import type { Masukan } from '../../src/aturan/simulasi.ts';
import { DT, jepit } from '../../src/aturan/tetap.ts';
import { HARGA, catat, pukulLawan, ucap } from '../inti/laga.ts';
import type { Laga, LawanKini } from '../inti/laga.ts';
import type { Babak } from '../inti/tipe.ts';
import { kejar, lampu, lampuNyala, terang } from './lampu.ts';

export const GERHANA = {
  z: 48, /** Kelompok laron terbang sedikit di depannya. */ depan: 9, rKelompok: 3,
  /** Jarak kelompok dari badannya: menempel, lalu bertambah kalau lampu Pipit terang. Fase dua hampir tidak tertarik lampu lagi. */ rapat: 2, tarik: [7, 2],
  /** Setelah dia menerjang cahaya kosong, kawanannya lepas dari badannya. */ longgar: { jarak: 8.5, ketukan: 6, kali: 1.6 },
  /** Kelompok buyar setelah menerima sekian, lalu terkumpul lagi. */ tabah: 170, balik: 6,
  /** Tembakan yang mengenai Purnama. Tiga kali beruntun membuatnya menjerit. */ sakit: 34, reda: 5,
  /** Ketukan sebelum mendarat saat dia mulai maju, dan sejauh apa. */ maju: 1.2, dekat: 15,
} as const;
/** Yang aktif: dua kelompok di fase pertama, tiga di fase kedua. */
export const jumlahKelompok = (d: Laga) => d.fase > 0 ? 3 : 2;
export const longgar = (d: Laga) => d.ketuk < (d.khas.longgar ?? -99);
const terjangKini = (d: Laga) => d.serangan.find((s) => s.id === 'terjang' && s.tampil && d.ketuk < s.t + 1);

/** Fase pertama dia berayun seperti dulu, tiga hitungan sekali jalan. Fase kedua dia cuma menoleh ke cahaya. */
export function gerakPurnama(d: Laga, l: LawanKini) {
  const s = terjangKini(d), k = d.khas; let x: number, z: number = GERHANA.z, laju = 14;
  if (d.fase === 0) { const n = d.ketuk / 6, i = Math.floor(n), f = Math.min(1, (n - i) * 1.3), u = f * f * (3 - 2 * f), arah = i % 2 ? 1 : -1; x = arah * (2 * u - 1) * 5; }
  else x = jepit(k.cx ?? 0, 10) * 0.6;
  if (d.celah) x = 0;
  if (s) { x = s.x; if (d.ketuk > s.t - GERHANA.maju) { z = GERHANA.dekat; laju = 40; } }
  l.x += jepit(x - l.x, laju * DT); l.z += jepit(z - l.z, (z < l.z ? 62 : 22) * DT); l.y = 2.5 + Math.sin(d.ketuk * Math.PI / 6) * (d.fase ? 0.5 : 1.4);
}
export function gerakKelompok(d: Laga, l: LawanKini) {
  const p = d.lawan[0]!, n = l.no - 1, putar = d.ketuk * Math.PI / (d.fase ? 9 : 12) + n * Math.PI * 2 / jumlahKelompok(d);
  const r = longgar(d) ? GERHANA.longgar.jarak : d.celah ? 5 : GERHANA.rapat + GERHANA.tarik[d.fase ? 1 : 0]! * terang(d), lama = d.khas[`jarak${l.no}`] ?? r, kini = lama + jepit(r - lama, 9 * DT); d.khas[`jarak${l.no}`] = kini;
  l.x = p.x + Math.cos(putar) * kini; l.y = p.y + Math.sin(putar) * kini * 0.45; l.z = p.z - GERHANA.depan;
}
export const khasGerhana: Babak['khas'] = (d: Laga, m: Masukan) => {
  const k = d.khas, dk = d.ketuk - (k.ketuk ?? d.ketuk); lampu(d, m);
  // Kelompok yang buyar kembali terkumpul.
  for (const l of d.lawan.slice(1)) l.tumbang = l.no > jumlahKelompok(d) || d.ketuk < (k[`buyar${l.no}`] ?? -99);
  k.sakit = Math.max(0, (k.sakit ?? 0) - GERHANA.reda * dk);
  if (k.sakit >= 100 && kejar(d, 'jerit')) { k.sakit = 0; k.jerit = (k.jerit ?? 0) + 1; }
  // Dia menerjang cahaya. Kalau lampunya sudah mati saat dia mengunci, yang ditabraknya cuma bekas cahaya.
  for (const s of d.serangan) if (s.id === 'terjang' && s.tampil && !s.terkunci) k.tipu = lampuNyala(d) ? -1 : s.no;
};
export const incarCahaya: Babak['incar'] = (d, s) => s.id === 'terjang' && !lampuNyala(d) ? d.khas.cx! : d.x;
export const saatTerjang: Babak['saatMendarat'] = (d, s) => {
  if (s.id !== 'terjang' || d.khas.tipu !== s.no) return;
  d.khas.longgar = d.ketuk + GERHANA.longgar.ketukan; d.khas.tertipu = (d.khas.tertipu ?? 0) + 1;
  for (const l of d.lawan.slice(1)) d.khas[`buyar${l.no}`] = -99;
  if (d.khas.tertipu === 1) ucap(d, ['Pipit', 'Kawanannya rontok dari badannya. Tembak!']);
};
export const tembakGerhana: Babak['saatTembakan'] = (d, l) => {
  if (!l) return true;
  const boss = d.lawan[0]!, k = d.khas, rusak = HARGA.rusakTembak * d.pengali.rusak * (d.celah ? HARGA.celah : 1) * (longgar(d) ? GERHANA.longgar.kali : 1);
  if (l.def.alat) {
    pukulLawan(d, boss, rusak); const n = `isi${l.no}`; k[n] = (k[n] ?? 0) + rusak;
    if (k[n]! >= GERHANA.tabah) { k[n] = 0; k[`buyar${l.no}`] = d.ketuk + GERHANA.balik; catat(d, 'pecah'); }
    return false;
  }
  if (d.celah) { pukulLawan(d, boss, rusak); return false; } // dia menahan diri, dan kawanannya naik ke permukaan
  k.sakit = (k.sakit ?? 0) + GERHANA.sakit; k.salah = (k.salah ?? 0) + 1; k.kenaDia = d.ketuk; d.hitung.kena++; catat(d, 'pantul');
  if (k.salah === 1) ucap(d, ['Pipit', 'Itu badannya, Sena! Laronnya aja!']); else if (k.salah % 6 === 0) ucap(d, ['Purnama', 'Tidak apa-apa. ...Tidak apa-apa.']);
  return false;
};
