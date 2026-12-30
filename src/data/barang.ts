// Semua angka upgrade, modul, dan toko. Ubah keseimbangan di sini, lalu jalankan `npm run seimbang`.
// `rahasia`: satu kalimat yang tidak dijelaskan di game. Alasannya ada di docs/CERITA.md, jangan dibocorkan di layar.

export const STAT = {
  lambung: { nama: 'Lambung', ket: 'Nyawa kapal lebih tebal', satuan: '+28 nyawa' },
  reaktor: { nama: 'Reaktor', ket: 'Tenaga lebih banyak dan cepat pulih', satuan: '+14 tenaga' },
  meriam: { nama: 'Meriam', ket: 'Tembakan lebih sakit', satuan: '+25% kerusakan' },
  sirip: { nama: 'Sirip', ket: 'Gerak lebih cepat, hindaran lebih aman', satuan: '+7% kecepatan' },
} as const;
export type IdStat = keyof typeof STAT;
export const STAT_MAKS = 5;

/** Harga naik dari jumlah semua upgrade, seperti level di game soul. */
export const hargaUpgrade = (total: number) => 50 + 24 * total + 2 * total * total;

export const BENTUK = [
  { nama: 'Pipit', ket: 'Kapal pos tua peninggalan Kala.', butuhTotal: 0, butuhInti: 0, harga: 0 },
  { nama: 'Pipit Retak', ket: 'Inti asing tumbuh di sayapnya. Meriam jadi kembar: kerusakan +25%.', butuhTotal: 4, butuhInti: 1, harga: 150 },
  { nama: 'Pipit Asing', ket: 'Setengah kapal, setengah makhluk. Menghindar ikut menyapu peluru di dekatmu.', butuhTotal: 10, butuhInti: 2, harga: 500 },
] as const;

export const MODUL = {
  magnet: { nama: 'Magnet Serpih', ket: 'Serpih tertarik dari jarak jauh', harga: 60, rahasia: 'Kadang dia menarik sesuatu yang bukan serpih.' },
  pelat: { nama: 'Pelat Pantul', ket: 'Kerusakan yang masuk berkurang 15%', harga: 80, rahasia: 'Ada goresan di baliknya: "jangan pulang lewat terang".' },
  kapasitor: { nama: 'Kapasitor', ket: 'Tenaga pulih 25% lebih cepat', harga: 100, rahasia: 'Berdengung lebih keras kalau malam.' },
  pelacak: { nama: 'Peluru Pelacak', ket: 'Bidikan otomatis dua kali lebih lebar', harga: 100, rahasia: 'Pelurunya selalu mencari yang paling hangat.' },
  baterai: { nama: 'Baterai Ekspres', ket: 'Paket Kilat terisi 40% lebih cepat', harga: 110, rahasia: 'Cap Dewan di kemasannya disobek orang.' },
  helm: { nama: 'Helm Proyek', ket: 'Menabrak rintangan cuma setengah sakitnya', harga: 90, rahasia: 'Di dalamnya ada nama. Sudah dicoret.' },
  vampir: { nama: 'Sel Serap', ket: 'Musuh yang hancur memulihkan 4 nyawa', harga: 130, rahasia: 'Dibuat Dewan sebelum Malam Padam. Tidak ada yang bertanya apa yang diserapnya.' },
  jangkar: { nama: 'Jangkar Waktu', ket: 'Hindaran kebal lebih lama', harga: 130, rahasia: 'Jamnya selalu berhenti di jam dua pagi.' },
  cermin: { nama: 'Cermin Refleks', ket: 'Hindaran tepat lebih mudah kena', harga: 120, rahasia: 'Bayangan Pipit di cermin ini terlambat sekejap.' },
} as const;
export type IdModul = keyof typeof MODUL;
/** Togar menjual ulang modul di dermaga dengan harga orang asing. Lebih mahal, tapi langsung aman. */
export const hargaAsing = (id: IdModul) => Math.round(MODUL[id].harga * 1.8 / 5) * 5;

export const TOKO = {
  sel: { nama: 'Sel Pulih tambahan', ket: 'Jatah pemulihan per stage bertambah satu', harga: [120, 300], rahasia: 'Isinya hangat, seperti baru dilepas dari sesuatu.' },
  asuransi: { nama: 'Asuransi Kargo', ket: 'Sekali pakai. Saat gagal, ulang stage tanpa kehilangan kargo', harga: [70, 70, 70], rahasia: 'Tanda tangan penjaminnya selalu sama: K.' },
  kacamata: { nama: 'Kacamata Tukang Pos', ket: 'Panah penunjuk ke Surat Telat', harga: [90], rahasia: 'Lensanya bekas orang yang matanya kuat menatap Suar.' },
  slot: { nama: 'Dudukan modul ketiga', ket: 'Pasang tiga modul sekaligus', harga: [350], rahasia: 'Lubangnya sudah ada sejak dulu. Pas.' },
} as const;
export type IdToko = keyof typeof TOKO;
