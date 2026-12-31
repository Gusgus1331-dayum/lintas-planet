// Fobos dan Deimos: dua irama yang tidak pernah ketemu, kecuali sekali. Lagu dan jurusnya ditulis bersama, karena serangannya bagian dari lagunya.
// Angka boss-nya di ../bos.ts. Bentuk lagu dijelaskan di ../lagu.ts, bentuk kalimat serangan di ../pola.ts.
import type { DefLagu } from '../lagu.ts';
import type { Frasa, IdLaguMars } from '../tipe.ts';

// Satuannya dua bar, sama dengan satu kalimat serangan. Bar pertama milik Fobos: memanggil dengan nada pendek, meninju di ketukan 2 dan 3.
// Bar kedua milik Deimos: menjawab dengan nada panjang yang selalu telat setengah ketukan, menembak di ketukan 6 atau 7.
// Panjang kalimat dan putaran lagunya cocok, jadi celah menyerang selalu jatuh di bar yang ditulis untuk itu. Kalau panjang kalimat diubah, ini ikut bergeser.
const DIAM = '................';
/** Panggilan Fobos: naik, ngotot, lalu berhenti satu nada sebelum selesai. */
const F1 = 'g.gh.i.ji.g.f---', F2 = 'j.jk.l.ml.j.i---', F3 = 'l.lk.i.kl.i.h---', F4 = 'i.ij.k.lk.i.h---';
/** Jawaban Deimos: turun pelan. */
const D1 = '..a---------9---', D2 = '..9-----7-------', D3 = '..b-----9-------', D4 = '..c---------b---', D5 = '..b-----a---9---';
/** Penutupnya cuma utuh kalau dua-duanya bunyi: yang satu turun, yang lain naik, dan ketemu di nada yang sama. */
const TUTUP_F = 'k---j---h---f---', TUTUP_D = '1---3---4---7---', PULANG_F = 'g-----------....', PULANG_D = '8-----------....';

export const LAGU_PENJAGA = {
  // Dua bar bertengkar, enam bar bertarung, dua kali. Cuma di dua bar terakhir mereka seirama, lalu langsung bertengkar lagi.
  penjaga: {
    bpm: 120, bar: 4, tangga: ['D3', 'waltz'], keras: 0.9, gema: 0.36, pompa: 0.25,
    akor: 'Dm Dm Dm Bb Gm A7 Bb A7 Dm C Dm F Gm Edim A7 Dm',
    drum: [[0, 'kickKeras', 1, 'x..x..x.x...x... x.......x.......'], [0, 'tom', 0.75, `........x...x.oo ............x.xx`], [0, 'snareMars', 0.5, '....x.......x.oo ....x.......x...'],
      [0, 'gong', 0.6, `${DIAM} ${DIAM} x............... ${`${DIAM} `.repeat(5)}x............... ${`${DIAM} `.repeat(6)}x...............`],
      [3, 'hat', 0.42, 'x.oxx.oxx.oxx.ox o...o...o...o.oo'], [3, 'tom', 0.5, 'x.ox..x...x...x. x.....x.....x.x.'], [3, 'krash', 0.24, `x............... ${DIAM}`]],
    bas: [[0, 'tuba', 0.42, '1---1---1---5-8- 1-----------5---'], [0, 'gerinda', 0.26, '1.111.111.111.51 1-------....1-1-']],
    iring: [[0, 'paduan', 0.4, 'x---------------'], [2, 'biola', 0.24, 'x-x-x-x-x-x-x-x- x---------------'], [3, 'terompet', 0.26, 'x-..x-..x-..x-.. x-------x-------']],
    petik: [[2, 'siter', 0.42, '1.3.5.3.6.5.3.5. 8---....6---....']],
    nada: [
      [1, 'sinar', 0.52, `g.fg....i.hi.... k.jk....l.klk.f. ${F1} ............d.gi ${F2} ............f.hj ${F3} ............c.df g.fg....j.ij.... m.lm....l.jlj.h. ${F4} ............e.gi ${F2} ............h.jl ${TUTUP_F} ${PULANG_F}`],
      [1, 'gambang', 0.95, `g.fg....i.hi.... k.jk....l.klk.f. ${F1} ............d.gi ${F2} ............f.hj ${F3} ............c.df g.fg....j.ij.... m.lm....l.jlj.h. ${F4} ............e.gi ${F2} ............h.jl ${TUTUP_F} ${PULANG_F}`],
      [1, 'terompet', 0.62, `....4---....5--- ....8---....9--- ${DIAM} ${D1} ${DIAM} ${D2} ${DIAM} ${D3} ....4---....5--- ....6---....7--- ${DIAM} ${D4} ${DIAM} ${D5} ${TUTUP_D} ${PULANG_D}`],
      [1, 'paduan', 0.5, `....4---....5--- ....8---....9--- ${DIAM} ${D1} ${DIAM} ${D2} ${DIAM} ${D3} ....4---....5--- ....6---....7--- ${DIAM} ${D4} ${DIAM} ${D5} ${TUTUP_D} ${PULANG_D}`],
    ],
  },
  // Fobos sendirian. Panggilannya makin ngebut, dan tiap bar yang dulu diisi Deimos sekarang bolong.
  fobos: {
    bpm: 156, bar: 4, tangga: ['E3', 'waltz'], keras: 0.9, gema: 0.26, pompa: 0.4,
    akor: 'Em Em C Am B7 Em B7sus4 Em G Am F#dim B7',
    drum: [[0, 'kickKeras', 1, 'x...........x... x...x...x...x...'], [0, 'kendang', 0.8, '............t.kt D.tkD.tkD.tkDtkt'], [0, 'snareMars', 0.62, `${DIAM} ....x.......x.oo`], [0, 'hat', 0.34, '..x.'],
      [0, 'gong', 0.42, `x............... ${DIAM} ${DIAM} ${DIAM} ${DIAM} ${DIAM}`],
      [3, 'hat', 0.36, `${DIAM} xoxoxoxoxoxoxoxo`], [3, 'tom', 0.62, '............x.xx x..x..x.x..x..x.'], [3, 'krash', 0.26, `${DIAM} x...............`]],
    bas: [[0, 'gerinda', 0.4, '1-------........ 1.111.111.111.58'], [0, 'tuba', 0.4, '1-------........ 1-..1-..1-..5-8-']],
    iring: [[0, 'alas', 0.34, 'x---------------'], [0, 'paduan', 0.36, 'x-------........ x---------------'], [2, 'biola', 0.26, `${DIAM} x-x-x-x-x-x-x-x-`], [3, 'terompet', 0.28, `${DIAM} x-..x-..x-..x-x-`]],
    petik: [[2, 'siter', 0.42, `${DIAM} 1.3.5.3.6.5.8.5.`]],
    nada: [
      [1, 'sinar', 0.6, `${PULANG_F} ${F1} ............d.gi ${F2} ............f.hj i-----h-----f--- ............c.df ${F4} ............e.gi ${F2} ............h.jl ${TUTUP_F}`],
      [1, 'gambang', 1, `${PULANG_F} ${F1} ............d.gi ${F2} ............f.hj i-----h-----f--- ............c.df ${F4} ............e.gi ${F2} ............h.jl ${TUTUP_F}`],
    ],
  },
  // Deimos sendirian. Dia menjawab panggilan yang tidak ada, mencoba menirukannya di bar keenam, lalu menunggu ditemani detak jam.
  deimos: {
    bpm: 80, bar: 4, tangga: ['C3', 'waltz'], keras: 0.95, gema: 0.5, gaung: 0.16,
    akor: 'Cm Cm Ab Fm G7 Cm G7sus4 Cm Eb Fm Ddim G7',
    drum: [[0, 'gong', 0.72, `x............... ${DIAM} ${DIAM} ${DIAM} ${DIAM} ${DIAM}`], [0, 'kickKeras', 1, `x............... x..x............ x.......x..x.... x..x............ x.......x..x.... x............... ${DIAM} x..x............ x.......x..x.... x..x............ x.......x..x.... x.......x.......`],
      [0, 'tom', 0.8, `${DIAM} ${DIAM} x.....x.x...x.x. ${DIAM} x.....x.x...x.xx ${DIAM}`], [0, 'jam', 0.62, `x...x...x...x... ${DIAM} ${DIAM} ${DIAM} ${DIAM} ${DIAM}`], [0, 'desir', 0.05, `x............... ${DIAM}`],
      [3, 'snareMars', 0.4, `${DIAM} ........x..o.ooo x..oo.x.x..oo.oo ........x..o.ooo x..oo.x.x..oo.oo ${DIAM}`], [3, 'krash', 0.24, `${DIAM} ${DIAM} x............... ${DIAM} ${DIAM} ${DIAM}`]],
    bas: [[0, 'tuba', 0.5, '1---------------']],
    iring: [[0, 'paduan', 0.42, 'x---------------'], [2, 'es', 0.3, 'x---------------'], [3, 'biola', 0.26, `x---x---x---x--- ${DIAM}`]],
    petik: [[3, 'siter', 0.36, `1---3---5---4--- ${DIAM}`]],
    nada: [
      [1, 'terompet', 0.66, `${PULANG_D} ${DIAM} ${D1} ${DIAM} ${D2} 8-8-9-a-b-a-8-7- --------........ ${DIAM} ${D4} ${DIAM} ${D5} ${TUTUP_D}`],
      [1, 'paduan', 0.6, `${PULANG_D} ${DIAM} ${D1} ${DIAM} ${D2} 8-8-9-a-b-a-8-7- --------........ ${DIAM} ${D4} ${DIAM} ${D5} ${TUTUP_D}`],
      // Panggilan Fobos, jauh dan tipis, di tempatnya yang dulu.
      [2, 'kaca', 0.34, `${DIAM} ${F1} ${DIAM} ${F2} ${DIAM} ${DIAM} ${DIAM} ${F4} ${DIAM} ${F2} ${DIAM} ${DIAM}`],
    ],
  },
} satisfies Partial<Record<IdLaguMars, DefLagu>>;

const kamu = { x: 'kamu' } as const;
export const FRASA_PENJAGA: Record<string, Frasa> = {
  // Berdua: Fobos memukul duluan, Deimos menjawab. Yang diubah-ubah cuma seberapa lama jawabannya ditahan.
  hantamDua: { nama: 'Kiri kanan', isi: [['hantam', 2, kamu], ['hantam', 3, kamu], ['laras', 6, kamu]] },
  bidikPanjang: { nama: 'Bidikan ditahan', isi: [['hantam', 2, kamu], ['hantam', 4, kamu], ['laras', 7, { x: 'kamu', aba: 5 }]] },
  takSengaja: { nama: 'Tidak sengaja kompak', isi: [['hantam', 2, kamu], ['hantam', 3, kamu], ['hantam', 6, kamu], ['laras', 6, kamu]] },
  bertengkar: { nama: 'Bertengkar', isi: [['rehat', 0, { lama: 7, teks: 'MEREKA BERTENGKAR' }]] },
  // Sisa Deimos: pelan dan lebar. Bar pertama yang dulu diisi Fobos dibiarkan kosong, atau diisinya sendiri dengan irama yang salah.
  larasSendiri: { nama: 'Bidikan sendirian', isi: [['laras', 5, { x: [-10, 0] }], ['laras', 7, { x: ['kamu', 10], aba: 3 }]] },
  tinjuPinjam: { nama: 'Tinju pinjaman', isi: [['hantam', 2.5, { x: 'kamu', aba: 2.5 }], ['hantam', 4, { x: 'kamu', aba: 2.5 }], ['hantam', 7, { x: 'kamu', aba: 3 }]] },
  duaTanganDeimos: { nama: 'Dua peran', isi: [['hantam', 2.5, { x: 'kamu', aba: 2.5 }], ['hantam', 4, { x: 'kamu', aba: 2.5 }], ['laras', 7, { x: ['kamu', -10] }]] },
  panggilFobos: { nama: 'Memanggil Fobos', isi: [['rehat', 0, { lama: 7, teks: 'DIA MEMANGGIL FOBOS' }]] },
  // Sisa Fobos: tinjunya masih pas. Larasnya dipegang terbalik, jadi keluarnya kecepetan.
  larasAsal: { nama: 'Tembak asal', isi: [['laras', 3, { x: [-9, 4], aba: 3 }], ['laras', 4.5, { x: 'kamu', aba: 2.5 }], ['laras', 7, { x: 'kamu', aba: 2.5 }]] },
  hantamRentet: { nama: 'Tinju beruntun', isi: [['hantam', 2, kamu], ['hantam', 3, kamu], ['hantam', 4, kamu], ['hantam', 7, kamu]] },
  pinjamCampur: { nama: 'Dua peran', isi: [['hantam', 2, kamu], ['hantam', 3, kamu], ['laras', 5, { x: 'kamu', aba: 2.5 }], ['hantam', 7, kamu]] },
  panggilDeimos: { nama: 'Memanggil Deimos', isi: [['rehat', 0, { lama: 7, teks: 'DIA MEMANGGIL DEIMOS' }]] },
};
