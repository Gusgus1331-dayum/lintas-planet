import type { IdBekal, IdSenjata } from '../data/senjata.ts';
import type { Simpanan } from './progres.ts';

export interface Kapal {
  nyawaMaks: number; tenagaMaks: number; pulihTenaga: number; kerusakan: number; laju: number;
  kebal: number; biayaHindar: number; sel: number; tahan: number; bidik: number;
  magnet: number; serap: number; sapu: boolean; bentuk: number;
  /** Jumlah semua upgrade. */ upgrade: number;
  /** Pengali isi Paket Kilat. */ isiKilat: number; /** Pengali sakit menabrak rintangan. */ helm: number; /** Pengali lebar waktu hindaran tepat. */ tepat: number; kacamata: boolean;
  senjata: IdSenjata; /** Jumlah peluru sekali tembak, 1 sampai 4. Kerusakan totalnya tetap `kerusakan`. */ laras: number;
  /** Pengali lebar waktu hindaran pas ketukan. */ pas: number; /** Pengali sakit rongsokan yang dipantulkan. */ balik: number;
  /** Tambahan kerusakan per lapis lagu. */ perLapis: number; /** Tembakan pertama tiap ketukan dua kali lebih sakit. */ kerupuk: boolean; /** Irama tidak turun saat kena. */ kaset: boolean;
  /** Pukulan yang ditahan penuh tiap stage. */ perisai: number; /** Tembakan setelah hindaran pas ketukan dua kali lebih sakit. */ gema: boolean;
  /** Mars. Pengali amarah turun, pengali amarah naik, dan pengali lama pasir masuk. */ reda: number; amarahNaik: number; saring: number; sumbu: boolean; mulaiPanas: boolean; kelambu: boolean;
}

/** Yang menentukan wujud kapal di layar. */
export interface Rupa { bentuk: number; stat: Simpanan['stat']; senjata: IdSenjata; laras: number; modul: Simpanan['dipasang'] }

export type BahanKapal = Pick<Simpanan, 'stat' | 'bentuk' | 'dipasang' | 'toko' | 'senjata'> & { perjalanan?: Simpanan['perjalanan'] };
/** Meriam tingkat 2 dan 4 menambah laras, begitu juga wujud kedua. */
export const jumlahLaras = (s: Pick<Simpanan, 'stat' | 'bentuk'>) => 1 + +(s.stat.meriam >= 2) + +(s.stat.meriam >= 4) + +(s.bentuk >= 1);
export const rupaKapal = (s: BahanKapal): Rupa => ({ bentuk: s.bentuk, stat: s.stat, senjata: s.senjata, laras: jumlahLaras(s), modul: s.dipasang });

/** Angka akhir kapal dari upgrade, bentuk, modul yang dipasang, dan bekal perjalanan. */
export function rakitKapal(s: BahanKapal): Kapal {
  const pakai = (m: Simpanan['dipasang'][number]) => s.dipasang.includes(m), bawa = (b: IdBekal) => !!s.perjalanan?.bekal.includes(b);
  return {
    nyawaMaks: 100 + 28 * s.stat.lambung,
    tenagaMaks: 100 + 14 * s.stat.reaktor + (bawa('termos') ? 25 : 0),
    pulihTenaga: 32 * (1 + 0.07 * s.stat.reaktor) * (pakai('kapasitor') ? 1.25 : 1) * (bawa('termos') ? 1.2 : 1),
    kerusakan: 10 * (1 + 0.25 * s.stat.meriam) * (s.bentuk >= 3 ? 1.4 : s.bentuk >= 1 ? 1.25 : 1) * (bawa('kopi') ? 1.2 : 1),
    laju: 22 * (1 + 0.07 * s.stat.sirip) * (bawa('sandal') ? 1.12 : 1),
    kebal: 0.32 + 0.025 * s.stat.sirip + (pakai('jangkar') ? 0.15 : 0),
    biayaHindar: 26 - s.stat.sirip,
    sel: 3 + s.toko.sel + (bawa('roti') ? 1 : 0),
    tahan: (pakai('pelat') ? 0.85 : 1) * (bawa('payung') ? 0.88 : 1),
    bidik: pakai('pelacak') ? 5 : 2.5,
    magnet: pakai('magnet') ? 12 : 4.5,
    serap: (pakai('vampir') ? 4 : 0) + (bawa('jamu') ? 3 : 0),
    sapu: s.bentuk >= 2,
    bentuk: s.bentuk, upgrade: s.stat.lambung + s.stat.reaktor + s.stat.meriam + s.stat.sirip,
    isiKilat: (pakai('baterai') ? 1.4 : 1) * (bawa('stiker') ? 1.35 : 1),
    helm: pakai('helm') ? 0.5 : 1,
    tepat: pakai('cermin') ? 1.5 : 1,
    kacamata: s.toko.kacamata > 0,
    senjata: s.senjata, laras: jumlahLaras(s),
    pas: bawa('senter') ? 1.8 : 1, balik: bawa('karet') ? 2 : 1, perLapis: bawa('radio') ? 0.08 : 0, kerupuk: bawa('kerupuk'), kaset: bawa('kaset'),
    perisai: +(s.bentuk >= 3) + +pakai('piring'), gema: pakai('gema'),
    reda: pakai('radiator') ? 1.6 : 1, amarahNaik: bawa('eslilin') ? 0.7 : 1, saring: pakai('saringan') ? 2 : 1, sumbu: pakai('sumbu'), mulaiPanas: bawa('sambal'), kelambu: bawa('kelambu'),
  };
}
