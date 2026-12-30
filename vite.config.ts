import { existsSync, readdirSync } from 'node:fs';
import { defineConfig } from 'vite';

// Tiap folder di prototipe/ yang punya index.html jadi halaman sendiri, jadi planet baru tidak perlu didaftarkan di sini.
const planet = readdirSync('prototipe').filter((f) => existsSync(`prototipe/${f}/index.html`)).map((f) => `prototipe/${f}/index.html`);
// Alamat relatif, supaya game jalan di subfolder GitHub Pages maupun di localhost.
export default defineConfig({ base: './', build: { rollupOptions: { input: ['index.html', 'prototipe/index.html', ...planet] } } });
