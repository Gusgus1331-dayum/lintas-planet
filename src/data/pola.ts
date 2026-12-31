// Kalimat serangan, ditulis dalam ketukan. Angka kedua adalah ketukan MENDARAT, aba-abanya muncul lebih dulu.
// Isi tiap frasa tetap supaya bisa dipelajari. Yang diacak cuma urutannya. Jalur tinju: -10.5, 0, 10.5.
import { FRASA_MARS } from './polaMars.ts';
import type { Frasa } from './tipe.ts';

const KIRI = -10.5, KANAN = 10.5;
export const FRASA: Record<string, Frasa> = {
  // ---------- Panen-07: tenaga dan rongsokan ----------
  tinjuGantian: { nama: 'Tinju bergantian', isi: [['tinju', 3, { x: [KIRI] }], ['tinju', 5, { x: [KANAN] }], ['tinju', 7, { x: [0] }]] },
  buangRongsok: { nama: 'Buang rongsokan', isi: [['lempar', 4, { x: 'kamu' }], ['lempar', 5, { x: -9, y: 4 }], ['lempar', 6, { x: 9, y: -4 }], ['lempar', 7, { x: 'kamu' }]] },
  duaTangan: { nama: 'Dua tangan', isi: [['tinju', 2.5, { x: [KIRI, 0], aba: 2.5 }], ['tinju', 5, { x: [0, KANAN], aba: 3 }], ['tinju', 7, { x: [KIRI, KANAN], aba: 2.5 }]] },
  istirahat: { nama: 'Bel istirahat', isi: [['rehat', 0, { lama: 7, teks: 'ISTIRAHAT' }]] },
  tinjuTahan: { nama: 'Tinju ditahan', isi: [['tinju', 4, { x: ['kamu'], aba: 4 }], ['tinju', 7, { x: ['kamu'], aba: 2.5 }]] },
  banBerjalan: { nama: 'Ban berjalan', isi: [['dorong', 1, { lama: 6, f: [1, 0] }], ['tinju', 4, { x: [KANAN], aba: 3 }], ['tinju', 6.5, { x: [KANAN, 0], aba: 2.5 }]] },
  bongkarMuatan: { nama: 'Bongkar muatan', isi: [['lempar', 3, { x: 'kamu' }], ['tinju', 5, { x: [0], aba: 2.5 }], ['lempar', 6, { x: 'kamu' }], ['tinju', 7.5, { x: [KIRI, KANAN], aba: 2.5 }]] },
  lembur: { nama: 'Istirahat dipotong', panjang: 4, isi: [['rehat', 0, { lama: 3.5, teks: 'ISTIRAHAT DIPOTONG' }]] },

  // ---------- Sipir Gembok: laser dan perintah ----------
  pasalBaris: { nama: 'Pasal 1: berbaris', isi: [['laser', 3, { y: [-6, 0] }], ['laser', 5, { y: [0, 6] }], ['laser', 7, { y: [-6, 6] }]] },
  pasalJarak: { nama: 'Pasal 2: jaga jarak', isi: [['laser', 3, { x: [-13, -6.5, 0] }], ['laser', 5, { x: [0, 6.5, 13] }], ['laser', 7, { x: [-13, 0, 13] }]] },
  pasalDiam: { nama: 'Pasal 3: DIAM', isi: [['diam', 3, { lama: 4 }]] },
  pasalJalan: { nama: 'Pasal 4: JALAN', isi: [['jalan', 3, { lama: 4 }]] },
  ngecap: { nama: 'Mengecap berkas', isi: [['rehat', 0, { lama: 7, teks: 'SEDANG MENGECAP' }]] },
  barisDiam: { nama: 'Dua pasal: baris lalu DIAM', isi: [['laser', 2.5, { y: [0, 6], aba: 2.5 }], ['diam', 4, { lama: 2 }], ['laser', 7.5, { y: [-6, 0], aba: 1.5 }]] },
  pasalGembok: { nama: 'Pasal 5: gembok', isi: [['laser', 3, { x: ['kamu'], y: ['kamu'] }], ['laser', 5, { x: ['kamu'], y: ['kamu'] }], ['laser', 7, { x: ['kamu'], y: ['kamu'] }]] },
  jalanJarak: { nama: 'Dua pasal: JALAN dan jarak', isi: [['jalan', 2, { lama: 5 }], ['laser', 4, { x: [-13, -6.5] }], ['laser', 6, { x: [6.5, 13] }]] },
  ngecapBuru: { nama: 'Mengecap buru-buru', panjang: 4, isi: [['rehat', 0, { lama: 3.5, teks: 'SEDANG MENGECAP' }]] },

  // ---------- Purnama: tarikan, pasang, gelap. Selalu menyisakan satu jalan ----------
  tigaCincin: { nama: 'Tiga cincin', panjang: 12, isi: [['cincin', 4, { x: -8, y: 2 }], ['cincin', 7, { x: 7, y: -3 }], ['cincin', 10, { x: 0, y: 3.5 }]] },
  pasangNaik: { nama: 'Pasang naik', panjang: 12, isi: [['pasang', 4, { sisi: 'bawah' }], ['pasang', 7, { sisi: 'atas' }], ['pasang', 10, { sisi: 'bawah' }]] },
  tarikan: { nama: 'Tarikan', panjang: 12, isi: [['dorong', 1, { lama: 9, f: [1, 0] }], ['cincin', 5, { x: -6, y: 0 }], ['cincin', 9, { x: 2, y: -3.5 }]] },
  nahanDiri: { nama: 'Dia menahan diri', panjang: 12, isi: [['rehat', 0, { lama: 11, teks: 'DIA MENAHAN DIRI' }]] },
  gerhana: { nama: 'Gerhana', panjang: 12, isi: [['gelap', 0, { lama: 12 }], ['cincin', 4, { x: 7, y: 2 }], ['cincin', 7, { x: -7, y: 0 }], ['cincin', 10, { x: 3, y: -3.5 }]] },
  pasangSamping: { nama: 'Pasang samping', panjang: 12, isi: [['pasang', 4, { sisi: 'kiri' }], ['pasang', 7, { sisi: 'kanan' }], ['pasang', 10, { sisi: 'bawah' }]] },
  tarikanTurun: { nama: 'Tarikan ke bawah', panjang: 12, isi: [['dorong', 1, { lama: 9, f: [0, -1] }], ['pasang', 5, { sisi: 'bawah' }], ['cincin', 9, { x: 0, y: 3 }]] },
  ragu: { nama: 'Ragu sebentar', panjang: 6, isi: [['rehat', 0, { lama: 5.5, teks: 'DIA RAGU' }]] },

  // ---------- Kejadian di jalan ----------
  lega: { nama: 'Tarik napas', isi: [] },
  belokKiri: { nama: 'Tikungan kiri', isi: [['tikung', 0, { lama: 7.5, f: [-1, 0] }]] },
  belokKanan: { nama: 'Tikungan kanan', isi: [['tikung', 0, { lama: 7.5, f: [1, 0.1] }]] },
  nanjak: { nama: 'Tanjakan', isi: [['tikung', 0, { lama: 7.5, f: [0.2, 0.8] }]] },
  nukik: { nama: 'Turunan', isi: [['tikung', 0, { lama: 7.5, f: [-0.3, -0.8] }]] },
  // Teluk: sinar mercusuar menunjukkan celah ombak.
  ombakSatu: { nama: 'Ombak dan mercusuar', isi: [['ombak', 7, { x: -7 }]] },
  ombakDua: { nama: 'Ombak beruntun', isi: [['ombak', 4, { x: 8 }], ['ombak', 7, { x: -3 }]] },
  karangSlalom: { nama: 'Karang zigzag', isi: [['tikung', 0, { lama: 7.5, f: [0.7, 0] }], ['tiang', 2, { x: -5 }], ['tiang', 4, { x: 5 }], ['tiang', 6, { x: -5 }], ['tiang', 8, { x: 5 }]] },
  karangGerbang: { nama: 'Gerbang karang', isi: [['tikung', 0, { lama: 7.5, f: [-0.8, 0] }], ['tiang', 4, { x: -9 }], ['tiang', 4, { x: 9 }], ['tiang', 7, { x: 0 }]] },
  // Langit: embusan angin.
  embusKanan: { nama: 'Embusan ke kanan', isi: [['tikung', 0, { lama: 7.5, f: [0.6, 0.4] }], ['dorong', 2, { lama: 4, f: [0.8, 0] }], ['nyamuk', 6, { x: -6, y: 2 }]] },
  embusKiri: { nama: 'Embusan ke kiri', isi: [['tikung', 0, { lama: 7.5, f: [-0.6, -0.3] }], ['dorong', 2, { lama: 4, f: [-0.8, 0.2] }], ['nyamuk', 6, { x: 6, y: 0 }]] },
  // Orbit: bangkai satelit berputar satu langkah tiap ketukan.
  baling: { nama: 'Baling satelit', isi: [['lengan', 7, { x: 0, y: 0, sudut: 0 }]] },
  balingDobel: { nama: 'Dua baling', isi: [['tikung', 0, { lama: 7.5, f: [0.5, 0.4] }], ['lengan', 4, { x: 0, y: 0, sudut: 90 }], ['lengan', 7.5, { x: 0, y: 0, sudut: 25 }]] },
  hujanBesi: { nama: 'Hujan besi', isi: [['tikung', 0, { lama: 7.5, f: [-0.6, 0.3] }], ['lempar', 4, { x: 'kamu' }], ['lempar', 5.5, { x: 8, y: 2 }], ['lempar', 7, { x: 'kamu' }]] },
  // Stasiun: pintu pindah tiap ketukan, lampu mati, laser pengaman.
  pintuPindah: { nama: 'Pintu irama', isi: [['tikung', 0, { lama: 7.5, f: [0.3, 0.5] }], ['pintuIrama', 7, { x: [-6.5, 0, 6.5, 0, 6.5] }]] },
  pintuDobel: { nama: 'Pintu dobel', isi: [['tikung', 0, { lama: 7.5, f: [-0.4, -0.5] }], ['pintuIrama', 4, { x: [0, -6.5, 0, -6.5] }], ['pintuIrama', 7.5, { x: [0, 6.5, 0, 6.5, 0] }]] },
  laserBaris: { nama: 'Laser pengaman', isi: [['laser', 3, { y: [-6, 0] }], ['laser', 5, { y: [0, 6] }], ['laser', 7, { x: [-7, 7] }]] },
  lampuMati: { nama: 'Lampu mati', isi: [['gelap', 0, { lama: 8 }], ['penyergap', 4, { x: -8, y: 3 }], ['penyergap', 6, { x: 8, y: -2 }]] },
  // Hutan: pohon tumbang membelah jalan.
  cabang: { nama: 'Jalan bercabang', isi: [['tikung', 0, { lama: 7.5, f: [0.5, 0.1] }], ['kereta', 4, { x: 0, lama: 3.5 }]] },
  cabangDua: { nama: 'Cabang sempit', isi: [['tikung', 0, { lama: 7.5, f: [-0.8, 0] }], ['kereta', 3, { x: -5, lama: 2 }], ['kereta', 6, { x: 6, lama: 2 }]] },
  pohonRapat: { nama: 'Pohon rapat', isi: [['tikung', 0, { lama: 7.5, f: [0.9, 0] }], ['tiang', 2, { x: 0 }], ['tiang', 4, { x: 8 }], ['tiang', 6, { x: -4 }], ['tiang', 8, { x: 4 }]] },
  // Ngarai: tambang tua yang keretanya masih jalan.
  tikungPipa: { nama: 'Tikungan pipa', isi: [['tikung', 0, { lama: 7, f: [-1, 0] }], ['palang', 4, { y: -4.5 }], ['palang', 7, { y: 5 }]] },
  tikungCadas: { nama: 'Tikungan cadas', isi: [['tikung', 0, { lama: 7, f: [1, 0.1] }], ['tiang', 3, { x: 6 }], ['tiang', 5, { x: -6 }], ['tiang', 7, { x: 10 }]] },
  turunanPipa: { nama: 'Turunan pipa', isi: [['tikung', 0, { lama: 7, f: [0.3, -0.8] }], ['palang', 3, { y: 5 }], ['palang', 5, { y: -5 }], ['palang', 7, { y: 0 }]] },
  sergapEmpat: { nama: 'Sergapan', isi: [['penyergap', 4, { x: -10, y: 5 }], ['penyergap', 5, { x: 10, y: 5 }], ['penyergap', 6, { x: -10, y: -4 }], ['penyergap', 7, { x: 10, y: -4 }]] },
  sergapTikung: { nama: 'Sergapan di tikungan', isi: [['tikung', 0, { lama: 7, f: [-0.8, 0.2] }], ['penyergap', 3, { x: 9, y: 5 }], ['penyergap', 5, { x: -9, y: 0 }], ['penyergap', 7, { x: 9, y: -5 }]] },
  keretaLewat: { nama: 'Kereta tanpa masinis', isi: [['kereta', 3, { x: -9, lama: 4 }], ['tiang', 5, { x: 2 }], ['palang', 7.5, { y: -4 }]] },
  keretaDua: { nama: 'Dua kereta', isi: [['kereta', 3, { x: -10.5, lama: 4 }], ['kereta', 3, { x: 10.5, lama: 4 }], ['palang', 5, { y: 5 }], ['palang', 7, { y: -5 }]] },
  jembatanRuntuh: { nama: 'Jembatan runtuh', isi: [['tikung', 0, { lama: 8, f: [0.7, 0.3] }], ['palang', 2, { y: -5 }], ['palang', 3.5, { y: 5 }], ['palang', 5, { y: -5 }], ['palang', 6.5, { y: 5 }]] },
  // Bulan: terang menyilaukan, lalu garis bayang.
  kawahZigzag: { nama: 'Tebing kawah', isi: [['tikung', 0, { lama: 7.5, f: [-0.9, 0.2] }], ['tiang', 3, { x: 0 }], ['tiang', 5, { x: -9 }], ['tiang', 5, { x: 9 }], ['tiang', 7.5, { x: 0 }]] },
  sisiGelap: { nama: 'Sisi gelap', isi: [['gelap', 0, { lama: 8 }], ['tikung', 0, { lama: 7.5, f: [0.6, -0.2] }], ['penyergap', 4, { x: 8, y: 3 }], ['penyergap', 6, { x: -8, y: -3 }]] },
  gelapCincin: { nama: 'Celah di gelap', isi: [['gelap', 0, { lama: 8 }], ['pintuIrama', 7, { x: [6, -6, 6, -6, 0] }]] },
  // Kota: jalan berkelok, tanpa ancaman.
  gangKiri: { nama: 'Gang kiri', isi: [['tikung', 0, { lama: 7.5, f: [-0.5, 0.1] }]] },
  gangKanan: { nama: 'Gang kanan', isi: [['tikung', 0, { lama: 7.5, f: [0.5, -0.1] }]] },
  ...FRASA_MARS,
};
