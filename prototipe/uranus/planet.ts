// Uranus: melepaskan. Yang dibuang di sini tidak hilang, dia dipakai orang lain. Dan yang dicari ternyata tidak pernah jauh.
import type { Masukan } from '../../src/aturan/simulasi.ts';
import { BATAS, DT, jepit } from '../../src/aturan/tetap.ts';
import { HARGA, catat } from '../inti/laga.ts';
import type { Laga, LawanKini } from '../inti/laga.ts';
import { dalamSerangan, pada } from '../inti/serangan.ts';
import type { Babak, DefPlanet } from '../inti/tipe.ts';
import { KOTAK } from './lagu.ts';
import { NAMA_LIPAT, gerakPintu, gerakSelo, lipatan, pintuKini, tembakSelo } from './lipatan.ts';
import { ACARA, BEKU, TAWARAN, adaLingkar, batasDiam, benangTarik, garisSinyal, jendela, meterModul, modul, rasaModul, robek, siapkanModul, sobek, tameng, tawaran, terlepas, titip } from './modul.ts';

const dasar = { lagu: 'uranus', khas: modul, meter: meterModul, rasa: rasaModul } as const;

const landasan: Babak = {
  ...dasar, id: 'landasan', nama: 'Dunia yang Rebah', tujuan: 'Kenali modulmu', aman: true, kuat: 1, siapkan: (d) => siapkanModul(d, 0), urut: ['diam', 'kenalBunga', 'diam8', 'lepas', 'diam8', 'putar', 'kenalEsSamping', 'diam'],
  radio: [[1, ['Pipit', 'Lima modul. Aku belum pernah selengkap ini.']], [6, ['Sena', 'Sembilan ratus meter. Deket.']], [46, ['Pipit', 'Bawahnya pindah. Kemudinya nggak.']]],
  kabar: [[0, 'Lima modul, lima kelebihan'], [18, 'Diam lebih dari dua ketukan bikin beku'], [22, 'Menghindar pas ketukan memecahkan es'], [27, 'Terbang ke lajur modul, lalu Q untuk melepas'], [45, 'Panah putih: ke situ arah jatuhnya nanti']],
};

// ---------- Mang Selo ----------
const selo: Babak = {
  ...dasar, id: 'selo', nama: 'Mang Selo', tujuan: 'Tembak lewat pintu MASUK', kuat: 2.6, bolehLewat: true, santai: [20, 60], siapkan: (d) => siapkanModul(d, 0),
  khas: (d, m) => { modul(d, m); lipatan(d, m); }, saatTembakan: tembakSelo,
  lawan: [{ nama: 'Mang Selo', gelar: 'Tukang ronda yang belum tidur', hp: 1350, r: 3.4, z: 58, gerak: gerakSelo }, ...[true, false].map((masuk) => ({ nama: masuk ? 'Masuk' : 'Keluar', gelar: '', hp: 1, r: 3.2, z: 20, alat: true, gerak: gerakPintu(masuk) }))],
  fase: [
    { kenal: ['kenalSandal', 'kenalSenter', 'kenalSarung'], acak: ['sandalDua', 'senterSandal', 'tepiSarung'], tutup: 'menguap' },
    { kenal: ['kenalPindah', 'kenalKentongan'], acak: ['pindahSandal', 'pindahSarung', 'kentonganSenter', 'tepiSenter'], tutup: 'melamun' },
  ],
  radio: [
    [18, ['Selo', 'Sandalnya beda sebelah. Yang ini nemu di jalan.']], [33, ['Pipit', 'Dia nguap sambil ngelempar.']], [50, ['Selo', 'Nggak usah buru-buru. Yang kamu kejar juga nggak lari.']], [68, ['Selo', 'Ronda itu gampang. Keliling, ketok, pulang. Aku belum sampai bagian pulang.']],
    [90, ['Selo', 'Kopi? Habis. Eh, kayaknya sih habis.']], [112, ['Sena', 'Dia capek nggak, sih?']], [115, ['Pipit', 'Capek. Dari tadi juga capek.']], [140, ['Selo', 'Kamu orangnya nggak bisa diam, ya. Bagus. Diam di sini beku.']],
  ],
  ucap: {
    datang: [['Selo', 'Santai aja. Jalannya nggak ke mana-mana.'], ['Pipit', 'Dia nangkis dari depan. Tembak lewat lipatannya.']],
    marah: [['Selo', 'Oke. Aku bangun dikit.'], ['Selo', 'Sekarang pintunya dua. Suka ketuker.']], hampir: [['Selo', 'Malam itu aku ketiduran. Sekali. Makanya sekarang nggak pernah lagi.']], kalah: [['Selo', 'Aku merem sebentar, ya. Sebentar aja.']],
  },
};

// ---------- Padang Rebah ----------
const padang: Babak = {
  ...dasar, id: 'padang', nama: 'Padang Rebah', tujuan: 'Dekati sinyalnya, lepas dua modul', kuat: 2.2, siapkan: (d) => siapkanModul(d, 0, 1), titip,
  urut: ['diam', 'bungaKejar', 'esSampingDua', 'kenalBongkah', 'esBunga', 'lepas', 'kenalBarang1', 'bongkahPagar', 'putar', 'kenalEsTegak', 'barangBunga', 'kenalLongsor', 'esTegakTiga', 'lepas', 'kenalBarang2', 'duaBarang', 'putar', 'longsorKiri', 'esBongkah', 'barangBalik', 'putarEs', 'barangBongkah', 'diam'],
  radio: [
    [1, ['Sena', 'Bunganya nyala sendiri.']], [4, ['Pipit', 'Itu es. Tapi iya, cantik.']], [38, ['Pipit', 'Sinyalnya kotor. Kebanyakan alat yang nyala. Lepas satu.']], [55, ['Sena', 'Itu punya kita! Siapa yang ngelempar?']], [80, ['Pipit', 'Sekarang bawahnya di atas. Jangan tanya.']],
    [104, ['Pipit', 'Masih kotor. Satu lagi.']], [119, ['', 'Di balik salju ada tangan. Dia memungut, lalu melempar balik.']], [152, ['Sena', 'Tiga ratus. Kala, tunggu.']], [184, ['Pipit', 'Pelan-pelan. Dia sudah nunggu lama.']],
  ],
  kabar: [[0, 'Padang Rebah'], [1.2, 'Diam memulihkan nyawa, sampai esnya merapat'], [6, 'Arah jatuhnya ke kanan. Lawan tarikannya'], [9, 'Beku? Menghindar pas ketukan memecahkan esnya'], [43, 'Yang kamu lepas akan dipakai melawanmu'], [69, 'Panah putih: ke situ arah jatuhnya nanti']],
};

// ---------- Miranda ----------
const JAUH = 999;
/** Fase satu dia pincang dan menjauh, selangkah tiap dua ketukan. Fase dua dia mendekat dan membayangi pemain, dan berdiri diam selama menarik benangnya. */
function gerakMiranda(d: Laga, l: LawanKini) {
  const k = d.khas, n = Math.floor(d.ketuk / 2), dekat = d.fase > 0;
  if (n !== k.langkah) { k.langkah = n; k.dari = l.x; k.ke = d.celah || d.antre.some((a) => a.nama === ACARA.tarik && a.awal <= d.ketuk) ? l.x : dekat ? jepit(l.x + jepit(d.x - l.x, 7), 12) : jepit(l.x + jepit((d.x > 0 ? -7 : 7) + Math.sin(n * 2.1) * 4 - l.x, 5), 11); }
  const t = Math.min(1, (d.ketuk / 2 - n) * 2.4); l.x = k.dari! + (k.ke! - k.dari!) * t * t * (3 - 2 * t); l.y = (dekat ? 3.5 : 2.5) + Math.abs(Math.sin(t * Math.PI)) * 1.2; l.z += jepit((dekat ? 36 : 56) - l.z, 8 * DT);
}
/** Fase satu: dua modulmu dijahit ke lengannya dan mengitari badannya. Fase dua sudah menyatu, jadi tidak bisa dilepas lagi. */
const gerakBarang = (no: number) => (d: Laga, l: LawanKini) => { const m = d.lawan[0]!, a = d.ketuk * Math.PI / 9 + no * Math.PI, ada = !d.fase && !sobek(d, no) && terlepas(d).length >= no; l.x = ada ? m.x + Math.cos(a) * 7.5 : JAUH; l.y = m.y + Math.sin(a) * 2.5; };
const miranda: Babak = {
  ...dasar, id: 'miranda', nama: 'Miranda', tujuan: 'Putuskan jahitan modulmu, lalu tembak badannya', kuat: 2.45, santai: [10, 15], siapkan: (d) => siapkanModul(d, 2, 1), titip,
  lawan: [{ nama: 'Miranda', gelar: 'Yang memungut', hp: 2400, r: 4.2, z: 56, gerak: gerakMiranda }, ...[1, 2].map((no) => ({ nama: 'Jahitan', gelar: '', hp: 1, r: 2.2, z: 48, alat: true, gerak: gerakBarang(no) }))],
  saatTembakan: (d, l) => {
    if (!l) return true; d.hitung.kena++; if (l.def.alat) { robek(d, l.no); return false; }
    const t = tameng(d); l.hp -= HARGA.rusakTembak * d.pengali.rusak * t * (d.celah ? HARGA.celah : 1); catat(d, t < 0.5 ? 'macet' : 'kena', d.celah ? 'kritis' : ''); return false;
  },
  incar: (d, s) => s.id === 'peluk' ? d.lawan[0]!.x : d.x,
  fase: [
    { kenal: ['kenalPecahan', 'kenalBarang1', 'kenalBarang2', 'kenalBenang'], acak: ['barangPecahan', 'pecahanBarang', 'duaBarang', 'benangPecahan'], tutup: 'menjahit' },
    { kenal: ['lepas', 'kenalBarang3', 'tawaran', 'tarik'], acak: ['tigaBarang', 'putarBarang', 'benangBarang', 'tarikLagi'], tutup: 'merangkul' },
  ],
  ucap: {
    datang: [['Miranda', 'Semua orang membuang sesuatu di sini. Kamu yang pertama menoleh.'], ['Pipit', 'Itu modulku. Selama masih terjahit, badannya ketutup. Tembak jahitannya.']],
    marah: [['Miranda', 'Yang jatuh ke sini jadi punyaku. Kapalmu juga sudah hampir jatuh.'], ['Pipit', 'Sinyalnya kotor lagi. Lepas satu.']],
    hampir: [['Miranda', 'Aku tidak mencuri. Kalian yang tidak kembali.']], kalah: [['Miranda', 'Jahitanku lepas semua. Ternyata ringan.']],
  },
};

// ---------- Nol Meter ----------
const nol: Babak = {
  ...dasar, id: 'nol', nama: 'Nol Meter', tujuan: 'Ikuti garis sinyalnya', aman: true, kuat: 1, siapkan: (d) => { siapkanModul(d, d.bekal.titipan?.putus ? 2 : 3, 1); d.khas.putus = 0; }, urut: ['sunyi'],
  kabar: [[0, 'Nol Meter'], [4, 'Di dalam garis ungu, angkanya turun']],
};

/** Bot mencari pintu Mang Selo, mengikuti garis sinyal, dan menjauhi tawaran Miranda. */
function nilai(d: Laga, x: number, y: number): number {
  if (d.babak.id === 'nol') return Math.max(0, Math.abs(x - garisSinyal(d, d.ketuk + 1)) - 2) * 3;
  if (d.babak.id === 'selo') { const p = pintuKini(d), tuju = p.nanti?.masuk ?? (p.kedip ? p.keluar! : p.masuk); return Math.max(0, Math.abs(x - tuju) - 2) * 1.2; }
  if (tawaran(d) && Math.hypot(x - TAWARAN.x, y - TAWARAN.y) < TAWARAN.r + 1) return 60;
  // Selama modulnya masih terjahit, lebih berguna searah dengan jahitannya daripada dengan badannya.
  if (d.babak.id === 'miranda' && !d.fase && !d.celah) { const j = d.lawan.slice(1).filter((l) => l.x < JAUH); if (j.length) return Math.min(...j.map((l) => Math.max(0, Math.abs(x - l.x) - 1.5))) * 0.8; }
  return 0;
}
/** Memecahkan es pas ketukan, ke arah yang kosong. Bot jago pergi sebelum beku. Bot santai menunggu sampai beku, dan kadang lupa. */
export function urusBeku(d: Laga, r: Masukan, profil: 'santai' | 'jago'): Masukan {
  const jago = profil === 'jago'; if (!adaLingkar(d) || (!jago && Math.floor(d.ketuk / 2) % 5 === 4)) return r;
  const aman = (jauh: number) => ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).map(([x, y]) => ({ x, y, ke: [jepit(d.x + x * jauh, BATAS.x), jepit(d.y + y * jauh, BATAS.y)] as const }))
    .filter(({ ke: [x, y] }) => Math.hypot(x - d.x, y - d.y) > BEKU.r && !d.serangan.some((s) => s.tampil && d.ketuk < s.t + s.def.lama && dalamSerangan(pada(s, d.ketuk), x, y, 0.5))).sort((a, b) => Math.hypot(...a.ke) - Math.hypot(...b.ke))[0];
  const nanti = d.ketuk + (jago ? 0.2 : 0.32) / d.spb, pas = Math.abs(nanti - Math.round(nanti)) < 0.06;
  if (d.khas.beku) { const ke = pas ? aman(13) : undefined; return ke ? { ...r, x: ke.x, y: ke.y, hindar: true } : { ...r, hindar: false }; }
  const ke = jago && !r.hindar && batasDiam(d) - (d.khas.diam ?? 0) < 0.85 ? aman(4) : undefined; return ke ? { ...r, x: ke.x, y: ke.y } : r;
}
/** Bot jago tidak pernah beku dan membaca papan pintunya. Bot santai sering lupa. */
export function akalDasar(d: Laga, m: Masukan, profil: 'santai' | 'jago'): Masukan {
  const jago = profil === 'jago', r = { ...m }, t = Math.floor(d.ketuk * 2);
  if (!adaLingkar(d) && !m.x && !m.y && (d.khas.diam ?? 0) > (jago ? 0.9 : 1.6) && (jago || t % 5)) r.x = t % 2 ? 1 : -1;
  if (d.babak.id === 'selo') { const p = pintuKini(d); if (!p.buka || Math.abs(d.x - p.masuk) > 5.5 || (jago && p.kedip)) r.tembak = !jago && m.tembak && t % 7 === 0; }
  const nanti = d.ketuk + (jago ? 0.2 : 0.32) / d.spb, j = jendela(d); if (j && jago) r.kilat = j.sisa < 0.5;
  // Tangan yang tenang: tanpa ini reaksi yang tertunda membuatnya bolak-balik lima satuan di sekitar tujuannya.
  if (jago && !r.hindar && Math.floor(d.waktu / DT) % 3 && !d.serangan.some((s) => s.tampil && s.t - d.ketuk < 3 && d.ketuk < s.t + s.def.lama && dalamSerangan(pada(s, d.ketuk), d.x + d.vx * 0.2, d.y + d.vy * 0.2, 1))) r.x = r.y = 0;
  // Orang yang santai tidak mondar-mandir kalau tidak ada yang mengancam. Di sinilah esnya naik.
  if (!jago && d.babak.id === 'padang' && !jendela(d) && !r.tembak && !r.hindar && !d.serangan.some((s) => s.tampil && d.ketuk < s.t + s.def.lama && dalamSerangan(pada(s, d.ketuk), d.x, d.y, 0.8))) r.x = r.y = 0;
  if (benangTarik(d) === 'ikat' && Math.abs(nanti - Math.round(nanti)) < 0.06 && (jago || Math.round(nanti) % 6 === 0)) { r.hindar = true; r.x = d.x > d.lawan[0]!.x ? 1 : -1; }
  return r;
}

const akal = (d: Laga, m: Masukan, profil: 'santai' | 'jago') => urusBeku(d, akalDasar(d, m, profil), profil);

const suara = (dasar: number, rongga: number, rentang: number, lama: number, kuat = 0.7) => ({ bunyi: 'mulut', rongga, dasar, rentang, lama, tiap: 2, kuat }) as const;
const K = { x: 'kamu', y: 'kamu' } as const;
export const URANUS: DefPlanet = {
  id: 'uranus', nama: 'Uranus', rasa: 'Dunia yang rebah, dan semua yang pernah dibuang', lagu: { uranus: KOTAK }, tombol: ['Q', 'lepas modul'], nilai, akal,
  tokoh: {
    Selo: { panggilan: 'Mang Selo', warna: '#e7c48a', tempo: 52, suara: suara(46, 1.02, 3, 0.12, 0.6) },
    Miranda: { panggilan: 'Miranda', warna: '#bfe9f2', tempo: 44, suara: { ...suara(55, 1.1, 2, 0.1, 0.55), gema: 0.4 } },
  },
  serangan: {
    bunga: { nama: 'Bunga Es', kiat: 'Pindah setelah lingkarannya berhenti mengikutimu.', bentuk: 'lingkaran', aba: 2.5, lama: 0.3, r: 3.6, rusak: 18 },
    esSamping: { nama: 'Es Jatuh ke Samping', kiat: 'Naik atau turun dari garisnya. Di sini es jatuh mendatar.', bentuk: 'baris', aba: 3, lama: 0.4, r: 3, rusak: 20 },
    esTegak: { nama: 'Es Jatuh', kiat: 'Geser ke samping, keluar dari jalurnya.', bentuk: 'jalur', aba: 3, lama: 0.4, r: 3, rusak: 20 },
    bongkah: { nama: 'Bongkah Es', kiat: 'Tembak sampai pecah, atau lewat di sela-selanya.', bentuk: 'lingkaran', aba: 4.5, lama: 0.3, r: 3.6, rusak: 20, hp: 20 },
    longsor: { nama: 'Longsor', kiat: 'Lari ke arah yang berlawanan dari jatuhnya. Tarikannya menahanmu, jadi mulai lebih awal.', bentuk: 'sisi', aba: 4.5, lama: 1.2, r: 0, rusak: 26 },
    barang1: { nama: 'Barang Buanganmu', kiat: 'Yang kamu lepas dipakai melawanmu.', bentuk: 'lingkaran', aba: 4.5, lama: 0.6, r: 3.6, rusak: 22 }, barang2: { nama: 'Barang Buanganmu', kiat: 'Yang kamu lepas dipakai melawanmu.', bentuk: 'lingkaran', aba: 4.5, lama: 0.6, r: 3.6, rusak: 22 }, barang3: { nama: 'Barang Buanganmu', kiat: 'Yang kamu lepas dipakai melawanmu.', bentuk: 'lingkaran', aba: 4.5, lama: 0.6, r: 3.6, rusak: 22 },
    larasmu: { nama: 'Laras Kembarmu', kiat: 'Tunggu garisnya berhenti, lalu geser ke samping.', bentuk: 'jalur', aba: 3.5, lama: 0.5, r: 3.4, rusak: 24, kunci: 1.3 },
    mesinmu: { nama: 'Mesin Sayapmu', kiat: 'Sambarannya cepat. Pindah begitu lingkarannya berhenti.', bentuk: 'lingkaran', aba: 2.5, lama: 0.4, r: 5, rusak: 28, kunci: 1.1 },
    pelatmu: { nama: 'Pelat Depanmu', kiat: 'Separuh layar ditutup. Pindah ke separuh yang kosong.', bentuk: 'sisi', aba: 4, lama: 0.6, r: 0, rusak: 26 },
    pemanasmu: { nama: 'Pemanasmu', kiat: 'Naik atau turun dari uapnya.', bentuk: 'baris', aba: 3, lama: 0.6, r: 3.4, rusak: 22, kunci: 1.2 },
    pegasmu: { nama: 'Pegas Siripmu', kiat: 'Yang aman cuma di dalam lingkaran hijau.', bentuk: 'cincin', aba: 4.5, lama: 0.4, r: 5, rusak: 26 },
    pecahan: { nama: 'Lemparan Pecahan', kiat: 'Pindah setelah lingkarannya berhenti mengikutimu.', bentuk: 'lingkaran', aba: 2.5, lama: 0.3, r: 3.6, rusak: 18 },
    benang: { nama: 'Benang Jahit', kiat: 'Berdiri di sela-sela benangnya.', bentuk: 'jalur', aba: 3.5, lama: 0.6, r: 1.9, rusak: 20 },
    peluk: { nama: 'Pelukan Miranda', kiat: 'Benangnya menarikmu ke dia. Menghindar pas ketukan memutusnya, lalu menjauh.', bentuk: 'jalur', aba: 4, lama: 0.6, r: 5, rusak: 28, kunci: 1.6 },
    sandal: { nama: 'Sandal Jepit', kiat: 'Pindah setelah lingkarannya berhenti mengikutimu.', bentuk: 'lingkaran', aba: 2.5, lama: 0.3, r: 3.6, rusak: 18 },
    senter: { nama: 'Sorot Senter', kiat: 'Tunggu garisnya berhenti, lalu geser.', bentuk: 'jalur', aba: 3.5, lama: 0.6, r: 3, rusak: 22, kunci: 1.2 },
    sarung: { nama: 'Kibasan Sarung', kiat: 'Pindah ke separuh yang kosong. Kalau tepinya dilipat, lewat pinggir lebih dekat.', bentuk: 'sisi', aba: 4, lama: 0.6, r: 0, rusak: 24 },
    kentongan: { nama: 'Kentongan', kiat: 'Yang aman cuma di dalam lingkaran hijau.', bentuk: 'cincin', aba: 4, lama: 0.4, r: 5, rusak: 24 },
    nyasar: { nama: 'Pelurumu Sendiri', kiat: 'Pintu KELUAR mengembalikan peluru. Tembak yang bertuliskan MASUK.', bentuk: 'lingkaran', aba: 2, lama: 0.3, r: 3, rusak: 14 },
  },
  kalimat: {
    diam: { nama: 'Sunyi', panjang: 6, isi: [] }, diam8: { nama: 'Sunyi', isi: [] }, sunyi: { nama: 'Mendekat', panjang: 60, isi: [] },
    lepas: { nama: ACARA.lepas, panjang: 10, isi: [] }, putar: { nama: ACARA.putar, isi: [] }, tawaran: { nama: ACARA.tawaran, panjang: 10, isi: [], ucap: [[0.5, ['Miranda', 'Yang ini paling berat dilepas, ya? Ambil lagi saja.']], [5, ['Pipit', 'Kalau kupakai, sinyalnya putus.']]] },
    kenalBunga: { nama: 'Bunga Es', isi: [['bunga', 4, K]] }, kenalEsSamping: { nama: 'Es Samping', isi: [['esSamping', 5, { y: 0 }]] }, kenalEsTegak: { nama: 'Es Tegak', isi: [['esTegak', 5, { x: 0 }]] }, kenalBongkah: { nama: 'Bongkah', isi: [['bongkah', 5, { x: 0, y: 0 }]] }, kenalLongsor: { nama: 'Longsor', isi: [['longsor', 5.5, { sisi: 'atas', y: 0 }]] },
    bungaKejar: { nama: 'Bunga Mekar', isi: [['bunga', 3, K], ['bunga', 5, K], ['bunga', 7, K]] }, esSampingDua: { nama: 'Hujan Mendatar', isi: [['esSamping', 3, { y: 'kamu' }], ['esSamping', 5, { y: 'kamu' }], ['esSamping', 7, { y: 'kamu' }]] },
    esBunga: { nama: 'Es dan Bunga', isi: [['esSamping', 3, { y: -5 }], ['esSamping', 3, { y: 5 }], ['bunga', 5.5, K], ['esSamping', 7.5, { y: 'kamu' }]] },
    bongkahPagar: { nama: 'Pagar Es', isi: [['bongkah', 6, { x: -11, y: 4 }], ['bongkah', 6, { x: -4, y: 4 }], ['bongkah', 6, { x: 4, y: 4 }], ['bongkah', 6, { x: -11, y: -4 }], ['bongkah', 6, { x: -4, y: -4 }], ['bongkah', 6, { x: 4, y: -4 }]] },
    esTegakTiga: { nama: 'Hujan ke Atas', isi: [['esTegak', 3, { x: -8 }], ['esTegak', 3, { x: 0 }], ['esTegak', 3, { x: 8 }], ['esTegak', 5.5, { x: 'kamu' }], ['esTegak', 7.5, { x: 'kamu' }]] },
    longsorKiri: { nama: 'Longsor', isi: [['longsor', 5, { sisi: 'kiri', x: 3 }], ['bunga', 7.5, K]] }, esBongkah: { nama: 'Es dan Bongkah', isi: [['esSamping', 3, { y: 'kamu' }], ['bongkah', 6, { x: -7, y: 0 }], ['bongkah', 6, { x: 7, y: 0 }], ['esSamping', 7.5, { y: 'kamu' }]] },
    putarEs: { nama: ACARA.putar, isi: [['esTegak', 7.5, { x: 'kamu' }]] },
    kenalBarang1: { nama: 'Dari Tanganmu', isi: [['barang1', 5, K]] }, kenalBarang2: { nama: 'Dari Tanganmu', isi: [['barang2', 5, K]] }, kenalBarang3: { nama: 'Dari Tanganmu', isi: [['barang3', 5, K]] },
    barangBunga: { nama: 'Pemungut', isi: [['barang1', 4, K], ['bunga', 7, K]] }, duaBarang: { nama: 'Dua Kenangan', isi: [['barang1', 4, K], ['barang2', 7, K]] }, barangBalik: { nama: 'Dua Kenangan', isi: [['barang2', 4, K], ['barang1', 7, K]] }, barangBongkah: { nama: 'Pemungut', isi: [['barang2', 4, K], ['bongkah', 7, { x: -6, y: 0 }], ['bongkah', 7, { x: 6, y: 0 }]] },
    kenalPecahan: { nama: 'Pecahan', isi: [['pecahan', 4, K]] }, kenalBenang: { nama: 'Benang', isi: [['benang', 5, { x: 0 }]] },
    barangPecahan: { nama: 'Tambal', isi: [['barang1', 4, K], ['pecahan', 6.5, K]] }, pecahanBarang: { nama: 'Sulam', isi: [['pecahan', 3, K], ['barang2', 6, K]] },
    benangPecahan: { nama: 'Jahit Rapat', isi: [['benang', 4, { x: -13.5 }], ['benang', 4, { x: -4.5 }], ['benang', 4, { x: 4.5 }], ['benang', 4, { x: 13.5 }], ['pecahan', 6.5, K]] },
    tigaBarang: { nama: 'Semua Kenangan', panjang: 10, isi: [['barang3', 4, K], ['barang1', 6.5, K], ['barang2', 9, K]] },
    tarik: { nama: ACARA.tarik, isi: [['peluk', 7, { x: 'kamu' }]], ucap: [[0.5, ['Miranda', 'Jangan pergi dulu.']]] }, tarikLagi: { nama: ACARA.tarik, isi: [['peluk', 7, { x: 'kamu' }]] },
    putarBarang: { nama: ACARA.putar, isi: [['pecahan', 3, K], ['barang1', 7, K]] }, benangBarang: { nama: 'Jahit Rapat', isi: [['benang', 4, { x: -9 }], ['benang', 4, { x: 0 }], ['benang', 4, { x: 9 }], ['barang3', 7, K]] },
    menjahit: { nama: 'Menjahit', celah: 'Dia sibuk menjahit!', isi: [] }, merangkul: { nama: 'Memeluk Barangnya', celah: 'Dia memeluk barangnya!', isi: [] },
    kenalSandal: { nama: 'Sandal', isi: [['sandal', 4, K]] }, kenalSenter: { nama: 'Senter', isi: [['senter', 5, { x: 'kamu' }]] }, kenalSarung: { nama: NAMA_LIPAT.tepi, isi: [['sarung', 6, { sisi: 'kiri', x: 0 }]] }, kenalKentongan: { nama: 'Kentongan', isi: [['kentongan', 5, { x: 0, y: 0 }]] }, kenalPindah: { nama: NAMA_LIPAT.pindah, isi: [] },
    sandalDua: { nama: 'Sepasang Sandal', isi: [['sandal', 3, K], ['sandal', 5, K], ['sandal', 7, K]] }, senterSandal: { nama: 'Keliling Kampung', isi: [['senter', 4, { x: 'kamu' }], ['sandal', 6.5, K]] },
    tepiSarung: { nama: NAMA_LIPAT.tepi, panjang: 10, isi: [['sarung', 5, { sisi: 'kiri', x: 4 }], ['sarung', 9, { sisi: 'kanan', x: -4 }]] },
    pindahSandal: { nama: NAMA_LIPAT.pindah, isi: [['sandal', 3, K], ['sandal', 7, K]] }, pindahSarung: { nama: NAMA_LIPAT.pindah, panjang: 10, isi: [['sarung', 8.5, { sisi: 'kanan', x: 0 }]] },
    kentonganSenter: { nama: 'Ketok Tiga Kali', panjang: 9, isi: [['kentongan', 5, { x: -6, y: 0 }], ['senter', 8, { x: 'kamu' }]] }, tepiSenter: { nama: NAMA_LIPAT.tepi, isi: [['senter', 4, { x: 'kamu' }], ['senter', 7, { x: 'kamu' }]] },
    menguap: { nama: 'Menguap', celah: 'Dia menguap!', isi: [] }, melamun: { nama: 'Melamun', celah: 'Dia melamun!', isi: [] },
  },
  alur: [
    { jenis: 'cerita', baris: [['', 'Uranus rebah di jalurnya sendiri. Saljunya jatuh ke samping, dan langitnya lebih dekat dari tanahnya.'], ['Sena', 'Kode Kala. Kali ini ada jaraknya.'], ['Pipit', 'Sembilan ratus meter. Alatku yang bilang, bukan aku.'], ['Sena', 'Dari dulu selalu telat sehari. Sekarang sembilan ratus meter.'], ['Pipit', 'Sinyalnya kecil banget. Nanti harus ada yang dimatiin.']] },
    { jenis: 'main', babak: landasan },
    { jenis: 'cerita', baris: [['', 'Seorang tukang ronda berdiri di tengah salju. Sarungnya diikat di leher, sandalnya beda sebelah.'], ['Selo', 'Malam. Eh, siang. Pokoknya permisi, jalannya ditutup.'], ['Sena', 'Sebentar aja. Kakakku di depan sana.'], ['Selo', 'Aku disuruh ngelipat jalannya buat kamu. Baik-baik kok yang nyuruh.']] },
    { jenis: 'main', babak: selo },
    { jenis: 'cerita', syarat: { menang: 'selo' }, baris: [['Selo', 'Yang nyuruh itu suaranya bisik-bisik. Lewat radio, tiap malam.'], ['Sena', 'Dari mana?'], ['Selo', 'Nah, itu. Kedengarannya deket. Kayak orang ngomong dari sebelahmu.'], ['', 'Termosnya ternyata masih ada isinya. Dia memberikannya ke Sena, lalu tidur sambil berdiri.'], ['Pipit', 'Kopi. Aku nggak minum, tapi sekarang aku lebih susah beku.']] },
    { jenis: 'cerita', baris: [['', 'Di belakangnya terbentang padang bunga es. Bangunan-bangunannya miring semua, seperti orang tidur.'], ['Pipit', 'Sinyalnya ketutup bunyi badanku sendiri.'], ['Sena', 'Maksudnya?'], ['Pipit', 'Makin banyak yang aku bawa, makin nggak kedengeran.']] },
    { jenis: 'main', babak: padang },
    { jenis: 'cerita', baris: [['', 'Sosok itu tersusun dari pecahan. Sebelah wajahnya pintu kapal. Di lengannya, dua modul Pipit sudah dijahit rapi.'], ['Miranda', 'Ini masih bagus. Kenapa dibuang?'], ['Sena', 'Bukan dibuang. Terpaksa.'], ['Miranda', 'Semua bilang begitu. Tidak ada yang kembali mengambil.'], ['Pipit', 'Dua ratus empat puluh meter, Sena. Dia berdiri di tengah jalannya.']] },
    { jenis: 'main', babak: miranda },
    { jenis: 'cerita', baris: [['', 'Barang-barang di badannya jatuh satu-satu. Di bawah semua itu, Miranda kecil sekali.'], ['Miranda', 'Aku kira kalau semuanya kupegang, tidak ada yang pergi.'], ['Sena', '...Aku juga.'], ['Miranda', 'Sisanya masih menempel di kapalmu. Mau kamu bawa ke mana?']] },
    { jenis: 'pilih', tanya: 'Sinyalnya masih berisik. Modul yang tersisa mau diapakan?', opsi: [
      { id: 'lepas', nama: 'Lepas semuanya', risiko: 'Kamu masuk Neptunus dengan kapal polos.', akibat: [['Miranda', 'Aku jagakan. Bukan aku pakai. Aku jagakan.'], ['Pipit', 'Nggak apa-apa. Aku berangkat dari dermaga juga cuma begini.']] },
      { id: 'simpan', nama: 'Simpan satu', risiko: 'Sinyal Kala patah-patah, dan sebagian pesannya hilang.', akibat: [['Sena', 'Satu aja. Buat jaga-jaga.'], ['Miranda', 'Buat jaga-jaga. Aku juga mulainya begitu.']] },
    ] },
    { jenis: 'main', babak: nol },
    { jenis: 'cerita', baris: [['', 'Sumber sinyal: 0 m.'], ['', 'Tidak ada kapal lain. Tidak ada siapa-siapa. Cuma salju, dan Pipit.'], ['Pipit', 'Alatnya rusak. Di sini nggak ada siapa-siapa.'], ['Sena', 'Pit. Kotak hitammu di mana?'], ['Pipit', '...']] },
    { jenis: 'cerita', syarat: { pilih: 'lepas' }, baris: [
      ['Kala', 'Kamu bawa dua roti lagi, ya?'], ['Sena', '...Satunya keburu dingin.'], ['Kala', 'Selalu. Aku suka yang dingin.'], ['Pipit', 'Itu... dari dalam aku. Dari kemarin-kemarin. Kukira mesinnya yang anget.'], ['Sena', 'Aku nyari kamu sampai ujung peta. Kamu di sini terus?'], ['Kala', 'Tiap kamu tidur aku bangun sebentar. Kamu ngorok, tahu.'],
      ['Sena', 'Aku buka sekarang. Aku keluarin kamu.'], ['Kala', 'Jangan. Kalau dibuka paksa, aku nggak ikut keluar.'], ['Kala', 'Dengar dulu. Suar terakhir jangan dinyalakan. Apa pun kata orang di sana.'], ['Sena', 'Iya. Kala, soal pintu itu...'], ['Kala', 'Aku yang minta. Kamu yang percaya. Itu bukan salah.'], ['', 'Suaranya mengecil, lalu tinggal detak. Badan Pipit hangat di tengah salju.'], ['Pipit', 'Pelan-pelan ya terbangnya. Aku bawa orang.'],
    ] },
    { jenis: 'cerita', syarat: { pilih: 'simpan' }, baris: [
      ['Kala', 'Kamu bawa dua... lagi, ya?'], ['Sena', 'Dua apa? Kala! Dua apa?'], ['Pipit', 'Itu dari dalam aku, Sena. Dari dalam aku.'], ['Sena', 'Kamu di situ dari kapan?'], ['Kala', 'Tiap kamu tidur... sebentar. Kamu... tahu.'], ['Sena', 'Aku buka sekarang. Aku keluarin kamu.'], ['Kala', 'Jangan... paksa... nggak ikut keluar.'], ['Kala', 'Dengar dulu. Suar terakhir... dinyalakan. Apa pun kata...'],
      ['Sena', 'Dinyalakan? Dia bilang dinyalakan?'], ['Pipit', 'Ada kata yang hilang. Modul yang satu itu berisik.'], ['Sena', 'Kata apa?'], ['Pipit', 'Aku nggak tahu. Aku cuma tahu ada yang hilang.'], ['', 'Tinggal detak. Satu modul masih menempel, dan rasanya berat sekali.'],
    ] },
  ],
};
