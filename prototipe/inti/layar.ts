// Layar di luar permainan: awal, cerita, pilihan, gagal, jeda, dan akhir.
import { ucapkan } from '../../src/tampilan/dialog.ts';
import type { Pembicara } from '../../src/data/tipe.ts';
import { bunyi } from '../../src/tampilan/suara.ts';
import { gambarTokoh, tokoh } from './tokoh.ts';
import type { Adegan, Babak, DefPlanet, Kata, Opsi } from './tipe.ts';

const el = document.getElementById('layar')!;
let aksi: Record<string, (nilai: string) => void> = {}, dibuka = 0, ketik = 0;
el.addEventListener('click', (e) => {
  const t = (e.target as HTMLElement).closest<HTMLElement>('button[data-a]');
  if (!t || performance.now() - dibuka < 350) return; // tombol tembak yang masih tertahan tidak boleh memilih menu
  const [nama, nilai = ''] = t.dataset.a!.split(':'); bunyi('tekan'); aksi[nama!]?.(nilai);
});
el.addEventListener('keydown', (e) => {
  if (e.repeat && (e.code === 'Space' || e.code === 'Enter')) e.preventDefault();
  if (e.code === 'Escape') el.querySelector<HTMLElement>('[data-batal]')?.click();
  const maju = e.code === 'ArrowDown' || e.code === 'ArrowRight' ? 1 : e.code === 'ArrowUp' || e.code === 'ArrowLeft' ? -1 : 0; if (!maju) return;
  const semua = [...el.querySelectorAll<HTMLElement>('button, a')], i = semua.indexOf(document.activeElement as HTMLElement); semua[(i + maju + semua.length) % semua.length]?.focus(); e.preventDefault();
});
function buka(kelas: string, html: string, a: typeof aksi, jaga = true) {
  clearInterval(ketik); el.className = kelas; el.innerHTML = html; el.hidden = false; aksi = a; if (jaga) dibuka = performance.now();
  (el.querySelector<HTMLElement>('[data-utama]') ?? el.querySelector<HTMLElement>('button'))?.focus({ preventScroll: true });
}
export function tutup() { clearInterval(ketik); el.hidden = true; el.className = ''; el.innerHTML = ''; aksi = {}; }
const tombol = (a: string, teks: string, o: { utama?: boolean; batal?: boolean; kelas?: string } = {}) => `<button data-a="${a}" class="${o.kelas ?? ''}${o.utama ? ' utama' : ''}"${o.utama ? ' data-utama' : ''}${o.batal ? ' data-batal' : ''}>${teks}</button>`;
const DAFTAR = '<a href="../">Semua prototipe</a>';

/** `terjauh`: nomor adegan terjauh yang pernah dicapai. */
export function awal(p: DefPlanet, terjauh: number, a: { mulai: () => void; ke: (i: number) => void }) {
  const babak = p.alur.flatMap((x, i) => x.jenis === 'main' && i <= terjauh ? [[i, x.babak] as const] : []);
  buka('judul planet', `<h1>${p.nama}</h1><p class="semboyan">${p.rasa}</p><p class="kasar">Prototipe kasar. Gambarnya sengaja polos, dan ceritanya berisi bocoran.</p>
    <div class="menu">${tombol('mulai', 'Mulai dari awal', { utama: true })}${babak.map(([i, b]) => tombol(`ke:${i}`, b.nama)).join('')}</div><p class="versi">${DAFTAR}</p>`, { mulai: a.mulai, ke: (i) => a.ke(Number(i)) });
}
export function cerita(baris: readonly Kata[], selesai: () => void) {
  let i = 0;
  const tampil = () => {
    const [siapa, teks] = baris[i]!, terakhir = i === baris.length - 1;
    buka(`cerita ${siapa ? '' : 'narasi'}`, `${siapa ? `<div class="bingkai">${gambarTokoh(siapa)}</div>` : ''}<div class="ucap">${siapa ? `<h2>${tokoh(siapa).panggilan}</h2>` : ''}<p class="baca" aria-live="polite">${teks}</p><p class="ketik" aria-hidden="true"></p></div>
      <div class="aksi">${tombol('lanjut', 'Lanjut', { utama: true })}${terakhir ? '' : tombol('lewati', 'Lewati cerita', { batal: true })}</div>`,
    { lanjut: () => { if (!u.usai) u.penuh(); else if (++i < baris.length) tampil(); else selesai(); }, lewati: selesai }, i === 0);
    if (siapa) el.querySelector<HTMLElement>('.ucap h2')!.style.color = tokoh(siapa).warna;
    const u = ucapkan(el.querySelector<HTMLElement>('.ketik')!, el.querySelector<HTMLElement>('.bingkai'), siapa as Pembicara, teks); let lalu = performance.now();
    if (!u.usai) ketik = window.setInterval(() => { const kini = performance.now(); u.maju(Math.min(100, kini - lalu)); lalu = kini; if (u.usai) clearInterval(ketik); }, 16);
  };
  if (baris.length) tampil(); else selesai();
}
export function pilihan(a: Extract<Adegan, { jenis: 'pilih' }>, pilih: (o: Opsi) => void) {
  buka('kotak', `<h2>${a.tanya}</h2><div class="daftar">${a.opsi.map((o, i) => tombol(`pilih:${i}`, `<b>${o.nama}</b><span>${o.risiko}</span>`, { kelas: 'baris' })).join('')}</div>`, { pilih: (i) => pilih(a.opsi[Number(i)]!) });
}
/** `sebab` menyebut apa yang mengenai pemain dan apa yang bisa dilakukan. */
export function gagal(b: Babak, sebab: { nama: string; kiat: string } | undefined, a: { ulangi: () => void; lewati: () => void; kembali: () => void }) {
  buka('mati', `<h2>Pipit jatuh</h2><div class="sebab"><h3>Kena ${sebab?.nama ?? 'serangan'}</h3><p>${sebab?.kiat ?? 'Coba lagi pelan-pelan.'}</p></div>
    <div class="aksi">${tombol('ulangi', 'Ulangi', { utama: true })}${b.bolehLewat ? tombol('lewati', 'Lewati dulu') : ''}${tombol('kembali', 'Kembali', { batal: true })}</div>`, a);
}
export function jeda(b: Babak, a: { lanjut: () => void; lewati: () => void; kembali: () => void }) {
  buka('kotak', `<h2>Jeda</h2><p>Kemajuanmu di planet ini tersimpan per bagian.</p><div class="aksi">${tombol('lanjut', 'Lanjut', { utama: true, batal: true })}${b.bolehLewat ? tombol('lewati', 'Lewati lawan ini') : ''}${tombol('kembali', 'Berhenti')}</div>`, a);
}
export function akhir(p: DefPlanet, jejak: string | undefined, a: { kembali: () => void }) {
  const o = p.alur.flatMap((x) => x.jenis === 'pilih' ? x.opsi : []).find((x) => x.id === jejak);
  buka('kotak tamat', `<h2>${p.nama} selesai</h2>${o ? `<p>Pilihanmu: ${o.nama}. Game akan mengingatnya.</p>` : ''}<div class="aksi">${tombol('kembali', 'Kembali ke awal', { utama: true, batal: true })}</div><p>${DAFTAR}</p>`, a);
}
export function galat(teks: string) { buka('kotak', `<h2>Tidak bisa dibuka</h2><p>${teks}</p><p>${DAFTAR}</p>`, {}); }
