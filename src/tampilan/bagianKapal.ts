// Kulit dan potongan yang dipakai bersama oleh badan Pipit di model.ts dan tambahannya dari Mars di mars/kapal.ts.
import * as THREE from 'three';
import { BESI, NOL, PI, bagian, bola, cincin, gabung, tabung } from './rakit.ts';
import type { Kulit, Tiga } from './rakit.ts';

export type Potong = THREE.BufferGeometry;
export const KUNINGAN: Kulit = { w: 0xd2a044, k: 0.4, l: 1 }, KAYU: Kulit = { w: 0x7a4422, k: 0.7 }, BAJA: Kulit = { w: 0xb4bec2, k: 0.42, l: 1 }, TEMBAGA: Kulit = { w: 0xc06a3a, k: 0.4, l: 1 }, KARET: Kulit = { w: 0x2a2320, k: 0.8 };
export const kali = <T>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));
/** Menaruh rakitan kecil yang sudah jadi di badan kapal. */
export const taruh = (b: Potong[], p: Tiga, r: Tiga = NOL, s = 1) => gabung(...b).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(s, s, s)));
/** Tabung sepanjang z. `a` ujung belakang, `b` ujung depan. */
export const pipaZ = (a: number, b: number, t: number, n = 12) => tabung(a, b, t, n).rotateX(PI / 2);
export const selang = (t: readonly Tiga[], r: number, n = 14) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(t.map((q) => new THREE.Vector3(...q))), n, r, 6);
/** Tutup panci Mbok Obeng, menghadap +y. */
export const tutupPanci = (r: number, k: Kulit, gagang: Kulit = KARET) => [
  bagian(new THREE.SphereGeometry(r * 1.35, 20, 5, 0, PI * 2, 0, 0.8), k, [0, r * -0.94, 0], NOL, 1, true), bagian(cincin(r, r * 0.09, 22, 6), k, [0, r * 0.02, 0], [PI / 2, 0, 0], 1, true),
  bagian(tabung(r * 0.09, r * 0.09, r * 0.22, 6), BESI, [0, r * 0.48, 0]), bagian(bola(r * 0.2, 9), gagang, [0, r * 0.62, 0], NOL, [1, 0.75, 1], true)];
