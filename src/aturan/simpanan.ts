// Membaca dan menulis simpanan. Data dari browser tidak dipercaya: semuanya diperiksa ulang.
import { BENTUK, MODUL, TOKO } from '../data/barang.ts';
import type { IdModul, IdToko } from '../data/barang.ts';
import { PLANET, cariLevel } from '../data/planet.ts';
import { BEKAL, SENJATA } from '../data/senjata.ts';
import type { DefLevel } from '../data/tipe.ts';
import type { IdBekal, IdSenjata } from '../data/senjata.ts';
import { batasStat, daftarStat, simpananBaru } from './progres.ts';
import type { Simpanan } from './progres.ts';

export const KUNCI = 'lintas-planet';

const angka = (v: unknown, maks = 1e9) => typeof v === 'number' && Number.isFinite(v) ? Math.min(maks, Math.max(0, Math.floor(v))) : 0;
const objek = (v: unknown): Record<string, unknown> => v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : {};
/** Hanya id yang memang ada di daftar, tanpa kembar. */
const pilihan = <T extends string>(v: unknown, daftar: Record<T, unknown>): T[] => Array.isArray(v) ? [...new Set(v)].filter((m): m is T => typeof m === 'string' && Object.hasOwn(daftar, m)) : [];
const modul = (v: unknown) => pilihan<IdModul>(v, MODUL);

/** null berarti teksnya bukan simpanan game ini. Versi baru: tambahkan perubahan dari versi lama di sini. */
export function bacaSimpanan(teks: string): Simpanan | null {
  let mentah: unknown;
  try { mentah = JSON.parse(teks); } catch { return null; }
  const m = objek(mentah);
  if (m.versi !== 1) return null;
  const s = simpananBaru(), stat = objek(m.stat), toko = objek(m.toko);
  s.bank = angka(m.bank); s.inti = angka(m.inti, 12); s.mati = angka(m.mati); s.uji = angka(m.uji);
  s.bentuk = angka(m.bentuk, BENTUK.length - 1);
  s.prolog = m.prolog === true;
  s.tamat = m.tamat === true;
  for (const id of daftarStat) s.stat[id] = angka(stat[id], batasStat(s));
  for (const id of Object.keys(TOKO) as IdToko[]) s.toko[id] = angka(toko[id], TOKO[id].harga.length);
  s.modul = modul(m.modul);
  s.dipasang = modul(m.dipasang).filter((x) => s.modul.includes(x)).slice(0, 2 + s.toko.slot);
  s.gudang = ['stempel', ...pilihan<IdSenjata>(m.gudang, SENJATA).filter((x) => x !== 'stempel')];
  s.senjata = s.gudang.find((x) => x === m.senjata) ?? 'stempel';
  const semua = PLANET.flatMap((p) => p.level.map((l) => l.id));
  s.selesai = Array.isArray(m.selesai) ? semua.filter((id) => (m.selesai as unknown[]).includes(id)) : [];
  const daftarSurat = PLANET.flatMap((p) => p.level.filter((l) => l.surat).map((l) => l.id));
  s.surat = Array.isArray(m.surat) ? daftarSurat.filter((id) => (m.surat as unknown[]).includes(id)) : [];
  s.diantar = Array.isArray(m.diantar) ? s.surat.filter((id) => (m.diantar as unknown[]).includes(id)) : [];
  const jauh = Object.fromEntries(PLANET.slice(1).map((q) => [q.id, 1])); s.tiba = pilihan(m.tiba, jauh); s.usai = pilihan(m.usai, jauh);
  const pilih = objek(m.pilih), nilai = objek(m.nilai);
  for (const l of PLANET.flatMap((q): readonly DefLevel[] => q.level)) {
    const o = l.pilihan?.opsi.find((q) => q.id === pilih[l.pilihan!.id]); if (o) s.pilih[l.pilihan!.id] = o.id;
    l.stage.forEach((_, i) => { const n = angka(nilai[`${l.id}/${i}`], 3); if (n) s.nilai[`${l.id}/${i}`] = n; });
  }
  const p = objek(m.perjalanan);
  if (typeof p.level === 'string' && semua.includes(p.level)) {
    const palka = objek(p.palka), b = objek(p.bangkai), akhir = cariLevel(p.level).stage.length - 1;
    s.perjalanan = {
      level: p.level, stage: angka(p.stage, akhir),
      palka: { serpih: angka(palka.serpih), modul: modul(palka.modul).filter((x) => !s.modul.includes(x)) },
      bangkai: angka(b.serpih) > 0 ? { stage: angka(b.stage, akhir), jarak: angka(b.jarak), serpih: angka(b.serpih) } : null,
      bekal: pilihan<IdBekal>(p.bekal, BEKAL), tawaran: pilihan<IdBekal>(p.tawaran, BEKAL).slice(0, 3),
      matiDi: typeof p.matiDi === 'number' ? angka(p.matiDi) : null,
    };
  }
  // Simpanan lama belum punya planet. Perjalanan yang sedang jalan menentukan tempatnya.
  const di = s.perjalanan ? PLANET.find((q) => q.level.some((l) => l.id === s.perjalanan!.level))!.id : m.planet;
  if (typeof di === 'string' && (s.tiba.includes(di) || s.perjalanan)) s.planet = di;
  return s;
}
