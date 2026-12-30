// Lampu: harga khas Bumi Padam. Menyala, tembakan kuat dan jauh terlihat, tapi kawanan mendekat. Mati, kawanan kehilangan jejak, tapi tembakan meraba.
import type { Masukan } from '../../src/aturan/simulasi.ts';
import { catat, lukai, serang, ucap } from '../inti/laga.ts';
import type { Laga } from '../inti/laga.ts';
import type { DefSerangan, Serangan } from '../inti/serangan.ts';

/** Semua per ketukan, kecuali disebut lain. */
export const LAMPU = {
  penuh: 100, naik: 8, turun: 13, /** Selama kawanan sudah sampai, tiap sekian ketukan satu laron menerjang. Kalau lampunya masih menyala, satu lagi hinggap. */ tiap: 4, /** Ketukan sampai terang penuh, dan sampai gelap. */ terang: 1, padam: 0.5,
  /** Bagian kekuatan tembakan saat gelap total. */ buta: 0.5,
  /** Dalam gelap, serangan baru terlihat di bagian ini dari aba-abanya, minimal sekian ketukan. Tempat aman yang hijau selalu terlihat penuh. */ lihat: { bagian: 0.5, minimal: 2, pecahan: 3.2 },
  /** `gigit`: nyawa tiap dua ketukan kalau badannya sudah penuh laron dan lampunya masih menyala. */ tempel: { maks: 3, laju: 0.1, redup: 0.2, gigit: 8, /** Ketukan lampu mati, dihitung sejak yang terakhir menempel. */ lepas: 2 },
  /** Terbang gelap lebih lama dari ini, Pipit menyerempet yang tidak terlihat: nyawa tiap dua ketukan, sampai lampunya menyala. Di antara kawanan yang tidur tidak berlaku. */ raba: { tahan: 14, ingatkan: 9, gigit: 6 },
  /** Lamanya kawanan mengerubungi tiang lampu yang menyala. */ pancing: 10,
  /** Pengali naiknya kawanan: yang sedang tidur kaget, yang ingat Merkurius, dan dengan tudung dari Pembawa Acara. */ tidur: 2.4, ingat: 1.4, tudung: 0.8,
  /** Di upacara kawanannya masih jauh di bawah. */ jauh: 0.6, /** Lampu kota menyala: kawanan tetap datang walau lampu Pipit mati. */ kota: { gelap: 8, naik: 1.4, /** Jarak antar terjangan, lebih rapat dari biasanya. */ tiap: 3 },
} as const;
export const TIDUR = 'Kawanan Tidur';

export const lampuNyala = (d: Laga) => !d.khas.mati;
/** 0 gelap, 1 terang penuh. */
export const terang = (d: Laga) => d.khas.terang ?? 1;
export const menempel = (d: Laga) => d.khas.tempel ?? 0;
/** Warga dipandu lampu kota, jadi kawanan mengejar sepanjang jalan. */
export const kotaNyala = (d: Laga) => d.babak.id === 'festival' && d.bekal.jejak === 'nyalakan';
export const kawananIngat = (d: Laga) => d.bekal.semua?.merkurius === 'habisi';
export const dipancing = (d: Laga) => d.ketuk < (d.khas.pancing ?? -99);
export const kawananTidur = (d: Laga) => d.antre[0]?.awal !== undefined && d.antre[0].awal <= d.ketuk && d.antre[0].nama === TIDUR;
/** Sebelum kabelnya disambung lagi, Pipit tidak bersuara. */
export const pipitBersuara = (d: Laga) => d.babak.id === 'festival' || d.babak.id === 'gerhana';
/** Sudah terlalu lama gelap. */
export const merabaraba = (d: Laga) => (d.khas.raba ?? 0) >= LAMPU.raba.ingatkan;
/** Kekuatan tembakan sekarang. */
export function kuatTembak(d: Laga): number {
  const t = kotaNyala(d) ? 1 : terang(d); return LAMPU.buta + (1 - LAMPU.buta) * t * (1 - LAMPU.tempel.redup * menempel(d));
}
/** Ada serangan yang tempat amannya sempit di sekitar ketukan ini. Kejaran tidak boleh menambahinya. */
export const sempit = (d: Laga, t: number) => d.serangan.some((s) => (s.def.bentuk === 'cincin' || s.def.bentuk === 'lindung' || s.def.bentuk === 'sisi') && t > s.t - 2 && t < s.t + s.def.lama + 1.5);
/** Serangan kejaran, digenapkan supaya mendarat pas ketukan. null kalau sekarang tidak adil. */
export function kejar(d: Laga, id: string, x: number | 'kamu' = 'kamu', y: number | 'kamu' = 'kamu'): Serangan | null {
  if (sempit(d, Math.ceil(d.ketuk + d.planet.serangan[id]!.aba))) return null;
  serang(d, id, { x, y }); const s = d.serangan.at(-1)!; s.t = Math.ceil(s.t); return s;
}

/** Lampu memperlihatkan serangan lebih awal. Yang sudah terlihat tidak pernah hilang lagi. */
export const abaGelap = (def: DefSerangan): number => LEGA.has(def.bentuk) ? def.aba : Math.min(def.aba, Math.max(def.hp ? LAMPU.lihat.pecahan : LAMPU.lihat.minimal, def.aba * LAMPU.lihat.bagian));
/** Yang tempat amannya jauh tetap terlihat dari awal, supaya selalu sempat dicapai. */ const LEGA = new Set(['cincin', 'lindung', 'sisi']);
function jarakPandang(d: Laga, melihat: boolean) {
  for (const s of d.serangan) if (!s.tampil) { const asli = d.planet.serangan[s.id]!, aba = melihat ? asli.aba : abaGelap(asli); if (s.def.aba !== aba) s.def = { ...asli, aba }; }
}

/** `penuh` dipanggil saat kawanan sampai. true berarti sudah diurus, jadi mereka tidak menerjang kapal. */
export function lampu(d: Laga, m: Masukan, penuh?: (d: Laga) => boolean) {
  const k = d.khas, dk = d.ketuk - (k.ketuk ?? d.ketuk); k.ketuk = d.ketuk; k.terang ??= 1; k.tempel ??= 0; k.kawanan ??= 0;
  if (m.kilat) { k.mati = k.mati ? 0 : 1; k.sejak = d.ketuk; k.kali = (k.kali ?? 0) + 1; }
  const nyala = lampuNyala(d); if (nyala || k.cx === undefined) { k.cx = d.x; k.cy = d.y; }
  k.terang = Math.max(0, Math.min(1, k.terang + (nyala ? dk / LAMPU.terang : -dk / LAMPU.padam)));
  // Kawanan mendekat ke cahaya, dan ke tiang lampu kalau ada yang menyala.
  const naik = LAMPU.naik * (kawananTidur(d) ? LAMPU.tidur : 1) * (kawananIngat(d) ? LAMPU.ingat : 1) * (d.bekal.menang?.includes('upacara') ? LAMPU.tudung : 1) * (kotaNyala(d) ? LAMPU.kota.naik : 1) * (penuh ? LAMPU.jauh : 1);
  const laju = dipancing(d) ? -LAMPU.turun : nyala ? naik : kotaNyala(d) ? LAMPU.kota.gelap * (kawananIngat(d) ? LAMPU.ingat : 1) : -LAMPU.turun;
  if (d.ketuk > 0) k.kawanan = Math.max(0, Math.min(LAMPU.penuh, k.kawanan + laju * dk));
  if (k.kawanan >= LAMPU.penuh && penuh?.(d)) k.kawanan = 0;
  if (k.kawanan >= LAMPU.penuh && d.ketuk >= (k.terjunLagi ?? -99)) {
    k.terjunLagi = d.ketuk + (kotaNyala(d) ? LAMPU.kota.tiap : LAMPU.tiap); k.terjun = (k.terjun ?? 0) + 1; kejar(d, 'laron'); if (nyala) hinggap(d);
  }
  if (nyala && k.tempel >= LAMPU.tempel.maks) { if (d.ketuk >= (k.gigit ??= d.ketuk + 2)) { k.gigit += 2; lukai(d, LAMPU.tempel.gigit / d.babak.kuat, 'kerubut', true); } } else delete k.gigit;
  k.raba = nyala || kawananTidur(d) ? 0 : (k.raba ?? 0) + dk;
  if (k.raba >= LAMPU.raba.tahan) { if (d.ketuk >= (k.serempet ??= d.ketuk)) { k.serempet += 2; k.kaliSerempet = (k.kaliSerempet ?? 0) + 1; lukai(d, LAMPU.raba.gigit / d.babak.kuat, 'serempet', true); if (k.kaliSerempet === 1) ucap(d, pipitBersuara(d) ? ['Pipit', 'Aku nyerempet sesuatu! Nyalain sebentar!'] : ['Sena', 'Aku nggak lihat apa-apa. Lampunya, sebentar aja.']); } } else delete k.serempet;
  jarakPandang(d, nyala || kotaNyala(d));
  // Yang belum mengunci kehilangan jejak begitu lampunya mati, lalu menerjang tempat cahaya terakhir.
  for (const s of d.serangan) if (s.id === 'laron' && s.tampil && !s.terkunci && (!nyala || dipancing(d))) {
    if (dipancing(d)) { s.x = k.px!; s.y = k.py!; } else { s.x = k.cx!; s.y = k.cy!; }
    s.terkunci = true; k.sesat = (k.sesat ?? 0) + 1; catat(d, 'kunci', s.id);
  }
  // Dihinggapi.
  if (d.kena > (k.kena ?? 0) && d.sebab === 'laron') hinggap(d);
  k.kena = d.kena;
  if (k.tempel && !nyala && d.ketuk >= Math.max(k.sejak ?? 0, k.tempelSejak ?? 0) + LAMPU.tempel.lepas) { k.tempel = 0; k.lepas = d.ketuk; }
  d.pengali.laju *= 1 - LAMPU.tempel.laju * k.tempel; d.pengali.rusak *= kuatTembak(d);
}
export function hinggap(d: Laga) {
  const k = d.khas; k.tempel = Math.min(LAMPU.tempel.maks, menempel(d) + 1); k.tempelSejak = d.ketuk; k.hinggap = (k.hinggap ?? 0) + 1;
  if (!k.pernah) { k.pernah = 1; ucap(d, pipitBersuara(d) ? ['Pipit', 'Ada yang hinggap. Matiin lampu, dua ketukan.'] : ['Sena', 'Dia nempel! Kalau lampunya mati, mungkin dia lepas.']); }
}
/** Tiang lampu yang ditembak menyala, dan kawanan pindah ke situ. */
export function nyalakanTiang(d: Laga, s: Serangan) { if (s.id !== 'tiang') return; d.khas.pancing = d.ketuk + LAMPU.pancing; d.khas.px = s.x; d.khas.py = s.y; d.khas.tiang = (d.khas.tiang ?? 0) + 1; }

export const meterLampu = (d: Laga) => {
  const n = menempel(d), nyala = lampuNyala(d);
  return { nama: `Lampu ${nyala ? 'nyala' : 'mati'}${n ? `, ${n} laron hinggap` : merabaraba(d) ? ', terlalu lama gelap' : dipancing(d) ? ', kawanan terpancing' : kawananTidur(d) ? ', kawanan tidur' : ', kawanan'}`, isi: (d.khas.kawanan ?? 0) / LAMPU.penuh, warna: nyala ? 'linear-gradient(#ffe3a0, #d99a35)' : 'linear-gradient(#8a86a8, #4d4a6b)' };
};
/** Lampu mati: lagunya teredam dan tinggal dasarnya. Kotak musiknya baru kembali bersama suara Pipit. */
export const rasaLampu = (d: Laga) => ({ lapis: !lampuNyala(d) ? 1 : pipitBersuara(d) ? 3 : 2, marah: d.lawan.length > 0 && d.fase > 0, gelap: !lampuNyala(d) });
