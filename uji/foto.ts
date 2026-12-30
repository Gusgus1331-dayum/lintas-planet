// Memotret game di browser sungguhan tanpa menekan apa pun, untuk memeriksa tampilan.
//   node uji/foto.ts bumi-teluk/0@6,12           stage pertama Teluk, detik 6 dan 12
//   node uji/foto.ts boss:panen:pasalDiam@3       (lihat `frasa` di bawah) satu kalimat serangan, diulang terus
//   node uji/foto.ts layar:toko layar:kapal       layar dermaga
// Pilihan: --simpanan '{"bentuk":1}'  --ukuran 1366x768  --paket ringan  --keluar folder  --setelah "kode browser"  --polos (tanpa bot)
import { existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

const arg = process.argv.slice(2), ambil = (n: string, b: string) => { const i = arg.indexOf(`--${n}`); return i < 0 ? b : arg.splice(i, 2)[1]!; };
const ubah = JSON.parse(ambil('simpanan', '{}')) as object, [w, h] = ambil('ukuran', '1366x768').split('x').map(Number) as [number, number], paket = ambil('paket', 'tinggi'), keluar = ambil('keluar', 'uji/hasil'), setelah = ambil('setelah', '');
const polos = arg.includes('--polos'); if (polos) arg.splice(arg.indexOf('--polos'), 1);
mkdirSync(keluar, { recursive: true });
// Satu browser dalam satu waktu, supaya beberapa sesi tidak berebut kartu grafis.
const kunci = join(tmpdir(), 'lintas-planet-foto.kunci');
for (let i = 0; existsSync(kunci) && Date.now() - statSync(kunci).mtimeMs < 90000; i++) { if (!i) console.log('menunggu giliran memotret'); await new Promise((r) => setTimeout(r, 1000)); }
writeFileSync(kunci, String(process.pid));
const server = await createServer({ server: { port: 0, hmr: false, watch: null }, logLevel: 'error' }); await server.listen();
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const p = await (await browser.newContext({ viewport: { width: w, height: h }, bypassCSP: true })).newPage();
  p.on('pageerror', (e) => console.log('GALAT', e.message)); p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log(m.type().toUpperCase(), m.text().slice(0, 1500)); });
  const simpanan = { versi: 1, prolog: true, bank: 900, inti: 1, selesai: ['bumi-teluk', 'bumi-1', 'bumi-2', 'bumi-kaldera', 'bumi-3', 'bumi-bos'], ...ubah };
  await p.addInitScript(([s, k]) => { localStorage.setItem('lintas-planet', s!); localStorage.setItem('lintas-planet-setelan', JSON.stringify({ paket: k })); const f: number[] = [], w = window as unknown as { bingkai: number[] }; w.bingkai = f; let l = 0; requestAnimationFrame(function u(t) { f.push(t - l); l = t; requestAnimationFrame(u); }); }, [JSON.stringify(simpanan), paket]);
  await p.goto(`${server.resolvedUrls!.local[0]}${polos ? '' : '?bot=jago'}`);
  await p.waitForFunction('window.lintas && document.querySelector("#layar button, #layar h2")', undefined, { timeout: 60000 });
  for (const t of arg) {
    const [apa, detik = '5'] = t.split('@') as [string, string?], nama = t.replace(/[^\w-]+/g, '-');
    if (apa === 'judul') { await p.waitForTimeout(1200); await p.screenshot({ path: `${keluar}/${nama}.png` }); continue; }
    if (apa.startsWith('layar:')) { await p.evaluate(`lintas.hangar('${apa.slice(6)}')`); await p.waitForTimeout(1200); if (setelah) await p.evaluate(setelah); await p.screenshot({ path: `${keluar}/${nama}.png` }); continue; }
    const boss = apa.startsWith('boss:') ? apa.split(':') : null, [lv, st] = boss ? { panen: ['bumi-kaldera', '2'], sipir: ['bumi-3', '2'], purnama: ['bumi-bos', '0'] }[boss[1]!]! : apa.split('/');
    await p.evaluate(`lintas.uji({ level: '${lv}', stage: ${st}, bos: ${!!boss}, frasa: ${JSON.stringify(boss?.[2] ?? null)} })`);
    let lalu = 0; await p.evaluate('bingkai.length = 0');
    for (const d of detik.split(',').map(Number)) {
      await p.waitForTimeout(Math.max(0, d - lalu) * 1000); lalu = d;
      if (setelah) await p.evaluate(setelah);
      // Frame di atas 25 ms terasa sebagai sentakan. Diukur sebelum memotret, karena memotret sendiri menyendat.
      const lambat = await p.evaluate('(() => { const f = bingkai.slice(2), n = f.filter((v) => v > 25); return `${n.length}/${f.length} terlama ${Math.round(Math.max(0, ...f))}`; })()');
      const berkas = `${keluar}/${nama.split('-').slice(0, 6).join('-')}-${d}.png`; await p.screenshot({ path: berkas });
      console.log(berkas, `lambat ${lambat}`, JSON.stringify(await p.evaluate('lintas.dunia ? ({ fps: Math.round(lintas.fps), detik: +lintas.dunia.waktu.toFixed(1), ketuk: +lintas.dunia.ketuk.toFixed(1), nyawa: Math.round(lintas.dunia.nyawa), bahaya: lintas.dunia.bahaya.filter(b => b.tampil).map(b => b.jenis).join(), ...lintas.info() }) : "tidak sedang terbang"'))); await p.evaluate('bingkai.length = 0');
    }
  }
} finally { await browser.close(); await server.close(); rmSync(kunci, { force: true }); }
process.exit(0);
