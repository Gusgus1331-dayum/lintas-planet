// Berapa tembakan untuk mematikan tiap musuh, menurut banyaknya upgrade. Satu tembakan = satu rentetan di seperempat ketukan.
// node uji/tembakan.ts [mars|bumi]
import { buatDunia, DIAM, langkah } from '../src/aturan/simulasi.ts';
import type { Musuh } from '../src/aturan/simulasi.ts';
import { terbuka } from '../src/aturan/regu.ts';
import { PLANET } from '../src/data/planet.ts';
import type { JenisMusuh } from '../src/data/tipe.ts';
import { kapalUji, rata } from './bantu.ts';

const planet = PLANET.find((p) => p.id === (process.argv[2] ?? 'mars'))!, dasar = { ...planet.level[0]!.stage[0]!, isi: {}, pola: [], radio: [], bos: undefined, panjang: 9000 };
const kapal = planet.id === 'mars' ? [[12, 3, 2], [16, 4, 2], [20, 5, 3], [28, 7, 3]] as const : [[0, 0, 0], [4, 1, 1], [8, 2, 1], [12, 3, 1]] as const;
const jenis: JenisMusuh[] = [...new Set(planet.level.flatMap((l) => l.stage.flatMap((s) => [...Object.keys(s.isi) as JenisMusuh[], 'nyamuk' as const])))].filter((j) => !['regu', 'tiang', 'palang', 'pintu', 'laser'].includes(j));
/** Musuhnya dipaku di depan kapal, lalu ditembak terus sampai hancur. */
function hitung(j: JenisMusuh, n: number, bentuk: number, amarah: number, lemah = false): number {
  const d = buatDunia({ ...dasar, isi: { [j]: 1 } } as typeof dasar, kapalUji(rata(n, bentuk)));
  while (!d.musuh.length) { d.nyawa = d.kapal.nyawaMaks; langkah(d, DIAM); }
  const m: Musuh = d.musuh[0]!; d.musuh = [m]; d.jadwal = []; let kali = 0;
  for (let i = 0; i < 3000; i++) {
    m.x = d.x; m.y = d.y; m.z = 14; m.t = 0.01; m.aba = lemah && m.jenis === 'turet' ? 1 : 0; if (m.jenis === 'seragam') { m.pola = lemah ? 2 : 0; m.jeda = 0; } d.nyawa = d.kapal.nyawaMaks; d.tenaga = d.kapal.tenagaMaks; d.bahaya = []; if (d.amarah) d.amarah.nilai = amarah;
    d.kejadian = []; langkah(d, { ...DIAM, tembak: !lemah || terbuka(m, d.ketuk + 0.15) });
    if (d.kejadian.some((k) => k.jenis === 'kena')) kali++;
    if (d.kejadian.some((k) => k.jenis === 'hancur')) return kali;
  }
  return NaN;
}
console.log(`${planet.nama}. Tenang${planet.id === 'mars' ? ' / Panas' : ''}, kapal rata, Stempel Pos.`);
console.log(['musuh'.padEnd(11), ...kapal.map(([t]) => `${t} upgrade`.padStart(12))].join(''));
for (const j of jenis) console.log(j.padEnd(11) + kapal.map(([, n, b]) => `${hitung(j, n, b, 0)}${planet.id === 'mars' ? ` / ${hitung(j, n, b, 60)}` : ''}`.padStart(12)).join(''));
if (planet.id === 'mars') { console.log('\nCuma menembak titik lemahnya, Tenang:'); for (const j of ['turet', 'penembak', 'toa', 'seragam'] as const) console.log(j.padEnd(11) + kapal.map(([, n, b]) => `${hitung(j, n, b, 0, true)}`.padStart(12)).join('')); }
