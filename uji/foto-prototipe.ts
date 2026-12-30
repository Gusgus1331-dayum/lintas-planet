// Memotret planet prototipe di browser sungguhan, beberapa halaman sekaligus.
//   node uji/foto-prototipe.ts merkurius laron@6,30 fajar@12     babak dan ketukannya, dimainkan bot jago
//   node uji/foto-prototipe.ts merkurius "laron@8:laga.fase=1"   kode sesudah titik dua dijalankan di awal babak, `laga` berarti laga yang sedang jalan
//   node uji/foto-prototipe.ts merkurius adegan:5 awal           layar cerita atau pilihan, dan layar depan
// Pilihan: --ukuran 1366x768  --keluar folder  --bot santai  --polos (tanpa bot)
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { DAFTAR } from '../prototipe/daftar.ts';
import { ambilGiliran, tungguGiliran } from './giliran.ts';

const arg = process.argv.slice(2), ambil = (n: string, b: string) => { const i = arg.indexOf(`--${n}`); return i < 0 ? b : arg.splice(i, 2)[1]!; };
const [w, h] = ambil('ukuran', '1366x768').split('x').map(Number) as [number, number], keluar = ambil('keluar', 'uji/hasil'), bot = ambil('bot', 'jago'), polos = arg.includes('--polos'), [id, ...minta] = arg.filter((a) => a !== '--polos'), p = DAFTAR.find((x) => x.id === id);
if (!p || !minta.length) throw new Error(`Contoh: node uji/foto-prototipe.ts ${DAFTAR.at(-1)!.id} awal`);
mkdirSync(keluar, { recursive: true });
await tungguGiliran('cek'); const lepas = await ambilGiliran('foto');
const server = await createServer({ server: { port: 0, hmr: false, watch: null }, logLevel: 'error' }); await server.listen();
const browser = await chromium.launch({ channel: 'chrome' });
async function potret(t: string) {
  const [apa, kode] = t.split(/:(?=laga|lintas)/) as [string, string?], [nama, kapan = '6'] = apa.split('@') as [string, string?], h1 = await (await browser.newContext({ viewport: { width: w, height: h }, bypassCSP: true })).newPage(), simpan = async (n: string) => { const f = `${keluar}/${id}-${n}.png`; await h1.screenshot({ path: f }); console.log(f); };
  h1.on('pageerror', (e) => console.log('GALAT', t, e.message)); h1.on('console', (m) => { if (m.type() === 'error') console.log('ERROR', m.text().slice(0, 600)); });
  await h1.goto(`${server.resolvedUrls!.local[0]}prototipe/${id}/${polos ? '' : `?bot=${bot}`}`); await h1.waitForFunction('window.lintas && !document.getElementById("muat")', undefined, { timeout: 60000 });
  if (nama === 'awal') await simpan('awal');
  else if (nama.startsWith('adegan:')) { await h1.evaluate(`lintas.adegan(${nama.slice(7)})`); await h1.waitForTimeout(1500); await simpan(nama.replace(':', '-')); }
  else {
    const no = p!.alur.findIndex((a) => a.jenis === 'main' && a.babak.id === nama); if (no < 0) throw new Error(`Babak ${nama} tidak ada`);
    await h1.evaluate(`lintas.adegan(${no})`); if (kode) await h1.evaluate(`(() => { const laga = lintas.laga; ${kode} })()`);
    for (const k of kapan.split(',')) { // dipercepat sampai hampir sampai, lalu berjalan wajar supaya gambarnya tenang
      await h1.evaluate(`lintas.cepat = lintas.laga && ${k} - lintas.laga.ketuk > 6 ? 10 : 1`); await h1.waitForFunction(`!lintas.laga || lintas.laga.ketuk > ${Number(k) - 3}`, undefined, { timeout: 60000 });
      await h1.evaluate('lintas.cepat = 1'); await h1.waitForFunction(`!lintas.laga || lintas.laga.ketuk >= ${k}`, undefined, { timeout: 60000 }); await simpan(`${nama}-${k}${kode ? '-ubah' : ''}`);
    }
  }
  await h1.context().close();
}
try { const antre = [...minta]; await Promise.all(Array.from({ length: 3 }, async () => { while (antre.length) { const t = antre.shift()!; await potret(t).catch((e: Error) => console.log('GAGAL', t, e.message.split('\n')[0])); } })); }
finally { await browser.close(); await server.close(); lepas(); }
