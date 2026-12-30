import type { Dunia } from '../aturan/simulasi.ts';

const el = document.getElementById('hud')!;
el.innerHTML = `
  <div class="ukur">
    <div class="batang nyawa" data-h="nyawa" role="img" aria-label="Nyawa"><i class="jejak"></i><i class="isi"></i><b></b></div>
    <div class="batang tenaga" data-h="tenaga" role="img" aria-label="Tenaga"><i class="isi"></i><b></b></div>
    <div class="sel" data-h="sel"></div>
  </div>
  <div class="jalur" data-h="jalur"><span></span><div class="rel"><i></i></div></div>
  <div class="palka" data-h="palka"><strong></strong> <span>serpih di palka</span></div>
  <div class="bos" data-h="bos" hidden><span></span><div class="batang"><i class="jejak"></i><i class="isi"></i></div></div>
  <div class="kabar" data-h="kabar" aria-live="polite"></div>
  <div class="tombol" data-h="tombol"><kbd>W A S D</kbd> gerak <kbd>J</kbd> atau klik: tembak <kbd>Spasi</kbd> menghindar <kbd>E</kbd> pulihkan <kbd>Esc</kbd> jeda</div>`;
const ambil = (n: string) => el.querySelector<HTMLElement>(`[data-h=${n}]`)!;
const [nyawa, tenaga, sel, jalur, palka, bos, kabar, tombol] = ['nyawa', 'tenaga', 'sel', 'jalur', 'palka', 'bos', 'kabar', 'tombol'].map(ambil) as HTMLElement[];

// Menulis ke DOM hanya saat nilainya berubah, supaya tidak ada tata ulang halaman tiap frame.
const lama = new Map<string, string>();
function tulis(kunci: string, nilai: string, f: (v: string) => void) { if (lama.get(kunci) !== nilai) { lama.set(kunci, nilai); f(nilai); } }
const isi = (k: string, b: HTMLElement, r: number) => tulis(k, Math.max(0, r).toFixed(3), (v) => { for (const i of b.querySelectorAll<HTMLElement>('i')) i.style.transform = `scaleX(${v})`; });

let kabarSampai = 0;
export function beriKabar(teks: string, detik = 2.2) { kabar!.textContent = teks; kabarSampai = performance.now() + detik * 1000; }
export function tampilkanHud(ya: boolean, petunjuk = false) { el.hidden = !ya; tombol!.hidden = !petunjuk; if (ya) { lama.clear(); kabar!.textContent = ''; } }

export function perbaruiHud(d: Dunia, palkaAwal: number) {
  const k = d.kapal, b = d.bos;
  isi('nyawa', nyawa!, d.nyawa / k.nyawaMaks);
  tulis('nyawaT', `${Math.ceil(d.nyawa)} nyawa`, (v) => { nyawa!.lastElementChild!.textContent = v; });
  isi('tenaga', tenaga!, d.tenaga / k.tenagaMaks);
  tulis('lelah', d.lelah ? 'Lelah' : 'Tenaga', (v) => { tenaga!.lastElementChild!.textContent = v; tenaga!.classList.toggle('lelah', d.lelah); });
  tulis('sel', `${d.sel}/${k.sel}`, () => { sel!.innerHTML = `${'<i class="ada"></i>'.repeat(d.sel)}${'<i></i>'.repeat(k.sel - d.sel)}<span>Sel pulih ${d.sel}</span>`; });
  tulis('palka', String(palkaAwal + d.serpih), (v) => { palka!.firstElementChild!.textContent = v; });
  tulis('palkaAda', String(d.stage.panjang > 0), (v) => { palka!.hidden = jalur!.hidden = v === 'false'; });
  tulis('tujuan', d.stage.tujuan, (v) => { jalur!.firstElementChild!.textContent = v; });
  if (d.stage.panjang) isi('jalur', jalur!, d.jarak / d.stage.panjang);
  tulis('bos', b ? b.def.nama : '', (v) => { bos!.hidden = !v; bos!.firstElementChild!.textContent = v; });
  if (b) isi('bosHp', bos!, b.nyawa / b.def.hp);
  if (kabarSampai && performance.now() > kabarSampai) { kabar!.textContent = ''; kabarSampai = 0; }
}
