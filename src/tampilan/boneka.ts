// Yang dipakai semua boss: mata yang melirik, bagian yang bisa rontok, dan bentuk sebuah boneka.
import * as THREE from 'three';
import type { Bos, Dunia } from '../aturan/simulasi.ts';
import { bahanSendiri } from './bahan.ts';
import type { Tanda } from './tanda.ts';

export const jepit = (v: number, b: number) => Math.max(-b, Math.min(b, v)), campur = (a: number, b: number, t: number) => a + (b - a) * t;
/** Badan boss digambar sedikit lebih besar dari area kenanya supaya terasa mengancam. */
export const BESAR = 1.25;
export const JINGGA = new THREE.Color(1, 0.62, 0.18), BIRU = new THREE.Color(0.3, 0.6, 1);
export interface Rasa { d: Dunia; b: Bos; dt: number; w: number; k: number; /** 1 pas ketukan, lalu meluruh. */ denyut: number; /** Semuanya 0 sampai 1 dan berubah halus. */ rehat: number; marah: number; muncul: number; /** Detik sejak kalah. */ mati: number; tanda: Tanda; tenang: boolean }
export interface Boneka { grup: THREE.Group; gambar(r: Rasa): void; /** Kembali utuh untuk pertarungan baru. */ ulang(): void }
export type Pasang = (geo: THREE.BufferGeometry, t: 'batu' | 'logam' | 'karat' | 'polos', induk: THREE.Object3D) => THREE.Mesh;

/** Mata: bola gelap, iris menyala yang bisa melirik, dan kelopak yang bisa menyipit, sedih, atau terpejam. */
export function mata(jari: number, warna: number, kelopak: number, sisi = 1) {
  const u = { lihat: { value: new THREE.Vector2() }, buka: { value: 1 }, miring: { value: 0 }, terang: { value: 1 }, warna: { value: new THREE.Color(warna) }, kelopak: { value: new THREE.Color(kelopak) }, sisi: { value: sisi } };
  const m = new THREE.Mesh(new THREE.CircleGeometry(jari, 40), bahanSendiri({ uniforms: u, vertex: `varying vec2 vP; void main(){ vP = uv*2. - 1.; gl_Position = layarkan(modelMatrix*vec4(position,1.)); }`,
    fragment: `varying vec2 vP; uniform vec2 lihat; uniform float buka, miring, terang, sisi; uniform vec3 warna, kelopak;
      void main(){ float r = length(vP); vec2 m = vP - lihat*.4; float i = length(m);
        vec3 k = vec3(.01,.012,.014) + warna*terang*(.05*(1.-r) + smoothstep(.6,.54,i)*(.5 + .9*smoothstep(.16,.5,i))*smoothstep(.2,.25,i) + .5*smoothstep(.06,.0,abs(i-.68)));
        k += vec3(2.2)*min(1.,terang)*smoothstep(.15,.1,length(m - vec2(-.2,.24)));
        float l = .32*vP.x*vP.x - .2, atas = mix(l, 1.12, buka) - miring*vP.x*sisi, bawah = mix(l, -1.25, buka), t = max(vP.y - atas, bawah - vP.y), f = fwidth(vP.y)*1.2;
        vec3 q = kelopak*(.35 + .4*(vP.y*.5+.5) + .12*smoothstep(.1,.0,abs(fract(vP.y*2.5)-.5))); q = mix(warna*terang*.8, q, smoothstep(.0, .07, t));
        k = mix(k, q, smoothstep(-f, f, t)); k *= smoothstep(1., .93, r)*.85 + .15;
        gl_FragColor = vec4(k, 1.); /*akhir*/ }` }));
  return { m, u };
}
export const grupBaru = (induk: THREE.Object3D, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.userData.asal = g.position.clone(); induk.add(g); return g; };
/** Bagian yang terlepas saat kalah: melayang menjauh, jatuh, dan berputar. */
export function rontok(g: THREE.Object3D, i: number, t: number) {
  const a: THREE.Vector3 = g.userData.asal, s = Math.sin(i * 12.9) * 0.5 + 0.5, u = i * 2.4;
  g.position.set(a.x + Math.cos(u) * (5 + s * 7) * t, a.y + (6 + s * 7) * t - 17 * t * t, a.z + Math.sin(u) * 6 * t); g.rotation.set(t * (2 + s * 3), t * (s * 4 - 2), t * (3 - s * 5));
}
