// Ukur kesulitan dengan bot. Bot bukan manusia: angkanya untuk membandingkan, bukan menilai seru. Tiap level dihitung di benang sendiri.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { PLANET } from '../src/data/planet.ts';
import { mainkan, rata } from './bantu.ts';

const RAKITAN = [['awal', rata(0)], ['total4', { ...rata(1), bentuk: 1 }], ['total8', { ...rata(2), bentuk: 1 }], ['total12', { ...rata(3), bentuk: 1 }]] as const;
if (isMainThread) {
  const N = Number(process.argv[2] ?? 60);
  console.log('Tiap kolom: persen menang, serpih didapat, sisa nyawa rata-rata, lama main. Pemain bot "santai" kecuali kolom terakhir.');
  const hasil = await Promise.all(PLANET.flatMap((p, i) => p.level.map((_, j) => new Promise<string[]>((ok, gagal) => { new Worker(new URL(import.meta.url), { workerData: { i, j, N } }).once('message', ok).once('error', gagal); }))));
  console.log(hasil.flat().join('\n'));
} else {
  const { i, j, N } = workerData as { i: number; j: number; N: number }, lv = PLANET[i as 0]!.level[j]!;
  parentPort!.postMessage(lv.stage.map((st) => {
    const ukur = (nama: string, r: Parameters<typeof mainkan>[1], profil: 'santai' | 'jago') => {
      let menang = 0, serpih = 0, waktu = 0, nyawa = 0;
      for (let k = 0; k < N; k++) { const d = mainkan(st, r, k + 1, profil); if (d.hasil === 'menang') menang++; serpih += d.serpih; waktu += d.waktu; nyawa += d.nyawa / d.kapal.nyawaMaks; }
      return `${nama} ${String(Math.round(menang / N * 100)).padStart(3)}% ${String(Math.round(serpih / N)).padStart(3)}s ${String(Math.round(nyawa / N * 100)).padStart(3)}hp ${String(Math.round(waktu / N)).padStart(3)}d`;
    };
    return `${lv.nama} / ${st.nama}`.padEnd(38) + [...RAKITAN.map(([n, r]) => ukur(n, r, 'santai')), ukur('jago-awal', rata(0), 'jago')].join(' | ');
  }));
}
