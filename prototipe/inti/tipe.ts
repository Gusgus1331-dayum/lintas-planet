// Bentuk data satu planet prototipe. Tanpa Three.js dan DOM, supaya tes dan bot bisa membacanya.
import type { DefLagu } from '../../src/data/lagu.ts';
import type { SuaraTokoh } from '../../src/data/tokoh.ts';
import type { Masukan } from '../../src/aturan/simulasi.ts';
import type { Laga } from './laga.ts';
import type { DefSerangan, OpsiSerangan } from './serangan.ts';

/** [siapa, kalimat]. Siapa kosong berarti narasi. */
export type Kata = readonly [string, string];
export interface DefTokoh { panggilan: string; warna: string; tempo: number; suara: SuaraTokoh }
/** [serangan, ketukan mendarat, pilihan]. */
export interface Kalimat { nama: string; /** Dalam ketukan. Bawaan 8. */ panjang?: number; isi: readonly (readonly [string, number, OpsiSerangan?])[]; /** Boss terbuka selama kalimat ini: tembakan dua kali lebih sakit. */ celah?: string }
export interface Fase { /** Diputar sekali, berurutan, saat fasenya mulai. Tempat mengenalkan serangan baru dalam bentuk mudah. */ kenal?: readonly string[]; /** Dikocok, tiap kalimat keluar sekali per putaran. */ acak: readonly string[]; /** Penutup tiap putaran. Harus punya `celah`. */ tutup: string }
export interface Lawan { nama: string; gelar: string; hp: number; r: number }
export interface Babak {
  id: string; nama: string; tujuan: string; lagu: string;
  /** Serangan tidak mengurangi nyawa. Untuk pembuka. */ aman?: boolean; /** Pengali kerusakan. */ kuat: number;
  /** Tanpa lawan: kalimat diputar berurutan, lalu menang. */ urut?: readonly string[];
  /** Boss. Nyawanya dibagi rata antar fase. */ lawan?: Lawan; fase?: readonly Fase[];
  /** Boleh dilewati dari layar gagal. */ bolehLewat?: boolean;
  /** Persen menang bot santai yang dianggap pas, dari 200 kali main. */ santai?: readonly [number, number];
  ucap?: Partial<Record<'datang' | 'marah' | 'hampir' | 'kalah', readonly Kata[]>>;
  /** Kabar pendek pada ketukan tertentu. */ kabar?: readonly (readonly [number, string])[];
  siapkan?: (d: Laga) => void;
  /** Mekanik khas, dipanggil tiap langkah sebelum kapal bergerak. Mengubah `d.pengali`, `d.dorong`, `d.khas`, atau memanggil `lukai`. */ khas?: (d: Laga, m: Masukan) => void;
  /** Ukuran mekanik khas di layar, atau null kalau sedang tidak ada. `isi` 0 sampai 1. */ meter?: (d: Laga) => { nama: string; isi: number } | null;
}
export interface Opsi { id: string; nama: string; /** Risikonya, tampil sebelum dipilih. */ risiko: string; akibat: readonly Kata[] }
export type Adegan = { jenis: 'cerita'; baris: readonly Kata[] } | { jenis: 'main'; babak: Babak } | { jenis: 'pilih'; tanya: string; opsi: readonly [Opsi, Opsi] };
export interface DefPlanet {
  id: string; nama: string; rasa: string;
  /** Lagu dan tokoh baru. Yang sudah ada di game utama tinggal disebut namanya. */ lagu: Readonly<Record<string, DefLagu>>; tokoh: Readonly<Record<string, DefTokoh>>;
  serangan: Readonly<Record<string, DefSerangan>>; kalimat: Readonly<Record<string, Kalimat>>;
  /** Nama dan kiat untuk luka yang bukan dari serangan, misalnya panas. */ sebab?: Readonly<Record<string, { nama: string; kiat: string }>>;
  alur: readonly Adegan[];
  /** Kepandaian tambahan bot untuk mekanik khas planet ini. */ akal?: (d: Laga, m: Masukan) => Masukan;
}
export const daftarBabak = (p: DefPlanet): Babak[] => p.alur.flatMap((a) => a.jenis === 'main' ? [a.babak] : []);
