// Venus: bertanya. Kota berkabut tempat orang boleh memakai nama lain, dan sesuatu yang mulai memakai suaranya.
import type { Masukan } from '../../src/aturan/simulasi.ts';
import { HARGA, catat } from '../inti/laga.ts';
import type { Laga } from '../inti/laga.ts';
import { dalamSerangan } from '../inti/serangan.ts';
import type { OpsiSerangan } from '../inti/serangan.ts';
import type { Babak, DefPlanet, Kalimat } from '../inti/tipe.ts';
import { LAJUR, SURAT, alamatTahu, antar, rumahKini } from './antar.ts';
import { GEMA, gema, gerakGema, lapisGema, loncengJatuh, tempatRekaman } from './gema.ts';
import { HUJAN } from './lagu.ts';
import { ROMBONGAN, pasarKhas, rombongan } from './pasar.ts';
import { asliTahu, gerakPenagih, jumlahPenagih, penagih, sasaranTagih, tembakPenagih } from './penagih.ts';
import { incarBunyi, kapanLonceng, loncengAda, meterSonar, rasaVenus, sonar, sonarNyala } from './sonar.ts';

const dasar = { lagu: 'venus', khas: sonar, meter: meterSonar, rasa: rasaVenus, incar: incarBunyi } as const;

const kabut: Babak = {
  ...dasar, id: 'kabut', nama: 'Kota di Dalam Awan', tujuan: 'Kenali bunyimu', aman: true, kuat: 1, urut: ['diam16', 'kenalTetes', 'kenalTiang', 'kenalJemuran', 'kenalTali', 'diam'],
  radio: [[1, ['Sena', 'Aku nggak lihat apa-apa.']], [4, ['Pipit', 'Mereka juga nggak lihat kita. Adil.']], [22, ['Pipit', 'Dia jatuh di tempat kita bunyi tadi. Bukan di tempat kita sekarang.']], [34, ['Sena', 'Ada jemuran di jalur kapal?']], [37, ['Pipit', 'Atau kita yang ada di jalur jemuran.']]],
  kabar: [[0, 'Kabutnya tebal. Q: bunyikan sonar'], [5, 'Tekan Q bersamaan dengan lonceng. Sonarmu tidak terdengar'], [12, 'Serangan mencari tempat bunyi terakhirmu'], [18, 'Menembak itu berisik. Menghindar pas ketukan itu senyap'], [42, 'Kaca berembun? Menghindar sekali']],
};
const antarSurat: Babak = {
  ...dasar, id: 'antar', nama: 'Antar Surat', tujuan: 'Baca alamatnya, lewat di atas rumahnya', kuat: 0.65,
  khas: (d, m) => { sonar(d, m); antar(d); }, meter: (d) => meterSonar(d, `Balik ${d.khas.balik ?? 0}/${SURAT.balik}. `),
  urut: ['diam8', 'tetesSatu', 'tetesTiang', 'taliTetes', 'jemuranDua', 'tiangDua', 'tetesTiga', 'kenalPayung', 'payungTetes', 'taliTiang', 'jemuranTetes', 'payungDua', 'tiangKejar', 'tetesTiga', 'taliDua', 'payungTetes', 'jemuranDua', 'tiangDua'],
  radio: [[2, ['Wak Uap', 'Nak Roti! Hari ini delapan surat. Alamatnya di kabut semua.']], [9, ['Pipit', 'Sonar dulu, baru kelihatan rumah mana yang nunggu.']], [44, ['Pipit', 'Sonarnya rusak. Kita kebaca dua.']], [47, ['Sena', 'Dua apa?']], [50, ['Pipit', 'Dua kita. Di titik yang sama.']], [92, ['Sena', 'Enak, ya. Nggak ada yang nanya apa-apa.']], [96, ['Pipit', 'Kamu juga berhenti nanya.']]],
  kabar: [[0, 'Antar Surat'], [13, 'Sonar: rumah yang benar menyala kuning'], [58, 'Payung melindungimu dari hujan asam']],
};
const pasar: Babak = {
  ...dasar, id: 'pasar', nama: 'Pasar Tenggelam', tujuan: 'Panggil warga dengan sonar, jangan terendam', kuat: 0.28,
  khas: pasarKhas, meter: (d) => { const r = rombongan(d); return meterSonar(d, r && !r.ikut ? 'Perahu! ' : `Hilang ${d.khas.tinggal ?? 0}/${ROMBONGAN.batas}. `); },
  urut: ['diam', 'kenalWarung', 'kenalSembur', 'kenalGang', 'pasar1', 'pasar2', 'pasar3', 'pasar4', 'pasar5', 'pasar6', 'pasar7'],
  radio: [[1, ['Wak Uap', 'Asamnya naik. Biasanya cuma sampai tangga.']], [24, ['Warga', 'Warungku! ...Ya sudah. Yang penting pancinya.']], [50, ['Sena', 'Wak, naik! Tinggalkan kursinya!']], [53, ['Wak Uap', 'Itu kursimu, Nak Roti.']], [68, ['', 'Lonceng kota berbunyi sekali lagi, dari bawah asam.']], [72, ['Pipit', 'Loncengnya tenggelam. Mulai sekarang kita kedengaran.']], [104, ['Sena', 'Pipit, kiri!']], [107, ['Pipit', 'Aku nggak bilang apa-apa. Kamu juga nggak.']]],
  kabar: [[0, 'Pasar Tenggelam'], [28, 'Awan asam naik. Bunyi membuatnya beriak lebih tinggi'], [40, 'Perahu warga! Sonar di luar lonceng supaya mereka dengar'], [70, 'Lonceng hilang. Semua sonar terdengar, juga oleh asamnya']],
};

// ---------- Tiga Penagih ----------
const PALSU = Array.from({ length: 4 }, () => ({ nama: 'Penagih palsu', gelar: '', hp: 1, r: 2.8, z: 42, alat: true, gerak: gerakPenagih }));
const tigaPenagih: Babak = {
  ...dasar, id: 'penagih', nama: 'Tiga Penagih', tujuan: 'Cari yang punya bayangan', kuat: 0.9, bolehLewat: true, santai: [20, 60],
  lawan: [{ nama: 'Tiga Penagih', gelar: 'Cuma satu yang asli', hp: 900, r: 2.8, z: 42, gerak: gerakPenagih }, ...PALSU],
  khas: (d, m) => penagih(d, sonar(d, m)), saatTembakan: tembakPenagih, incar: (d, s) => s.id === 'tagih' ? sasaranTagih(d, s) : incarBunyi(d),
  fase: [
    { kenal: ['kenalStempel', 'kenalBuku'], acak: ['stempelBuku', 'kuitansi', 'stempelTiga'], tutup: 'hitungUtang' },
    { kenal: ['kenalTagih', 'kenalApit'], acak: ['tagihan', 'apitStempel', 'bukuDua', 'kuitansiBalik', 'stempelRapat'], tutup: 'hitungUtang' },
  ],
  ucap: {
    datang: [['Penagih', 'Namamu di buku ini Roti. Roti siapa? Roti apa? Bayar.'], ['Pipit', 'Tiga orang, bayangannya satu. Coba sonar.']],
    marah: [['Penagih', 'Tidak perlu sembunyi lagi. Silakan ikuti kami dengan mata.'], ['Pipit', 'Sekali ketemu, jangan lepas matamu.']], hampir: [['Penagih', 'Bisa dicicil. Kami bisa dicicil.']], kalah: [['Penagih', 'Baik. Namanya kami coret. Yang palsu.']],
  },
};

// ---------- Gema ----------
const lawanGema: Babak = {
  ...dasar, id: 'gema', nama: 'Gema', tujuan: 'Tulis gerakan yang menjebaknya', kuat: 0.445, santai: [20, 25],
  lawan: [{ nama: 'Gema', gelar: 'Kamu, empat ketukan yang lalu', hp: 2100, r: 2.8, z: 40, gerak: gerakGema }, { nama: 'Gema kedua', gelar: '', hp: 1, r: 2.8, z: 46, alat: true, gerak: gerakGema }],
  meter: (d) => meterSonar(d, lapisGema(d) ? `${lapisGema(d) + 1} lapis. ` : ''), khas: (d, m) => { const dk = d.ketuk - (d.khas.ketuk ?? d.ketuk); sonar(d, m); gema(d, m, dk); }, saatMendarat: loncengJatuh,
  kabar: [[3, 'Gema terbang di tempatmu empat ketukan tadi'], [33, 'Tuntun Gema ke bawah lonceng yang jatuh']],
  // Kalimat lama Sena, dari Mars dan Merkurius.
  radio: [[62, ['Gema', 'Aku nggak marah.']], [66, ['Pipit', 'Itu dari Mars. Dia menyimpan semuanya.']], [94, ['Gema', 'Kita nggak akan lama di sini.']], [118, ['Gema', 'Nanti. Suarnya sudah dekat.']], [122, ['Sena', 'Diam. Itu punyaku.']], [150, ['Gema', 'Sebentar lagi! Sebentar lagi!']]],
  incar: (d, s) => s.id === 'rekaman' ? tempatRekaman(d, s).x : incarBunyi(d),
  // Dua gema berbagi satu nyawa. Selama masih melayang, sebagian besar tembakan menembusnya.
  saatTembakan: (d, l) => { if (l) { d.lawan[0]!.hp -= HARGA.rusakTembak * (d.celah ? HARGA.celah : GEMA.tembus); d.hitung.kena++; catat(d, 'kena', d.celah ? 'kritis' : ''); } return false; },
  fase: [
    { kenal: ['kenalUlangTembak', 'kenalUlangHindar', 'kenalBisik', 'kenalLonceng', 'kenalBohong'], acak: ['loncengKiri', 'loncengKanan', 'bohongLonceng', 'bisikLonceng'], tutup: 'habisSuara' },
    { kenal: ['kenalLorong', 'kenalRekaman', 'kenalGaung'], acak: ['lorongKiri', 'lorongKanan', 'rekamanEmpat', 'gaungBohong', 'bisikTiga'], tutup: 'habisSuara' },
  ],
  ucap: {
    datang: [['Gema', 'Aku nggak lihat apa-apa.'], ['Pipit', 'Itu kalimatmu waktu kita baru sampai.']],
    marah: [['Gema', 'Aku tidak apa-apa. Aku tidak apa-apa. Kamu bilang itu terus. Aku cuma mengulang.'], ['Pipit', 'Sekarang dua. Yang satu lebih telat lagi. Bikin mereka tabrakan.']],
    hampir: [['Gema', 'Kalau aku berhenti, yang bilang tidak apa-apa siapa?']], kalah: [['Gema', '...Aku apa-apa.']],
  },
};

// ---------- Bot ----------
function nilai(d: Laga, x: number): number {
  if (d.babak.id === 'antar') { const r = rumahKini(d); return r && alamatTahu(d) && r.t - d.ketuk < 4 ? Math.min(36, Math.max(0, Math.abs(x - LAJUR[r.benar]!) - 2) * 12) : 0; }
  if (d.babak.id === 'penagih' && asliTahu(d)) return Math.min(20, Math.max(0, Math.abs(x - d.lawan[0]!.x) - 2) * 1.5);
  return 0;
}
/** Bot jago menekan sonar bersama lonceng, cuma menembak penagih yang asli, dan sengaja menuntun Gema ke bawah lonceng. Bot santai sering telat menekan sonar, dan cuma menjebak sesekali. */
function akal(d: Laga, m: Masukan, profil: 'santai' | 'jago'): Masukan {
  const jago = profil === 'jago', tunda = (jago ? 0.2 : 0.32) / d.spb, h = { ...m };
  if (!sonarNyala(d)) h.kilat = jago ? loncengAda(d) && Math.abs(kapanLonceng(d.ketuk + tunda)) < 0.15 : loncengAda(d) && Math.abs(kapanLonceng(d.ketuk + tunda) + (Math.floor(d.ketuk / 8) % 3 ? 0.1 : 0.7)) < 0.1;
  if (d.babak.id === 'penagih') {
    const dekat = d.lawan.slice(0, jumlahPenagih(d)).sort((a, b) => Math.abs(a.x - d.x) - Math.abs(b.x - d.x))[0]!, tahu = asliTahu(d) && (jago || sonarNyala(d) || Math.floor(d.ketuk / 4) % 3 > 0);
    if (dekat.no && (jago || tahu || Math.floor(d.ketuk / 2) % 5)) h.tembak = false;
    if (jago && !tahu) h.tembak = false;
  }
  if (d.babak.id === 'pasar') { const r = rombongan(d); h.kilat = !!r && !r.ikut && !sonarNyala(d) && Math.abs(kapanLonceng(d.ketuk + tunda)) > 1 && (jago || r.no % 4 !== 1); }
  if (d.babak.id === 'gema' && d.fase && !d.celah && (jago || Math.floor((d.ketuk + 2) / 8) % 3 === 0)) { // merapat ke satu sisi, lari ke seberang, lalu berhenti
    const f = (d.ketuk + 2) % 8, sisi = Math.floor((d.ketuk + 2) / 8) % 2 ? 1 : -1, tuju = f < 2 ? sisi * 13 : -sisi * 13, bahaya = d.serangan.some((s) => s.tampil && s.t - d.ketuk < 0.8 && s.t + s.def.lama > d.ketuk && dalamSerangan(s, d.x, d.y, 1));
    if (f < 6 && !bahaya) { h.x = Math.abs(tuju - d.x) > 2 ? Math.sign(tuju - d.x) : 0; if (h.x) h.tembak = false; }
  }
  if (d.babak.id === 'gema' && !d.fase && (jago || Math.floor(d.ketuk / 8) % 2)) {
    const l = d.serangan.find((s) => s.id === 'lonceng' && s.tampil && s.t - d.ketuk > GEMA.tunda[0] - 0.1), bahaya = d.serangan.some((s) => s.tampil && s.t - d.ketuk < 0.8 && s.t + s.def.lama > d.ketuk && dalamSerangan(s, d.x, d.y, 1));
    if (l && !bahaya) { h.x = Math.abs(l.x - d.x) > 1.5 ? Math.sign(l.x - d.x) : 0; if (h.x) h.tembak = false; }
  }
  return h;
}

const suara = (dasar: number, rongga: number, rentang: number, kuat = 0.7) => ({ bunyi: 'mulut', rongga, dasar, rentang, lama: 0.06, tiap: 2, kuat }) as const;
const K = { x: 'kamu', y: 'kamu' } as const;
type Isi = readonly [string, number, OpsiSerangan?];
/** Pasar: awan asam setinggi `y` sepanjang kalimat, ditambah isinya. */
const rendam = (y: number, nama: string, isi: readonly Isi[]): Kalimat => ({ nama, panjang: 16, isi: [['asam', 0, { sisi: 'bawah', y }], ...isi] });
const jajar = (id: string, t: number, xs: readonly number[], y: number): Isi[] => xs.map((x) => [id, t, { x, y }] as const);

export const VENUS: DefPlanet = {
  id: 'venus', nama: 'Venus', rasa: 'Kota berkabut yang tidak menanyakan nama aslimu', lagu: { venus: HUJAN }, kapal: { laju: 1.1, perisai: 0 }, tombol: ['Q', 'sonar'], nilai, akal,
  tokoh: {
    'Wak Uap': { panggilan: 'Wak Uap', warna: '#e6b97a', tempo: 44, suara: suara(48, 1.02, 5) },
    Warga: { panggilan: 'Warga', warna: '#b9c48a', tempo: 34, suara: suara(60, 1.24, 6) },
    Penagih: { panggilan: 'Tiga Penagih', warna: '#c4c9d6', tempo: 38, suara: { bunyi: 'cap', dasar: 46, rentang: 1, lama: 0.07, tiap: 3, kuat: 0.6 } },
    Gema: { panggilan: 'Gema', warna: '#dfe9e2', tempo: 40, suara: { bunyi: 'mulut', rongga: 1.12, dasar: 57, rentang: 5, lama: 0.12, tiap: 2, kuat: 0.5, gema: 0.8 } },
  },
  sebab: { wargaTertinggal: { nama: 'Perahu yang Hilang', kiat: 'Tiga rombongan tertinggal. Waktu perahunya lewat, bunyikan sonar di luar lonceng supaya mereka dengar.' }, suratBalik: { nama: 'Kantong Penuh', kiat: 'Lima surat balik. Bunyikan sonar dulu, lalu lewat di atas rumah yang menyala.' } },
  serangan: {
    tetes: { nama: 'Tetes Asam', kiat: 'Jatuhnya di tempat bunyi terakhirmu. Pindah, lalu jangan berisik.', bentuk: 'lingkaran', aba: 2, lama: 0.3, r: 3.4, rusak: 16 },
    tiang: { nama: 'Tiang Lampion', kiat: 'Geser ke samping. Sonar memperlihatkannya lebih awal.', bentuk: 'jalur', aba: 2, lama: 0.4, r: 3, rusak: 20 },
    jemuran: { nama: 'Jemuran Nyangkut', kiat: 'Lewat di sela-selanya, atau tembak kalau berani berisik.', bentuk: 'lingkaran', aba: 3, lama: 0.3, r: 3.2, rusak: 14, hp: 10 },
    tali: { nama: 'Tali Jembatan', kiat: 'Naik atau turun dari talinya.', bentuk: 'baris', aba: 2, lama: 0.4, r: 2.6, rusak: 18 },
    payung: { nama: 'Hujan Asam', kiat: 'Berteduh di bawah payung, di lajur hijau.', bentuk: 'lindung', aba: 4, lama: 2, r: 4.6, rusak: 20 },
    sahut: { nama: 'Sahutan', kiat: 'Sonarmu terdengar. Tekan bersamaan dengan lonceng, atau langsung pindah.', bentuk: 'lingkaran', aba: 2, lama: 0.3, r: 3.6, rusak: 18 },
    asam: { nama: 'Awan Asam', kiat: 'Naik. Batasnya terlihat sebelum asamnya sampai.', bentuk: 'sisi', aba: 5, lama: 16, r: 0, rusak: 14 },
    warung: { nama: 'Warung Hanyut', kiat: 'Cari selanya. Menembaknya berisik.', bentuk: 'lingkaran', aba: 3, lama: 0.3, r: 3.6, rusak: 20, hp: 30 },
    sembur: { nama: 'Semburan Asam', kiat: 'Geser dari jalurnya. Dia menyembur ke arah bunyi.', bentuk: 'jalur', aba: 2, lama: 0.5, r: 2.8, rusak: 20 },
    gang: { nama: 'Celah Antar Atap', kiat: 'Celahnya sempit. Dengan sonar kelihatan jauh lebih awal.', bentuk: 'lindung', aba: 2.5, lama: 0.6, r: 3.6, rusak: 24 },
    stempel: { nama: 'Stempel Utang', kiat: 'Dicap di tempat bunyi terakhirmu. Bunyi, lalu pergi.', bentuk: 'lingkaran', aba: 2, lama: 0.3, r: 3.6, rusak: 20 },
    buku: { nama: 'Buku Besar', kiat: 'Naik atau turun, keluar dari barisnya.', bentuk: 'baris', aba: 2.5, lama: 0.5, r: 3, rusak: 20 },
    apit: { nama: 'Diapit Dua Penagih', kiat: 'Tetap di lajur hijau, di antara mereka.', bentuk: 'lindung', aba: 4, lama: 1.5, r: 4.4, rusak: 22 },
    tagih: { nama: 'Tagihan Palsu', kiat: 'Cuma yang palsu yang menghantam ke bawah. Berteduhlah di depan yang asli.', bentuk: 'jalur', aba: 3, lama: 0.5, r: 4.2, rusak: 22 },
    ulangTembak: { nama: 'Tembakanmu, Diulang', kiat: 'Dia menembak tempatmu menembak tadi. Jangan kembali ke situ.', bentuk: 'lingkaran', aba: 3, lama: 0.3, r: 2.6, rusak: 16 },
    ulangHindar: { nama: 'Hindaranmu, Diulang', kiat: 'Dia menerjang tempatmu mulai menghindar. Menghindar seperlunya.', bentuk: 'lingkaran', aba: 3, lama: 0.4, r: 4.2, rusak: 22 },
    detak: { nama: 'Detak', kiat: 'Diam tidak menyembunyikanmu. Bergeraklah.', bentuk: 'lingkaran', aba: 2, lama: 0.3, r: 3.2, rusak: 18 },
    lonceng: { nama: 'Lonceng Jatuh', kiat: 'Dengan sonar kelihatan lebih awal. Lewat di bawahnya lalu pergi, supaya Gema yang kena.', bentuk: 'jalur', aba: 2, lama: 0.5, r: 3, rusak: 24 },
    bohong: { nama: 'Arah Bohong', kiat: 'Percaya tandanya, bukan suaranya.', bentuk: 'sisi', aba: 3, lama: 0.5, r: 0, rusak: 22 },
    bisik: { nama: 'Bisikan', kiat: 'Dia berbisik ke tempat bunyi terakhirmu. Pindah tanpa menembak.', bentuk: 'lingkaran', aba: 2, lama: 0.3, r: 3.4, rusak: 18 },
    rekaman: { nama: 'Rekaman Lama', kiat: 'Dia menandai tempat-tempat yang barusan kamu lewati. Terbang ke tempat baru.', bentuk: 'lingkaran', aba: 3, lama: 0.4, r: 3.6, rusak: 20 },
    gaung: { nama: 'Gaung', kiat: 'Masuk ke lingkaran hijau, lalu keluar sebelum rekamanmu datang.', bentuk: 'cincin', aba: 4.5, lama: 0.5, r: 5, rusak: 24 },
    lorong: { nama: 'Lorong Suara', kiat: 'Ikuti lajur hijaunya, lalu berhenti mendadak di ujungnya.', bentuk: 'lindung', aba: 4.5, lama: 3, r: 4.4, rusak: 22 },
  },
  kalimat: {
    diam: { nama: 'Sunyi', panjang: 6, isi: [] }, diam8: { nama: 'Sunyi', isi: [] }, diam16: { nama: 'Sunyi', panjang: 12, isi: [] },
    kenalTetes: { nama: 'Tetesan', isi: [['tetes', 4, K]] }, kenalTiang: { nama: 'Tiang', isi: [['tiang', 4, { x: 0 }]] }, kenalJemuran: { nama: 'Jemuran', isi: [['jemuran', 5, { x: 0, y: -1 }]] }, kenalTali: { nama: 'Tali', isi: [['tali', 4, { y: 0 }]] }, kenalPayung: { nama: 'Hujan', isi: [['payung', 5, { x: 5 }]] },
    tetesSatu: { nama: 'Gerimis', isi: [['tetes', 3, K], ['tetes', 6, K]] }, tetesTiang: { nama: 'Gang Sempit', isi: [['tiang', 3, { x: -7 }], ['tiang', 3, { x: 7 }], ['tetes', 6, K]] }, taliTetes: { nama: 'Jembatan', isi: [['tali', 3, { y: -3 }], ['tetes', 5, K], ['tali', 7, { y: 3 }]] },
    jemuranDua: { nama: 'Hari Cuci', isi: [...jajar('jemuran', 5, [-11, -4, 3, 10], -3), ...jajar('jemuran', 7, [-7, 0, 7], 3)] }, tiangDua: { nama: 'Lampion Berjajar', isi: [['tiang', 3, { x: -10 }], ['tiang', 4, { x: -3 }], ['tiang', 5, { x: 4 }], ['tiang', 6, { x: 11 }]] },
    tetesTiga: { nama: 'Bocor', isi: [['tetes', 3, K], ['tetes', 4.5, K], ['tetes', 6, K]] }, payungTetes: { nama: 'Payung Bocor', isi: [['payung', 5, { x: -6 }], ['tetes', 6.5, K]] }, taliTiang: { nama: 'Persimpangan', isi: [['tali', 3, { y: 'kamu' }], ['tiang', 5, { x: 'kamu' }], ['tali', 7, { y: 0 }]] },
    jemuranTetes: { nama: 'Angkat Jemuran', isi: [...jajar('jemuran', 4, [-8, 0, 8], 0), ['tetes', 6, K]] }, payungDua: { nama: 'Pinjam Payung', panjang: 8, isi: [['payung', 5, { x: 7, geser: -2 }]] }, tiangKejar: { nama: 'Tiang Roboh', isi: [['tiang', 3, { x: 'kamu' }], ['tiang', 5, { x: 'kamu' }], ['tiang', 7, { x: 'kamu' }]] }, taliDua: { nama: 'Dua Jembatan', isi: [['tali', 3, { y: -6 }], ['tali', 3, { y: 5 }], ['tali', 6, { y: 0 }]] },
    kenalWarung: { nama: 'Warung Hanyut', isi: [['warung', 5, { x: 0, y: 0 }]] }, kenalGang: { nama: 'Celah Atap', isi: [['gang', 5, { x: 7 }]] }, kenalSembur: { nama: 'Semburan', isi: [['sembur', 4, { x: 'kamu' }]] },
    pasar1: rendam(-7, 'Sampai Tangga', []), pasar2: rendam(-6, 'Sampai Meja', [['sembur', 4, { x: 'kamu' }], ...jajar('warung', 8, [-9, 0, 9], 0), ['tetes', 11, K], ['sembur', 14, { x: 'kamu' }]]),
    pasar3: rendam(-5, 'Sampai Jendela', [['tali', 4, { y: 0 }], ['sembur', 7, { x: 'kamu' }], ['tiang', 10, { x: -6 }], ['tiang', 10, { x: 6 }], ['tetes', 13, K]]),
    pasar4: rendam(-4, 'Sampai Lampion', [...jajar('warung', 4, [-12, -5, 2], 2), ['sembur', 7, { x: 'kamu' }], ['sembur', 9, { x: 'kamu' }], ...jajar('warung', 13, [-2, 5, 12], 2)]),
    pasar5: rendam(-3, 'Sampai Lonceng', [['tetes', 4, K], ['tetes', 6, K], ['gang', 10, { x: 9 }], ['sembur', 14, { x: 'kamu' }]]),
    pasar6: rendam(-2, 'Sampai Atap', [['tiang', 4, { x: -9 }], ['tiang', 5, { x: 0 }], ['tiang', 6, { x: 9 }], ['gang', 9, { x: -10 }], ['tali', 12, { y: 7 }], ['tetes', 14, K]]),
    pasar7: rendam(-1, 'Tinggal Tiang', [['sembur', 4, { x: 'kamu' }], ['gang', 7, { x: 10 }], ['gang', 10, { x: -8 }], ...jajar('warung', 14, [-10, -3, 4], 4)]),
    kenalStempel: { nama: 'Cap Pertama', isi: [['stempel', 4, K]] }, kenalBuku: { nama: 'Buka Buku', isi: [['buku', 4, { y: 0 }]] }, kenalApit: { nama: 'Diapit', isi: [['apit', 5, { x: 0 }]] },
    kenalTagih: { nama: 'Tagihan', isi: [['tagih', 6, { x: 'kamu' }]] }, tagihan: { nama: 'Tagihan Palsu', isi: [['tagih', 6, { x: 'kamu' }], ['tagih', 6, { x: 'kamu' }]] },
    stempelBuku: { nama: 'Cap dan Catat', isi: [['stempel', 3, K], ['buku', 6, { y: 'kamu' }]] }, kuitansi: { nama: 'Kuitansi Tiga Lembar', isi: [['stempel', 3, { x: -9, y: 0 }], ['stempel', 4, { x: 0, y: 0 }], ['stempel', 5, { x: 9, y: 0 }], ['stempel', 7, K]] }, stempelTiga: { nama: 'Rangkap Tiga', isi: [['stempel', 3, K], ['stempel', 5, K], ['stempel', 7, K]] },
    apitStempel: { nama: 'Bicara Baik-baik', isi: [['apit', 5, { x: -5 }], ['stempel', 7.5, K]] }, bukuDua: { nama: 'Debit Kredit', isi: [['buku', 3, { y: -5 }], ['buku', 4.5, { y: 0 }], ['buku', 6, { y: 5 }]] }, kuitansiBalik: { nama: 'Bunga Berjalan', isi: [['stempel', 3, K], ['buku', 5, { y: 'kamu' }], ['stempel', 7, K]] }, stempelRapat: { nama: 'Jatuh Tempo', isi: [['stempel', 3, K], ['stempel', 4.5, K], ['stempel', 6, K], ['stempel', 7.5, K]] },
    hitungUtang: { nama: 'Menghitung Utang', celah: 'Mereka sedang menghitung!', isi: [], ucap: [[1, ['Penagih', 'Satu roti. Dua roti. Sebentar, diulang.']]] },
    kenalUlangTembak: { nama: 'Mengulang', isi: [['ulangTembak', 4, { x: 0, y: 0 }]] }, kenalUlangHindar: { nama: 'Menirukan', isi: [['ulangHindar', 4, { x: 0, y: 0 }]], ucap: [[1, ['Pipit', 'Titik kecil itu jalurmu. Sebentar lagi dia lewat situ.']]] },
    kenalLonceng: { nama: 'Lonceng Jatuh', panjang: 16, isi: [['lonceng', 12, { x: 6 }]], ucap: [[1, ['Pipit', 'Lonceng tua di atas mau jatuh. Pakai sonar, biar kelihatan dari jauh.']], [6, ['Pipit', 'Lewat di bawahnya sekarang. Dia akan lewat situ juga, telat.']]] },
    kenalBohong: { nama: 'Arah Bohong', isi: [['bohong', 5, { sisi: 'kiri', x: 0 }]], ucap: [[1.5, ['Gema', 'Kiri, Sena! Kiri!']], [3, ['Pipit', 'Itu bukan aku.']]] },
    kenalBisik: { nama: 'Bisikan', isi: [['bisik', 4, K]] },
    loncengKiri: { nama: 'Lonceng Barat', isi: [['lonceng', 4, { x: -8 }], ['bisik', 6.5, K]] }, loncengKanan: { nama: 'Lonceng Timur', isi: [['lonceng', 3, { x: 0 }], ['lonceng', 4.5, { x: 9 }], ['bisik', 7, K]] },
    bohongLonceng: { nama: 'Salah Arah', isi: [['lonceng', 3.5, { x: -4 }], ['bohong', 7, { sisi: 'kanan', x: 1 }]], ucap: [[4, ['Gema', 'Kanan! Aman, percaya aku!']]] }, bisikLonceng: { nama: 'Suara di Belakang', isi: [['bisik', 2, K], ['lonceng', 4, { x: 5 }], ['bisik', 5.5, K], ['bisik', 7, K]] },
    kenalGaung: { nama: 'Gaung', isi: [['gaung', 5, { x: 0, y: 0 }]] }, kenalLorong: { nama: 'Lorong Suara', isi: [['lorong', 4.5, { x: -10, geser: 6 }]], ucap: [[1, ['Pipit', 'Lari sama lorongnya, terus berhenti mendadak.']]] },
    kenalRekaman: { nama: 'Rekaman', isi: [['rekaman', 5, K]] }, rekamanEmpat: { nama: 'Rekaman Lama', isi: [['rekaman', 5, K], ['rekaman', 5, K], ['rekaman', 5, K], ['rekaman', 5, K]], ucap: [[1, ['Gema', 'Kamu di sini. Lalu di sini. Lalu di sini.']]] },
    lorongKiri: { nama: 'Lorong Suara', isi: [['lorong', 4.5, { x: 10, geser: -7 }]] }, lorongKanan: { nama: 'Lorong Suara', isi: [['lorong', 4.5, { x: -10, geser: 7 }]] },
    gaungBohong: { nama: 'Semua Bicara', panjang: 10, isi: [['gaung', 5, { x: -6, y: 0 }], ['bohong', 9, { sisi: 'kiri', x: -1 }]], ucap: [[6, ['Gema', 'Tetap di kiri. Aku tidak apa-apa di sini.']]] }, bisikTiga: { nama: 'Bersahutan', isi: [['bisik', 3, K], ['bisik', 5, K], ['bisik', 7, K]] },
    habisSuara: { nama: 'Kehabisan Suara', celah: 'Dia kehabisan suara!', isi: [], ucap: [[1, ['Gema', '...']]] },
  },
  alur: [
    { jenis: 'cerita', baris: [['', 'Kota Venus digantung di dalam awan. Dari luar yang kelihatan cuma lampion, seperti kunang-kunang yang lupa pulang.'], ['Warga', 'Papan nama wajib, ya. Boleh nama siapa saja.'], ['', 'Sena memegang spidolnya lama sekali.'], ['Sena', 'Roti.'], ['Pipit', 'Roti apa?'], ['Sena', 'Roti aja.'], ['', 'Pipit dibungkus kain tua supaya mesinnya tidak berisik, dan diberi satu lampion di perut.'], ['Pipit', 'Aku kelihatan kayak warung.']] },
    { jenis: 'main', babak: kabut },
    { jenis: 'cerita', baris: [['', 'Tiga minggu. Sena punya kursi langganan, dan orang-orang memanggilnya Nak Roti. Tidak ada yang bertanya dia lari dari apa.'], ['Wak Uap', 'Ada yang cari kau. Tiga orang. Mukanya sama semua, bajunya juga.'], ['Sena', 'Cari aku, atau cari Roti?'], ['Wak Uap', 'Mereka bilang nama itu sudah ada yang punya. Belum lunas.']] },
    { jenis: 'main', babak: tigaPenagih },
    { jenis: 'cerita', syarat: { menang: 'penagih' }, baris: [['Penagih', 'Nama aslinya siapa? Untuk kuitansi.'], ['Sena', '...Nggak usah pakai kuitansi.'], ['Penagih', 'Orang yang tidak minta kuitansi biasanya mau bayar dua kali.'], ['', 'Mereka meninggalkan lonceng saku sebagai kembalian. Lonceng kota sekarang menutupi sonarmu lebih lama.']] },
    { jenis: 'cerita', baris: [['Wak Uap', 'Kau bisa terbang dalam kabut. Kota ini punya surat menumpuk dari musim lalu.'], ['Sena', 'Aku cuma mampir, Wak.'], ['Wak Uap', 'Semua orang di sini cuma mampir. Aku mampir empat puluh tahun.']] },
    { jenis: 'main', babak: antarSurat },
    { jenis: 'cerita', baris: [['', 'Malam itu Sena tidur tanpa mimpi. Rotinya dimakan dua-duanya.'], ['Pipit', 'Yang satu biasanya kamu simpan.'], ['Sena', 'Lapar.'], ['Pipit', 'Suarnya di menara lonceng. Kita sudah lewat di bawahnya sebelas kali.'], ['Sena', 'Besok.'], ['Wak Uap', 'Nak Roti, tadi pagi kau titip pesan aneh. Katamu, bilang ke semua orang aku tidak apa-apa.'], ['Sena', 'Tadi pagi aku belum bangun, Wak.'], ['', 'Dari bawah kota, tercium bau asam.']] },
    { jenis: 'main', babak: pasar },
    { jenis: 'cerita', baris: [['', 'Perahu yang sempat tersesat ditarik pulang dengan tali jemuran. Semua orang selamat di atap. Pasarnya tinggal ujung tiang. Wak Uap memangku satu kursi.'], ['Wak Uap', 'Kau yang menyuruh kami turun tadi, Nak Roti. Terus kau juga yang menyuruh naik.'], ['Sena', 'Aku nggak pernah nyuruh turun.'], ['', 'Di menara lonceng, seseorang tertawa memakai tawa Sena. Terlambat sedikit.'], ['Pipit', 'Sena. Di sana ada kita.']] },
    { jenis: 'main', babak: lawanGema },
    { jenis: 'pilih', tanya: 'Gema berdiri di depan cermin menara. Bentuknya masih bentukmu, tapi dia tidak punya nama.', opsi: [
      { id: 'namai', nama: 'Beri dia nama', risiko: 'Dia akan ikut. Mulai sekarang musuh mendengar dua suara.', akibat: [['Sena', 'Roti. Itu nama. Aku pinjam, tapi belum sempat dipakai benar.'], ['Gema', 'Roti. ...Roti apa?'], ['Sena', 'Nanti kamu yang isi.'], ['', 'Untuk pertama kalinya dia menjawab sesuatu yang belum pernah Sena katakan.'], ['Gema', 'Terima kasih. Aku takut.']] },
      { id: 'pecahkan', nama: 'Pecahkan cerminnya', risiko: 'Suaranya hilang dari sini. Pecahannya bisa dipungut siapa saja.', akibat: [['', 'Cerminnya pecah tanpa bunyi. Bunyinya menyusul, empat ketukan kemudian.'], ['Gema', 'Aku tidak apa-'], ['Pipit', 'Pecahannya kurang satu. Ada yang sudah ambil.']] },
    ] },
    { jenis: 'cerita', baris: [['', 'Suar Venus menyala. Kabut kota jadi terang, dan semua orang bisa melihat muka tetangganya.'], ['Wak Uap', 'Jadi, namamu siapa?'], ['Sena', 'Sena.'], ['Wak Uap', 'Sena. Kursinya tetap kusimpan. Namanya saja kuganti.'], ['Sena', 'Pipit. Kalau aku nggak nanya lagi soal Kala, itu namanya tenang, atau lupa?'], ['Pipit', 'Aku kebaca dua di sonar dan kamu nggak nanya apa-apa. Menurutmu?']] },
    { jenis: 'cerita', syarat: { pilih: 'namai' }, baris: [['Gema', 'Aku boleh tanya juga?'], ['Sena', 'Boleh.'], ['Gema', 'Dia suka roti yang mana?'], ['Sena', '...Yang hangat.']] },
    { jenis: 'cerita', syarat: { pilih: 'pecahkan' }, baris: [['Sena', 'Aku nggak apa-apa.'], ['', 'Mereka berdua menunggu. Tidak ada yang mengulang kalimat itu.']] },
  ],
};
