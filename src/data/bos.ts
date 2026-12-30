// Boss Bumi. Tiap boss punya lagu dan jurus sendiri yang tidak dipakai boss lain. Isi jurusnya di pola.ts.
import type { DefBos } from './tipe.ts';

export const PANEN: DefBos = {
  id: 'panen', nama: 'Panen-07', gelar: 'Mesin yang lupa dimatikan', hp: 1500, radius: 4.2, kuat: 0.8, lagu: 'panen', serpih: 80,
  fase: [{ acak: ['tinjuGantian', 'buangRongsok', 'duaTangan'], tutup: 'istirahat' }, { acak: ['tinjuTahan', 'banBerjalan', 'bongkarMuatan', 'duaTangan'], tutup: 'lembur' }],
};
export const SIPIR: DefBos = {
  id: 'sipir', nama: 'Sipir Gembok', gelar: 'Penjaga gerbang Bulan', hp: 2100, radius: 3.6, kuat: 1, lagu: 'sipir', serpih: 90,
  fase: [{ acak: ['pasalBaris', 'pasalJarak', 'pasalDiam', 'pasalJalan'], tutup: 'ngecap' }, { acak: ['barisDiam', 'pasalGembok', 'jalanJarak', 'pasalJarak'], tutup: 'ngecapBuru' }],
};
export const PURNAMA: DefBos = {
  id: 'purnama', nama: 'Purnama', gelar: 'Penjaga Bumi', hp: 5000, radius: 6.5, kuat: 1.9, lagu: 'purnama', serpih: 0,
  fase: [{ acak: ['tigaCincin', 'pasangNaik', 'tarikan'], tutup: 'nahanDiri' }, { acak: ['gerhana', 'pasangSamping', 'tarikanTurun', 'tigaCincin'], tutup: 'ragu' }],
};
