// Memotret semua potret tokoh dalam satu lembar, untuk memeriksa gambarnya tanpa membuka game.
//   node uji/potret.ts keluar.png              semua tokoh, diam
//   node uji/potret.ts keluar.png Sena,Kala bicara    dua tokoh, mulutnya terbuka
import { chromium } from 'playwright-core';
import { TOKOH } from '../src/data/tokoh.ts';
import { potret } from '../src/tampilan/potret.ts';

const [keluar = 'potret.png', siapa = '', bicara = ''] = process.argv.slice(2), nama = (siapa ? siapa.split(',') : Object.keys(TOKOH).filter(Boolean)) as Parameters<typeof potret>[0][];
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const lebar = nama.length > 4 ? 300 : 420, kolom = Math.min(6, nama.length), p = await browser.newPage({ viewport: { width: kolom * (lebar + 12) + 12, height: 100 } });
  // Baris kecil di bawah: ukuran sebenarnya di balon radio.
  await p.setContent(`<style>body{margin:12px;background:#1a1214;display:flex;flex-wrap:wrap;gap:12px}div{width:${lebar}px}i{display:block;width:62px;margin-top:6px}svg{display:block;width:100%}.mulut-buka,.bicara .mulut-diam{visibility:hidden}.bicara .mulut-buka{visibility:visible}</style>${nama.map((n) => `<div class="${bicara && 'bicara'}">${potret(n)}<i>${potret(n)}</i></div>`).join('')}`);
  await p.screenshot({ path: keluar, fullPage: true });
} finally { await browser.close(); }
