// Uji lewat browser sungguhan, lewat jalan yang dipakai pemain. Butuh `npm run build` dulu.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { chromium, firefox } from 'playwright-core';
import type { Page } from 'playwright-core';
import { preview } from 'vite';

// `node uji/layar.ts firefox` memakai Firefox yang terpasang di komputer. Tambahkan nama ujinya, misalnya `kecepatan`, untuk menjalankan satu saja.
const FIREFOX = process.argv.includes('firefox'), HANYA = process.argv.slice(2).find((a) => a !== 'firefox');
mkdirSync('uji/hasil', { recursive: true });
const server = await preview({ preview: { port: FIREFOX ? 4200 : 4199 }, logLevel: 'error' });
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
async function bareng<T>(kerja: (() => Promise<T>)[]): Promise<T[]> {
  if (!FIREFOX) return Promise.all(kerja.map((f) => f()));
  const hasil: T[] = []; for (const f of kerja) hasil.push(await f()); return hasil;
}

/** `ringan` untuk uji yang tidak menilai gambar, supaya beberapa halaman bisa jalan bersamaan tanpa berebut kartu grafis. */
async function halaman(jalur = '', simpanan?: string, ukuran = { width: 1366, height: 768 }, ringan = false): Promise<Page> {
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
async function tunggu(p: Page, kode: string, ms: number) {
  for (const batas = Date.now() + ms; !await p.evaluate(`!!(${kode})`); await p.waitForTimeout(50)) if (Date.now() > batas) throw new Error(`Lebih dari ${ms / 1000} detik menunggu: ${kode}`);
}
/** Layar pertama sudah tampil dan bisa ditekan. */
const siap = (p: Page) => tunggu(p, 'window.lintas && document.querySelector("#layar button, #layar h2")', 30000);
// Tanpa `caret`, Playwright menyisipkan gaya sendiri yang juga dilarang CSP.
const foto = (p: Page, n: string) => p.screenshot({ path: `uji/hasil/${FIREFOX ? 'firefox-' : ''}${n}.png`, caret: 'initial' });
const baca = <T>(p: Page, f: string) => p.evaluate(f) as Promise<T>;
const simpanan = (p: Page) => baca<{ bank: number; mati: number; prolog: boolean; tamat: boolean; bentuk: number; modul: string[]; gudang: string[]; senjata: string; selesai: string[]; surat: string[]; diantar: string[]; stat: Record<string, number>; perjalanan: { stage: number; matiDi: number | null; bekal: string[] } | null }>(p, 'structuredClone(lintas.simpanan)');
/** Tekan tombol utama layar seperti pemain: tunggu jeda anti salah tekan, lalu Enter. */
async function klik(p: Page, pilih = '[data-utama]') { await p.waitForTimeout(400); await p.click(`#layar ${pilih}`); }
const terbang = (p: Page) => tunggu(p, 'lintas.dunia', 10000).catch(async () => {
  throw new Error(`Seharusnya terbang, tapi masih di layar: ${(await p.textContent('#layar'))?.replace(/\s+/g, ' ').slice(0, 160)} (fokus: ${await p.evaluate('document.hasFocus() + " " + (document.activeElement?.dataset?.a ?? document.activeElement?.tagName)')})`);
});
const mendarat = (p: Page, ms = 40000) => tunggu(p, '!lintas.dunia', ms);

async function jalurKeyboard() {
  const p = await halaman();
  await foto(p, '01-judul');
  await p.waitForTimeout(400);
  await p.keyboard.press('Enter');
  await foto(p, '02-cerita');
  // Tiap baris butuh dua ketukan: satu menampilkan seluruh kalimat, satu lagi lanjut.
  await p.waitForTimeout(400);
  for (let i = 0; i < 20 && !await baca<boolean>(p, '!!lintas.dunia'); i++) { await p.keyboard.press('Enter'); await p.waitForTimeout(60); }
  await terbang(p);
  await p.keyboard.down('KeyD'); await p.keyboard.down('KeyJ');
  await p.waitForTimeout(700);
  const x = await baca<number>(p, 'lintas.dunia.x');
  assert.ok(x > 5, `tombol D harus menggerakkan kapal ke kanan, x=${x}`);
  assert.ok(await baca<boolean>(p, 'lintas.dunia.peluru.some((q) => q.kawan)'), 'tombol J harus menembak');
  await p.keyboard.up('KeyJ'); await p.keyboard.up('KeyD');
  await tunggu(p, 'lintas.dunia?.bahaya.some((b) => b.tampil && !["rehat", "tikung", "dorong", "gelap"].includes(b.jenis))', 15000);
  await foto(p, '03-boss');
  await p.keyboard.press('Space');
  await p.waitForTimeout(50);
  assert.ok(await baca<number>(p, 'lintas.dunia.kebal') > 0, 'Spasi harus membuat kapal kebal sebentar');
  await p.evaluate('lintas.cepat = 12');
  await mendarat(p);
  await klik(p, '[data-a=lewati]');
  await p.waitForSelector('#layar.hangar');
  await p.evaluate('lintas.cepat = 1');
  assert.equal((await simpanan(p)).prolog, true, 'kalah di prolog tetap melanjutkan cerita');
  await foto(p, '04-peta');
  assert.equal(await p.evaluate('document.activeElement.dataset.a'), 'terbang:bumi-teluk', 'peta harus langsung menyorot perhentian berikutnya');
  await p.keyboard.press('Enter');
  await klik(p, '[data-a=lewati]');
  await terbang(p);
  await p.waitForTimeout(2500);
  await foto(p, '05-terbang');
  await p.keyboard.press('Escape');
  await p.waitForSelector('#layar.kotak');
  const jarak = await baca<number>(p, 'lintas.dunia.jarak');
  await p.waitForTimeout(500);
  assert.equal(await baca<number>(p, 'lintas.dunia.jarak'), jarak, 'jeda harus menghentikan game');
  await p.waitForTimeout(400);
  await p.keyboard.press('Enter');
  await p.evaluate('lintas.cepat = 12');
  await mendarat(p);
  await p.waitForSelector('#layar.mati');
  await foto(p, '06-hancur');
  await p.reload(); await siap(p);
  await klik(p);
  await p.waitForSelector('#layar.mati', { timeout: 5000 }); // memuat ulang bukan jalan pintas menghindari hukuman
  assert.equal((await simpanan(p)).mati, 1);
  await klik(p, '[data-a=ulang]');
  await terbang(p);
  await p.context().close();
  return 'jalur keyboard: mulai, gerak, tembak, hindar, kalah, jeda, muat ulang';
}

async function tamatkanBumi() {
  const p = await halaman('?bot=jago&cepat=120', undefined, undefined, true);
  const batas = Date.now() + 60000;
  let foto2 = 0, bekal = 0;
  while (Date.now() < batas) {
    if (await baca<boolean>(p, '!!lintas.dunia')) { await p.waitForTimeout(150); continue; }
    const kelas = await p.getAttribute('#layar', 'class') ?? '', s = await simpanan(p);
    if (kelas.startsWith('hangar') && s.selesai.includes('bumi-kota')) break;
    if (kelas.startsWith('hangar')) {
      await p.click('[data-a="tab:surat"]');
      while (await p.locator('[data-a^="antar:"]').count()) await p.locator('[data-a^="antar:"]').first().click();
      await p.click('[data-a="tab:toko"]');
      // Senjata dulu, dan setelah tiga level uangnya ditabung untuk itu. Kalau upgrade didahulukan, kadang uangnya tidak pernah cukup.
      const senjata = p.locator('[data-a="senjata:paku"]:not([aria-disabled])');
      if (s.senjata !== 'paku' && await senjata.count()) await senjata.click();
      const nabung = s.selesai.length >= 3 && !(await simpanan(p)).gudang.includes('paku');
      for (let i = 0; i < 12 && !nabung; i++) {
        const b = p.locator('[data-a^="stat:"]:not([aria-disabled])').first();
        if (!await b.count()) break;
        await b.click();
      }
      if (s.selesai.length === 3) await foto(p, '08-toko');
      await p.click('[data-a="tab:kapal"]');
      const ubah = p.locator('[data-a=berubah]:not([aria-disabled])');
      if (await ubah.count()) await ubah.click();
      await p.click('[data-a="tab:peta"]');
      await p.click('[data-a^="terbang:"]');
    } else if (kelas.startsWith('pos')) {
      const b = p.locator('[data-a^="beli:"]:not([aria-disabled])').first();
      if (await b.count()) await b.click();
      if (!foto2++) await foto(p, '07-pos');
      const pilihan = p.locator('[data-a^="bekal:"]').first();
      if (await pilihan.count()) { await pilihan.click(); bekal = Math.max(bekal, (await simpanan(p)).perjalanan!.bekal.length); }
      await p.click('[data-a=lanjut]');
    } else if (kelas.startsWith('mati')) await klik(p, '[data-a=ulang]');
    else await klik(p, kelas.startsWith('cerita') && await p.locator('[data-a=lewati]').count() ? '[data-a=lewati]' : '[data-utama]');
    await p.waitForTimeout(80);
  }
  const s = await simpanan(p);
  assert.equal(s.tamat && s.selesai.includes('bumi-kota'), true, `Bumi harus bisa ditamatkan, baru sampai: ${s.selesai}`);
  assert.ok(s.surat.length > 0 && s.diantar.length === s.surat.length, `surat yang ketemu harus bisa diantar: ${s.surat} / ${s.diantar}`);
  assert.ok(s.modul.length > 0, 'modul yang dibeli di pos harus jadi milik pemain');
  assert.ok(bekal > 0, 'bekal yang dipilih di pos harus terbawa');
  assert.deepEqual([s.gudang.includes('paku'), s.senjata], [true, 'paku'], 'senjata yang dibeli harus dipakai');
  await foto(p, '09-tamat');
  await p.reload(); await siap(p);
  assert.deepEqual(await simpanan(p), s, 'simpanan harus sama setelah muat ulang');
  await p.context().close();
  return `Bumi tamat oleh bot: mati ${s.mati}x, ${Object.values(s.stat).reduce((a, b) => a + b, 0)} upgrade, ${s.modul.length} modul, ${s.gudang.length} senjata, ${s.surat.length} surat`;
}

/** Semua paket grafik harus bisa dipasang sambil jalan, tersimpan, dan tetap menggambar pemandangan. */
async function paketGrafik() {
  const p = await halaman('?bot=jago', KUAT), hasil: string[] = [];
  await klik(p, '[data-a=setelan]');
  for (const paket of ['ringan', 'sedang', 'ultra', 'tinggi']) {
    await p.click(`[data-a="paket:${paket}"]`);
    await p.waitForTimeout(700);
    const i = await baca<{ segitiga: number; resolusi: string }>(p, 'lintas.info()');
    assert.ok(i.segitiga > 1000, `${paket}: pemandangan kosong`);
    hasil.push(`${paket} ${Math.round(i.segitiga / 1000)}rb segitiga`);
  }
  await foto(p, '12-pengaturan');
  await p.click('[data-a="geser:bayangan,-1"]');
  await p.reload();
  assert.deepEqual(await baca<unknown>(p, '(({paket, bayangan}) => [paket, bayangan])(JSON.parse(localStorage["lintas-planet-setelan"]))'), ['sendiri', 1], 'pengaturan harus tersimpan');
  await p.context().close();
  return `paket grafik: ${hasil.join(', ')}`;
}

async function simpananRusak() {
  const p = await halaman('', '{"versi":1,"bank":', undefined, true);
  assert.match(await p.textContent('#layar') ?? '', /tidak terbaca/);
  assert.equal(await baca<string>(p, 'localStorage.getItem("lintas-planet-rusak")'), '{"versi":1,"bank":', 'simpanan rusak harus disalin, bukan dibuang');
  await p.context().close();
  return 'simpanan rusak: game tetap terbuka dan salinannya disimpan';
}

/** Tiga jalan keluar saat gagal di stage 2 dengan palka bernilai 200, dicoba lewat tombolnya. */
async function pilihanGagal() {
  const gagal = JSON.stringify({ versi: 1, prolog: true, mati: 1, toko: { asuransi: 1 }, perjalanan: { level: 'bumi-1', stage: 1, palka: { serpih: 140, modul: ['magnet'] }, bangkai: null, bekal: ['kopi'], matiDi: 600 } });
  const coba = async (tombol: string) => {
    const p = await halaman('', gagal, undefined, true);
    await klik(p);
    if (tombol === 'ulang') await foto(p, '11-pilihan-gagal');
    await klik(p, `[data-a=${tombol}]`);
    const s = await baca<{ bank: number; toko: { asuransi: number }; perjalanan: { stage: number; palka: { serpih: number; modul: string[] }; bangkai: { serpih: number } | null; bekal: string[] } | null }>(p, 'structuredClone(lintas.simpanan)');
    await p.context().close();
    return s;
  };
  const [ulang, korban, asuransi, pulang] = await bareng(['ulang', 'korbankan', 'asuransi', 'pulang'].map((t) => () => coba(t)));
  assert.deepEqual(ulang!.perjalanan, { level: 'bumi-1', stage: 1, palka: { serpih: 50, modul: [] }, bangkai: { stage: 1, jarak: 600, serpih: 150 }, bekal: ['kopi'], tawaran: [], matiDi: null });
  assert.deepEqual([korban!.perjalanan!.stage, korban!.perjalanan!.palka], [0, { serpih: 140, modul: ['magnet'] }]);
  assert.deepEqual([ulang!.perjalanan!.bekal, korban!.perjalanan!.bekal], [['kopi'], []], 'mengorbankan kemajuan juga mengosongkan bekal');
  assert.deepEqual([asuransi!.perjalanan!.stage, asuransi!.perjalanan!.palka.serpih, asuransi!.toko.asuransi], [1, 140, 0]);
  assert.deepEqual([pulang!.bank, pulang!.perjalanan], [50, null]);
  return 'pilihan gagal: ulang (75% hilang), korbankan kemajuan, asuransi, pulang';
}

const KUAT = JSON.stringify({ versi: 1, prolog: true, bank: 900, inti: 1, bentuk: 1, stat: { lambung: 3, reaktor: 3, meriam: 3, sirip: 3 }, modul: [], dipasang: [], toko: {}, selesai: ['bumi-teluk', 'bumi-1', 'bumi-2', 'bumi-kaldera'], mati: 0, perjalanan: { level: 'bumi-3', stage: 1, palka: { serpih: 120, modul: [] }, bangkai: null, bekal: ['kopi'], tawaran: [], matiDi: null } });
async function kecepatan() {
  const p = await halaman('?bot=jago', KUAT, { width: 1920, height: 1080 });
  await klik(p); await klik(p, '[data-a=lanjut]'); await klik(p, '[data-a=lewati]');
  await terbang(p);
  await p.waitForTimeout(3000);
  await p.evaluate('lintas.dunia.nyawa = 1e6'); // jangan sampai kalah di tengah pengukuran
  await p.keyboard.press('F3');
  await p.evaluate('window.dibuang = 0; setInterval(() => { window.dibuang = Math.max(window.dibuang, lintas.info().dibuang); }, 30)');
  const ukur = async (detik: number) => {
    const a: number[] = [];
    for (let i = 0; i < detik; i++) { await p.waitForTimeout(1000); a.push(await baca<number>(p, 'lintas.fps')); }
    return a.reduce((x, y) => x + y, 0) / a.length;
  };
  const biasa = await ukur(4), info = await baca<{ perintah: number; segitiga: number; digambar: number }>(p, 'lintas.info()');
  const dibuang = await baca<number>(p, 'window.dibuang');
  await foto(p, '10-statistik');
  let lambat = 'tidak diukur di Firefox';
  if (!FIREFOX) {
    await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: 6 });
    lambat = `${(await ukur(4)).toFixed(1)} fps`;
  }
  const gpu = await baca<string>(p, '(() => { const g = document.createElement("canvas").getContext("webgl2"); return g.getParameter(g.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL); })()');
  await p.context().close();
  assert.ok(biasa >= 55, `target 60 fps, terukur ${biasa.toFixed(1)}`);
  assert.ok(dibuang > 0, 'benda di luar pandangan harus dilewati');
  return `1080p: ${biasa.toFixed(1)} fps, CPU 6x lebih lambat: ${lambat}, ${info.perintah} perintah gambar, ${info.digambar} benda terlihat, ${dibuang} dilewati (${gpu})`;
}

let gagal = false;
const lapor = async (nama: string, f: () => Promise<string>) => {
  if (HANYA && HANYA !== nama) return;
  const awal = Date.now();
  try { const h = await f(); console.log(`OK    ${h} [${((Date.now() - awal) / 1000).toFixed(0)} dtk]`); } catch (e) { gagal = true; console.log(`GAGAL ${nama}: ${(e as Error).message.split('\n').slice(0, 6).join(' ')}`); }
};
// Firefox hanya memberi fokus ke satu halaman, dan tombol tidak bereaksi tanpa fokus. Uji ini juga mengukur gerak nyata, jadi selalu sendirian.
await lapor('keyboard', jalurKeyboard);
await bareng([...(FIREFOX ? [] : [() => lapor('tamat', tamatkanBumi)]), () => lapor('rusak', simpananRusak), () => lapor('gagal', pilihanGagal), () => lapor('grafik', paketGrafik)]);
await lapor('kecepatan', kecepatan); // sendirian, supaya angkanya tidak terganggu
if (galat.length) { gagal = true; console.log('GAGAL ada galat di konsol:', [...new Set(galat)].slice(0, 5).join(' | ')); }
await browser.close();
process.exit(gagal ? 1 : 0);
