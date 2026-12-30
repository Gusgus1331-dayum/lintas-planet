// Bumi Padam: menyesal. Rumahnya masih ada, tapi tidak ada yang membukakan pintu.
import type { Masukan } from '../../src/aturan/simulasi.ts';
import { DT } from '../../src/aturan/tetap.ts';
import { HARGA, catat, lawanTerdekat, pukulLawan, ucap } from '../inti/laga.ts';
import type { Laga } from '../inti/laga.ts';
import type { Babak, DefPlanet, Kata } from '../inti/tipe.ts';
import { PULANG } from './lagu.ts';
import { LAMPU, TIDUR, dipancing, hinggap, kawananTidur, kejar, kotaNyala, lampu, lampuNyala, menempel, merabaraba, meterLampu, nyalakanTiang, rasaLampu } from './lampu.ts';
import { GERHANA, gerakKelompok, gerakPurnama, incarCahaya, khasGerhana, longgar, saatTerjang, tembakGerhana } from './purnama.ts';
import { DORONG, LAMPION, belokan } from './rute.ts';

const dasar = { lagu: 'pulang', khas: lampu, meter: meterLampu, rasa: rasaLampu, saatPecah: nyalakanTiang } as const satisfies Partial<Babak>;

const pulang: Babak = {
  ...dasar, id: 'pulang', nama: 'Tanpa Lampu', tujuan: 'Kenali lampumu', aman: true, kuat: 1, urut: ['sunyi16', 'kenalLaron', 'laronDua', 'sunyi', 'kenalTiang', 'laronTiang', 'kenalSayap', 'sunyi'],
  radio: [[1, ['Sena', 'Halo, Dermaga? Ini Sena. Lampu landasannya tolong dinyalain.']], [9, ['Sena', 'Halo?']], [30, ['Sena', 'Pipit, kok sepi, ya. ...Oh. Iya.']], [52, ['Sena', 'Itu bukan awan. Itu sayap.']]],
  kabar: [[0, 'Lampu nyala: tembakan kuat, kawanan mendekat'], [6, 'Q: matikan lampu. Kawanan kehilangan jejak'], [11, 'Gelap: tembakanmu cuma separuh kuat'], [26, 'Laron hinggap? Lampu mati dua ketukan'], [38, 'Tembak tiang lampu. Kawanan pindah ke situ'], [50, 'Jangan gelap terus. Pipit menyerempet yang tidak terlihat']],
};

// ---------- Regu Upacara ----------
const REGU = { /** Bagian tembakan yang masuk selama barisannya rapi. */ rapi: 0.25, /** Ketukan bubar, dan nyawa yang hilang, saat kawanan sampai. */ bubar: 5, kerubut: 90, langkah: 3.2 };
export const reguBubar = (d: Laga) => d.ketuk < (d.khas.bubar ?? -99);
/** Kawanan yang terpancing lampu Pipit salah alamat: pita dan lampu upacaranya lebih banyak. */
function kerubuti(d: Laga): boolean {
  if (reguBubar(d)) return true;
  d.khas.bubar = d.ketuk + REGU.bubar; d.khas.kaliBubar = (d.khas.kaliBubar ?? 0) + 1; pukulLawan(d, d.lawan[0]!, REGU.kerubut); kejar(d, 'laron');
  ucap(d, ['Pembawa Acara', d.khas.kaliBubar % 2 ? 'Mohon hewan peliharaan dititipkan di luar!' : 'Susunan acaranya dimakan! Dimakan!']); return true;
}
const upacara: Babak = {
  ...dasar, id: 'upacara', nama: 'Regu Upacara', tujuan: 'Tetap di barisan, tunggu kacau', kuat: 2.6, bolehLewat: true, santai: [20, 60],
  lawan: [{ nama: 'Regu Upacara', gelar: 'Menyambut pahlawan', hp: 900, r: 4.2, z: 44, gerak: (d, l) => { // melangkah tepat tiap ketukan, seperti latihan
    const k = Math.floor(d.ketuk), n = ((k % 8) + 8) % 8, ke = (i: number) => (i < 4 ? i : 8 - i) * REGU.langkah - 6.4, f = Math.min(1, (d.ketuk - k) * 4); l.x = d.celah ? l.x : ke(n) + (ke((n + 1) % 8) - ke(n)) * f; l.y = 3 + (d.celah ? Math.sin(d.ketuk * 5) * 0.5 : 0);
  } }],
  khas: (d, m) => {
    const k = d.khas; lampu(d, m, kerubuti); if (reguBubar(d)) { d.celah = 'Barisannya bubar dikerubungi laron!'; k.selesai = 0; return; }
    // Begitu barisannya rapi lagi, kawanannya mencari cahaya lain. Yang lampunya masih menyala dihinggapi semuanya sekaligus.
    if (k.selesai === 0) { k.selesai = 1; if (lampuNyala(d)) for (let i = 0; i < LAMPU.tempel.maks; i++) hinggap(d); }
  },
  saatTembakan: (d, l) => { if (!l || d.celah) return true; d.hitung.kena++; l.hp -= HARGA.rusakTembak * d.pengali.rusak * REGU.rapi; catat(d, 'kena'); return false; },
  fase: [
    { kenal: ['kenalFormasi', 'kenalKonfeti', 'kenalHormat'], acak: ['majuJalan', 'langkahTegap', 'konfetiBaris'], tutup: 'salahLangkah' },
    { acak: ['balikKanan', 'hormatGanda', 'acaraBebas'], tutup: 'berebutMik' },
  ],
  ucap: {
    datang: [['Pembawa Acara', 'Hadirin dimohon berdiri. Hadirin... ya sudah.'], ['Sena', 'Ikut barisannya dulu. Lingkaran hijau itu tempat kita.']],
    marah: [['Pembawa Acara', 'Kita lanjut ke acara bebas! Tertib!']], hampir: [['Pembawa Acara', 'Penutup! Langsung ke penutup!']], kalah: [['Pembawa Acara', 'Acara selesai lebih cepat. Itu belum pernah terjadi.']],
  },
};

// ---------- Stage ----------
const sayap: Babak = {
  ...dasar, id: 'sayap', nama: 'Langit Sayap', tujuan: 'Lewati kawanan yang tidur', kuat: 0.8,
  urut: ['sunyi', 'kenalPuing', 'puingPagar', 'kenalTulang', 'sayapDua', 'tidurSayap', 'tidurPuing', 'tidurSayapBalik', 'puingPagar', 'tiangPuing', 'laronDua', 'sayapTulang', 'tidurTulang', 'tidurSayap', 'tidurPuing', 'puingRapat', 'tiangPuing', 'lorong', 'tulangKejar', 'puingPagar', 'tidurLorong', 'tidurTulang', 'puingRapat', 'lorong', 'sunyi'],
  radio: [[1, ['Sena', 'Itu Stasiun Merpati. Patah dua.']], [46, ['Sena', 'Mereka tidur. Jangan dibangunin.']], [92, ['Elang', 'Nak, jangan dekati kotanya. Regu kami sedang bekerja di sana.']], [99, ['Sena', 'Kerja apa? Orang-orangnya mana?']], [106, ['Elang', 'Nanti saya jelaskan. Kapalnya tidak rusak, kan?']], [160, ['Sena', 'Pit, kamu pasti udah punya komentar.']], [168, ['Sena', '...Aku juga nggak mau denger diriku sendiri.']]],
  kabar: [[0, 'Langit Sayap'], [44, 'Kawanan tidur. Lampu membangunkan mereka'], [68, 'Lewat. Lampu boleh nyala lagi'], [104, 'Kawanan tidur'], [128, 'Lewat. Lampu boleh nyala lagi'], [178, 'Kawanan tidur. Cari lorongnya'], [198, 'Lewat. Lampu boleh nyala lagi']],
};
/** Ucapan yang cuma keluar kalau warganya dipandu, atau kalau tidak. */
const DI_JALAN: Readonly<Record<string, readonly (readonly [number, Kata])[]>> = {
  nyalakan: [[14, ['Dara', 'Rombongan pertama jalan. Jangan berhenti.']], [100, ['Dara', 'Neneknya jatuh. ...Udah. Udah bangun.']], [172, ['Dara', 'Tinggal sedikit. Kak, belakangmu.']]],
  gelap: [[14, ['Sena', 'Dara? Kedengeran?']], [100, ['Pipit', 'Dia denger. Dia cuma nggak jawab.']], [172, ['Sena', 'Jendelanya nggak ada yang nyala.']]],
};
const festival: Babak = {
  ...dasar, id: 'festival', nama: 'Jalan Festival', tujuan: 'Ingat jalannya', kuat: 0.8,
  urut: ['sunyi12', 'kenalKabel', 'kenalAtap', 'kenalGapura', 'kabelAtap', 'lampionDua', 'kabelBeruntun', 'lampionTiga', 'tiangJejer', 'lampionEmpat', 'atapKejar', 'lampionLima', 'lampionEnam', 'menaraRapat', 'kabelAtap', 'tiangLaron', 'menaraRapatBalik', 'pulangEnam'],
  khas: (d, m) => {
    lampu(d, m); const [bx, by] = belokan(d.ketuk); d.dorong.x -= bx * DORONG.x; d.dorong.y -= by * DORONG.y;
    const kata = DI_JALAN[d.bekal.jejak ?? '']?.[d.khas.kata ?? 0]; if (kata && d.ketuk >= kata[0]) { d.khas.kata = (d.khas.kata ?? 0) + 1; ucap(d, kata[1]); }
  },
  radio: [[2, ['Pipit', 'Kanan, terus kiri. Aku masih hafal.']], [38, ['Pipit', 'Sini Pak Mirza dulu melambai. Kopinya tumpah.']], [62, ['Pipit', 'Lampion berikutnya kanan atas. Yang jualan satelit.']], [86, ['Sena', 'Terus kiri bawah. Anak-anak rebutan surat.']], [110, ['Pipit', 'Kanan jauh. Nenek yang manggil kamu Kala.']], [134, ['Sena', 'Kiri atas. Martabak.']], [146, ['Pipit', 'Terakhir di tengah. Dara lompat-lompat di atap itu.']], [206, ['Sena', 'Aku hafal semuanya, Pit. Semuanya.']]],
  kabar: [[0, 'Jalan Festival'], [37, 'Berlindung di tempat lampion dulu digantung']],
};

// ---------- Purnama Gerhana ----------
const gerhana: Babak = {
  ...dasar, id: 'gerhana', nama: 'Purnama Gerhana', tujuan: 'Tembak kawanannya, jangan dia', kuat: 1.17, santai: [17, 20],
  lawan: [{ nama: 'Purnama Gerhana', gelar: 'Tertutup kawanan', hp: 1500, r: 4.4, z: GERHANA.z, gerak: gerakPurnama }, ...[1, 2, 3].map(() => ({ nama: 'Kawanan', gelar: '', hp: 1, r: GERHANA.rKelompok, z: GERHANA.z - GERHANA.depan, alat: true, gerak: gerakKelompok }))],
  khas: khasGerhana, saatTembakan: tembakGerhana, incar: incarCahaya, saatMendarat: saatTerjang,
  fase: [
    { kenal: ['kenalCincin', 'kenalPasang', 'kenalBayang', 'kenalJerit'], acak: ['waltz', 'pasangNaik', 'cincinBulan', 'pasangCincin'], tutup: 'nahanDiri' },
    { kenal: ['kenalTerjang', 'kenalKepak'], acak: ['terjangDua', 'terjangKepak', 'cincinTerjang', 'terjangBalik'], tutup: 'terjaga' },
  ],
  ucap: {
    datang: [['Purnama', 'Jangan... nyalakan... lampumu.'], ['Pipit', 'Kalau nyala, laronnya renggang dari badannya. Tembak itu.']],
    marah: [['', 'Kawanan menutup matanya.'], ['Pipit', 'Sekarang dia ngejar cahaya. Nyalain, matiin, terus pindah.']],
    hampir: [['Purnama', 'Sedikit lagi. Aku masih memegang mereka.']], kalah: [['Purnama', 'Ringan. Sudah lama tidak ringan.']],
  },
};

// ---------- Bot ----------
function nilai(d: Laga, x: number, y: number): number {
  // Di barisan orang mencari tengah lingkarannya, bukan pinggirnya.
  if (d.babak.id === 'upacara') { const s = d.serangan.find((k) => k.id === 'formasi' && k.tampil && d.ketuk < k.t + k.def.lama); return s ? Math.hypot(x - s.x, y - s.y) * 1.5 : 0; }
  if (d.babak.id !== 'gerhana' || d.celah) return 0;
  // Kawanannya ikut maju bersama Purnama, jadi jangan mengejarnya ke garis terjangan.
  const t = d.serangan.find((s) => s.id === 'terjang' && s.terkunci && d.ketuk < s.t + s.def.lama); if (t) return Math.max(0, t.def.r + 2.5 - Math.abs(x - t.x)) * 3;
  const l = d.lawan.slice(1).filter((k) => !k.tumbang).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]; return l ? Math.max(0, Math.abs(x - l.x) - 2) * 0.8 : 0;
}
/** Bilangan 0 sampai 1 yang tetap untuk ketukan dan pertandingan yang sama. */
const undi = (d: Laga, tiap = 2) => { const n = Math.sin(Math.floor(d.ketuk / tiap) * 12.9898 + (d.khas.kali ?? 0) * 4.1 + d.kena * 7.7) * 43758.5453; return n - Math.floor(n); };
/** Bot jago memakai lampu seperlunya. Bot santai membiarkannya menyala, dan kadang menembak Purnama. */
function akal(d: Laga, m: Masukan, profil: 'santai' | 'jago'): Masukan {
  const jago = profil === 'jago', k = d.khas, kawanan = k.kawanan ?? 0, nyala = lampuNyala(d), l = lawanTerdekat(d); let tembak = m.tembak, mau = nyala;
  if (jago) {
    mau = nyala ? kawanan < 80 && !menempel(d) : kawanan < 25 && !menempel(d); if (kotaNyala(d)) mau = nyala ? kawanan < 85 && !menempel(d) : kawanan < 40;
    if (merabaraba(d)) mau = true; if (kawananTidur(d)) mau = false; if (dipancing(d)) mau = true; if (d.babak.id === 'upacara') mau = reguBubar(d) ? d.ketuk < d.khas.bubar! - 2 : !menempel(d); if (longgar(d)) mau = true;
  } else mau = nyala ? !(kawanan >= 95 || menempel(d) > 1 || kawananTidur(d)) || undi(d) < 0.6 : kawanan < 40 && !menempel(d) || undi(d) < (merabaraba(d) ? 0.7 : 0.15);
  const t = d.babak.id === 'gerhana' && d.fase > 0 ? d.serangan.find((s) => s.id === 'terjang' && s.tampil && !s.mendarat) : undefined;
  if (t && (jago || t.no % 3 > 0)) mau = d.ketuk < t.t - 3.4;
  if (d.babak.id === 'gerhana' && l && !l.def.alat && !d.celah && (jago || undi(d, 3) < 0.75)) tembak = false;
  if (d.babak.id === 'upacara' && !d.celah && (jago || undi(d, 3) < 0.5)) tembak = false;
  const ketukBaru = Math.floor(d.ketuk) !== Math.floor(d.ketuk - DT / d.spb); return { ...m, tembak, kilat: d.ketuk > 0 && ketukBaru && mau !== nyala };
}

const suara = (dasar: number, rongga: number, rentang: number, kuat = 0.7) => ({ bunyi: 'mulut', rongga, dasar, rentang, lama: 0.06, tiap: 2, kuat }) as const;
const K = { x: 'kamu', y: 'kamu' } as const, lampion = (i: number) => ({ x: LAMPION[i]![0], y: LAMPION[i]![1] });
export const BUMI_PADAM: DefPlanet = {
  id: 'bumi-padam', nama: 'Bumi Padam', rasa: 'Rumahnya masih ada, tapi tidak ada yang membukakan pintu', lagu: { pulang: PULANG }, kapal: { laju: 1, perisai: 0 }, tombol: ['Q', 'lampu'], nilai, akal,
  tokoh: { 'Pembawa Acara': { panggilan: 'Pembawa Acara', warna: '#e6c778', tempo: 26, suara: suara(48, 1, 7, 0.72) } },
  sebab: { kerubut: { nama: 'Dikerubungi Kawanan', kiat: 'Lampumu menyala terlalu lama. Matikan dua ketukan sebelum badan Pipit penuh laron.' }, serempet: { nama: 'Menyerempet dalam Gelap', kiat: 'Kamu terbang gelap terlalu lama. Nyalakan lampu sebentar, lalu matikan lagi.' } },
  serangan: {
    laron: { nama: 'Laron', kiat: 'Dia mengejar lampumu. Matikan sebelum dia mengunci, lalu pindah.', bentuk: 'lingkaran', aba: 3, lama: 0.3, r: 2.8, rusak: 11, hp: 10 },
    tiang: { nama: 'Tiang Lampu', kiat: 'Tembak supaya menyala dan kawanan ke situ, atau lewat di sampingnya.', bentuk: 'lingkaran', aba: 5, lama: 0.3, r: 3, rusak: 16, hp: 10 },
    sayap: { nama: 'Sayap Menutup', kiat: 'Pindah ke separuh langit yang masih terbuka.', bentuk: 'sisi', aba: 4.5, lama: 1, r: 0, rusak: 22 },
    puing: { nama: 'Pecahan Stasiun', kiat: 'Lampu nyala, tembakanmu cukup kuat untuk memecahkannya. Dalam gelap, cari celahnya.', bentuk: 'lingkaran', aba: 5, lama: 0.3, r: 3.6, rusak: 20, hp: 30 },
    tulang: { nama: 'Tulang Sayap', kiat: 'Tunggu garisnya berhenti, lalu geser.', bentuk: 'jalur', aba: 3.5, lama: 0.5, r: 3, rusak: 20, kunci: 1.2 },
    kabel: { nama: 'Kabel Lampion', kiat: 'Naik atau turun dari kabelnya.', bentuk: 'baris', aba: 4, lama: 0.5, r: 3, rusak: 20 },
    atap: { nama: 'Rumah Roboh', kiat: 'Geser ke samping sebelum atapnya sampai.', bentuk: 'jalur', aba: 4, lama: 0.5, r: 3.6, rusak: 22, kunci: 1.4 },
    gapura: { nama: 'Kota Runtuh', kiat: 'Masuk ke lingkaran hijau. Di situ dulu lampionnya digantung.', bentuk: 'cincin', aba: 5, lama: 0.6, r: 5, rusak: 24 },
    formasi: { nama: 'Tembakan Barisan', kiat: 'Yang keluar barisan ditembak. Masuk lingkaran hijau sebelum ketukannya.', bentuk: 'cincin', aba: 4, lama: 0.4, r: 5.4, rusak: 20 },
    konfeti: { nama: 'Konfeti', kiat: 'Pindah setelah lingkarannya berhenti mengikutimu.', bentuk: 'lingkaran', aba: 2.5, lama: 0.4, r: 2.6, rusak: 14 },
    hormat: { nama: 'Tembakan Penghormatan', kiat: 'Tunggu garisnya berhenti, lalu geser.', bentuk: 'jalur', aba: 3.5, lama: 0.5, r: 3, rusak: 20, kunci: 1.2 },
    cincin: { nama: 'Cincin Gerhana', kiat: 'Masuk ke lingkaran hijau sebelum lingkaran luarnya menutup.', bentuk: 'cincin', aba: 5, lama: 0.5, r: 4.8, rusak: 24 },
    pasang: { nama: 'Pasang Gelap', kiat: 'Pindah ke sisi yang tidak merah.', bentuk: 'sisi', aba: 4.5, lama: 1, r: 0, rusak: 24 },
    bayang: { nama: 'Bayangan Purnama', kiat: 'Tiga hitungan sekali. Tunggu garisnya berhenti, lalu geser.', bentuk: 'jalur', aba: 3, lama: 0.4, r: 3, rusak: 20 },
    jerit: { nama: 'Jeritan Purnama', kiat: 'Dia menjerit kalau badannya tertembak. Tembak kawanannya saja.', bentuk: 'lingkaran', aba: 3, lama: 0.4, r: 4.2, rusak: 22, kunci: 1.2 },
    terjang: { nama: 'Terjangan Gerhana', kiat: 'Dia mengejar cahaya. Matikan lampu, lalu tinggalkan tempat itu.', bentuk: 'jalur', aba: 5, lama: 0.6, r: 4.6, rusak: 28, kunci: 1.6 },
    kepak: { nama: 'Kepakan Kawanan', kiat: 'Naik atau turun dari anginnya.', bentuk: 'baris', aba: 3, lama: 0.5, r: 3, rusak: 20 },
  },
  kalimat: {
    sunyi: { nama: 'Sunyi', panjang: 6, isi: [] }, sunyi12: { nama: 'Sunyi', panjang: 12, isi: [] }, sunyi16: { nama: 'Sunyi', panjang: 16, isi: [] },
    kenalLaron: { nama: 'Seekor Laron', isi: [['laron', 6, K]] }, laronDua: { nama: 'Dua Laron', isi: [['laron', 4, K], ['laron', 7, K]] },
    kenalTiang: { nama: 'Tiang Lampu', isi: [['tiang', 6, { x: 0, y: -2 }]] }, laronTiang: { nama: 'Terpancing', panjang: 10, isi: [['tiang', 5, { x: -7, y: -2 }], ['laron', 8, K]] },
    kenalSayap: { nama: 'Sayap Menutup', isi: [['sayap', 6, { x: 0, sisi: 'kiri' }]] },
    kenalPuing: { nama: 'Pecahan', isi: [['puing', 6, { x: 0, y: 0 }]] }, kenalTulang: { nama: 'Tulang Sayap', isi: [['tulang', 5, { x: 'kamu' }]] },
    puingPagar: { nama: 'Pagar Pecahan', isi: [-12, -5, 2, 9].flatMap((x) => [-4, 4].map((y) => ['puing', 6, { x, y }] as const)) },
    puingRapat: { nama: 'Pecahan Rapat', panjang: 12, isi: [...[-13, -6, 1].flatMap((x) => [-4, 4].map((y) => ['puing', 6, { x, y }] as const)), ...[13, 6, -1].flatMap((x) => [-4, 4].map((y) => ['puing', 10, { x, y }] as const))] },
    tiangPuing: { nama: 'Lampu di Antara Pecahan', panjang: 10, isi: [['tiang', 5, { x: 7, y: -2 }], ['puing', 7, { x: -7, y: 0 }], ['puing', 7, { x: 0, y: 0 }], ['laron', 9, K]] },
    sayapDua: { nama: 'Sayap Bergantian', panjang: 12, isi: [['sayap', 5, { x: 2, sisi: 'kanan' }], ['sayap', 9.5, { x: -2, sisi: 'kiri' }]] },
    sayapTulang: { nama: 'Sayap dan Tulang', panjang: 12, isi: [['sayap', 5, { y: 0, sisi: 'atas' }], ['tulang', 8, { x: 'kamu' }], ['tulang', 10.5, { x: 'kamu' }]] },
    tulangKejar: { nama: 'Tulang Mengejar', isi: [['tulang', 3.5, { x: 'kamu' }], ['tulang', 5.5, { x: 'kamu' }], ['tulang', 7.5, { x: 'kamu' }]] },
    tidurSayap: { nama: TIDUR, isi: [['sayap', 5, { x: 0, sisi: 'kiri' }]] }, tidurSayapBalik: { nama: TIDUR, isi: [['sayap', 5, { x: 0, sisi: 'kanan' }]] },
    tidurPuing: { nama: TIDUR, isi: [['puing', 6, { x: -8, y: -2 }], ['puing', 6, { x: 0, y: 3 }], ['puing', 6, { x: 8, y: -2 }]] }, tidurTulang: { nama: TIDUR, isi: [['tulang', 4, { x: 'kamu' }], ['tulang', 7, { x: 'kamu' }]] },
    lorong: { nama: 'Lorong Sayap', panjang: 12, isi: [['sayap', 5, { x: -10, sisi: 'kiri' }], ['sayap', 5, { x: 0, sisi: 'kanan' }], ['sayap', 10, { x: 0, sisi: 'kiri' }], ['sayap', 10, { x: 10, sisi: 'kanan' }]] },
    tidurLorong: { nama: TIDUR, panjang: 12, isi: [['sayap', 5, { x: 0, sisi: 'kiri' }], ['sayap', 5, { x: 10, sisi: 'kanan' }], ['sayap', 10, { x: -9, sisi: 'kiri' }], ['sayap', 10, { x: 1, sisi: 'kanan' }]] },
    kenalKabel: { nama: 'Kabel Lampion', panjang: 12, isi: [['kabel', 6, { y: 0 }]] }, kenalAtap: { nama: 'Rumah Roboh', panjang: 12, isi: [['atap', 6, { x: 'kamu' }]] },
    kenalGapura: { nama: 'Lampion Pertama', panjang: 12, isi: [['gapura', 7, lampion(0)]] },
    lampionDua: { nama: 'Lampion Kedua', panjang: 12, isi: [['kabel', 4, { y: -5 }], ['gapura', 9, lampion(1)]] }, lampionTiga: { nama: 'Lampion Ketiga', panjang: 12, isi: [['atap', 4, { x: 'kamu' }], ['gapura', 9, lampion(2)]] },
    lampionEmpat: { nama: 'Lampion Keempat', panjang: 12, isi: [['kabel', 4, { y: 4 }], ['gapura', 9, lampion(3)]] }, lampionLima: { nama: 'Lampion Kelima', panjang: 12, isi: [['atap', 4, { x: 'kamu' }], ['gapura', 9, lampion(4)]] },
    lampionEnam: { nama: 'Lampion Keenam', panjang: 12, isi: [['atap', 4, { x: -8 }], ['gapura', 8, lampion(5)]] },
    kabelAtap: { nama: 'Jalan Runtuh', panjang: 12, isi: [['kabel', 4, { y: 'kamu' }], ['atap', 7, { x: 'kamu' }], ['kabel', 10, { y: 'kamu' }]] },
    kabelBeruntun: { nama: 'Kabel Putus', panjang: 12, isi: [['kabel', 4, { y: -6 }], ['kabel', 4, { y: 4 }], ['kabel', 8, { y: 0 }], ['atap', 10, { x: 'kamu' }]] },
    tiangJejer: { nama: 'Deretan Tiang', panjang: 12, isi: [['tiang', 5, { x: -9, y: -2 }], ['tiang', 7, { x: 9, y: -2 }], ['kabel', 10, { y: 'kamu' }]] },
    tiangLaron: { nama: 'Tamu di Lampu', panjang: 12, isi: [['tiang', 5, { x: 8, y: -2 }], ['laron', 8, K], ['atap', 10.5, { x: 'kamu' }]] },
    atapKejar: { nama: 'Atap Beruntun', panjang: 12, isi: [['atap', 4, { x: 'kamu' }], ['atap', 7, { x: 'kamu' }], ['atap', 10, { x: 'kamu' }]] },
    menaraRapat: { nama: 'Menara Rapat', panjang: 12, isi: [['atap', 4, { x: 0 }], ['atap', 6.5, { x: 8 }], ['atap', 6.5, { x: -8 }], ['atap', 9.5, { x: 0 }], ['kabel', 11, { y: 'kamu' }]] },
    menaraRapatBalik: { nama: 'Menara Rapat', panjang: 12, isi: [['atap', 4, { x: 9 }], ['atap', 4, { x: 1 }], ['atap', 7, { x: -9 }], ['atap', 7, { x: -1 }], ['atap', 10, { x: 'kamu' }]] },
    pulangEnam: { nama: 'Ujung Jalan', panjang: 12, isi: [['gapura', 6, lampion(5)]] },
    kenalFormasi: { nama: 'Siap, Gerak', isi: [['formasi', 6, { x: 0, y: 0 }]], ucap: [[0, ['Pembawa Acara', 'Silakan masuk barisan. Ini tempat Anda.']]] },
    kenalKonfeti: { nama: 'Konfeti', isi: [['konfeti', 5, K]], ucap: [[1, ['Pembawa Acara', 'Konfeti! ...Itu pecahan kaca. Tapi berkilau.']]] }, kenalHormat: { nama: 'Penghormatan', isi: [['hormat', 5, { x: 'kamu' }]], ucap: [[1, ['Pembawa Acara', 'Tembakan penghormatan! Yang dihormati jangan bergerak!']]] },
    majuJalan: { nama: 'Maju, Jalan', panjang: 14, isi: [['formasi', 4, { x: -6, y: 0 }], ['formasi', 8, { x: 0, y: 0 }], ['formasi', 12, { x: 6, y: 0 }]] },
    langkahTegap: { nama: 'Langkah Tegap', panjang: 14, isi: [['formasi', 4, { x: 5, y: 3 }], ['formasi', 8, { x: 0, y: -3 }], ['formasi', 12, { x: -5, y: 3 }]], ucap: [[1, ['Pembawa Acara', 'Kiri! Kiri! Kanan! Maaf, kiri!']]] },
    konfetiBaris: { nama: 'Konfeti dan Barisan', panjang: 10, isi: [['konfeti', 3, K], ['formasi', 7, { x: 0, y: -2 }]] },
    balikKanan: { nama: 'Balik Kanan', panjang: 14, isi: [['formasi', 4, { x: -7, y: 0 }], ['formasi', 8, { x: 3, y: 0 }], ['formasi', 12, { x: -5, y: 0 }]], ucap: [[1, ['Pembawa Acara', 'Balik kanan! Kanan yang satunya!']]] },
    hormatGanda: { nama: 'Salvo Kehormatan', panjang: 10, isi: [['hormat', 4, { x: 'kamu' }], ['hormat', 6.5, { x: 'kamu' }], ['konfeti', 9, K]] },
    acaraBebas: { nama: 'Acara Bebas', panjang: 12, isi: [['hormat', 3.5, { x: 'kamu' }], ['formasi', 8, { x: 4, y: 2 }], ['konfeti', 10.5, K]] },
    salahLangkah: { nama: 'Salah Langkah', celah: 'Barisannya salah langkah!', isi: [], ucap: [[1, ['Pembawa Acara', 'Yang belakang jangan dorong! Tidak ada yang di belakang?']]] },
    berebutMik: { nama: 'Berebut Mikrofon', celah: 'Mereka berebut mikrofon!', isi: [], ucap: [[1, ['Pembawa Acara', 'Itu mik saya. Itu mik SAYA.']]] },
    kenalCincin: { nama: 'Cincin Gerhana', isi: [['cincin', 6, { x: 0, y: 0 }]] }, kenalPasang: { nama: 'Pasang Gelap', isi: [['pasang', 6, { y: -1, sisi: 'bawah' }]] }, kenalBayang: { nama: 'Bayangan', isi: [['bayang', 5, { x: 'kamu' }]] },
    kenalJerit: { nama: 'Jeritan', isi: [['jerit', 5, K]], ucap: [[0, ['Purnama', 'Menjauh. Aku tidak bisa menahannya terus.']]] },
    waltz: { nama: 'Tiga Hitungan', panjang: 12, isi: [['bayang', 3, { x: 'kamu' }], ['bayang', 6, { x: 'kamu' }], ['bayang', 9, { x: 'kamu' }]] },
    pasangNaik: { nama: 'Pasang Naik', panjang: 12, isi: [['pasang', 5, { y: 0, sisi: 'bawah' }], ['pasang', 9.5, { y: 0, sisi: 'atas' }]] },
    cincinBulan: { nama: 'Dua Cincin', panjang: 12, isi: [['cincin', 5, { x: -6, y: 0 }], ['cincin', 9.5, { x: 5, y: 2 }]] },
    pasangCincin: { nama: 'Pasang dan Cincin', panjang: 12, isi: [['pasang', 5, { x: 0, sisi: 'kiri' }], ['cincin', 9.5, { x: 5, y: -2 }]] },
    nahanDiri: { nama: 'Menahan Diri', celah: 'Dia menahan diri!', isi: [], ucap: [[1, ['Purnama', 'Cepat. Selagi aku masih aku.']]] },
    kenalTerjang: { nama: 'Mengejar Cahaya', panjang: 12, isi: [['terjang', 7, { x: 'kamu' }]] }, kenalKepak: { nama: 'Kepakan', isi: [['kepak', 5, { y: 'kamu' }]] },
    terjangDua: { nama: 'Mengejar Cahaya', panjang: 16, isi: [['terjang', 5, { x: 'kamu' }], ['bayang', 11, { x: 'kamu' }], ['kepak', 14, { y: 'kamu' }]] },
    terjangKepak: { nama: 'Cahaya dan Angin', panjang: 14, isi: [['kepak', 3, { y: 'kamu' }], ['terjang', 7.5, { x: 'kamu' }]] },
    cincinTerjang: { nama: 'Cincin yang Retak', panjang: 16, isi: [['cincin', 5, { x: 6, y: 0 }], ['terjang', 10.5, { x: 'kamu' }]] },
    terjangBalik: { nama: 'Dua Kali Tertipu', panjang: 15, isi: [['terjang', 5, { x: 'kamu' }], ['terjang', 13, { x: 'kamu' }]] },
    terjaga: { nama: 'Matanya Terbuka', celah: 'Matanya terbuka!', isi: [], ucap: [[1, ['Purnama', 'Kapalnya kuning lagi. Bagus.']]] },
  },
  alur: [
    { jenis: 'cerita', baris: [['', 'Suar Jupiter menyala. Elang menepati janjinya: Sena boleh pulang.'], ['Elang', 'Selamat datang kembali, Nak. Namamu sudah kami tulis lagi. Cat emas.'], ['Sena', 'Pipit, denger? Cat emas.'], ['', 'Tidak ada jawaban. Kabel suara Pipit masih tergulung di laci, tempat Sena menaruhnya.'], ['Sena', 'Mesin Dewan udah kucopot. Kamu kuning lagi.'], ['Sena', 'Kok lampu kotanya belum kelihatan, ya. Biasanya dari sini udah kelihatan.']] },
    { jenis: 'main', babak: pulang },
    { jenis: 'cerita', baris: [['', 'Lima kapal Dewan berbaris di atas kota yang gelap. Ada karpet. Ada pita. Tidak ada penonton.'], ['Pembawa Acara', 'Tepuk tangan untuk Sena Dua Roti! ...Tepuk tangan. ...Baik, saya saja.'], ['Sena', 'Kotanya kenapa? Orang-orang ke mana?'], ['Pembawa Acara', 'Pertanyaan disimpan sampai akhir acara. Mohon masuk barisan. Yang keluar barisan ditembak. Itu ada di susunan acara.']] },
    { jenis: 'main', babak: upacara },
    { jenis: 'cerita', syarat: { menang: 'upacara' }, baris: [['Pembawa Acara', 'Sambutan ini sudah saya baca sebelas kali sejak pagi. Baru Anda yang datang.'], ['Sena', 'Undangannya buat siapa?'], ['Pembawa Acara', 'Sekota. Alamatnya lengkap. Kembali semua.'], ['', 'Dia melepas tudung lampu upacaranya dan memasangnya di hidung Pipit. Kawanan jadi lebih lambat menemukan kalian.']] },
    { jenis: 'cerita', baris: [['', 'Di bawah barisan itu, Stasiun Merpati patah dua. Di sela patahannya ada sayap. Berlapis-lapis, seperti selimut.'], ['Sena', 'Mereka datang ke cahaya. Dan aku yang nyalain Suarnya.'], ['Sena', 'Bilang sesuatu, Pit. ...Iya. Aku yang cabut.']] },
    { jenis: 'cerita', syarat: { jika: (j) => j.merkurius === 'habisi' }, baris: [['', 'Satu sayap bergetar, lalu semuanya. Mereka mengenali mesin yang membunuh seekor induk di Merkurius.'], ['Sena', 'Mereka ingat.']] },
    { jenis: 'main', babak: sayap },
    { jenis: 'cerita', baris: [['', 'Papan dermaga masih berdiri. SENA DUA ROTI, dengan cat emas. Tidak ada yang tersisa di situ untuk membacanya.'], ['Dara', 'Matiin lampunya.'], ['Sena', 'Dara? Dara! Kamu selamat!'], ['Dara', 'Kakak denger peringatannya, kan?'], ['Sena', '...Denger.'], ['Dara', 'Terus tetap Kakak nyalain.'], ['Sena', 'Iya.']] },
    { jenis: 'cerita', baris: [['', 'Sena membuka laci. Kabelnya masih rapi. Tangannya butuh tiga kali coba.'], ['Sena', 'Pit, aku...'], ['Pipit', 'Kamu sudah makan?'], ['', 'Sena tidak menjawab. Lama.'], ['Pipit', 'Ya udah. Nanti. Itu Jalan Festival, kan? Aku masih hafal belokannya.'], ['Dara', 'Di ujungnya masih ada orang. Nenek-nenek, anak kecil. Mereka nggak kelihatan jalannya.'], ['Dara', 'Kalau lampu kota nyala, mereka bisa lari. Kalau lampu kota nyala, laronnya juga datang.']] },
    { jenis: 'pilih', tanya: 'Warga yang tertinggal menunggu di ujung Jalan Festival.', opsi: [
      { id: 'nyalakan', nama: 'Nyalakan lampu kota', risiko: 'Kawanan mengejarmu sepanjang jalan, walau lampumu mati.', akibat: [['', 'Satu per satu jendela menyala. Di ujung jalan, ada yang mulai berlari.'], ['Dara', 'Lewat pinggir, Nek! Ikutin lampunya!'], ['Pipit', 'Laronnya datang. Semuanya.']] },
      { id: 'gelap', nama: 'Lewat dalam gelap', risiko: 'Dara tidak akan mau bicara lagi denganmu.', akibat: [['Dara', 'Oh.'], ['', 'Radionya dimatikan dari sebelah sana.'], ['Sena', 'Nanti aku balik. Aku janji.'], ['Pipit', 'Jangan janji dulu.']] },
    ] },
    { jenis: 'main', babak: festival },
    { jenis: 'cerita', syarat: { pilih: 'nyalakan' }, baris: [['', 'Dua puluh tiga orang naik ke kapal pengungsi. Dara menghitungnya dua kali.'], ['Sena', 'Dar...'], ['Dara', 'Aku belum maafin Kakak. Aku cuma ngitung.']] },
    { jenis: 'cerita', syarat: { pilih: 'gelap' }, baris: [['', 'Di ujung jalan, semua jendela gelap. Tidak ada yang keluar. Tidak ada yang memanggil.'], ['Pipit', 'Mungkin mereka udah jalan duluan.'], ['Sena', 'Kamu percaya itu?'], ['Pipit', '...Nggak.']] },
    { jenis: 'cerita', baris: [['', 'Suar Bumi masih menyala di balik Bulan. Di depannya ada yang besar, tertutup sayap dari atas sampai bawah.'], ['Sena', 'Purnama?'], ['Pipit', 'Dia nahan mereka semua. Pakai badannya.'], ['Sena', 'Kita bersihin. Jangan sampai kena dia.']] },
    { jenis: 'main', babak: gerhana },
    { jenis: 'cerita', baris: [['Purnama', 'Suarnya di belakangku. Kamu tahu caranya.'], ['', 'Tuasnya dingin. Sena memegangnya dengan dua tangan.'], ['Purnama', 'Tanganmu gemetar. Tangan dia juga, waktu itu.'], ['Sena', 'Kala berdiri di sini?'], ['Purnama', 'Di tempat yang sama. Lama sekali.'], ['', 'Suar Bumi padam. Kawanan terangkat dari kota, pelan, seperti selimut yang ditarik.'], ['Sena', 'Pit. Soal kabel itu. Maaf.'], ['Pipit', 'Aku marah, kok. Tapi kamu belum makan dari Jupiter. Itu dulu.']] },
    { jenis: 'cerita', syarat: { pilih: 'nyalakan' }, baris: [['Dara', 'Aku ikut. Bukan karena maafin Kakak. Aku nggak punya tempat lain.'], ['Dara', '...Rotinya masih ada, nggak?']] },
    { jenis: 'cerita', syarat: { pilih: 'gelap' }, baris: [['', 'Dara duduk di palka belakang dengan radar di pangkuannya. Dia cuma menunjuk arah.'], ['Pipit', 'Dia ikut. Hari ini itu cukup.']] },
  ],
};
