// Partikel dihitung di kartu grafis. Prosesor hanya menulis satu kali saat partikel lahir; gerak, ukuran, dan pudarnya di shader.
import * as THREE from 'three';
import { bahanSendiri } from './bahan.ts';
import type { Suasana } from './tempat.ts';

const PETAK4 = () => { const g = new THREE.InstancedBufferGeometry(), p = new THREE.PlaneGeometry(1, 1); g.index = p.index; g.setAttribute('position', p.attributes.position!); return g; };
const warna = new THREE.Color();

export interface Semburan {
  x: number; y: number; z: number; n: number; warna: number; ukuran: number; laju: number; umur: number;
  /** Lebih dari 1 supaya berpendar. */ terang?: number; /** 0 percikan, 1 asap, 2 gelang kejut, 3 kilat */ jenis?: 0 | 1 | 2 | 3;
  /** Dorongan tambahan. */ vx?: number; vy?: number; vz?: number; sebar?: number; berat?: number;
}
/** Ledakan, asap, percikan, dan jejak. */
export class Partikel {
  readonly mesh: THREE.Mesh; readonly #a: THREE.InstancedBufferAttribute[]; readonly #maks = 5000;
  #ke = 0; #dari = 0; #baru = 0; banyak = 1;
  constructor() {
    const g = PETAK4(), b = (n: string, u: number) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(this.#maks * u), u).setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
    this.#a = [b('aAwal', 4), b('aLaju', 4), b('aWarna', 4), b('aRupa', 3)];
    (this.#a[0]!.array as Float32Array).fill(-1e4);
    g.instanceCount = this.#maks;
    this.mesh = new THREE.Mesh(g, bahanSendiri({
      lain: { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor },
      vertex: /* glsl */`attribute vec4 aAwal, aLaju, aWarna; attribute vec3 aRupa; uniform float uWaktu; varying vec2 vP; varying vec4 vW; varying float vT, vJ, vB; varying vec3 vPos;
        void main(){
          float umur = uWaktu - aAwal.w, t = umur / aLaju.w; vT = t; vJ = aRupa.x; vP = position.xy; vW = aWarna; vB = fract(aAwal.x*3.7 + aAwal.y*1.3 + aLaju.x);
          if(t < 0. || t >= 1.){ gl_Position = vec4(2., 2., 2., 1.); return; }
          float seret = (1. - exp(-umur*3.)) / 3.; vec3 p = aAwal.xyz + aLaju.xyz*seret + vec3(0., -aRupa.z*umur*umur, 40.*umur*.55); vPos = p;
          vec4 m = viewMatrix * vec4(p, 1.); vec2 q = position.xy; float u = aRupa.y;
          if(vJ < .5){ vec3 v = mat3(viewMatrix) * (aLaju.xyz*exp(-umur*3.) + vec3(0., -2.*aRupa.z*umur, 22.)); vec2 a = length(v.xy) > .01 ? normalize(v.xy) : vec2(0.,1.); float pj = 1. + min(3.5, length(v.xy)*.09); q = a*q.y*pj + vec2(-a.y, a.x)*q.x*.55; u *= 1. - t*.8; }
          else if(vJ < 1.5){ float s = vB*6.3 + umur*(vB-.5)*1.5; q = mat2(cos(s), sin(s), -sin(s), cos(s)) * q; u *= .6 + 2.4*sqrt(t); }
          else if(vJ < 2.5) u *= .2 + 2.2*(1. - pow(1.-t, 3.));
          else u *= 1.2 - t;
          m.xy += q*u; gl_Position = projectionMatrix * m;
        }`,
      fragment: /* glsl */`varying vec2 vP; varying vec4 vW; varying float vT, vJ, vB; varying vec3 vPos; uniform float uWaktu;
        void main(){
          float r = length(vP)*2.; if(r > 1.) discard; vec4 k;
          if(vJ < .5) k = vec4(vW.rgb * (pow(1.-r, 1.6)*1.6) * (1.-vT*vT) * vW.a, 0.);
          else if(vJ < 1.5){ float n = fbm(vec3(vP*3.2 + vB*20., vT*1.4 + vB*9.), 256., 4), a = smoothstep(1., .25, r + (n-.5)*1.3) * (1.-vT) * .62; vec3 c = mix(uSuryaWarna*.16 + textureLod(uLangit, vec2(.5,.8), 6.).rgb*.5, vec3(1.), 0.) * vW.rgb; c += vec3(3.2,1.05,.25)*vW.a*pow(max(0., 1.-vT*3.2), 2.)*n*1.6; k = vec4(c*a, a); }
          else if(vJ < 2.5) k = vec4(vW.rgb * smoothstep(.72,.9,r) * smoothstep(1.,.93,r) * pow(1.-vT, 1.6) * vW.a, 0.);
          else k = vec4(vW.rgb * (pow(1.-r, 3.) + .6*pow(max(0., 1.-abs(vP.x)*18.),2.)*(1.-r) + .6*pow(max(0., 1.-abs(vP.y)*18.),2.)*(1.-r)) * pow(1.-vT, 2.) * vW.a, 0.);
          gl_FragColor = k; /*akhir*/
        }`,
    }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 20;
  }
  sembur(waktu: number, o: Semburan) {
    const [awal, laju, wrn, rupa] = this.#a as [THREE.InstancedBufferAttribute, THREE.InstancedBufferAttribute, THREE.InstancedBufferAttribute, THREE.InstancedBufferAttribute], acak = () => Math.random() * 2 - 1, sebar = o.sebar ?? 0;
    const n = o.jenis === 2 || o.jenis === 3 ? o.n : Math.max(1, Math.round(o.n * this.banyak));
    warna.set(o.warna);
    for (let i = 0; i < n; i++) {
      const k = this.#ke; this.#ke = (k + 1) % this.#maks; this.#baru = Math.min(this.#maks, this.#baru + 1);
      let x = acak(), y = acak(), z = acak(); const j = Math.hypot(x, y, z) || 1, l = o.laju * (0.35 + Math.random() * 0.65) / j; x *= l; y *= l; z *= l;
      awal.setXYZW(k, o.x + acak() * sebar, o.y + acak() * sebar, -o.z + acak() * sebar, waktu);
      laju.setXYZW(k, x + (o.vx ?? 0), y + (o.vy ?? 0), z - (o.vz ?? 0), o.umur * (0.6 + Math.random() * 0.4));
      wrn.setXYZW(k, warna.r, warna.g, warna.b, o.terang ?? 1);
      rupa.setXYZ(k, o.jenis ?? 0, o.ukuran * (0.6 + Math.random() * 0.7), o.berat ?? 0);
    }
  }
  /** Kirim hanya partikel yang baru lahir ke kartu grafis. */
  kirim() {
    if (!this.#baru) return;
    for (const a of this.#a) {
      a.clearUpdateRanges();
      const ujung = this.#dari + this.#baru;
      a.addUpdateRange(this.#dari * a.itemSize, Math.min(this.#baru, this.#maks - this.#dari) * a.itemSize);
      if (ujung > this.#maks) a.addUpdateRange(0, (ujung - this.#maks) * a.itemSize);
      a.needsUpdate = true;
    }
    this.#dari = this.#ke; this.#baru = 0;
  }
}

/** Butiran di udara: debu, spora, bara, percik air, dan lampion terbang. Posisinya berulang di sekitar kamera. */
export class Butir {
  readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
  constructor() {
    const g = PETAK4(), n = 1400, a = new Float32Array(n * 4);
    for (let i = 0; i < a.length; i++) a[i] = Math.random();
    g.setAttribute('aBenih', new THREE.InstancedBufferAttribute(a, 4));
    this.mesh = new THREE.Mesh(g, bahanSendiri({
      uniforms: { kotak: { value: new THREE.Vector3() }, gerak: { value: new THREE.Vector4() }, warna1: { value: new THREE.Color() }, warna2: { value: new THREE.Color() }, ukuran: { value: 0.1 }, terang: { value: 1 }, jenis: { value: 0 }, ngebut: { value: 0 } },
      lain: { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending },
      vertex: /* glsl */`attribute vec4 aBenih; uniform vec3 kotak, warna1, warna2; uniform vec4 gerak; uniform float uWaktu, uTempuh, ukuran, terang, jenis, ngebut; varying vec2 vP; varying vec3 vW; varying float vJ;
        void main(){
          vec3 b = aBenih.xyz; float s = aBenih.w, t = uWaktu;
          vec3 p = b*kotak + gerak.xyz*t*(.5+s) + vec3(sin(t*(.5+s)+s*40.), cos(t*(.4+s)+s*70.), sin(t*.7+s*20.))*gerak.w; p.z += uTempuh * (jenis > 1.5 ? 1. : 1.25);
          vec3 c = vec3(cameraPosition.x, jenis > 1.5 ? 45. : cameraPosition.y, cameraPosition.z - kotak.z*.42); p = mod(p - c + kotak*.5, kotak) - kotak*.5 + c;
          vec4 m = viewMatrix * vec4(p, 1.); float d = -m.z, u = ukuran*(.5+s); vec2 q = position.xy*u; vP = position.xy*2.; vJ = jenis;
          float kedip = jenis > .5 && jenis < 1.5 ? .35 + .65*pow(.5+.5*sin(t*(1.5+3.*s)+s*50.), 2.) : 1.;
          vW = mix(warna1, warna2, s) * terang * kedip * smoothstep(.8, 5., d) * smoothstep(kotak.z*.9, kotak.z*.55, d);
          if(ngebut > .01){ vec4 e = viewMatrix * vec4(p + vec3(0.,0.,-ngebut), 1.); vec2 a = (e.xy/max(.1,-e.z) - m.xy/max(.1,d)) * d; float l = length(a); if(l > .001){ a /= l; q = a*position.y*(l+u) + vec2(-a.y,a.x)*position.x*u; } }
          m.xy += q; gl_Position = d < .6 ? vec4(2.,2.,2.,1.) : projectionMatrix * m;
        }`,
      fragment: /* glsl */`varying vec2 vP; varying vec3 vW; varying float vJ;
        void main(){ float r = length(vP), k = pow(max(0., 1.-r), 1.8);
          if(vJ > 1.5){ vec2 q = abs(vP*vec2(1.5,1.15)); float b = smoothstep(.62,.5, max(q.x*(1.+.25*vP.y), q.y)); k = b*(.55 + .9*smoothstep(.5,-.6,vP.y)) + .12*pow(max(0.,1.-r),2.); }
          gl_FragColor = vec4(vW*k, 1.); /*akhir*/ }`,
    }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 15;
  }
  atur(b: Suasana['butir'], mutu: number) {
    const u = this.mesh.material.uniforms, lampion = b.jenis === 'lampion';
    this.mesh.geometry.instanceCount = Math.min(1400, Math.round(b.jumlah * [0.4, 1, 2.2][mutu]!));
    u.kotak!.value.set(...(lampion ? [360, 70, 460] as const : [80, 46, 170] as const));
    u.gerak!.value.set(...({ debu: [1.2, -0.2, 0, 0.6], spora: [0.4, 0.5, 0, 1.6], bara: [1.4, 5.5, 0, 1.4], percik: [1.5, 0.6, 0, 0.8], lampion: [1.2, 1.1, 0, 1.5], laju: [0, 0, 0, 0] } as const)[b.jenis]);
    u.warna1!.value.set(b.warna); u.warna2!.value.set(b.warna2); u.ukuran!.value = b.ukuran * (lampion ? 4 : 3); u.terang!.value = b.terang;
    u.jenis!.value = lampion ? 2 : b.jenis === 'spora' || b.jenis === 'bara' ? 1 : 0;
  }
  set ngebut(v: number) { this.mesh.material.uniforms.ngebut!.value = v; }
}
