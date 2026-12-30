import type { Dunia } from '../aturan/simulasi.ts';
import type { Baris } from '../data/tipe.ts';
import { TOKOH } from '../data/tokoh.ts';
import { potret } from './potret.ts';
import { gumam } from './suara.ts';

const el = document.getElementById('hud')!;
el.innerHTML = `
  <div class="ukur">
    <div class="batang nyawa" data-h="nyawa" role="img" aria-label="Nyawa"><i class="jejak"></i><i class="isi"></i><b></b></div>
    <div class="batang tenaga" data-h="tenaga" role="img" aria-label="Tenaga"><i class="isi"></i><b></b></div>
    <div class="batang kilat" data-h="kilat" role="img" aria-label="Paket Kilat"><i class="isi"></i><b></b></div>
    <div class="sel" data-h="sel"></div>
  </div>
  <div class="jalur" data-h="jalur"><span></span><div class="rel"><i></i></div></div>
  <div class="palka" data-h="palka"><strong></strong><i class="serpih"></i> <span>di palka</span></div>
  <div class="bos" data-h="bos" hidden><p><strong></strong> <span></span></p><div class="batang"><i class="jejak"></i><i class="isi"></i></div></div>
  <div class="kabar" data-h="kabar" aria-live="polite"></div>
  <div class="radio" data-h="radio" aria-live="polite" hidden></div>
  <div class="panah" data-h="panah" hidden><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3 L34 32 L20 25 L6 32Z"/></svg><span>Surat</span></div>
  <div class="tombol" data-h="tombol"><kbd>W A S D</kbd> gerak <kbd>J</kbd> atau klik: tembak <kbd>Spasi</kbd> menghindar <kbd>E</kbd> pulihkan <kbd>Q</kbd> Paket Kilat <kbd>Esc</kbd> jeda</div>`;
const ambil = (n: string) => el.querySelector<HTMLElement>(`[data-h=${n}]`)!;
const [nyawa, tenaga, kilat, sel, jalur, palka, bos, kabar, radio, panah, tombol] = ['nyawa', 'tenaga', 'kilat', 'sel', 'jalur', 'palka', 'bos', 'kabar', 'radio', 'panah', 'tombol'].map(ambil) as HTMLElement[];

// Menulis ke DOM hanya saat nilainya berubah, supaya tidak ada tata ulang halaman tiap frame.
const lama = new Map<string, string>();
function tulis(kunci: string, nilai: string, f: (v: string) => void) { if (lama.get(kunci) !== nilai) { lama.set(kunci, nilai); f(nilai); } }
const isi = (k: string, b: HTMLElement, r: number) => tulis(k, Math.max(0, r).toFixed(3), (v) => { for (const i of b.querySelectorAll<HTMLElement>('i')) i.style.transform = `scaleX(${v})`; });

let kabarSampai = 0, radioSampai = 0;
export function beriKabar(teks: string, detik = 2.2) { kabar!.textContent = teks; kabarSampai = performance.now() + detik * 1000; }
export function putarRadio([siapa, teks]: Baris) {
  if (!siapa) return;
  radio!.innerHTML = `${potret(siapa)}<p><b style="color:${TOKOH[siapa].warna}">${TOKOH[siapa].panggilan}</b><span>${teks}</span></p>`; radio!.hidden = false;
  radioSampai = performance.now() + 2200 + teks.length * 52;
  for (let i = 0; i < 5; i++) setTimeout(() => gumam(siapa), i * 95);
}
export function tampilkanHud(ya: boolean, petunjuk = false) { el.hidden = !ya; tombol!.hidden = !petunjuk; radio!.hidden = true; if (ya) { lama.clear(); kabar!.textContent = ''; } }

/** `kapal`: letak kapal di layar, 0 sampai 1 dari kiri atas. */
export function perbaruiHud(d: Dunia, palkaAwal: number, _kapal: { x: number; y: number }) {
  const k = d.kapal, b = d.bos;
  isi('nyawa', nyawa!, d.nyawa / k.nyawaMaks);
  tulis('nyawaT', `${Math.ceil(d.nyawa)} nyawa`, (v) => { nyawa!.lastElementChild!.textContent = v; });
  isi('tenaga', tenaga!, d.tenaga / k.tenagaMaks);
  tulis('lelah', d.lelah ? 'Lelah' : 'Tenaga', (v) => { tenaga!.lastElementChild!.textContent = v; tenaga!.classList.toggle('lelah', d.lelah); });
  isi('kilat', kilat!, d.kilat / 100);
  tulis('kilatT', d.kilat >= 100 ? 'Paket Kilat siap, tekan Q' : 'Paket Kilat', (v) => { kilat!.lastElementChild!.textContent = v; kilat!.classList.toggle('siap', d.kilat >= 100); });
  tulis('sel', `${d.sel}/${k.sel}`, () => { sel!.innerHTML = `${'<i class="ada"></i>'.repeat(d.sel)}${'<i></i>'.repeat(k.sel - d.sel)}<span>Sel pulih ${d.sel}</span>`; });
  tulis('palka', String(palkaAwal + d.serpih), (v) => { palka!.firstElementChild!.textContent = v; });
  tulis('palkaAda', String(d.stage.panjang > 0), (v) => { palka!.hidden = jalur!.hidden = v === 'false'; });
  tulis('tujuan', d.stage.tujuan, (v) => { jalur!.firstElementChild!.textContent = v; });
  if (d.stage.panjang) isi('jalur', jalur!, d.jarak / d.stage.panjang);
  tulis('bos', b ? b.def.nama : '', (v) => { bos!.hidden = !v; bos!.querySelector('strong')!.textContent = v; bos!.querySelector('span')!.textContent = b?.def.gelar ?? ''; });
  if (b) isi('bosHp', bos!, b.nyawa / b.def.hp);
  // Kacamata Tukang Pos: panah ke Surat Telat yang sudah kelihatan.
  const s = k.kacamata ? d.pungutan.find((p) => p.jenis === 'surat' && p.z > 0) : undefined;
  tulis('panah', s ? `rotate(${Math.round(Math.atan2(s.x - d.x, s.y - d.y) * 57.3)}deg)` : '', (v) => { panah!.hidden = !v; if (v) (panah!.firstElementChild as SVGElement).style.transform = v; });
  const kini = performance.now();
  if (kabarSampai && kini > kabarSampai) { kabar!.textContent = ''; kabarSampai = 0; }
  if (radioSampai && kini > radioSampai) { radio!.hidden = true; radioSampai = 0; }
}
