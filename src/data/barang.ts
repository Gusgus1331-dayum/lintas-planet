// Semua angka upgrade, modul, dan toko. Ubah keseimbangan di sini, lalu jalankan `npm run seimbang`.

export const STAT = {
  lambung: { nama: 'Lambung', ket: 'Nyawa kapal lebih tebal', satuan: '+28 nyawa' },
  reaktor: { nama: 'Reaktor', ket: 'Tenaga lebih banyak dan cepat pulih', satuan: '+14 tenaga' },
  meriam: { nama: 'Meriam', ket: 'Tembakan lebih sakit', satuan: '+25% kerusakan' },
  sirip: { nama: 'Sirip', ket: 'Gerak lebih cepat, hindaran lebih aman', satuan: '+7% kecepatan' },
} as const;
export type IdStat = keyof typeof STAT;
export const STAT_MAKS = 5;

/** Harga naik dari jumlah semua upgrade, seperti level di game soul. */
export const hargaUpgrade = (total: number) => 45 + 20 * total + 2 * total * total;

export const BENTUK = [
  { nama: 'Pipit', ket: 'Kapal pos tua peninggalan Kala.', butuhTotal: 0, butuhInti: 0, harga: 0 },
  { nama: 'Pipit Retak', ket: 'Inti asing tumbuh di sayapnya. Meriam jadi kembar: kerusakan +25%.', butuhTotal: 4, butuhInti: 1, harga: 150 },
  { nama: 'Pipit Asing', ket: 'Setengah kapal, setengah makhluk. Menghindar ikut menyapu peluru di dekatmu.', butuhTotal: 10, butuhInti: 2, harga: 500 },
] as const;

export const MODUL = {
  magnet: { nama: 'Magnet Serpih', ket: 'Serpih tertarik dari jarak jauh', harga: 60 },
  pelat: { nama: 'Pelat Pantul', ket: 'Kerusakan yang masuk berkurang 15%', harga: 80 },
  kapasitor: { nama: 'Kapasitor', ket: 'Tenaga pulih 25% lebih cepat', harga: 100 },
  pelacak: { nama: 'Peluru Pelacak', ket: 'Bidikan otomatis dua kali lebih lebar', harga: 100 },
  vampir: { nama: 'Sel Serap', ket: 'Musuh yang hancur memulihkan 4 nyawa', harga: 130 },
  jangkar: { nama: 'Jangkar Waktu', ket: 'Hindaran kebal lebih lama', harga: 130 },
} as const;
export type IdModul = keyof typeof MODUL;

export const TOKO = {
  sel: { nama: 'Sel Pulih tambahan', ket: 'Jatah pemulihan per stage bertambah satu', harga: [120, 300] },
  asuransi: { nama: 'Asuransi Kargo', ket: 'Sekali pakai. Saat gagal, ulang stage tanpa kehilangan kargo', harga: [70, 70, 70] },
  slot: { nama: 'Dudukan modul ketiga', ket: 'Pasang tiga modul sekaligus', harga: [350] },
} as const;
export type IdToko = keyof typeof TOKO;
