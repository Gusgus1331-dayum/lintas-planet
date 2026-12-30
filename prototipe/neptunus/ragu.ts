// Ragu: harga khas Neptunus. Terus bergerak membuat yakin: tembakan jadi lebih sakit, dan di stage nyawa pulih pelan. Tempat aman mengajak diam, dan diam terlalu lama membuat Elang terdengar benar.
import { HARGA, ucap } from '../inti/laga.ts';
import type { Laga } from '../inti/laga.ts';
import type { DefSerangan } from '../inti/serangan.ts';
import type { Kata } from '../inti/tipe.ts';

/** Satu ukuran dari -4 (ragu) sampai 4 (penuh). Semua dalam ketukan. */
export const RAGU = {
  ragu: -4, penuh: 4, /** Mulai dari sini tembakannya lebih sakit. */ yakin: 2, rusak: 1.5, /** Di babak tanpa boss, yakin memulihkan nyawa sekian tiap ketukan. */ sembuh: 0.5,
  /** Dianggap diam kalau letaknya masih kurang dari `jauh` satuan dari letaknya `ingat` ketukan lalu. Goyang di tempat tidak dihitung bergerak. */ ingat: 3, jauh: 4.5, /** Naik sekian kali lebih cepat selama masih di bawah nol. */ bangkit: 2, /** Tambahan tiap menghindar pas ketukan. */ pas: 2,
  /** Ragu hilang setelah bergerak sekian ketukan, dihitung sejak ragunya muncul. */ lepas: 2,
  /** Aba-aba jadi sekian bagian, tapi tidak pernah dipotong sampai di bawah `abaMin` ketukan. */ aba: 0.8, abaMin: 2, /** Tirai yang memudarkan layar, 0 sampai 1. */ pudar: 0.26,
} as const;
const BISIK: readonly Kata[] = [['Elang', 'Kamu capek, Nak. Tidak apa-apa berhenti sebentar.'], ['Elang', 'Berhenti itu bukan kalah. Duduklah.'], ['Elang', 'Kamu juga tidak yakin. Saya bisa dengar.'], ['Elang', 'Delapan planet, Nak. Siapa yang menghangatkan mereka?']];
// Letak kapal beberapa ketukan terakhir. Dipakai ragu, dan gema yang mengulang gerakanmu.
const TIAP = 4, SIMPAN = 32, sel = (n: number) => ((n % SIMPAN) + SIMPAN) % SIMPAN;
export function rekam(d: Laga) { const n = sel(Math.floor(d.ketuk * TIAP)); d.khas[`rx${n}`] = d.x; d.khas[`ry${n}`] = d.y; }
export function letakDulu(d: Laga, ketukan: number) { const n = sel(Math.floor((d.ketuk - ketukan) * TIAP)); return { x: d.khas[`rx${n}`] ?? 0, y: d.khas[`ry${n}`] ?? -2 }; }
export const pindah = (d: Laga) => { const l = letakDulu(d, RAGU.ingat); return Math.hypot(d.x - l.x, d.y - l.y) > RAGU.jauh; };

export const sedangRagu = (d: Laga) => !!d.khas.ragu;
export const sedangYakin = (d: Laga) => !sedangRagu(d) && (d.khas.maju ?? 0) >= RAGU.yakin;

/** Aba-aba yang lebih samar. Yang batasnya sudah pendek tidak berubah. */
export const samarkan = (s: DefSerangan): DefSerangan => ({ ...s, aba: Math.min(s.aba, Math.max(RAGU.abaMin, s.aba * RAGU.aba)) });
const simpan = new WeakMap<DefSerangan, DefSerangan>();
const versiSamar = (s: DefSerangan) => { let v = simpan.get(s); if (!v) simpan.set(s, v = samarkan(s)); return v; };

export function ragu(d: Laga) {
  const k = d.khas, dk = d.ketuk - (k.ketuk ?? d.ketuk), gerak = pindah(d), pas = d.hitung.pas - (k.pas ?? 0); k.ketuk = d.ketuk; k.pas = d.hitung.pas; k.maju ??= 0;
  if (k.ragu) { if (gerak) k.langkah! += dk; if (k.langkah! >= RAGU.lepas) k.ragu = k.maju = 0; }
  else {
    k.maju = Math.min(RAGU.penuh, k.maju + (gerak ? k.maju < 0 ? RAGU.bangkit : 1 : -1) * dk + pas * RAGU.pas);
    if (k.maju <= RAGU.ragu) { k.ragu = 1; k.langkah = 0; k.kaliRagu = (k.kaliRagu ?? 0) + 1; ucap(d, BISIK[(k.kaliRagu - 1) % BISIK.length]!); }
  }
  if (sedangYakin(d)) { d.pengali.rusak = RAGU.rusak; if (!d.lawan.length) d.nyawa = Math.min(HARGA.nyawa, d.nyawa + RAGU.sembuh * dk); }
  // Cuma yang belum terlihat. Yang sudah digambar tidak pernah berubah di tengah jalan.
  for (const s of d.serangan) if (!s.tampil) { const asli = d.planet.serangan[s.id]!; s.def = k.ragu ? versiSamar(asli) : asli; }
}
export function meterRagu(d: Laga) {
  if (sedangRagu(d)) return { nama: 'Ragu! Jauhi tempat ini', isi: d.khas.langkah! / RAGU.lepas, warna: 'linear-gradient(#c4508c, #8a2f60)' };
  const m = d.khas.maju ?? 0, isi = (m - RAGU.ragu) / (RAGU.penuh - RAGU.ragu);
  return m >= RAGU.yakin ? { nama: d.lawan.length ? 'Yakin: tembakan lebih sakit' : 'Yakin: nyawa pulih pelan', isi, warna: 'linear-gradient(#b08f3e, #7d6222)' } : { nama: m < 0 ? 'Mulai ragu' : 'Berpindah supaya yakin', isi, warna: 'linear-gradient(#8a68d8, #5a33a8)' };
}
