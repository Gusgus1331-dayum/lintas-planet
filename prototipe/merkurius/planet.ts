// Merkurius: nekat. Diam pun berbahaya, dan satu-satunya yang mengincar mereka cuma mau anaknya kembali.
import type { Masukan } from '../../src/aturan/simulasi.ts';
import { HARGA, bendaUtuh, bossHidup, catat, pecahkan, pukulLawan } from '../inti/laga.ts';
import type { Laga, LawanKini } from '../inti/laga.ts';
import type { Babak, DefPlanet } from '../inti/tipe.ts';
import { SIANG } from './lagu.ts';
import { PANAS, SINAR, bayangan, cahaya, meterPanas, panas, pantulkan, rasaPanas, siripTerbuka, teduh } from './panas.ts';

/** Sinar yang dipantulkan sirip kembali ke boss, atau memecahkan semua benda di depan. */
const PANTUL = 110;
const tangkis: Babak['tangkis'] = (d, s) => {
  if (!pantulkan(d, s.id)) return false;
  const l = bossHidup(d)[0]; if (l) pukulLawan(d, l, PANTUL); else for (const b of bendaUtuh(d)) pecahkan(d, b, 60);
  return true;
};
/** Cermin yang ditembak berputar: sinarnya pindah ke sisi seberang. */
const putar: Babak['saatPecah'] = (d, s) => {
  if (s.id !== 'cermin') return;
  const x = s.x, sinar = d.serangan.find((b) => b.id === 'sinar' && !b.mendarat && Math.abs(b.x - x) < 1 && b.t > d.ketuk + 1.5); if (sinar) sinar.x = -x;
};
const bakar: Babak['saatMendarat'] = (d, s) => { if (s.id === 'sinar') for (const b of bendaUtuh(d)) if (Math.abs(b.x - s.x) < s.def.r + 1) pecahkan(d, b, 60); };
const dasar = { lagu: 'merkurius', khas: panas, meter: meterPanas, rasa: rasaPanas, saatPecah: putar, saatMendarat: bakar, tangkis } as const;

const siang: Babak = {
  ...dasar, id: 'siang', nama: 'Siang Panjang', tujuan: 'Kejar bayangannya', aman: true, kuat: 1, urut: ['diam16', 'kenalPecahan', 'kenalSinar', 'kenalSinar', 'kenalCermin', 'cerminKiri', 'diam'],
  radio: [[1, ['Pipit', 'Siripku baru. Mengilap. Silau sendiri.']], [10, ['Sena', 'Kita nggak akan lama di sini.']], [13, ['Pipit', 'Mataharinya juga bilang begitu, empat miliar tahun lalu.']]],
  kabar: [[0, 'Di luar bayangan, panasmu naik'], [5, 'Garis pinggir: bayangannya pindah ke situ'], [11, 'Menembak menambah panas'], [23, 'Q: buka sirip, pantulkan sinar'], [39, 'Tembak cermin untuk memutar sinarnya']],
};

// ---------- Si Suluh ----------
const BANGKAI = { tembak: 14, reda: 1.2, mulai: 15, ledak: 190, /** Bagian tembakan langsung yang menembus kacanya, di luar celah. */ tembus: 0.25 };
/** Panas dua bangkai di dekat Si Suluh, nomor 1 dan 2 di daftar lawan. */
export const panasBangkai = (d: Laga, no: number) => d.khas[`bangkai${no}`] ?? 0;
/** Yang paling panas: 0 pemain, 1 atau 2 bangkai. */
export function terpanas(d: Laga): number { const a = panasBangkai(d, 1), b = panasBangkai(d, 2), p = Math.max(BANGKAI.mulai, d.khas.panas ?? 0); return a > p && a >= b ? 1 : b > p ? 2 : 0; }
const suluh: Babak = {
  ...dasar, id: 'suluh', nama: 'Si Suluh', tujuan: 'Panaskan bangkai di dekatnya', kuat: 2.2, bolehLewat: true, santai: [20, 60],
  lawan: [{ nama: 'Si Suluh', gelar: 'Perawat cermin yang buta', hp: 1400, r: 3.4, z: 44 }, ...[-9, 9].map((x) => ({ nama: 'Bangkai', gelar: '', hp: 1, r: 2.6, z: 38, alat: true, gerak: (_: Laga, l: LawanKini) => { l.x = x; l.y = -2; } }))],
  khas: (d, m) => { const lalu = d.khas.ketuk ?? d.ketuk; for (const n of [1, 2]) d.khas[`bangkai${n}`] = Math.max(0, panasBangkai(d, n) - BANGKAI.reda * (d.ketuk - lalu)); panas(d, m); },
  saatTembakan: (d, l) => {
    if (!l) return true;
    d.hitung.kena++;
    if (!l.def.alat) { l.hp -= HARGA.rusakTembak * (d.celah ? HARGA.celah : BANGKAI.tembus); catat(d, 'kena', d.celah ? 'kritis' : ''); return false; }
    d.khas[`bangkai${l.no}`] = Math.min(100, panasBangkai(d, l.no) + BANGKAI.tembak); return false;
  },
  incar: (d, s) => { const n = s.id === 'sorot' ? terpanas(d) : 0; return n ? d.lawan[n]!.x : d.x; },
  saatMendarat: (d, s) => {
    if (s.id !== 'sorot') return;
    for (const n of [1, 2]) if (Math.abs(d.lawan[n]!.x - s.x) < 1.5 && panasBangkai(d, n) > 0) { d.khas[`bangkai${n}`] = 0; d.khas[`ledak${n}`] = d.ketuk; catatLedak(d); }
  },
  fase: [
    { kenal: ['kenalSorot', 'kenalKaca'], acak: ['sorotSatu', 'kacaSorot'], tutup: 'usapMata' },
    { kenal: ['kenalSapu'], acak: ['sorotDua', 'sapuSorot', 'kacaSorot'], tutup: 'usapMata' },
  ],
  ucap: {
    datang: [['Suluh', 'Hangat... ada tamu? Maaf, saya cuma bisa lihat yang hangat.'], ['Pipit', 'Bikin sesuatu lebih hangat dari kita.']],
    marah: [['Suluh', 'Banyak sekali tamunya. Semuanya hangat.']], hampir: [['Suluh', 'Cerminnya sudah bersih, belum?']], kalah: [['Suluh', 'Oh. Dingin. Akhirnya.']],
  },
};
function catatLedak(d: Laga) { pukulLawan(d, d.lawan[0]!, BANGKAI.ledak); }

// ---------- Stage ----------
const fajar: Babak = {
  ...dasar, id: 'fajar', nama: 'Garis Fajar', tujuan: 'Jangan terkejar siang', kuat: 0.8,
  urut: ['diam', 'kenalBatu', 'batuPagar', 'kenalRetak', 'batuPagar', 'retakKejar', 'kacaKejar', 'batuPagar', 'retakGanda', 'batuRetak', 'diam', 'batuPagar', 'kacaKejar', 'retakKejar', 'batuRetak', 'batuPagar', 'retakGanda', 'kacaKejar', 'batuRetak', 'retakKejar', 'batuPagar', 'diam'],
  radio: [[1, ['Pipit', 'Di belakang kita siang. Di depan malam. Pilih malam.']], [50, ['Sena', 'Ada bekas pendaratan. Ada yang jatuh di sini.']], [55, ['Pipit', 'Nggak ada bulan, nggak ada penjaga. Nggak ada yang ngingetin dia.']], [110, ['Sena', 'Lebih cepat lagi.']], [113, ['Pipit', 'Ini sudah cepat, Sena.']]],
  kabar: [[0, 'Garis Fajar'], [6, 'Menembak bikin pelan. Fajarnya mendekat'], [26, 'Kena serangan juga bikin tertinggal']],
};
const kebun: Babak = {
  ...dasar, id: 'kebun', nama: 'Kebun Cermin', tujuan: 'Putar sinarnya, cari bayangan', kuat: 0.8,
  urut: ['diam', 'cerminKiri', 'kenalPerawat', 'cerminKanan', 'cerminDua', 'perawatBaris', 'sinarKejar', 'cerminKiri', 'cerminPerawat', 'kacaKejar', 'cerminDua', 'diam', 'sinarKejar', 'cerminPerawat', 'cerminKanan', 'perawatBaris', 'cerminDua', 'sinarKejar', 'cerminPerawat', 'kacaKejar', 'cerminKiri', 'diam'],
  radio: [[1, ['Sena', 'Cerminnya buat apa?']], [4, ['Pipit', 'Biar Suarnya kelihatan dari jauh. Dari jauh banget.']], [60, ['Pipit', 'Mesinku bunyinya aneh. Kita berhenti sebentar, ya.']], [65, ['Sena', 'Nanti. Suarnya sudah dekat.']], [120, ['Pipit', 'Sena.']], [123, ['Sena', 'Sebentar lagi!']]],
  kabar: [[0, 'Kebun Cermin'], [9, 'Cermin yang ditembak melempar sinar ke seberang']],
};

// ---------- Induk Laron ----------
const laron: Babak = {
  ...dasar, id: 'laron', nama: 'Induk Laron', tujuan: 'Cari bayangannya di tanah', kuat: 1.4, santai: [25, 33],
  lawan: [{ nama: 'Induk Laron', gelar: 'Bersembunyi di silau', hp: 2250, r: 4.4, z: 46, gerak: (d, l) => { l.x = Math.sin(d.ketuk * Math.PI / 14) * 10; l.y = 6 + Math.sin(d.ketuk * Math.PI / 8); } }],
  fase: [
    { kenal: ['kenalTerkam', 'kenalKilau', 'kenalKepak', 'kenalSerbuk'], acak: ['terkamDua', 'kilauTerkam', 'kepakKilau', 'serbuk'], tutup: 'hinggap' },
    { kenal: ['gelapDatang', 'kenalDekap'], acak: ['dekapTerkam', 'terkamTiga', 'kepakDua', 'serbuk'], tutup: 'memanggil' },
  ],
  ucap: {
    datang: [['Sena', 'Mana? Aku nggak lihat apa-apa.'], ['Pipit', 'Lihat tanahnya. Bayangannya besar.']],
    marah: [['', 'Sayapnya menutup matahari.'], ['Pipit', 'Gelap. Sena, dia nggak lihat kamu. Dia lihat mesinku.']], hampir: [['Pipit', 'Dia capek. Dia tetap ke sini.']], kalah: [['Pipit', 'Dia masih bersuara. Pelan banget.']],
  },
};

/** Bot mencari bayangan, makin panas makin butuh. */
function nilai(d: Laga, x: number): number {
  if (cahaya(d) !== 'lajur') return 0;
  const b = bayangan(d.ketuk), tuju = b.nanti !== null && d.ketuk % PANAS.tiap > PANAS.tiap - 1.5 ? b.nanti : b.x; return Math.max(0, Math.abs(x - tuju) - b.r + 1.2) * (0.25 + (d.khas.panas ?? 0) / 45);
}
/** Bot jago menahan tembakan saat panas dan membuka sirip tepat waktu. Bot santai sering lupa. */
function akal(d: Laga, m: Masukan, profil: 'santai' | 'jago'): Masukan {
  const jago = profil === 'jago', p = d.khas.panas ?? 0, tunda = jago ? 0.2 : 0.32; let tembak = m.tembak;
  if (p > (jago ? 60 : 85) && !d.celah) tembak = false;
  if (d.babak.id === 'fajar' && (d.khas.jarak ?? 40) < (jago ? 18 : 6)) tembak = false;
  if (d.babak.id === 'suluh' && jago && !d.celah && Math.abs(d.x - d.lawan[0]!.x) < Math.min(...d.lawan.slice(1).map((l) => Math.abs(d.x - l.x))) && p > 25) tembak = false;
  const sinar = d.serangan.find((s) => SINAR.has(s.id) && s.tampil && !s.mendarat && Math.abs(s.x - d.x) < s.def.r && (s.t - d.ketuk) * d.spb < tunda + 0.25);
  return { ...m, tembak, kilat: !!sinar && !siripTerbuka(d) && (jago || sinar.no % 4 === 0) };
}
export { teduh };

const suara = (dasar: number, rongga: number, rentang: number, kuat = 0.7) => ({ bunyi: 'mulut', rongga, dasar, rentang, lama: 0.06, tiap: 2, kuat }) as const;
const K = { x: 'kamu', y: 'kamu' } as const;
export const MERKURIUS: DefPlanet = {
  id: 'merkurius', nama: 'Merkurius', rasa: 'Siang yang tidak pernah selesai', lagu: { merkurius: SIANG }, kapal: { laju: 0.95, perisai: 0 }, tombol: ['Q', 'buka sirip'], nilai, akal,
  tokoh: { Suluh: { panggilan: 'Si Suluh', warna: '#ffd08a', tempo: 46, suara: suara(50, 0.96, 3) } },
  sebab: { terbakar: { nama: 'Panas Matahari', kiat: 'Masuk bayangan sebelum panasnya penuh. Menembak bikin makin panas.' } },
  serangan: {
    pecahan: { nama: 'Pecahan Kaca', kiat: 'Pindah setelah lingkarannya berhenti mengikutimu.', bentuk: 'lingkaran', aba: 2.5, lama: 0.3, r: 3.4, rusak: 18 },
    sinar: { nama: 'Sinar Cermin', kiat: 'Geser dari jalurnya, atau buka sirip tepat sebelum menyala.', bentuk: 'jalur', aba: 4, lama: 0.6, r: 3, rusak: 24 },
    cermin: { nama: 'Cermin Dewan', kiat: 'Tembak supaya sinarnya pindah, atau lewat di sampingnya.', bentuk: 'lingkaran', aba: 4, lama: 0.3, r: 3.2, rusak: 18, hp: 10 },
    perawat: { nama: 'Drone Perawat', kiat: 'Tembak sampai pecah, atau pancing sinar ke arahnya.', bentuk: 'lingkaran', aba: 4.5, lama: 0.3, r: 3.4, rusak: 20, hp: 30 },
    batu: { nama: 'Batu Retak', kiat: 'Cari celahnya. Menembak bikin fajarnya mendekat.', bentuk: 'lingkaran', aba: 4.5, lama: 0.3, r: 3.8, rusak: 20, hp: 30 },
    retak: { nama: 'Tanah Retak', kiat: 'Geser ke samping sebelum retakannya menyembur.', bentuk: 'jalur', aba: 3, lama: 0.5, r: 3.2, rusak: 22 },
    sorot: { nama: 'Sorot Si Suluh', kiat: 'Dia menyorot yang terpanas. Panaskan bangkainya, dan dinginkan dirimu.', bentuk: 'jalur', aba: 4, lama: 0.7, r: 3.2, rusak: 28, kunci: 1.5 },
    sapu: { nama: 'Sapuan Lampu', kiat: 'Naik atau turun dari garisnya.', bentuk: 'baris', aba: 3, lama: 0.5, r: 3, rusak: 20 },
    terkam: { nama: 'Terkaman Induk Laron', kiat: 'Tunggu bayangannya berhenti, lalu pindah.', bentuk: 'lingkaran', aba: 3, lama: 0.4, r: 4.4, rusak: 26, kunci: 1.2 },
    kilau: { nama: 'Kilau Sayap', kiat: 'Buka sirip tepat sebelum menyala, atau geser.', bentuk: 'jalur', aba: 3.5, lama: 0.5, r: 3, rusak: 24, kunci: 1.2 },
    kepak: { nama: 'Kepakan', kiat: 'Naik atau turun dari anginnya.', bentuk: 'baris', aba: 3, lama: 0.5, r: 3.2, rusak: 20 },
    serbuk: { nama: 'Serbuk Panas', kiat: 'Lewat di sela-selanya.', bentuk: 'lingkaran', aba: 3.5, lama: 1, r: 3, rusak: 18 },
    dekap: { nama: 'Dekapan', kiat: 'Masuk ke lingkaran hijau, di antara sayapnya.', bentuk: 'cincin', aba: 4.5, lama: 0.6, r: 5, rusak: 26 },
  },
  kalimat: {
    diam: { nama: 'Sunyi', panjang: 6, isi: [] }, diam16: { nama: 'Sunyi', panjang: 16, isi: [] },
    kenalPecahan: { nama: 'Pecahan', isi: [['pecahan', 4, K]] }, kenalSinar: { nama: 'Sinar', isi: [['sinar', 5, { x: 'kamu' }]] }, kenalCermin: { nama: 'Cermin', isi: [['cermin', 5, { x: 0, y: 0 }]] },
    cerminKiri: { nama: 'Cermin Kiri', panjang: 10, isi: [['cermin', 5, { x: -6, y: 0 }], ['sinar', 8, { x: -6 }]] }, cerminKanan: { nama: 'Cermin Kanan', panjang: 10, isi: [['cermin', 5, { x: 7, y: -2 }], ['sinar', 8, { x: 7 }]] },
    cerminDua: { nama: 'Dua Cermin', panjang: 12, isi: [['cermin', 5, { x: -9, y: 1 }], ['sinar', 8, { x: -9 }], ['cermin', 7, { x: 3, y: -2 }], ['sinar', 10, { x: 3 }]] },
    kenalPerawat: { nama: 'Drone Perawat', isi: [['perawat', 5, { x: 0, y: 0 }]] },
    perawatBaris: { nama: 'Regu Perawat', isi: [['perawat', 5, { x: -9, y: 0 }], ['perawat', 5, { x: 0, y: 0 }], ['perawat', 5, { x: 9, y: 0 }], ['sinar', 7, { x: 'kamu' }]] },
    cerminPerawat: { nama: 'Cermin dan Perawat', panjang: 12, isi: [['cermin', 5, { x: -7, y: 0 }], ['perawat', 9, { x: 6, y: 0 }], ['perawat', 9, { x: 9, y: -4 }], ['sinar', 8, { x: -7 }]] },
    sinarKejar: { nama: 'Sinar Mencari', isi: [['sinar', 4, { x: 'kamu' }], ['sinar', 7, { x: 'kamu' }]] }, kacaKejar: { nama: 'Hujan Kaca', isi: [['pecahan', 3, K], ['pecahan', 5, K], ['pecahan', 7, K]] },
    kenalBatu: { nama: 'Batu', isi: [['batu', 5, { x: 0, y: 0 }]] }, kenalRetak: { nama: 'Retakan', isi: [['retak', 4, { x: 0 }]] },
    batuPagar: { nama: 'Pagar Batu', isi: [['batu', 6, { x: -12, y: -4 }], ['batu', 6, { x: -5, y: -4 }], ['batu', 6, { x: 2, y: -4 }], ['batu', 6, { x: -12, y: 4 }], ['batu', 6, { x: -5, y: 4 }], ['batu', 6, { x: 2, y: 4 }]] },
    retakKejar: { nama: 'Retakan Mengejar', isi: [['retak', 3, { x: 'kamu' }], ['retak', 5, { x: 'kamu' }], ['retak', 7, { x: 'kamu' }]] }, retakGanda: { nama: 'Retakan Lebar', isi: [['retak', 3, { x: -7 }], ['retak', 3, { x: 0 }], ['retak', 3, { x: 7 }], ['retak', 6, { x: 'kamu' }]] },
    batuRetak: { nama: 'Batu dan Retakan', isi: [['batu', 5, { x: -7, y: -2 }], ['batu', 5, { x: 7, y: -2 }], ['retak', 7, { x: 'kamu' }]] },
    kenalSorot: { nama: 'Mencari Hangat', isi: [['sorot', 5, { x: 'kamu' }]] }, kenalKaca: { nama: 'Kaca Jatuh', isi: [['pecahan', 4, K]] }, kenalSapu: { nama: 'Sapuan', isi: [['sapu', 4, { y: 0 }]] },
    sorotSatu: { nama: 'Yang Terhangat', isi: [['sorot', 6, { x: 'kamu' }]] }, sorotDua: { nama: 'Dua Tamu', isi: [['sorot', 4, { x: 'kamu' }], ['sorot', 7, { x: 'kamu' }]] },
    kacaSorot: { nama: 'Bersih-bersih', isi: [['pecahan', 3, K], ['sorot', 6, { x: 'kamu' }]] }, sapuSorot: { nama: 'Lap Cermin', isi: [['sapu', 3, { y: 'kamu' }], ['sorot', 6, { x: 'kamu' }]] },
    usapMata: { nama: 'Mengusap Mata', celah: 'Dia mengusap matanya!', isi: [], ucap: [[1, ['Suluh', 'Sebentar. Dulu saya bisa lihat, lho.']]] },
    kenalTerkam: { nama: 'Terkaman', isi: [['terkam', 5, K]] }, kenalKilau: { nama: 'Kilau', isi: [['kilau', 5, { x: 'kamu' }]] }, kenalKepak: { nama: 'Kepakan', isi: [['kepak', 4, { y: 0 }]] },
    terkamDua: { nama: 'Mencari Inti', isi: [['terkam', 4, K], ['terkam', 7, K]] }, kilauTerkam: { nama: 'Silau', isi: [['kilau', 4, { x: 'kamu' }], ['terkam', 7, K]] }, kepakKilau: { nama: 'Sayap Terbuka', isi: [['kepak', 3, { y: 'kamu' }], ['kilau', 6, { x: 'kamu' }]] },
    kenalSerbuk: { nama: 'Serbuk', isi: [['serbuk', 5, { x: 0, y: 0 }]] },
    serbuk: { nama: 'Serbuk', isi: [['serbuk', 5, { x: -10, y: 0 }], ['serbuk', 5, { x: 0, y: 4 }], ['serbuk', 5, { x: 0, y: -5 }], ['serbuk', 5, { x: 10, y: 0 }]] },
    hinggap: { nama: 'Hinggap', celah: 'Dia hinggap!', isi: [] },
    gelapDatang: { nama: 'Gelap', panjang: 8, isi: [] }, kenalDekap: { nama: 'Dekapan', isi: [['dekap', 5, { x: 0, y: 0 }]] },
    dekapTerkam: { nama: 'Dekapan', isi: [['dekap', 5, { x: -4, y: 0 }], ['terkam', 7.5, K]] }, terkamTiga: { nama: 'Mencari dalam Gelap', isi: [['terkam', 3, K], ['terkam', 5, K], ['terkam', 7, K]] }, kepakDua: { nama: 'Angin Malam', isi: [['kepak', 3, { y: 'kamu' }], ['kepak', 5, { y: 'kamu' }], ['terkam', 7.5, K]] },
    memanggil: { nama: 'Memanggil', celah: 'Dia memanggil anaknya!', isi: [], ucap: [[1, ['Pipit', 'Mesinku ikut bunyi. Kayak menjawab.']]] },
  },
  alur: [
    { jenis: 'cerita', baris: [['', 'Merkurius tidak punya bulan, jadi tidak punya penjaga. Cuma matahari, dan cermin sebesar kota.'], ['Pipit', 'Termometerku berhenti di angka terakhir. Angkanya habis.'], ['Sena', 'Ambil Suarnya, terus pergi. Cepat.'], ['Pipit', 'Kamu bilang begitu juga di Mars.']] },
    { jenis: 'main', babak: siang },
    { jenis: 'cerita', baris: [['', 'Sebuah mesin tua mengelap cermin yang sudah bersih. Matanya putih.'], ['Suluh', 'Siapa itu? Hangatnya kecil. Kurir, ya?'], ['Sena', 'Matanya kenapa?'], ['Suluh', 'Saya lihat Suarnya menyala dari dekat. Sekali saja. Cukup.']] },
    { jenis: 'main', babak: suluh },
    { jenis: 'cerita', syarat: { menang: 'suluh' }, baris: [['Suluh', 'Setahun lalu ada yang jatuh di sini. Hangatnya sebentar, lalu hilang.'], ['Sena', '...Hilang ke mana?'], ['Suluh', 'Tidak tahu. Yang di sebelahnya jadi lebih hangat. Mungkin mesin.'], ['', 'Si Suluh memberi kaca lap terbaiknya. Sirip Pipit lebih cepat siap dibuka lagi.']] },
    { jenis: 'cerita', baris: [['Pipit', 'Siangnya jalan ke arah kita. Pelan, tapi nggak berhenti.'], ['Sena', 'Berarti kita jangan berhenti juga.']] },
    { jenis: 'main', babak: fajar },
    { jenis: 'cerita', baris: [['', 'Di balik garis fajar, cermin Dewan berdiri rapat seperti kebun.'], ['Pipit', 'Lewat pinggir lebih teduh. Lebih lama, tapi teduh.'], ['Sena', 'Lewat tengah.'], ['Pipit', 'Sena, badanku...'], ['Sena', 'Lewat tengah, Pipit.']] },
    { jenis: 'main', babak: kebun },
    { jenis: 'cerita', baris: [['', 'Mesin Pipit mati. Kapal itu meluncur tanpa suara ke satu-satunya bayangan yang tersisa.'], ['Sena', 'Pipit? Pipit, jawab. Maaf. Maaf, aku yang maksa.'], ['Pipit', '...Masih di sini. Panas dikit.'], ['Sena', 'Aku harus bilang sesuatu. Malam itu aku yang jaga.'], ['Sena', 'Kala minta dibukain pintu, dan aku buka. Nggak ada yang maksa. Aku yang buka.'], ['Pipit', 'Kenapa baru bilang?'], ['Sena', 'Soalnya di sini nggak ada siapa-siapa. Cuma kamu.'], ['Pipit', 'Aku juga punya cerita. Paginya aku ditemukan tanpa kotak hitam. Mungkin aku mabuk.'], ['', 'Bayangan di tanah bergerak. Tidak ada awan di Merkurius.']] },
    { jenis: 'main', babak: laron },
    { jenis: 'pilih', tanya: 'Induk Laron tidak bisa terbang lagi. Dia masih merayap ke arah Pipit.', opsi: [
      { id: 'lepas', nama: 'Biarkan dia lewat', risiko: 'Kamu pulang tanpa inti untuk upgrade.', akibat: [['', 'Induk Laron menyentuh hidung Pipit dengan sungutnya. Lama. Lalu dia pergi ke arah matahari.'], ['Pipit', 'Dia nggak marah. Dia cuma memastikan.']] },
      { id: 'habisi', nama: 'Habisi', risiko: 'Kawanannya akan ingat.', akibat: [['', 'Sunyi. Di kejauhan, ratusan sayap berhenti mengepak bersamaan.'], ['Pipit', 'Intinya masih hangat. Aku nggak mau pegang.']] },
    ] },
    { jenis: 'cerita', baris: [['', 'Suar Merkurius menyala. Dari sini hampir tidak kelihatan bedanya.'], ['Sena', 'Kamu marah? Soal pintu itu.'], ['Pipit', 'Aku kapal pos. Aku antar surat, bukan vonis.'], ['Sena', 'Pipit.'], ['Pipit', 'Nggak. Aku nggak marah. Tapi lain kali lewat pinggir.']] },
  ],
};
