// Layar pilihan cerita: dua jalan bersebelahan, Pipit di tengahnya. Tidak ada yang disorot duluan dan tidak ada tombol batal.
import type { DefPilihan } from '../../data/tipe.ts';
import { b, deret, g, j, k, nomorBaru } from '../lukis.ts';
import { tombol } from '../rak.ts';

const acak = (i: number) => { const s = Math.sin(i * 127.1) * 43758.5453; return s - Math.floor(s); };
const langit = (warna: readonly [number, string][], isi: string) => { const id = `s${nomorBaru()}`; return `<svg viewBox="0 0 800 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><linearGradient id="${id}" x2="0" y2="1">${warna.map(([o, w]) => `<stop offset="${o}" stop-color="${w}"/>`).join('')}</linearGradient><rect width="800" height="900" fill="url(#${id})"/>${isi}</svg>`; };
const bintang = (n: number, benih: number, tinggi: number) => deret(n, (i) => b(acak(i + benih) * 800, acak(i + benih + 50) * tinggi, 0.8 + acak(i + benih + 9) * 1.8, 0.8 + acak(i + benih + 9) * 1.8, '#ffe9c8', `opacity="${(0.3 + acak(i + benih + 3) * 0.6).toFixed(2)}"`));
/** Mesin pawai dari depan. Yang dekat lebih besar dan lebih gelap. */
const mesin = (x: number, y: number, s: number, w: string) => `<g transform="translate(${x} ${y}) scale(${s})">${j('M-40 4 L-30 -74 H-8 L-10 4Z M40 4 L30 -74 H8 L10 4Z', w)}${k(-50, -166, 100, 98, w, 8)}${k(-24, -204, 48, 44, w, 10)}${j('M-50 -160 L-78 -150 L-74 -84 L-52 -92Z', w)}${k(44, -178, 26, 60, w, 5)}${k(52, -232, 10, 70, w, 3)}${b(-10, -184, 6, 4.5, '#ffc070')}${b(10, -184, 6, 4.5, '#ffc070')}${b(0, -118, 5, 5, '#ff7a3a')}</g>`;

/** Gambar tiap jalan, menurut `pilihan:opsi`. */
const JALAN: Record<string, () => string> = {
  'jali:tolong': () => langit([[0, '#1a0a0d'], [0.34, '#4a1a16'], [0.56, '#a8482a'], [0.62, '#6a2418'], [1, '#1c0a08']], bintang(26, 4, 260)
    + b(180, 505, 420, 70, '#c86a3a', 'opacity=".28"') + b(620, 500, 300, 46, '#e08a4a', 'opacity=".22"')
    + deret(9, (i) => mesin(790 - i * 46, 512 + i * 1.5, 0.3 + i * 0.022, '#7a3020')) + deret(5, (i) => mesin(430 - i * 62, 532 + i * 7, 0.56 + i * 0.07, '#4a1a14')) + mesin(196, 590, 1.18, '#260d0b') + mesin(52, 640, 1.75, '#140606')
    + j('M0 560 Q220 540 420 556 T800 540 V900 H0Z', '#5a2014', 'opacity=".75"') + j('M0 640 Q260 600 520 622 T800 600 V900 H0Z', '#3a130d')
    // Asap biru dari mesin yang mati.
    + deret(15, (i) => b(655 + Math.sin(i * 0.9) * (12 + i * 3) - i * 5, 520 - i * 28, 26 + i * 5.5, 24 + i * 4.5, i % 3 ? '#6fa8d0' : '#a8d0ea', `opacity="${(0.42 - i * 0.024).toFixed(3)}"`))
    + `<g transform="translate(520 590) rotate(15)">${j('M-20 -10 L-96 -92 L-40 -90 L52 -16Z', '#1f5d74')}${j('M168 -20 L214 -96 L176 -98 L112 -30Z', '#2c7c96')}${j('M-196 26 Q-120 -44 40 -44 L176 -30 Q196 -4 176 22 L30 40 Q-110 48 -196 26Z', '#3f9db5')}${j('M-196 26 Q-110 14 40 14 L188 0 Q186 14 176 22 L30 40 Q-110 48 -196 26Z', '#1f5d74')}${j('M-104 -8 Q-60 -52 14 -44 Q-4 -14 -50 -8Z', '#0e2230')}${g('M-84 -14 Q-54 -40 -10 -40', '#9fe2ee', 4)}${j('M60 -43 L92 -39 L80 36 L50 39Z', '#f4ead2')}${k(172, -26, 26, 42, '#14262e', 6)}${b(-40, 40, 26, 7, '#140606')}</g>`
    + j('M250 640 Q400 612 560 640 T800 636 V900 H250Z', '#2c0e0a') + g('M330 648 Q380 634 430 646 M600 652 Q660 640 720 652', '#8a3a22', 3, 'opacity=".6"')),
  'jali:kejar': () => langit([[0, '#2a0e10'], [0.3, '#8a2f1c'], [0.52, '#e07a3a'], [0.6, '#ffc27a'], [0.605, '#8a3220'], [1, '#2a0e0a']], bintang(44, 90, 300)
    + b(500, 402, 176, 172, '#e89a5c') + b(492, 394, 164, 160, '#f0b078') + b(438, 340, 30, 22, '#d98a50') + b(560, 430, 44, 34, '#dc8c52') + b(540, 320, 16, 12, '#dc9058') + b(450, 460, 20, 14, '#d98a50')
    + g('M0 470 Q200 452 380 468 M430 500 Q600 480 800 492', '#ffe0a8', 3, 'opacity=".4"')
    + j('M0 545 Q160 505 330 535 T800 520 V900 H0Z', '#a8442a') + j('M452 550 H478 L700 900 H150Z', '#e89a64', 'opacity=".5"') + g(deret(5, (i) => `M${463 - i * 4} ${570 + i * 46} l${-10 - i * 9} ${24 + i * 5} M${470 + i * 5} ${570 + i * 46} l${8 + i * 7} ${24 + i * 5} `), '#6a2418', 3, 'opacity=".45"')
    // Suar yang padam.
    + j('M438 556 L452 300 H482 L496 556Z', '#2a0f10') + j('M452 300 H466 L458 556 H438Z', '#5a2018') + k(438, 288, 58, 12, '#2a0f10', 2) + k(448, 250, 38, 38, '#1a0a0c', 3) + g('M455 254 V286 M467 254 V286 M479 254 V286', '#5a2018', 2) + j('M442 252 L467 216 L492 252Z', '#2a0f10') + g('M467 218 V190 M458 200 H476', '#2a0f10', 4) + k(462, 520, 12, 34, '#120606', 5)
    + j('M0 640 Q120 588 250 640 Q330 690 300 900 H0Z', '#4a1a12') + j('M800 610 Q690 600 620 672 Q590 760 640 900 H800Z', '#3a130d') + j('M640 640 L664 560 L688 566 L700 640Z M90 640 L104 574 L136 590 L150 646Z', '#2a0e0a')),
};
/** Pipit dari belakang, menoleh ke jalan yang sedang ditimbang. */
const PIPIT = `<svg class="pipit-ragu" viewBox="0 0 240 130" aria-hidden="true">${j('M100 62 L10 44 L4 60 L96 84Z M140 62 L230 44 L236 60 L144 84Z', '#d99a2c') + j('M10 44 L4 60 L30 66 L36 49Z M230 44 L236 60 L210 66 L204 49Z', '#c2452d') + j('M104 40 L84 6 L98 4 L122 34Z M136 40 L156 6 L142 4 L118 34Z', '#c2452d') + b(120, 66, 38, 36, '#f0b848') + b(120, 74, 38, 28, '#c98a26') + b(120, 70, 24, 22, '#5a2413') + b(120, 70, 17, 15, '#ffd98a') + b(120, 70, 9, 8, '#fffbe8') + b(62, 72, 11, 10, '#5a2413') + b(178, 72, 11, 10, '#5a2413') + b(62, 72, 6, 5.500, '#ffd98a') + b(178, 72, 6, 5.500, '#ffd98a') + k(104, 26, 32, 18, '#7a4a26', 4)}</svg>`;

export const persimpangan = (p: DefPilihan) => `<h2 data-dulu tabindex="-1">${p.tanya}</h2>${p.opsi.map((o) => tombol(`jawab:${o.id}`, `${JALAN[`${p.id}:${o.id}`]?.() ?? ''}<span class="kata"><b>${o.nama}</b><span>${o.risiko}</span>${o.nyawa ? `<span class="sisa-nyawa" data-gaya="--n:${o.nyawa}" aria-hidden="true"></span>` : ''}</span>`, { kelas: 'arah' })).join('')}${PIPIT}
  <p class="petunjuk">Pilih dengan <kbd>←</kbd> atau <kbd>→</kbd>, lalu <kbd>Enter</kbd>. Jawabanmu tidak bisa diganti.</p>`;
