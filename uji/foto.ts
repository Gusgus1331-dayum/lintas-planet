// Memotret game di browser sungguhan tanpa menekan apa pun, untuk memeriksa tampilan.
//   node uji/foto.ts bumi-teluk/0@6,12           stage pertama Teluk, detik 6 dan 12
//   node uji/foto.ts boss:panen:pasalDiam@3       (lihat `frasa` di bawah) satu kalimat serangan, diulang terus
//   node uji/foto.ts layar:toko layar:kapal       layar dermaga
//   node uji/foto.ts --planet mars layar:peta mars-gerbang/0@5 boss:kompor:volumePenuh@3   simpanan yang sudah sampai Mars
//   node uji/foto.ts boss:fobos@4 --setelah "lintas.dunia.bos.nyawa=1"    boss di fase berikutnya
// Pilihan: --simpanan '{"bentuk":1}'  --ukuran 1366x768  --paket ringan  --keluar folder  --setelah "kode browser"  --polos (tanpa bot)  --firefox
import { existsSync, mkdirSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium, firefox } from 'playwright-core';
import { createServer } from 'vite';

const arg = process.argv.slice(2), ambil = (n: string, b: string) => { const i = arg.indexOf(`--${n}`); return i < 0 ? b : arg.splice(i, 2)[1]!; };
const ubah = JSON.parse(ambil('simpanan', '{}')) as object, [w, h] = ambil('ukuran', '1366x768').split('x').map(Number) as [number, number], paket = ambil('paket', 'tinggi'), keluar = ambil('keluar', 'uji/hasil'), setelah = ambil('setelah', '');
const planet = ambil('planet', arg.some((a) => /mars|boss:(kompor|komando|suster|fobos)/.test(a)) ? 'mars' : 'bumi');
const polos = arg.includes('--polos'); if (polos) arg.splice(arg.indexOf('--polos'), 1);
const rubah = arg.includes('--firefox'); if (rubah) arg.splice(arg.indexOf('--firefox'), 1);
mkdirSync(keluar, { recursive: true });
// Satu browser dalam satu waktu, supaya beberapa sesi tidak berebut kartu grafis. FOTO_JATAH=3 membolehkan tiga sekaligus, tapi angka fps-nya jadi tidak bisa dipercaya.
const jatah = Number(process.env.FOTO_JATAH ?? 1), tempatKunci = Array.from({ length: jatah }, (_, i) => join(tmpdir(), `lintas-planet-foto${i || ''}.kunci`));
let kunci = '';
for (let i = 0; !kunci; i++) {
  for (const k of tempatKunci) { if (existsSync(k) && Date.now() - statSync(k).mtimeMs >= 90000) rmSync(k, { force: true }); try { writeFileSync(k, String(process.pid), { flag: 'wx' }); kunci = k; break; } catch { /* sedang dipakai sesi lain */ } }
  if (kunci) setInterval(() => { try { utimesSync(kunci, new Date(), new Date()); } catch { /* sudah dilepas */ } }, 20000).unref();
  if (!kunci) { if (!i) console.log('menunggu giliran memotret'); await new Promise((r) => setTimeout(r, 1000)); }
}
const server = await createServer({ server: { port: 0, hmr: false, watch: null }, logLevel: 'error' }); await server.listen();
const browser = rubah ? await firefox.launch({ channel: 'moz-firefox' }) : await chromium.launch({ channel: 'chrome' });
try {
  const p = await (await browser.newContext({ viewport: { width: w, height: h }, bypassCSP: true })).newPage();
  p.on('pageerror', (e) => console.log('GALAT', e.message)); p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log(m.type().toUpperCase(), m.text().slice(0, 1500)); });
  const simpanan = { versi: 1, prolog: true, bank: 900, inti: 1, selesai: ['bumi-teluk', 'bumi-1', 'bumi-2', 'bumi-kaldera', 'bumi-3', 'bumi-bos'], ...(planet === 'mars' ? { planet: 'mars', tiba: ['mars'], usai: ['bumi'], tamat: true, bank: 1800, inti: 4, bentuk: 2, stat: { lambung: 4, reaktor: 4, meriam: 4, sirip: 3 }, selesai: ['bumi-teluk', 'bumi-1', 'bumi-2', 'bumi-kaldera', 'bumi-3', 'bumi-bos', 'bumi-kota', 'mars-gerbang', 'mars-karat'], nilai: { 'mars-gerbang/0': 3, 'mars-gerbang/1': 2, 'mars-gerbang/2': 1, 'mars-karat/0': 3, 'mars-karat/1': 3, 'mars-karat/2': 2 } } : {}), ...ubah };
  await p.addInitScript(([s, k]) => { localStorage.setItem('lintas-planet', s!); localStorage.setItem('lintas-planet-setelan', JSON.stringify({ paket: k })); const f: number[] = [], w = window as unknown as { bingkai: number[] }; w.bingkai = f; let l = 0; requestAnimationFrame(function u(t) { f.push(t - l); l = t; requestAnimationFrame(u); }); }, [JSON.stringify(simpanan), paket]);
  await p.goto(`${server.resolvedUrls!.local[0]}${polos ? '' : '?bot=jago'}`);
  await p.waitForFunction('window.lintas && document.querySelector("#layar button, #layar h2")', undefined, { timeout: 60000 });
  for (const t of arg) {
    const [apa, detik = '5'] = t.split('@') as [string, string?], nama = t.replace(/[^\w-]+/g, '-');
    if (apa === 'judul') { await p.waitForTimeout(1200); await p.screenshot({ path: `${keluar}/${nama}.png` }); continue; }
    if (apa.startsWith('layar:')) { await p.evaluate(`lintas.hangar('${apa.slice(6)}')`); await p.waitForTimeout(1200); if (setelah) await p.evaluate(setelah); await p.screenshot({ path: `${keluar}/${nama}.png` }); continue; }
    const boss = apa.startsWith('boss:') ? apa.split(':') : null, [lv, st] = boss ? { panen: ['bumi-kaldera', '2'], sipir: ['bumi-3', '2'], purnama: ['bumi-bos', '0'], kompor: ['mars-gerbang', '2'], komando: ['mars-pawai', '2'], suster: ['mars-benteng', '2'], fobos: ['mars-bos', '1'] }[boss[1]!]! : apa.split('/');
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
