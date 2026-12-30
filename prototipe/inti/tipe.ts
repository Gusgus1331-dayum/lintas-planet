// Bentuk data satu planet prototipe. Tanpa Three.js dan DOM, supaya tes dan bot bisa membacanya.
import type { DefLagu } from '../../src/data/lagu.ts';
import type { SuaraTokoh } from '../../src/data/tokoh.ts';
import type { Masukan } from '../../src/aturan/simulasi.ts';
import type { Laga, LawanKini } from './laga.ts';
import type { Profil } from './bot.ts';
import type { DefSerangan, OpsiSerangan, Serangan } from './serangan.ts';

/** [siapa, kalimat]. Siapa kosong berarti narasi. */
export type Kata = readonly [string, string];
export interface DefTokoh { panggilan: string; warna: string; tempo: number; suara: SuaraTokoh }
/** [serangan, ketukan mendarat, pilihan]. */
export interface Kalimat { nama: string; /** Dalam ketukan. Bawaan 8. */ panjang?: number; isi: readonly (readonly [string, number, OpsiSerangan?])[]; /** Boss terbuka selama kalimat ini: tembakan dua kali lebih sakit. */ celah?: string; /** Diucapkan di balon pada ketukan tertentu. */ ucap?: readonly (readonly [number, Kata])[] }
export interface Fase { /** Diputar sekali, berurutan, saat fasenya mulai. Tempat mengenalkan serangan baru dalam bentuk mudah. */ kenal?: readonly string[]; /** Dikocok, tiap kalimat keluar sekali per putaran. */ acak: readonly string[]; /** Penutup tiap putaran. Harus punya `celah`. */ tutup: string }
export interface Lawan { /** Sasaran yang bukan boss: bisa ditembak, tidak pernah tumbang, tidak punya batang nyawa. Ditulis setelah bossnya. */ alat?: boolean; nama: string; gelar: string; hp: number; r: number; /** Jarak di depan kapal. Bawaan 62. */ z?: number; /** Mengatur letaknya tiap langkah. Bawaan: melayang pelan ke kiri dan kanan. */ gerak?: (d: Laga, l: LawanKini) => void }
export interface Babak {
  id: string; nama: string; tujuan: string; lagu: string;
  /** Serangan tidak mengurangi nyawa. Untuk pembuka. */ aman?: boolean; /** Pengali kerusakan. */ kuat: number;
  /** Tanpa lawan: kalimat diputar berurutan, lalu menang. */ urut?: readonly string[];
  /** Boss, boleh lebih dari satu. Kalau sendirian, nyawanya dibagi rata antar fase. */ lawan?: readonly Lawan[]; fase?: readonly Fase[];
  /** Untuk lawan lebih dari satu: nomor fase berikutnya saat salah satu tumbang. */ faseLanjut?: (d: Laga) => number;
  /** Boleh dilewati dari layar gagal. */ bolehLewat?: boolean;
  /** Pilihan yang sudah diambil pemain di dalam babak ini. Adegan `pilih` berikutnya langsung memakainya, tanpa layar. */ putusan?: (d: Laga) => string | null;
  /** Persen menang bot santai yang dianggap pas, dari 200 kali main. */ santai?: readonly [number, number];
  ucap?: Partial<Record<'datang' | 'marah' | 'hampir' | 'kalah', readonly Kata[]>>;
  /** Obrolan pada ketukan tertentu. */ radio?: readonly (readonly [number, Kata])[];
  /** Kabar pendek pada ketukan tertentu. */ kabar?: readonly (readonly [number, string])[];
  siapkan?: (d: Laga) => void;
  /** Yang dibawa ke babak lain di planet ini. Dicatat saat menang, dan dibaca lagi lewat `d.bekal.titipan`. */ titip?: (d: Laga) => Record<string, number>;
  /** Mekanik khas, dipanggil tiap langkah sebelum kapal bergerak. Mengubah `d.pengali`, `d.dorong`, `d.khas`, atau memanggil `lukai`. */ khas?: (d: Laga, m: Masukan) => void;
  /** Tembakan sampai di lawan, atau luput dari semuanya (`l` null). Kembalikan false supaya tidak melukai. */ saatTembakan?: (d: Laga, l: LawanKini | null) => boolean | void;
  /** Serangan mendarat, atau benda terbang pecah ditembak. */ saatMendarat?: (d: Laga, s: Serangan) => void; saatPecah?: (d: Laga, s: Serangan) => void;
  /** Serangan yang mengincar 'kamu' boleh memilih x sasaran lain. */ incar?: (d: Laga, s: Serangan) => number;
  /** Dipanggil saat serangan mengenai kapal. true berarti ditangkis. */ tangkis?: (d: Laga, s: Serangan) => boolean;
  /** Lapis lagu 0 sampai 3, apakah bagian marahnya bunyi, dan apakah lagunya teredam. */ rasa?: (d: Laga) => { lapis: number; marah: boolean; gelap?: boolean };
  /** Ukuran mekanik khas di layar, atau null kalau sedang tidak ada. `isi` 0 sampai 1. */ meter?: (d: Laga) => { nama: string; isi: number; /** Warna CSS. */ warna?: string } | null;
}
export interface Opsi { id: string; nama: string; /** Risikonya, tampil sebelum dipilih. */ risiko: string; akibat: readonly Kata[] }
/** Adegan bersyarat dilewati kalau syaratnya tidak terpenuhi. */
export interface Syarat { /** Boss dengan id babak ini pernah dikalahkan. */ menang?: string; /** Pilihan yang diambil di planet ini. */ pilih?: string; /** Melihat pilihan di semua planet, termasuk yang ini. */ jika?: (jejak: Readonly<Record<string, string>>) => boolean }
export type Adegan = { jenis: 'cerita'; baris: readonly Kata[]; syarat?: Syarat } | { jenis: 'main'; babak: Babak } | { jenis: 'pilih'; tanya: string; opsi: readonly [Opsi, Opsi] };
export interface DefPlanet {
  id: string; nama: string; rasa: string;
  /** Lagu dan tokoh baru. Yang sudah ada di game utama tinggal disebut namanya. */ lagu: Readonly<Record<string, DefLagu>>; tokoh: Readonly<Record<string, DefTokoh>>;
  /** Beda kapal di planet ini. `laju` pengali, `perisai` jumlah pukulan yang ditahan tiap babak. */ kapal?: { laju: number; perisai: number };
  serangan: Readonly<Record<string, DefSerangan>>; kalimat: Readonly<Record<string, Kalimat>>;
  /** Nama dan kiat untuk luka yang bukan dari serangan, misalnya panas. */ sebab?: Readonly<Record<string, { nama: string; kiat: string }>>;
  alur: readonly Adegan[];
  /** Tombol khas planet, misalnya ['Q', 'buka sirip']. */ tombol?: readonly [string, string];
  /** Seberapa tidak enak bot berada di titik ini. 0 berarti biasa saja. */ nilai?: (d: Laga, x: number, y: number) => number;
  /** Kepandaian tambahan bot untuk mekanik khas planet ini. */ akal?: (d: Laga, m: Masukan, profil: Profil) => Masukan;
}
export const daftarBabak = (p: DefPlanet): Babak[] => p.alur.flatMap((a) => a.jenis === 'main' ? [a.babak] : []);
