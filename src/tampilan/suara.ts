// Pintu ke perangkat suara: jam lagu, efek, dan suara tokoh. Musiknya sendiri di musik.ts. Baru menyala setelah pemain menekan sesuatu.
import type { IdAlat } from '../data/lagu.ts';
import type { IdLagu, Pembicara } from '../data/tipe.ts';
import type { IdSenjata } from '../data/senjata.ts';
import { TOKOH } from '../data/tokoh.ts';
import { bahayaMars, efekMars } from './mars/suara.ts';
import type { AlatBunyi } from './mars/bahaya/alat.ts';
import { Mesin, TUNDA_TEKAN, contoh, hertz, lunak, rongga, siapkan, tahan } from './musik.ts';
import type { Putaran, RasaLagu } from './musik.ts';
import { saatBerubah, setelan } from './setelan.ts';
export type { RasaLagu } from './musik.ts';

let ctx: AudioContext | null = null, mesin: Mesin, saluran: GainNode, gema: DelayNode, volumeMusik: GainNode, desis: AudioBuffer;
const terakhir = new Map<string, number>();
const hidup = () => ctx?.state === 'running';

export function nyalakanSuara() {
  if (ctx) { if (ctx.state === 'suspended' && !document.hidden) void ctx.resume(); return; }
  try { ctx = new AudioContext(); } catch { return; } // tanpa suara, game tetap jalan
  const c = ctx, atap = c.createWaveShaper(), masuk = c.createGain(), kurva = new Float32Array(2049);
  // Tidak pernah lewat 0,98, jadi musik dan ledakan bareng pun tidak pecah.
  for (let i = 0; i < 2049; i++) kurva[i] = lunak(i / 512 - 2, 0.7, 0.28);
  atap.curve = kurva; masuk.gain.value = 0.5; masuk.connect(atap).connect(c.destination);
  saluran = c.createGain(); volumeMusik = c.createGain(); saluran.connect(masuk); volumeMusik.connect(masuk); mesin = new Mesin(c, volumeMusik);
  gema = c.createDelay(1); const balik = c.createGain(), redup = c.createBiquadFilter(); gema.delayTime.value = 0.17; balik.gain.value = 0.42; redup.frequency.value = 1100; gema.connect(redup).connect(balik).connect(gema); balik.connect(saluran);
  desis = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = desis.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  keras(); saatBerubah(keras);
  document.addEventListener('visibilitychange', () => { if (document.hidden) void c.suspend(); else void c.resume(); });
  if (ingin) mainkan(ingin.lagu, ingin.detik === null ? null : ingin.detik + (performance.now() - ingin.saat) / 1000, 0.1);
  setInterval(() => { if (hidup() && setelan.musik) putaran?.jadwal(c.currentTime + 0.22); }, 40);
  const cicil = siapkan(c.sampleRate), nanti = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 80)), satu = () => { if (!cicil.next().done) nanti(satu); }; nanti(satu);
}
function keras() { if (!ctx) return; const t = ctx.currentTime; saluran.gain.setTargetAtTime(setelan.suara, t, 0.03); volumeMusik.gain.setTargetAtTime(setelan.musik * 1.2, t, 0.03); }

// ---------- Lagu ----------
let putaran: Putaran | null = null, stage = false, ingin: { lagu: IdLagu; /** null untuk menu dan dialog. */ detik: number | null; saat: number } | null = null;
let halus = 0, saatHalus = 0, tunda = 0;
/** Jam audio yang dihaluskan. `currentTime` di Firefox maju melompat-lompat, jadi di antaranya dimajukan jam biasa. */
function jam(): number {
  const kini = performance.now() / 1000; halus += kini - saatHalus; saatHalus = kini;
  const beda = ctx!.currentTime - halus; return halus += Math.abs(beda) > 0.08 ? beda : beda * 0.12;
}
/** Detik dari bunyi dijadwalkan sampai terdengar, termasuk geseran dari pengaturan. */
const jeda = () => (ctx!.outputLatency || ctx!.baseLatency || 0) + TUNDA_TEKAN + setelan.geser / 1000;
function mainkan(lagu: IdLagu, detik: number | null, pudar: number) {
  putaran?.henti(pudar); stage = detik !== null;
  if (detik === null) putaran = mesin.mulai(lagu, ctx!.currentTime + 0.12);
  else { tunda = jeda(); putaran = mesin.mulai(lagu, jam() - tunda - detik, { lapis: 0, diam: false, gelap: false, rehat: false, marah: false, genting: false }); }
  if (hidup() && setelan.musik) putaran.jadwal(ctx!.currentTime + 0.22);
}
/** Lagu untuk menu dan dialog, semua lapisnya terbuka. Kalau lagunya sama, dibiarkan jalan terus. */
export function aturMusik(lagu: IdLagu) {
  if (ingin?.lagu === lagu && ingin.detik === null) return;
  ingin = { lagu, detik: null, saat: 0 }; if (ctx) mainkan(lagu, null, 1.4);
}
/** Lagu stage. `detik` adalah letak lagu SEKARANG, boleh minus kalau ketukan 0 belum sampai. */
export function mulaiLagu(lagu: IdLagu, detik: number) { ingin = { lagu, detik, saat: performance.now() }; if (ctx) mainkan(lagu, detik, 0.25); }
export function hentiLagu(pudar = 0.6) { putaran?.henti(pudar); putaran = null; ingin = null; }
/** Detik lagu stage yang sedang TERDENGAR, sudah dihaluskan dan dikurangi jeda perangkat suara. null kalau tidak ada lagu stage yang bunyi. */
export function jamLagu(): number | null {
  if (!putaran || !stage || !hidup()) return null;
  tunda += (jeda() - tunda) * 0.03; return jam() - putaran.nol - tunda;
}
export function rasaLagu(r: RasaLagu) { if (stage) putaran?.rasa(r); }

// ---------- Efek ----------
let saat = 0; // mulai bunyi yang sedang disusun
function nada(f0: number, f1: number, lama: number, kuat: number, bentuk: OscillatorType = 'sine', nanti = 0, redup = 0) {
  const c = ctx!, t = saat + nanti, o = c.createOscillator(), g = c.createGain(); let ujung: AudioNode = o;
  o.type = bentuk; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + lama);
  if (redup) { const l = c.createBiquadFilter(); l.frequency.value = redup; o.connect(l); ujung = l; }
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(kuat, t + Math.min(0.01, lama * 0.2)); g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
  ujung.connect(g).connect(saluran); o.start(t); o.stop(t + lama + 0.02); o.onended = () => g.disconnect();
}
/** Derau yang tapisnya bergerak. `naik` detik sampai paling keras. */
function angin(f0: number, f1: number, lama: number, kuat: number, q = 0.8, jenis: BiquadFilterType = 'lowpass', nanti = 0, naik = 0.012) {
  const c = ctx!, t = saat + nanti, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = desis; s.loop = true; f.type = jenis; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + lama);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(kuat, t + naik); g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
  s.connect(f).connect(g).connect(saluran); s.start(t, Math.random()); s.stop(t + lama + 0.02); s.onended = () => g.disconnect();
}
const alat = (id: IdAlat, m: number, lama: number, kuat: number, nanti = 0) => mesin.bunyikan(id, saat + nanti, m, lama, kuat, saluran);
/** Nada ke-i dari akor yang sedang bunyi, jadi efek yang bernada selalu cocok dengan lagunya. */
function akor(i: number, rendah = 72): number { const n = putaran?.nadaAkor(putaran.ketuk() - tunda / putaran.seper / 4, rendah) ?? [74, 78, 81]; return n[i % n.length]! + 12 * Math.floor(i / n.length); }
/** Musik menunduk sebentar supaya bunyi penting terdengar jelas. */
function tunduk(dalam: number, lama: number) { const g = mesin.keluar.gain; g.cancelScheduledValues(saat); g.setTargetAtTime(dalam, saat, 0.01); g.setTargetAtTime(1, saat + lama, 0.12); }
function peluit(lama: number, nanti = 0) {
  const b = contoh('peluit', ctx!.sampleRate, () => { const sr = ctx!.sampleRate, x = new Float32Array(sr * 0.7); let p = 0; for (let i = 0; i < x.length; i++) { const g = Math.sin(i / sr * 220); p += (2380 + 90 * g) / sr * Math.PI * 2; x[i] = Math.sin(p) * (0.7 + 0.3 * g) + (Math.random() - 0.5) * 0.12; } return x; });
  mesin.putar(b, saat + nanti, saluran, 0.8, 1, lama, 0.01, 0.015);
}
const ALAT: AlatBunyi = { nada, angin, alat, akor, tunduk, peluit };
/** Bunyi tiap bahaya: aba-aba, saat incarannya terkunci, dan saat mendarat. */
const BAHAYA: Record<string, readonly [() => void, () => void]> = {
  tinju: [() => { nada(110, 320, 0.36, 0.5, 'sawtooth', 0, 2600); nada(784, 784, 0.08, 0.55, 'square', 0, 3400); nada(784, 784, 0.08, 0.55, 'square', 0.13, 3400); }, () => { alat('besi', 0, 0, 1); alat('kickPecah', 0, 0, 1); nada(120, 34, 0.5, 0.6); angin(1600, 90, 0.4, 0.45); }],
  lempar: [() => { nada(560, 1500, 0.34, 0.7, 'triangle'); nada(1120, 3000, 0.34, 0.22, 'triangle'); alat('besi', 0, 0, 0.7); }, () => { alat('tom', 0, 0, 0.9); angin(2200, 260, 0.24, 0.4); }],
  laser: [() => { nada(330, 1500, 0.42, 0.4, 'sawtooth', 0, 3200); nada(1320, 1320, 0.07, 0.5, 'square', 0, 4200); nada(1320, 1320, 0.07, 0.5, 'square', 0.14, 4200); }, () => { nada(2100, 160, 0.26, 0.26, 'sawtooth', 0, 3600); nada(1050, 80, 0.3, 0.2, 'square', 0, 1800); angin(5200, 900, 0.16, 0.24, 0.8, 'highpass'); }],
  diam: [() => peluit(0.46), () => { nada(420, 38, 0.3, 0.4, 'triangle'); alat('cap', 0, 0, 0.9); }],
  jalan: [() => { peluit(0.1); peluit(0.1, 0.17); }, () => { peluit(0.09); alat('cap', 0, 0, 0.6); }],
  cincin: [() => [0, 1, 2].forEach((i) => alat('kaca', akor(i, 76), 0.6, 0.5, i * 0.07)), () => { alat('lonceng', akor(0, 74), 1.2, 0.7); alat('kaca', akor(2, 76), 0.8, 0.4); alat('gong', 0, 0, 0.35); }],
  pasang: [() => { angin(500, 2800, 0.95, 1.1, 1.1, 'lowpass', 0, 0.6); nada(294, 494, 0.5, 0.5, 'triangle'); alat('lonceng', akor(0, 74), 0.5, 1); alat('lonceng', akor(1, 74), 0.6, 1, 0.16); }, () => { angin(2600, 240, 0.95, 0.6); angin(5200, 2200, 0.4, 0.14, 0.7, 'highpass'); nada(95, 40, 0.5, 0.45); }],
  pintuIrama: [() => { alat('kayu', 0, 0, 1); alat('jam', 0, 0, 1, 0.1); alat('kayu', 0, 0, 1, 0.2); }, () => { alat('besi', 0, 0, 0.5); alat('cap', 0, 0, 0.6, 0.02); }],
  kereta: [() => { for (const [d, l] of [[0, 0.16], [0.24, 0.5]] as const) for (const f of [311, 370, 466]) nada(f, f * 0.985, l, 0.36, 'sawtooth', d, 3000); }, () => { angin(150, 95, 2, 0.6, 0.6, 'lowpass', 0, 0.08); for (let i = 0; i < 8; i++) alat('tom', 0, 0, i % 2 ? 0.28 : 0.4, i * 0.22); nada(58, 42, 1.6, 0.35, 'triangle'); }],
  lengan: [() => { nada(300, 170, 0.36, 0.5, 'sawtooth', 0, 2600); alat('besi', 0, 0, 1); angin(700, 2600, 0.4, 0.7, 1.4, 'bandpass', 0, 0.25); }, () => { angin(700, 3200, 0.16, 1, 1.4, 'bandpass', 0, 0.1); angin(3000, 500, 0.26, 1, 1.4, 'bandpass', 0.14); nada(140, 60, 0.3, 0.4); }],
  ...bahayaMars(ALAT),
  ombak: [() => { angin(400, 1900, 1.5, 0.9, 0.7, 'lowpass', 0, 1); alat('lonceng', akor(0, 74), 0.7, 1.3); alat('lonceng', akor(0, 74), 0.7, 1.2, 0.26); }, () => { angin(3200, 300, 1.2, 0.6); nada(80, 38, 0.6, 0.4); }],
};
let untai = 0;
const naik = (id: IdAlat, n: number, jarak: number, kuat: number, lama = 0.7, rendah = 74) => { for (let i = 0; i < n; i++) alat(id, akor(i, rendah), lama, kuat, i * jarak); };
const EFEK = {
  ...efekMars(ALAT),
  tembak: () => alat('gambang', akor(0, 60), 0.1, 0.3), kena: (j: string) => { if (j === 'kritis') { alat('besi', 0, 0, 0.22); alat('kaca', akor(1, 76), 0.12, 0.3); } else nada(420, 250, 0.05, 0.18, 'triangle'); }, mental: () => alat('kayu', 0, 0, 0.25),
  hancur: (j: string) => {
    if (j !== 'bos') { angin(1900, 130, 0.4, 0.42); nada(180, 42, 0.34, 0.42); alat('besi', 0, 0, 0.3, 0.03); return; }
    tunduk(0.25, 1.4); for (const d of [0, 0.22, 0.5]) { angin(1500, 60, 1.1, 0.6, 0.8, 'lowpass', d); nada(130, 26, 0.9, 0.55, 'sine', d); } alat('gong', 0, 0, 1, 0.5); naik('lonceng', 6, 0.1, 0.5, 1.6);
  },
  ledak: () => { angin(1500, 60, 0.9, 0.7); nada(130, 28, 0.8, 0.65); alat('krash', 0, 0, 0.3); },
  terluka: () => { tunduk(0.45, 0.35); nada(230, 55, 0.32, 0.5, 'sawtooth', 0, 1500); angin(1000, 140, 0.28, 0.55); alat('cap', 0, 0, 0.8); },
  // Embusan yang datang lalu lewat, supaya hindaran terasa ngebut.
  hindar: () => { angin(380, 2300, 0.2, 0.8, 1.1, 'bandpass', 0, 0.12); angin(2100, 420, 0.36, 0.75, 0.9, 'bandpass', 0.13, 0.03); angin(260, 120, 0.42, 0.6); },
  tepat: () => { tunduk(0.6, 0.2); naik('kaca', 4, 0.045, 0.55, 0.9, 76); }, pas: () => { alat('kaca', akor(1, 76), 0.25, 0.34); alat('kaca', akor(2, 76), 0.35, 0.3, 0.05); }, lapis: () => { naik('bilah', 5, 0.06, 0.45, 0.8, 67); alat('krash', 0, 0, 0.22); },
  balik: () => { alat('tom', 0, 0, 0.7); nada(260, 1100, 0.2, 0.26, 'triangle'); alat('bilah', akor(0), 0.4, 0.5); }, pantul: () => { tunduk(0.55, 0.25); angin(1700, 70, 0.55, 0.6); nada(150, 32, 0.5, 0.6); alat('besi', 0, 0, 0.9); },
  kilat: () => { nada(200, 1100, 0.4, 0.2, 'sawtooth', 0, 2600); naik('kaca', 5, 0.055, 0.42, 0.6, 76); }, pulih: () => { nada(300, 620, 0.5, 0.16); naik('kotak', 3, 0.09, 0.4, 0.8); },
  pungut: () => { const k = ctx!.currentTime; untai = k - (terakhir.get('untai') ?? 0) < 1 ? Math.min(untai + 1, 7) : 0; terakhir.set('untai', k); alat('kaca', akor(untai, 72), 0.16, 0.28); },
  regu: () => { for (const n of [0, 1, 2]) alat('kaca', akor(n + 1, 72), 0.14, 0.4, n * 0.06); },
  hadiah: () => naik('kotak', 5, 0.09, 0.55, 1.1), lelah: () => nada(150, 88, 0.36, 0.26, 'square', 0, 900), maling: () => { nada(700, 1500, 0.26, 0.4, 'triangle'); nada(700, 1500, 0.2, 0.36, 'triangle', 0.16); },
  marah: () => { tunduk(0.35, 0.7); nada(62, 175, 0.9, 0.5, 'sawtooth', 0, 1300); nada(93, 262, 0.9, 0.3, 'sawtooth', 0, 1300); angin(200, 1800, 1, 0.45, 0.8, 'lowpass', 0, 0.8); }, datang: () => { nada(56, 40, 2.4, 0.5, 'sawtooth', 0, 500); angin(120, 700, 2, 0.35, 0.8, 'lowpass', 0, 1.2); alat('gong', 0, 0, 0.8); },
  tekan: () => alat('kayu', 0, 0, 0.3), beli: () => { alat('kotak', akor(2), 0.2, 0.5); alat('kotak', akor(3), 0.5, 0.5, 0.08); alat('cap', 0, 0, 0.4, 0.08); }, kalah: () => { [0, -3, -7, -12].forEach((s, i) => alat('elpiano', 62 + s, 1.2, 0.5, i * 0.2)); nada(150, 48, 1.4, 0.24, 'triangle'); },
  aba: (j: string) => { tunduk(0.42, 0.34); BAHAYA[j]?.[0](); }, mendarat: (j: string) => { tunduk(0.72, 0.12); BAHAYA[j]?.[1](); },
  kunci: (j: string) => { tunduk(0.6, 0.12); const f = j === 'tinju' ? 988 : j === 'lempar' ? 1175 : 1568; nada(f, f, 0.05, 0.4, 'square', 0, 4200); nada(f * 1.335, f * 1.335, 0.08, 0.4, 'square', 0.07, 4200); },
} as const;
export type IdEfek = keyof typeof EFEK;
const JARAK: Partial<Record<IdEfek, number>> = { kena: 0.06, mental: 0.08, hancur: 0.05, pungut: 0.03, ledak: 0.09 };
/** `jenis` membedakan bunyi aba, kunci, dan mendarat tiap bahaya, juga pukulan kritis dan boss yang tumbang. */
export function bunyi(id: IdEfek, jenis = '') {
  if (!ctx || !hidup() || !setelan.suara) return;
  const t = ctx.currentTime, k = id === 'aba' || id === 'mendarat' ? id + jenis : id; if (t - (terakhir.get(k) ?? -1) < (JARAK[id] ?? 0.04)) return;
  terakhir.set(k, t); saat = t; EFEK[id](jenis);
}

let slotAkhir = -99, slotNanti = -99;
/** Tembakan jadi nada dari akor yang sedang bunyi. `slot` nomor seperempat ketukannya. */
export function bunyiTembak(slot: number, senjata: IdSenjata, laras: number) {
  if (!ctx || !hidup() || !setelan.suara) return;
  const beda = slot - slotAkhir, sudah = slot === slotNanti, kini = ctx.currentTime; slotAkhir = slot; slotNanti = -99;
  if (!sudah) petik(kini, slot, senjata, laras);
  // Rentetan: tembakan berikutnya langsung dijadwalkan pas di kisi lagu, jadi jeda perangkat suara tidak membuatnya meleset.
  if (putaran && beda > 0 && beda <= 4) { slotNanti = slot + beda; petik(Math.max(kini, putaran.nol + slotNanti * putaran.seper), slotNanti, senjata, laras); }
}
function petik(t: number, slot: number, senjata: IdSenjata, laras: number) {
  saat = t; const i = ((slot % 16) + 16) % 16, n = putaran?.nadaAkor(slot / 4, 60) ?? [62, 66, 69], m = n[[0, 2, 1, 2, 0, 1, 2, 1, 0, 2, 1, 2, 1, 0, 2, 1][i]! % n.length]!, k = 0.24 * [1, 0.55, 0.75, 0.55][i % 4]!;
  if (senjata === 'paku') { alat('besi', 0, 0, k * 0.5); alat('elpiano', m - 12, 0.16, k); alat('tom', 0, 0, k * 0.6); }
  else if (senjata === 'sobek') { angin(2000, 1000, 0.07, k * 0.4, 1, 'bandpass'); alat('siter', m, 0.09, k); alat('siter', m + 7, 0.08, k * 0.6, 0.02); }
  else if (senjata === 'lebah') { alat('sinar', m, 0.07, k * 0.6); alat('sinar', m + 0.25, 0.07, k * 0.5); }
  else { alat('gambang', m, 0.12, k); alat('cap', 0, 0, k * 0.4); }
  if (laras > 1) alat('gambang', m - 12, 0.12, k * 0.7);
  if (laras > 2) alat('elpiano', n[(n.indexOf(m) + 1) % n.length]!, 0.14, k * 0.6);
  if (laras > 3) alat('siter', m - 12, 0.16, k * 0.6);
}

// ---------- Suara tokoh ----------
const VOKAL: Record<string, readonly number[]> = { a: [730, 1150, 2450], i: [290, 2250, 3000], u: [310, 850, 2250], e: [520, 1800, 2500], o: [540, 880, 2400] };
/** Milidetik per huruf saat tokoh ini bicara. */
export const iramaBicara = (siapa: Pembicara) => siapa ? TOKOH[siapa].tempo : 26;
/** Milidetik sampai huruf berikutnya: koma ditarik sebentar, titik lebih lama. */
export function jedaHuruf(siapa: Pembicara, huruf: string): number { const t = iramaBicara(siapa); return /[.!?…]/.test(huruf) ? t * 3 + 210 : /[,;:]/.test(huruf) ? t * 2 + 110 : t; }
/** Nada (MIDI) untuk satu huruf, sebelum dicocokkan ke lagu. */
export function nadaBicara(siapa: Exclude<Pembicara, ''>, huruf: string, ke: number): number {
  const s = TOKOH[siapa].suara, n = Math.floor(ke / s.tiap); if (s.alun) return s.dasar + s.alun[n % s.alun.length]!;
  return s.dasar + Math.round((((huruf.toLowerCase().codePointAt(0) ?? 97) * 7) % 13 / 12 - 0.5) * 2 * s.rentang);
}
let hitung = 0, bicaraAkhir = 0;
/** Suara satu huruf dialog. `ke` nomor hurufnya di kalimat. Boleh dipanggil untuk tiap huruf, yang tidak perlu bunyi dilewati sendiri. */
export function gumam(siapa: Pembicara, huruf = '', ke = 0) {
  if (!siapa || !ctx || !hidup() || !setelan.suara) return;
  const s = TOKOH[siapa].suara, t = ctx.currentTime, sr = ctx.sampleRate;
  if (!huruf) { ke = hitung += s.tiap; huruf = 'aiueokr'[hitung % 7]!; }
  if (ke % s.tiap || !/[\p{L}\p{N}]/u.test(huruf) || t - bicaraAkhir < 0.025) return;
  bicaraAkhir = t;
  const v = 'aiueo'.includes(huruf.toLowerCase()) ? huruf.toLowerCase() : 'aiueo'[huruf.codePointAt(0)! % 5]!,
    // Contohnya dibuat di tengah alunannya: makin jauh digeser, makin cempreng.
    tengah = s.dasar + (s.alun ? Math.round(s.alun.reduce((a, b) => a + b, 0) / s.alun.length) : 0), f = hertz(tengah), mulut = s.bunyi === 'mulut', kunci = mulut ? `mulut-${siapa}-${v}` : s.bunyi;
  const b = contoh(kunci, sr, () => {
    if (mulut) return tahan(sr, f, { warna: rongga(VOKAL[v]!.map((p) => p * s.rongga!), 0.05), napas: siapa === 'Kala' ? 0.25 : 0.06, getar: siapa === 'Purnama' ? 14 : 0, lama: 0.9 });
    const x = tahan(sr, f, { warna: s.bunyi === 'bip' ? (h) => h % 2 ? 1 / h : 0 : s.bunyi === 'cap' ? (h) => h < 9 ? 1 / h ** 0.7 : 0 : (h, hz) => 1 / h ** 0.6 / (1 + (hz / 2600) ** 2), lama: 0.6, rapat: s.bunyi === 'gerigi' ? [-30, 25] : [0] });
    if (s.bunyi === 'gerigi') for (let i = 0; i < x.length; i++) x[i] = Math.round(Math.tanh(x[i]! * 1.5 * (0.55 + 0.45 * Math.sign(Math.sin(i / sr * 245)))) * 9) / 9; // berderak dan kasar
    return x;
  });
  const n = Math.floor(ke / s.tiap), dasar = s.alun && putaran ? putaran.selaraskanTonik(s.dasar) - s.dasar : 0, m = nadaBicara(siapa, huruf, ke) + dasar, tinggi = putaran?.selaraskan(m) ?? m, k = s.kuat * (s.tekan?.[n % s.tekan.length] ?? 1);
  mesin.putar(b, t, saluran, k, 2 ** ((tinggi - tengah) / 12), s.lama, mulut ? 0.008 : 0.002, s.lama * 0.3);
  if (s.bunyi === 'cap') { saat = t; alat('cap', 0, 0, 0.5); }
  if (s.gema) mesin.putar(b, t, gema, k * s.gema, 2 ** ((tinggi - tengah) / 12), s.lama, 0.01, s.lama * 0.3);
}
