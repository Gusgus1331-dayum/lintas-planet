// Alat bersama uji browser: server, halaman, foto, dan laporan. Dipakai layar.ts dan prototipe-layar.ts.
import { mkdirSync } from 'node:fs';
import { chromium, firefox } from 'playwright-core';
import type { Page } from 'playwright-core';
import { preview } from 'vite';

// `node uji/layar.ts firefox` memakai Firefox yang terpasang di komputer. Tambahkan nama ujinya, misalnya `kecepatan`, boleh lebih dari satu, untuk menjalankan itu saja.
export const FIREFOX = process.argv.includes('firefox'), HANYA = process.argv.slice(2).filter((a) => a !== 'firefox');
mkdirSync('uji/hasil', { recursive: true });
const server = await preview({ preview: { port: 4199 + +FIREFOX + 2 * +process.argv[1]!.includes('prototipe') }, logLevel: 'error' });
const alamat = server.resolvedUrls!.local[0]!;
const buka = async () => {
  if (FIREFOX) return firefox.launch({ channel: 'moz-firefox' });
  for (const channel of ['chrome', 'msedge']) try { return await chromium.launch({ channel }); } catch { /* coba berikutnya */ }
  throw new Error('Chrome atau Edge tidak ditemukan. Pasang salah satunya untuk menjalankan uji layar.');
};
const browser = await buka();
const galat: string[] = [];
/** Di Firefox alat foto Playwright selalu menyisipkan gaya ini dan CSP game menolaknya. Bukan galat game. */
const GAYA_FOTO = 'sha256-YjaKGiklmzC6wjXA513HAMmzus8VE61XCOT+SmwNZWA=';

/** Bersamaan di Chrome. Firefox menyiapkan shader semua halaman bergantian, jadi di sana satu-satu supaya tidak saling menunggu. */
export async function bareng<T>(kerja: (() => Promise<T>)[]): Promise<T[]> {
  if (!FIREFOX) return Promise.all(kerja.map((f) => f()));
  const hasil: T[] = []; for (const f of kerja) hasil.push(await f()); return hasil;
}

/** `ringan` untuk uji yang tidak menilai gambar, supaya beberapa halaman bisa jalan bersamaan tanpa berebut kartu grafis. */
export async function halaman(jalur = '', simpanan?: string, ukuran = { width: 1366, height: 768 }, ringan = false): Promise<Page> {
  const p = await (await browser.newContext({ viewport: ukuran })).newPage();
  if (ringan) await p.addInitScript(() => { if (location.protocol === 'http:') localStorage.setItem('lintas-planet-setelan', JSON.stringify({ paket: 'ringan' })); });
  const catat = (t: string) => { if (!t.includes(GAYA_FOTO)) galat.push(`${jalur}: ${t}`); };
  p.on('pageerror', (e) => catat(e.message));
  p.on('console', (m) => { if (m.type() === 'error') catat(m.text()); });
  if (simpanan !== undefined) await p.addInitScript((t) => { if (location.protocol === 'http:' && !sessionStorage.sudah) { localStorage.setItem('lintas-planet', t); sessionStorage.sudah = '1'; } }, simpanan);
  await p.goto(alamat + jalur);
  await siap(p);
  return p;
}
/** `waitForFunction` milik Playwright merakit kode di dalam halaman, dan CSP game ini melarangnya. Jadi kita tanya berulang dari luar. */
export async function tunggu(p: Page, kode: string, ms: number) {
  for (const batas = Date.now() + ms; !await p.evaluate(`!!(${kode})`); await p.waitForTimeout(50)) if (Date.now() > batas) throw new Error(`Lebih dari ${ms / 1000} detik menunggu: ${kode}`);
}
/** Layar pertama sudah tampil dan bisa ditekan. */
export const siap = (p: Page) => tunggu(p, 'window.lintas && document.querySelector("#layar button, #layar h2")', 30000);
// Tanpa `caret`, Playwright menyisipkan gaya sendiri yang juga dilarang CSP.
export const foto = (p: Page, n: string) => p.screenshot({ path: `uji/hasil/${FIREFOX ? 'firefox-' : ''}${n}.png`, caret: 'initial' });
export const baca = <T>(p: Page, f: string) => p.evaluate(f) as Promise<T>;
/** Tekan tombol utama layar seperti pemain: tunggu jeda anti salah tekan, lalu Enter. */
export async function klik(p: Page, pilih = '[data-utama]') { await p.waitForTimeout(400); await p.click(`#layar ${pilih}`); }

let gagal = false;
export const lapor = async (nama: string, f: () => Promise<string>) => {
  if (HANYA.length && !HANYA.includes(nama)) return;
  const awal = Date.now();
  try { const h = await f(); console.log(`OK    ${h} [${((Date.now() - awal) / 1000).toFixed(0)} dtk]`); } catch (e) { gagal = true; console.log(`GAGAL ${nama}: ${(e as Error).message.split('\n').slice(0, 6).join(' ')}`); }
};
export async function tutup() {
  if (galat.length) { gagal = true; console.log('GAGAL ada galat di konsol:', [...new Set(galat)].slice(0, 5).join(' | ')); }
  await browser.close();
  process.exit(gagal ? 1 : 0);
}
