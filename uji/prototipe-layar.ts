// Uji browser untuk SETIAP planet prototipe. Butuh `npm run build` dulu. Pilihannya sama dengan uji/layar.ts.
import assert from 'node:assert/strict';
import { DAFTAR } from '../prototipe/daftar.ts';
import { KUNCI } from '../prototipe/inti/simpanan.ts';
import type { SimpananPrototipe } from '../prototipe/inti/simpanan.ts';
import { daftarBabak } from '../prototipe/inti/tipe.ts';
import type { DefPlanet } from '../prototipe/inti/tipe.ts';
import { FIREFOX, baca, bareng, foto, halaman, klik, lapor, siap, tunggu, tutup } from './peramban.ts';

/** Isi simpanan game utama. Prototipe tidak boleh mengubahnya sedikit pun. */
const BUMI = '{"penanda":"simpanan Bumi"}';
const nomor = (p: DefPlanet, id: string) => p.alur.findIndex((a) => a.jenis === 'main' && a.babak.id === id);

/** Bot memainkan seluruh planet lewat layar yang dilihat pemain, sampai selesai. */
async function tamatkan(p: DefPlanet) {
  const h = await halaman(`prototipe/${p.id}/?bot=jago&cepat=20`, BUMI, undefined, true);
  for (const batas = Date.now() + 60000; !await h.$('#layar.tamat');) {
    if (Date.now() > batas) throw new Error(`${p.id} tidak selesai dalam 60 detik, berhenti di adegan ${await baca(h, 'lintas.ke')}`);
    if (await baca<boolean>(h, '!!lintas.laga')) { await h.waitForTimeout(100); continue; }
    if (await h.$('#layar.tamat')) break;
    await klik(h, await h.$('[data-a^=pilih]') ? '[data-a="pilih:0"]' : await h.$('[data-a=lewati]') && !await h.$('#layar.mati') ? '[data-a=lewati]' : '[data-utama]');
  }
  const pilih = p.alur.find((a) => a.jenis === 'pilih')!, simpanan = async () => JSON.parse(await baca<string>(h, `localStorage.getItem('${KUNCI}')`)) as SimpananPrototipe;
  assert.equal((await simpanan()).jejak[p.id], pilih.opsi[0].id, 'pilihan harus tersimpan');
  await h.reload(); await siap(h);
  assert.equal((await simpanan()).kemajuan[p.id], p.alur.length); assert.equal(await h.locator('[data-a^="ke:"]').count(), daftarBabak(p).length, 'semua bagian yang sudah dicapai bisa dipilih lagi');
  assert.equal(await baca(h, "localStorage.getItem('lintas-planet')"), BUMI, 'simpanan game utama tidak boleh berubah');
  await h.context().close(); return `${p.nama}: bot jago menyelesaikannya, pilihan dan kemajuan tersimpan`;
}
/** Pemain yang diam kalah, dan layarnya menjelaskan kenapa. */
async function kalah(p: DefPlanet) {
  const h = await halaman(`prototipe/${p.id}/?cepat=12`, BUMI, undefined, true), b = daftarBabak(p).find((x) => !x.aman)!;
  await h.evaluate(`lintas.adegan(${nomor(p, b.id)})`); await h.waitForSelector('#layar.mati', { timeout: 30000 });
  const teks = await h.innerText('#layar'), sebab = [...Object.values(p.serangan), ...Object.values(p.sebab ?? {})].find((s) => teks.includes(s.nama) && teks.includes(s.kiat));
  assert.ok(sebab, `layar gagal harus menyebut serangan dan kiatnya: ${teks}`);
  await foto(h, `prototipe-${p.id}-gagal`); await h.evaluate('lintas.cepat = 1'); await klik(h, '[data-a=ulangi]');
  await tunggu(h, 'lintas.laga?.hasil === "jalan" && lintas.laga.nyawa === 100', 3000);
  if (b.bolehLewat) { // boss pembuka boleh dilewati, dan adegan hadiahnya ikut terlewat
    await h.keyboard.press('Escape'); await h.waitForSelector('#layar.kotak'); await klik(h, '[data-a=lewati]'); await tunggu(h, `lintas.ke > ${nomor(p, b.id)} && !lintas.laga`, 3000);
    const kini = p.alur[await baca<number>(h, 'lintas.ke')]!; assert.ok(kini.jenis !== 'cerita' || !kini.syarat?.menang, 'hadiah boss tidak boleh muncul kalau bossnya dilewati');
  }
  await h.context().close(); return `${p.nama}: diam berarti kalah (${sebab.nama}), lalu bisa diulangi${b.bolehLewat ? ' atau dilewati' : ''}`;
}
async function kecepatan(p: DefPlanet) {
  const h = await halaman(`prototipe/${p.id}/?bot=jago`, BUMI, { width: 1920, height: 1080 }), b = daftarBabak(p).filter((x) => x.lawan).at(-1) ?? daftarBabak(p).at(-1)!;
  await h.evaluate(`lintas.adegan(${nomor(p, b.id)})`); await tunggu(h, 'lintas.laga?.serangan.some((s) => s.mendarat)', 20000); await foto(h, `prototipe-${p.id}`);
  const n: number[] = []; for (let i = 0; i < 4; i++) { await h.waitForTimeout(1100); n.push(await baca<number>(h, 'lintas.fps')); }
  const fps = n.sort((x, y) => x - y)[2]!; await h.context().close(); assert.ok(fps >= 55, `target 60 fps, terukur ${fps.toFixed(1)}`); return `${p.nama}: 1080p ${fps.toFixed(1)} fps`;
}
async function tombol() {
  const p = DAFTAR[0]!, h = await halaman(`prototipe/${p.id}/`, BUMI), b = daftarBabak(p).find((x) => x.lawan)!; await foto(h, 'prototipe-awal');
  await h.keyboard.press('ArrowDown'); await h.waitForTimeout(1500); // suara disiapkan di tombol pertama, selagi masih di menu
  await h.evaluate(`lintas.adegan(${nomor(p, b.id)})`); await tunggu(h, 'lintas.laga?.ketuk > 0', 5000);
  await h.keyboard.down('KeyD'); await h.keyboard.down('KeyJ'); await h.waitForTimeout(500);
  assert.ok(await baca<number>(h, 'lintas.laga.x') > 2, 'D harus menggerakkan kapal'); assert.ok(await baca<number>(h, 'lintas.laga.tenaga') < 100, 'J harus menembak');
  await h.keyboard.up('KeyJ'); await h.keyboard.up('KeyD'); await h.keyboard.press('Space'); await h.waitForTimeout(50); assert.ok(await baca<number>(h, 'lintas.laga.hindar') > 0, 'Spasi harus menghindar');
  await h.keyboard.press('Escape'); await h.waitForSelector('#layar.kotak'); const k = await baca(h, 'lintas.laga.ketuk'); await h.waitForTimeout(500); assert.equal(await baca(h, 'lintas.laga.ketuk'), k, 'jeda harus menghentikan game');
  await h.keyboard.press('Enter'); await tunggu(h, `lintas.laga.ketuk > ${k as number}`, 2000);
  await h.context().close(); return 'tombol: gerak, tembak, menghindar, jeda';
}
/** Dari menu utama ke daftar, lalu ke tiap planet. */
async function tautan() {
  const h = await halaman('', undefined, undefined, true); await h.click('#layar a.prototipe'); await h.waitForSelector('#daftar li a'); await foto(h, 'prototipe-daftar');
  assert.deepEqual(await h.locator('#daftar li b').allTextContents(), DAFTAR.map((p) => p.nama));
  for (const p of DAFTAR) { await h.click(`#daftar a[href="./${p.id}/"]`); await siap(h); assert.equal(await h.textContent('#layar h1'), p.nama); await h.click('#layar .versi a'); await h.waitForSelector('#daftar li a'); }
  await h.click('#daftar > p a'); await siap(h); await h.context().close(); return 'tautan: menu utama, daftar, dan tiap planet';
}

await lapor('tombol', tombol);
await bareng([() => lapor('tautan', tautan), ...DAFTAR.flatMap((p) => [...(FIREFOX ? [] : [() => lapor(`tamat-${p.id}`, () => tamatkan(p))]), () => lapor(`kalah-${p.id}`, () => kalah(p))])]);
for (const p of DAFTAR) await lapor(`kecepatan-${p.id}`, () => kecepatan(p)); // sendirian, supaya angkanya jujur
await tutup();
