// Simpanan prototipe. Kuncinya beda dari game utama, jadi kemajuan di Bumi tidak pernah tersentuh.
export const KUNCI = 'lintas-planet-prototipe', VERSI = 1;
export interface SimpananPrototipe { versi: typeof VERSI; /** Pilihan yang diambil di tiap planet. */ jejak: Record<string, string>; /** Planet yang pernah dibuka. */ dibuka: string[]; /** Nomor adegan terjauh di tiap planet. */ kemajuan: Record<string, number>; /** Boss yang pernah dikalahkan, misalnya 'mars/kompor'. */ menang: string[]; /** Yang dibawa antar babak di tiap planet, misalnya modul yang sudah dilepas. Cuma ada kalau planetnya memakainya. */ titipan?: Record<string, Record<string, number>> }
export const simpananBaru = (): SimpananPrototipe => ({ versi: VERSI, jejak: {}, dibuka: [], kemajuan: {}, menang: [] });
const objek = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const daftar = (v: unknown): string[] => Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === 'string'))] : [];
/** null kalau tidak terbaca. Bagian yang rusak diganti kosong, sisanya tetap dipakai. */
export function bacaSimpanan(teks: string): SimpananPrototipe | null {
  let v: unknown; try { v = JSON.parse(teks); } catch { return null; }
  if (!objek(v) || v.versi !== VERSI) return null;
  const isi = <T>(o: unknown, cocok: (x: unknown) => x is T) => Object.fromEntries(Object.entries(objek(o) ? o : {}).filter((e): e is [string, T] => cocok(e[1])));
  const angka = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x), titipan = Object.fromEntries(Object.entries(objek(v.titipan) ? v.titipan : {}).filter((e) => objek(e[1])).map(([p, t]) => [p, isi(t, angka)]));
  return {
    ...(Object.keys(titipan).length ? { titipan } : {}),
    versi: VERSI, jejak: isi(v.jejak, (x) => typeof x === 'string'), dibuka: daftar(v.dibuka), menang: daftar(v.menang),
    kemajuan: isi(v.kemajuan, (x): x is number => Number.isInteger(x) && (x as number) >= 0),
  };
}
export const bukaPlanet = (s: SimpananPrototipe, id: string): SimpananPrototipe => s.dibuka.includes(id) ? s : { ...s, dibuka: [...s.dibuka, id] };
export const catatMenang = (s: SimpananPrototipe, kunci: string): SimpananPrototipe => s.menang.includes(kunci) ? s : { ...s, menang: [...s.menang, kunci] };
export const catatKemajuan = (s: SimpananPrototipe, id: string, ke: number): SimpananPrototipe => ke <= (s.kemajuan[id] ?? 0) ? s : { ...s, kemajuan: { ...s.kemajuan, [id]: ke } };
export const catatJejak = (s: SimpananPrototipe, id: string, pilihan: string): SimpananPrototipe => ({ ...s, jejak: { ...s.jejak, [id]: pilihan } });
export const catatTitipan = (s: SimpananPrototipe, id: string, t: Record<string, number>): SimpananPrototipe => ({ ...s, titipan: { ...s.titipan, [id]: t } });

/** Satu-satunya yang menyentuh penyimpanan browser. Kalau diblokir, game tetap jalan tanpa mengingat. */
export function muat(): SimpananPrototipe {
  try {
    const teks = localStorage.getItem(KUNCI); if (!teks) return simpananBaru();
    const s = bacaSimpanan(teks); if (s) return s;
    localStorage.setItem(`${KUNCI}-rusak`, teks);
  } catch { /* penyimpanan diblokir */ }
  return simpananBaru();
}
export function tulis(s: SimpananPrototipe) { try { localStorage.setItem(KUNCI, JSON.stringify(s)); } catch { /* penyimpanan diblokir */ } }
