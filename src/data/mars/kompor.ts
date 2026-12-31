// Kompor, drone pengejek: makin panik makin ngebut. Lagu dan jurusnya ditulis bersama, karena serangannya bagian dari lagunya.
// Angka boss-nya di ../bos.ts. Bentuk lagu dijelaskan di ../lagu.ts, bentuk kalimat serangan di ../pola.ts.
//
// Rumusnya satu: tiap bar dia ngoceh dua ketukan, diam satu ketukan, lalu semua alat memukul di ketukan keempat. Pukulan pertama dan penutup tiap jurus jatuh di pukulan itu (ketukan 3 dan 7).
// Aba-aba selalu tiga ketukan lebih dulu, jadi ocehannya sudah membocorkan irama serangannya.
// Lagunya berputar bareng jurusnya: `kompor` dua bar napas lalu tiga jurus, `kompor2` empat bar jurus di antara dua bar napas. Ubah panjang kalimat berarti ubah lagunya juga.
import type { DefLagu } from '../lagu.ts';
import type { Frasa, IdLaguMars } from '../tipe.ts';

/** Satu putaran fase satu: napas, lalu enam bar jurus. Bar ganjil boleh beda. */
const delapan = (napas: string, a: string, b = a, akhir = b) => `${napas} ${a} ${b} ${a} ${b} ${a} ${akhir}`;
/** Satu putaran fase dua. Bar pertama masih sisa napasnya, bar terakhir napas berikutnya. */
const enam = (sisa: string, a: string, b: string, akhir: string, napas: string) => `${sisa} ${a} ${b} ${a} ${akhir} ${napas}`;

export const LAGU_KOMPOR = {
  // Pawai yang sok jago: snare diseret, bas jalan, dan toa sember yang selalu jatuh di nada yang salah.
  kompor: {
    bpm: 132, bar: 4, tangga: ['D4', 'semua'], keras: 1.28, gema: 0.16, pompa: 0.25, ayun: 0.24,
    akor: 'Dm A7 Dm Dm Gm Dm Bb7 A7 Dm Eb Dm F7 Bb7 Gm Edim A7',
    drum: [
      [0, 'kick', 1.1, delapan('x............... x.......x.......', 'x.....x...x.....', 'x.....x...x.....', 'x.....x...x...x.')],
      [0, 'snareMars', 0.8, delapan('. ........o.o.ooxx', '..oox..o..oox..o', '..oox..o..oox.oo', '..oox..o..ooxxxx')],
      [0, 'hat', 0.4, delapan('....o.......o... ....o...........', '..x.')], [0, 'uap', 0.3, delapan('x.......o....... x...............', '.')], [0, 'cap', 0.8, delapan('. .', '............x...')],
      [3, 'hat', 0.3, delapan('. .', 'xoxo')], [3, 'tamborin', 0.32, delapan('. ............x.x.', '....x.......x...')], [3, 'tom', 0.5, delapan('. .', '.', '.........x.x....', '........x.x.xxxx')], [3, 'krash', 0.24, delapan('. .', '.', '.', '............x...')],
      [4, 'kickPecah', 0.6, 'x...'], [4, 'snare', 0.5, '....x.......x.xx'],
    ],
    bas: [[0, 'basPetik', 0.74, delapan('1-----------.... 1-------5-5-6-a-', '1-..3-..5-.65-..', '8-..7-..5-.31-..')], [3, 'tuba', 0.34, delapan('. .', '1-..5-..1-..5-..')]],
    iring: [[0, 'organ', 0.4, delapan('. .', '..x...x...x.....')], [0, 'terompet', 0.42, delapan('x-.............. .', '............x-..')], [3, 'cuk', 0.36, delapan('. .', '..xo..xo..xo..xo')], [4, 'gerinda', 0.3, delapan('. .', 'x-..x-..x-..x-..')]],
    petik: [[3, 'lonceng', 0.3, delapan('. .', '............5-..')]],
    nada: [
      // Ocehannya. Dua alat satu suara: gergaji pecah buat sembernya, terompet buat sombongnya.
      ...([[1, 'gerinda', 0.36], [1, 'terompet', 0.5]] as const).map(([l, alat, kuat]) => [l, alat, kuat, 'c---b---a---9--- 8-------....7.9b c.bc..6-....0-.. c.bc..f-....c-.. f.ef..b-....5-.. f.ef..h-....c-.. h.gh.fe-....8-.. d.cd.cb-....7-.. '
        + 'f---e---d---c--- a-------....79ab c.bc..65....0-.. a.9a..3-....f-.. 8.78..e-....8-.. 8.78..h-....5-.. e.de.gh-....j-.. j.ij.ih-....7-..'] as const),
      // Dia menertawakan leluconnya sendiri, di ketukan yang seharusnya sepi.
      [2, 'bilah', 0.6, delapan('. .', '........hfhf....', '.')], [2, 'suling', 0.42, delapan('. .', '.', '........cbcb....')],
    ],
  },
  // Lagu yang sama waktu dia panik: naik satu nada, basnya lari, ocehannya tersandung. Napasnya cuma dua kali setengah, dipotong batuk.
  kompor2: {
    bpm: 152, bar: 4, tangga: ['E4', 'semua'], keras: 1.16, gema: 0.14, pompa: 0.45, ayun: 0.12,
    akor: 'Em Em C7 Am B7 Em F Em G7 F#dim B7 Em',
    drum: [
      [0, 'kickKeras', 1.1, enam('x...............', 'x.....x.x.......', 'x...x...x.x.....', 'x...x...x...x.x.', 'x...............')], [0, 'snareMars', 0.8, enam('x.......o.o.oxox', '..oox..o..oox.o.', '..oox.oo..oox.oo', '..oox.ooxoxoxxxx', '.')],
      [0, 'hat', 0.42, enam('....o...o...o...', '..x...x...x...x.', '..x...x...x...x.', '..x...x...x...x.', '....o...o...o...')], [0, 'uap', 0.32, enam('....x...o...x...', '.', '.', '.', 'x...o...x...o...')], [0, 'cap', 0.85, enam('x...............', '............x...', '............x...', '............x...', '.')],
      [3, 'hat', 0.32, enam('.', 'xoxo', 'xoxo', 'xoxo', '.')], [3, 'tamborin', 0.34, enam('............x.x.', '..x.', '..x.', '..x.', '.')], [4, 'besi', 0.5, enam('x...............', '......x...x.....', '......x...x..x..', '......x...x..x..', '.')], [4, 'kickPecah', 0.55, enam('x...............', 'x...', 'x...', 'x...', '.')], [4, 'krash', 0.24, enam('x...............', '.', '.', '............x...', '.')],
    ],
    bas: [[0, 'basSynth', 0.6, enam('1-......5-5-6-a-', '1-1.3-3.5-5.6-5.', '8-8.7-7.5-3.1-..', '8-7.5-3.4-a.1-..', '1-----------....')], [4, 'asam', 0.34, enam('.', '1.81.18.1.b.1...', '1.81.18.1.b.1...', '1.81.18.1.b.1...', '.')]],
    iring: [[0, 'organ', 0.42, enam('.', '..x...x...x...x.', '..x...x...x...x.', '..x...x...x...x.', '.')], [0, 'terompet', 0.42, enam('x-..............', '............x-..', '............x-..', '............x-..', 'x-..............')], [3, 'gerinda', 0.28, enam('.', 'x-..x-..x-......', 'x-..x-..x-......', 'x-..x-..x-......', '.')]],
    petik: [[2, 'siter', 0.4, enam('.', '........6.5.....', '........5.6.....', '........7.8.....', '.')]],
    nada: [
      ...([[1, 'gerinda', 0.36], [1, 'terompet', 0.5]] as const).map(([l, alat, kuat]) => [l, alat, kuat, 'c-......5.7.9.b. c.bc.bc6....0-.. e.de.dea....8-.. c.bc.bcf....5-.. b.ab.abh....7-.. c--b--a--9--8--- '
        + 'd-......5.79.b.b c.bc.bc6....c-.. f.ef.efb....3-.. e.de.deh....2-.. h.gh.fed....b-.. c--b--a--9--8---'] as const),
      [2, 'bilah', 0.6, enam('.', '........hghg....', '.', '.', '.')], [2, 'suling', 0.42, enam('.', '.', '........jiji....', '........hgfe....', '.')],
      [3, 'sinar', 0.24, enam('.', 'o.no.noi....c-..', '.', 'o.no.noi....c-..', '.')],
    ],
  },
} satisfies Partial<Record<IdLaguMars, DefLagu>>;

export const FRASA_KOMPOR: Record<string, Frasa> = {
  // ---------- 132: tiap jurus satu irama ----------
  /** Dua cepat, satu lambat. */
  ejekTeriak: { nama: 'Ngomporin', ejek: true, isi: [['teriak', 3, { y: 'kamu' }], ['teriak', 4, { y: 'kamu' }], ['teriak', 7, { y: 'kamu' }]] },
  /** Sinkop: tiga lompatan satu setengah ketukan, lalu ditutup rapat. */
  ejekPercik: { nama: 'Ngomporin dikit', ejek: true, isi: [['percik', 3, { x: 'kamu', aba: 3 }], ['percik', 4.5, { x: 'kamu', aba: 3 }], ['percik', 6, { x: 'kamu', aba: 3 }], ['percik', 7, { x: 'kamu', aba: 3 }]] },
  /** Jeda palsu: dia menarik napas, pukulan lagunya lewat tanpa serangan, lalu teriakannya telat setengah ketukan. */
  ejekCampur: { nama: 'Ngomporin terus', ejek: true, isi: [['teriak', 3, { y: 'kamu' }], ['percik', 4.5, { x: 'kamu', aba: 3 }], ['teriak', 7.5, { y: 'kamu', aba: 3.5 }]] },
  ambilNapas: { nama: 'Ambil napas', isi: [['rehat', 0, { lama: 7, teks: 'TOANYA TERBUKA' }]] },

  // ---------- 152: iramanya sama jelasnya, ruangnya yang makin sempit ----------
  /** HA-HAK di pinggir, tunggu, HA-HAK di tengah. */
  volumePenuh: { nama: 'Volume penuh', ejek: true, isi: [['teriak', 3, { y: [-7, 7], lama: 0.3 }], ['teriak', 3.5, { y: [-7, 7], lama: 0.3 }], ['teriak', 6.5, { y: [0], lama: 0.3 }], ['teriak', 7, { y: [0] }]] },
  /** Derap: dua cepat, dua cepat, satu. */
  percikRentet: { nama: 'Percikan beruntun', ejek: true, isi: [['percik', 3, { x: 'kamu', aba: 3 }], ['percik', 3.5, { x: 'kamu', aba: 3 }], ['percik', 5, { x: 'kamu', aba: 3 }], ['percik', 5.5, { x: 'kamu', aba: 3 }], ['percik', 7, { x: 'kamu', aba: 3 }]] },
  /** Satu, dua, lalu tiganya telat. */
  cekSuara: { nama: 'Cek satu dua', ejek: true, isi: [['teriak', 3, { y: [5] }], ['teriak', 4, { y: [-5] }], ['teriak', 5.5, { y: [0], aba: 3.5 }], ['percik', 7, { x: 'kamu', aba: 3 }]] },
  /** Baru setengah napas sudah batuk. Toanya menutup sebentar, lalu terbuka lagi. */
  ngosNgosan: { nama: 'Ngos-ngosan', isi: [['rehat', 0, { lama: 3, teks: 'DIA NGOS-NGOSAN' }], ['teriak', 4, { y: 'kamu', aba: 2.5 }], ['rehat', 4.5, { lama: 3, teks: 'DIA NGOS-NGOSAN' }]] },
};
