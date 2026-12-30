// Balon dialog dekat kapal. Dipakai game utama dan prototipe planet.
import type { Baris } from '../data/tipe.ts';
import { TOKOH } from '../data/tokoh.ts';
import { potong, tenang, ucapkan } from './dialog.ts';
import type { Ucapan } from './dialog.ts';
import { setelan } from './setelan.ts';

/** Ukuran jendela, dibaca sekali tiap berubah supaya tidak memicu tata ulang halaman tiap frame. */
export const layar = { lebar: innerWidth, tinggi: innerHeight, rem: 16 };

export function pasangBalon(wadah: HTMLElement, gambar: (siapa: string) => string) {
  const induk = wadah.parentElement!;
  wadah.outerHTML = `<div class="balon" aria-hidden="true" hidden><i class="ekor"></i><div class="surat-suara"><div class="prangko"></div><p><b></b><span class="ketik"></span></p></div></div><p class="baca" aria-live="polite"></p>`;
  const balon = induk.querySelector<HTMLElement>('.balon')!, ekor = balon.querySelector<HTMLElement>('.ekor')!, ucapan = balon.querySelector<HTMLElement>('.surat-suara')!, wajah = balon.querySelector<HTMLElement>('.prangko')!, dibacakan = balon.nextElementSibling as HTMLElement;

  /** Kalimat yang menunggu, dan sisa potongan dari kalimat yang sedang diucapkan. */
  let antre: Baris[] = [], sisa: Baris[] = [], ucap: Ucapan | null = null, tahan = 0;
  const ANTRE_MAKS = 3;
  /** Letak balon di layar (pojok kiri atas), kecepatannya, dan sisi kapal yang dipakai: -1 kiri, 1 kanan. */
  const letak = { x: 0, y: 0, vx: 0, vy: 0, w: 0, h: 0, skala: 1, sisi: 0 };
  function putar([siapa, teks]: Baris) {
    if (!siapa) return;
    antre.push([siapa, teks]);
    if (antre.length > ANTRE_MAKS) antre.shift(); // yang paling lama menunggu sudah basi
  }
  function bukaBalon([siapa, teks]: Baris) {
    const baru = balon.hidden, orang = TOKOH[siapa as keyof typeof TOKOH];
    if (baru || wajah.dataset.siapa !== siapa) {
      wajah.innerHTML = gambar(siapa); wajah.dataset.siapa = siapa;
      const nama = ucapan.querySelector('b')!; nama.textContent = orang.panggilan; balon.style.setProperty('--warna', orang.warna);
      ucapan.style.animation = 'none'; void ucapan.offsetWidth; ucapan.style.animation = ''; // orang lain bicara: balonnya muncul lagi
    }
    balon.hidden = false;
    const ketik = ucapan.querySelector<HTMLElement>('.ketik')!; ketik.style.width = '';
    ucap = ucapkan(ketik, wajah, siapa, teks);
    // Kotaknya dirapatkan ke baris terpanjang. Browser tidak melakukannya sendiri kalau teksnya melipat.
    ketik.style.width = `${((Math.max(...[...ketik.children].map((h) => (h as HTMLElement).offsetLeft + (h as HTMLElement).offsetWidth)) - ketik.offsetLeft + 2) / layar.rem).toFixed(2)}rem`;
    tahan = 1000 + teks.length * (tenang.matches ? 60 : 28);
    letak.w = balon.offsetWidth; letak.h = balon.offsetHeight;
    if (baru) letak.sisi = 0;
  }

  const ukur = () => { layar.lebar = innerWidth; layar.tinggi = innerHeight; layar.rem = parseFloat(getComputedStyle(document.documentElement).fontSize); letak.w = balon.offsetWidth; letak.h = balon.offsetHeight; };
  ukur(); addEventListener('resize', ukur);

  /**
   * Balon tinggal di bawah kapal, atau di sampingnya kalau bawahnya sempit. Tidak pernah di atas, karena bahaya datang dari sana.
   * `menepi`: mengecil ke pojok bawah saat pemain butuh seluruh layar.
   */
  function letakkanBalon(kx: number, ky: number, dt: number, menepi: boolean) {
    const l = letak, dekat = setelan.dialog === 1, { lebar, tinggi, rem } = layar, baru = l.sisi === 0, tepi = 1.2 * rem;
    const skala = menepi ? 0.78 : 1, w = l.w * skala, h = l.h * skala, bawah = tinggi - 3.7 * rem - h;
    // Setengah lebar dan tinggi yang disisakan untuk badan kapal dan busur iramanya.
    const sx = tinggi * 0.19, sy = tinggi * 0.145, muat = (s: number) => s > 0 ? lebar - tepi - w - kx - sx : kx - sx - w - tepi;
    let pindah = baru;
    if (baru || muat(l.sisi) < 0) { const s = muat(1) >= muat(-1) ? 1 : -1; pindah ||= s !== l.sisi && ky + sy > bawah; l.sisi = s; }
    // Makin sempit ruang di bawah kapal, makin jauh balonnya bergeser ke samping.
    const sempit = Math.max(0, Math.min(1, (ky + sy - bawah) / (tinggi * 0.07) + 0.35)), geser = sempit * sempit * (3 - 2 * sempit);
    const samping = l.sisi > 0 ? kx + sx : kx - sx - w;
    let x = kx - w / 2 + (samping - kx + w / 2) * geser, y = Math.min(ky + sy, bawah);
    if (!dekat) { x = tepi; y = bawah; } else if (menepi) { x = l.sisi > 0 ? lebar - tepi - w : tepi; y = bawah; }
    x = Math.max(tepi, Math.min(lebar - tepi - w, x));
    if (pindah || tenang.matches) { l.x = x; l.y = y; l.vx = l.vy = 0; l.skala = skala; }
    // Pegas teredam penuh: menyusul halus tanpa bergoyang.
    const k = 13; for (let i = 0; i < 2; i++) { const t = dt / 2; l.vx += ((x - l.x) * k * k - 2 * k * l.vx) * t; l.vy += ((y - l.y) * k * k - 2 * k * l.vy) * t; l.x += l.vx * t; l.y += l.vy * t; }
    l.skala += (skala - l.skala) * (1 - Math.exp(-10 * dt));
    if (dekat) { // kapal melesat lebih cepat dari pegasnya: balon didorong keluar dari badan kapal
      const bx = tinggi * 0.13, by = tinggi * 0.1;
      if (l.x < kx + bx && l.x + w > kx - bx && l.y < ky + by && l.y + h > ky - by) { if (ky + by <= bawah && geser < 0.6) l.y = ky + by; else l.x = l.sisi > 0 ? kx + bx : kx - bx - w; }
    }
    l.x = Math.max(tepi, Math.min(lebar - tepi - w, l.x));
    balon.style.transform = `translate3d(${l.x.toFixed(1)}px, ${l.y.toFixed(1)}px, 0) scale(${l.skala.toFixed(3)})`;
    // Ekornya menunjuk ke kapal dari titik terdekat di pinggir balon.
    const s = l.skala, q = 1.1 * rem, ux = (kx - l.x) / s, uy = (ky - l.y) / s, ex = Math.max(q, Math.min(l.w - q, ux)), ey = Math.max(q, Math.min(l.h - q, uy));
    const diAtas = uy < 0 && Math.abs(uy) > Math.max(-ux, ux - l.w), px = diAtas ? ex : ux < 0 ? 0 : ux > l.w ? l.w : ex, py = diAtas ? 0 : ux < 0 || ux > l.w ? ey : 0;
    ekor.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) rotate(${Math.atan2(ux - px, py - uy).toFixed(2)}rad)`;
    const sembunyi = !dekat || menepi; if (ekor.hidden !== sembunyi) ekor.hidden = sembunyi;
  }

  return {
    putar, ukur,
    kosongkan() { antre = []; sisa = []; ucap = null; balon.hidden = true; dibacakan.textContent = ''; },
    /** Tiap frame. `kx, ky`: letak kapal di layar dalam piksel. */
    perbarui(kx: number, ky: number, ms: number, menepi: boolean) {
      if (ucap?.usai && (tahan -= ms * (antre.length || sisa.length ? 1.5 : 1)) <= 0) { ucap = null; balon.hidden = !antre.length && !sisa.length; }
      if (!ucap && !sisa.length && antre.length) {
        const [siapa, teks] = antre.shift()!; sisa = potong(teks).map((p) => [siapa, p]);
        dibacakan.textContent = `${TOKOH[siapa as keyof typeof TOKOH].panggilan}: ${teks}`; // utuh, sekali, untuk pembaca layar
      }
      if (!ucap && sisa.length) bukaBalon(sisa.shift()!);
      if (ucap) { ucap.maju(ms); letakkanBalon(kx, ky, ms / 1000, menepi); }
    },
  };
}
