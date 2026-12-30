import type { Simpanan } from './progres.ts';

export interface Kapal {
  nyawaMaks: number; tenagaMaks: number; pulihTenaga: number; kerusakan: number; laju: number;
  kebal: number; biayaHindar: number; sel: number; tahan: number; bidik: number;
  magnet: number; serap: number; sapu: boolean; bentuk: number;
  /** Pengali isi Paket Kilat. */ isiKilat: number; /** Pengali sakit menabrak rintangan. */ helm: number; /** Pengali lebar waktu hindaran tepat. */ tepat: number; kacamata: boolean;
}

/** Angka akhir kapal dari upgrade, bentuk, dan modul yang dipasang. */
export function rakitKapal(s: Pick<Simpanan, 'stat' | 'bentuk' | 'dipasang' | 'toko'>): Kapal {
  const pakai = (m: Simpanan['dipasang'][number]) => s.dipasang.includes(m);
  return {
    nyawaMaks: 100 + 28 * s.stat.lambung,
    tenagaMaks: 100 + 14 * s.stat.reaktor,
    pulihTenaga: 32 * (1 + 0.07 * s.stat.reaktor) * (pakai('kapasitor') ? 1.25 : 1),
    kerusakan: 10 * (1 + 0.25 * s.stat.meriam) * (s.bentuk >= 1 ? 1.25 : 1),
    laju: 22 * (1 + 0.07 * s.stat.sirip),
    kebal: 0.32 + 0.025 * s.stat.sirip + (pakai('jangkar') ? 0.15 : 0),
    biayaHindar: 26 - s.stat.sirip,
    sel: 3 + s.toko.sel,
    tahan: pakai('pelat') ? 0.85 : 1,
    bidik: pakai('pelacak') ? 5 : 2.5,
    magnet: pakai('magnet') ? 12 : 4.5,
    serap: pakai('vampir') ? 4 : 0,
    sapu: s.bentuk >= 2,
    bentuk: s.bentuk,
    isiKilat: pakai('baterai') ? 1.4 : 1,
    helm: pakai('helm') ? 0.5 : 1,
    tepat: pakai('cermin') ? 1.5 : 1,
    kacamata: s.toko.kacamata > 0,
  };
}
