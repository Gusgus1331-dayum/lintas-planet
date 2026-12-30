// Semua suara dibuat dari osilator dan derau, tidak ada berkas rekaman. Baru menyala setelah ketukan pertama pemain.
import type { IdLagu, IdTempat, Pembicara } from '../data/tipe.ts';
import type { IdSenjata } from '../data/senjata.ts';
import { TOKOH } from '../data/tokoh.ts';
import { saatBerubah, setelan } from './setelan.ts';

let ctx: AudioContext | null = null, saluran: GainNode, saluranMusik: GainNode, gema: ConvolverNode, desis: AudioBuffer;
const terakhir = new Map<string, number>();

export function nyalakanSuara() {
  if (ctx) { if (ctx.state === 'suspended' && !document.hidden) void ctx.resume(); return; }
  try { ctx = new AudioContext(); } catch { return; } // tanpa suara, game tetap jalan
  const c = ctx, tekan = c.createDynamicsCompressor(); tekan.connect(c.destination);
  saluran = c.createGain(); saluranMusik = c.createGain(); gema = c.createConvolver();
  saluran.connect(tekan); saluranMusik.connect(tekan); gema.connect(saluranMusik);
  desis = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = desis.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const ruang = c.createBuffer(2, c.sampleRate * 2.6, c.sampleRate); for (let k = 0; k < 2; k++) { const r = ruang.getChannelData(k); for (let i = 0; i < r.length; i++) r[i] = (Math.random() * 2 - 1) * (1 - i / r.length) ** 3.2; } gema.buffer = ruang;
  keras(); saatBerubah(keras);
  document.addEventListener('visibilitychange', () => { if (document.hidden) void c.suspend(); else void c.resume(); });
  setInterval(putarMusik, 180);
}
function keras() { if (!ctx) return; saluran.gain.value = setelan.suara * 0.55; saluranMusik.gain.value = setelan.musik * 0.5; }

function nada(f0: number, f1: number, lama: number, kuat: number, bentuk: OscillatorType = 'sine', tunda = 0, ke: AudioNode = saluran) {
  const c = ctx!, t = c.currentTime + tunda, o = c.createOscillator(), g = c.createGain();
  o.type = bentuk; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + lama);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(kuat, t + Math.min(0.012, lama * 0.2)); g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
  o.connect(g).connect(ke); o.start(t); o.stop(t + lama + 0.02);
}
function angin(f0: number, f1: number, lama: number, kuat: number, q = 0.8, jenis: BiquadFilterType = 'lowpass', tunda = 0) {
  const c = ctx!, t = c.currentTime + tunda, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = desis; f.type = jenis; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + lama);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(kuat, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
  s.connect(f).connect(g).connect(saluran); s.start(t, Math.random()); s.stop(t + lama + 0.02);
}
/** Lonceng logam dengan nada turunan yang tidak bulat, seperti bilah gamelan. */
function bilah(f: number, kuat: number, lama: number, tunda = 0, ke: AudioNode = saluran) { nada(f, f, lama, kuat, 'sine', tunda, ke); nada(f * 2.76, f * 2.75, lama * 0.4, kuat * 0.32, 'sine', tunda, ke); nada(f * 5.4, f * 5.38, lama * 0.14, kuat * 0.16, 'sine', tunda, ke); }

let untai = 0;
const EFEK = {
  tembak: () => { nada(880, 240, 0.09, 0.09, 'square'); angin(3000, 900, 0.05, 0.05); },
  kena: () => nada(520, 300, 0.05, 0.07, 'triangle'), mental: () => bilah(1900, 0.03, 0.1),
  hancur: () => { angin(1800, 120, 0.42, 0.42); nada(190, 42, 0.36, 0.4); }, ledak: () => { angin(1400, 60, 0.9, 0.75); nada(130, 28, 0.8, 0.7); },
  terluka: () => { nada(240, 60, 0.3, 0.5, 'sawtooth'); angin(900, 150, 0.25, 0.5); }, hindar: () => angin(500, 2600, 0.24, 0.24, 1.4, 'bandpass'),
  tepat: () => [0, 1, 2].forEach((i) => bilah([880, 1174, 1568][i]!, 0.14, 0.7, i * 0.045)), kilat: () => { nada(220, 1320, 0.4, 0.2, 'sawtooth'); [0, 1, 2, 3].forEach((i) => bilah(660 * 1.26 ** i, 0.12, 0.6, 0.06 * i)); },
  pungut: () => { const k = ctx!.currentTime; untai = k - (terakhir.get('untai') ?? 0) < 1 ? Math.min(untai + 1, 9) : 0; terakhir.set('untai', k); bilah(990 * 1.07 ** untai, 0.09, 0.2); },
  hadiah: () => [523, 659, 784, 1046].forEach((f, i) => bilah(f, 0.17, 0.9, i * 0.09)), pulih: () => { nada(300, 620, 0.5, 0.16); nada(450, 930, 0.6, 0.1, 'sine', 0.08); },
  lelah: () => nada(150, 90, 0.35, 0.22, 'square'), marah: () => { nada(70, 190, 0.9, 0.5, 'sawtooth'); angin(200, 1600, 1, 0.4); }, aba: () => { nada(330, 660, 0.18, 0.16, 'square'); nada(330, 660, 0.18, 0.13, 'square', 0.2); },
  pas: () => bilah(1174, 0.1, 0.3), lapis: () => bilah(784, 0.14, 0.9), kunci: () => nada(1200, 1200, 0.05, 0.08, 'square'), mendarat: () => { angin(1400, 60, 0.3, 0.4); nada(130, 40, 0.3, 0.4); }, balik: () => bilah(660, 0.12, 0.4), pantul: () => { angin(1400, 60, 0.5, 0.5); }, senyap: () => {},
  maling: () => nada(900, 1700, 0.28, 0.16, 'triangle'), datang: () => { nada(55, 40, 2.4, 0.6, 'sawtooth'); angin(120, 700, 2, 0.35); },
  tekan: () => nada(420, 300, 0.05, 0.12, 'triangle'), beli: () => { bilah(1320, 0.12, 0.25); bilah(1760, 0.14, 0.4, 0.08); }, kalah: () => { nada(220, 55, 1.6, 0.35, 'triangle'); bilah(110, 0.35, 2.6, 0.1); },
} as const;
export type IdEfek = keyof typeof EFEK;
const JARAK: Partial<Record<IdEfek, number>> = { tembak: 0.07, kena: 0.05, mental: 0.08, hancur: 0.05, pungut: 0.03, ledak: 0.09 };
/** `jenis` membedakan bunyi aba, kunci, dan mendarat tiap bahaya. */
export function bunyi(id: IdEfek, _jenis = '') {
  if (!ctx || ctx.state !== 'running' || !setelan.suara) return;
  const t = ctx.currentTime; if (t - (terakhir.get(id) ?? -1) < (JARAK[id] ?? 0.04)) return;
  terakhir.set(id, t); EFEK[id]();
}
/** Gumam pendek saat huruf dialog muncul. Tiap tokoh punya nadanya sendiri. */
export function gumam(siapa: Pembicara, _huruf = '', _ke = 0) {
  if (!siapa || !ctx || ctx.state !== 'running' || !setelan.suara) return;
  const f = TOKOH[siapa].nada * (0.9 + Math.random() * 0.24); nada(f, f * 0.88, 0.06, 0.1, siapa === 'Pipit' || siapa === 'Panen' || siapa === 'Sipir' ? 'square' : 'triangle');
}

// ---------- Musik ----------
/** Tangga nada pelog kira-kira, dalam sen. */
const PELOG = [0, 120, 270, 540, 670, 785, 950];
interface Lagu { dasar: number; ketuk: number; ramai: number; dengung: OscillatorType; naik: number }
const LAGU: Record<IdTempat | 'menu', Lagu> = {
  menu: { dasar: 146.8, ketuk: 0.62, ramai: 0.4, dengung: 'triangle', naik: 1 }, dermaga: { dasar: 146.8, ketuk: 0.62, ramai: 0.4, dengung: 'triangle', naik: 1 }, laut: { dasar: 164.8, ketuk: 0.36, ramai: 0.55, dengung: 'triangle', naik: 1 },
  awan: { dasar: 196, ketuk: 0.4, ramai: 0.5, dengung: 'sine', naik: 2 }, orbit: { dasar: 110, ketuk: 0.5, ramai: 0.34, dengung: 'sine', naik: 2 }, stasiun: { dasar: 92.5, ketuk: 0.46, ramai: 0.28, dengung: 'sawtooth', naik: 1 },
  hutan: { dasar: 130.8, ketuk: 0.42, ramai: 0.46, dengung: 'triangle', naik: 1 }, ngarai: { dasar: 123.5, ketuk: 0.34, ramai: 0.55, dengung: 'sawtooth', naik: 1 }, kawah: { dasar: 87.3, ketuk: 0.36, ramai: 0.4, dengung: 'sawtooth', naik: 1 },
  bulan: { dasar: 103.8, ketuk: 0.56, ramai: 0.3, dengung: 'sine', naik: 2 }, kota: { dasar: 174.6, ketuk: 0.3, ramai: 0.72, dengung: 'triangle', naik: 1 },
};
let lagu: Lagu = LAGU.menu, tegang = false, ketukan = 0, berikut = 0, letak = 3;
/** Keadaan yang mengubah lagu. Dikirim tiap frame selama terbang. */
export interface RasaLagu { /** 0 sampai 3: lapis yang terbuka. */ lapis: number; /** Musik berhenti, tinggal detak. */ diam: boolean; gelap: boolean; rehat: boolean; marah: boolean; /** Nyawa hampir habis. */ genting: boolean }
/** Lagu untuk menu dan dialog. Kalau lagunya sama, dibiarkan jalan terus. */
export function aturMusik(_lagu: IdLagu) { aturTempatLama('dermaga', false); }
/** Lagu stage. `detik` adalah letak lagu SEKARANG, boleh minus kalau ketukan 0 belum sampai. */
export function mulaiLagu(_lagu: IdLagu, _detik: number) {}
export function hentiLagu(_pudar = 0.6) {}
/** Detik lagu stage yang sedang TERDENGAR, sudah dihaluskan dan dikurangi jeda perangkat suara. null kalau tidak ada lagu stage yang bunyi. */
export function jamLagu(): number | null { return null; }
export function rasaLagu(_r: RasaLagu) {}
/** Tembakan jadi nada dari akor yang sedang bunyi. */
export function bunyiTembak(_slot: number, _senjata: IdSenjata, _laras: number) { bunyi('tembak'); }
function aturTempatLama(tempat: IdTempat | 'menu', bos: boolean) { if (lagu !== LAGU[tempat] || tegang !== bos) { lagu = LAGU[tempat]; tegang = bos; ketukan = 0; } }
const sen = (i: number) => lagu.dasar * 2 ** (Math.floor(i / 7) + PELOG[((i % 7) + 7) % 7]! / 1200);
function putarMusik() {
  if (!ctx || ctx.state !== 'running' || !setelan.musik) return;
  const c = ctx, kini = c.currentTime; if (berikut < kini) berikut = kini + 0.05;
  while (berikut < kini + 0.5) {
    const t = berikut - kini, k = ketukan % 32, ketuk = tegang ? 0.2 : lagu.ketuk;
    if (k % 16 === 0) { // dengung panjang dan gong
      for (const [i, q] of [[0, 0.5], [k ? 3 : 4, 1]] as const) for (const geser of [0.996, 1.004]) { const o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(), a = berikut, l = ketuk * 17; o.type = lagu.dengung; o.frequency.value = sen(i) * q * geser; f.frequency.value = tegang ? 520 : 760; g.gain.setValueAtTime(0.0001, a); g.gain.linearRampToValueAtTime(0.075, a + l * 0.35); g.gain.linearRampToValueAtTime(0.0001, a + l); o.connect(f).connect(g); g.connect(saluranMusik); g.connect(gema); o.start(a); o.stop(a + l + 0.05); }
      bilah(lagu.dasar / 2, 0.3, 3.6, t, gema);
    }
    if (Math.random() < (k % 4 === 0 ? 0.9 : k % 2 ? lagu.ramai * 0.5 : lagu.ramai)) { letak = Math.max(0, Math.min(11, letak + [-2, -1, -1, 1, 1, 2, 3, -3][Math.floor(Math.random() * 8)]!)); const f = sen(letak) * lagu.naik; bilah(f, k % 4 ? 0.09 : 0.15, 1.5, t, gema); bilah(f, 0.06, 0.9, t, saluranMusik); }
    if (tegang) { const pola = 'x..xx.x.x..xx.xx'[k % 16]; if (pola === 'x') { nada(k % 8 === 0 ? 120 : 190, 46, 0.2, k % 8 === 0 ? 0.6 : 0.3, 'sine', t, saluranMusik); } }
    else if (lagu.ramai > 0.5 && k % 4 === 2) nada(170, 70, 0.14, 0.16, 'sine', t, saluranMusik);
    berikut += ketuk; ketukan++;
  }
}
