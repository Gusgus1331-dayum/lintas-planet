// Modul: harga khas Uranus. Yang dilepas hilang dari kapal, lalu dipakai lawan. Di sini juga ada beku, arah bawah yang berputar, dan jarak sinyal Kala.
// Gambar, bot, dan tes memakai fungsi yang sama dengan aturannya.
import type { Masukan } from '../../src/aturan/simulasi.ts';
import { BATAS, DT } from '../../src/aturan/tetap.ts';
import { HARGA, catat, habiskan, hargaHindar, pukulLawan, ucap } from '../inti/laga.ts';
import type { Laga } from '../inti/laga.ts';
import type { Serangan } from '../inti/serangan.ts';
import type { DefPlanet, Kata } from '../inti/tipe.ts';

export const ID_MODUL = ['laras', 'mesin', 'pelat', 'pemanas', 'pegas'] as const;
export type IdModul = typeof ID_MODUL[number];
export interface DefModul { nama: string; /** Gunanya selama terpasang. */ guna: string; /** Serangan yang keluar kalau dilepas. */ jadi: string; ancam: string; /** Diucapkan saat dilepas. */ lepas: Kata; /** Diucapkan saat dilepas di Nol Meter. */ pamit: Kata }
export const MODUL: Record<IdModul, DefModul> = {
  laras: { nama: 'Laras Kembar', guna: 'Tembakan lebih sakit', jadi: 'larasmu', ancam: 'Jalur tegak', lepas: ['Pipit', 'Larasnya jatuh. Aku tinggal bisa nembak pelan.'], pamit: ['Pipit', 'Itu bekas Mars. Nggak kangen.'] },
  mesin: { nama: 'Mesin Sayap', guna: 'Tidak gampang terseret', jadi: 'mesinmu', ancam: 'Sambaran cepat', lepas: ['Pipit', 'Mesin sayap lepas. Sekarang aku gampang keseret.'], pamit: ['Pipit', 'Pelan juga sampai. Dulu selalu begitu.'] },
  pelat: { nama: 'Pelat Depan', guna: 'Menahan satu pukulan', jadi: 'pelatmu', ancam: 'Menutup separuh layar', lepas: ['Pipit', 'Pelatnya lepas. Hidungku dingin.'], pamit: ['Sena', 'Penyoknya masih ada. Itu yang di Kompor.'] },
  pemanas: { nama: 'Pemanas', guna: 'Tenaga cepat pulih', jadi: 'pemanasmu', ancam: 'Uap mendatar', lepas: ['Pipit', 'Pemanasnya lepas. Aneh, badanku tetap anget.'], pamit: ['Pipit', 'Dilepas pun masih anget. Dari mana, ya.'] },
  pegas: { nama: 'Pegas Sirip', guna: 'Menghindar lebih murah', jadi: 'pegasmu', ancam: 'Cuma lingkaran yang aman', lepas: ['Pipit', 'Pegasnya loncat sendiri. Dasar pegas.'], pamit: ['Sena', 'Mbok Obeng bakal ngomel.'] },
};
export const BEKU = { /** Ketukan tanpa bergerak. */ diam: 2, /** Dengan kopi Mang Selo. */ kopi: 3, /** Ketukan. */ telat: 0.5, /** Di Padang Rebah dan Miranda: selama kapal masih di dalam lingkaran sebesar ini, dia dianggap diam. */ r: 3, /** Nyawa yang pulih selama diam di dalamnya, per ketukan, dikali lamanya diam. Berhenti begitu beku. */ istirahat: 1, /** Kopi Mang Selo juga membuat istirahatnya lebih hangat. */ hangat: 2.5, /** Ketukan terbang sampai esnya meleleh sendiri. */ leleh: 6 } as const;
/** `mesin` bagian tarikan ke bawah yang masih terasa. */
export const GUNA = { laras: 1.25, mesin: 0.4, pemanas: 1.35, pegas: 0.7 } as const;
/** Tarikan ke bawah, satuan per detik. `aba` dan `lama` dalam ketukan. */
export const BAWAH = { aba: 4, lama: 2, tarik: { landasan: 2, padang: 4, miranda: 3, nol: 2.6 } as Record<string, number> } as const;
export const NAMA_ARAH = ['bawah', 'kanan', 'atas', 'kiri'] as const;
/** Nama kalimat yang punya aturan sendiri. */
export const ACARA = { lepas: 'Lepas Satu Modul', putar: 'Dunia Berputar', tawaran: 'Tawaran Miranda', tarik: 'Benang Tarik' } as const;
/** Kalau planetnya dibuka dari tengah dan belum ada catatan pilihan. */
const URUT_BAWAAN: readonly IdModul[] = ['laras', 'pegas', 'mesin', 'pelat', 'pemanas'];
const LAMA_PILIH = 8;

// ---------- Modul ----------
export const terpasang = (d: Laga): IdModul[] => ID_MODUL.filter((id) => !d.khas[id]);
/** Yang paling dulu dilepas ditulis pertama. */
export const terlepas = (d: Laga): IdModul[] => ID_MODUL.filter((id) => d.khas[id]).sort((a, b) => d.khas[a]! - d.khas[b]!);
/** Memulai babak dengan `n` modul sudah lepas, sesuai yang dipilih pemain di babak sebelumnya. */
export function siapkanModul(d: Laga, n: number, arah = 0) {
  const t = d.bekal.titipan ?? {}, dulu = ID_MODUL.filter((id) => t[id]).sort((a, b) => t[a]! - t[b]!);
  [...new Set([...dulu, ...URUT_BAWAAN])].slice(0, n).forEach((id, i) => { d.khas[id] = i + 1; });
  if (!d.khas.pelat) d.perisai++;
  d.khas.arah = arah; d.khas.putar = -99;
}
export const titip = (d: Laga): Record<string, number> => ({ ...Object.fromEntries(terlepas(d).map((id, i) => [id, i + 1])), ...(d.khas.putus ? { putus: 1 } : {}) });
const acara = (d: Laga, nama: string) => d.antre.find((a) => a.nama === nama && a.awal <= d.ketuk);
/** Lajur pilihan yang sedang terbuka. Modul di lajur tempat kapal berada yang akan dilepas. */
export function jendela(d: Laga): { mulai: number; calon: IdModul[]; pilih: IdModul; sisa: number } | null {
  const k = d.khas, a = acara(d, ACARA.lepas), mulai = d.babak.id === 'nol' ? k.minta || null : a && k.usaiLepas !== a.awal ? a.awal : null, calon = terpasang(d);
  if (mulai === null || !calon.length) return null;
  return { mulai, calon, pilih: calon[Math.max(0, Math.min(calon.length - 1, Math.floor((d.x + BATAS.x) / (BATAS.x * 2) * calon.length)))]!, sisa: Math.max(0, 1 - (d.ketuk - mulai) / LAMA_PILIH) };
}
export const tengahLajur = (i: number, n: number) => -BATAS.x + (i + 0.5) * BATAS.x * 2 / n;
export function lepaskan(d: Laga, id: IdModul) {
  const k = d.khas; k[id] = terlepas(d).length + 1; k.lepasPada = d.ketuk; k.lepasNo = ID_MODUL.indexOf(id); if (id === 'pelat' && d.perisai > 0) d.perisai--;
  ucap(d, d.babak.id === 'nol' ? MODUL[id].pamit : MODUL[id].lepas);
}
export function pasangLagi(d: Laga, id: IdModul) { const s = terlepas(d).filter((x) => x !== id); for (const x of ID_MODUL) d.khas[x] = s.indexOf(x) + 1; if (id === 'pelat') d.perisai++; }

function pilihModul(d: Laga, m: Masukan) {
  const j = jendela(d), k = d.khas; if (!j || !((m.kilat && d.ketuk > j.mulai + 1) || j.sisa <= 0)) return;
  if (d.babak.id === 'nol') k.minta = 0; else k.usaiLepas = j.mulai;
  lepaskan(d, j.pilih);
}
function guna(d: Laga) {
  const ada = new Set(terpasang(d)), p = d.pengali;
  if (ada.has('laras')) p.rusak *= GUNA.laras; if (ada.has('pemanas')) p.pulihTenaga *= GUNA.pemanas; if (ada.has('pegas')) p.hindar *= GUNA.pegas;
}

// ---------- Barang buangan ----------
/** Serangan `barang1` sampai `barang3` cuma tempat kosong. Isinya modul yang dilepas pemain, diganti sebelum terlihat. */
export const nomorBarang = (id: string) => id.startsWith('barang') ? Number(id.slice(6)) : 0;
export function jadikan(p: DefPlanet, s: Serangan, id: IdModul) {
  const def = p.serangan[MODUL[id].jadi]!; Object.assign(s, { id: MODUL[id].jadi, def, ikutX: false, ikutY: false, x: 0, y: 0 });
  if (def.bentuk === 'jalur') s.ikutX = true; else if (def.bentuk === 'baris') s.ikutY = true; else if (def.bentuk === 'lingkaran') s.ikutX = s.ikutY = true;
  else if (def.bentuk === 'sisi') s.sisi = s.no % 2 ? 'kiri' : 'kanan'; else { s.x = [-7, 0, 7][s.no % 3]!; s.y = 0; }
  s.terkunci = !s.ikutX && !s.ikutY;
}
/** Jahitan yang ditembaki sampai putus: modulnya diam dulu, dan serangannya batal. */
export const SOBEK = { kena: 7, lama: 12, luka: 90, /** Bagian tembakan yang sampai ke badan Miranda, menurut banyaknya modul yang masih terjahit. */ tembus: [1, 0.6, 0.25] } as const;
export const sobek = (d: Laga, no: number) => d.ketuk < (d.khas[`sobek${no}`] ?? -99);
/** Di fase pertama modulmu jadi tameng Miranda. Yang jahitannya putus tidak melindungi. */
export const tameng = (d: Laga) => d.fase || d.celah ? 1 : SOBEK.tembus[Math.min(2, terlepas(d).filter((_, i) => i < 2 && !sobek(d, i + 1)).length)]!;
export function robek(d: Laga, no: number) {
  const k = d.khas; if ((k[`jahit${no}`] = (k[`jahit${no}`] ?? 0) + 1) < SOBEK.kena) return;
  k[`jahit${no}`] = 0; k[`sobek${no}`] = d.ketuk + SOBEK.lama; const id = terlepas(d)[no - 1];
  d.serangan = d.serangan.filter((s) => s.mendarat || !(nomorBarang(s.id) === no || id && s.id === MODUL[id].jadi)); pukulLawan(d, d.lawan[0]!, SOBEK.luka);
  if (!k.pernahSobek) { k.pernahSobek = 1; ucap(d, ['Miranda', 'Jahitanku. Itu baru kupasang.']); }
}
function pasangBarang(d: Laga) {
  if (!d.serangan.some((s) => nomorBarang(s.id))) return;
  const ada = terlepas(d);
  d.serangan = d.serangan.filter((s) => { const n = nomorBarang(s.id); if (!n || d.ketuk < s.t - s.def.aba - 0.3) return true; const no = ada.length ? (n - 1) % ada.length : -1; if (no < 0 || sobek(d, no + 1)) return false; jadikan(d.planet, s, ada[no]!); return true; });
}

// ---------- Beku ----------
export const batasDiam = (d: Laga) => d.bekal.menang?.includes('selo') ? BEKU.kopi : BEKU.diam;
/** Babak yang bekunya jadi pilihan: diam memulihkan nyawa, tapi esnya naik. */
export const adaLingkar = (d: Laga) => d.babak.id === 'padang' || d.babak.id === 'miranda';
/** Seberapa dekat ke beku, 0 sampai 1. */
export const naikBeku = (d: Laga) => d.khas.beku ? 1 : Math.min(1, (d.khas.diam ?? 0) / batasDiam(d));
/** Lingkaran es di tempat kapal berdiam. Ikut terseret ke bawah bersama kapal, jadi cuma terbang sendiri yang dihitung pindah. */
export function lingkarBeku(d: Laga): { x: number; y: number } | null { return adaLingkar(d) && d.khas.jx !== undefined ? { x: d.khas.jx, y: d.khas.jy! } : null; }
function masihDiam(d: Laga, gerak: boolean): boolean {
  if (!adaLingkar(d)) return !gerak; const k = d.khas;
  k.jx = Math.max(-BATAS.x, Math.min(BATAS.x, (k.jx ?? d.x) + d.dorong.x * DT)); k.jy = Math.max(-BATAS.y, Math.min(BATAS.y, (k.jy ?? d.y) + d.dorong.y * DT));
  if (Math.hypot(d.x - k.jx, d.y - k.jy) <= BEKU.r) return true; k.jx = d.x; k.jy = d.y; return false;
}
/** Hindaran yang tertahan es, dijalankan ke arah yang tadi ditekan. */
function hindarTertahan(d: Laga, x: number, y: number) { const p = Math.hypot(x, y), harga = hargaHindar(d); d.hx = p ? x / p : 1; d.hy = p ? y / p : 0; d.hindar = HARGA.lamaHindar; d.jedaHindar = HARGA.lamaHindar + HARGA.jeda; d.hindarAkhir = d.ketuk; catat(d, 'hindar'); habiskan(d, harga); }
const INGAT = 32;
/** Padang Rebah dan Miranda: selama beku semua tombol telat, sampai esnya dipecah pas ketukan atau meleleh karena kapal terus terbang. */
function terbangBeku(d: Laga, m: Masukan, dk: number, cair: () => void) {
  const k = d.khas, n = (k.langkahBeku ?? 0) + 1, telat = Math.min(INGAT - 1, Math.round(BEKU.telat * d.spb / DT)); if (!k.leleh) { for (let i = 0; i < INGAT; i++) k[`ingat${i}`] = 4; k.sx = k.sy = 0; }
  k.langkahBeku = n; k[`ingat${n % INGAT}`] = (m.x + 1) * 3 + m.y + 1 + (m.tembak ? 9 : 0);
  const lama = k[`ingat${(n - telat + INGAT) % INGAT}`]!, arah = lama % 9, x = Math.floor(arah / 3) - 1, y = arah % 3 - 1, p = Math.hypot(x, y) || 1, laju = HARGA.laju * (lama > 8 ? HARGA.lambatTembak : 1), a = 1 - Math.exp(-14 * DT);
  if (m.hindar && !k.cair && d.jedaHindar <= DT * 2) { k.cair = d.ketuk + BEKU.telat; k.bx = m.x; k.by = m.y; }
  if (k.cair && d.ketuk >= k.cair) { k.cair = 0; if (d.ketuk >= d.olengSampai) hindarTertahan(d, k.bx ?? 0, k.by ?? 0); }
  else if (d.hindar <= 0) d.jedaHindar = Math.max(d.jedaHindar, DT * 1.5);
  d.pengali.laju = 0; d.kunciTembak = lama <= 8; k.leleh = Math.max(DT, (k.leleh ?? 0) + (x || y ? dk : 0)); if (d.hindar > 0) return;
  k.sx = (k.sx ?? 0) + (x / p * laju - (k.sx ?? 0)) * a; k.sy = (k.sy ?? 0) + (y / p * laju - (k.sy ?? 0)) * a; d.dorong.x += k.sx; d.dorong.y += k.sy;
  if (k.leleh >= BEKU.leleh) { cair(); d.vx = k.sx; d.vy = k.sy; }
}
/** Diam terlalu lama membekukan kapal. Tombol pertama sesudahnya telat, kecuali menghindar pas ketukan. */
function beku(d: Laga, m: Masukan, dk: number) {
  const k = d.khas, gerak = !!(m.x || m.y);
  if (!k.beku) {
    const diam = masihDiam(d, gerak); k.diam = !diam || d.hindar > 0 || jendela(d) ? 0 : (k.diam ?? 0) + dk; if (k.diam < batasDiam(d)) { if (adaLingkar(d)) d.nyawa = Math.min(HARGA.nyawa, d.nyawa + BEKU.istirahat * (batasDiam(d) > BEKU.diam ? BEKU.hangat : 1) * k.diam * dk); return; }
    k.beku = 1; k.cair = k.tunda = 0; if (!k.pernahBeku) { k.pernahBeku = 1; ucap(d, ['Pipit', 'Aku beku. Hindar pas ketukan, biar esnya pecah.']); }
  }
  const cair = () => { k.beku = k.cair = k.diam = k.leleh = 0; k.jx = d.x; k.jy = d.y; k.pecahEs = d.ketuk; };
  if (m.hindar) { if (Math.abs(d.ketuk - Math.round(d.ketuk)) * d.spb <= HARGA.jendelaPas) { cair(); if (adaLingkar(d)) d.pengali.hindar = 0; return; } k.tunda = 1; }
  if (adaLingkar(d)) { terbangBeku(d, m, dk, cair); return; }
  if (gerak) { k.bx = m.x; k.by = m.y; }
  if (!k.cair && (gerak || m.tembak || m.hindar)) k.cair = d.ketuk + BEKU.telat;
  if (k.cair && d.ketuk >= k.cair) {
    cair();
    if (k.tunda && d.jedaHindar <= DT * 2 && d.ketuk >= d.olengSampai) { // hindaran yang tadi tertahan es, sekarang baru jalan
      hindarTertahan(d, k.bx ?? 0, k.by ?? 0);
    }
    k.tunda = k.bx = k.by = 0; return;
  }
  d.pengali.laju = 0; d.kunciTembak = true; d.jedaHindar = Math.max(d.jedaHindar, DT * 1.5);
}

// ---------- Arah bawah ----------
/** `sudut` dalam seperempat putaran. Dipakai tarikan, salju, dan gambar dunianya. */
export function bawah(d: Laga): { sudut: number; dx: number; dy: number } {
  const t = Math.max(0, Math.min(1, (d.ketuk - (d.khas.putar ?? -99)) / BAWAH.lama)), sudut = (d.khas.arah ?? 0) - (1 - t * t * (3 - 2 * t)), a = sudut * Math.PI / 2; return { sudut, dx: Math.sin(a), dy: -Math.cos(a) };
}
/** Sisa ketukan sebelum dunianya berputar, dan ke mana. Null kalau belum ada tandanya. */
export function akanPutar(d: Laga): { sisa: number; ke: number } | null {
  const a = acara(d, ACARA.putar), sisa = a ? a.awal + BAWAH.aba - d.ketuk : 0; return a && d.khas.usaiPutar !== a.awal && sisa > 0 ? { sisa, ke: ((d.khas.arah ?? 0) + 1) % 4 } : null;
}
export function putarDunia(d: Laga) { d.khas.arah = (d.khas.arah ?? 0) + 1; d.khas.putar = d.ketuk; }
function gravitasi(d: Laga) {
  const a = acara(d, ACARA.putar), k = d.khas; if (a && k.usaiPutar !== a.awal && d.ketuk >= a.awal + BAWAH.aba) { k.usaiPutar = a.awal; putarDunia(d); }
  const t = d.babak.id === 'nol' && (k.jarak ?? 999) <= 30 ? 0 : (BAWAH.tarik[d.babak.id] ?? 0) * (d.khas.mesin ? 1 : GUNA.mesin), b = bawah(d); d.dorong.x += b.dx * t; d.dorong.y += b.dy * t;
}

// ---------- Sinyal ----------
export const SINYAL = { /** Nyawa yang kembali di tiap celah Miranda selama sinyalnya tersambung. */ hangat: 8, awalNol: 240, /** Meter per ketukan di dalam dan di luar garis sinyal. */ dekat: 6.5, jauh: 0.8, r: 4.5, /** Di jarak ini angkanya berhenti sampai satu modul dilepas. */ minta: [200, 110, 30], /** Ketukan diam di 0 meter. */ sunyi: 9 } as const;
const panjang = (d: Laga) => (d.babak.urut ?? []).reduce((n, id) => n + (d.planet.kalimat[id]!.panjang ?? 8), 4);
/** Meter ke sumber sinyal, atau null kalau sinyalnya putus. */
export function sinyal(d: Laga): number | null {
  const id = d.babak.id; if (d.khas.putus && id !== 'nol') return null;
  return id === 'padang' ? Math.round((900 - 640 * Math.max(0, Math.min(1, d.ketuk / panjang(d)))) / 10) * 10 : id === 'miranda' ? 240 : id === 'nol' ? Math.ceil(d.khas.jarak ?? SINYAL.awalNol) : 900;
}
export const menyimpan = (d: Laga) => d.bekal.jejak === 'simpan';
/** Letak garis sinyal di Nol Meter. Kalau ada modul yang disimpan, garisnya patah-patah. */
export const garisSinyal = (d: Laga, ketuk = d.ketuk) => Math.sin(ketuk * Math.PI / 13) * 9 + (menyimpan(d) ? Math.sin(Math.floor(ketuk) * 2.4) * 2.5 : 0);
const KATA_NOL: readonly (readonly [number, Kata])[] = [
  [232, ['Sena', 'Deket banget. Kamu lihat kapalnya?']], [214, ['Pipit', 'Kosong. Cuma salju.']], [180, ['Sena', 'Kala! Ini aku!']], [150, ['Pipit', 'Sinyalnya nggak ngejawab. Dia cuma bunyi.']],
  [90, ['Sena', 'Tinggal sembilan puluh.']], [70, ['Pipit', 'Sena. Alatku kayaknya rusak.']], [50, ['Sena', 'Terus aja.']], [20, ['Pipit', 'Sudah nggak ada bawah lagi.']], [6, ['Sena', 'Di mana? Kok kosong?']],
];
/** Nol Meter: angkanya turun selama kapal mengikuti garis sinyal, dan berhenti sampai satu modul dilepas. */
function nolMeter(d: Laga, dk: number) {
  const k = d.khas, S = SINYAL, lalu = k.jarak ??= S.awalNol, sisa = terpasang(d).length - +menyimpan(d);
  if (k.minta && sisa > 0) { /* menunggu dilepas */ } else if ((k.tahap ?? 0) < S.minta.length && lalu <= S.minta[k.tahap ?? 0]! && sisa > 0) { k.tahap = (k.tahap ?? 0) + 1; k.minta = d.ketuk; }
  else if (d.ketuk > 0) { k.minta = 0; k.jarak = Math.max(0, lalu - dk * (Math.abs(d.x - garisSinyal(d)) < S.r ? S.dekat : S.jauh)); }
  for (const [m, kata] of KATA_NOL) if (lalu > m && k.jarak <= m) ucap(d, kata);
  if (lalu > 110 && k.jarak <= 110) putarDunia(d);
  if (k.jarak <= 0 && !k.nol) k.nol = d.ketuk;
  d.ujung = k.nol ? k.nol + S.sunyi : Math.max(d.ujung, d.ketuk + 2);
}

// ---------- Tawaran Miranda ----------
export const TAWARAN = { x: 10, y: 3, r: 2.8, /** Ketukan sejak tandanya muncul. */ mulai: 3, usai: 9 } as const;
/** Modul yang ditawarkan kembali: yang paling dulu dilepas. `bisa` berarti sudah boleh disentuh. */
export function tawaran(d: Laga): { id: IdModul; sisa: number; bisa: boolean } | null {
  const a = acara(d, ACARA.tawaran), id = terlepas(d)[0], q = a ? d.ketuk - a.awal : 0; return a && id && !d.khas.putus && q < TAWARAN.usai ? { id, sisa: 1 - q / TAWARAN.usai, bisa: q >= TAWARAN.mulai } : null;
}
function menawar(d: Laga) {
  const t = tawaran(d), k = d.khas;
  if (t?.bisa && Math.hypot(d.x - TAWARAN.x, d.y - TAWARAN.y) < TAWARAN.r) { pasangLagi(d, t.id); k.putus = 1; k.ambil = d.ketuk; ucap(d, ['Miranda', 'Nah. Pas lagi, kan?']); ucap(d, ['Pipit', 'Sinyalnya putus, Sena. Kok dadaku ikut sepi.']); }
  else if (k.ditawar && !t && !k.putus && !k.tolak) { k.tolak = 1; ucap(d, ['Miranda', 'Tidak jadi? Ya sudah. Aku jahit yang kuat.']); }
  if (t) k.ditawar = 1;
}

// ---------- Benang tarik ----------
/** Di fase kedua Miranda mengikat kapal dan menariknya. `kuat` satuan per detik, sisanya ketukan sejak benangnya terlihat. */
export const TARIK = { kuat: 8, mulai: 2, usai: 8 } as const;
/** 'aba' selama benangnya baru melayang, 'ikat' selama menarik, null kalau sudah putus. */
export function benangTarik(d: Laga): 'aba' | 'ikat' | null { const a = acara(d, ACARA.tarik), q = a ? d.ketuk - a.awal : 99; return !a || d.khas.putusTarik === a.awal || q >= TARIK.usai ? null : q < TARIK.mulai ? 'aba' : 'ikat'; }
/** Benangnya putus oleh hindaran pas ketukan, sama seperti es. */
function menarik(d: Laga) {
  const k = d.khas, b = benangTarik(d), pas = d.hitung.pas > (k.pas ?? 0); k.pas = d.hitung.pas; if (b !== 'ikat') return;
  if (pas) { k.putusTarik = acara(d, ACARA.tarik)!.awal; k.lepasTarik = d.ketuk; catat(d, 'pecah', 'benang'); if (!k.pernahTarik) { k.pernahTarik = 1; ucap(d, ['Miranda', 'Kamu juga pandai pergi.']); } return; }
  d.dorong.x += Math.max(-1, Math.min(1, (d.lawan[0]!.x - d.x) / 2)) * TARIK.kuat;
}

// ---------- Dipanggil tiap langkah ----------
export function modul(d: Laga, m: Masukan) {
  const k = d.khas, dk = d.ketuk - (k.ketuk ?? d.ketuk); k.ketuk = d.ketuk;
  if (d.babak.id === 'nol') nolMeter(d, dk);
  pilihModul(d, m); pasangBarang(d); guna(d); gravitasi(d); beku(d, m, dk);
  if (d.babak.id === 'landasan' && k.lepasPada && d.ketuk > k.lepasPada + 6) { const id = terlepas(d)[0]!; k.lepasPada = 0; pasangLagi(d, id); ucap(d, ['Pipit', 'Talinya masih nyambung. Aku tarik lagi. Nanti nggak ada tali.']); }
  if (d.babak.id !== 'miranda') return;
  menawar(d); menarik(d);
  if (d.celah && !k.dalamCelah && !k.putus) { d.nyawa = Math.min(HARGA.nyawa, d.nyawa + SINYAL.hangat); if (!k.pernahHangat) { k.pernahHangat = 1; ucap(d, ['Pipit', 'Tiap dia menjahit, sinyalnya jelas. Badanku ikut anget.']); } } k.dalamCelah = +!!d.celah;
}
const ES = 'linear-gradient(#c9f2fa, #5aa9bd)', UNGU = 'linear-gradient(#d3c2ff, #7a5fc4)';
export const meterModul = (d: Laga) => {
  const j = jendela(d), p = akanPutar(d), k = d.khas, s = sinyal(d);
  if (j) return { nama: `Q: lepas ${MODUL[j.pilih].nama}`, isi: j.sisa, warna: UNGU };
  if (k.beku) return { nama: adaLingkar(d) ? 'Beku: hindar pas ketukan' : k.cair ? 'Es retak' : 'Beku', isi: adaLingkar(d) ? 1 - (k.leleh ?? 0) / BEKU.leleh : k.cair ? (k.cair - d.ketuk) / BEKU.telat : 1, warna: ES };
  if (p) return { nama: `Bawah pindah ke ${NAMA_ARAH[p.ke]}`, isi: p.sisa / BAWAH.aba, warna: UNGU };
  if ((k.diam ?? 0) > batasDiam(d) * 0.5) return { nama: adaLingkar(d) ? 'Mulai beku: pindah' : 'Mulai beku', isi: k.diam! / batasDiam(d), warna: ES };
  return { nama: `Sinyal ${s === null ? 'putus' : `${s} m`}, ${terpasang(d).length} modul`, isi: terpasang(d).length / ID_MODUL.length, warna: UNGU };
};
/** Kotak musiknya makin sederhana tiap modul lepas. Tanpa modul tinggal detak. */
export const rasaModul = (d: Laga) => { const n = terpasang(d).length; return { lapis: n > 3 ? 3 : n > 2 ? 2 : n ? 1 : 0, marah: d.fase > 0, gelap: !n || !!d.khas.beku }; };
