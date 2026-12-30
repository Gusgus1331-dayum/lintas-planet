// Jupiter: terpuruk. Terlalu besar, terlalu ramah, dan yang paling jujur di kapal ini akhirnya disuruh diam.
import type { Masukan } from '../../src/aturan/simulasi.ts';
import { BATAS } from '../../src/aturan/tetap.ts';
import { HARGA, catat, hargaHindar, lawanTerdekat } from '../inti/laga.ts';
import type { Laga, LawanKini } from '../inti/laga.ts';
import type { Babak, DefPlanet } from '../inti/tipe.ts';
import { berat, bisaMeluncur, gravitasi, incar, luput, mendarat, meterGravitasi, sumur, terdorong, zona } from './gravitasi.ts';
import { BALAP, BERAT_IO, balapan, bidikan, diMata, gerakIo, gerakJali, gerbang, jalurCepat, jarakJali, jariMata, jauhDariJali, lawanIo, mataBadai, sampaiKeIo, taruhan } from './kejadian.ts';
import { BADAI, TANPA_LONCENG } from './lagu.ts';

const dasar = { lagu: 'jupiter', khas: gravitasi, meter: meterGravitasi, saatTembakan: luput, saatMendarat: mendarat, incar } as const;

const pinggir: Babak = {
  ...dasar, id: 'pinggir', nama: 'Pinggir Badai', tujuan: 'Meluncur di pinggir sumur', aman: true, kuat: 1, urut: ['diam16', 'diam16', 'kenalPetir', 'petirKejar', 'diam', 'kenalPapan', 'kenalPulang', 'diam'],
  radio: [[1, ['Pipit', 'Itu sumur tarik. Dilihat boleh. Dimasuki jangan.']], [9, ['Sena', 'Kalau lewat pinggirnya?']], [12, ['Pipit', 'Pinggirnya melempar kita. Gratis. Satu-satunya yang gratis di sini.']], [57, ['Pipit', 'Peluru yang luput juga muter dulu. Terus pulang ke kita.']]],
  kabar: [[0, 'Lingkaran putus-putus: sumurnya sebentar lagi muncul'], [8, 'Spasi di pinggir sumur: menghindar tanpa tenaga'], [17, 'Setelah meluncur, tembakan lebih sakit dan lebih hemat'], [25, 'Di tengah sumur tenagamu terkuras'], [34, 'Kena petir bikin kapalmu berat'], [44, 'Meluncur di pinggir sumur melepas satu berat']],
  rasa: () => ({ lapis: 2, marah: false }),
};

// ---------- Jali Gas Pol ----------
/** Tembakan yang sampai dengan sisa tenaga: cuma sebagian sakitnya. */
const lemah = (d: Laga, l: LawanKini, bagian: number) => { l.hp -= HARGA.rusakTembak * d.pengali.rusak * bagian * (d.celah ? HARGA.celah : 1); d.hitung.kena++; catat(d, 'kena'); return false; };
const jali: Babak = {
  ...dasar, id: 'jali', nama: 'Jali Gas Pol', tujuan: 'Susul dia, lalu jatuhkan', kuat: 1.5, bolehLewat: true, santai: [20, 60],
  lawan: [{ nama: 'Jali Gas Pol', gelar: 'Capek nomor dua', hp: 1800, r: 3.4, z: 58, gerak: gerakJali }],
  khas: balapan,
  saatTembakan: (d, l) => { luput!(d, l); if (!l || !jauhDariJali(d)) return true; return lemah(d, l, BALAP.sisa); },
  putusan: (d) => d.khas.putus === 1 ? 'jatuhkan' : d.khas.putus === 2 ? 'tahan' : null,
  meter: (d) => { const b = bidikan(d); if (b) return { nama: b.siap ? 'Tembak, atau tahan' : 'Jali tidak bisa lari', isi: b.sisa, warna: 'linear-gradient(#c4761c, #8a4a10)' }; const m = meterGravitasi(d, true); return { ...m, nama: `Jali ${Math.round(jarakJali(d))} m${jauhDariJali(d) ? ', kejauhan' : ''}. ${m.nama}` }; },
  rasa: (d) => ({ lapis: bidikan(d) ? 0 : 2 + +(d.fase > 0), marah: d.fase > 0 && !bidikan(d), gelap: !!bidikan(d) }),
  fase: [
    { kenal: ['kenalBerondong', 'kenalSalip'], acak: ['salipKiri', 'salipKanan', 'berondongTiga', 'berondongSalip'], tutup: 'kehabisan' },
    { kenal: ['kenalKnalpot'], acak: ['kiriKanan', 'atasBawah', 'knalpotDua', 'berondongKnalpot'], tutup: 'pulihJali' },
  ],
  ucap: {
    datang: [['Jali', 'Tiga, dua... ah, lu tahu caranya.'], ['Pipit', 'Meluncur di pinggir sumur, biar kesusul.']],
    marah: [['Jali', 'Oke. Nggak usah balapan. Sini aja sekalian.'], ['Pipit', 'Dia ngikutin gerakmu. Semua jeleknya juga.']], hampir: [['Jali', 'Mesin gue... nggak. Nggak apa-apa.']],
  },
};

// ---------- Stage ----------
const neon: Babak = {
  ...dasar, id: 'neon', nama: 'Jalan Layang Neon', tujuan: 'Lompat dari sumur ke sumur', kuat: 0.8, khas: taruhan,
  siapkan: (d) => { if (d.bekal.jejak === 'tahan') d.nyawa = 70; },
  urut: ['diam', 'petirDua', 'kenalPutus', 'papanDua', 'petirKejar', 'taruhan', 'putusPetir', 'papanPetir', 'petirPagar', 'diam', 'putusPapan', 'petirKejar', 'taruhan', 'petirPagar', 'papanDua', 'putusPetir', 'diam', 'putusBolak', 'taruhan', 'papanPetir', 'petirPagar', 'putusPapan', 'diam'],
  meter: (d) => { const m = meterGravitasi(d, jalurCepat(d)), g = gerbang(d); return g !== null ? { ...m, nama: `Taruhan: ${d.x < 0 ? 'jalur cepat' : 'jalur aman'}` } : jalurCepat(d) ? { ...m, nama: `Jalur cepat ${Math.ceil(d.khas.cepat! - d.ketuk)}. ${m.nama}` } : m; },
  rasa: (d) => ({ lapis: jalurCepat(d) ? 3 : 2, marah: jalurCepat(d) }),
  radio: [[1, ['Papan', 'SELAMAT DATANG. SEMUA ORANG MENANG DI SINI. SYARAT BERLAKU.']], [7, ['Pipit', 'Aku nggak suka kota yang nggak punya lantai.']], [66, ['Kala', '"Sena. Kalau ada yang ngasih semuanya, tanya siapa yang bayar."']], [73, ['Sena', 'Dia selalu ngomong gitu.']], [76, ['Pipit', 'Dia selalu benar juga.']], [150, ['Papan', 'KAPAL HILANG BULAN INI: NOL. YANG JATUH TIDAK DIHITUNG HILANG.']]],
  kabar: [[0, 'Jalan Layang Neon'], [7, 'Meluncur di tiga sumur berturut-turut menambah nyawa']],
};
const mata: Babak = {
  ...dasar, id: 'mata', nama: 'Mata Badai', tujuan: 'Bertahan di yang sunyi', kuat: 0.7, khas: mataBadai,
  urut: ['diam', 'diam', 'kenalPuing', 'puingKanan', 'kenalAngin', 'puingDua', 'mataTutup', 'diam', 'petirPuing', 'anginPuing', 'puingSilang', 'puingKanan', 'anginDua', 'mataTutup', 'petirPuing', 'puingDua', 'anginPuing', 'puingSilang', 'mataTutup', 'diam'],
  meter: (d) => { const m = meterGravitasi(d, !diMata(d)); return { ...m, nama: diMata(d) ? m.nama : `Di luar mata. ${m.nama}` }; },
  // Di dalam mata musiknya berhenti sungguhan, tinggal detaknya.
  rasa: (d) => { const r = { lapis: 3, marah: true, hening: diMata(d) && d.khas.sunyi !== undefined ? [d.khas.sunyi, 1e6] as const : undefined }; return r; },
  radio: [[1, ['Pipit', 'Di tengahnya sunyi. Sumurnya juga di tengah.']], [5, ['Pipit', 'Jadi jangan di tengah. Jangan di luar juga.']], [82, ['Kala', '"Di sini sunyi, ya. Aku suka berhenti di sini sebentar."']], [89, ['Sena', 'Pipit, itu rekaman kapan?']], [92, ['Pipit', 'Nggak ada tanggalnya.']]],
  kabar: [[0, 'Mata Badai'], [9, 'Di luar matanya, petir mengejarmu'], [17, 'Meluncur di pinggir sumur melebarkan matanya']],
};

// ---------- Io ----------
/** Berapa kali Io dilawan sejak halaman dibuka. Cuma untuk memilih dialog sesudahnya. */
const coba = { io: 0 };
const io: Babak = {
  ...dasar, id: 'io', nama: 'Io', tujuan: 'Mendekat ke palunya', kuat: 1.6, khas: lawanIo, saatTembakan: (d, l) => { luput!(d, l); return !l || sampaiKeIo(d) || lemah(d, l, BERAT_IO); },
  meter: (d) => { const m = meterGravitasi(d, true); return { ...m, nama: sampaiKeIo(d) ? 'Terdorong: tembakanmu sampai' : bisaMeluncur(d) ? 'Pinggir: spasi, lalu tembak' : `Tembakanmu jatuh. ${m.nama}` }; }, santai: [12, 17], siapkan: () => { coba.io++; },
  lawan: [{ nama: 'Io', gelar: 'Penjaga Jupiter', hp: 1500, r: 4.2, z: 46, gerak: gerakIo }],
  fase: [
    { kenal: ['kenalPalu', 'kenalGelombang', 'kenalBongkah'], acak: ['paluDua', 'paluGelombang', 'bongkahPalu', 'petirPalu'], tutup: 'paluMacet' },
    { kenal: ['kenalRetak', 'kenalRuntuh', 'kenalHantam'], acak: ['pulauHantam', 'pulauBongkah', 'runtuhKanan', 'runtuhKiri'], tutup: 'tarikNapas' },
  ],
  rasa: (d) => ({ lapis: 2 + +(d.fase > 0), marah: d.fase > 0 }),
  ucap: {
    datang: [['Io', 'Jangan lari. Yang lari jatuh.'], ['Pipit', 'Palunya nyedot. Kali ini yang aman justru dekat dia.']],
    marah: [['Io', 'Kalau begitu, tidak ada jalan. Untuk siapa pun.'], ['Pipit', 'Jalannya pecah. Nyeberang cuma bisa sambil menghindar.']],
    hampir: [['Io', 'Aku belum tidur sejak lampunya mati. Jangan sekarang.']],
  },
};

// ---------- Setelah suaranya dicabut ----------
const sunyi: Babak = {
  ...dasar, id: 'sunyi', nama: 'Terbang Pulang', tujuan: 'Terbang', lagu: 'jupiterSunyi', aman: true, kuat: 1, urut: ['diam16', 'petirDua', 'petirKejar', 'diam16'], meter: () => null,
  kabar: [], radio: [[5, ['Sena', 'Jalannya sepi, ya.']], [16, ['Sena', 'Tadi harusnya kamu bilang "awas".']], [33, ['Sena', '...Pipit?']]], rasa: () => ({ lapis: 2, marah: false }),
};

// ---------- Bot ----------
/** Bot menghargai pinggir sumur, menjauhi intinya, dan tetap di mata badai. */
export const buatNilai = (pakaiSumur: boolean) => (d: Laga, x: number, y: number): number => {
  let n = 0; const b = berat(d);
  if (pakaiSumur) for (const s of sumur(d)) { const r = Math.hypot(x - s.x, y - s.y); if (r < s.inti + 0.6) n += 14; else if (r < s.pinggir && s.kuat > 0) n -= 2 + b * 3; }
  if (d.babak.id === 'mata') n += Math.max(0, Math.hypot(x, y) - jariMata(d) + 1) * 5;
  if (pakaiSumur && (d.babak.id === 'jali' && jauhDariJali(d) || d.babak.id === 'io' && !terdorong(d) || d.khas.ditagih)) for (const s of sumur(d)) if (Math.hypot(x - s.x, y - s.y) < s.pinggir) n -= 6;
  return n;
};
const nilai = buatNilai(true);
/** Bot jago meluncur begitu bisa, menyeberangi retakan sambil menghindar, dan selalu menahan tembakan terakhir. Bot santai jarang memakai sumurnya. */
export const buatAkal = (pakaiSumur: boolean) => (d: Laga, m: Masukan, profil: 'santai' | 'jago'): Masukan => {
  if (bidikan(d)) return { ...m, tembak: false };
  const jago = profil === 'jago', gawat = d.serangan.some((s) => s.tampil && s.t - d.ketuk < (s.id === 'palu' || s.id === 'runtuh' ? 3.5 : 1.2) && d.ketuk < s.t + s.def.lama), l = lawanTerdekat(d), giliran = jago || Math.floor(d.ketuk) % 4 === 0;
  // Perintah bot sampai terlambat, jadi garis retakannya dilihat lebih jauh.
  const semua = d.serangan.filter((s) => s.id === 'retakTegak' && s.tampil && s.t - d.ketuk < 1.2 && d.ketuk < s.t + s.def.lama - 0.4), retak = semua.find((s) => Math.abs(s.x - d.x) < (jago ? 6.4 : 5));
  /** Menghindar membawa kapal sejauh ini. Jangan sampai berhenti di retakan lain. */
  const lompat = (x: number): Masukan | null => d.jedaHindar <= 0 && d.tenaga > hargaHindar(d) + 10 && !semua.some((s) => Math.abs(s.x - Math.max(-BATAS.x, Math.min(BATAS.x, d.x + x * 13.5))) < 2) ? { ...m, hindar: true, x, y: 0 } : null;
  if (retak && d.hindar <= 0 && (jago || retak.no % 3 > 0)) {
    const jarak = retak.x - d.x, menuju = jarak * m.x > 0, l1 = menuju && giliran && d.lawan[0]!.hp > 0 ? lompat(m.x) : null; if (l1) return l1;
    if (Math.abs(jarak) < 3.4) return { ...m, x: jarak > 0 ? -1 : 1 }; if (menuju) return { ...m, x: 0 };
  }
  if (pakaiSumur && bisaMeluncur(d) && (berat(d) > 0 || !!l || !!d.khas.luncurKapan) && !gawat && giliran) { const x = m.x || (d.x > 0 ? -1 : 1), l2 = lompat(x) ?? lompat(-x); if (l2) return l2; }
  return zona(d) === 'dalam' && jago ? { ...m, tembak: false } : m;
};
const akal = buatAkal(true);

const suara = (dasar: number, rongga: number, rentang: number, kuat = 0.7) => ({ bunyi: 'mulut', rongga, dasar, rentang, lama: 0.06, tiap: 2, kuat }) as const;
const K = { x: 'kamu', y: 'kamu' } as const;
export const JUPITER: DefPlanet = {
  id: 'jupiter', nama: 'Jupiter', rasa: 'Kota yang selalu menang', lagu: { jupiter: BADAI, jupiterSunyi: TANPA_LONCENG }, kapal: { laju: 1, perisai: 0 }, nilai, akal,
  tokoh: {
    Io: { panggilan: 'Io, Penjaga Jupiter', warna: '#ffab6b', tempo: 54, suara: suara(40, 0.78, 3, 0.8) },
    Papan: { panggilan: 'Papan Iklan', warna: '#ff8ad0', tempo: 26, suara: { bunyi: 'bip', dasar: 62, rentang: 2, lama: 0.05, tiap: 3, kuat: 0.5 } },
  },
  sebab: { tertelan: { nama: 'Sumur Tarik', kiat: 'Tenagamu habis di tengah sumur. Keluar ke pinggirnya sebelum terkuras.' } },
  serangan: {
    petir: { nama: 'Petir', kiat: 'Geser sebelum menyambar. Kena petir bikin berat, dan pinggir sumur melepasnya.', bentuk: 'jalur', aba: 3, lama: 0.4, r: 2.8, rusak: 16 },
    papan: { nama: 'Papan Iklan Jatuh', kiat: 'Tembak sampai pecah, atau lewat di sampingnya.', bentuk: 'lingkaran', aba: 4.5, lama: 0.3, r: 3.6, rusak: 20, hp: 32 },
    putus: { nama: 'Jalan Putus', kiat: 'Naik. Separuh bawahnya runtuh.', bentuk: 'sisi', aba: 4, lama: 1, r: 0, rusak: 22 },
    pulang: { nama: 'Pelurumu Sendiri', kiat: 'Tembakan yang luput berputar lalu kembali. Pindah, atau pancing ke lawanmu.', bentuk: 'lingkaran', aba: 3, lama: 0.4, r: 3, rusak: 14 },
    puing: { nama: 'Puing Berputar', kiat: 'Tunggu lewat, lalu masuk ke belakangnya.', bentuk: 'lingkaran', aba: 4, lama: 5, r: 2.6, rusak: 18 },
    angin: { nama: 'Dinding Angin', kiat: 'Naik atau turun dari garisnya.', bentuk: 'baris', aba: 3.5, lama: 0.6, r: 2.8, rusak: 18 },
    berondong: { nama: 'Berondongan Jali', kiat: 'Pindah setelah dia berhenti membidik. Dekat sumur, pelurunya ikut membelok.', bentuk: 'lingkaran', aba: 2.5, lama: 0.3, r: 3.2, rusak: 16 },
    salip: { nama: 'Salipan Jali', kiat: 'Dengarkan peringatannya. Dia selalu benar.', bentuk: 'sisi', aba: 3, lama: 0.7, r: 0, rusak: 24 },
    knalpot: { nama: 'Semburan Knalpot', kiat: 'Jangan tepat di belakangnya. Geser ke samping.', bentuk: 'jalur', aba: 3, lama: 0.6, r: 3, rusak: 20 },
    palu: { nama: 'Palu Io', kiat: 'Masuk ke lingkaran hijau di dekatnya. Yang jauh yang kena.', bentuk: 'cincin', aba: 4.5, lama: 0.6, r: 6.4, rusak: 28 },
    gelombang: { nama: 'Gelombang Palu', kiat: 'Naik atau turun dari garisnya.', bentuk: 'baris', aba: 2.5, lama: 0.4, r: 2.8, rusak: 20 },
    bongkah: { nama: 'Bongkah Kota', kiat: 'Tembak sampai pecah, atau pancing ke dalam sumur supaya kembali ke Io.', bentuk: 'lingkaran', aba: 4, lama: 0.3, r: 3.6, rusak: 24, hp: 48, kunci: 1.5 },
    retakTegak: { nama: 'Retakan', kiat: 'Menghindar sambil menyeberang. Dekat sumur, gratis.', bentuk: 'jalur', aba: 4, lama: 5, r: 1.1, rusak: 18 },
    runtuh: { nama: 'Pulau Runtuh', kiat: 'Pindah ke pulau tempat Io berdiri. Cuma itu yang tidak jatuh.', bentuk: 'lindung', aba: 4.5, lama: 0.8, r: 4.2, rusak: 28 },
    hantam: { nama: 'Hantaman Io', kiat: 'Pindah ke ujung lain pulaumu, atau menyeberang sambil menghindar.', bentuk: 'lingkaran', aba: 3, lama: 0.4, r: 3.4, rusak: 24 },
  },
  kalimat: {
    diam: { nama: 'Sunyi', panjang: 6, isi: [] }, diam16: { nama: 'Sunyi', panjang: 16, isi: [] }, taruhan: { nama: 'Taruhan', panjang: 8, isi: [], ucap: [[0, ['Papan', 'TARUHAN. KIRI: CEPAT, BERBAHAYA, BERHADIAH. KANAN: AMAN.']]] },
    kenalPetir: { nama: 'Petir', isi: [['petir', 5, { x: 'kamu' }]] }, kenalPapan: { nama: 'Papan Jatuh', isi: [['papan', 5, { x: 0, y: 0 }]] }, kenalPulang: { nama: 'Pulang', isi: [['pulang', 5, K]] }, kenalPutus: { nama: 'Jalan Putus', isi: [['putus', 5, { sisi: 'bawah', y: 0 }]] },
    petirDua: { nama: 'Dua Petir', isi: [['petir', 3, { x: 'kamu' }], ['petir', 6, { x: 'kamu' }]] }, petirKejar: { nama: 'Petir Mengejar', isi: [['petir', 3, { x: 'kamu' }], ['petir', 5, { x: 'kamu' }], ['petir', 7, { x: 'kamu' }]] },
    petirPagar: { nama: 'Pagar Petir', isi: [['petir', 3.5, { x: -11 }], ['petir', 3.5, { x: 0 }], ['petir', 3.5, { x: 11 }], ['petir', 6.5, { x: -5.5 }], ['petir', 6.5, { x: 5.5 }]] },
    papanDua: { nama: 'Papan Jatuh', isi: [['papan', 5, { x: -6, y: 2 }], ['papan', 5, { x: 6, y: 2 }], ['papan', 7, { x: 0, y: -3 }]] },
    papanPetir: { nama: 'Papan dan Petir', isi: [['papan', 4.5, { x: -8, y: 3 }], ['papan', 4.5, { x: 8, y: 3 }], ['petir', 7, { x: 'kamu' }]] },
    putusPetir: { nama: 'Jalan Putus', isi: [['putus', 4, { sisi: 'bawah', y: 0 }], ['petir', 7, { x: 'kamu' }]] }, putusPapan: { nama: 'Jalan Putus', panjang: 10, isi: [['putus', 4, { sisi: 'bawah', y: 0 }], ['papan', 6.5, { x: 0, y: 5 }], ['petir', 9, { x: 'kamu' }]] },
    putusBolak: { nama: 'Jalan Naik Turun', panjang: 12, isi: [['putus', 4, { sisi: 'bawah', y: -1 }], ['putus', 8, { sisi: 'atas', y: 1 }], ['petir', 11, { x: 'kamu' }]] },
    kenalPuing: { nama: 'Puing', panjang: 10, isi: [['puing', 4.5, { x: -14, y: 4, geser: 5.5 }]] }, puingKanan: { nama: 'Puing', panjang: 10, isi: [['puing', 4.5, { x: 14, y: -4, geser: -5.5 }]] }, kenalAngin: { nama: 'Angin', isi: [['angin', 4, { y: 0 }]] },
    puingDua: { nama: 'Puing Berlawanan', panjang: 10, isi: [['puing', 4.5, { x: -14, y: 4.5, geser: 5.5 }], ['puing', 4.5, { x: 14, y: -4.5, geser: -5.5 }]] },
    puingSilang: { nama: 'Puing Beriring', panjang: 12, isi: [['puing', 4.5, { x: -14, y: 4, geser: 5.5 }], ['puing', 6.5, { x: -14, y: -4, geser: 5.5 }]] },
    petirPuing: { nama: 'Petir Masuk', panjang: 10, isi: [['petir', 4, { x: 4 }], ['puing', 4.5, { x: -14, y: -4, geser: 5.5 }], ['petir', 7, { x: -4 }]] },
    anginPuing: { nama: 'Angin dan Puing', panjang: 12, isi: [['angin', 4, { y: 4 }], ['puing', 6.5, { x: 14, y: 4, geser: -5.5 }], ['angin', 8, { y: -5 }]] }, anginDua: { nama: 'Dinding Angin', isi: [['angin', 4, { y: 4.5 }], ['angin', 7, { y: -4.5 }]] },
    mataTutup: { nama: 'Mata Menutup', panjang: 12, isi: [], ucap: [[0, ['Pipit', 'Matanya merem. Dua ketukan lagi. Siap-siap di luar.']]] },
    kenalBerondong: { nama: 'Berondongan', isi: [['berondong', 5, K]] }, kenalSalip: { nama: 'Menyalip Kiri', isi: [['salip', 5.5, { sisi: 'kiri', x: 0 }]], ucap: [[1, ['Jali', 'Kiri, awas. ...Sial. Kebiasaan.']]] },
    salipKiri: { nama: 'Menyalip Kiri', isi: [['salip', 4.5, { sisi: 'kiri', x: 2 }], ['berondong', 7, K]], ucap: [[0, ['Jali', 'Kiri gue!']]] }, salipKanan: { nama: 'Menyalip Kanan', isi: [['salip', 4.5, { sisi: 'kanan', x: -2 }], ['berondong', 7, K]], ucap: [[0, ['Jali', 'Kanan, Sen. Kanan!']]] },
    berondongTiga: { nama: 'Berondongan', isi: [['berondong', 3, K], ['berondong', 5, K], ['berondong', 7, K]] },
    berondongSalip: { nama: 'Pancing lalu Salip', isi: [['berondong', 3, K], ['salip', 6.5, { sisi: 'kiri', x: -1 }]], ucap: [[2, ['Jali', 'Abis ini kiri. ...Ngapain gue bilang.']]] },
    kehabisan: { nama: 'Kehabisan Tenaga', celah: 'Jali oleng!', isi: [] },
    kenalKnalpot: { nama: 'Semburan Knalpot', isi: [['knalpot', 5, { x: 'kamu' }]], ucap: [[1, ['Jali', 'Jangan di belakang gue. Panas.']]] },
    kiriKanan: { nama: 'Kiri Kanan', panjang: 10, isi: [['salip', 4.5, { sisi: 'kiri', x: 0 }], ['salip', 8, { sisi: 'kanan', x: 0 }]], ucap: [[0, ['Jali', 'Kiri, terus kanan!']]] },
    atasBawah: { nama: 'Atas Bawah', panjang: 10, isi: [['salip', 4.5, { sisi: 'atas', y: 0 }], ['salip', 8, { sisi: 'bawah', y: 0 }]], ucap: [[0, ['Jali', 'Atas dulu, baru bawah!']]] },
    knalpotDua: { nama: 'Semburan Knalpot', isi: [['knalpot', 3, { x: 'kamu' }], ['berondong', 5, K], ['knalpot', 7, { x: 'kamu' }]] }, berondongKnalpot: { nama: 'Semua Dikeluarin', isi: [['berondong', 3, K], ['berondong', 4.5, K], ['knalpot', 7, { x: 'kamu' }]] },
    pulihJali: { nama: 'Sel Pulih Jali', celah: 'Dia memulihkan diri!', isi: [] },
    kenalPalu: { nama: 'Palu', isi: [['palu', 6, { x: 0, y: 0 }]], ucap: [[0, ['Io', 'Ke sini. Di sini tidak ada yang jatuh.']]] }, kenalGelombang: { nama: 'Gelombang', isi: [['gelombang', 4, { y: 0 }]] }, kenalBongkah: { nama: 'Bongkah Kota', isi: [['bongkah', 5, K]] },
    paluDua: { nama: 'Dua Pukulan', panjang: 12, isi: [['palu', 5, { x: -7, y: 1 }], ['palu', 10, { x: 7, y: -1 }]] }, paluGelombang: { nama: 'Pukul dan Guncang', panjang: 10, isi: [['palu', 5, { x: 7, y: 0 }], ['gelombang', 8.5, { y: 'kamu' }]] },
    bongkahPalu: { nama: 'Lempar lalu Pukul', panjang: 12, isi: [['bongkah', 4, K], ['bongkah', 6, K], ['palu', 10.5, { x: -6, y: -1 }]] }, petirPalu: { nama: 'Badai di Palunya', panjang: 11, isi: [['petir', 3, { x: 'kamu' }], ['petir', 5, { x: 'kamu' }], ['palu', 9.5, { x: 0, y: 2 }]] },
    paluMacet: { nama: 'Palu Tersangkut', celah: 'Palunya tersangkut!', isi: [] },
    kenalRetak: { nama: 'Arena Pecah', panjang: 10, isi: [['retakTegak', 5, { x: -7.5 }]] }, kenalHantam: { nama: 'Hantaman', isi: [['hantam', 5, K]] },
    pulauHantam: { nama: 'Pulau Kecil', panjang: 11, isi: [['retakTegak', 5, { x: -7.5 }], ['retakTegak', 5, { x: 7.5 }], ['hantam', 7, K], ['hantam', 9, K]] },
    pulauBongkah: { nama: 'Pulau Tertimpa', panjang: 11, isi: [['retakTegak', 5, { x: 7.5 }], ['retakTegak', 5, { x: -7.5 }], ['bongkah', 7.5, K], ['petir', 9.5, { x: 'kamu' }]] },
    kenalRuntuh: { nama: 'Pulau Runtuh', isi: [['runtuh', 5.5, { x: 0 }]], ucap: [[0, ['Io', 'Satu pulau cukup. Berdiri di sini.']]] },
    runtuhKanan: { nama: 'Tinggal Satu Pulau', panjang: 12, isi: [['runtuh', 5, { x: 11 }], ['hantam', 8, K], ['hantam', 10, K]] }, runtuhKiri: { nama: 'Tinggal Satu Pulau', panjang: 12, isi: [['runtuh', 5, { x: -11 }], ['hantam', 8, K], ['gelombang', 10.5, { y: 'kamu' }]] },
    tarikNapas: { nama: 'Menarik Napas', celah: 'Io kehabisan napas!', isi: [] },
  },
  alur: [
    { jenis: 'cerita', baris: [
      ['', 'Jupiter tidak punya tanah. Cuma badai, dan kota judi yang digantung di pinggirnya.'], ['Elang', 'Kamu sudah jauh, Nak. Dewan mau memberimu semuanya. Senjata. Nama. Jalan pulang.'], ['Sena', 'Syaratnya?'], ['Elang', 'Nyalakan saja Suarnya. Mesin barunya sudah kami pasang. Kapalnya suka?'],
      ['Pipit', 'Mesinnya bukan punyaku. Nembaknya sakit, makannya banyak.'], ['Pipit', 'Nggak ada yang nanya aku, sih.'], ['Kala', '"Yang terlalu besar jangan dilihat tengahnya. Lihat pinggirnya."'],
    ] },
    { jenis: 'main', babak: pinggir },
    { jenis: 'cerita', baris: [['', 'Di ujung jalan layang, kapal biru muda menunggu. Catnya baru. Lambangnya lambang Dewan.'], ['Jali', 'Telat, Sen. Kayak biasa.'], ['Sena', 'Itu seragam siapa?'], ['Jali', 'Seragam yang menang. Gue capek nomor dua terus.'], ['Pipit', 'Kamu yang dulu ngasih tahu belokan bahaya.'], ['Jali', 'Itu dulu. Yang duluan sampai Suar, namanya ditulis. Cuma ada satu papan.']] },
    { jenis: 'cerita', syarat: { jika: (j) => j.mars === 'tolong' }, baris: [['Jali', 'Lu pernah narik gue dari debu Mars. Gue ingat.'], ['Jali', 'Makanya gue nggak minta maaf. Nanti gue malah belok.']] },
    { jenis: 'cerita', syarat: { jika: (j) => j.mars === 'kejar' }, baris: [['Jali', 'Di Mars lu lewat doang. Nggak apa-apa.'], ['Jali', 'Sekarang gue yang lewat.']] },
    { jenis: 'main', babak: jali },
    { jenis: 'pilih', tanya: 'Mesin Jali mati. Dia tepat di tengah bidikanmu.', opsi: [
      { id: 'tahan', nama: 'Tahan tembakan', risiko: 'Dia masih bisa menembak sekali. Bagian berikutnya dimulai dengan nyawa 70.', akibat: [['Jali', '...Bego.'], ['', 'Jali menembak sekali lagi. Sayap Pipit robek. Lalu kapal biru itu turun pelan, ke arah lampu, bukan ke jurang.'], ['Pipit', 'Sakit. Tapi jangan minta maaf.']] },
      { id: 'jatuhkan', nama: 'Jatuhkan', risiko: 'Dewan menyimpan cara terbangnya, dan bisa memakainya.', akibat: [['', 'Kapal biru itu berputar sekali, lalu masuk awan. Tidak ada bunyi jatuh. Di sini tidak ada dasarnya.'], ['Elang', 'Rekaman terbangnya sudah kami simpan, Nak. Sayang kalau terbuang.'], ['Pipit', 'Tadi dia sempat teriak "kanan". Itu buat kamu.']] },
    ] },
    { jenis: 'cerita', syarat: { menang: 'jali' }, baris: [['', 'Sirip ekor Jali tersangkut di pagar jalan. Sena memasangnya di Pipit.'], ['Pipit', 'Pas. Beratku sekarang paling banyak dua tumpuk.'], ['Sena', 'Pinjam dulu. Nanti kita balikin.']] },
    { jenis: 'cerita', baris: [['', 'Jalan layangnya menyala sampai ke ufuk. Di bawahnya, kapal-kapal jatuh pelan dan tidak pernah sampai.'], ['Sena', 'Mereka jatuh sejak kapan?'], ['Pipit', 'Yang itu catnya model sepuluh tahun lalu.']] },
    { jenis: 'main', babak: neon },
    { jenis: 'cerita', baris: [['', 'Lampu kota habis. Di depan ada dinding awan setinggi langit, dan satu lubang di tengahnya.'], ['Sena', 'Suarnya di balik itu. Kita hampir sampai.'], ['Pipit', 'Sena. Kalau yang ini nggak kita nyalakan, gimana?'], ['Sena', 'Nanti ngobrolnya.']] },
    { jenis: 'main', babak: mata },
    { jenis: 'cerita', baris: [['', 'Penjaga Jupiter berdiri di depan Suar yang padam. Palunya lebih besar dari kapal. Matanya merah karena kurang tidur.'], ['Io', 'Laron hinggap di kotaku tiga malam. Pagi keempat, tinggal aku.'], ['Io', 'Kalau lampu itu menyala, aku bisa tidur. Ada yang memintaku menjaganya tetap padam. Jadi aku berjaga.'], ['Sena', 'Aku cuma mau lewat. Aku mencari kakakku.'], ['Io', 'Kamu mencari satu orang. Aku menjaga sisanya. Siapa di antara kita yang egois?']] },
    { jenis: 'main', babak: io },
    { jenis: 'cerita', syarat: { jika: () => coba.io <= 1 }, baris: [['Io', 'Sekali. Kamu cuma butuh sekali.'], ['Io', 'Sebelas bulan aku melatih pukulan itu. Untuk siapa, ya.'], ['Sena', 'Aku nggak bangga.'], ['Io', 'Bagus. Yang bangga biasanya balik lagi.']] },
    { jenis: 'cerita', syarat: { jika: () => coba.io > 1 }, baris: [['Io', 'Kamu jatuh. Kamu datang lagi. Aku menghitungnya.'], ['Sena', 'Aku juga.'], ['Io', 'Pahlawan tidak begitu. Pahlawan jatuh sekali, lalu dibuatkan lagu.']] },
    { jenis: 'cerita', baris: [['', 'Io duduk. Dalam sepuluh detik dia sudah tidur, masih memegang palunya.'], ['Elang', 'Bagus. Sekarang nyalakan, Nak.'], ['Pipit', 'Jangan. Yang ini jangan.'], ['Sena', 'Kenapa?'], ['Pipit', 'Aku nggak tahu. Tiap Suar nyala, ada yang sakit di badanku. Bukan mesinnya.'], ['Elang', 'Kapal tua memang suka begitu. Selama dia menolak, Suarnya tidak mau menyala. Suaranya bisa dilepas.'], ['Pipit', 'Sena. Aku belum pernah minta tolong, kan? Sekarang aku minta tolong.'], ['Sena', 'Tinggal tiga Suar lagi, Pipit. Kala di depan sana.'], ['Pipit', 'Aku tahu. Aku cuma m']] },
    { jenis: 'cerita', baris: [['', 'Cabut suara kapal. Di layarnya cuma ada satu tombol.']] },
    { jenis: 'cerita', baris: [['', 'Suar Jupiter menyala. Terangnya sampai ke dasar yang tidak ada.'], ['Elang', 'Namamu sudah kami tulis lagi, Nak. Kapalnya masih utuh?'], ['Sena', 'Masih.'], ['Elang', 'Bagus. Pulanglah. Mereka menunggumu.']] },
    { jenis: 'main', babak: sunyi },
    { jenis: 'cerita', baris: [['', 'Malam itu Sena menaruh satu roti di dasbor, seperti biasa. Paginya rotinya masih utuh.'], ['Dara', 'Kak Sena, sekarang mereka di atas ru'], ['', 'Radio Dara berhenti di situ.']] },
  ],
};
