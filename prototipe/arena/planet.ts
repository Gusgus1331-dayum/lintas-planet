// Arena uji: bukan planet, tidak ada ceritanya di game. Isinya satu contoh untuk tiap hal yang bisa dipakai planet sungguhan.
import type { Babak, DefPlanet } from '../inti/tipe.ts';

/** Contoh mekanik khas: angin samping yang berganti arah tiap 8 ketukan, mulai fase dua. */
const angin: Babak['khas'] = (d) => {
  if (!d.lawan?.fase) return;
  d.khas.angin = Math.sin(d.ketuk * Math.PI / 8); d.dorong.x = d.khas.angin * 5;
};
const pembuka: Babak = {
  id: 'pembuka', nama: 'Pemanasan', tujuan: 'Coba semua tombol', lagu: 'dermaga', aman: true, kuat: 1, urut: ['kosong', 'kenalTiang', 'kenalBom', 'kenalLantai', 'kenalPagar'],
  kabar: [[0, 'W A S D: terbang'], [5, 'J: tembak. Kapal jadi pelan'], [10, 'Spasi: menghindar. Pas ketukan, separuh harga'], [18, 'Merah: serangan. Di sini belum sakit'], [36, 'Hijau: tempat aman']],
};
const boss: Babak = {
  id: 'kubus', nama: 'Kubus Latihan', tujuan: 'Kalahkan Kubus', lagu: 'panen', kuat: 1, lawan: { nama: 'Kubus', gelar: 'Alat latihan', hp: 1500, r: 3 }, santai: [15, 80],
  fase: [{ acak: ['tiangGanda', 'bomBeruntun', 'lantaiNaik'], tutup: 'istirahat' }, { kenal: ['kenalSapu'], acak: ['tiangGanda', 'pagarTiang', 'sapuBom'], tutup: 'istirahat' }],
  ucap: { datang: [['Kubus', 'Halo. Saya kubus. Tolong ditembak.']], marah: [['Kubus', 'Mode sulit nyala. Ada angin juga.']], hampir: [['Kubus', 'Baut saya tinggal dua.']], kalah: [['Kubus', 'Latihan selesai. Terima kasih.']] },
  khas: angin, meter: (d) => d.lawan?.fase ? { nama: `Angin ke ${(d.khas.angin ?? 0) < 0 ? 'kiri' : 'kanan'}`, isi: Math.abs(d.khas.angin ?? 0) } : null,
};

export const ARENA: DefPlanet = {
  id: 'arena', nama: 'Arena Uji', rasa: 'Tempat mencoba gerakan dan serangan', lagu: {},
  tokoh: { Kubus: { panggilan: 'Kubus', warna: '#9fc3e8', tempo: 38, suara: { bunyi: 'bip', dasar: 55, rentang: 4, lama: 0.05, tiap: 2, kuat: 0.5 } } },
  serangan: {
    tiang: { nama: 'Tiang', kiat: 'Geser ke kiri atau kanan, keluar dari jalur merah.', bentuk: 'jalur', aba: 3, lama: 0.5, r: 4, rusak: 24 },
    bom: { nama: 'Bom', kiat: 'Bom mengikutimu, lalu berhenti. Pindah setelah dia berhenti.', bentuk: 'lingkaran', aba: 3, lama: 0.3, r: 3.6, rusak: 20 },
    lantai: { nama: 'Lantai Naik', kiat: 'Separuh layar kena. Pindah ke separuh yang kosong.', bentuk: 'sisi', aba: 4, lama: 1, r: 0, rusak: 26 },
    pagar: { nama: 'Pagar', kiat: 'Yang aman cuma di dalam lingkaran hijau.', bentuk: 'cincin', aba: 4, lama: 0.5, r: 5, rusak: 26 },
    sapu: { nama: 'Sapuan', kiat: 'Naik atau turun dari garis merah.', bentuk: 'baris', aba: 3, lama: 0.5, r: 3, rusak: 22 },
  },
  kalimat: {
    kosong: { nama: 'Bebas', panjang: 16, isi: [] },
    kenalTiang: { nama: 'Tiang', isi: [['tiang', 4, { x: 0 }]] },
    kenalBom: { nama: 'Bom', isi: [['bom', 4, { x: 'kamu', y: 'kamu' }]] },
    kenalLantai: { nama: 'Lantai Naik', isi: [['lantai', 4, { sisi: 'bawah', y: 0 }]] },
    kenalPagar: { nama: 'Pagar', isi: [['pagar', 4, { x: 0, y: 0 }]] },
    kenalSapu: { nama: 'Sapuan', isi: [['sapu', 4, { y: 0 }]] },
    tiangGanda: { nama: 'Tiang Ganda', isi: [['tiang', 2, { x: 'kamu' }], ['tiang', 4, { x: -8 }], ['tiang', 4, { x: 8 }], ['tiang', 6, { x: 0 }]] },
    bomBeruntun: { nama: 'Bom Beruntun', isi: [['bom', 2, { x: 'kamu', y: 'kamu' }], ['bom', 4, { x: 'kamu', y: 'kamu' }], ['bom', 6, { x: 'kamu', y: 'kamu' }]] },
    lantaiNaik: { nama: 'Naik Turun', isi: [['lantai', 2, { sisi: 'bawah', y: 0 }], ['lantai', 6, { sisi: 'atas', y: 0 }]] },
    pagarTiang: { nama: 'Pagar Pindah', isi: [['pagar', 3, { x: -5, y: 0 }], ['pagar', 6, { x: 5, y: 0 }]] },
    sapuBom: { nama: 'Sapu Bom', isi: [['sapu', 2, { y: 'kamu' }], ['bom', 4, { x: 'kamu', y: 'kamu' }], ['sapu', 6, { y: 0 }]] },
    istirahat: { nama: 'Isi Ulang', celah: 'Kubus mengisi daya!', isi: [] },
  },
  alur: [
    { jenis: 'cerita', baris: [['', 'Ini bukan planet. Ini gudang latihan di belakang dermaga.'], ['Pipit', 'Ada kubus di sana. Katanya minta ditembak.'], ['Sena', 'Kedengarannya jujur.']] },
    { jenis: 'main', babak: pembuka },
    { jenis: 'main', babak: boss },
    { jenis: 'pilih', tanya: 'Kubusnya masih menyala. Mau diapakan?', opsi: [
      { id: 'bawa', nama: 'Bawa pulang', risiko: 'Dermaga jadi lebih sempit.', akibat: [['Kubus', 'Saya punya rumah.']] },
      { id: 'tinggal', nama: 'Tinggalkan', risiko: 'Dia sendirian di gudang.', akibat: [['Kubus', 'Tidak apa-apa. Saya kubus.']] },
    ] },
    { jenis: 'cerita', baris: [['', 'Arena uji selesai.']] },
  ],
};
