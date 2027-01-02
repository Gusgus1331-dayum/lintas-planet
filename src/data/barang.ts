// Semua angka upgrade, modul, dan toko. Ubah keseimbangan di sini, lalu jalankan `npm run seimbang`.
// `rahasia`: satu kalimat yang tidak dijelaskan di game. Alasannya ada di docs/CERITA.md, jangan dibocorkan di layar.

export const STAT = {
  lambung: { nama: 'Lambung', ket: 'Pipit lebih tahan dipukul.', satuan: '+28 nyawa' },
  reaktor: { nama: 'Reaktor', ket: 'Tenaga lebih banyak, baliknya juga cepat.', satuan: '+14 tenaga' },
  meriam: { nama: 'Meriam', ket: 'Tembakan lebih sakit. Di tingkat 2 dan 4 larasnya nambah.', satuan: '+25% kerusakan' },
  sirip: { nama: 'Sirip', ket: 'Lebih gesit, dan ngindarnya lebih aman.', satuan: '+7% kecepatan' },
} as const;
export type IdStat = keyof typeof STAT;
export const STAT_MAKS = 5;
/** Batas tingkat setelah Bumi tamat. */
export const STAT_MAKS_JAUH = 7;

/** Harga naik dari jumlah semua upgrade, seperti level di game soul. */
export const hargaUpgrade = (total: number) => 50 + 24 * total + 2 * total * total;

/** Setelah Bumi tamat, las yang baru harus dibawa terbang dulu: sekian stage per upgrade. Planet ketiga dan seterusnya lebih lama. */
export const UJI_TERBANG = { mars: 2, jauh: 3 } as const;
/**
 * Tiap upgrade di atas `acuan` stage membuat semua serangan 5% lebih sakit, jadi 20% tiap empat upgrade. Bumi tidak punya acuan, jadi tidak ikut.
 * 20% tiap satu upgrade sudah diukur (bot santai, 2027-01-02): menang stage Mars turun dari 92% ke 24%, jadi upgrade malah merugikan.
 */
export const IKUT = { tiap: 0.05 };
export const lebihSakit = (upgrade: number, acuan: number | undefined) => acuan === undefined ? 1 : 1 + IKUT.tiap * Math.max(0, upgrade - acuan);

export const BENTUK = [
  { nama: 'Pipit', ket: 'Kapal pos tua peninggalan Kala.', butuhTotal: 0, butuhInti: 0, harga: 0 },
  { nama: 'Pipit Retak', ket: 'Inti asing numbuh di sayapnya. Laras nambah satu, tembakan 25% lebih sakit.', butuhTotal: 4, butuhInti: 1, harga: 150 },
  { nama: 'Pipit Asing', ket: 'Setengah kapal, setengah entah apa. Ngindar sekalian nyapu peluru di dekatmu.', butuhTotal: 10, butuhInti: 2, harga: 500 },
  { nama: 'Pipit Baja', ket: 'Berlapis pelat perang dari Mars. Satu pukulan tiap stage ditahan penuh, tembakan 12% lebih sakit.', butuhTotal: 16, butuhInti: 4, harga: 900 },
] as const;

export const MODUL = {
  magnet: { nama: 'Magnet Serpih', ket: 'Serpih yang jauh pun datang sendiri.', harga: 60, rahasia: 'Kadang dia menarik sesuatu yang bukan serpih.' },
  pelat: { nama: 'Pelat Pantul', ket: 'Semua yang kena kamu 15% lebih ringan.', harga: 80, rahasia: 'Ada goresan di baliknya: "jangan pulang lewat terang".' },
  kapasitor: { nama: 'Kapasitor', ket: 'Tenaga balik 25% lebih cepat.', harga: 100, rahasia: 'Berdengung lebih keras kalau malam.' },
  pelacak: { nama: 'Peluru Pelacak', ket: 'Bidikannya bantu kamu dua kali lebih lebar.', harga: 100, rahasia: 'Pelurunya selalu mencari yang paling hangat.' },
  baterai: { nama: 'Baterai Ekspres', ket: 'Paket Kilat penuh 40% lebih cepat.', harga: 110, rahasia: 'Cap Dewan di kemasannya disobek orang.' },
  helm: { nama: 'Helm Proyek', ket: 'Nabrak rintangan cuma setengah sakitnya.', harga: 90, rahasia: 'Di dalamnya ada nama. Sudah dicoret.' },
  vampir: { nama: 'Sel Serap', ket: 'Tiap musuh hancur, nyawa balik 4.', harga: 130, rahasia: 'Dibuat Dewan sebelum Malam Padam. Tidak ada yang bertanya apa yang diserapnya.' },
  jangkar: { nama: 'Jangkar Waktu', ket: 'Kebal pas ngindar jadi lebih lama.', harga: 130, rahasia: 'Jamnya selalu berhenti di jam dua pagi.' },
  cermin: { nama: 'Cermin Refleks', ket: 'Hindaran tepat jadi lebih gampang.', harga: 120, rahasia: 'Bayangan Pipit di cermin ini terlambat sekejap.' },
  // Dari Mars.
  radiator: { nama: 'Radiator Bekas', ket: 'Amarah turun 60% lebih cepat waktu kamu berhenti nembak.', harga: 150, rahasia: 'Airnya nggak pernah habis. Nggak ada yang pernah ngisi.' },
  saringan: { nama: 'Saringan Pasir', ket: 'Pasir badai dua kali lebih lama masuk mesin.', harga: 140, rahasia: 'Yang tersaring bukan cuma pasir. Ada serbuk sayap.' },
  sumbu: { nama: 'Sumbu Pendek', ket: 'Lebih gampang panas, dan panasnya lebih sakit buat musuh.', harga: 170, rahasia: 'Labelnya: "jangan dipasang kalau lagi marah".' },
  piring: { nama: 'Pelat Piring', ket: 'Satu pukulan tiap stage ditahan penuh.', harga: 190, rahasia: 'Piring nomor 1.000. Yang makan cuma satu orang.' },
  gema: { nama: 'Gema Toa', ket: 'Habis ngindar pas ketukan, tembakan berikutnya dua kali lebih sakit.', harga: 160, rahasia: 'Kalau didengar pelan-pelan, isinya nama-nama.' },
} as const;
export type IdModul = keyof typeof MODUL;
/** Togar menjual ulang modul di dermaga dengan harga orang asing. Lebih mahal, tapi langsung aman. */
export const hargaAsing = (id: IdModul) => Math.round(MODUL[id].harga * 1.8 / 5) * 5;

export const TOKO = {
  sel: { nama: 'Sel Pulih tambahan', ket: 'Jatah pulih tiap stage nambah satu.', harga: [120, 300], rahasia: 'Isinya hangat, seperti baru dilepas dari sesuatu.' },
  asuransi: { nama: 'Asuransi Kargo', ket: 'Sekali pakai. Kalau gagal, ulang stage tanpa kehilangan isi palka.', harga: [70, 70, 70], rahasia: 'Tanda tangan penjaminnya selalu sama: K.' },
  kacamata: { nama: 'Kacamata Tukang Pos', ket: 'Ada panah yang nunjuk ke Surat Telat.', harga: [90], rahasia: 'Lensanya bekas orang yang matanya kuat menatap Suar.' },
  slot: { nama: 'Dudukan modul ketiga', ket: 'Bisa pasang tiga modul sekaligus.', harga: [350], rahasia: 'Lubangnya sudah ada sejak dulu. Pas.' },
} as const;
export type IdToko = keyof typeof TOKO;
