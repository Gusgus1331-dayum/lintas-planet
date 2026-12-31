// Senja Biru: matahari Mars yang tenggelam biru. Debu halus di udara Mars meneruskan cahaya biru lurus ke depan, jadi cuma sekitar mataharinya yang biru, pinggirnya tetap karat.
// Memakai jalan Gerbang Debu mulai petak 100, bagian yang tidak pernah kena perang. Langitnya diganti.
import type { Suasana } from '../../tempat.ts';
import { dasar } from './dasar.ts';

export const SUASANA: Partial<Suasana> = {
  mulai: 100, surya: [-0.13, 0.17, -0.98], suryaWarna: 0xc4e2ff, suryaKuat: 3, piringan: 0.0095, menuju: { surya: [-0.11, 0.022, -0.99], kuat: 1.3 },
  halo: { warna: 0x5aa8ff, lebar: 0.62, kuat: 0.92 }, bintang: 1.2, kelip: 1.5, puting: 0, raksasa: undefined,
  langit: { ...dasar.langit, atas: 0x2c2036, ufuk: 0xb0664a, tanah: 0x3c2a38, terang: 0.55, campur: 1, serat: 0.55 }, pantul: 1.25,
  kabut: { padat: 0.0026, susut: 0.026, dasar: -13, batas: 0.95, warna: 0xffffff, terang: 0.95 },
  pajanan: 1.12, film: { terang: [1, 0.99, 1.02], gelap: [0.022, 0.014, 0.05], jenuh: 1.02 },
  gunung: { arah: 0.34, lebar: 0.56, tinggi: 0.085, tebal: 0.6 },
  butir: { jenis: 'spora', warna: 0xbfe0ff, warna2: 0xffd0a8, ukuran: 0.045, jumlah: 200, terang: 0.8 },
};
