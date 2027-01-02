import type { IdModul } from './barang.ts';

export type Pembicara = 'Sena' | 'Pipit' | 'Purnama' | 'Kala' | 'Sipir' | 'Elang' | 'Dara' | 'Togar' | 'Mbok Obeng' | 'Jali' | 'Panen'
  | 'Kompor' | 'Komando' | 'Suster' | 'Fobos' | 'Deimos' | 'Uni Bara' | '';
export type Baris = readonly [Pembicara, string];
/** Rintangan tidak bisa dihancurkan. Bentuk 3D-nya mengikuti tempat: tiang jadi karang, pohon, pipa, atau menara. */
export type JenisRintangan = 'tiang' | 'palang' | 'pintu' | 'laser';
export type JenisMusuh = 'puing' | 'drone' | 'turet' | 'penyergap' | 'nyamuk' | 'maling' | 'ranjau'
  /** Mars. */ | 'tameng' | 'penembak' | 'toa' | 'seragam' | 'regu' | JenisRintangan;
/** Serangan dan kejadian yang mendarat pas ketukan. Bentuk dan ukurannya di src/aturan/bahaya.ts. */
export type JenisBahaya = 'tinju' | 'lempar' | 'laser' | 'diam' | 'jalan' | 'cincin' | 'pasang' | 'pintuIrama' | 'kereta' | 'lengan' | 'ombak' | 'tikung' | 'dorong' | 'rehat' | 'gelap'
  /** Mars. Tabel lengkapnya di docs/MARS.md. */ | 'antena' | 'runtuh' | 'laras' | 'jarum' | 'salvo' | 'teriak' | 'percik' | 'pantul' | 'hantam' | 'mortir' | 'badai' | 'barisan' | 'perban' | 'lampu';
/** Yang melukai pemain. Nama dan kiatnya di src/data/sebab.ts, tampil saat kapal hancur. */
export type IdSebab = JenisMusuh | JenisBahaya | 'peluru' | 'pohon';
export type IdLagu = 'menu' | 'dermaga' | 'laut' | 'awan' | 'orbit' | 'stasiun' | 'hutan' | 'ngarai' | 'kawah' | 'bulan' | 'gelap' | 'kota' | 'laron' | 'sendu' | 'jatuh' | 'panen' | 'sipir' | 'purnama'
  | IdLaguMars;
/** Boss Mars punya lagu lain di fase berikutnya, jadi temponya berubah di tengah pertarungan. */
export type IdLaguMars = 'barak' | 'gurun' | 'karat' | 'bangkai' | 'jurang' | 'benteng' | 'puncak' | 'senja' | 'kompor' | 'kompor2' | 'komando' | 'komando2' | 'suster' | 'suster2' | 'penjaga' | 'fobos' | 'deimos';
export type Titik = number | 'kamu';
/** x, y: letak di bidang terbang (32 x 18). 'kamu' mengincar pemain sampai serangannya terkunci. aba dan lama dalam ketukan. */
export interface OpsiPola {
  x?: Titik | readonly Titik[]; y?: Titik | readonly Titik[]; aba?: number; lama?: number;
  /** Pasang: air naik dari sisi mana. */ sisi?: 'kiri' | 'kanan' | 'atas' | 'bawah';
  /** Dorong: arah tarikan. Tikung: arah belokan jalan. */ f?: readonly [number, number];
  /** Lengan: sudut akhir dalam derajat. */ sudut?: number; teks?: string;
  /** Barisan: tempat amannya pindah sejauh ini tiap ketukan. */ geser?: number;
}
export interface Frasa {
  nama: string; /** Dalam ketukan. Bawaan 8. */ panjang?: number; /** Ejekan: amarah pemain naik waktu kalimatnya mulai. */ ejek?: boolean;
  /** [apa, ketukan mendarat, pilihan]. Nama musuh memunculkan musuh itu. */ isi: readonly (readonly [JenisBahaya | JenisMusuh, number, OpsiPola?])[];
}
export type IdTempat = 'dermaga' | 'laut' | 'awan' | 'orbit' | 'stasiun' | 'hutan' | 'ngarai' | 'kawah' | 'bulan' | 'kota' | IdTempatMars;
export type IdTempatMars = 'barak' | 'gurun' | 'karat' | 'bangkai' | 'jurang' | 'benteng' | 'puncak';

export interface FaseBos { acak: readonly string[]; tutup: string; /** Ganti lagu, jadi temponya ikut ganti. */ lagu?: IdLagu }
export interface DefBos {
  id: string; nama: string; gelar: string; hp: number; radius: number;
  /** Pengali kerusakan semua serangannya. */ kuat: number;
  lagu: IdLagu; serpih: number;
  /** Fase kedua mulai saat nyawanya separuh. `acak` dikocok tanpa berulang, `tutup` selalu jadi celah menyerang.
   * Boss berdua: fase kedua dipakai kalau yang tersisa kembarannya, fase ketiga kalau yang tersisa yang utama. */ fase: readonly [FaseBos, FaseBos, FaseBos?];
  /** Pengali tembakan di luar celah. Nol berarti tembakannya dipantulkan ke pemain. Bawaan 1. */ zirah?: number;
  /** Pengali tembakan selama amarah pemain tidak Tenang. Bawaan 1. */ gelisah?: number;
  /** Cara bergerak: mengayun, mengejar pemain, atau menjaga jarak. */ gerak?: 'ayun' | 'kejar' | 'jauh'; /** Jarak tempurnya dari kapal. */ jarak?: number;
  /** Yang bertarung bersamaan dengannya. */ kembar?: Pick<DefBos, 'id' | 'nama' | 'gelar' | 'hp' | 'radius' | 'gerak' | 'jarak'>;
}
export interface DefStage {
  nama: string; tujuan: string; panjang: number; tempat: IdTempat;
  /** Tata letak selalu sama untuk benih yang sama, supaya kekalahan mengajari sesuatu. */ benih: number;
  /** Untuk nyamuk dan regu, angkanya jumlah barisan. Di Mars, satu drone atau penyergap berarti bertiga. */ isi: Partial<Record<JenisMusuh, number>>;
  /** Pengali kerusakan musuh biasa. */ kuat: number;
  /** Kalau kosong, lagunya mengikuti tempat. */ lagu?: IdLagu;
  /** Urutan frasa di src/data/pola.ts. Diputar berurutan sampai stage habis. */ pola?: readonly string[];
  /** Saran jumlah upgrade, tampil di peta dan pos. */ saran?: number;
  /** Jumlah upgrade yang dipakai waktu angka stage ini ditulis. Upgrade di atasnya membuat serangan ikut lebih sakit. Kosong berarti tidak ikut. */ acuan?: number;
  /** Dorongan angin ke samping, satuan per detik. */ angin?: number;
  /** Stage cerita: pemain yang diam tidak harus kalah. */ tenang?: boolean;
  /** Nyamuk tampil sebagai laron. */ laron?: boolean;
  /** Mars: amarah dan pasir berlaku di sini. */ amarah?: boolean;
  /** Tempat Surat Telat level ini. */ surat?: { jarak: number; x: number; y: number };
  /** Rumah yang menunggu surat. */ antar?: readonly { jarak: number; x: number; y: number; teks: string }[];
  /** Obrolan radio saat terbang. */ radio?: readonly { jarak: number; baris: Baris }[];
  bos?: DefBos; masuk?: readonly Baris[];
}
export interface DefLevel {
  id: string; nama: string; tujuan: string; bos?: boolean;
  /** Terbuka setelah salah satu level ini selesai. Tanpa ini, setelah level sebelumnya. */ butuh?: readonly string[];
  /** Pilihan yang harus dijawab sebelum stage ke-`sebelum` (dari nol). Jawabannya tersimpan. */ pilihan?: DefPilihan;
  /** Dibuka setelah boss kalah, dan tidak dihitung sebagai rekaman Kala. */ epilog?: boolean;
  bintang: 1 | 2 | 3; /** Letak di peta, dalam persen. */ peta: { x: number; y: number };
  bonus: number; inti: number;
  /** Dijual pedagang di pos antar stage. */ dagangan: readonly IdModul[];
  surat?: { untuk: string; isi: string; balasan: string; upah: number };
  stage: readonly DefStage[]; tamat: readonly Baris[];
}
export interface DefPilihan {
  id: string; sebelum: number; tanya: string;
  opsi: readonly { id: string; nama: string; risiko: string; /** Nyawa awal stage itu. */ nyawa?: number; akibat: readonly Baris[]; /** Ditambahkan di akhir level. */ tamat: readonly Baris[] }[];
}
export interface DefPlanet {
  id: string; nama: string; rasa: string;
  prolog: { stage: DefStage; sebelum: readonly Baris[]; sesudah: readonly Baris[] };
  level: readonly DefLevel[];
  /** Tempat pulang antar level: pemandangan, lagu, dan yang jaga lapaknya. */ markas: { nama: string; tempat: IdTempat; lagu: IdLagu; penjual: 'Togar' | 'Uni Bara' };
  /** Lagu dialog biasa dan dialog epilog. */ laguKisah: readonly [IdLagu, IdLagu];
  /** Dipakai kalau boss kalah sebelum semua rekaman Kala ditemukan. */ tamatTanpaRekaman: readonly Baris[];
}
