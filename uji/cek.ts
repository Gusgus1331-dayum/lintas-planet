// Satu perintah yang membuktikan game masih jalan: `npm run cek`.
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';

const jalankan = (nama: string, perintah: string, bantuan: string) => new Promise<boolean>((selesai) => {
  const mulai = Date.now(), p = spawn(perintah, { shell: true });
  let teks = '';
  p.stdout.on('data', (d) => { teks += d; });
  p.stderr.on('data', (d) => { teks += d; });
  p.on('close', (kode) => {
    console.log(`${kode === 0 ? 'HIJAU' : 'MERAH'} ${nama} (${((Date.now() - mulai) / 1000).toFixed(1)} dtk)`);
    if (kode !== 0) console.log(`${teks.trim().split('\n').slice(-40).join('\n')}\n-> ${bantuan}`);
    else if (nama === 'layar') console.log(teks.trim());
    selesai(kode === 0);
  });
});

const versi = (JSON.parse(readFileSync('package.json', 'utf8')) as { version: string }).version;
const catatan = /^## (\d+\.\d+\.\d+)/m.exec(readFileSync('CHANGELOG.md', 'utf8'))?.[1];
const cocok = versi === catatan;
console.log(cocok ? `HIJAU versi ${versi}` : `MERAH versi: package.json ${versi}, CHANGELOG.md ${catatan}\n-> Samakan keduanya dan tulis apa yang berubah di CHANGELOG.md`);

const dasar = await Promise.all([
  jalankan('tipe', 'npx tsc --noEmit', 'Perbaiki galat tipe di atas'),
  jalankan('aturan', 'node --test uji/*.test.ts', 'Baca nama tes yang gagal. Kalau soal keseimbangan, ubah angka di src/data lalu lihat `npm run seimbang`'),
  jalankan('build', 'npx vite build', 'Perbaiki galat build di atas'),
]);
const layar = dasar[2] && await jalankan('layar', 'node uji/layar.ts', 'Lihat gambar di uji/hasil dan baris GAGAL di atas');
process.exit(cocok && dasar.every(Boolean) && layar ? 0 : 1);
