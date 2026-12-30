// Cara semua tokoh bicara, di balon dekat kapal maupun di layar cerita: huruf muncul satu-satu, wajahnya ikut bergerak.
import type { Pembicara } from '../data/tipe.ts';
import { gumam } from './suara.ts';

/** Milidetik setelah satu huruf muncul sampai huruf berikutnya. */
const jedaHuruf = (_siapa: Pembicara, huruf: string) => /[.!?]/.test(huruf) ? 300 : /[,;:]/.test(huruf) ? 160 : 34;
/** Pemain yang meminta gerak dikurangi langsung mendapat teks utuh. */
export const tenang = matchMedia('(prefers-reduced-motion: reduce)');

export interface Ucapan { maju: (ms: number) => void; /** Tampilkan semuanya sekarang. */ penuh: () => void; readonly usai: boolean }
/** Semua huruf dipasang dari awal dan cuma dibuat terlihat, jadi barisnya tidak pernah melompat. `wajah` adalah pembungkus potret. */
export function ucapkan(wadah: HTMLElement, wajah: HTMLElement | null, siapa: Pembicara, teks: string): Ucapan {
  const huruf = [...teks].map((h) => { const s = document.createElement('span'); s.textContent = h; return s; });
  wadah.replaceChildren(...huruf);
  if (wajah) wajah.dataset.nada = teks.endsWith('?') ? 'tanya' : teks.endsWith('!') ? 'seru' : 'biasa';
  let n = 0, tunggu = 90, mulut = 0;
  const u = {
    get usai() { return n >= huruf.length; },
    penuh() { for (; n < huruf.length; n++) huruf[n]!.className = 'ada'; wajah?.classList.remove('bicara'); },
    maju(ms: number) {
      if (u.usai) return;
      tunggu -= ms; mulut -= ms;
      let bunyi = '', ke = 0, baru = false;
      while (tunggu <= 0 && n < huruf.length) {
        const h = huruf[n]!.textContent!; huruf[n]!.className = 'ada'; baru = true;
        if (/[\p{L}\d]/u.test(h)) { bunyi = h; ke = n; }
        n++; tunggu += jedaHuruf(siapa, h);
      }
      if (bunyi) gumam(siapa, bunyi, ke);
      // Mulut terbuka di huruf hidup, dan bertahan sebentar supaya tidak berkedip.
      if (u.usai || tunggu > 120) wajah?.classList.remove('bicara');
      else if (baru && mulut <= 0) { wajah?.classList.toggle('bicara', /[aiueo]/i.test(bunyi)); mulut = 70; }
    },
  };
  if (tenang.matches) u.penuh();
  return u;
}

/** Potongan sekali lirik untuk balon, paling banyak dua baris pendek. Dipotong di akhir kalimat, lalu koma, lalu spasi. */
export function potong(teks: string, maks = 54): string[] {
  if (teks.length <= maks) return [teks];
  const muat = teks.slice(0, maks + 1), di = [/^.*[.!?](?= )/, /^.{18,},(?= )/, /^.*(?= )/].map((p) => p.exec(muat)?.[0].length ?? 0).find(Boolean) ?? maks;
  return [teks.slice(0, di), ...potong(teks.slice(di).trim(), maks)];
}
