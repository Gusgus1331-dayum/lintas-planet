// Mengukur lagu tanpa mendengarkannya: dirender mesin musik game sendiri di Chrome, lalu dihitung kerasnya.
//   node uji/ukur-lagu.ts                        semua lagu Bumi (patokan) dan Mars
//   node uji/ukur-lagu.ts kompor kompor2         lagu tertentu
//   node uji/ukur-lagu.ts kompor --samakan       cari `keras` supaya lapis 3-nya sekeras lagu Bumi
//   node uji/ukur-lagu.ts kompor --nada          tulis melodinya sebagai nama nada, dan nada yang bertabrakan di ketukan kuat. Tanpa browser
// Pilihan: --lapis 0,3  --putaran 2  --marah (lapis 4 terbuka dan nadanya naik setengah)  --sasaran -16.4  --wav folder
// Kolom: LUFS menurut ITU-R BS.1770. `ayun` jarak bagian terpelan dan terkeras, jendela 3 detik. `lengkung` persen contoh yang dibengkokkan atap mesin musik.
// Patokan 18 lagu Bumi: lapis 3 di -16.1 sampai -16.8 (sendu dan jatuh -18.4 dan -19.4), lapis 0 di -17.9 sampai -21.5, lengkung paling banyak 0.07, bas -2 sampai -9, tinggi -9 sampai -20.
import { existsSync, mkdirSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { LAGU } from '../src/data/lagu.ts';
import type { DefLagu } from '../src/data/lagu.ts';
import { LAGU_MARS } from '../src/data/laguMars.ts';
import type { IdLagu } from '../src/data/tipe.ts';
import { ALAT, bacaAkor, nadaBas, naikTangga, susun } from '../src/tampilan/musik.ts';

const arg = process.argv.slice(2), ambil = (n: string, b: string) => { const i = arg.indexOf(`--${n}`); return i < 0 ? b : arg.splice(i, 2)[1]!; }, ada = (n: string) => { const i = arg.indexOf(`--${n}`); if (i >= 0) arg.splice(i, 1); return i >= 0; };
const lapis = ambil('lapis', '0,3').split(',').map(Number), putaran = Number(ambil('putaran', '2')), sasaran = Number(ambil('sasaran', '-16.4')), wav = ambil('wav', ''), marah = ada('marah'), samakan = ada('samakan'), nada = ada('nada');
const mars = Object.keys(LAGU_MARS) as IdLagu[], bumi = (Object.keys(LAGU) as IdLagu[]).filter((id) => !mars.includes(id));
const pilih = (arg.length ? arg : ['bumi', 'mars']).flatMap((a) => a === 'bumi' ? bumi : a === 'mars' ? mars : [a as IdLagu]);
for (const id of pilih) if (!LAGU[id]) throw new Error(`Lagu "${id}" tidak ada`);

// ---------- Membaca nadanya ----------
const NAMA = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'], sebut = (m: number) => `${NAMA[m % 12]}${Math.floor(m / 12) - 1}`;
interface Bunyi { apa: string; lapis: number; m: number; dari: number; sampai: number }
/** Bar sampai semua polanya kembali ke awal. */
const satuPutaran = (L: DefLagu) => Math.max(...[L.akor, ...[...L.bas, ...L.iring, ...L.petik, ...L.nada].map((b) => b[3])].map((p) => p.split(' ').length));
/** Semua nada satu putaran penuh, dalam seperempat ketukan. */
function semuaNada(L: DefLagu): Bunyi[] {
  const akor = L.akor.split(' ').map(bacaAkor), per = L.bar * 4, hasil: Bunyi[] = [];
  for (const cara of ['bas', 'iring', 'petik', 'nada'] as const) for (const [l, alat, , pola] of L[cara]) {
    const bar = pola.split(' '), n = satuPutaran(L) * per, di = (i: number) => { const p = bar[Math.floor(i / per) % bar.length]!; return p[i % per % p.length]!; };
    for (let i = 0; i < n; i++) {
      const h = di(i); if (h === '.' || h === '-') continue;
      let j = i + 1; while (di(j) === '-' && j < i + 48) j++;
      const a = akor[Math.floor(i / per) % akor.length]!, s = susun(a, ALAT[alat].rendah ?? 60), k = parseInt(h, 36) - 1, tambah = (m: number) => hasil.push({ apa: `${cara} ${alat}`, lapis: l, m, dari: i, sampai: j });
      if (cara === 'nada') tambah(naikTangga(L, parseInt(h, 36))); else if (cara === 'bas') tambah(nadaBas(h, a, ALAT[alat].rendah!)); else if (cara === 'petik') tambah(s[k % s.length]! + 12 * Math.floor(k / s.length)); else s.forEach(tambah);
    }
  }
  return hasil;
}
function tulisNada(id: IdLagu) {
  const L = LAGU[id], per = L.bar * 4, akor = L.akor.split(' '), semua = semuaNada(L);
  console.log(`\n${id}  ${L.bpm} ketukan, ${L.tangga.join(' ')}`);
  for (const apa of new Set(semua.filter((b) => b.apa.startsWith('nada')).map((b) => `${b.lapis} ${b.apa}`))) {
    const isi = semua.filter((b) => `${b.lapis} ${b.apa}` === apa), bar = satuPutaran(L); console.log(` lapis ${apa}`);
    for (let k = 0; k < bar; k += 4) console.log(`   ${Array.from({ length: 4 }, (_, i) => { const n = isi.filter((b) => Math.floor(b.dari / per) === k + i); return `${akor[(k + i) % akor.length]!.padEnd(6)} ${n.map((b) => `${sebut(b.m)}${(b.dari % 4) ? "'" : ''}:${b.sampai - b.dari}`).join(' ')}`.padEnd(52); }).join('| ')}`);
  }
  // Setengah nada, dekat atau selang satu oktaf, yang bunyi bersamaan di ketukan kuat, kecuali memang isi akornya.
  const tabrak = new Map<string, string[]>();
  for (let i = 0; i < Math.max(...semua.map((b) => b.dari)) + 1; i += per === 16 ? 8 : per) {
    const a = bacaAkor(akor[Math.floor(i / per) % akor.length]!), isiAkor = a.jarak.map((j) => (a.akar + j) % 12), bunyi = semua.filter((b) => b.dari <= i && b.sampai > i);
    for (const [k, p] of bunyi.entries()) for (const q of bunyi.slice(k + 1)) if (p.apa !== q.apa && [1, 11, 13].includes(Math.abs(p.m - q.m)) && !(isiAkor.includes(p.m % 12) && isiAkor.includes(q.m % 12))) { const n = `${p.apa} (${p.lapis}) lawan ${q.apa} (${q.lapis})`; tabrak.set(n, [...tabrak.get(n) ?? [], `bar ${Math.floor(i / per) + 1} ketuk ${i % per / 4 + 1}: ${sebut(p.m)} ${sebut(q.m)}`]); }
  }
  for (const [n, letak] of tabrak) console.log(` tabrakan ${n}: ${[...new Set(letak)].join(', ')}`);
}
if (nada) { pilih.forEach(tulisNada); process.exit(0); }

// ---------- Mengukur bunyinya ----------
// Kuncinya sama dengan foto.ts, supaya tidak berebut laptop dengan sesi lain.
const tempatKunci = Array.from({ length: Number(process.env.FOTO_JATAH ?? 1) }, (_, i) => join(tmpdir(), `lintas-planet-foto${i || ''}.kunci`));
let kunci = '';
for (let i = 0; !kunci; i++) {
  for (const k of tempatKunci) { if (existsSync(k) && Date.now() - statSync(k).mtimeMs >= 90000) rmSync(k, { force: true }); try { writeFileSync(k, String(process.pid), { flag: 'wx' }); kunci = k; break; } catch { /* sedang dipakai sesi lain */ } }
  if (kunci) setInterval(() => { try { utimesSync(kunci, new Date(), new Date()); } catch { /* sudah dilepas */ } }, 20000).unref();
  if (!kunci) { if (!i) console.log('menunggu giliran'); await new Promise((r) => setTimeout(r, 1000)); }
}
interface Ukuran { lufs: number; ayun: number; puncak: number; lengkung: number; bas: number; tengah: number; tinggi: number; pcm?: string }
/** Berjalan di dalam browser. */
async function ukurDiBrowser(o: { id: IdLagu; lapis: number; putaran: number; marah: boolean; keras?: number; wav: boolean }): Promise<Ukuran> {
  const jalur = '/src/tampilan/musik.ts', { Mesin } = await import(jalur) as typeof import('../src/tampilan/musik.ts'), { LAGU } = await import('/src/data/lagu.ts' as string) as typeof import('../src/data/lagu.ts');
  const L = LAGU[o.id], asli = L.keras;
  const sr = 48000, bar = Math.max(...[L.akor, ...[...L.drum, ...L.bas, ...L.iring, ...L.petik, ...L.nada].map((b) => b[3])].map((p) => p.split(' ').length)), lama = bar * o.putaran * L.bar * 60 / L.bpm;
  // Dirender per potong 16 detik, dengan 2 detik pemanasan yang dibuang, dan nadanya dijadwalkan sedikit demi sedikit seperti di game. Sekaligus semua membuat Chrome kehabisan memori.
  const n = Math.ceil(lama * sr), sisi = [new Float32Array(n), new Float32Array(n)], PANAS = 2;
  for (let awal = 0; awal < lama; awal += 16) {
    const panjang = Math.min(16, lama - awal) + PANAS, c = new OfflineAudioContext(2, Math.ceil(panjang * sr), sr); L.keras = o.keras ?? asli;
    const main = new Mesin(c, c.destination).mulai(o.id, PANAS - awal, { lapis: o.lapis, diam: false, gelap: false, rehat: false, marah: o.marah, genting: false }); L.keras = asli;
    main.jadwal(1.2); for (let t = 1; t < panjang; t++) void c.suspend(t).then(() => { main.jadwal(t + 1.2); void c.resume(); });
    const b = await c.startRendering(); for (const k of [0, 1]) sisi[k]!.set(b.getChannelData(k).subarray(PANAS * sr, PANAS * sr + n - awal * sr), awal * sr);
  }
  const tapis = (x: Float32Array, [b0, b1, b2, a1, a2]: readonly number[]) => { const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = x[i]!, w = b0! * v + b1! * x1 + b2! * x2 - a1! * y1 - a2! * y2; x2 = x1; x1 = v; y2 = y1; y1 = w; y[i] = w; } return y; };
  // Dua tapis baku BS.1770 di 48 kHz: telinga kurang peka nada rendah dan lebih peka nada tinggi.
  const telinga = sisi.map((x) => tapis(tapis(x, [1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585]), [1, -2, 1, -1.99004745483398, 0.99007225036621]));
  const kuat = (xs: Float32Array[], a: number, z: number) => { let j = 0; for (const x of xs) for (let i = a; i < z; i++) j += x[i]! * x[i]!; return j / (z - a); }, dB = (p: number) => -0.691 + 10 * Math.log10(p + 1e-12);
  const jendela = (detik: number, langkah: number) => { const h: number[] = [], w = detik * sr; for (let a = 0; a + w <= n; a += langkah * sr) h.push(kuat(telinga, a, a + w)); return h; };
  const rata = (h: number[]) => h.reduce((a, v) => a + v, 0) / Math.max(1, h.length), petak = jendela(0.4, 0.1).filter((p) => dB(p) > -70), lufs = dB(rata(petak.filter((p) => dB(p) > dB(rata(petak)) - 10))), panjang = jendela(3, 0.5).map(dB);
  const lolos = (f: number, atas: boolean) => { const w = 2 * Math.PI * f / sr, k = Math.cos(w), a = Math.sin(w) / Math.SQRT2, q = 1 + a, s = atas ? 1 + k : 1 - k; return [s / 2 / q, (atas ? -s : s) / q, s / 2 / q, -2 * k / q, (1 - a) / q]; };
  const pita = (f: number, atas: boolean) => sisi.map((x) => tapis(tapis(x, lolos(f, atas)), lolos(f, atas))), total = kuat(sisi, 0, n), bagi = (p: number) => 10 * Math.log10(p / total + 1e-9), rendah = kuat(pita(200, false), 0, n), tinggi = kuat(pita(2500, true), 0, n);
  let puncak = 0, bengkok = 0; for (const x of sisi) for (let i = 0; i < n; i++) { const v = Math.abs(x[i]!); if (v > puncak) puncak = v; if (v > 0.62) bengkok++; }
  let pcm: string | undefined; if (o.wav) { const d = new Int16Array(n * 2); for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) d[i * 2 + k] = sisi[k]![i]! * 32767; const u = new Uint8Array(d.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); pcm = btoa(s); }
  return { lufs, ayun: Math.max(...panjang) - Math.min(...panjang), puncak, lengkung: 100 * bengkok / n / 2, bas: bagi(rendah), tengah: bagi(Math.max(0, total - rendah - tinggi)), tinggi: bagi(tinggi), ...(pcm ? { pcm } : {}) };
}
const server = await createServer({ server: { port: 0, hmr: false, watch: null }, logLevel: 'error' }); await server.listen();
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const kosong = `${server.resolvedUrls!.local[0]}ukur-lagu`;
  const f = (v: number, n = 7, d = 1) => v.toFixed(d).padStart(n);
  console.log(`${'lagu'.padEnd(10)} lapis   LUFS   ayun puncak lengkung%   bas tengah tinggi (dB dari total)  keras`);
  for (const id of pilih) {
    const p = await browser.newPage(); await p.route(kosong, (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html>' })); await p.goto(kosong);
    const ukur = (l: number, keras?: number, akhir = true) => p.evaluate(ukurDiBrowser, { id, lapis: l, putaran, marah, wav: !!wav && akhir, ...(keras ? { keras } : {}) });
    let baru: number | undefined;
    // Peredam membuat kerasnya tidak lurus dengan `keras`, jadi didekati beberapa kali.
    if (samakan) { baru = LAGU[id].keras; for (let i = 0; i < 5; i++) { const beda = sasaran - (await ukur(3, baru, false)).lufs; if (Math.abs(beda) < 0.1) break; baru = Math.max(0.3, Math.min(3, baru * 10 ** (beda / 16))); } }
    for (const l of lapis) {
      const u = await ukur(l, baru); if (u.pcm) { mkdirSync(wav, { recursive: true }); const d = Buffer.from(u.pcm, 'base64'), k = Buffer.alloc(44); k.write('RIFF', 0); k.writeUInt32LE(36 + d.length, 4); k.write('WAVEfmt ', 8); k.writeUInt32LE(16, 16); k.writeUInt16LE(1, 20); k.writeUInt16LE(2, 22); k.writeUInt32LE(48000, 24); k.writeUInt32LE(192000, 28); k.writeUInt16LE(4, 32); k.writeUInt16LE(16, 34); k.write('data', 36); k.writeUInt32LE(d.length, 40); writeFileSync(join(wav, `${id}-${l}.wav`), Buffer.concat([k, d])); }
      console.log(`${id.padEnd(10)} ${String(l).padStart(5)}${f(u.lufs)}${f(u.ayun)}${f(u.puncak, 7, 2)}${f(u.lengkung, 10, 2)}${f(u.bas, 6)}${f(u.tengah)}${f(u.tinggi)}${' '.repeat(18)}${baru && l === 3 ? `${LAGU[id].keras} jadi ${baru.toFixed(2)}` : LAGU[id].keras}`);
    }
    await p.close();
  }
} finally { await browser.close(); await server.close(); rmSync(kunci, { force: true }); }
process.exit(0);
