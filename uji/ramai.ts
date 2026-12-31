// Seberapa ramai dan seberapa besar serpih tiap stage Mars: node uji/ramai.ts [benih]
import { buatBot } from '../src/aturan/bot.ts';
import { adalahRintangan, buatDunia, langkah } from '../src/aturan/simulasi.ts';
import { MARS } from '../src/data/mars.ts';
import { kapalUji, rata } from './bantu.ts';

const benih = Number(process.argv[2] ?? 3);
for (const l of MARS.level) for (const st of l.stage) if (!st.tenang && st.panjang) {
  const d = buatDunia(st, kapalUji({ ...rata(4), bentuk: 2 }), { benih }), bot = buatBot(benih, 'jago'); let n = 0, kosong = 0, isi = 0, maks = 0, hancur = 0, regu = 0, luka = 0;
  while (d.hasil === 'jalan' && d.jarak < st.panjang) { langkah(d, bot(d)); d.nyawa = d.kapal.nyawaMaks; const k = d.musuh.filter((m) => !adalahRintangan(m.jenis) && m.jenis !== 'puing' && m.jenis !== 'ranjau' && m.z > 0).length; n++; isi += k; maks = Math.max(maks, k); if (!k) kosong++; for (const e of d.kejadian) { if (e.jenis === 'hancur') hancur++; if (e.jenis === 'regu') regu++; if (e.jenis === 'terluka') luka++; } d.kejadian.length = 0; }
  console.log(st.nama.padEnd(26), `rata-rata ${(isi / n).toFixed(1)}`, `terbanyak ${maks}`, `kosong ${Math.round(kosong / n * 100)}%`, `hancur ${hancur}`, `regu habis ${regu}`, `luka ${luka}`, `serpih ${d.serpih}`);
}
