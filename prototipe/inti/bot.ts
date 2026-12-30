// Pemain otomatis untuk semua planet. Melihat hanya yang sudah terlihat pemain, dan reaksinya ditunda seperti manusia.
import { buatAcak } from '../../src/aturan/acak.ts';
import type { Masukan } from '../../src/aturan/simulasi.ts';
import { BATAS, DT } from '../../src/aturan/tetap.ts';
import { HARGA, bendaUtuh, hargaHindar, lawanTerdekat, sedangOleng } from './laga.ts';
import type { Laga } from './laga.ts';
import { dalamSerangan, jarakBenda, pada } from './serangan.ts';

/** reaksi dan pikir dalam detik; sigap: peluang menghindar saat gawat; jarak: selisih aman yang dijaga. */
const PROFIL = { santai: { reaksi: 0.32, sigap: 0.15, pikir: 0.4, jarak: 0.3, goyang: 2.4 }, jago: { reaksi: 0.2, sigap: 0.85, pikir: 0.1, jarak: 1.1, goyang: 0 } } as const;
export type Profil = keyof typeof PROFIL;
export const TANPA: Masukan = { x: 0, y: 0, tembak: false, hindar: false, pulih: false, kilat: false };

export function buatBot(profil: Profil = 'jago', benih = 1): (d: Laga) => Masukan {
  const p = PROFIL[profil], acak = buatAcak(benih), antre: Masukan[] = Array.from({ length: Math.round(p.reaksi / DT) }, () => TANPA);
  let tunggu = 0, tx = 0, ty = -2, tembak = false; const dinilai = new Set<number>();
  const cari = (d: Laga) => {
    const ada = d.serangan.filter((s) => s.tampil && d.ketuk < s.t + s.def.lama), dekat = Math.min(...ada.map((s) => Math.max(s.t, d.ketuk))), l = lawanTerdekat(d);
    let baik = Infinity;
    for (let x = -BATAS.x + 1; x < BATAS.x; x += 1.5) for (let y = -BATAS.y + 1; y < BATAS.y; y += 1.5) {
      let n = Math.hypot(x - d.x, y - d.y) + (l ? Math.max(0, Math.abs(x - l.x) - 4) * 0.7 : Math.abs(x) * 0.1) + Math.abs(y) * 0.05 + (d.planet.nilai?.(d, x, y) ?? 0);
      for (const s of ada) if (dalamSerangan(pada(s, d.ketuk + 0.4), x, y, p.jarak)) n += Math.max(s.t, d.ketuk) - dekat < 0.6 ? 200 : 40;
      if (n < baik) { baik = n; tx = x; ty = y; }
    }
    tx += (acak() - 0.5) * p.goyang; ty += (acak() - 0.5) * p.goyang;
  };
  return (d) => {
    if ((tunggu -= DT) <= 0) { tunggu = p.pikir; cari(d); }
    const dx = tx - d.x, dy = ty - d.y, jauh = Math.hypot(dx, dy), m: Masukan = { ...TANPA };
    if (Math.abs(dx) > 0.5) m.x = Math.sign(dx); if (Math.abs(dy) > 0.5) m.y = Math.sign(dy);
    // Letak saat perintah ini sampai di kapal.
    const n = p.reaksi, bisa = Math.min(1, n * HARGA.laju / (jauh || 1)), nx = d.x + dx * bisa, ny = d.y + dy * bisa, nanti = d.ketuk + (n + 0.05) / d.spb;
    const gawat = d.serangan.find((s) => s.tampil && nanti >= s.t && nanti < s.t + s.def.lama && dalamSerangan(pada(s, nanti), nx, ny));
    if (gawat && !dinilai.has(gawat.no)) { dinilai.add(gawat.no); if (acak() < p.sigap && d.tenaga > hargaHindar(d)) m.hindar = true; }
    const genting = d.serangan.some((s) => s.tampil && s.t - d.ketuk < 1 && d.ketuk < s.t + s.def.lama && dalamSerangan(pada(s, d.ketuk), d.x, d.y));
    const l = lawanTerdekat(d), benda = bendaUtuh(d).some((s) => Math.abs(s.x - d.x) < 4.5 && jarakBenda(s, d.ketuk, d.spb) < 75);
    tembak = (benda || !!l && !genting && Math.abs(d.x - l.x) < 6.5) && !sedangOleng(d) && d.tenaga > (tembak ? 32 : 70);
    m.tembak = tembak;
    if (d.nyawa < 50 && d.sel > 0 && !d.pulihSampai && !d.serangan.some((s) => s.tampil && s.t - d.ketuk < 1.8)) m.pulih = true;
    antre.push(d.planet.akal?.(d, m, profil) ?? m);
    return antre.shift()!;
  };
}
