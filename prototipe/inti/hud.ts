// Tampilan saat bermain. Memakai kelas dari src/gaya.css, ditambah ukuran mekanik khas planet.
import { layar, pasangBalon } from '../../src/tampilan/balon.ts';
import { tenang } from '../../src/tampilan/dialog.ts';
import type { Baris } from '../../src/data/tipe.ts';
import { HARGA, bossHidup, sedangOleng } from './laga.ts';
import type { Laga } from './laga.ts';
import { gambarTokoh } from './tokoh.ts';
import type { Kata } from './tipe.ts';

const el = document.getElementById('hud')!, t = (s: number) => `${(Math.cos(s / 57.3) * 62).toFixed(1)} ${(Math.sin(s / 57.3) * 62).toFixed(1)}`, BUSUR = `M${t(144)} A62 62 0 0 0 ${t(36)}`;
el.innerHTML = `
  <div class="ukur">
    <div class="batang nyawa" data-h="nyawa" role="img" aria-label="Nyawa"><i class="jejak"></i><i class="isi"></i><b></b></div>
    <div class="batang tenaga" data-h="tenaga" role="img" aria-label="Tenaga"><i class="isi"></i><b></b></div>
    <div class="sel" data-h="sel"></div>
    <div class="batang khas" data-h="khas" hidden><i class="isi"></i><b></b></div>
  </div>
  <div class="jalur" data-h="jalur"><span></span><div class="rel"><i></i></div></div>
  <div class="tengah">
    <div class="bos" data-h="bos" hidden><strong></strong><span></span><div class="semua"></div></div>
    <div class="perintah" data-h="celah" data-jenis="rehat" hidden><b></b><span>Serang sekarang</span></div>
    <div class="kabar" data-h="kabar" aria-live="polite"></div>
  </div>
  <div class="irama" data-h="irama" aria-hidden="true"><svg class="denyut" data-h="denyut" viewBox="-100 -100 200 200"><path d="${BUSUR}"/></svg><svg viewBox="-100 -100 200 200"><path class="alas" d="${BUSUR}"/><path class="alas dalam" d="${BUSUR}"/></svg><div class="seru" data-h="seru"></div></div>
  <div data-h="balon"></div>
  <div class="tombol"><kbd>W A S D</kbd> gerak <kbd>J</kbd> atau klik: tembak <kbd>Spasi</kbd> menghindar <kbd>E</kbd> pulihkan <kbd>Esc</kbd> jeda</div>`;
const ambil = (n: string) => el.querySelector<HTMLElement>(`[data-h=${n}]`)!;
const nyawa = ambil('nyawa'), tenaga = ambil('tenaga'), sel = ambil('sel'), khas = ambil('khas'), jalur = ambil('jalur'), bos = ambil('bos'), celah = ambil('celah'), kabar = ambil('kabar'), irama = ambil('irama'), denyut = ambil('denyut'), tulisanSeru = ambil('seru');
const balon = pasangBalon(ambil('balon'), gambarTokoh);
// Menulis ke DOM hanya saat nilainya berubah.
const lama = new Map<string, string>();
function tulis(kunci: string, nilai: string, f: (v: string) => void) { if (lama.get(kunci) !== nilai) { lama.set(kunci, nilai); f(nilai); } }
const isi = (k: string, b: HTMLElement, r: number) => tulis(k, Math.max(0, Math.min(1, r)).toFixed(3), (v) => { for (const i of b.querySelectorAll<HTMLElement>('i')) i.style.transform = `scaleX(${v})`; });

let jam = 0, lalu = 0, sampai = 0;
export function beriKabar(teks: string, detik = 2.2) { kabar.textContent = teks; sampai = jam + detik * 1000; }
export function seru(teks: string) { const b = document.createElement('b'); b.textContent = teks; tulisanSeru.replaceChildren(b); }
export const ucapkan = (k: Kata) => balon.putar(k as Baris);
export function tampilkanHud(ya: boolean) { el.hidden = !ya; balon.kosongkan(); tulisanSeru.replaceChildren(); kabar.textContent = ''; if (ya) { const t = lama.get('tombol'); lama.clear(); if (t !== undefined) lama.set('tombol', t); balon.ukur(); } }

export function perbaruiHud(d: Laga, kapal: { x: number; y: number }) {
  const kini = performance.now(), ms = Math.min(50, kini - lalu), kx = kapal.x * layar.lebar, ky = kapal.y * layar.tinggi, b = d.babak, boss = d.lawan.filter((l) => !l.def.alat); lalu = kini; jam += ms;
  isi('nyawa', nyawa, d.nyawa / HARGA.nyawa); tulis('nyawaT', b.aman ? 'Belum bisa kalah' : `${Math.ceil(d.nyawa)} nyawa${d.perisai ? `, ${d.perisai} pelat` : ''}`, (v) => { nyawa.lastElementChild!.textContent = v; });
  isi('tenaga', tenaga, d.tenaga / HARGA.tenaga); tulis('oleng', String(sedangOleng(d)), (v) => { tenaga.lastElementChild!.textContent = v === 'true' ? 'Oleng' : 'Tenaga'; tenaga.classList.toggle('lelah', v === 'true'); });
  tulis('sel', `${d.sel}${!!d.pulihSampai}`, () => { sel.innerHTML = `${'<i class="ada"></i>'.repeat(d.sel)}${'<i></i>'.repeat(HARGA.sel - d.sel)}<span>${d.pulihSampai ? 'Memulihkan' : `Sel pulih ${d.sel}`}</span>`; });
  const m = b.meter?.(d) ?? null; tulis('khasT', m?.nama ?? '', (v) => { khas.hidden = !v; khas.lastElementChild!.textContent = v; }); if (m) { isi('khas', khas, m.isi); tulis('khasW', m.warna ?? '', (v) => { (khas.firstElementChild as HTMLElement).style.background = v; }); }
  const k = d.planet.tombol; tulis('tombol', k?.join() ?? '', () => { if (k) el.querySelector('.tombol')!.insertAdjacentHTML('beforeend', ` <kbd>${k[0]}</kbd> ${k[1]}`); });
  tulis('tujuan', b.tujuan, (v) => { jalur.firstElementChild!.textContent = v; }); tulis('rel', String(!d.lawan.length), (v) => { (jalur.lastElementChild as HTMLElement).hidden = v === 'false'; });
  if (b.urut) { const penuh = b.urut.reduce((n, id) => n + (d.planet.kalimat[id]!.panjang ?? 8), 4); isi('jalur', jalur, d.ketuk / penuh); }
  tulis('bos', boss.map((l) => l.def.nama).join(' dan '), (v) => { bos.hidden = !v; bos.firstElementChild!.textContent = v; bos.lastElementChild!.innerHTML = boss.map((l) => `<div class="batang"><i class="jejak"></i><i class="isi"></i>${boss.length > 1 ? `<b>${l.def.nama}</b>` : ''}</div>`).join(''); });
  if (d.lawan.length) { for (const l of boss) isi(`bosHp${l.no}`, bos.lastElementChild!.children[l.no] as HTMLElement, l.hp / l.def.hp); tulis('jurus', d.antre.find((a) => a.awal <= d.ketuk)?.nama ?? bossHidup(d)[0]?.def.gelar ?? '', (v) => { bos.children[1]!.textContent = v; }); }
  tulis('celah', d.celah ?? '', (v) => { celah.hidden = !v; celah.firstElementChild!.textContent = v; });
  const f = d.ketuk - Math.floor(d.ketuk), main = d.hasil === 'jalan' && d.ketuk > -1; irama.style.transform = `translate3d(${kx.toFixed(1)}px, ${Math.min(ky, layar.tinggi * 0.86).toFixed(1)}px, 0)`;
  denyut.style.opacity = main ? (f * f * 0.85).toFixed(2) : '0'; if (!tenang.matches) denyut.style.transform = `scale(${(1.42 - 0.42 * f).toFixed(3)})`;
  if (sampai && jam > sampai) { kabar.textContent = ''; sampai = 0; }
  balon.perbarui(kx, ky, ms, !b.aman && d.nyawa < HARGA.nyawa * 0.3);
}
