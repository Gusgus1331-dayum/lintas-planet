// Ukuran unduhan pertama satu halaman hasil build: HTML, skrip, dan gaya yang langsung dimuat. `node uji/ukuran.ts [folder] [halaman]`
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { gzipSync } from 'node:zlib';

export function ukuranUnduhan(folder: string, halaman = 'index.html') {
  const html = readFileSync(join(folder, halaman), 'utf8'), berkas = new Set<string>();
  const ikut = (f: string) => { if (berkas.has(f)) return; berkas.add(f); if (f.endsWith('.js')) for (const [, g] of readFileSync(f, 'utf8').matchAll(/(?:from|import)\s*["'](\.[^"']+\.js)["']/g)) ikut(join(dirname(f), g!)); };
  for (const [, f] of html.matchAll(/(?:src|href)="(\.[^"]+\.(?:js|css))"/g)) ikut(join(folder, dirname(halaman), f!));
  const isi = [Buffer.from(html), ...[...berkas].map((f) => readFileSync(f))];
  return { berkas: isi.length, mentah: isi.reduce((n, b) => n + b.length, 0), gzip: isi.reduce((n, b) => n + gzipSync(b).length, 0) };
}
if (process.argv[1]?.endsWith('ukuran.ts')) console.log(ukuranUnduhan(process.argv[2] ?? 'dist', process.argv[3]));
