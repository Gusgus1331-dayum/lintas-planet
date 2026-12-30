// Saturnus: merenung. Tidak ada tombol tembak, tidak ada yang dihancurkan, dan yang paling tua cuma mau mendengar jawabannya.
import type { Masukan } from '../../src/aturan/simulasi.ts';
import { dalamSerangan, pada } from '../inti/serangan.ts';
import type { Laga } from '../inti/laga.ts';
import type { Babak, DefPlanet } from '../inti/tipe.ts';
import { LONGGAR, alurLadang, gerbangLewat, jejak, jejakKalimat, lepas, lewat, meterArus, rasaArus, terbang } from './arus.ts';
import { LOMBA, balapan, diTikungan, meterKancil } from './kancil.ts';
import { PADANG } from './lagu.ts';
import { menghadap, meterTitan, tandaKini, tanyaKini } from './titan.ts';

const dasar = { lagu: 'saturnus', khas: terbang, meter: meterArus, rasa: rasaArus, saatMendarat: (d, s) => gerbangLewat(d, s.id, s.x, s.y) } as const satisfies Partial<Babak>;

const belajar: Babak = {
  ...dasar, id: 'belajar', nama: 'Belajar Lagi', tujuan: 'Biarkan arus membawamu', aman: true, kuat: 1, urut: ['sunyi16', 'kenalGerbang', 'gerbangArus', 'kenalOmbak', 'sunyi'],
  radio: [[1, ['Pipit', 'Mesin kumatikan. Pakai layar saja.']], [5, ['Sena', 'Terus aku ngapain?']], [8, ['Pipit', 'Nggak ngapa-ngapain. Itu bagian susahnya.']], [47, ['Sena', 'Sepi, ya.']], [50, ['Pipit', 'Nggak sepi. Pelan.']]],
  kabar: [[0, 'Tahan J atau klik untuk lepas tangan'], [6, 'Lepas tangan mengisi tenaga'], [12, 'Mengemudi melawan arus menguras tenaga'], [18, 'Lepas tangan, dan gerbangnya melebar'], [30, 'Lewat tepat di tengah sambil lepas tangan: tepat'], [44, 'Terlalu sering ganti arah bikin arusnya melawan']],
};
const kancil: Babak = {
  ...dasar, id: 'kancil', nama: 'Kancil', tujuan: 'Tempel dia dan lepas tangan', kuat: 2.2, bolehLewat: true, santai: [20, 60], khas: balapan, meter: meterKancil,
  lawan: [{ nama: 'Kancil', gelar: 'Komet yang bikin aturan sendiri', hp: LOMBA.jarak, r: 2.6, z: 26, gerak: () => undefined }],
  fase: [
    { kenal: ['kenalEs', 'kenalEkor'], acak: ['esDua', 'ekorEs', 'ekorDua'], tutup: 'menoleh' },
    { kenal: ['kenalRambu'], acak: ['rambuDua', 'rambuEs', 'ekorRambu'], tutup: 'menoleh' },
  ],
  ucap: {
    datang: [['Kancil', 'Aturannya gampang! Aku menang!'], ['Pipit', 'Tempel ekornya, terus lepas tangan. Arusnya narik kita.']],
    marah: [['Kancil', 'Jangan nempel terus! Nih, asap!'], ['Pipit', 'Nggak bisa ditempel lagi. Menghindar menyeberangi jalurnya!']], hampir: [['Kancil', 'Eh. Eh! Kok deket?']],
  },
};
const ladang: Babak = {
  ...dasar, id: 'ladang', nama: 'Ladang Cincin', tujuan: 'Lewati gerbangnya', kuat: 1.1,
  urut: ['hening', 'gerbangArus', 'kenalRebah', 'kenalBongkah', 'rebahOmbak', 'bongkahSerong', 'gerbangOmbak', 'ombakDua', 'rebahKejar', 'gerbangRebah', 'hening8', 'rebahOmbak', 'gerbangArus', 'sunyi'],
  radio: [[1, ['Sena', 'Kayak ladang gandum.']], [5, ['Pipit', 'Es. Jangan digigit.']], [44, ['Sena', 'Gerbang ini buat apa? Nggak ada pagarnya.']], [48, ['Pipit', 'Buat dilewati. Kayaknya cukup itu.']], [113, ['Sena', 'Aku nggak tahu cara mintanya.']], [117, ['Pipit', 'Minta apa?']], [119, ['Sena', 'Maaf.']]],
  kabar: [[0, 'Ladang Cincin'], [8, 'Arusnya lewat tepat di tengah gerbang']],
};
const lewatDulu: Babak = {
  ...dasar, id: 'lewat', nama: 'Yang Pernah Lewat', tujuan: 'Ikuti nisan yang menyala', kuat: 1.05, khas: lewat,
  urut: ['kiri', 'kenalSergap', 'kanan', 'naik', 'turun', 'ular', 'celah', 'pulang', 'kiri', 'kanan', 'ular', 'pulang', 'sunyi'],
  radio: [[1, ['Pipit', 'Tiap nisan itu kapal yang nggak sampai. Nyala kalau ditengok.']], [22, ['Sena', 'Yang lain sudah pudar. Yang satu ini masih terang.']], [27, ['Pipit', 'Berarti lewatnya belum lama.']], [60, ['Sena', 'Belokannya rapi. Orangnya pasti nggak gampang panik.']], [92, ['Pipit', 'Aneh. Aku sudah belok sebelum kamu pegang kemudinya.']], [97, ['Sena', 'Arusnya, kali.']], [101, ['Pipit', 'Iya. Kali.']]], // (*)
  kabar: [[0, 'Yang Pernah Lewat'], [7, 'Jejak nisan selalu aman. Lepas tangan supaya terbawa'], [16, 'Kalau tenagamu habis, layarnya berderak dan kabut mendengar'], [30, 'Lingkaran emas memotong jalan, tapi jauh dari jejak'], [44, 'Terlalu lama di luar jejak, kabutnya mencarimu']],
};
const titan: Babak = {
  ...dasar, id: 'titan', nama: 'Titan', tujuan: 'Sentuh tujuh tandanya', kuat: 1.1, santai: [20, 25], khas: menghadap, meter: meterTitan,
  lawan: [{ nama: 'Titan', gelar: 'Yang sudah mendengar semua alasan', hp: 700, r: 12, z: 104, gerak: () => undefined }],
  fase: [
    { kenal: ['kenalTelapak', 'kenalLengan'], acak: ['telapakDua', 'ombakDua', 'lenganTelapak', 'ombakTelapak'], tutup: 'mendengar' },
    { kenal: ['kenalGenggam', 'kenalTatap'], acak: ['genggamDua', 'ombakTiga', 'genggamLengan', 'telapakGenggam', 'tatapGenggam', 'lenganTatap'], tutup: 'telapakBuka' },
  ],
  ucap: { marah: [['', 'Titan membungkuk. Padangnya ikut miring.'], ['Pipit', 'Tandanya di dalam genggamannya. Jangan lari. Lepas tangan.']], hampir: [['Titan', 'Satu lagi.']] },
};

// ---------- Bot ----------
/** Tempat yang enak: di arus, di belakang Kancil, di atas jejak, atau di dekat tanda. */
function nilai(d: Laga, x: number, y: number): number {
  switch (d.babak.id) {
    case 'lewat': { const j = jejak(d, d.ketuk + 0.5); return Math.hypot(x - j.x, y - j.y) * 1.8; }
    case 'kancil': { const l = d.lawan[0]!; return diTikungan(d) && l.hp > 120 ? Math.max(0, LOMBA.jauh + 3 - Math.abs(x - l.x)) * 5 : Math.max(0, Math.abs(x - l.x) - 1) * 1.8 + Math.max(0, Math.abs(y - l.y) - 1.5); }
    case 'titan': { const t = tandaKini(d); return t ? Math.max(0, Math.hypot(x - t.x, y - t.y) - 0.8) * 2.4 : 0; }
    default: return 0;
  }
}
/** Bot jago tahu kapan melepas kemudi. Bot santai sering telat melepas, seperti orang yang terbiasa menggenggam. */
function akal(d: Laga, m: Masukan, profil: 'santai' | 'jago'): Masukan {
  const jago = profil === 'jago', k = d.khas, dekat = jago ? 1.7 : 1.2, ada = d.serangan.filter((s) => s.tampil && d.ketuk < s.t + s.def.lama && s.t - d.ketuk < dekat);
  const muat = ada.find((s) => LONGGAR[s.id]), dalam = !!muat && Math.hypot(d.x - muat.x, d.y - muat.y) < LONGGAR[muat.id]! - 1, bahaya = ada.some((s) => s !== muat && dalamSerangan(pada(s, d.ketuk), d.x, d.y, 0.6)), lupa = !jago && Math.floor(d.ketuk / 3) % 4 === 0;
  let mau = !!k.tergesa || d.tenaga < (lepas(d) ? 80 : jago ? 50 : 38), { x, y, hindar } = m;
  if (d.babak.id === 'kancil') {
    const l = d.lawan[0]!, jarak = Math.abs(d.x - l.x);
    mau ||= diTikungan(d) && l.hp > 120 ? jarak > LOMBA.jauh + 1 : jarak < 2.4 && Math.abs(d.y - l.y) < 3.2;
    const pas = Math.abs(((d.ketuk + 0.2 / d.spb + 0.5) % 1) - 0.5) < 0.1;
    if (d.fase > 0 && !diTikungan(d) && d.tenaga > 45 && jarak < 6 && jarak > 0.5 && d.ketuk > (k.potongLagi ?? 0) && (jago ? pas : Math.floor(d.ketuk) % 6 === 0 && pas)) { x = Math.sign(l.x - d.x); y = 0; hindar = true; }
  } else if (d.babak.id === 'titan') { const t = tandaKini(d), q = tanyaKini(d); if (q && q.sisa < (jago ? 0.25 : 0.12)) mau = false; mau ||= !!t?.siap && Math.hypot(d.x - t.x, d.y - t.y) < t.r * 0.75; } else if (d.babak.id === 'lewat') { const j = jejak(d, d.ketuk); mau ||= Math.hypot(d.x - j.x, d.y - j.y) < 1.6; }
  if (hindar) return { ...m, x, y, hindar, tembak: false };
  return { ...m, x, y, tembak: muat && !bahaya ? dalam && !lupa : mau && !bahaya };
}

const suara = (dasar: number, rongga: number, rentang: number, lama: number, kuat = 0.7) => ({ bunyi: 'mulut', rongga, dasar, rentang, lama, tiap: 2, kuat }) as const;
const K = { x: 'kamu', y: 'kamu' } as const, bulat = (n: number) => Math.round(n * 10) / 10;
/** Letak tepat di atas arus ladang pada ketukan ke-t, untuk kalimat 16 ketukan yang mulai di kelipatan 16. */
const diArus = (t: number) => { const a = alurLadang(t); return { x: bulat(a.x), y: bulat(a.y) }; };
/** Letak tepat di atas jejak nisan. */
const diNisan = (nama: string, t: number, panjang: number) => { const a = jejakKalimat(nama, t, panjang); return { x: bulat(a.x), y: bulat(a.y) }; };
export const SATURNUS: DefPlanet = {
  id: 'saturnus', nama: 'Saturnus', rasa: 'Padang yang menunggu kamu berhenti buru-buru', lagu: { saturnus: PADANG }, kapal: { laju: 0.92, perisai: 0 }, nilai, akal,
  tokoh: {
    Kancil: { panggilan: 'Kancil', warna: '#a8ecff', tempo: 15, suara: suara(72, 1.5, 11, 0.035, 0.6) },
    Titan: { panggilan: 'Titan', warna: '#e6cf94', tempo: 68, suara: suara(33, 0.7, 3, 0.36, 0.6) },
  },
  sebab: { garis: { nama: 'Akal Kancil', kiat: 'Dia sampai duluan. Tempel ekornya sambil lepas tangan, atau mengalah saja di tikungan terakhir.' } },
  serangan: {
    gerbang: { nama: 'Gerbang Batu', kiat: 'Lepas tangan saat melewatinya. Gerbangnya melebar.', bentuk: 'cincin', aba: 5, lama: 0.4, r: 2.3, rusak: 22 },
    ombak: { nama: 'Ombak Cincin', kiat: 'Naik atau turun dari ombaknya.', bentuk: 'baris', aba: 3.5, lama: 0.5, r: 2.8, rusak: 20 },
    rebah: { nama: 'Ladang Rebah', kiat: 'Geser ke samping sebelum esnya rebah.', bentuk: 'jalur', aba: 3, lama: 0.6, r: 3.2, rusak: 20 },
    bongkah: { nama: 'Bongkah Es', kiat: 'Lewat di sela-selanya.', bentuk: 'lingkaran', aba: 4, lama: 0.5, r: 3.4, rusak: 20 },
    kabut: { nama: 'Kabut Rebah', kiat: 'Separuh padang tertutup. Jejak nisannya ada di sisi yang aman.', bentuk: 'sisi', aba: 3.5, lama: 1.5, r: 0, rusak: 22 },
    sergap: { nama: 'Kabut Pencari', kiat: 'Dia mencari yang jauh dari jejak. Kembali ke nisan yang menyala.', bentuk: 'lingkaran', aba: 3, lama: 0.6, r: 3.8, rusak: 18, kunci: 1.2 },
    es: { nama: 'Es Kancil', kiat: 'Pindah setelah lingkarannya berhenti mengikutimu.', bentuk: 'lingkaran', aba: 2.5, lama: 0.3, r: 3.2, rusak: 16 },
    ekor: { nama: 'Kibasan Ekor', kiat: 'Naik atau turun dari kibasannya.', bentuk: 'baris', aba: 2.5, lama: 0.5, r: 2.8, rusak: 18 },
    rambu: { nama: 'Rambu Palsu', kiat: 'Kancil memindahkan jalannya. Geser dari jalurnya.', bentuk: 'jalur', aba: 2.5, lama: 0.5, r: 3, rusak: 18 },
    telapak: { nama: 'Telapak Titan', kiat: 'Tunggu bayangannya berhenti, lalu pindah.', bentuk: 'lingkaran', aba: 3, lama: 0.5, r: 4.6, rusak: 24, kunci: 1.2 },
    lengan: { nama: 'Lengan Titan', kiat: 'Lengannya menyapu ke samping. Menyeberang sebelum turun, atau menjauh.', bentuk: 'jalur', aba: 3.5, lama: 2, r: 3, rusak: 24 },
    tatap: { nama: 'Tatapan Titan', kiat: 'Dia cuma melihat yang mengemudi. Lepas tangan sampai matanya beralih.', bentuk: 'cincin', aba: 4, lama: 1.5, r: 1.8, rusak: 22 },
    genggam: { nama: 'Genggaman Titan', kiat: 'Makin dilawan makin sempit. Masuk ke tengah, lalu lepas tangan.', bentuk: 'cincin', aba: 4.5, lama: 0.8, r: 3, rusak: 26 },
  },
  kalimat: {
    sunyi16: { nama: 'Sunyi', panjang: 14, isi: [] }, sunyi: { nama: 'Sunyi', panjang: 6, isi: [] }, hening: { nama: 'Sunyi', panjang: 12, isi: [] }, hening8: { nama: 'Sunyi', isi: [] },
    kenalGerbang: { nama: 'Gerbang', panjang: 14, isi: [['gerbang', 8, { x: 0, y: 0 }]] }, kenalOmbak: { nama: 'Ombak', isi: [['ombak', 5, { y: 0 }]] }, kenalRebah: { nama: 'Ladang Rebah', isi: [['rebah', 5, { x: 0 }]] }, kenalBongkah: { nama: 'Bongkah', isi: [['bongkah', 5, { x: 0, y: 0 }]] },
    gerbangArus: { nama: 'Gerbang di Arus', panjang: 16, isi: [['gerbang', 6, diArus(6)], ['gerbang', 10, diArus(10)], ['gerbang', 14, diArus(14)]] },
    gerbangOmbak: { nama: 'Gerbang dan Ombak', panjang: 16, isi: [['gerbang', 5, diArus(5)], ['ombak', 8, { y: 'kamu' }], ['gerbang', 11, diArus(11)], ['ombak', 14, { y: 'kamu' }]] },
    gerbangRebah: { nama: 'Gerbang dan Ladang Rebah', panjang: 16, isi: [['gerbang', 5, diArus(5)], ['rebah', 8, { x: diArus(8).x }], ['gerbang', 11, diArus(11)], ['rebah', 14, { x: diArus(14).x }]] },
    rebahOmbak: { nama: 'Ladang Bergelombang', isi: [['rebah', 3, { x: 'kamu' }], ['ombak', 5, { y: 'kamu' }], ['rebah', 7, { x: 0 }]] }, rebahKejar: { nama: 'Rebah Beruntun', isi: [['rebah', 3, { x: -7 }], ['rebah', 4, { x: 0 }], ['rebah', 5, { x: 7 }], ['rebah', 7, { x: 'kamu' }]] },
    bongkahSerong: { nama: 'Bongkah Serong', isi: [['bongkah', 5, { x: -10, y: 4 }], ['bongkah', 5, { x: -3, y: -3 }], ['bongkah', 5, { x: 4, y: 4 }], ['bongkah', 5, { x: 11, y: -3 }], ['ombak', 7, { y: 'kamu' }]] },
    // Yang Pernah Lewat: serangannya selalu di luar jejak dengan nama yang sama di arus.ts.
    kiri: { nama: 'kiri', panjang: 10, isi: [['kabut', 5, { sisi: 'kanan', x: -3 }]] }, kenalSergap: { nama: 'sergap', isi: [['sergap', 5, { x: 9, y: 3 }]] },
    kanan: { nama: 'kanan', panjang: 10, isi: [['kabut', 5, { sisi: 'kiri', x: 3.5 }], ['bongkah', 7, { x: 0, y: 3 }]] },
    naik: { nama: 'naik', panjang: 10, isi: [['kabut', 4, { sisi: 'bawah', y: 0.5 }], ['ombak', 7, { y: -1 }]] }, turun: { nama: 'turun', panjang: 10, isi: [['kabut', 4, { sisi: 'atas', y: -1.5 }], ['ombak', 7, { y: 0 }]] },
    ular: { nama: 'ular', panjang: 16, isi: [['kabut', 4, { sisi: 'kanan', x: -2.5 }], ['kabut', 9, { sisi: 'kiri', x: 2 }], ['gerbang', 13, diNisan('ular', 13, 16)]] },
    celah: { nama: 'celah', panjang: 16, isi: [['gerbang', 5, diNisan('celah', 5, 16)], ['rebah', 7.5, { x: 9.5 }], ['gerbang', 11, diNisan('celah', 11, 16)], ['ombak', 14, { y: 3 }]] },
    pulang: { nama: 'pulang', panjang: 16, isi: [['bongkah', 4, { x: 2, y: 2 }], ['bongkah', 4, { x: -6, y: -2 }], ['kabut', 8, { sisi: 'kiri', x: 4 }], ['kabut', 12, { sisi: 'bawah', y: 0 }]] },
    kenalEs: { nama: 'Lempar Es', isi: [['es', 5, K]] }, kenalEkor: { nama: 'Kibas Ekor', isi: [['ekor', 5, { y: 0 }]] }, kenalRambu: { nama: 'Rambu Palsu', isi: [['rambu', 5, { x: 'kamu' }]] },
    esDua: { nama: 'Lempar-lempar', isi: [['es', 3, K], ['es', 6, K]] }, ekorEs: { nama: 'Ekor dan Es', isi: [['ekor', 3, { y: 'kamu' }], ['es', 6, K]] }, ekorDua: { nama: 'Kibas Kanan Kiri', isi: [['ekor', 3, { y: 'kamu' }], ['ekor', 6, { y: 'kamu' }]] },
    rambuDua: { nama: 'Jalan Baru', isi: [['rambu', 3, { x: 'kamu' }], ['rambu', 6, { x: 'kamu' }]] }, rambuEs: { nama: 'Jalan Licin', isi: [['rambu', 3, { x: 'kamu' }], ['es', 6, K]] }, ekorRambu: { nama: 'Belok Tiba-tiba', isi: [['ekor', 3, { y: 'kamu' }], ['rambu', 6, { x: 'kamu' }]] },
    menoleh: { nama: 'Pamer', celah: 'Dia menoleh ke belakang!', isi: [] },
    kenalTelapak: { nama: 'Telapak', isi: [['telapak', 5, K]] }, kenalLengan: { nama: 'Lengan', isi: [['lengan', 5, { x: -6, geser: 3 }]] }, kenalGenggam: { nama: 'Genggaman', panjang: 10, isi: [['genggam', 7, { x: 0, y: 0 }]] },
    telapakDua: { nama: 'Mendekat', isi: [['telapak', 4, K], ['telapak', 7, K]] }, ombakDua: { nama: 'Menghela Napas', isi: [['ombak', 4, { y: 5 }], ['ombak', 4, { y: -6 }], ['ombak', 7, { y: 0 }]] },
    lenganTelapak: { nama: 'Menyapu Padang', panjang: 10, isi: [['lengan', 4, { x: 8, geser: -3 }], ['telapak', 8, K]] }, ombakTelapak: { nama: 'Menimbang', isi: [['ombak', 3, { y: 'kamu' }], ['telapak', 6, K]] },
    ombakTiga: { nama: 'Menghela Napas Panjang', isi: [['ombak', 3, { y: 'kamu' }], ['ombak', 5, { y: 'kamu' }], ['ombak', 7, { y: 'kamu' }]] },
    kenalTatap: { nama: 'Menatap', panjang: 10, isi: [['tatap', 6, K]] }, tatapGenggam: { nama: 'Menatap, Lalu Menggenggam', panjang: 14, isi: [['tatap', 5, K], ['genggam', 12, { x: 3, y: 2 }]] }, lenganTatap: { nama: 'Menyapu dan Menatap', panjang: 12, isi: [['lengan', 4, { x: 6, geser: -3 }], ['tatap', 9.5, K]] },
    genggamDua: { nama: 'Menggenggam', panjang: 12, isi: [['genggam', 5, { x: -5, y: 2 }], ['genggam', 10, { x: 5, y: -2 }]] }, genggamLengan: { nama: 'Menggapai', panjang: 12, isi: [['lengan', 4, { x: -8, geser: 3 }], ['genggam', 10, { x: -4, y: -2 }]] }, telapakGenggam: { nama: 'Dua Tangan', panjang: 12, isi: [['telapak', 4, K], ['genggam', 9, { x: 4, y: 2 }]] },
    mendengar: { nama: 'Mendengarkan', celah: 'Dia mendengarkan!', isi: [] }, telapakBuka: { nama: 'Membuka Telapak', celah: 'Telapaknya terbuka!', isi: [] },
  },
  alur: [
    { jenis: 'cerita', baris: [['', 'Saturnus. Dari jauh cincinnya kelihatan seperti ladang yang siap dipanen. Tidak ada Suar di sini.'], ['Pipit', 'Terus kita ngapain ke sini?'], ['Sena', 'Ada yang harus aku datangi.'], ['Pipit', 'Siapa?'], ['Sena', 'Yang malam itu nggak sampai rumah.']] },
    { jenis: 'main', babak: belajar },
    { jenis: 'cerita', baris: [['', 'Sesuatu melesat, berhenti, lalu mundur supaya bisa melesat lagi.'], ['Kancil', 'Kalian lambat! Balapan, yuk! Garisnya di situ!'], ['Sena', 'Di mana?'], ['Kancil', 'Di mana pun aku sampai duluan!']] },
    { jenis: 'main', babak: kancil },
    { jenis: 'cerita', syarat: { menang: 'kancil' }, baris: [['Kancil', 'Nggak ada yang mau main lama-lama di sini. Semua cuma lewat.'], ['Kancil', 'Dulu ada yang ngalah juga di tikungan itu. Katanya dia lagi nggak ngejar siapa-siapa.'], ['Sena', 'Kapal apa?'], ['Kancil', 'Lupa! Kuning kali. Semua kelihatan kuning dari sini.'], ['', 'Kancil mengajari cara memegang layar. Kapalmu lebih menurut saat lepas tangan.']] }, // (*)
    { jenis: 'cerita', baris: [['Sena', 'Dari sini kita pelan-pelan saja.'], ['Pipit', 'Siapa kamu dan di mana Sena?']] },
    { jenis: 'main', babak: ladang },
    { jenis: 'cerita', baris: [['', 'Di ujung ladang, kabut. Di dalamnya batu-batu bening berdiri dalam barisan.'], ['Pipit', 'Nama kapal. Jam berangkat. Jam sampainya kosong.'], ['Sena', 'Tanggalnya sama semua.'], ['', 'Malam Padam.']] },
    { jenis: 'main', babak: lewatDulu },
    { jenis: 'cerita', baris: [['', 'Jejaknya berhenti di sebuah bukit. Lalu bukit itu membuka mata.'], ['Titan', 'Kapal kecil. Kamu membaca semua namanya. Jarang ada yang begitu.'], ['Sena', 'Bapak yang menulis nama-nama ini?'], ['Titan', 'Mereka lewat di depan saya. Lampunya mati, dan mereka terus berputar. Saya yang mengantar mereka turun.'], ['Pipit', 'Sena. Kalau belum siap, nggak harus sekarang.']] },
    { jenis: 'pilih', tanya: 'Titan menunggu. Dia tidak bertanya apa-apa.', opsi: [
      { id: 'mengaku', nama: 'Mengaku soal pintu itu', risiko: 'Titan akan melawanmu dengan sungguh-sungguh.', akibat: [['Sena', 'Malam itu aku yang jaga. Kala minta dibukakan pintu, dan aku buka.'], ['Sena', 'Setelah itu lampunya mati. Jadi... mereka ini karena aku juga.'], ['Titan', 'Saya sudah tua. Saya sudah mendengar semua alasan.'], ['Titan', 'Itu tadi belum alasan. Kemarilah.']] },
      { id: 'diam', nama: 'Diam', risiko: 'Titan membiarkanmu lewat, tapi dia tidak akan datang lagi.', akibat: [['Sena', '...Nggak ada apa-apa. Cuma mau lewat.'], ['Titan', 'Kalau begitu, lewatlah. Jalannya di sela tangan saya. Pegangan kalau perlu.'], ['Pipit', 'Sena.'], ['Sena', 'Nanti, Pipit.']] },
    ] },
    { jenis: 'main', babak: titan },
    { jenis: 'cerita', syarat: { pilih: 'mengaku' }, baris: [['Titan', 'Saya tidak bisa memaafkanmu. Bukan saya yang kehilangan.'], ['Sena', 'Iya. Aku tahu.'], ['Titan', 'Tapi kamu datang, dan kamu tinggal sampai selesai. Itu akan saya ceritakan kepada mereka.'], ['', 'Satu per satu nisan di padang menyala. Tidak ada yang menyuruh.'], ['Titan', 'Kalau nanti kamu butuh tangan yang besar, panggil.'], ['Pipit', 'Lega?'], ['Sena', 'Nggak. Tapi nggak berat sebelah lagi.']] },
    { jenis: 'cerita', syarat: { pilih: 'diam' }, baris: [['', 'Titan menutup matanya. Dia jadi bukit lagi.'], ['Sena', 'Dia marah?'], ['Pipit', 'Nggak. Dia nunggu, terus berhenti nunggu.'], ['', 'Nisan di padang tetap gelap waktu kalian pergi.']] },
    { jenis: 'cerita', baris: [['Pipit', 'Radio. Ada yang manggil, pelan banget. Dari arah Uranus.'], ['Sena', 'Kala?'], ['Pipit', 'Kodenya iya. Sinyalnya... nanti kuhitung lagi.'], ['Sena', 'Pelan-pelan saja.'], ['Pipit', 'Nah. Gitu.']] },
  ],
};
