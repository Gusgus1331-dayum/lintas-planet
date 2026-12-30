// Kancil: balapan lawan komet yang curang terang-terangan. Nyawanya adalah jarak yang masih harus dikejar.
import type { Masukan } from '../../src/aturan/simulasi.ts';
import { pukulLawan, serang, ucap } from '../inti/laga.ts';
import type { Laga } from '../inti/laga.ts';
import { kalahkan, lepas, lintasKancil, menangkan, meterArus, terbang } from './arus.ts';

/** Jarak per ketukan. Fase kedua menuntut cara lain: menempel tidak cukup lagi, jalurnya harus dipotong. */
export const LOMBA = {
  jarak: 1500, garis: 128, /** Mengalah cuma berarti di sini. */ tikungan: 112, ngalah: 6, jauh: 5,
  tempel: { x: 3, y: 4 }, /** [fase awal, fase asap]. */ kejar: [8, 3], /** Pengali kalau menempel sambil lepas tangan. */ luncur: 2.4, potong: [45, 105], jedaPotong: 3, celah: 2,
  putar: [Math.PI * 2 / 17, Math.PI * 2 / 12], /** Waktu ngambek atau pamer dia lupa berbelok, jadi gampang ditempel. */ lengah: 0.4, ngambek: 2.5, curang: [[36, 60], [68, 60], [96, 50]],
} as const;
const CURANG = ['Itu bukan curang. Itu jalan baru!', 'Garisnya kupindah. Sedikit doang!', 'Yang tadi nggak dihitung!'];
export const menempel = (d: Laga) => { const l = d.lawan[0]!; return Math.abs(d.x - l.x) < LOMBA.tempel.x && Math.abs(d.y - l.y) < LOMBA.tempel.y; };
export const diTikungan = (d: Laga) => d.ketuk >= LOMBA.tikungan && d.ketuk < LOMBA.garis;

export function balapan(d: Laga, m: Masukan) {
  const k = d.khas, l = d.lawan[0]!, f = Math.min(1, d.fase), lalu = k.selisih ?? 0;
  k.putar ??= LOMBA.putar[0]; const dk = terbang(d, m); const lengah = d.celah || d.ketuk - (k.ngambek ?? -9) < LOMBA.ngambek ? LOMBA.lengah : 1; k.putar += (LOMBA.putar[f]! * lengah - k.putar) * Math.min(1, dk * 0.8); if (d.ketuk > 0) k.sudut = (k.sudut ?? 0) + k.putar * dk;
  Object.assign(l, lintasKancil(k.sudut ?? 0));
  if (d.ketuk < 2) return;
  const kali = d.celah ? LOMBA.celah : 1;
  if (menempel(d)) { l.hp -= LOMBA.kejar[f]! * (lepas(d) ? LOMBA.luncur : 1) * kali * dk; k.tempel = (k.tempel ?? 0) + dk; }
  // Memotong: menghindar menyeberangi jalurnya. Dia ngambek, melambat, dan melempar es.
  k.selisih = d.x - l.x;
  if (d.hindar > 0 && lalu * k.selisih < 0 && Math.abs(k.selisih) < 6 && d.ketuk > (k.potongLagi ?? -1)) {
    k.potongLagi = d.ketuk + LOMBA.jedaPotong; k.potong = (k.potong ?? 0) + 1; k.ngambek = d.ketuk; pukulLawan(d, l, LOMBA.potong[f]! * kali); serang(d, 'es', { x: 'kamu', y: 'kamu' });
    if (k.potong === 1) ucap(d, ['Kancil', 'Hei! Itu jalurku! Nih, es!']); else if (k.potong === 4) ucap(d, ['Kancil', 'Aku nggak ngambek! Ini memang mukaku!']);
  }
  const c = LOMBA.curang[k.curang ?? 0]; if (c && d.ketuk >= c[0]) { ucap(d, ['Kancil', CURANG[k.curang ?? 0]!]); k.curang = (k.curang ?? 0) + 1; k.lompat = d.ketuk; l.hp = Math.min(l.def.hp, l.hp + c[1]); }
  if (l.hp <= 0) { ucap(d, ['Kancil', 'Kok kamu di depan? Curang! Ajarin!']); k.cara = 1; menangkan(d); return; }
  if (diTikungan(d)) {
    if (!k.belokan) { k.belokan = 1; ucap(d, ['Kancil', 'Tikungan terakhir! Nggak ada yang pernah ngalah di sini!']); }
    k.ngalah = lepas(d) && Math.abs(k.selisih) > LOMBA.jauh ? (k.ngalah ?? 0) + dk : 0;
    if (k.ngalah >= LOMBA.ngalah) { ucap(d, ['Kancil', 'Lho. Kok kamu berhenti? Terus... aku menangnya dari siapa?']); k.cara = 2; menangkan(d); return; }
  }
  if (d.ketuk >= LOMBA.garis) { ucap(d, ['Kancil', 'Aku menang! Aturannya gampang, kan?']); kalahkan(d, 'garis'); }
}
export const meterKancil = (d: Laga) => { const m = meterArus(d), sisa = Math.max(0, LOMBA.garis - Math.max(0, d.ketuk)); return { ...m, nama: `${diTikungan(d) ? 'Tikungan terakhir' : `${Math.ceil(sisa / 8) * 100} m lagi`}, ${d.khas.tergesa ? 'tergesa' : menempel(d) ? lepas(d) ? 'terseret arusnya' : 'menempel' : lepas(d) ? 'lepas tangan' : d.khas.melawan ? 'melawan arus' : 'ketinggalan'}` }; };
