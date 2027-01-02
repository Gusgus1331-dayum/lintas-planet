// Kemajuan pemain: uang, upgrade, toko, dan aturan gagal. Semua fungsi mengembalikan simpanan baru.
import { BENTUK, MODUL, STAT, STAT_MAKS, STAT_MAKS_JAUH, TOKO, UJI_TERBANG, hargaAsing, hargaUpgrade } from '../data/barang.ts';
import type { IdModul, IdStat, IdToko } from '../data/barang.ts';
import { PLANET, cariLevel } from '../data/planet.ts';
import { BEKAL, BEKAL_MARS, SENJATA } from '../data/senjata.ts';
import type { DefPilihan, DefPlanet } from '../data/tipe.ts';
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
  /** Planet yang sedang ditinggali. */ planet: string; /** Planet selain Bumi yang pembukanya sudah ditonton, dan yang akhir ceritanya sudah. Bumi memakai `prolog` dan `tamat`. */ tiba: string[]; usai: string[];
  /** Jawaban tiap pilihan cerita. Ikut menentukan akhir game. */ pilih: Record<string, string>; /** Stage yang ditamatkan sejak upgrade terakhir, dihitung setelah Bumi tamat. */ uji: number; /** Bintang tiap stage, kuncinya `level/stage`. */ nilai: Record<string, number>;
}

export const simpananBaru = (): Simpanan => ({
  versi: 1, bank: 0, inti: 0, stat: { lambung: 0, reaktor: 0, meriam: 0, sirip: 0 }, bentuk: 0,
  modul: [], dipasang: [], toko: { sel: 0, asuransi: 0, kacamata: 0, slot: 0 }, senjata: 'stempel', gudang: ['stempel'],
  selesai: [], prolog: false, tamat: false, surat: [], diantar: [], mati: 0, perjalanan: null,
  planet: 'bumi', tiba: [], usai: [], pilih: {}, uji: 0, nilai: {},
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

export const batasStat = (s: Pick<Simpanan, 'tamat'>) => s.tamat ? STAT_MAKS_JAUH : STAT_MAKS;
/** Berapa stage yang harus diterbangi untuk satu upgrade. Di Bumi bebas. */
export const stagePerUpgrade = (s: Pick<Simpanan, 'tamat' | 'usai'>) => !s.tamat ? 0 : s.usai.includes('mars') ? UJI_TERBANG.jauh : UJI_TERBANG.mars;
/** Sisa stage sebelum Mbok mau mengelas lagi. */
export const sisaUji = (s: Simpanan) => Math.max(0, stagePerUpgrade(s) - s.uji);
export const bisaUpgrade = (s: Simpanan, id: IdStat) => !sisaUji(s) && s.stat[id] < batasStat(s) && s.bank >= hargaUpgrade(totalUpgrade(s));
export const upgrade = (s: Simpanan, id: IdStat) => !bisaUpgrade(s, id) ? s : ubah(s, (b) => {
  b.bank -= hargaUpgrade(totalUpgrade(s));
  b.uji -= stagePerUpgrade(s);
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
export function tawarkanBekal(punya: readonly IdBekal[], acak: () => number = Math.random, amarah = false): IdBekal[] {
  const sisa = (Object.keys(BEKAL) as IdBekal[]).filter((b) => !punya.includes(b) && (amarah || !BEKAL_MARS.includes(b))), pilih: IdBekal[] = [];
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

// ---------- Planet ----------
export const cariPlanet = (id: string): DefPlanet => PLANET.find((p) => p.id === id) ?? PLANET[0];
export const planetLevel = (level: string): DefPlanet => PLANET.find((p) => p.level.some((l) => l.id === level)) ?? PLANET[0];
/** Pembuka planet itu sudah ditonton. */
export const sudahTiba = (s: Simpanan, planet: string) => planet === 'bumi' ? s.prolog : s.tiba.includes(planet);
export const catatTiba = (s: Simpanan, planet: string) => ubah(s, (b) => { b.planet = planet; if (planet === 'bumi') b.prolog = true; else if (!b.tiba.includes(planet)) b.tiba.push(planet); });
/** Akhir cerita penuh planet itu sudah ditonton. */
export const sudahUsai = (s: Simpanan, planet: string) => planet === 'bumi' ? s.tamat : s.usai.includes(planet);
export const catatUsai = (s: Simpanan, planet: string) => ubah(s, (b) => { if (planet === 'bumi') b.tamat = true; else if (!b.usai.includes(planet)) b.usai.push(planet); });
/** Planet berikutnya terbuka setelah cerita planet sebelumnya selesai. */
export function planetTerbuka(s: Simpanan, planet: string): boolean { const i = PLANET.findIndex((p) => p.id === planet); return i === 0 || i > 0 && (sudahTiba(s, planet) || sudahUsai(s, PLANET[i - 1]!.id)); }
export const pindahPlanet = (s: Simpanan, planet: string) => !planetTerbuka(s, planet) || s.perjalanan ? s : ubah(s, (b) => { b.planet = planet; });

/** Pilihan yang harus dijawab sebelum stage ini, kalau ada. */
export function pilihanDi(s: Simpanan, level: string, stage: number): DefPilihan | null { const p = cariLevel(level).pilihan; return p && p.sebelum === stage && !s.pilih[p.id] ? p : null; }
export const jawab = (s: Simpanan, p: DefPilihan, opsi: string) => !p.opsi.some((o) => o.id === opsi) ? s : ubah(s, (b) => { b.pilih[p.id] = opsi; });
const jawaban = (s: Simpanan, level: string) => { const p = cariLevel(level).pilihan; return p?.opsi.find((o) => o.id === s.pilih[p.id]); };
/** Bagian nyawa di awal stage. Akibat pilihan cuma berlaku sampai levelnya selesai. */
export const nyawaAwal = (s: Simpanan, level: string, stage: number) => cariLevel(level).pilihan?.sebelum === stage && !s.selesai.includes(level) ? jawaban(s, level)?.nyawa ?? 1 : 1;
/** Kalimat tambahan di akhir level, menurut pilihannya. */
export const tamatPilihan = (s: Simpanan, level: string) => jawaban(s, level)?.tamat ?? [];

/** Bintang satu stage: selesai, nyawa tersisa minimal 60%, dan lagunya penuh. */
export const hitungNilai = (nyawa: number, lapis: number) => 1 + +(nyawa >= 0.6) + +(lapis >= 3);
export const catatNilai = (s: Simpanan, level: string, stage: number, n: number) => (s.nilai[`${level}/${stage}`] ?? 0) >= n ? s : ubah(s, (b) => { b.nilai[`${level}/${stage}`] = n; });

// ---------- Level dan stage ----------
export function terbuka(s: Simpanan, id: string): boolean {
  const l = cariLevel(id), planet = planetLevel(id);
  if (!sudahTiba(s, planet.id)) return false;
  if (l.bos) return true; // boss boleh dicoba kapan saja, siap atau tidak
  if (l.epilog) return planet.level.some((q) => q.bos && s.selesai.includes(q.id));
  if (l.butuh) return s.selesai.includes(id) || l.butuh.some((q) => s.selesai.includes(q));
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
  if (b.tamat) b.uji++;
  if (p.stage < lv.stage.length - 1) { p.stage++; p.tawaran = tawarkanBekal(p.bekal, acak, !!lv.stage[p.stage]!.amarah); return; }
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
export const siapTamat = (s: Simpanan, planet: DefPlanet) => !sudahUsai(s, planet.id) && planet.level.every((l) => l.epilog || s.selesai.includes(l.id));

export const daftarStat = Object.keys(STAT) as IdStat[];
