// Kemajuan pemain: uang, upgrade, toko, dan aturan gagal. Semua fungsi mengembalikan simpanan baru.
import { BENTUK, MODUL, STAT, STAT_MAKS, TOKO, hargaAsing, hargaUpgrade } from '../data/barang.ts';
import type { IdModul, IdStat, IdToko } from '../data/barang.ts';
import { PLANET, cariLevel } from '../data/planet.ts';
import { BEKAL, SENJATA } from '../data/senjata.ts';
import type { IdBekal, IdSenjata } from '../data/senjata.ts';

/** Bagian kargo yang selamat saat gagal. Sisanya (75%) hilang. */
export const SISA_KARGO = 0.25;
/** Bonus tamat saat level diulang untuk mengumpulkan serpih. */
const BONUS_ULANG = 0.35;

export interface Bangkai { stage: number; jarak: number; serpih: number }
export interface Perjalanan {
  level: string; stage: number;
  /** Belum aman sampai level tamat. */ palka: { serpih: number; modul: IdModul[] };
  bangkai: Bangkai | null;
  /** Bekal yang dibawa sampai perhentian ini selesai, dan tiga tawaran yang belum dipilih. */ bekal: IdBekal[]; tawaran: IdBekal[];
  /** Terisi saat kapal hancur dan pemain belum memilih. */ matiDi: number | null;
}
export interface Simpanan {
  versi: 1; bank: number; inti: number; stat: Record<IdStat, number>; bentuk: number;
  modul: IdModul[]; dipasang: IdModul[]; toko: Record<IdToko, number>;
  /** Senjata yang dipakai, dan semua yang dimiliki. */ senjata: IdSenjata; gudang: IdSenjata[];
  selesai: string[]; prolog: boolean;
  /** Akhir cerita penuh sudah ditonton. */ tamat: boolean;
  /** Id level yang Surat Telat-nya sudah ditemukan dan sudah diantar. */ surat: string[]; diantar: string[]; mati: number; perjalanan: Perjalanan | null;
}

export const simpananBaru = (): Simpanan => ({
  versi: 1, bank: 0, inti: 0, stat: { lambung: 0, reaktor: 0, meriam: 0, sirip: 0 }, bentuk: 0,
  modul: [], dipasang: [], toko: { sel: 0, asuransi: 0, kacamata: 0, slot: 0 }, senjata: 'stempel', gudang: ['stempel'],
  selesai: [], prolog: false, tamat: false, surat: [], diantar: [], mati: 0, perjalanan: null,
});

function ubah(s: Simpanan, f: (b: Simpanan) => void): Simpanan {
  const b = structuredClone(s);
  f(b);
  return b;
}
function jalan(s: Simpanan): Perjalanan {
  if (!s.perjalanan) throw new Error('Tidak ada perjalanan aktif. Panggil mulaiLevel dulu.');
  return s.perjalanan;
}

// ---------- Hangar ----------
export const totalUpgrade = (s: Simpanan) => Object.values(s.stat).reduce((a, b) => a + b, 0);
export const jumlahSlot = (s: Simpanan) => 2 + s.toko.slot;

export const bisaUpgrade = (s: Simpanan, id: IdStat) => s.stat[id] < STAT_MAKS && s.bank >= hargaUpgrade(totalUpgrade(s));
export const upgrade = (s: Simpanan, id: IdStat) => !bisaUpgrade(s, id) ? s : ubah(s, (b) => {
  b.bank -= hargaUpgrade(totalUpgrade(s));
  b.stat[id]++;
});

export function bisaBerubah(s: Simpanan): boolean {
  const n = BENTUK[s.bentuk + 1];
  return !!n && totalUpgrade(s) >= n.butuhTotal && s.inti >= n.butuhInti && s.bank >= n.harga;
}
export const berubah = (s: Simpanan) => !bisaBerubah(s) ? s : ubah(s, (b) => {
  b.bentuk++;
  b.bank -= BENTUK[b.bentuk]!.harga;
});

export const hargaToko = (s: Simpanan, id: IdToko): number | null => TOKO[id].harga[s.toko[id]] ?? null;
export function bisaBeliToko(s: Simpanan, id: IdToko): boolean {
  const h = hargaToko(s, id);
  return h !== null && s.bank >= h;
}
export const beliToko = (s: Simpanan, id: IdToko) => !bisaBeliToko(s, id) ? s : ubah(s, (b) => {
  b.bank -= hargaToko(s, id)!;
  b.toko[id]++;
});

/** Modul bekas di lapak Togar: hanya yang pernah ditawarkan di level yang sudah tamat. */
export const modulLapak = (s: Simpanan): IdModul[] => [...new Set(PLANET.flatMap((p) => p.level).filter((l) => s.selesai.includes(l.id)).flatMap((l) => l.dagangan))];
export const bisaBeliAsing = (s: Simpanan, id: IdModul) => !s.modul.includes(id) && modulLapak(s).includes(id) && s.bank >= hargaAsing(id);
export const beliAsing = (s: Simpanan, id: IdModul) => !bisaBeliAsing(s, id) ? s : ubah(s, (b) => {
  b.bank -= hargaAsing(id);
  b.modul.push(id);
  if (b.dipasang.length < jumlahSlot(b)) b.dipasang.push(id);
});

export const bisaBeliSenjata = (s: Simpanan, id: IdSenjata) => !s.gudang.includes(id) && s.bank >= SENJATA[id].harga;
/** Senjata baru langsung dipakai. Yang sudah dimiliki tinggal ditukar. */
export const pilihSenjata = (s: Simpanan, id: IdSenjata) => s.gudang.includes(id) ? ubah(s, (b) => { b.senjata = id; }) : !bisaBeliSenjata(s, id) ? s : ubah(s, (b) => {
  b.bank -= SENJATA[id].harga;
  b.gudang.push(id); b.senjata = id;
});

/** Tiga bekal yang belum dibawa. */
export function tawarkanBekal(punya: readonly IdBekal[], acak: () => number = Math.random): IdBekal[] {
  const sisa = (Object.keys(BEKAL) as IdBekal[]).filter((b) => !punya.includes(b)), pilih: IdBekal[] = [];
  while (pilih.length < 3 && sisa.length) pilih.push(...sisa.splice(Math.floor(acak() * sisa.length), 1));
  return pilih;
}
export const ambilBekal = (s: Simpanan, id: IdBekal) => !s.perjalanan?.tawaran.includes(id) ? s : ubah(s, (b) => {
  const p = jalan(b); p.bekal.push(id); p.tawaran = [];
});

export const temukanSurat = (s: Simpanan, level: string) => s.surat.includes(level) || !cariLevel(level).surat ? s : ubah(s, (b) => { b.surat.push(level); });
export const antarSurat = (s: Simpanan, level: string) => !s.surat.includes(level) || s.diantar.includes(level) ? s : ubah(s, (b) => {
  b.diantar.push(level);
  b.bank += cariLevel(level).surat!.upah;
});

export const pasangModul = (s: Simpanan, id: IdModul) => ubah(s, (b) => {
  if (b.dipasang.includes(id)) b.dipasang = b.dipasang.filter((m) => m !== id);
  else if (b.modul.includes(id) && b.dipasang.length < jumlahSlot(b)) b.dipasang.push(id);
});

// ---------- Level dan stage ----------
export function terbuka(s: Simpanan, id: string): boolean {
  const l = cariLevel(id), planet = PLANET.find((p) => p.level.includes(l))!;
  if (!s.prolog) return false;
  if (l.bos) return true; // boss boleh dicoba kapan saja, siap atau tidak
  if (l.epilog) return planet.level.some((q) => q.bos && s.selesai.includes(q.id));
  const urut = planet.level.filter((q) => !q.bos && !q.epilog).map((q) => q.id), i = urut.indexOf(id);
  // Level yang pernah ditamatkan tetap terbuka, walau versi baru menyisipkan level sebelum dia.
  return i === 0 || s.selesai.includes(id) || s.selesai.includes(urut[i - 1]!);
}

export const mulaiLevel = (s: Simpanan, id: string) => !terbuka(s, id) ? s : ubah(s, (b) => {
  b.perjalanan = { level: id, stage: 0, palka: { serpih: 0, modul: [] }, bangkai: null, bekal: [], tawaran: [], matiDi: null };
});

export const bisaBeliModul = (s: Simpanan, id: IdModul) => {
  const p = jalan(s);
  return !s.modul.includes(id) && !p.palka.modul.includes(id) && p.palka.serpih >= MODUL[id].harga;
};
export const beliModul = (s: Simpanan, id: IdModul) => !bisaBeliModul(s, id) ? s : ubah(s, (b) => {
  jalan(b).palka.serpih -= MODUL[id].harga;
  jalan(b).palka.modul.push(id);
});

/** Stage beres. Kalau itu stage terakhir, semua isi palka jadi aman. */
export const selesaiStage = (s: Simpanan, dapat: number, acak?: () => number) => ubah(s, (b) => {
  const p = jalan(b), lv = cariLevel(p.level);
  p.palka.serpih += dapat;
  p.bangkai = null;
  if (p.stage < lv.stage.length - 1) { p.stage++; p.tawaran = tawarkanBekal(p.bekal, acak); return; }
  const pertama = !b.selesai.includes(lv.id);
  b.bank += p.palka.serpih + Math.round(lv.bonus * (pertama ? 1 : BONUS_ULANG));
  b.modul.push(...p.palka.modul);
  for (const m of p.palka.modul) if (b.dipasang.length < jumlahSlot(b)) b.dipasang.push(m);
  if (pertama) { b.inti += lv.inti; b.selesai.push(lv.id); }
  b.perjalanan = null;
});

/** Kapal hancur. Kargo belum dipotong: pemain memilih dulu lewat salah satu dari empat fungsi di bawah. */
export const hancur = (s: Simpanan, dapat: number, jarak: number) => ubah(s, (b) => {
  const p = jalan(b);
  p.palka.serpih += dapat;
  p.matiDi = jarak;
  p.bangkai = null; // bangkai lama yang belum terambil hilang selamanya
  b.mati++;
});

export const nilaiPalka = (p: Perjalanan) => p.palka.serpih + p.palka.modul.reduce((a, m) => a + MODUL[m].harga, 0);
export const sisaPalka = (p: Perjalanan) => Math.floor(nilaiPalka(p) * SISA_KARGO);

/** Ulang dari stage yang sama. 75% nilai kargo tertinggal sebagai bangkai dan bisa diambil sekali. */
export const ulangStage = (s: Simpanan) => ubah(s, (b) => {
  const p = jalan(b), nilai = nilaiPalka(p), sisa = sisaPalka(p);
  p.bangkai = nilai > sisa ? { stage: p.stage, jarak: p.matiDi ?? 0, serpih: nilai - sisa } : null;
  p.palka = { serpih: sisa, modul: [] };
  p.matiDi = null;
});

/** Korbankan kemajuan stage: kargo utuh, tapi level diulang dari stage pertama. Bekalnya dipilih lagi di jalan. */
export const korbankanProgres = (s: Simpanan) => ubah(s, (b) => {
  Object.assign(jalan(b), { stage: 0, matiDi: null, bekal: [], tawaran: [] });
});

export const pakaiAsuransi = (s: Simpanan) => s.toko.asuransi < 1 ? s : ubah(s, (b) => {
  b.toko.asuransi--;
  jalan(b).matiDi = null;
});

/** Pulang di tengah level dihitung gagal: hanya 25% nilai kargo yang masuk bank. */
export const pulang = (s: Simpanan) => ubah(s, (b) => {
  b.bank += sisaPalka(jalan(b));
  b.perjalanan = null;
});

/** Boss kalah dan semua rekaman ditemukan, tapi akhir cerita penuh belum ditonton. */
export const siapTamat = (s: Simpanan, planet: typeof PLANET[number]) => !s.tamat && planet.level.every((l) => l.epilog || s.selesai.includes(l.id));

export const daftarStat = Object.keys(STAT) as IdStat[];
