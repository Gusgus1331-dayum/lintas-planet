// Ukur kesulitan planet prototipe dengan bot, dibagi ke beberapa inti prosesor.
//   node uji/seimbang-prototipe.ts merkurius                          semua babak, 200 kali
//   node uji/seimbang-prototipe.ts merkurius babak=laron kuat=1.3,1.5 hp=1,1.2   mencoba semua gabungan, hp sebagai pengali
//   Pilihan lain: kali=100, jejak=tolong, menang=suluh, semua=mars:kejar,venus:namai, inti=2 (jumlah inti prosesor yang dipakai)
import { availableParallelism } from 'node:os';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { DAFTAR } from '../prototipe/daftar.ts';
import { TANPA, buatBot } from '../prototipe/inti/bot.ts';
import { buatLaga, langkahLaga } from '../prototipe/inti/laga.ts';
import { daftarBabak } from '../prototipe/inti/tipe.ts';
import { tungguGiliran } from './giliran.ts';

type Profil = 'santai' | 'jago' | 'diam';
interface Kerja { baris: number; id: string; babak: string; profil: Profil; dari: number; sampai: number; kuat?: number; hp?: number; jejak?: string; menang: string[]; semua: Record<string, string> }
interface Hasil { baris: number; main: number; menang: number; detik: number; kena: number; sebab: Record<string, number> }

function kerjakan(k: Kerja): Hasil {
  const p = DAFTAR.find((x) => x.id === k.id)!, asli = daftarBabak(p).find((x) => x.id === k.babak)!, h: Hasil = { baris: k.baris, main: 0, menang: 0, detik: 0, kena: 0, sebab: {} };
  const b = { ...asli, kuat: k.kuat ?? asli.kuat, ...(asli.lawan ? { lawan: asli.lawan.map((l) => l.alat ? l : { ...l, hp: l.hp * (k.hp ?? 1) }) } : {}) };
  for (let i = k.dari; i <= k.sampai; i++) {
    const d = buatLaga(p, b, i, { jejak: k.jejak, menang: k.menang, semua: k.semua }), bot = k.profil === 'diam' ? () => TANPA : buatBot(k.profil, i);
    for (let n = 0; d.hasil === 'jalan' && n < 60 * 360; n++) { langkahLaga(d, bot(d)); for (const e of d.kejadian) if (e.jenis === 'terluka') h.sebab[e.teks] = (h.sebab[e.teks] ?? 0) + 1; d.kejadian.length = 0; }
    h.main++; h.menang += +(d.hasil === 'menang'); h.detik += d.waktu; h.kena += d.kena;
  }
  return h;
}

if (!isMainThread) parentPort!.on('message', (k: Kerja) => parentPort!.postMessage(kerjakan(k)));
else {
  const [id = DAFTAR.at(-1)!.id, ...sisa] = process.argv.slice(2), o = Object.fromEntries(sisa.map((s) => s.split('=') as [string, string])), p = DAFTAR.find((x) => x.id === id);
  if (!p) throw new Error(`Planet ${id} tidak ada. Pilihannya: ${DAFTAR.map((x) => x.id).join(', ')}`);
  const kali = Number(o.kali ?? 200), angka = (s?: string) => s ? s.split(',').map(Number) : [undefined], menang = o.menang?.split(',') ?? [], semua = Object.fromEntries((o.semua?.split(',') ?? []).map((x) => x.split(':') as [string, string])), sapu = !!(o.kuat ?? o.hp), POTONG = 20;
  const baris: { judul: string; nama: string; h: Hasil }[] = [], antre: Kerja[] = [];
  for (const b of daftarBabak(p).filter((x) => !o.babak || o.babak.split(',').includes(x.id))) for (const kuat of angka(o.kuat)) for (const hp of angka(o.hp)) for (const [profil, n] of [['santai', kali], ['jago', Math.min(kali, 60)], ...(sapu ? [] : [['diam', 1]])] as [Profil, number][]) {
    const no = baris.length; baris.push({ judul: `${b.nama}${b.santai ? `, target ${b.santai.join(' sampai ')}%` : ''}${sapu ? `, kuat ${kuat ?? b.kuat}, hp x${hp ?? 1}` : ''}`, nama: profil, h: { baris: no, main: 0, menang: 0, detik: 0, kena: 0, sebab: {} } });
    for (let i = 1; i <= n; i += POTONG) antre.push({ baris: no, id, babak: b.id, profil, dari: i, sampai: Math.min(n, i + POTONG - 1), kuat, hp, jejak: o.jejak, menang, semua });
  }
  await tungguGiliran('cek');
  // Sisakan dua inti supaya laptopnya tetap bisa dipakai.
  await Promise.all(Array.from({ length: Math.min(antre.length, Number(o.inti) || Math.max(1, availableParallelism() - 2)) }, () => new Promise<void>((ok, gagal) => {
    const w = new Worker(new URL(import.meta.url)), lagi = () => { const k = antre.shift(); if (k) w.postMessage(k); else void w.terminate().then(() => ok()); };
    w.on('message', (h: Hasil) => { const t = baris[h.baris]!.h; for (const n of ['main', 'menang', 'detik', 'kena'] as const) t[n] += h[n]; for (const [s, j] of Object.entries(h.sebab)) t.sebab[s] = (t.sebab[s] ?? 0) + j; lagi(); }).on('error', gagal); lagi();
  })));
  let lalu = '';
  for (const { judul, nama, h } of baris) {
    if (judul !== lalu) console.log(lalu = judul); const n = h.main, sebab = Object.entries(h.sebab).sort((x, y) => y[1] - x[1]).slice(0, 5).map(([s, j]) => `${s} ${(j / n).toFixed(1)}`).join(', ');
    console.log(`  ${nama.padEnd(7)}${(h.menang / n * 100).toFixed(1).padStart(6)}%  ${(h.detik / n).toFixed(0).padStart(4)} dtk  kena ${(h.kena / n).toFixed(1)} (${sebab})`);
  }
}
