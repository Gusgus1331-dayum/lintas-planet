// Ukur kesulitan dengan bot. Bot bukan manusia: angkanya untuk membandingkan, bukan menilai seru. Tiap stage dihitung di benang sendiri.
// node uji/seimbang.ts [banyak main] [planet] [potongan id level atau nama stage], misalnya: node uji/seimbang.ts 40 mars "bos"
import { availableParallelism } from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { PLANET } from '../src/data/planet.ts';
import { mainkan, rata } from './bantu.ts';

type Rakitan = readonly (readonly [string, Parameters<typeof mainkan>[1]])[];
/** Kapal yang wajar di tiap planet. Mars dimulai setelah Bumi tamat, jadi kapalnya sudah kuat. */
const RAKITAN: Record<string, Rakitan> = {
  bumi: [['awal', rata(0)], ['total4', { ...rata(1), bentuk: 1 }], ['total8', { ...rata(2), bentuk: 1 }], ['total12', { ...rata(3), bentuk: 1 }]],
  mars: [['total12', { ...rata(3), bentuk: 2 }], ['total16', { ...rata(4), bentuk: 2 }], ['total20', { ...rata(5), bentuk: 3 }], ['total28', { ...rata(7), bentuk: 3 }]],
};
if (isMainThread) {
  const N = Number(process.argv[2] ?? 60), mau = process.argv[3], saring = process.argv[4]?.toLowerCase() ?? '', antre = PLANET.flatMap((p, i) => mau && p.id !== mau ? [] : p.level.flatMap((l, j) => l.stage.flatMap((st, k) => `${l.id} ${st.nama}`.toLowerCase().includes(saring) ? [{ i, j, k }] : []))), hasil: string[] = [];
  console.log('Tiap kolom: persen menang, serpih didapat, sisa nyawa rata-rata, lama main. Pemain bot "santai" kecuali kolom terakhir.');
  let ke = 0; // sebanyak inti prosesor, disisakan dua supaya laptopnya tetap bisa dipakai
  await Promise.all(Array.from({ length: Math.max(1, availableParallelism() - 2) }, async () => { while (ke < antre.length) { const n = ke++; hasil[n] = await new Promise<string>((ok, gagal) => { new Worker(new URL(import.meta.url), { workerData: { ...antre[n]!, N } }).once('message', ok).once('error', gagal); }); } }));
  console.log(hasil.join('\n'));
} else {
  const { i, j, k: ke, N } = workerData as { i: number; j: number; k: number; N: number }, planet = PLANET[i]!, lv = planet.level[j]!, st = lv.stage[ke]!, rakitan = RAKITAN[planet.id] ?? RAKITAN.bumi!;
  {
    const ukur = (nama: string, r: Parameters<typeof mainkan>[1], profil: 'santai' | 'jago') => {
      let menang = 0, serpih = 0, waktu = 0, nyawa = 0;
      for (let k = 0; k < N; k++) { const d = mainkan(st, r, k + 1, profil); if (d.hasil === 'menang') menang++; serpih += d.serpih; waktu += d.waktu; nyawa += d.nyawa / d.kapal.nyawaMaks; }
      return `${nama} ${String(Math.round(menang / N * 100)).padStart(3)}% ${String(Math.round(serpih / N)).padStart(3)}s ${String(Math.round(nyawa / N * 100)).padStart(3)}hp ${String(Math.round(waktu / N)).padStart(3)}d`;
    };
    parentPort!.postMessage(`${lv.nama} / ${st.nama}`.padEnd(38) + [...rakitan.map(([n, r]) => ukur(n, r, 'santai')), ukur('jago', rakitan[0]![1], 'jago')].join(' | '));
  }
}
