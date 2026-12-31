// Bagian kapal yang datang dari Mars: pucuk Palu Pawai dan lima modul Uni Bara. Badannya sendiri di ../model.ts.
import type * as THREE from 'three';
import { BESI, LOGAM, bagian, bola, kotak, nyala, tabung } from '../rakit.ts';

type Potong = THREE.BufferGeometry;
/** Pangkalnya di titik nol dan mengarah ke -z. `m` tingkat meriam, `ganda` dua pucuk. */
export const PUCUK_PALU = (m: number, api: number, _ganda: boolean): Potong[] => [bagian(tabung(0.08, 0.08, 1 + m * 0.1, 8), LOGAM, [0, 0, -0.5], [Math.PI / 2, 0, 0]), bagian(kotak(0.6, 0.36, 0.36), BESI, [0, 0, -1.1 - m * 0.1]), bagian(kotak(0.62, 0.08, 0.38), nyala(api, 1.5), [0, 0, -1.1 - m * 0.1])];
/** Tempatnya tidak boleh bertabrakan dengan modul Bumi di ../model.ts. */
export const HIAS_MODUL: Record<'radiator' | 'saringan' | 'sumbu' | 'piring' | 'gema', () => Potong[]> = {
  radiator: () => [bagian(kotak(0.5, 0.3, 0.1), LOGAM, [0, 0.7, 0.8])], saringan: () => [bagian(tabung(0.16, 0.16, 0.3), LOGAM, [0.6, 0.5, 0.6])], sumbu: () => [bagian(bola(0.1), nyala(0xff8a30, 4), [0, 0.6, 1.9])],
  piring: () => [bagian(tabung(0.4, 0.4, 0.05, 18), LOGAM, [1.4, 0.1, 0.2])], gema: () => [bagian(tabung(0.24, 0.1, 0.3, 14), LOGAM, [-0.6, 0.5, 0.4])],
};
