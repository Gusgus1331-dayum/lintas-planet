// Satu perintah yang membuktikan game masih jalan: `npm run cek`.
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { DAFTAR } from '../prototipe/daftar.ts';
import { ambilGiliran } from './giliran.ts';

const jalankan = (nama: string, perintah: string, bantuan: string, env: Record<string, string> = {}) => new Promise<boolean>((selesai) => {
  const mulai = Date.now(), p = spawn(perintah, { shell: true, env: { ...process.env, ...env } });
  let teks = '';
  p.stdout.on('data', (d) => { teks += d; });
  p.stderr.on('data', (d) => { teks += d; });
  p.on('close', (kode) => {
    console.log(`${kode === 0 ? 'HIJAU' : 'MERAH'} ${nama} (${((Date.now() - mulai) / 1000).toFixed(1)} dtk)`);
    if (kode !== 0) console.log(`${teks.trim().split('\n').slice(-40).join('\n')}\n-> ${bantuan}`);
    else if (nama.startsWith('layar')) console.log(teks.trim());
    selesai(kode === 0);
  });
});

const versi = (JSON.parse(readFileSync('package.json', 'utf8')) as { version: string }).version;
const catatan = /^## (\d+\.\d+\.\d+)/m.exec(readFileSync('CHANGELOG.md', 'utf8'))?.[1];
const cocok = versi === catatan;
console.log(cocok ? `HIJAU versi ${versi}` : `MERAH versi: package.json ${versi}, CHANGELOG.md ${catatan}\n-> Samakan keduanya dan tulis apa yang berubah di CHANGELOG.md`);

const dasar = await Promise.all([
  jalankan('tipe', 'npx tsc --noEmit', 'Perbaiki galat tipe di atas'),
  jalankan('aturan', `node --test ${readdirSync('uji').filter((f) => f.endsWith('.test.ts') && f !== 'prototipe.test.ts').map((f) => `uji/${f}`).join(' ')}`, 'Baca nama tes yang gagal. Kalau soal keseimbangan, ubah angka di src/data lalu lihat `npm run seimbang`'),
  ...DAFTAR.map((p) => jalankan(`aturan ${p.nama}`, 'node --test uji/prototipe.test.ts', `Ukur dengan \`node uji/seimbang-prototipe.ts ${p.id}\`, lalu ubah angkanya di prototipe/${p.id}`, { PLANET: p.id })),
  jalankan('build', 'npx vite build', 'Perbaiki galat build di atas'),
]);
const adaFirefox = ['C:/Program Files/Mozilla Firefox/firefox.exe', '/usr/bin/firefox', '/Applications/Firefox.app'].some(existsSync);
if (!adaFirefox) console.log('LEWAT layar Firefox: Firefox tidak terpasang di sini');
await ambilGiliran('cek'); await ambilGiliran('foto'); // yang memotret dan mengukur di sesi lain menunggu selama uji browser
// Bergantian: keduanya mengukur kecepatan gambar, dan berebut kartu grafis membuat angkanya bohong.
const dibangun = dasar.at(-1)!; let layar = dibangun;
if (layar) layar = await jalankan('layar', 'node uji/layar.ts', 'Lihat gambar di uji/hasil dan baris GAGAL di atas');
if (dibangun && adaFirefox) layar = await jalankan('layar Firefox', 'node uji/layar.ts firefox', 'Lihat gambar firefox-* di uji/hasil dan baris GAGAL di atas') && layar;
if (dibangun) layar = await jalankan('layar prototipe', 'node uji/prototipe-layar.ts', 'Lihat gambar prototipe-* di uji/hasil dan baris GAGAL di atas') && layar;
if (dibangun && adaFirefox) layar = await jalankan('layar prototipe Firefox', 'node uji/prototipe-layar.ts firefox', 'Lihat gambar firefox-prototipe-* di uji/hasil dan baris GAGAL di atas') && layar;
process.exit(cocok && dasar.every(Boolean) && layar ? 0 : 1);
