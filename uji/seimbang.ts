// Ukur kesulitan dengan bot. Bot bukan manusia: angkanya untuk membandingkan, bukan menilai seru.
import { PLANET } from '../src/data/planet.ts';
import { mainkan, rata } from './bantu.ts';

const N = Number(process.argv[2] ?? 60);
const RAKITAN = [['awal', rata(0)], ['total4', { ...rata(1), bentuk: 1 }], ['total8', { ...rata(2), bentuk: 1 }], ['total12', { ...rata(3), bentuk: 1 }]] as const;
console.log('Tiap kolom: persen menang, serpih didapat, sisa nyawa rata-rata, lama main. Pemain bot "santai" kecuali kolom terakhir.');
for (const p of PLANET) for (const lv of p.level) for (const st of lv.stage) {
  const ukur = (nama: string, r: Parameters<typeof mainkan>[1], profil: 'santai' | 'jago') => {
    let menang = 0, serpih = 0, waktu = 0, nyawa = 0;
    for (let i = 0; i < N; i++) { const d = mainkan(st, r, i + 1, profil); if (d.hasil === 'menang') menang++; serpih += d.serpih; waktu += d.waktu; nyawa += d.nyawa / d.kapal.nyawaMaks; }
    return `${nama} ${String(Math.round(menang / N * 100)).padStart(3)}% ${String(Math.round(serpih / N)).padStart(3)}s ${String(Math.round(nyawa / N * 100)).padStart(3)}hp ${String(Math.round(waktu / N)).padStart(3)}d`;
  };
  console.log(`${lv.nama} / ${st.nama}`.padEnd(38), [...RAKITAN.map(([n, r]) => ukur(n, r, 'santai')), ukur('jago-awal', rata(0), 'jago')].join(' | '));
}
