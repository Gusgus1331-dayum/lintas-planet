// Mars: marah. Dua penjaga yang tidak bicara sejak satu tembakan yang terlanjur lepas.
import type { Masukan } from '../../src/aturan/simulasi.ts';
import { DT, jepit } from '../../src/aturan/tetap.ts';
import { lawanHidup, pecahkan, pukulLawan, serang } from '../inti/laga.ts';
import type { Laga, LawanKini } from '../inti/laga.ts';

import type { Babak, DefPlanet } from '../inti/tipe.ts';
import { amarah, meterAmarah, rasaAmarah, tingkat } from './amarah.ts';
import { PAWAI } from './lagu.ts';

/** Ranjau yang pecah menyeret benda lain di dekatnya, dan melukai penjaga yang kebetulan searah. */
const LEDAK = { r: 8, benda: 60, lawan: 70 };
const berantai: Babak['saatPecah'] = (d, s) => {
  if (s.id !== 'ranjau') return;
  for (const b of d.serangan) if (b !== s && b.hp > 0 && b.tampil && !b.mendarat && Math.hypot(b.x - s.x, b.y - s.y) < LEDAK.r) pecahkan(d, b, LEDAK.benda);
  for (const l of lawanHidup(d)) if (Math.abs(l.x - s.x) < LEDAK.r) pukulLawan(d, l, LEDAK.lawan);
};
const dasar = { lagu: 'mars', khas: amarah, meter: meterAmarah, rasa: rasaAmarah, saatPecah: berantai } as const;

const gerbang: Babak = {
  ...dasar, id: 'gerbang', nama: 'Gerbang Debu', tujuan: 'Kenali amarahmu', aman: true, kuat: 1, urut: ['tenang', 'kenalAntena', 'kenalRanjau', 'ranjauJejer', 'kenalBadai', 'jeda'],
  radio: [[1, ['Pipit', 'Badanku berat. Pelatnya bekas perang.']], [9, ['Sena', 'Tahan satu tabrakan, kan?']], [12, ['Pipit', 'Satu. Jangan dihitung dua.']], [42, ['Pipit', 'Itu badai. Bangkainya bisa jadi tameng.']]],
  kabar: [[0, 'Kena atau meleset bikin marah'], [6, 'Marah: tembakan sakit, menghindar mahal'], [12, 'Berhenti menembak supaya tenang'], [32, 'Tembak satu ranjau, yang lain ikut meledak']],
};

// ---------- Kompor ----------
/** Tembakan ke toa yang tertutup kembali ke penembaknya. Sisa satu ketukan setelah toa menutup masih dianggap masuk. */
const pantulkan: Babak['saatTembakan'] = (d) => {
  if (d.celah || d.ketuk - (d.khas.toa ?? -99) < 1) return true;
  d.hitung.luput++; if (!d.serangan.some((s) => s.id === 'pantul')) serang(d, 'pantul', { x: 'kamu', y: 'kamu' });
  return false;
};
const kompor: Babak = {
  ...dasar, id: 'kompor', nama: 'Kompor', tujuan: 'Tembak cuma saat toanya terbuka', kuat: 1.5, bolehLewat: true, santai: [25, 60],
  lawan: [{ nama: 'Kompor', gelar: 'Drone pengejek', hp: 900, r: 3.2, z: 55 }],
  khas: (d, m) => { if (d.celah) d.khas.toa = d.ketuk; amarah(d, m); },
  saatTembakan: pantulkan,
  fase: [
    { kenal: ['kenalPantul', 'kenalTeriak', 'toaBuka', 'kenalPercik'], acak: ['ejekTeriak', 'ejekPercik'], tutup: 'toaBuka' },
    { acak: ['teriakGanda', 'percikBeruntun', 'ejekCampur'], tutup: 'toaBuka' },
  ],
  ucap: {
    datang: [['Kompor', 'Wih, kapal pos. Ada paket buat pecundang? Oh, itu yang nyetir.'], ['Pipit', 'Jangan ditembak dulu. Dia maunya itu.']],
    marah: [['Kompor', 'Eh, kena! Kebetulan doang itu mah!']], hampir: [['Kompor', 'Tunggu. Tunggu. Kita kan temen?']], kalah: [['Kompor', 'Yah. Padahal bahannya masih banyak.']],
  },
};

// ---------- Stage ----------
const ladang: Babak = {
  ...dasar, id: 'ladang', nama: 'Ladang Bangkai', tujuan: 'Lompat dari bangkai ke bangkai', kuat: 0.6,
  urut: ['jeda', 'badaiKiri', 'antenaGanda', 'ranjauJejer', 'kenalRuntuh', 'badaiRuntuh', 'antenaKejar', 'badaiKanan', 'ranjauSerong', 'badaiRuntuhBalik', 'antenaRanjau', 'jeda', 'badaiRuntuh', 'ranjauKejar', 'antenaGanda', 'badaiAntena', 'badaiRuntuhBalik', 'ranjauJejer', 'badaiAntena', 'antenaKejar', 'badaiRuntuh', 'jeda'],
  radio: [[1, ['Sena', 'Ini semua kapal perang?']], [4, ['Pipit', 'Kapal pos juga ada. Yang kuning itu.']], [58, ['Sena', 'Dia lewat sini, terus nggak bilang apa-apa.']], [63, ['Pipit', 'Kamu marah ke dia, atau ke aku?']], [98, ['Sena', 'Aku nggak marah.']], [101, ['Pipit', 'Mesinku panas, lho.']]],
  kabar: [[0, 'Ladang Bangkai'], [8, 'Berlindung di lajur hijau'], [40, 'Bangkai bisa runtuh setelah badai lewat']],
};
const pawai: Babak = {
  ...dasar, id: 'pawai', nama: 'Pawai Terakhir', tujuan: 'Ikuti barisannya', kuat: 0.7,
  siapkan: (d) => { if (d.bekal.jejak === 'tolong') d.nyawa = 50; },
  urut: ['jeda', 'kenalBarisan', 'kenalMesin', 'kenalMeriam', 'barisanKiri', 'mesinTiga', 'barisanMeriam', 'mesinRanjau', 'barisanKanan', 'meriamGanda', 'jeda', 'barisanRanjau', 'mesinTiga', 'barisanMeriam', 'mesinRanjau', 'badaiAntena', 'barisanKiri', 'meriamGanda', 'mesinTiga', 'barisanRanjau', 'jeda'],
  radio: [[1, ['Komando', 'REGU SATU SAMPAI SERIBU. MAJU.']], [4, ['Sena', 'Musuhnya di mana?']], [7, ['Pipit', 'Sudah pulang. Sebelas tahun lalu.']], [70, ['Komando', 'JANGAN BERHENTI SEBELUM MENANG.']], [120, ['Sena', 'Nggak ada yang bilang ke mereka?']], [124, ['Pipit', 'Mungkin semua orang kira sudah ada yang bilang.']]],
  kabar: [[0, 'Pawai Terakhir'], [8, 'Di dalam barisan aman. Ikut jalannya']],
};

// ---------- Fobos dan Deimos ----------
/** Fobos mengejar pemain dan selalu telat sedikit. Itu yang membuatnya bisa dipancing ke jalur tembak saudaranya. */
function gerakFobos(d: Laga, l: LawanKini) {
  const tuju = d.x + Math.sin(d.ketuk * Math.PI / 5) * 4; l.x = jepit(l.x + jepit(tuju - l.x, 9 * DT), 13); l.y = 1.5 + Math.sin(d.ketuk * Math.PI / 4) * 1.5;
}
function gerakDeimos(d: Laga, l: LawanKini) { l.x = Math.sin(d.ketuk * Math.PI / 20) * 11; l.y = 5 + Math.sin(d.ketuk * Math.PI / 16); }
const LARAS = 90;
const penjaga: Babak = {
  ...dasar, id: 'penjaga', nama: 'Fobos dan Deimos', tujuan: 'Pancing tembakan Deimos ke Fobos', kuat: 1.3, santai: [33, 50],
  lawan: [{ nama: 'Fobos', gelar: 'Yang mendekat', hp: 1800, r: 3.2, z: 34, gerak: gerakFobos }, { nama: 'Deimos', gelar: 'Yang menjauh', hp: 1800, r: 3.8, z: 85, gerak: gerakDeimos }],
  siapkan: (d) => { if (d.bekal.menang?.includes('kompor')) d.perisai++; },
  saatMendarat: (d, s) => { const f = d.lawan[0]!; if (s.id === 'laras' && !f.tumbang && !d.lawan[1]!.tumbang && Math.abs(f.x - s.x) < s.def.r + 2) pukulLawan(d, f, LARAS); },
  faseLanjut: (d) => d.lawan[0]!.tumbang ? 1 : 2,
  fase: [
    { kenal: ['kenalTinju', 'kenalLaras'], acak: ['tinjuGanda', 'larasGanda', 'keroyok', 'ranjauTengah'], tutup: 'bertengkar' },
    { kenal: ['kenalTinjuCanggung'], acak: ['tinjuCanggungGanda', 'larasDeimos', 'canggungLaras'], tutup: 'panggilFobos' },
    { kenal: ['kenalLarasPinjam'], acak: ['larasPinjamGanda', 'tinjuGanda', 'pinjamTinju'], tutup: 'panggilDeimos' },
  ],
  ucap: {
    datang: [['Fobos', 'Bilang ke dia, aku tidak butuh bantuannya.'], ['Deimos', 'Dia sepuluh meter di sebelahmu.'], ['Pipit', 'Bikin yang jauh nembak ke yang deket.']],
    hampir: [['Pipit', 'Dikit lagi. Jangan emosi.']], kalah: [['Pipit', 'Mereka jatuhnya sebelahan.']],
  },
};

/** Bot jago sabar. Bot santai kadang terpancing, seperti orang. */
function akal(d: Laga, m: Masukan, profil: 'santai' | 'jago'): Masukan {
  const jago = profil === 'jago'; if (!m.tembak) return m;
  if (d.babak.id === 'kompor') { const sisa = (d.antre.find((a) => a.awal <= d.ketuk)?.akhir ?? 0) - d.ketuk; if (!(d.celah && sisa > 1) && (jago || Math.floor(d.ketuk / 2) % 6)) return { ...m, tembak: false }; }
  if (jago && (d.khas.macet || (!d.celah && tingkat(d) === 'Panas' && d.khas.marah! > 85))) return { ...m, tembak: false };
  return m;
}

const suara = (dasar: number, rongga: number, rentang: number, kuat = 0.75) => ({ bunyi: 'mulut', rongga, dasar, rentang, lama: 0.05, tiap: 2, kuat }) as const;
export const MARS: DefPlanet = {
  id: 'mars', nama: 'Mars', rasa: 'Perang yang sudah selesai, tapi tidak ada yang bilang ke tanahnya',
  lagu: { mars: PAWAI }, kapal: { laju: 0.88, perisai: 1 }, akal,
  tokoh: {
    Kompor: { panggilan: 'Kompor', warna: '#ffb066', tempo: 18, suara: suara(60, 1.15, 9, 0.7) },
    Fobos: { panggilan: 'Fobos', warna: '#d98a5a', tempo: 30, suara: suara(43, 0.9, 4) },
    Deimos: { panggilan: 'Deimos', warna: '#a9b4c2', tempo: 48, suara: suara(38, 0.84, 2) },
    Komando: { panggilan: 'Radio Komando', warna: '#c9b48a', tempo: 34, suara: { bunyi: 'bip', dasar: 48, rentang: 0, lama: 0.05, tiap: 2, kuat: 0.5 } },
  },
  serangan: {
    antena: { nama: 'Antena Tumbang', kiat: 'Geser ke samping, keluar dari jalurnya.', bentuk: 'jalur', aba: 3, lama: 0.4, r: 3.2, rusak: 22 },
    ranjau: { nama: 'Ranjau Tua', kiat: 'Tembak dari jauh, atau menjauh dari lingkarannya.', bentuk: 'lingkaran', aba: 4, lama: 0.3, r: 3.4, rusak: 20, hp: 10 },
    badai: { nama: 'Badai Debu', kiat: 'Berlindung di belakang bangkai, di lajur hijau.', bentuk: 'lindung', aba: 4.5, lama: 3, r: 4.8, rusak: 24 },
    runtuh: { nama: 'Bangkai Runtuh', kiat: 'Tameng yang sudah kena badai bakal roboh. Pindah.', bentuk: 'jalur', aba: 3, lama: 0.5, r: 5.2, rusak: 28 },
    barisan: { nama: 'Barisan Pawai', kiat: 'Tetap di lajur hijau dan ikut jalannya.', bentuk: 'lindung', aba: 4.5, lama: 5, r: 4.6, rusak: 24 },
    mesin: { nama: 'Mesin Perang', kiat: 'Tembak sampai pecah, atau pindah dari jalannya.', bentuk: 'lingkaran', aba: 4.5, lama: 0.3, r: 3.6, rusak: 22, hp: 40 },
    meriam: { nama: 'Meriam Pawai', kiat: 'Naik atau turun dari garisnya.', bentuk: 'baris', aba: 3, lama: 0.4, r: 2.8, rusak: 20 },
    teriak: { nama: 'Teriakan Toa', kiat: 'Naik atau turun, keluar dari teriakannya.', bentuk: 'baris', aba: 3, lama: 0.6, r: 3, rusak: 20 },
    percik: { nama: 'Percikan Kompor', kiat: 'Pindah setelah lingkarannya berhenti mengikutimu.', bentuk: 'lingkaran', aba: 2.5, lama: 0.3, r: 3.6, rusak: 18 },
    pantul: { nama: 'Tembakanmu Sendiri', kiat: 'Toa yang tertutup memantulkan tembakan. Tunggu dia terbuka.', bentuk: 'lingkaran', aba: 2, lama: 0.3, r: 3, rusak: 18 },
    tinju: { nama: 'Tinju Fobos', kiat: 'Pindah setelah lingkarannya berhenti mengikutimu.', bentuk: 'lingkaran', aba: 2, lama: 0.3, r: 3.8, rusak: 24 },
    laras: { nama: 'Laras Deimos', kiat: 'Tunggu garisnya berhenti, lalu geser. Fobos yang kena.', bentuk: 'jalur', aba: 4, lama: 0.6, r: 3, rusak: 28, kunci: 1.5 },
    tinjuCanggung: { nama: 'Tinju Canggung', kiat: 'Lebar tapi lambat. Pindah jauh-jauh.', bentuk: 'lingkaran', aba: 3, lama: 0.4, r: 5, rusak: 26, kunci: 1.5 },
    larasPinjam: { nama: 'Laras Pinjaman', kiat: 'Bidikannya cepat berhenti. Geser sedikit saja.', bentuk: 'jalur', aba: 2.5, lama: 0.4, r: 2.6, rusak: 24, kunci: 1.2 },
  },
  kalimat: {
    tenang: { nama: 'Tenang', panjang: 16, isi: [] }, jeda: { nama: 'Tenang', panjang: 6, isi: [] },
    kenalAntena: { nama: 'Antena', isi: [['antena', 4, { x: 0 }]] },
    kenalRanjau: { nama: 'Ranjau', isi: [['ranjau', 5, { x: 0, y: 0 }]] },
    kenalBadai: { nama: 'Badai', panjang: 10, isi: [['badai', 5, { x: 6 }]] },
    kenalRuntuh: { nama: 'Bangkai Runtuh', isi: [['runtuh', 4, { x: 0 }]] },
    ranjauJejer: { nama: 'Ranjau Berjajar', isi: [-10, -5, 0, 5, 10].map((x) => ['ranjau', 6, { x, y: 0 }] as const) },
    ranjauSerong: { nama: 'Ranjau Serong', isi: [['ranjau', 5, { x: -8, y: -4 }], ['ranjau', 5.5, { x: -3, y: -1 }], ['ranjau', 6, { x: 2, y: 2 }], ['ranjau', 6.5, { x: 7, y: 5 }]] },
    ranjauKejar: { nama: 'Ranjau Mengejar', isi: [['ranjau', 4, { x: 'kamu', y: 'kamu' }], ['ranjau', 6, { x: 'kamu', y: 'kamu' }]] },
    antenaGanda: { nama: 'Dua Antena', isi: [['antena', 3, { x: -5 }], ['antena', 3, { x: 5 }], ['antena', 6, { x: 0 }]] },
    antenaKejar: { nama: 'Antena Berjatuhan', isi: [['antena', 3, { x: 'kamu' }], ['antena', 5, { x: 'kamu' }], ['antena', 7, { x: 'kamu' }]] },
    antenaRanjau: { nama: 'Antena dan Ranjau', isi: [['antena', 3, { x: 'kamu' }], ['ranjau', 5, { x: -6, y: -2 }], ['ranjau', 5, { x: 6, y: -2 }], ['antena', 7, { x: 0 }]] },
    badaiKiri: { nama: 'Badai', isi: [['badai', 5, { x: -7 }]] }, badaiKanan: { nama: 'Badai', isi: [['badai', 5, { x: 8 }]] },
    badaiRuntuh: { nama: 'Badai Bergelombang', panjang: 16, isi: [['badai', 5, { x: -7 }], ['runtuh', 9, { x: -7 }], ['badai', 12, { x: 5 }]] },
    badaiRuntuhBalik: { nama: 'Badai Bergelombang', panjang: 16, isi: [['badai', 5, { x: 8 }], ['runtuh', 9, { x: 8 }], ['badai', 12, { x: -4 }]] },
    badaiAntena: { nama: 'Badai dan Ranjau', panjang: 10, isi: [['badai', 5, { x: 0 }], ['ranjau', 6.5, { x: 0, y: 'kamu' }], ['antena', 9, { x: 'kamu' }]] },
    kenalBarisan: { nama: 'Barisan', panjang: 12, isi: [['barisan', 5, { x: 0, geser: 1 }]] },
    kenalMesin: { nama: 'Mesin Perang', isi: [['mesin', 5, { x: 0, y: 0 }]] }, kenalMeriam: { nama: 'Meriam', isi: [['meriam', 4, { y: 0 }]] },
    barisanKiri: { nama: 'Barisan ke Kiri', panjang: 11, isi: [['barisan', 5, { x: 7, geser: -2 }]] }, barisanKanan: { nama: 'Barisan ke Kanan', panjang: 11, isi: [['barisan', 5, { x: -8, geser: 2.4 }]] },
    barisanMeriam: { nama: 'Barisan Bersenjata', panjang: 12, isi: [['barisan', 5, { x: -6, geser: 1.6 }], ['meriam', 7, { y: 'kamu' }], ['meriam', 9, { y: 'kamu' }]] },
    barisanRanjau: { nama: 'Barisan di Ladang Ranjau', panjang: 12, isi: [['barisan', 5, { x: 6, geser: -1.6 }], ['ranjau', 7, { x: 2.8, y: 'kamu' }], ['ranjau', 9, { x: -0.4, y: 'kamu' }]] },
    mesinTiga: { nama: 'Regu Mesin', isi: [['mesin', 5, { x: -8, y: -2 }], ['mesin', 5, { x: 8, y: -2 }], ['mesin', 7, { x: 'kamu', y: 'kamu' }]] },
    mesinRanjau: { nama: 'Regu Bawa Ranjau', isi: [['mesin', 5, { x: -6, y: 0 }], ['ranjau', 5, { x: 0, y: 0 }], ['mesin', 5, { x: 6, y: 0 }], ['meriam', 7.5, { y: 'kamu' }]] },
    meriamGanda: { nama: 'Salvo', isi: [['meriam', 3, { y: 'kamu' }], ['meriam', 5, { y: 'kamu' }], ['antena', 7, { x: 'kamu' }]] },
    kenalPantul: { nama: 'Pantulan', isi: [['pantul', 5, { x: 'kamu', y: 'kamu' }]], ucap: [[1, ['Kompor', 'Nih, contoh. Tembak gue, balik ke elu.']]] },
    kenalTeriak: { nama: 'Cek Suara', isi: [['teriak', 5, { y: 0 }]], ucap: [[1, ['Kompor', 'Cek, cek. Satu, dua, cupu.']]] },
    kenalPercik: { nama: 'Percikan', isi: [['percik', 4, { x: 'kamu', y: 'kamu' }]], ucap: [[1, ['Kompor', 'Panas? Belum juga.']]] },
    ejekTeriak: { nama: 'Ngomporin', isi: [['teriak', 4, { y: 'kamu' }], ['teriak', 7, { y: 'kamu' }]], ucap: [[1, ['Kompor', 'Nembaknya pakai perangko, ya?']]] },
    ejekPercik: { nama: 'Ngomporin', isi: [['percik', 3, { x: 'kamu', y: 'kamu' }], ['percik', 6, { x: 'kamu', y: 'kamu' }]], ucap: [[1, ['Kompor', 'Kakaknya mana? Oh. Maaf. Nggak, deng.']]] },
    ejekCampur: { nama: 'Ngomporin Terus', isi: [['teriak', 3, { y: 'kamu' }], ['percik', 5, { x: 'kamu', y: 'kamu' }], ['teriak', 7, { y: 'kamu' }]], ucap: [[1, ['Kompor', 'Gue rekam, lho. Buat ditonton rame-rame.']]] },
    teriakGanda: { nama: 'Volume Penuh', isi: [['teriak', 3, { y: 5 }], ['teriak', 3, { y: -6 }], ['teriak', 6, { y: 0 }]], ucap: [[1, ['Kompor', 'Halo, satu planet! Ada yang mau nangis!']]] },
    percikBeruntun: { nama: 'Percikan Beruntun', isi: [['percik', 3, { x: 'kamu', y: 'kamu' }], ['percik', 5, { x: 'kamu', y: 'kamu' }], ['percik', 7, { x: 'kamu', y: 'kamu' }]], ucap: [[1, ['Kompor', 'Lari terus. Kurir emang jago lari.']]] },
    toaBuka: { nama: 'Ambil Napas', celah: 'Toanya terbuka!', isi: [] },
    kenalTinju: { nama: 'Tinju', isi: [['tinju', 4, { x: 'kamu', y: 'kamu' }]] }, kenalLaras: { nama: 'Laras Panjang', isi: [['laras', 5, { x: 'kamu' }]] },
    tinjuGanda: { nama: 'Kiri Kanan', isi: [['tinju', 2, { x: 'kamu', y: 'kamu' }], ['tinju', 4, { x: 'kamu', y: 'kamu' }], ['tinju', 6, { x: 'kamu', y: 'kamu' }]] },
    larasGanda: { nama: 'Bidikan Panjang', isi: [['laras', 4, { x: 'kamu' }], ['laras', 7, { x: 'kamu' }]] },
    keroyok: { nama: 'Tidak Sengaja Kompak', isi: [['tinju', 3, { x: 'kamu', y: 'kamu' }], ['laras', 5, { x: 'kamu' }], ['tinju', 7, { x: 'kamu', y: 'kamu' }]] },
    ranjauTengah: { nama: 'Ranjau Lama', isi: [['ranjau', 4, { x: -5, y: 0 }], ['ranjau', 4, { x: 5, y: 0 }], ['laras', 7, { x: 'kamu' }]] },
    bertengkar: { nama: 'Bertengkar', celah: 'Mereka bertengkar!', isi: [], ucap: [[1, ['Fobos', 'Kamu yang nembak duluan!']], [4, ['Deimos', 'Aku disuruh. Kamu tidak pernah tanya.']]] },
    kenalTinjuCanggung: { nama: 'Tinju Pinjaman', isi: [['tinjuCanggung', 6, { x: 'kamu', y: 'kamu' }]], ucap: [[0, ['Deimos', 'Fobos? ...Fobos. Kanan dulu, kan?']]] },
    tinjuCanggungGanda: { nama: 'Tinju Pinjaman', isi: [['tinjuCanggung', 3, { x: 'kamu', y: 'kamu' }], ['tinjuCanggung', 6, { x: 'kamu', y: 'kamu' }]] },
    larasDeimos: { nama: 'Bidikan Panjang', isi: [['laras', 4, { x: 'kamu' }], ['laras', 7, { x: 'kamu' }]] },
    canggungLaras: { nama: 'Dua Tangan', isi: [['laras', 4, { x: 'kamu' }], ['tinjuCanggung', 7, { x: 'kamu', y: 'kamu' }]] },
    panggilFobos: { nama: 'Memanggil', celah: 'Dia memanggil Fobos!', isi: [], ucap: [[1, ['Deimos', 'Fobos. Jawab. Marah juga boleh.']]] },
    kenalLarasPinjam: { nama: 'Laras Pinjaman', isi: [['larasPinjam', 6, { x: 'kamu' }]], ucap: [[0, ['Fobos', 'Deimos! Ini megangnya gimana?']]] },
    larasPinjamGanda: { nama: 'Tembak Asal', isi: [['larasPinjam', 3, { x: 'kamu' }], ['larasPinjam', 5, { x: 'kamu' }], ['larasPinjam', 7, { x: 'kamu' }]] },
    pinjamTinju: { nama: 'Tinju dan Laras', isi: [['larasPinjam', 3, { x: 'kamu' }], ['tinju', 5, { x: 'kamu', y: 'kamu' }], ['larasPinjam', 7, { x: 'kamu' }]] },
    panggilDeimos: { nama: 'Memanggil', celah: 'Dia memanggil Deimos!', isi: [], ucap: [[1, ['Fobos', 'Deimos! Bilang sesuatu! Apa saja!']]] },
  },
  alur: [
    { jenis: 'cerita', baris: [['', 'Mars. Perangnya selesai sebelas tahun lalu. Bangkainya masih menghadap ke depan.'], ['Pipit', 'Suarnya padam dari dalam. Pakai kode Kala.'], ['Sena', 'Berarti dia lewat sini dan nggak mampir pulang.'], ['Pipit', 'Mungkin dia nggak sempat.'], ['Sena', 'Setahun, Pipit. Setahun nggak sempat?']] },
    { jenis: 'main', babak: gerbang },
    { jenis: 'cerita', baris: [['', 'Ada drone kecil di atas gerbang. Toanya lebih besar dari badannya.'], ['Kompor', 'Selamat datang di Mars! Yang lemah parkir di kiri!'], ['Sena', 'Aku tembak, ya.'], ['Pipit', 'Itu yang dia tunggu.']] },
    { jenis: 'main', babak: kompor },
    { jenis: 'cerita', syarat: { menang: 'kompor' }, baris: [['Kompor', 'Oke. Oke. Lu sabar juga, ternyata.'], ['Kompor', 'Dulu kerjaan gue nyemangatin prajurit. Abis itu prajuritnya nggak ada.'], ['Pipit', 'Pelat toanya copot satu. Pas buat badanku.'], ['', 'Pipit dapat satu pelat tambahan saat melawan penjaga Mars.']] },
    { jenis: 'cerita', baris: [['Sena', 'Ayo. Suarnya di balik ladang itu.'], ['Pipit', 'Ladang apa yang isinya kapal?']] },
    { jenis: 'main', babak: ladang },
    { jenis: 'cerita', baris: [['', 'Asap biru di antara bangkai. Kapal itu masih baru.'], ['Jali', 'Woi. Kurir roti. Gue nggak minta tolong, ya.'], ['Jali', 'Cuma kasih tahu. Mesin gue mati, dan pawainya lewat sini sebentar lagi.'], ['Pipit', 'Kalau kita tarik dia, pelatku habis dipakai nahan.'], ['Sena', '...Suarnya sudah kelihatan dari sini.']] },
    { jenis: 'pilih', tanya: 'Jali terjebak di jalur pawai.', opsi: [
      { id: 'tolong', nama: 'Tolong Jali', risiko: 'Bagian berikutnya dimulai dengan nyawa separuh.', akibat: [['Jali', 'Pelan-pelan nariknya! Cat baru itu!'], ['Jali', '...Makasih. Jangan bilang siapa-siapa.']] },
      { id: 'kejar', nama: 'Kejar Suarnya', risiko: 'Jali ingat siapa yang lewat begitu saja.', akibat: [['Jali', 'Iya, sana. Gue juga bakal gitu, kok.'], ['Pipit', 'Dia bohong.'], ['Sena', 'Aku tahu.']] },
    ] },
    { jenis: 'main', babak: pawai },
    { jenis: 'cerita', baris: [['Fobos', 'Kurir pos. Kapal kecil. Marah-marah. Cocok sama ceritanya.'], ['Sena', 'Cerita siapa?'], ['Deimos', 'Tolong bilang ke dia, jangan banyak bicara.'], ['Fobos', 'Tolong bilang ke DIA, aku dengar.'], ['Sena', 'Kok mereka selalu tahu, ya?']] },
    { jenis: 'main', babak: penjaga },
    { jenis: 'cerita', baris: [['Deimos', 'Perintahnya dibatalkan. Tembakannya sudah telanjur lepas.'], ['Fobos', 'Sebelas tahun aku tunggu kamu bilang itu.'], ['Deimos', 'Sebelas tahun aku tunggu kamu tanya.'], ['', 'Suar Mars menyala. Dua penjaga duduk bersebelahan, belum saling lihat.'], ['Sena', 'Pipit. Tadi aku bentak kamu.'], ['Pipit', 'Tiga kali. Yang kedua lumayan sakit.'], ['Sena', 'Maaf.'], ['Pipit', 'Rotimu tinggal satu. Makan dulu.']] },
    { jenis: 'cerita', syarat: { pilih: 'tolong' }, baris: [['Jali', 'Woi. Mesin gue udah nyala. Hati-hati di Merkurius, sisi terangnya nggak main-main.']] },
    { jenis: 'cerita', syarat: { pilih: 'kejar' }, baris: [['', 'Di jalur pawai cuma ada bekas ban dan sedikit cat biru.'], ['Pipit', 'Dia pasti selamat. Dia selalu selamat.']] },
  ],
};
