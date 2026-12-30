// Neptunus: merelakan. Semua pelajaran kembali, dan yang terakhir adalah melepas kursi yang ditawarkan.
import { DT, jepit } from '../../src/aturan/tetap.ts';
import { ucap } from '../inti/laga.ts';
import type { Laga, LawanKini } from '../inti/laga.ts';
import type { Adegan, Babak, DefPlanet, Kata } from '../inti/tipe.ts';
import { ADEGAN_AKHIR, sikap } from './akhir.ts';
import { bantu, incarGema, jejak, kursi, lewatGerbang, pusaran, putusBaris, saringFase, suaraKala } from './kembali.ts';
import { UJUNG } from './lagu.ts';
import { RAGU, letakDulu, meterRagu, ragu, rekam, sedangRagu } from './ragu.ts';
import { ingatan, rangkaian } from './triton.ts';
import { DUDUK, duduk, jagaDuduk, jagaLentera, lentera, palu, sedangDuduk, tahanDuduk } from './tuntun.ts';

/** Urutannya tetap: rasa ragu dulu, lalu mekanik babaknya, dan suara Kala paling akhir supaya semua ucapannya ikut terputus. */
const khas = (tambah?: (d: Laga) => void): Babak['khas'] => (d) => { rekam(d); ragu(d); pusaran(d); tambah?.(d); suaraKala(d); };
/** Melepas semua modul di Uranus: masuk dengan kapal polos, satu sel pulih lebih sedikit. Yang menyimpan satu membawa satu pelat. */
const bawaan = (d: Laga) => { const u = sikap(jejak(d), 'uranus'); if (u === 'kasih') d.sel--; if (u === 'lain') d.perisai++; };
const dasar = { lagu: 'neptunus', khas: khas(), meter: meterRagu, siapkan: bawaan, incar: incarGema, rasa: (d: Laga) => ({ lapis: 2, marah: false, gelap: sedangRagu(d) }) } as const;

const ujung: Babak = {
  ...dasar, id: 'ujung', nama: 'Ujung Peta', tujuan: 'Jangan berhenti terlalu lama', aman: true, kuat: 1, khas: khas(jagaLentera), urut: ['sunyi16', 'kenalPilar', 'kenalOmbak', 'kenalBintang', 'kenalKawanan', 'sunyi'],
  rasa: (d) => ({ lapis: d.ketuk < 20 ? 1 : 2, marah: false, gelap: sedangRagu(d) }),
  radio: [[1, ['Pipit', 'Bintangnya banyak banget. Petaku habis di sini.']], [7, ['Sena', 'Berarti lurus aja.']], [29, ['Pipit', 'Itu katedral? Di atas laut?']], [34, ['Sena', 'Dewan suka yang tinggi-tinggi.']]],
  kabar: [[0, 'Terus berpindah membuatmu yakin'], [8, 'Yakin membuka lentera Kala. Terbang ke sana'], [20, 'Bertahan di satu tempat membuat ragu, dan lenteranya padam'], [44, 'Laron yang mendekat bisa ditembak']],
};

// ---------- Triton ----------
/** Bulan yang mengorbit terbalik. Saat pusing dia malah berputar ke arah yang benar. */
function orbit(d: Laga, l: LawanKini) { const k = d.khas; k.putar = (k.putar ?? 0) + (d.celah ? 1.6 : -1) * DT / d.spb; const a = k.putar * Math.PI / 10; l.x = Math.cos(a) * 9; l.y = 2.5 + Math.sin(a) * 3.5; }
const triton: Babak = {
  ...dasar, id: 'triton', nama: 'Triton', tujuan: 'Ingat contohnya, balikkan urutannya', kuat: 1.5, bolehLewat: true, santai: [20, 60], khas: khas(ingatan),
  lawan: [{ nama: 'Triton', gelar: 'Yang berputar terbalik', hp: 1800, r: 3.4, z: 48, gerak: orbit }],
  rasa: (d) => ({ lapis: 1 + d.fase, marah: false, gelap: sedangRagu(d) }),
  fase: [
    { kenal: ['kenalBalik', 'kenalPusat', 'tigaA'], acak: ['tigaB', 'tigaC', 'empatA', 'empatB'], tutup: 'salam' },
    { kenal: ['limaA'], acak: ['limaB', 'limaC', 'enamA', 'enamB'], tutup: 'salamPanjang' },
  ],
  ucap: {
    datang: [['Triton', 'Selamat tinggal. Kamu kalah. Kita bertarung. Halo.'], ['Pipit', 'Dia ngomongnya dari belakang. Mainnya juga, kayaknya.']],
    marah: [['Triton', 'Lebih panjang. Sekarang. Capek. Belum?']], hampir: [['Triton', 'Mulai. Baru. Aku.']], kalah: [['Triton', 'Halo. Sekali. Senang. Akhirnya.']],
  },
};

// ---------- Stage ----------
const laut: Babak = {
  ...dasar, id: 'laut', nama: 'Laut Tanpa Dasar', tujuan: 'Kejar lentera Kala selagi yakin', kuat: 1.5, khas: khas(jagaLentera), saatMendarat: lewatGerbang,
  urut: ['sunyi', 'kenalPusaran', 'suaraKanan', 'kawananSatu', 'pusaranOmbak', 'suaraKiri', 'bintangHujan', 'pusaranDua', 'kawananPusaran', 'suaraKanan', 'ombakGanda', 'sunyi', 'pusaranPilar', 'bintangHujan', 'suaraKiri', 'kawananSatu', 'pusaranDua', 'ombakBintang', 'suaraKanan', 'kawananPusaran', 'pusaranPilar', 'sunyi'],
  radio: [[1, ['Sena', 'Lautnya nggak ada pantainya.']], [5, ['Pipit', 'Nggak ada dasarnya juga. Aku sudah tanya ke bawah.']], [94, ['Sena', 'Kalian berdua selalu begini waktu terbang?']], [98, ['Pipit', 'Aku baru tahu ada dia tiga hari lalu.']]],
  kabar: [[0, 'Laut Tanpa Dasar'], [4, 'Lentera Kala cuma terbuka buat yang yakin'], [9, 'Pinggir pusaran mengisi tenaga. Tengahnya menelan'], [19, 'Pipit dan Kala tidak sepakat. Dua-duanya benar']],
};
const dewan: Babak = {
  ...dasar, id: 'dewan', nama: 'Kursi Dewan', tujuan: 'Duduk itu aman, tapi jangan keenakan', kuat: 1.25, khas: khas((d) => { kursi(d); jagaDuduk(d); palu(d); }), tangkis: tahanDuduk,
  urut: ['kenalPalu', 'kenalLingkar', 'kursiBumi', 'kenalLaras', 'kursiMars', 'kenalTerkam', 'kursiMerkurius', 'kenalGema', 'kursiVenus', 'kenalSalip', 'kursiJupiter', 'kenalCincin', 'kursiSaturnus', 'kenalTambal', 'kursiUranus', 'kenalMundur', 'kursiNeptunus', 'larasGema', 'lingkarTerkam', 'sunyi'],
  radio: [[1, ['Pipit', 'Delapan kursi. Buat penjaga, katanya. Bukan buat Dewan.']], [148, ['Sena', 'Ada satu lagi. Di tengah. Lebih tinggi.']], [153, ['Elang', 'Itu bukan untuk penjaga, Nak.']]],
  kabar: [[0, 'Kursi Dewan'], [4, 'Palu Dewan jatuh di yang mulai ragu'], [14, 'Lingkaran emas menahan semua serangan. Tapi duduk membuat ragu'], [36, 'Yang pernah kamu tolong akan berdiri untukmu']],
};

// ---------- Elang ----------
const TIANG = [-9, 0, 9, 0];
/** Kapten: pindah pos tepat tiap 8 ketukan, seperti upacara. Suar: melayang tinggi di tengah. Orang tua: berjalan pelan ke arahmu. */
function gerakElang(d: Laga, l: LawanKini) {
  const f = d.fase, tuju = f === 0 ? TIANG[Math.floor(Math.max(0, d.ketuk) / 8) % 4]! : f === 1 ? Math.sin(d.ketuk * Math.PI / 16) * 4 : d.x, laju = f === 0 ? 26 : f === 1 ? 10 : 4;
  l.x = jepit(l.x + jepit(tuju - l.x, laju * DT), 13); l.y += ((f === 0 ? 3 : f === 1 ? 6 : 0.5) - l.y) * 0.04; l.z += ((f === 2 ? 34 : f === 1 ? 58 : 50) - l.z) * 0.03;
}
const PESAN_FASE: readonly (readonly Kata[])[] = [[], [['Elang', 'Baik. Kalau begitu saya sendiri yang jadi Suarnya.'], ['Kala', 'Terangnya nggak bisa dilawan. Cari bayangan, ikut terus.']], [['', 'Intinya padam. Yang tersisa cuma seorang laki-laki tua dan tongkatnya.'], ['Elang', 'Dulu ada satu kota. Saya ragu satu malam. Paginya tidak ada kota.']]];
/** Tawarannya makin pendek tiap kali dia bersandar. */
const TAWARAN: readonly Kata[] = [['Elang', 'Kursinya masih kosong, Nak. Saya tidak menyimpannya untuk orang lain.'], ['Elang', 'Kamu tidak perlu suka. Cukup duduk. Saya juga dulu begitu.'], ['Elang', 'Duduklah. Tolong.']];
const pesanFase = (d: Laga) => { if (d.khas.pesan === d.fase) return; d.khas.pesan = d.fase; for (const k of PESAN_FASE[d.fase]!) ucap(d, k); };
const tawaran = (d: Laga) => { const k = d.khas; if (d.fase === 2 && d.celah && !k.tawar) ucap(d, TAWARAN[Math.min(TAWARAN.length - 1, k.tawaran = (k.tawaran ?? -1) + 1)]!); k.tawar = d.fase === 2 && d.celah ? 1 : 0; };
const elang: Babak = {
  ...dasar, id: 'elang', nama: 'Nakhoda Elang', tujuan: 'Lawan sampai dia berhenti berdiri', kuat: 1.15, santai: [6, 11], khas: khas((d) => { pesanFase(d); tawaran(d); bantu(d); }),
  lawan: [{ nama: 'Elang', gelar: 'Nakhoda Suar', hp: 3100, r: 3.8, z: 50, gerak: gerakElang }],
  siapkan: (d) => { bawaan(d); if (d.bekal.menang?.includes('triton')) d.perisai++; d.babak = { ...d.babak, fase: saringFase(d.babak.fase!, jejak(d)) }; },
  // Ayunan orang tua jatuh di depannya sendiri, bukan di kamu.
  incar: (d, s) => s.id === 'ayunan' ? d.lawan[0]!.x : incarGema(d, s),
  rasa: (d) => ({ lapis: d.fase === 2 ? 1 : 2 + d.fase, marah: d.fase === 1, gelap: sedangRagu(d) }),
  fase: [
    { kenal: ['kenalTongkat', 'kenalSapu', 'kenalSalut', 'kenalSiaga'], acak: ['siagaSalut', 'tongkatSalut', 'baris', 'sapuBersih', 'pinjamGema', 'pinjamJali', 'pinjamMars', 'pinjamLaron', 'pinjamPurnama', 'pinjamTitan', 'pinjamMiranda'], tutup: 'rapikanTopi' },
    { kenal: ['kenalSuar', 'kenalPercik', 'kenalKilat'], acak: ['suarKiri', 'suarKilat', 'suarKanan', 'panen', 'kawananMarah'], tutup: 'berkedip' },
    { kenal: ['kenalAyunan', 'kenalLangkah'], acak: ['ayunLangkah', 'ayunDua', 'langkahDua', 'sisaPerintah'], tutup: 'bersandar' },
  ],
  ucap: {
    datang: [['Elang', 'Saya tidak memilihmu karena kamu hebat, Nak. Saya memilihmu karena kamu tidak akan berhenti.'], ['Sena', 'Ini aku lagi berhenti.']],
    hampir: [['Pipit', 'Sena. Dia sudah nggak punya mesin. Itu cuma dia.']], kalah: [['Elang', 'Saya masih berdiri. ...Sebentar lagi.']],
  },
};
/** Bot tidak suka bibir pusaran karena tarikannya menyeret masuk, mengejar lentera, dan makin ragu makin ingin pergi dari tempat yang sama. */
function nilai(d: Laga, x: number, y: number): number {
  let n = 0; for (const s of d.serangan) if (s.id === 'pusaran' && s.tampil && d.ketuk < s.t + s.def.lama) n += Math.max(0, s.def.r + 3.5 - Math.hypot(x - s.x, y - s.y)) * 6;
  const l0 = lentera(d); if (l0) n += Math.hypot(x - l0.x, y - l0.y) * 1.6;
  const maju = sedangRagu(d) ? RAGU.ragu : d.khas.maju ?? 0;
  // Duduk sebentar saat ada yang mau mendarat, dan bangun sebelum palunya datang.
  const k = duduk(d); if (k && Math.hypot(x - k.x, y - k.y) < DUDUK.r - 0.8) { if (maju > 1 && d.serangan.some((s) => s.tampil && s.id !== 'palu' && s.t - d.ketuk < 2 && d.ketuk < s.t + s.def.lama)) return n - 500; n += 30; }
  if (maju > RAGU.yakin + 0.5) return n;
  const l = letakDulu(d, RAGU.ingat - 1); return n + Math.max(0, RAGU.jauh + 1 - Math.hypot(x - l.x, y - l.y)) * (maju < 0 ? 3 : 1.5);
}

const suara = (dasar: number, rongga: number, rentang: number, tempo = 0.06, kuat = 0.7) => ({ bunyi: 'mulut', rongga, dasar, rentang, lama: tempo, tiap: 2, kuat }) as const;
const K = { x: 'kamu', y: 'kamu' } as const, X = { x: 'kamu' } as const, Y = { y: 'kamu' } as const;
/** Cerita yang memuat Kala punya dua versi: jernih, atau terputus-putus kalau ada modul yang disimpan di Uranus. */
const ceritaKala = (baris: readonly Kata[]): Adegan[] => [
  { jenis: 'cerita', syarat: { jika: (j) => sikap(j, 'uranus') !== 'lain' }, baris }, { jenis: 'cerita', syarat: { jika: (j) => sikap(j, 'uranus') === 'lain' }, baris: putusBaris(baris) },
];

export const NEPTUNUS: DefPlanet = {
  id: 'neptunus', nama: 'Neptunus', rasa: 'Ujung peta, dan satu kursi yang masih kosong', lagu: { neptunus: UJUNG }, kapal: { laju: 1, perisai: 0 }, nilai, akal: (d, m) => sedangDuduk(d) ? { ...m, hindar: false } : m,
  tokoh: {
    Triton: { panggilan: 'Triton', warna: '#9ad0ff', tempo: 40, suara: suara(55, 1.08, 6) }, Gema: { panggilan: 'Gema', warna: '#ffdf9e', tempo: 34, suara: suara(57, 1.1, 5, 0.09, 0.5) },
    Fobos: { panggilan: 'Fobos', warna: '#d98a5a', tempo: 30, suara: suara(43, 0.9, 4) }, Io: { panggilan: 'Io', warna: '#ff8a3c', tempo: 28, suara: suara(48, 0.96, 3) },
    Titan: { panggilan: 'Titan', warna: '#d9c08a', tempo: 64, suara: suara(34, 0.7, 2, 0.16) }, Miranda: { panggilan: 'Miranda', warna: '#a78bfa', tempo: 42, suara: suara(60, 1.2, 4, 0.08) },
  },
  serangan: {
    pilar: { nama: 'Pilar Katedral', kiat: 'Cari celah di antara pilarnya. Selalu ada dua.', bentuk: 'jalur', aba: 4.5, lama: 0.4, r: 3.2, rusak: 22 },
    ombak: { nama: 'Ombak Gelap', kiat: 'Naik atau turun dari garisnya.', bentuk: 'baris', aba: 3, lama: 0.5, r: 3, rusak: 20 },
    bintang: { nama: 'Bintang Jatuh', kiat: 'Pindah setelah lingkarannya berhenti mengikutimu.', bentuk: 'lingkaran', aba: 2.5, lama: 0.3, r: 3.4, rusak: 18 },
    laron: { nama: 'Kawanan Laron', kiat: 'Tembak sebelum sampai, atau menyingkir. Mereka cuma ikut cahaya.', bentuk: 'lingkaran', aba: 4.5, lama: 0.3, r: 3, rusak: 16, hp: 10 },
    pusaran: { nama: 'Pusaran Laut', kiat: 'Terbang di pinggirnya. Kalau terseret, lawan arahnya.', bentuk: 'lingkaran', aba: 4.5, lama: 3, r: 3.8, rusak: 22 },
    balik: { nama: 'Rangkaian Triton', kiat: 'Yang terakhir dia tunjukkan datang paling dulu.', bentuk: 'sisi', aba: 1.5, lama: 0.4, r: 0, rusak: 20 },
    pusat: { nama: 'Pusat Orbit', kiat: 'Lingkaran di contohnya berarti tengah. Menjauh dari tengah.', bentuk: 'lingkaran', aba: 1.5, lama: 0.4, r: 6, rusak: 20 },
    palu: { nama: 'Palu Dewan', kiat: 'Dia mencari yang berhenti. Terus berpindah, dan palunya diam.', bentuk: 'lingkaran', aba: 3, lama: 0.4, r: 4, rusak: 26, kunci: 1.2 },
    lingkar: { nama: 'Cincin Purnama', kiat: 'Masuk ke lingkaran hijau sebelum cincinnya menutup.', bentuk: 'cincin', aba: 4.5, lama: 0.5, r: 5, rusak: 24 },
    laras: { nama: 'Laras Penjaga Mars', kiat: 'Tunggu garisnya berhenti, lalu geser.', bentuk: 'jalur', aba: 4, lama: 0.6, r: 3, rusak: 26, kunci: 1.5 },
    terkam: { nama: 'Terkaman Laron', kiat: 'Tunggu bayangannya berhenti, lalu pindah.', bentuk: 'lingkaran', aba: 3, lama: 0.4, r: 4.2, rusak: 24, kunci: 1.2 },
    gema: { nama: 'Gema Gerakanmu', kiat: 'Dia jatuh di tempatmu empat ketukan lalu. Jangan kembali ke situ.', bentuk: 'jalur', aba: 2.5, lama: 0.4, r: 3, rusak: 22 },
    salip: { nama: 'Salipan Jali', kiat: 'Dengar arahnya, lalu ambil sisi sebaliknya.', bentuk: 'jalur', aba: 2.5, lama: 0.4, r: 4.6, rusak: 22 },
    cincinLaut: { nama: 'Ombak Cincin', kiat: 'Naik atau turun, pelan-pelan saja cukup.', bentuk: 'baris', aba: 3.5, lama: 0.7, r: 3.4, rusak: 22, kunci: 1.2 },
    tambal: { nama: 'Barang Buangan', kiat: 'Lewat di sela-selanya.', bentuk: 'lingkaran', aba: 3.5, lama: 0.8, r: 3.4, rusak: 20 },
    tongkat: { nama: 'Tongkat Kapten', kiat: 'Lurus dan cepat. Geser setelah garisnya berhenti.', bentuk: 'jalur', aba: 3, lama: 0.4, r: 3, rusak: 24 },
    sapu: { nama: 'Perintah Sapu Bersih', kiat: 'Separuh layar kena. Pindah ke separuh yang lain.', bentuk: 'sisi', aba: 3.5, lama: 0.5, r: 0, rusak: 26 },
    salut: { nama: 'Salut Meriam', kiat: 'Naik atau turun dari garisnya.', bentuk: 'baris', aba: 3, lama: 0.4, r: 2.8, rusak: 22 },
    suar: { nama: 'Cahaya Suar', kiat: 'Berdiri di dalam bayangan pilar, dan ikut geraknya.', bentuk: 'lindung', aba: 4.5, lama: 5, r: 5.6, rusak: 26 },
    kilat: { nama: 'Kilatan Suar', kiat: 'Bayangannya cuma sekejap. Pindah ke yang berikutnya sebelum menyala lagi.', bentuk: 'lindung', aba: 3.5, lama: 0.6, r: 5, rusak: 22 },
    siaga: { nama: 'Siap di Tempat', kiat: 'Kali ini jangan pindah kolom. Naik turun saja di dalamnya.', bentuk: 'lindung', aba: 3, lama: 2.5, r: 4.4, rusak: 18, kunci: 1.5 },
    percik: { nama: 'Percikan Suar', kiat: 'Di dalam bayangan pun pindah: naik atau turun.', bentuk: 'lingkaran', aba: 2.5, lama: 0.3, r: 3.2, rusak: 22 },
    ayunan: { nama: 'Ayunan Tongkat', kiat: 'Jatuhnya di depan dia. Menjauh dulu, baru kembali menembak.', bentuk: 'jalur', aba: 4, lama: 0.4, r: 4.2, rusak: 26, kunci: 1.8 },
    langkah: { nama: 'Langkah Berat', kiat: 'Lebar tapi lambat. Naik atau turun sejak awal.', bentuk: 'baris', aba: 4, lama: 0.6, r: 4, rusak: 26, kunci: 1.5 },
  },
  kalimat: {
    sunyi: { nama: 'Sunyi', panjang: 6, isi: [] }, sunyi16: { nama: 'Sunyi', panjang: 16, isi: [] },
    kenalPilar: { nama: 'Pilar', isi: [['pilar', 5, { x: 0 }]] }, kenalOmbak: { nama: 'Ombak', isi: [['ombak', 5, { y: 0 }]] }, kenalBintang: { nama: 'Bintang Jatuh', isi: [['bintang', 5, K]] }, kenalKawanan: { nama: 'Kawanan', isi: [['laron', 6, { x: 0, y: 0 }]] },
    // Triton. Tanda panah ditulis sesuai contohnya: < kiri, > kanan, ^ atas, v bawah, o tengah.
    kenalBalik: { nama: 'Satu Langkah', isi: [['balik', 5, { sisi: 'kiri', x: -3 }]], ucap: [[1, ['Triton', 'Kiri. Tanganku. Lihat.']]] }, kenalPusat: { nama: 'Titik Tengah', isi: [['pusat', 5, { x: 0, y: 0 }]], ucap: [[1, ['Triton', 'Tengah. Tanganku. Lihat.']]] },
    tigaA: rangkaian('Tiga, dari Belakang', '<>o', [[0, ['Pipit', 'Dia ngasih contoh. Ingat, yang terakhir datang duluan.']]]), tigaB: rangkaian('Tiga Lagi', '^o<'), tigaC: rangkaian('Tiga Terbalik', 'ov>'),
    empatA: rangkaian('Empat, dari Belakang', '<^>o'), empatB: rangkaian('Empat Terbalik', 'v>o<'),
    limaA: rangkaian('Lima, dari Belakang', '<o>^o', [[0, ['Triton', 'Hitung. Coba. Lima.']]]), limaB: rangkaian('Lima Lagi', 'o^<v>'), limaC: rangkaian('Lima Terbalik', '>v<o^'),
    enamA: rangkaian('Enam, dari Belakang', '<>o^vo', undefined, 1.5), enamB: rangkaian('Enam Terbalik', 'v<o>^<', undefined, 1.5),
    salam: { nama: 'Memberi Salam', celah: 'Dia memberi salam terbalik!', isi: [], ucap: [[1, ['Triton', 'Kenal. Salam. Aku Triton. Oh, sudah?']]] }, salamPanjang: { nama: 'Lupa Arah', celah: 'Dia lupa arah!', isi: [], ucap: [[1, ['Triton', 'Mana. Tadi. Kiri.']]] },
    // Laut
    kenalPusaran: { nama: 'Pusaran', panjang: 10, isi: [['pusaran', 5, { x: 0, y: 0 }]] },
    pusaranDua: { nama: 'Dua Pusaran', panjang: 10, isi: [['pusaran', 5, { x: -9, y: 2 }], ['pusaran', 5, { x: 9, y: -2 }]] },
    pusaranOmbak: { nama: 'Laut Terbuka', panjang: 10, isi: [['pusaran', 5, { x: 7, y: 0 }], ['ombak', 7, Y]] },
    pusaranPilar: { nama: 'Pusaran di Kaki Jembatan', panjang: 10, isi: [['pusaran', 5, { x: -7, y: 0 }], ['pilar', 6, { x: 8 }], ['bintang', 8.5, K]] },
    suaraKanan: { nama: 'Dua Suara, Kanan', panjang: 10, isi: [['pilar', 6, { x: -16 }], ['pilar', 6, { x: -0.8 }], ['pilar', 6, { x: 3.4 }], ['pilar', 6, { x: 13.4 }]], ucap: [[1, ['Pipit', 'Kiri. Lebar. Aman.']], [2.2, ['Kala', 'Kanan. Sempit, tapi ada angin di situ.']]] },
    suaraKiri: { nama: 'Dua Suara, Kiri', panjang: 10, isi: [['pilar', 6, { x: 16 }], ['pilar', 6, { x: 0.8 }], ['pilar', 6, { x: -3.4 }], ['pilar', 6, { x: -13.4 }]], ucap: [[1, ['Kala', 'Kiri, Sena. Percaya aku.']], [2.2, ['Pipit', 'Kanan. Percaya aku juga.']]] },
    kawananSatu: { nama: 'Kawanan Lewat', isi: [['laron', 5, { x: -8, y: 0 }], ['laron', 5.5, { x: -3, y: 2 }], ['laron', 6, { x: 3, y: -2 }], ['laron', 6.5, { x: 8, y: 0 }]] },
    kawananPusaran: { nama: 'Kawanan dan Pusaran', panjang: 10, isi: [['pusaran', 5, { x: 0, y: -3 }], ['laron', 6, { x: -9, y: 2 }], ['laron', 6, { x: 9, y: 2 }], ['bintang', 8.5, K]] },
    bintangHujan: { nama: 'Hujan Bintang', isi: [['bintang', 3, K], ['bintang', 5, K], ['bintang', 7, K]] }, ombakGanda: { nama: 'Pasang', isi: [['ombak', 3, { y: 5 }], ['ombak', 3, { y: -5 }], ['ombak', 6, Y]] }, ombakBintang: { nama: 'Pasang Berbintang', isi: [['ombak', 3, Y], ['bintang', 5, K], ['ombak', 7, Y]] },
    // Kursi Dewan
    kenalLingkar: { nama: 'Kursi Bumi', isi: [['lingkar', 5, { x: 0, y: 0 }]] }, kursiBumi: { nama: 'Kursi Bumi', isi: [['lingkar', 5, { x: -6, y: 0 }], ['bintang', 7.5, K]] },
    kenalLaras: { nama: 'Kursi Mars', isi: [['laras', 5, X]] }, kursiMars: { nama: 'Kursi Mars', isi: [['laras', 4.5, X], ['laras', 7, X]] },
    kenalTerkam: { nama: 'Kursi Merkurius', isi: [['terkam', 4, K]] }, kursiMerkurius: { nama: 'Kursi Merkurius', isi: [['terkam', 3.5, K], ['terkam', 5.5, K], ['terkam', 7.5, K]] },
    kenalGema: { nama: 'Kursi Venus', isi: [['gema', 5, X]] }, kursiVenus: { nama: 'Kursi Venus', isi: [['gema', 3, X], ['gema', 5, X], ['gema', 7, X]] },
    kenalSalip: { nama: 'Kursi Jupiter', isi: [['salip', 5, { x: -5 }]] }, kursiJupiter: { nama: 'Kursi Jupiter', isi: [['salip', 3, { x: 6 }], ['salip', 5, { x: -6 }], ['salip', 7, X]] },
    kenalCincin: { nama: 'Kursi Saturnus', isi: [['cincinLaut', 5, { y: 0 }]] }, kursiSaturnus: { nama: 'Kursi Saturnus', isi: [['cincinLaut', 4, Y], ['cincinLaut', 7, Y]] },
    kenalTambal: { nama: 'Kursi Uranus', isi: [['tambal', 5, { x: 0, y: 0 }]] }, kursiUranus: { nama: 'Kursi Uranus', isi: [['tambal', 4, { x: -8, y: 2 }], ['tambal', 4, { x: 0, y: -4 }], ['tambal', 4, { x: 8, y: 2 }], ['bintang', 7, K]] },
    kenalMundur: { nama: 'Kursi Neptunus', isi: [['balik', 5, { sisi: 'atas', y: 0 }]] }, kursiNeptunus: { nama: 'Kursi Neptunus', isi: [['balik', 3, { sisi: 'kiri', x: -3 }], ['pusat', 5, { x: 0, y: 0 }], ['balik', 7, { sisi: 'bawah', y: 0 }]] },
    larasGema: { nama: 'Semua Kursi', isi: [['laras', 4.5, X], ['gema', 7, X]] }, lingkarTerkam: { nama: 'Semua Kursi', isi: [['lingkar', 5, { x: 5, y: 0 }], ['terkam', 7.5, K]] },
    kenalPalu: { nama: 'Palu Dewan', isi: [['palu', 5, K]], ucap: [[1, ['Elang', 'Duduk yang tenang, Nak. Dewan tidak suka yang mondar-mandir.']]] },
    // Elang, sebagai kapten
    kenalTongkat: { nama: 'Tongkat Kapten', isi: [['tongkat', 5, X]] }, kenalSapu: { nama: 'Sapu Bersih', isi: [['sapu', 5, { sisi: 'kiri', x: 0 }]] }, kenalSalut: { nama: 'Salut', isi: [['salut', 4, { y: 0 }]] },
    tongkatSalut: { nama: 'Tata Tertib', isi: [['tongkat', 3, X], ['salut', 5, Y], ['tongkat', 7, X]] },
    sapuBersih: { nama: 'Sapu Bersih', isi: [['sapu', 4, { sisi: 'kanan', x: 0 }], ['sapu', 7, { sisi: 'kiri', x: 0 }]] },
    kenalSiaga: { nama: 'Siap di Tempat', isi: [['siaga', 5, X]], ucap: [[1, ['Elang', 'Diam di tempat, Nak. Itu perintah yang paling mudah.']]] }, siagaSalut: { nama: 'Siap di Tempat', isi: [['siaga', 4, X], ['salut', 6, Y]] },
    baris: { nama: 'Baris Berbaris', isi: [['salut', 3, { y: 5 }], ['salut', 5, { y: 0 }], ['salut', 7, { y: -5 }], ['tongkat', 7, X]] },
    pinjamGema: { nama: 'Jurus Gema', isi: [['gema', 3, X], ['tongkat', 5, X], ['gema', 7, X]], ucap: [[1, ['Elang', 'Cerminnya kamu pecahkan. Pecahannya saya pungut.']]] },
    pinjamJali: { nama: 'Jurus Jali', isi: [['salip', 3, { x: -6 }], ['salip', 5, { x: 6 }], ['salip', 7, X]], ucap: [[0, ['Jali', 'Kiri, awas. ...Sial. Kebiasaan.']], [4, ['Elang', 'Rekamannya masih bagus, bukan?']]] },
    pinjamMars: { nama: 'Jurus Mars', isi: [['laras', 4.5, X], ['laras', 7, X]] }, pinjamLaron: { nama: 'Jurus Laron', isi: [['terkam', 3, K], ['terkam', 5, K], ['terkam', 7, K]] },
    pinjamPurnama: { nama: 'Jurus Purnama', isi: [['lingkar', 5, { x: 6, y: 1 }], ['salut', 7, Y]] }, pinjamTitan: { nama: 'Jurus Titan', isi: [['cincinLaut', 3.5, Y], ['cincinLaut', 6.5, Y]] },
    pinjamMiranda: { nama: 'Jurus Miranda', isi: [['tambal', 4, { x: -9, y: -3 }], ['tambal', 4, { x: 0, y: 3 }], ['tambal', 4, { x: 9, y: -3 }], ['tongkat', 7, X]] },
    rapikanTopi: { nama: 'Merapikan Topi', celah: 'Dia merapikan topinya!', isi: [], ucap: [[1, ['Elang', 'Kapalnya tidak rusak, kan, Nak?']]] },
    // Elang, sebagai Suar
    kenalSuar: { nama: 'Suar Menyala', panjang: 11, isi: [['suar', 5, { x: 0 }]] }, kenalPercik: { nama: 'Percikan', isi: [['percik', 4, K]] },
    suarKiri: { nama: 'Bayangan ke Kiri', panjang: 11, isi: [['suar', 5, { x: 7, geser: -2.4 }], ['percik', 7, K], ['percik', 9, K]] }, suarKanan: { nama: 'Bayangan ke Kanan', panjang: 11, isi: [['suar', 5, { x: -7, geser: 2.4 }], ['percik', 7, K], ['percik', 9, K]] },
    kenalKilat: { nama: 'Kilatan', isi: [['kilat', 5, { x: 0 }]] }, suarKilat: { nama: 'Bayangan Berpindah', panjang: 11, isi: [['kilat', 4, { x: -7 }], ['kilat', 7, { x: 6 }], ['kilat', 10, { x: -4 }]] },
    panen: { nama: 'Panen', panjang: 11, isi: [['suar', 5, { x: 0, geser: 1.4 }], ['laron', 7, { x: 2.8, y: 3 }], ['laron', 8.5, { x: 5, y: -3 }], ['percik', 10.2, K]], ucap: [[1, ['Elang', 'Delapan musim dingin dalam satu malam panen.']]] },
    kawananMarah: { nama: 'Kawanan Mengamuk', isi: [['laron', 5, { x: -9, y: 1 }], ['laron', 5, { x: 0, y: -1 }], ['laron', 5, { x: 9, y: 1 }], ['terkam', 7, K]], ucap: [[1, ['Pipit', 'Mereka ingat Merkurius.']]] },
    berkedip: { nama: 'Suar Berkedip', celah: 'Suarnya berkedip!', isi: [] },
    // Elang, tanpa inti
    kenalAyunan: { nama: 'Ayunan Tongkat', isi: [['ayunan', 5, X]] }, kenalLangkah: { nama: 'Langkah Berat', isi: [['langkah', 5, Y]] },
    ayunLangkah: { nama: 'Masih Berdiri', isi: [['ayunan', 4, X], ['langkah', 7, Y]] }, ayunDua: { nama: 'Ayunan Dua Kali', isi: [['ayunan', 4, X], ['ayunan', 7, X]] }, langkahDua: { nama: 'Dua Langkah', isi: [['langkah', 4, Y], ['langkah', 7, Y]] },
    sisaPerintah: { nama: 'Perintah Terakhir', isi: [['sapu', 4, { sisi: 'kiri', x: 0 }], ['ayunan', 7, X]], ucap: [[1, ['Elang', 'Sapu bersih. ...Tidak ada yang tersisa untuk disuruh, ya.']]] },
    bersandar: { nama: 'Bersandar', celah: 'Dia bersandar di tongkatnya!', isi: [] },
  },
  alur: [
    ...ceritaKala([
      ['', 'Neptunus. Peta Dewan berhenti di sini. Di atas laut gelap berdiri sebuah katedral.'], ['Sena', 'Kala. Kamu bangun?'], ['Kala', 'Setengah. Suaraku masih keluar lewat radionya Pipit.'], ['Pipit', 'Jadi selama ini yang ngorok di mesinku itu dia.'],
      ['Kala', 'Suar itu umpan. Laron datang ke cahaya, lalu Dewan mengambil inti dari badannya. Makanya kumatikan semua.'], ['Sena', 'Terus aku nyalain lagi. Satu-satu.'], ['Kala', 'Aku yang nyuruh semua penjaga menutup jalan. Terutama dari kamu.'],
      ['Sena', 'Malam itu aku yang bukain pintu buat kamu. Aku nggak pernah bilang ke siapa-siapa.'], ['Kala', 'Aku tahu. Kamu cerita tiap malam. Waktu kamu kira cuma Pipit yang dengar.'], ['Pipit', 'Tinggal satu Suar. Jangan dinyalain, ya, kali ini.'],
    ]),
    { jenis: 'main', babak: ujung },
    { jenis: 'cerita', baris: [['', 'Sebuah bulan pucat melintas. Arahnya berlawanan dengan semua yang lain.'], ['Triton', 'Lewat. Boleh. Tidak. Sampai jumpa.'], ['Sena', 'Dia pamit?'], ['Pipit', 'Itu salam pembuka. Kayaknya.']] },
    { jenis: 'main', babak: triton },
    { jenis: 'cerita', syarat: { menang: 'triton' }, baris: [['Triton', 'Ingat. Kamu. Dari belakang. Bagus.'], ['Sena', 'Kamu kenapa muternya terbalik?'], ['Triton', 'Pulang. Mau. Aku. Semua orang pergi, jadi aku ke arah sebaliknya.'], ['Pipit', '...Itu masuk akal. Aku nggak suka.'], ['', 'Triton melepas sekeping kulit bulannya. Pipit dapat satu pelat saat melawan Elang.']] },
    ...ceritaKala([['Kala', 'Di depan jembatan pilar. Aku hafal jalannya, tapi dari setahun lalu.'], ['Kala', 'Lenteraku masih terpasang di sana. Cuma terbuka buat yang jalan terus.'], ['Pipit', 'Aku nggak hafal, tapi mataku yang terbuka.'], ['Sena', 'Jadi aku dengerin siapa?'], ['Kala', 'Aku.'], ['Pipit', 'Aku.']]),
    { jenis: 'main', babak: laut },
    { jenis: 'cerita', baris: [['', 'Pintu katedral terbuka sebelum disentuh. Di dalamnya, delapan kursi batu menghadap ke satu kursi yang lebih tinggi.'], ['Elang', 'Masuklah, Nak. Jangan berdiri di pintu. Kamu pasti kedinginan.'], ['Sena', 'Siapa yang duduk di sini?'], ['Elang', 'Penjaga. Dulu. Sekarang tergantung siapa yang masih mau datang untukmu.']] },
    { jenis: 'main', babak: dewan },
    { jenis: 'cerita', baris: [
      ['Elang', 'Kamu sudah tahu semuanya, ya. Soal umpan itu.'], ['Sena', 'Kenapa aku?'], ['Elang', 'Penjaga yang baik akan bertanya. Anak yang namanya dicoret tidak.'], ['Elang', 'Delapan planet hidup dari inti. Tanpa panen, mereka gelap. Saya pernah menunggu satu malam untuk memutuskan. Paginya satu kota membeku.'],
      ['Sena', 'Jadi sekarang nggak pernah nunggu lagi.'], ['Elang', 'Tidak pernah.'], ['Pipit', 'Sena. Tangannya nempel ke kapalnya. Sudah lama, kayaknya.'],
    ] },
    { jenis: 'main', babak: elang },
    { jenis: 'cerita', baris: [['', 'Kapalnya hancur. Elang berdiri di antara pecahannya, bersandar ke tongkat.'], ['', 'Di belakangnya Suar terakhir menunggu satu tangan. Di langit, seluruh kawanan sudah berbelok ke sini.'], ['Elang', 'Saya sudah tua, Nak. Kursi itu tidak. Duduklah. Namamu saya tulis sendiri, di papan yang paling tinggi.'], ['Pipit', 'Aku nggak akan bilang apa-apa. Ini bukan soal arah jalan.']] },
    { jenis: 'pilih', tanya: 'Elang menawarkan kursinya.', opsi: [
      { id: 'tolak', nama: 'Tolak kursinya', risiko: 'Tidak ada yang tahu cara lain menjaga delapan planet tetap hangat.', akibat: [['Sena', 'Dulu aku mau namaku ditulis lagi. Mau banget.'], ['Sena', 'Sekarang aku cuma mau orang pulang.'], ['Elang', 'Kamu akan ragu, Nak.'], ['Sena', 'Iya. Sering. Nggak apa-apa.']] },
      { id: 'terima', nama: 'Duduk di kursinya', risiko: 'Suarnya menyala terus. Yang datang ke cahayanya tidak pernah pulang.', akibat: [['Sena', 'Semua planet hangat?'], ['Elang', 'Semuanya. Selamanya. Kamu tidak perlu ragu lagi.'], ['Pipit', 'Sena.'], ['', 'Sena mematikan radio.']] },
    ] },
    ...ADEGAN_AKHIR,
  ],
};
