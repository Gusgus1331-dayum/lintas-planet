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

// ---------- Mars. Kelemahan tiap boss ada di docs/MARS.md ----------
export const KOMPOR: DefBos = {
  id: 'kompor', nama: 'Kompor', gelar: 'Drone pengejek', hp: 2900, radius: 3.4, kuat: 0.7, lagu: 'kompor', serpih: 160, zirah: 0, jarak: 42,
  fase: [{ acak: ['ejekTeriak', 'ejekPercik', 'ejekCampur'], tutup: 'ambilNapas' }, { acak: ['volumePenuh', 'percikRentet', 'cekSuara'], tutup: 'ngosNgosan', lagu: 'kompor2' }],
};
export const KOMANDO: DefBos = {
  id: 'komando', nama: 'Radio Komando', gelar: 'Yang masih memimpin pawai', hp: 4600, radius: 5.4, kuat: 1.1, lagu: 'komando', serpih: 200, zirah: 0.35, jarak: 60,
  fase: [{ acak: ['majuJalan', 'balikKanan', 'salvoTiga'], tutup: 'hormat' }, { acak: ['lariTempat', 'tiangBendera', 'salvoTiang'], tutup: 'hormatBuru', lagu: 'komando2' }],
};
export const SUSTER: DefBos = {
  id: 'suster', nama: 'Suster Nol', gelar: 'Masih mencari pasien', hp: 5600, radius: 4.4, kuat: 1.2, lagu: 'suster', serpih: 220, gelisah: 0.5, jarak: 52,
  fase: [{ acak: ['suntikBaris', 'gantiPerban', 'ikutLampu'], tutup: 'matanyaTutup' }, { acak: ['suntikKejar', 'perbanRapat', 'lampuJarum'], tutup: 'matanyaBerat', lagu: 'suster2' }],
};
export const PENJAGA_MARS: DefBos = {
  id: 'fobos', nama: 'Fobos', gelar: 'Yang mendekat', hp: 6800, radius: 5.2, kuat: 2.1, lagu: 'penjaga', serpih: 0, gerak: 'kejar', jarak: 46,
  kembar: { id: 'deimos', nama: 'Deimos', gelar: 'Yang menjauh', hp: 6800, radius: 6.6, gerak: 'jauh', jarak: 72 },
  fase: [
    { acak: ['hantamDua', 'bidikPanjang', 'takSengaja'], tutup: 'bertengkar' },
    { acak: ['larasSendiri', 'tinjuPinjam', 'duaTanganDeimos'], tutup: 'panggilFobos', lagu: 'deimos' },
    { acak: ['larasAsal', 'hantamRentet', 'pinjamCampur'], tutup: 'panggilDeimos', lagu: 'fobos' },
  ],
};
