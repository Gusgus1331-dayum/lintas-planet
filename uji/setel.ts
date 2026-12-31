// Coba beberapa angka boss Mars sekaligus tanpa mengubah datanya. Tiap kolom: bot santai menang, lamanya, lalu bot jago.
// node uji/setel.ts 40 '[["fobos",6800,2.1],["suster",5600,1.2]]'      isinya [id, nyawa, kuat]
import { availableParallelism } from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { PLANET } from '../src/data/planet.ts';
import { mainkan, rata } from './bantu.ts';
const R: Record<string, any> = { t12: { ...rata(3), bentuk: 2 }, t16: { ...rata(4), bentuk: 3 }, t20: { ...rata(5), bentuk: 3 }, t24: { ...rata(6), bentuk: 3 }, t28: { ...rata(7), bentuk: 3 } };
const stage = PLANET[1]!.level.flatMap((l: any) => l.stage).filter((s: any) => s.bos);
if (isMainThread) {
  const N = Number(process.argv[2] ?? 24), daftar = JSON.parse(process.argv[3]!); // [id, hp, kuat]
  const kerja = daftar.flatMap(([id, hp, kuat]: any) => Object.keys(R).map((r) => ({ id, hp, kuat, r, N })));
  const hasil = new Map<string, string>(); let ke = 0;
  await Promise.all(Array.from({ length: Math.max(1, availableParallelism() - 2) }, async () => { while (ke < kerja.length) { const k = kerja[ke++]; const h = await new Promise<string>((ok, no) => new Worker(new URL(import.meta.url), { workerData: k }).once('message', ok).once('error', no)); hasil.set(`${k.id} ${k.hp} ${k.kuat} ${k.r}`, h); } }));
  for (const [id, hp, kuat] of daftar) console.log(`${id} hp${hp} k${kuat}`.padEnd(26) + Object.keys(R).map((r) => `${r} ${hasil.get(`${id} ${hp} ${kuat} ${r}`)}`).join(' | '));
} else {
  const { id, hp, kuat, r, N } = workerData as any, st = stage.find((s: any) => s.bos.id === id), bos = { ...st.bos, hp, kuat }; if (bos.kembar) bos.kembar = { ...bos.kembar, hp };
  let m = 0, t = 0, jago = 0, tj = 0;
  for (let k = 1; k <= N; k++) { const d = mainkan({ ...st, bos }, R[r], k, 'santai'); if (d.hasil === 'menang') m++; t += d.waktu; const j = mainkan({ ...st, bos }, R[r], k, 'jago'); if (j.hasil === 'menang') jago++; tj += j.waktu; }
  parentPort!.postMessage(`${String(Math.round(m / N * 100)).padStart(3)}% ${Math.round(t / N)}d j${Math.round(jago / N * 100)} ${Math.round(tj / N)}d`);
}
