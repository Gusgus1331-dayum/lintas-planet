// Kejadian tiap bagian Jupiter: balapan dan bidikan terakhir lawan Jali, taruhan di jalan layang, mata badai yang bernapas, dan pulau-pulau Io.
import type { Masukan } from '../../src/aturan/simulasi.ts';
import { DT, jepit } from '../../src/aturan/tetap.ts';
import { HARGA, catat, serang, ucap } from '../inti/laga.ts';
import type { Laga, LawanKini } from '../inti/laga.ts';
import { gravitasi, palu, terdorong } from './gravitasi.ts';

const lunak = (kini: number, tuju: number, detik: number) => kini + (tuju - kini) * (1 - Math.exp(-DT / detik));
const kalimatKini = (d: Laga) => d.antre.find((a) => a.awal <= d.ketuk);

/** Ucapan tiap kali boss terbuka. Bergantian, supaya tidak mengulang kalimat yang sama. */
const NAPAS: Record<string, readonly string[]> = {
  jali0: ['Bentar. Bentar. Tenaga gue...', 'Mesin Dewan. Katanya nggak bisa habis.', 'Jangan dilihatin. Nembak aja.'],
  jali1: ['Gue juga punya sel pulih, tahu.', 'Satu lagi. Habis ini beneran habis.', 'Kosong. ...Pura-pura aja, ah.'],
  io0: ['Berat. Dari dulu juga berat.', 'Palu ini dulu untuk memasang jembatan.', 'Tangan kiriku sudah tidur duluan.'],
  io1: ['Sebentar. Mereka cuma datang kalau aku memejamkan mata.', 'Tiga malam aku menghitung. Hitunganku habis.', 'Kamu tidak capek? Aku capek.'],
};
function bernapas(d: Laga, siapa: string) {
  const k = d.khas, kini = d.celah ? 1 : 0; if (kini && !k.terbuka) { const n = `napas${d.fase}`, kata = NAPAS[`${d.babak.id}${d.fase}`]!; ucap(d, [siapa, kata[(k[n] ?? 0) % kata.length]!]); k[n] = (k[n] ?? 0) + 1; } k.terbuka = kini;
}
/** Di dekat Io semuanya berat: tembakan biasa jatuh sebelum sampai, dan cuma sebagian kecil yang terasa. Yang dilempar sumur sampai utuh. */
export const BERAT_IO = 0.15;
export const sampaiKeIo = (d: Laga) => terdorong(d);
export function lawanIo(d: Laga) { gravitasi(d); bernapas(d, 'Io'); if (d.hitung.kena > 8 && !sampaiKeIo(d) && !d.khas.kataSampai) { d.khas.kataSampai = 1; ucap(d, ['Pipit', 'Tembakanku jatuh duluan. Meluncur dulu di pinggir sumur, baru tembak.']); } }

// ---------- Jali: balapan, lalu duel, lalu satu tembakan ----------
export const BALAP = {
  awal: 58, dekat: 40, jauh: 84, /** Per ketukan. */ kabur: 1.2, tembak: 2.6, dorong: 1.2, /** Sekali. */ luncur: 9, kena: 5,
  /** Lebih jauh dari ini, tembakan tinggal sebagian sakitnya. */ batas: 62, sisa: 0.2,
  /** Selama Jali memulihkan diri: luka yang membatalkannya, dan nyawa yang kembali kalau tidak batal. */ batal: 130, pulih: 260,
  /** Ketukan. Tembakan dikunci dulu supaya yang masih menahan tombol tidak salah memilih. */ bicara: 8, pilih: 4,
} as const;
const JALUR = [-7, 6, 0, 9, -9, 3, -3, 8];
export const jarakJali = (d: Laga) => d.khas.jarak ?? BALAP.awal;
/** Kosong kalau belum waktunya. `siap` berarti menembak dan menahan sudah dihitung sebagai pilihan. */
export function bidikan(d: Laga): { siap: boolean; sisa: number } | null {
  const a = d.khas.akhir; if (!a) return null; const q = d.ketuk - a; return { siap: q >= BALAP.bicara, sisa: q < BALAP.bicara ? 1 : Math.max(0, 1 - (q - BALAP.bicara) / BALAP.pilih) };
}
export function balapan(d: Laga, m: Masukan) {
  const k = d.khas, lalu = k.ketuk ?? d.ketuk; gravitasi(d); const dk = d.ketuk - lalu, l = d.lawan[0]!, b = bidikan(d);
  if (b) {
    d.serangan = []; d.antre = []; d.peluru = []; d.ujung = 1e6; d.kunciTembak = true; if (!m.tembak) k.lepas = 1;
    if (k.kata === 0 && d.ketuk > k.akhir! + 3) { k.kata = 1; ucap(d, ['Pipit', 'Satu tembakan, dan dia jatuh. Kalau kamu tahan, dia masih bisa nembak.']); }
    if (!b.siap) return;
    if (k.kata === 1) { k.kata = 2; ucap(d, ['Jali', 'Buruan. Tembak, atau gue yang nembak.']); }
    if (m.tembak && k.lepas) { k.putus = 1; l.hp = 0; catat(d, 'tembak'); } else if (b.sisa <= 0) { k.putus = 2; d.hasil = 'menang'; catat(d, 'menang'); }
    return;
  }
  bernapas(d, 'Jali'); k.jarak ??= BALAP.awal; k.jarak += (d.menembak ? BALAP.tembak : terdorong(d) ? -BALAP.dorong : BALAP.kabur) * dk;
  if ((k.luncuran ?? 0) > (k.luncurLalu ?? 0)) k.jarak -= BALAP.luncur; k.luncurLalu = k.luncuran ?? 0;
  if (d.kena > (k.kenaLalu ?? 0)) k.jarak += BALAP.kena; k.kenaLalu = d.kena;
  // Fase duel: dia berhenti kabur dan menempel.
  k.jarak = Math.max(BALAP.dekat, Math.min(d.fase ? BALAP.batas - 4 : BALAP.jauh, k.jarak));
  // Dia juga punya sel pulih, dengan aturan yang sama: kena saat memulihkan, selnya hangus.
  const pulih = kalimatKini(d)?.nama === 'Sel Pulih Jali'; if (pulih && !k.pulih) { k.sel = (k.sel ?? 0) + 1; k.pulih = 1; k.hpPulih = l.hp; }
  if (pulih && k.pulih === 1 && k.hpPulih! - l.hp >= BALAP.batal) { k.pulih = 2; ucap(d, ['Jali', 'Woi! Orang lagi ngobatin diri!']); }
  if (!pulih && k.pulih) { if (k.pulih === 1 && k.sel! <= 2) { l.hp = Math.min(l.def.hp / 2, l.hp + BALAP.pulih); ucap(d, ['Jali', 'Penuh lagi. Makasih udah nunggu.']); } k.pulih = 0; }
}
export function gerakJali(d: Laga, l: LawanKini) {
  const k = d.khas;
  if (l.hp <= 1 && !k.putus) { l.hp = 1; if (!k.akhir) { k.akhir = d.ketuk; k.kata = 0; k.lepas = 0; d.celah = null; ucap(d, ['Jali', 'Mesin gue mati. ...Ya udah.']); } }
  l.z = k.akhir ? lunak(l.z, 34, 0.8) : jarakJali(d);
  if (k.akhir) { l.x = lunak(l.x, d.x, 1.2); l.y = lunak(l.y, 1 + Math.sin(d.ketuk * 0.6), 0.8); return; }
  if (d.celah) { l.y = lunak(l.y, Math.sin(d.ketuk * 2.4), 0.3); return; } // oleng, sama seperti pemain yang kehabisan tenaga
  if (d.fase) { l.x = lunak(l.x, jepit(d.x, 11), 0.7); l.y = lunak(l.y, d.y * 0.7 + 1.5, 0.7); return; } // meniru gerak pemain, sedikit terlambat
  l.x = lunak(l.x, JALUR[Math.floor(Math.max(0, d.ketuk) / 4) % JALUR.length]!, 0.16); l.y = 1 + Math.sin(d.ketuk * Math.PI / 6) * 2; // melompat jalur tiap empat ketukan
}
/** Bagian tembakan yang terasa oleh Jali. */
export const jauhDariJali = (d: Laga) => jarakJali(d) > BALAP.batas;

// ---------- Jalan Layang Neon: taruhan ----------
export const TARUHAN = { lama: 16, petir: 4, nyawa: 25, /** Meluncur di sekian sumur berturut-turut, tanpa melewatkan lebih dari satu, dibayar nyawa. */ rantai: 3, bonus: 12, putus: 18, /** Terlalu lama tidak meluncur: petir penagih datang tiap sekian ketukan sampai meluncur lagi. */ sabar: 24, tagih: 3 } as const;
/** Ketukan sampai gerbang taruhan lewat, atau null. */
export const gerbang = (d: Laga): number | null => d.khas.taruhan ? d.khas.taruhan - d.ketuk : null;
export const jalurCepat = (d: Laga) => d.ketuk < (d.khas.cepat ?? -99);
export function taruhan(d: Laga) {
  gravitasi(d); const k = d.khas, t = kalimatKini(d);
  // Kota ini membayar siapa pun yang terus melompat dari sumur ke sumur.
  if ((k.luncuran ?? 0) > (k.luncurLalu ?? 0)) { const s = Math.floor(d.ketuk / 8); if (s !== k.sumurLalu) { k.rantai = d.ketuk - (k.rantai ? k.luncurKapan! : -99) < TARUHAN.putus ? (k.rantai ?? 0) + 1 : 1; k.luncurKapan = d.ketuk; k.sumurLalu = s; if (k.rantai % TARUHAN.rantai === 0) { d.nyawa = Math.min(HARGA.nyawa, d.nyawa + TARUHAN.bonus); ucap(d, ['Papan', `${k.rantai} SUMUR BERTURUT-TURUT. NYAWA GRATIS UNTUK ANDA.`]); } } } k.luncurLalu = k.luncuran ?? 0;
  k.luncurKapan ??= d.ketuk; const telat = d.ketuk - Math.max(k.luncurKapan, 8) > TARUHAN.sabar;
  if (telat && !k.ditagih) { ucap(d, ['Papan', 'ANDA BERDIRI TERLALU LAMA. TAGIHAN DIKIRIM.']); k.penagih = d.ketuk; } k.ditagih = +telat;
  if (telat && d.ketuk >= k.penagih!) { k.penagih! += TARUHAN.tagih; serang(d, 'petir', { x: 'kamu' }); }
  if (t?.nama === 'Taruhan') k.taruhan = t.akhir;
  if (k.taruhan && d.ketuk >= k.taruhan) {
    k.taruhan = 0;
    if (d.x < 0) { k.cepat = d.ketuk + TARUHAN.lama; k.cepatKena = d.kena; k.petir = d.ketuk + 1; k.bertaruh = 1; ucap(d, ['Papan', 'JALUR CEPAT. ENAM BELAS KETUKAN. JANGAN KENA.']); }
    else ucap(d, ['Papan', 'JALUR AMAN. TIDAK ADA YANG MENANG DI SINI.']);
  }
  if (!k.bertaruh) return;
  if (jalurCepat(d)) { d.pengali.laju *= 1.12; if (d.ketuk >= k.petir!) { k.petir! += TARUHAN.petir; serang(d, 'petir', { x: 'kamu' }); } if (d.kena > k.cepatKena!) { k.bertaruh = 0; k.cepat = 0; ucap(d, ['Papan', 'TARUHAN HANGUS. SILAKAN COBA LAGI.']); } }
  else { k.bertaruh = 0; k.menangTaruhan = (k.menangTaruhan ?? 0) + 1; if (d.sel < HARGA.sel) d.sel++; else d.nyawa = Math.min(HARGA.nyawa, d.nyawa + TARUHAN.nyawa); ucap(d, ['Pipit', k.menangTaruhan === 1 ? 'Menang satu sel pulih. Jangan ketagihan.' : 'Menang lagi. Aku mulai khawatir.']); }
}

// ---------- Mata Badai ----------
export const MATA = { sedang: 8.2, napas: 1.8, /** Ketukan sekali napas. */ tiap: 16, /** Petir mengejar yang ada di luar, tiap sekian ketukan. */ petir: 2, angin: 3, /** Matanya menyempit kalau kamu diam: mulai setelah sekian ketukan tanpa meluncur, sekian tiap ketukan, sampai sebanyak ini. */ sabar: 16, susut: 0.4, maksSusut: 7, /** Selama terdorong matanya selebar ini lagi, supaya luncurannya tidak berakhir di dalam badai. */ lebar: 5 } as const;
const susutMata = (d: Laga) => Math.min(MATA.maksSusut, Math.max(0, d.ketuk - Math.max(16, d.khas.luncurKapan ?? 0) - MATA.sabar) * MATA.susut);
export const jariMata = (d: Laga) => d.khas.mata ?? MATA.sedang;
export const diMata = (d: Laga, x = d.x, y = d.y) => Math.hypot(x, y) < jariMata(d);
export function mataBadai(d: Laga) {
  gravitasi(d); const k = d.khas, tutup = kalimatKini(d)?.nama === 'Mata Menutup' && d.ketuk > kalimatKini(d)!.awal + 2;
  k.luncurKapan ??= d.ketuk; if ((k.luncuran ?? 0) > (k.luncurLalu ?? 0)) k.luncurKapan = d.ketuk; k.luncurLalu = k.luncuran ?? 0; const susut = susutMata(d);
  if (susut > 1 && !k.kataSusut) { k.kataSusut = 1; ucap(d, ['Pipit', 'Matanya menyempit. Meluncur di pinggir sumur, nanti dia melebar lagi.']); }
  k.mata = lunak(jariMata(d), tutup ? 0 : MATA.sedang - susut + (terdorong(d) ? MATA.lebar : 0) + MATA.napas * Math.sin(d.ketuk * Math.PI * 2 / MATA.tiap), tutup ? 0.5 : 0.35);
  if (diMata(d)) { k.sunyi ??= Math.ceil(d.ketuk); k.petir = Math.max(k.petir ?? 0, d.ketuk + 0.5); return; }
  k.sunyi = undefined!; if (terdorong(d)) { k.petir = d.ketuk + 1.5; return; } // badainya kalah cepat dari kapal yang baru meluncur
  const r = Math.hypot(d.x, d.y) || 1; d.dorong.x += -d.y / r * MATA.angin; d.dorong.y += d.x / r * MATA.angin; // angin memutar kapal mengelilingi mata
  if (d.ketuk >= (k.petir ?? 0)) { k.petir = d.ketuk + MATA.petir; serang(d, 'petir', { x: 'kamu' }); }
}

// ---------- Io ----------
const PULAU = [0, 12, -12, 0, -12, 12];
/** Fase satu: melangkah berat tepat di ketukan, selalu ke arah palunya. Fase dua: melompat antar pulau tiap delapan ketukan, dan selalu berdiri di pulau yang tidak runtuh. */
export function gerakIo(d: Laga, l: LawanKini) {
  if (d.fase) {
    const k = Math.max(0, d.ketuk), n = Math.floor(k / 8), f = Math.min(1, (k - n * 8) / 1.2), dari = PULAU[(n + PULAU.length - 1) % PULAU.length]!, ke = PULAU[n % PULAU.length]!;
    const aman = d.serangan.find((s) => s.id === 'runtuh' && s.tampil && d.ketuk < s.t + 5);
    if (aman && !d.celah) { l.x = lunak(l.x, aman.x, 0.3); l.y = lunak(l.y, d.ketuk < aman.t ? 5 : 1.5, 0.15); return; }
    l.x = d.celah ? lunak(l.x, 0, 0.4) : lunak(l.x, dari + (ke - dari) * f, 0.12); l.y = lunak(l.y, 1.5 + Math.sin(f * Math.PI) * 6, 0.1); return;
  }
  const p = palu(d), langkah = d.ketuk - Math.floor(d.ketuk) < 0.35, tuju = p ? p.x : jepit(d.x, 8);
  if (langkah && !d.celah) l.x += jepit(tuju - l.x, (p ? 34 : 9) * DT); l.y = lunak(l.y, langkah ? 2.4 : 1.4, 0.08);
}
