// Pemain otomatis untuk uji keseimbangan dan uji layar. Reaksinya sengaja ditunda seperti manusia.
import { batasPanas } from './amarah.ts';
import { kenaBahaya, menetap } from './bahaya.ts';
import { BATAS, DIAM, DT, adalahRintangan, laserMenyala, mengancam, sasaran, selaRintangan, tamengTurun } from './simulasi.ts';
import type { Dunia, Masukan } from './simulasi.ts';
import { buatAcak } from './acak.ts';

const ARAH = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]] as const;

/** reaksi: detik; sigap: peluang menghindar saat gawat; pikir: jeda antar keputusan arah. */
export const PROFIL = {
  santai: { reaksi: 0.32, sigap: 0.06, pikir: 0.32 },
  jago: { reaksi: 0.2, sigap: 0.8, pikir: 0.1 },
} as const;

/** Laju Sirip tingkat 3. Di atas ini tangan santai mulai kewalahan. */
const GESIT = 26.6;
export function buatBot(benih = 1, profil: keyof typeof PROFIL = 'jago'): (d: Dunia) => Masukan {
  const { reaksi, sigap, pikir } = PROFIL[profil];
  const acak = buatAcak(benih), antre: Masukan[] = [], tunda = Math.round(reaksi / DT);
  let tahan = 0, arah: readonly [number, number] = ARAH[0], aman = true, incar = [0, 0], turun = 1;

  const bahaya = (d: Dunia, x: number, y: number, ax: number, ay: number): number => {
    let n = 0;
    const nilai = (px: number, py: number, t: number, r: number) => {
      const gerak = Math.min(t, 0.5) * d.kapal.laju;
      const sela = Math.hypot(px - Math.max(-BATAS.x, Math.min(BATAS.x, x + ax * gerak)), py - Math.max(-BATAS.y, Math.min(BATAS.y, y + ay * gerak))) - r - 0.9;
      if (sela < 1.4) n += (1.4 - sela) * (1.6 - Math.min(1.5, t));
    };
    for (const p of d.peluru) if (!p.kawan && p.z > 0) { const t = -p.z / p.vz; if (t < 1.3) nilai(p.x + p.vx * t, p.y + p.vy * t, t, p.r); }
    const jepit = (v: number, b: number) => Math.max(-b, Math.min(b, v));
    for (const m of d.musuh) {
      if (adalahRintangan(m.jenis)) {
        const t = m.z / 40, gerak = Math.min(t, 1.2) * d.kapal.laju;
        if (m.z < -1 || t > 1.8 || (m.jenis === 'laser' && laserMenyala(m, d.ketuk + t / d.spb) === 'mati')) continue;
        const sela = selaRintangan(m, jepit(x + ax * gerak, BATAS.x), jepit(y + ay * gerak, BATAS.y)) - 0.9;
        if (sela < 1.2) n += (1.2 - Math.max(-6, sela)) * (2 - t);
      } else if (m.jenis === 'penyergap' && m.aba <= 0.1 && m.t > 1) nilai(m.tx, m.ty, m.z / 95, m.r);
      else if (m.jenis === 'regu') { if (m.t === 1 && m.z > 0) nilai(m.tx, m.ty, m.z / 80, m.r); }
      else if (m.z > 0 && m.z < 45 && m.jenis !== 'drone' && m.jenis !== 'maling' && m.jenis !== 'tameng') nilai(m.x, m.y, m.z / (m.jenis === 'nyamuk' ? 66 : 40), m.jenis === 'ranjau' ? 4 : m.r);
    }
    return n;
  };

  /** Bahaya berketukan yang sudah kelihatan dan letaknya sudah pasti. Yang masih mengincar atau masih pindah belum bisa dihindari siapa pun. */
  const terlihat = (d: Dunia) => d.bahaya.filter((b) => {
    const sisa = b.t - d.ketuk;
    return mengancam(b) && sisa < b.aba && sisa > -b.lama && sisa < 4 && (b.terkunci || !(b.kejarX.some(Boolean) || b.kejarY.some(Boolean))) && (sisa < 2 || (b.jenis !== 'pintuIrama' && b.jenis !== 'lengan'));
  });
  /** Titik aman terdekat dari semua yang akan mendarat. */
  const cariAman = (d: Dunia, tx: number, ty: number): [number, number] => {
    const dekat = terlihat(d); if (!dekat.length) return [tx, ty];
    const batu = d.musuh.filter((m) => adalahRintangan(m.jenis) && m.z > 0 && m.z < 55 && m.jenis !== 'laser');
    let x0 = tx, y0 = ty, terbaik = Infinity;
    for (let x = -15; x <= 15; x += 1.5) for (let y = -8; y <= 8; y += 1.6) {
      let n = Math.hypot(x - d.x, y - d.y) + Math.hypot(x - tx, y - ty) * 0.15;
      for (const b of dekat) if (kenaBahaya(b, x, y, 0.9, Math.max(b.t, d.ketuk + 0.6))) n += 90 / (1 + Math.max(0, b.t - d.ketuk));
      for (const m of batu) if (selaRintangan(m, x, y) < 1.6) n += 25;
      if (n < terbaik) { terbaik = n; x0 = x; y0 = y; }
    }
    return [x0, y0];
  };

  /** Jago menahan tembakan waktu itu merugikan. Santai kadang tetap terpancing, seperti orang. */
  const sabar = (d: Dunia): boolean => {
    const a = d.amarah, b = d.bos, gatal = profil === 'santai' && Math.floor(d.ketuk / 2) % 6 === 0;
    if (b?.def.zirah === 0 && b.keadaan !== 'datang' && !d.rehat) return gatal;
    if (!a) return true;
    if (a.macet) return gatal;
    if (b?.def.gelisah && !d.rehat && !a.ledak && a.nilai > batasPanas(d.kapal) - 8) return gatal;
    if (profil === 'santai') return true;
    if (!b && !tamengTurun(d.ketuk)) { const s = sasaran(d); if (s && d.musuh.some((m) => m === s && m.jenis === 'tameng')) return false; }
    return a.nilai <= 85 || a.ledak > 0 || !!d.rehat;
  };

  return (d) => {
    if ((tahan -= DT) <= 0) {
      tahan = pikir * (1 + acak() * 0.6);
      const b = d.bos;
      let tx = 0, ty = 0;
      if (b) { tx = b.x; ty = b.y; }
      else {
        const diam = (q: Dunia['musuh'][number]) => q.jenis === 'puing' || q.jenis === 'ranjau' ? 200 : 0;
        const pintu = d.musuh.find((q) => q.jenis === 'pintu' && q.z > 0 && q.z < 75);
        const m = d.musuh.filter((q) => q.z > 8 && q.z < 110 && !adalahRintangan(q.jenis)).sort((p, q) => diam(p) + p.z - diam(q) - q.z)[0];
        const p = d.pungutan.filter((q) => q.z > 2 && q.z < (q.jenis === 'antar' || q.jenis === 'surat' ? 90 : 40)).sort((u, v) => u.z - v.z)[0];
        const o = pintu ?? p ?? m;
        if (o) { tx = o.x; ty = o.y; }
      }
      const genting = terlihat(d).length > 0;
      [tx, ty] = cariAman(d, tx, ty);
      incar = [tx, ty];
      aman = ARAH.every((a) => bahaya(d, d.x, d.y, a[0], a[1]) === 0);
      let terbaik = Infinity;
      for (const a of ARAH) {
        const nilai = bahaya(d, d.x, d.y, a[0], a[1]) * 30 + Math.hypot(tx - d.x - a[0] * 3, ty - d.y - a[1] * 3) * (genting ? 6 : 1) + acak() * 1.5;
        if (nilai < terbaik) { terbaik = nilai; arah = a; }
      }
    }
    const gawat = d.kebal <= 0 && (
      d.peluru.some((p) => !p.kawan && p.z > 0 && -p.z / p.vz < 0.3 + reaksi * 0.4 && Math.hypot(p.x + p.vx * 0.3 - d.x, p.y + p.vy * 0.3 - d.y) < p.r + 1.6) ||
      d.musuh.some((m) => m.z > 0 && m.z < 14 && Math.hypot(m.x - d.x, m.y - d.y) < m.r + 1.4) ||
      d.bahaya.some((q) => mengancam(q) && (!menetap(q.jenis) || q.jenis === 'kereta') && q.t - d.ketuk > -q.lama && (q.t - d.ketuk) * d.spb < 0.12 + reaksi && kenaBahaya(q, d.x, d.y)));
    // Kalau aman, setir halus ke sasaran seperti orang membidik.
    const setir = (v: number, dorong: number) => Math.max(-1, Math.min(1, v / 4 - dorong / d.kapal.laju));
    // Kapal yang sangat gesit disetir lebih halus. Kalau tidak, reaksi yang telat bikin dia kebablasan terus.
    const halus = profil === 'santai' ? Math.min(1, GESIT / d.kapal.laju) : 1;
    let x = halus * (aman ? setir(incar[0]! - d.x, d.dorong[0]) : arah[0]), y = halus * (aman ? setir(incar[1]! - d.y, d.dorong[1]) : arah[1]);
    // Perintah Sipir dihitung mundur, jadi bisa ditaati tepat waktu walau reaksinya lambat.
    const p = d.perintah, taat = p !== null && (p.sisa * d.spb < reaksi + 0.12);
    if (taat && p.jenis === 'diam') x = y = 0;
    if (taat && p.jenis === 'jalan') { if (Math.abs(d.y) > 5) turun = -Math.sign(d.y); y = 0.8 * turun; }
    antre.push({
      x, y, hindar: gawat && !(taat && p.jenis === 'diam') && acak() < sigap,
      tembak: sasaran(d) !== null && d.tenaga > d.kapal.biayaHindar + 12 && sabar(d),
      pulih: d.nyawa < d.kapal.nyawaMaks * 0.45 && !gawat,
      kilat: d.kilat >= 100 && (d.bos ? d.bos.keadaan === 'rehat' : d.musuh.filter((m) => m.z > 10 && !adalahRintangan(m.jenis) && m.jenis !== 'puing').length > 2),
    });
    return antre.length > tunda ? antre.shift()! : DIAM;
  };
}
