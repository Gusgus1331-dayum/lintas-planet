// Gema: mengulang gerakan dan tembakanmu beberapa ketukan kemudian. Rekamannya di sini, dan gambar serta tes membacanya dari sini juga.
import type { Masukan } from '../../src/aturan/simulasi.ts';
import { BATAS, DT, jepit } from '../../src/aturan/tetap.ts';
import { pukulLawan, serang, ucap } from '../inti/laga.ts';
import type { Laga, LawanKini } from '../inti/laga.ts';
import { buatSerangan } from '../inti/serangan.ts';
import type { Serangan } from '../inti/serangan.ts';

/** Semua dalam ketukan, kecuali disebut lain. */
export const GEMA = {
  /** Gema pertama, lalu gema kedua yang baru ada di fase dua. */ tunda: [4, 6], /** Tembakan beruntun direkam paling cepat tiap sekian ketukan. */ jarang: 1.5, /** Mulai mengulang setelah dua contoh. */ mulai: 20,
  /** Nyawa yang hilang saat lonceng menimpanya, dan saat dua gema bertabrakan. */ jebak: 150, tabrak: 170,
  /** Terpaku selama ini sesudah terjebak. */ tertegun: 4, /** Selama ini tidak terjebak, rekamannya bertambah satu lapis: tiap tembakan diulang sekali lagi. */ tumpuk: 24, lapis: [[6, 8, 10], [8, 10, 12]], /** Nyawa yang kembali tiap ketukan untuk tiap lapis: dia mengumpulkan suaranya lagi. */ pulih: 3, /** Bagian tembakan yang mengenai Gema yang masih melayang. */ tembus: 0.25, /** Satuan per detik. */ susul: 70,
  /** Satuan. */ lebarJebak: 0.6, pisah: 20, temu: 2.4,
  /** Pemain yang diam selama ini membuat Gema bergerak dan menyerang sendiri. */ sunyi: 4, tiapDetak: 3,
} as const;
const rekaman = new WeakMap<Laga, { x: number[]; y: number[] }>();
/** Letak pemain sekian ketukan yang lalu. */
export function dulu(d: Laga, ketukan: number): { x: number; y: number } {
  const r = rekaman.get(d); if (!r?.x.length) return { x: 0, y: 0 };
  const i = Math.max(0, r.x.length - 1 - Math.round(ketukan * d.spb / DT)); return { x: r.x[i]!, y: r.y[i]! };
}
/** 0 sampai 1: seberapa jauh Gema bergerak atas kemauannya sendiri. */
export const mandiri = (d: Laga) => Math.max(0, Math.min(1, ((d.khas.sunyi ?? 0) - GEMA.sunyi) / 2));
export const jumlahGema = (d: Laga) => d.fase ? 2 : 1;

/** Lapis rekaman tambahan, 0 sampai 3. */
export const lapisGema = (d: Laga) => Math.max(0, Math.min(3, Math.floor((d.ketuk - (d.khas.jebak ?? 44)) / GEMA.tumpuk)));
const tundaKini = (d: Laga) => { const f = d.fase ? 1 : 0; return [...GEMA.tunda.slice(0, f + 1), ...GEMA.lapis[f]!.slice(0, lapisGema(d))]; };
export const tertegun = (d: Laga) => d.ketuk < (d.khas.tertegun ?? -99);

export function gema(d: Laga, m: Masukan, dk: number) {
  if (tertegun(d)) d.celah ??= d.fase ? 'Dua gema bertabrakan!' : 'Dia terjebak gerakanmu!';
  let r = rekaman.get(d); if (!r) rekaman.set(d, r = { x: [], y: [] }); r.x.push(d.x); r.y.push(d.y);
  const k = d.khas; if (k.faseLalu !== d.fase) { if (d.fase) k.jebak = d.ketuk; k.faseLalu = d.fase; } const l = lapisGema(d); if (l > (k.lapis ?? 0)) ucap(d, ['Pipit', l === 1 ? 'Rekamannya makin panjang, dan dia pulih dari situ. Jebak dia, biar lupa.' : 'Dia hafal semuanya sekarang. Jebak dia!']); k.lapis = l;
  if (l && !d.celah) { const g = d.lawan[0]!; g.hp = Math.min(g.def.hp * (d.fase ? 0.5 : 1), g.hp + GEMA.pulih * l * dk); }
  k.sunyi = m.x || m.y || m.tembak || m.hindar ? 0 : (k.sunyi ?? 0) + dk;
  // Tembakan dan hindaran direkam. Di celah dia kehabisan suara, jadi tidak ada yang diulang.
  const ulang = (id: string) => { if (d.ketuk < GEMA.mulai || d.celah) return; for (const t of tundaKini(d)) d.serangan.push(buatSerangan(d.no++, id, d.planet.serangan[id]!, d.ketuk + t, { x: d.x, y: d.y })); };
  if (d.hitung.tembak > (k.rekamTembak ?? 0) && d.ketuk - (k.ulang ?? -99) >= GEMA.jarang) { k.ulang = d.ketuk; ulang('ulangTembak'); } k.rekamTembak = d.hitung.tembak;
  if (d.hindarAkhir > (k.rekamHindar ?? -99)) { k.rekamHindar = d.hindarAkhir; ulang('ulangHindar'); }
  // Diam tidak menghentikannya: dia mendengar detak, dan itu selalu ada.
  if (k.sunyi >= GEMA.sunyi && d.ketuk >= GEMA.mulai / 2 && d.ketuk >= (k.detak ?? 0)) { k.detak = d.ketuk + GEMA.tiapDetak; serang(d, 'detak', { x: d.x, y: d.y }); if (!k.diamSudah) { k.diamSudah = 1; ucap(d, ['Gema', 'Kamu diam. Detakmu tidak.']); } }
  for (const s of d.serangan) if (s.id === 'rekaman' && !s.terkunci) s.y = tempatRekaman(d, s).y;
  // Dua gema bertabrakan kalau kamu lari jauh lalu berhenti mendadak: yang telat menabrak yang lebih telat.
  if (d.fase) {
    const a = d.lawan[0]!, b = d.lawan[1]!, jarak = Math.hypot(a.x - b.x, a.y - b.y); if (jarak > GEMA.pisah) k.pisah = 1;
    if (k.pisah && jarak < GEMA.temu) { k.pisah = 0; terjebak(d, GEMA.tabrak); }
  }
}
function terjebak(d: Laga, rusak: number) { const k = d.khas; pukulLawan(d, d.lawan[0]!, rusak); k.jebak = d.ketuk; k.tertegun = d.ketuk + GEMA.tertegun; k.berapa = (k.berapa ?? 0) + 1; if (k.berapa % 3 === 1) ucap(d, ['Gema', ['Aduh. Itu gerakanmu, bukan gerakanku.', 'Kenapa kamu ke situ? Kenapa aku ke situ?', 'Kamu sengaja. Aku tidak tahu caranya sengaja.'][Math.floor(k.berapa / 3) % 3]!]); }
/** Empat tempat yang dilewati pemain dalam delapan ketukan terakhir. */
export const tempatRekaman = (d: Laga, s: Serangan) => dulu(d, 2 + (s.no % 4) * 2);
/** Lonceng yang jatuh menimpa Gema kalau empat ketukan lalu kamu ada di jalurnya. */
export function loncengJatuh(d: Laga, s: Serangan) { if (s.id === 'lonceng' && !d.fase && Math.abs(d.lawan[0]!.x - s.x) < s.def.r + GEMA.lebarJebak) terjebak(d, GEMA.jebak); }
export function gerakGema(d: Laga, l: LawanKini) {
  if (l.no >= jumlahGema(d)) { l.x = 60; l.y = 40; return; }
  if (tertegun(d)) return; // terpaku sebentar setelah terjebak
  const p = dulu(d, GEMA.tunda[l.no]!), w = mandiri(d), a = d.ketuk * Math.PI / (l.no ? 5 : 7);
  const x = jepit(p.x + Math.sin(a) * 11 * w, BATAS.x), y = jepit(p.y + Math.cos(a * 1.4) * 5 * w, BATAS.y) + 1, jauh = Math.hypot(x - l.x, y - l.y), langkah = l.x > 40 ? 1 : Math.min(1, GEMA.susul * DT / (jauh || 1));
  l.x += (x - l.x) * langkah; l.y += (y - l.y) * langkah; // sesudah terpaku dia menyusul rekamannya, tidak meloncat
}
