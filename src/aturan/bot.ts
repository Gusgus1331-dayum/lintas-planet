// Pemain otomatis untuk uji keseimbangan dan uji layar. Reaksinya sengaja ditunda seperti manusia.
import { BATAS, DIAM, DT, JARI_BATU, adalahRintangan, laserMenyala, sasaran, selaRintangan } from './simulasi.ts';
import type { Dunia, Masukan } from './simulasi.ts';
import { buatAcak } from './acak.ts';

const ARAH = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]] as const;

/** reaksi: detik; sigap: peluang menghindar saat gawat; pikir: jeda antar keputusan arah. */
export const PROFIL = {
  santai: { reaksi: 0.32, sigap: 0.06, pikir: 0.32 },
  jago: { reaksi: 0.2, sigap: 0.8, pikir: 0.1 },
} as const;

export function buatBot(benih = 1, profil: keyof typeof PROFIL = 'jago'): (d: Dunia) => Masukan {
  const { reaksi, sigap, pikir } = PROFIL[profil];
  const acak = buatAcak(benih), antre: Masukan[] = [], tunda = Math.round(reaksi / DT);
  let tahan = 0, arah: readonly [number, number] = ARAH[0], aman = true, incar = [0, 0];

  const bahaya = (d: Dunia, x: number, y: number, ax: number, ay: number): number => {
    let n = 0;
    const nilai = (px: number, py: number, t: number, r: number) => {
      const gerak = Math.min(t, 0.5) * d.kapal.laju;
      const sela = Math.hypot(px - Math.max(-BATAS.x, Math.min(BATAS.x, x + ax * gerak)), py - Math.max(-BATAS.y, Math.min(BATAS.y, y + ay * gerak))) - r - 0.9;
      if (sela < 1.4) n += (1.4 - sela) * (1.6 - Math.min(1.5, t));
    };
    for (const p of d.peluru) if (!p.kawan && p.z > 0) { const t = -p.z / p.vz; if (t < 1.3) nilai(p.x + p.vx * t, p.y + p.vy * t, t, p.r); }
    const jepit = (v: number, b: number) => Math.max(-b, Math.min(b, v));
    for (const t of d.tanda) nilai(t.x, t.y, t.t, JARI_BATU);
    for (const m of d.musuh) {
      if (adalahRintangan(m.jenis)) {
        const t = m.z / 40, gerak = Math.min(t, 1.2) * d.kapal.laju;
        if (m.z < -1 || t > 1.8 || (m.jenis === 'laser' && laserMenyala(m, d.waktu + t) === 'mati')) continue;
        const sela = selaRintangan(m, jepit(x + ax * gerak, BATAS.x), jepit(y + ay * gerak, BATAS.y)) - 0.9;
        if (sela < 1.2) n += (1.2 - Math.max(-6, sela)) * (2 - t);
      } else if (m.jenis === 'penyergap' && m.aba <= 0.1 && m.t > 1) nilai(m.tx, m.ty, m.z / 95, m.r);
      else if (m.z > 0 && m.z < 45 && m.jenis !== 'drone' && m.jenis !== 'maling') nilai(m.x, m.y, m.z / (m.jenis === 'nyamuk' ? 66 : 40), m.jenis === 'ranjau' ? 4 : m.r);
    }
    const b = d.bos;
    if (b?.serangan === 'terjang' && (b.keadaan === 'aba' || b.keadaan === 'serang')) nilai(b.tx, b.ty, b.keadaan === 'aba' ? b.t + 0.36 : b.t, b.def.radius);
    return n;
  };

  return (d) => {
    if ((tahan -= DT) <= 0) {
      tahan = pikir * (1 + acak() * 0.6);
      const b = d.bos;
      let tx = 0, ty = 0;
      if (b?.serangan === 'cincin' && b.keadaan === 'aba') { tx = b.tx; ty = b.ty; }
      else if (b) { tx = b.x; ty = b.y; }
      else {
        const diam = (q: Dunia['musuh'][number]) => q.jenis === 'puing' || q.jenis === 'ranjau' ? 200 : 0;
        const pintu = d.musuh.find((q) => q.jenis === 'pintu' && q.z > 0 && q.z < 75);
        const m = d.musuh.filter((q) => q.z > 8 && q.z < 110 && !adalahRintangan(q.jenis)).sort((p, q) => diam(p) + p.z - diam(q) - q.z)[0];
        const p = d.pungutan.filter((q) => q.z > 2 && q.z < (q.jenis === 'antar' || q.jenis === 'surat' ? 90 : 40)).sort((u, v) => u.z - v.z)[0];
        const o = pintu ?? p ?? m;
        if (o) { tx = o.x; ty = o.y; }
      }
      incar = [tx, ty];
      aman = ARAH.every((a) => bahaya(d, d.x, d.y, a[0], a[1]) === 0);
      let terbaik = Infinity;
      for (const a of ARAH) {
        const nilai = bahaya(d, d.x, d.y, a[0], a[1]) * 30 + Math.hypot(tx - d.x - a[0] * 3, ty - d.y - a[1] * 3) + acak() * 1.5;
        if (nilai < terbaik) { terbaik = nilai; arah = a; }
      }
    }
    const gawat = d.kebal <= 0 && (
      d.peluru.some((p) => !p.kawan && p.z > 0 && -p.z / p.vz < 0.3 + reaksi * 0.4 && Math.hypot(p.x + p.vx * 0.3 - d.x, p.y + p.vy * 0.3 - d.y) < p.r + 1.6) ||
      d.musuh.some((m) => m.z > 0 && m.z < 14 && Math.hypot(m.x - d.x, m.y - d.y) < m.r + 1.4) ||
      d.tanda.some((t) => t.t < 0.25 && Math.hypot(t.x - d.x, t.y - d.y) < JARI_BATU + 0.6) ||
      (d.bos?.serangan === 'sapu' && d.bos.keadaan === 'serang' && Math.abs(d.bos.tx - (d.bos.datar ? d.y : d.x)) < 2.2 + reaksi * 8) ||
      (d.bos?.serangan === 'terjang' && d.bos.keadaan === 'serang' && Math.hypot(d.bos.tx - d.x, d.bos.ty - d.y) < d.bos.def.radius + 1));
    // Kalau aman, setir halus ke sasaran seperti orang membidik.
    const setir = (v: number) => Math.max(-1, Math.min(1, v / 5));
    antre.push({
      x: aman ? setir(incar[0]! - d.x) : arah[0], y: aman ? setir(incar[1]! - d.y) : arah[1], hindar: gawat && acak() < sigap,
      tembak: sasaran(d) !== null && d.tenaga > d.kapal.biayaHindar + 12,
      pulih: d.nyawa < d.kapal.nyawaMaks * 0.45 && !gawat,
      kilat: d.kilat >= 100 && (d.bos ? d.bos.keadaan === 'pulih' : d.musuh.filter((m) => m.z > 10 && !adalahRintangan(m.jenis) && m.jenis !== 'puing').length > 2),
    });
    return antre.length > tunda ? antre.shift()! : DIAM;
  };
}
