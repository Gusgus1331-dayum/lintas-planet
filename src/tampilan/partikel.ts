// Partikel dihitung di kartu grafis. Prosesor hanya menulis satu kali saat partikel lahir; gerak, ukuran, dan pudarnya di shader.
import { RUAS_JALAN } from './angin.ts';
import type { Sepoi } from './angin.ts';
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
          vec4 m = viewMatrix * vec4(p + vec3(geserJalan(-p.z), 0.), 1.); vec2 q = position.xy; float u = aRupa.y;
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
          else if(vJ < 1.5){ float n = fbm(vec3(vP*3.2 + vB*20., vT*1.4 + vB*9.), 256., 4), a = smoothstep(1., .25, r + (n-.5)*1.3) * (1.-vT) * .62; vec3 c = (uSuryaWarna*.16 + textureLod(uLangit, vec2(.5,.8), 6.).rgb*.5) * uTerang * vW.rgb; c += vec3(3.2,1.05,.25)*vW.a*pow(max(0., 1.-vT*3.2), 2.)*n*1.6; k = vec4(c*a, a); }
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

/** Butiran di udara: debu, spora, bara, percik air, lampion terbang, dan serpih yang gugur. Posisinya berulang di sekitar kamera. */
export class Butir {
  readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
  constructor() {
    const g = PETAK4(), n = 1400, a = new Float32Array(n * 4);
    for (let i = 0; i < a.length; i++) a[i] = Math.random();
    g.setAttribute('aBenih', new THREE.InstancedBufferAttribute(a, 4));
    this.mesh = new THREE.Mesh(g, bahanSendiri({
      uniforms: { kotak: { value: new THREE.Vector3() }, gerak: { value: new THREE.Vector4() }, warna1: { value: new THREE.Color() }, warna2: { value: new THREE.Color() }, ukuran: { value: 0.1 }, terang: { value: 1 }, jenis: { value: 0 }, ngebut: { value: 0 }, ketukan: { value: 0 } },
      lain: { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }, // semuanya cahaya (alfa 0), kecuali serpih gugur yang menutup
      vertex: /* glsl */`attribute vec4 aBenih; uniform vec3 kotak, warna1, warna2; uniform vec4 gerak; uniform vec3 uDenyut; uniform vec2 uHanyut; uniform float uWaktu, uTempuh, uAngin, ukuran, terang, jenis, ngebut, ketukan; varying vec2 vP; varying vec3 vW; varying float vJ, vA;
        void main(){
          vec3 b = aBenih.xyz; float s = aBenih.w, t = uWaktu;
          vec3 p = b*kotak + gerak.xyz*t*(.5+s) + vec3(sin(t*(.5+s)+s*40.), cos(t*(.4+s)+s*70.), sin(t*.7+s*20.))*gerak.w; p.z += uTempuh * (jenis > 1.5 ? 1. : 1.25); p.xy += uHanyut*(.6+s);
          vec3 c = vec3(cameraPosition.x, jenis == 2. ? 45. : cameraPosition.y, cameraPosition.z - kotak.z*.42); p = mod(p - c + kotak*.5, kotak) - kotak*.5 + c;
          p.xy += geserJalan(-p.z); vec4 m = viewMatrix * vec4(p, 1.); float d = -m.z, u = ukuran*(.5+s); vec2 q = position.xy*u; vP = position.xy*2.; vJ = jenis;
          float kedip = jenis > .5 && jenis < 1.5 ? .35 + .65*pow(.5+.5*sin(t*(1.5+3.*s)+s*50.), 2.) : 1.;
          if(ketukan > 0.){ float k = exp(-3.2*fract((uDenyut.y + step(.5, fract(s*7.)))*.5)); kedip = mix(kedip, .06 + 3.2*k, ketukan); u *= 1. + .5*k*ketukan; } // dua rombongan bergantian menyala di ketukan
          vA = smoothstep(.8, 5., d) * smoothstep(kotak.z*.9, kotak.z*.55, d); vW = mix(warna1, warna2, s) * terang * kedip * vA; vec4 e = viewMatrix * vec4(p + vec3(uAngin*.12,0.,-ngebut), 1.);
          if(jenis > 2.5){ // serpih berguling: sisi datarnya bergantian menangkap cahaya, dan memanjang sedikit searah geraknya
            float g = s*60. + t*(1.5+4.*fract(s*13.)), h = g*.4; q = mat2(cos(h),sin(h),-sin(h),cos(h)) * (position.xy*u*vec2(.7, .2+.8*abs(cos(g)))); vW *= .55 + .75*abs(cos(g+.6)); q += (e.xy/max(.1,-e.z) - m.xy/max(.1,d)) * d * .3 * position.y;
          } else if(ngebut > .01){ e = viewMatrix * vec4(p + vec3(uAngin*.12,0.,-ngebut*(1. - .8*ketukan)), 1.); vec2 a = (e.xy/max(.1,-e.z) - m.xy/max(.1,d)) * d; float l = length(a); if(l > .001){ a /= l; q = a*position.y*(l+u) + vec2(a.y,-a.x)*position.x*u; } }
          m.xy += q; gl_Position = d < .6 ? vec4(2.,2.,2.,1.) : projectionMatrix * m;
        }`,
      fragment: /* glsl */`varying vec2 vP; varying vec3 vW; varying float vJ, vA;
        void main(){ float r = length(vP), k = pow(max(0., 1.-r), 1.8);
          if(vJ > 2.5){ k = smoothstep(1., .86, abs(vP.x)*(1.15 + .35*vP.y) + max(0., abs(vP.y) - .55)); if(k < .02) discard; }
          else if(vJ > 1.5){ vec2 q = abs(vP*vec2(1.5,1.15)); float b = smoothstep(.62,.5, max(q.x*(1.+.25*vP.y), q.y)); k = b*(.55 + .9*smoothstep(.5,-.6,vP.y)) + .12*pow(max(0.,1.-r),2.); }
          gl_FragColor = vec4(vW*k, vJ > 2.5 ? k*vA : 0.); /*akhir*/ }`,
    }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 15;
  }
  atur(b: Suasana['butir'], mutu: number) {
    const u = this.mesh.material.uniforms, lampion = b.jenis === 'lampion';
    this.mesh.geometry.instanceCount = Math.min(1400, Math.round(b.jumlah * [0.4, 1, 2.2][mutu]!));
    u.kotak!.value.set(...(lampion ? [360, 70, 460] as const : [80, 46, 170] as const));
    u.gerak!.value.set(...({ debu: [1.2, -0.2, 0, 0.6], spora: [0.4, 0.5, 0, 1.6], bara: [1.4, 5.5, 0, 1.4], percik: [1.5, 0.6, 0, 0.8], lampion: [1.2, 1.1, 0, 1.5], laju: [0, 0, 0, 0], gugur: [2.4, -3.2, 0, 1.5] } as const)[b.jenis]);
    u.warna1!.value.set(b.warna); u.warna2!.value.set(b.warna2); u.ukuran!.value = b.ukuran * (lampion ? 4 : 3); u.terang!.value = b.terang; u.ketukan!.value = b.ketukan ?? 0;
    u.jenis!.value = lampion ? 2 : b.jenis === 'gugur' ? 3 : b.jenis === 'spora' || b.jenis === 'bara' ? 1 : 0;
  }
  set ngebut(v: number) { this.mesh.material.uniforms.ngebut!.value = v; }
}

const RUAS = 30, PITA = 40, SEPOI = 30, SEMUA_PITA = PITA + SEPOI + 2;
interface Hembus { x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; umur: number; ekor: number; tebal: number; kuat: number }
/** Garis laju yang meluncur melewati kapal, pita angin dari `Angin`, dan jejak uap di kedua ujung sayap. Jumlahnya sedikit, jadi lengkungnya dihitung di prosesor. */
export class Garis {
  readonly mesh: THREE.Mesh; readonly #a: THREE.BufferAttribute[]; readonly #pita: Hembus[] = []; readonly #jejak: [Float32Array, Float32Array] = [new Float32Array(32 * 4), new Float32Array(32 * 4)];
  #n = 0; #utang = 0; banyak = 1;
  constructor() {
    const g = new THREE.BufferGeometry(), n = SEMUA_PITA * (RUAS + 1) * 2, i: number[] = [];
    this.#a = ['position', 'aArah', 'aSisi'].map((k) => { const a = new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; });
    for (let p = 0; p < SEMUA_PITA; p++) for (let r = 0; r < RUAS; r++) { const a = (p * (RUAS + 1) + r) * 2; i.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    g.setIndex(i);
    this.mesh = new THREE.Mesh(g, bahanSendiri({
      uniforms: { rona: { value: new THREE.Color(1, 1, 1) } },
      lain: { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor },
      vertex: /* glsl */`attribute vec3 aArah, aSisi; varying float vS, vA;
        void main(){ vec3 m = (viewMatrix * vec4(position + vec3(geserJalan(-position.z), 0.), 1.)).xyz, t = mat3(viewMatrix) * aArah, s = cross(t, m); float l = length(s);
          m += (l > 1e-4 ? s / l : vec3(0.)) * aSisi.x * max(aSisi.y, -m.z*.0012); vS = aSisi.x; vA = aSisi.z * smoothstep(2.5, 11., -m.z); gl_Position = projectionMatrix * vec4(m, 1.); }`,
      fragment: /* glsl */`uniform vec3 rona; varying float vS, vA;
        // Tengahnya terang, tepinya bayangan tipis, jadi tetap terbaca di atas awan putih.
        void main(){ float s = abs(vS), a = vA * (1. - s*s), inti = a * smoothstep(.95, .1, s); vec3 l = textureLod(uLangit, vec2(.5,.7), 6.).rgb, c = (mix(l, vec3(1.), .5) * uTerang + uSuryaWarna*.08) * rona; gl_FragColor = vec4(c*inti + l*.18*(a - inti), a*.9); /*akhir*/ }`,
    }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 18;
  }
  /** `ngebut` garis per detik yang lewat dari depan, `angin` arah dorongan ke samping dan ke atas. */
  lahirkan(dt: number, x: number, y: number, ngebut: number, angin: readonly [number, number]) {
    this.#utang = Math.min(4, this.#utang + dt * ngebut * this.banyak);
    for (; this.#utang >= 1; this.#utang--) {
      if (this.#pita.length >= PITA) continue;
      const u = Math.random() * Math.PI * 2, a = Math.random();
      const j = 6 + a * 15, vz = -80 - Math.random() * 40, z = 90 + Math.random() * 40;
      this.#pita.push({ x: x + Math.cos(u) * j * 1.3, y: y + Math.sin(u) * j * 0.85, z, vx: angin[0] * 1.2, vy: angin[1] * 1.2, vz, t: 0, umur: (z + 12) / -vz, ekor: 0.14 + a * 0.16, tebal: 0.035, kuat: 0.16 + Math.random() * 0.16 });
    }
  }
  /** Catat letak satu ujung sayap sesudah `langkah` langkah. `kuat` 0 berarti tanpa uap. */
  catat(sisi: 0 | 1, p: THREE.Vector3, kuat: number, langkah: number) {
    const j = this.#jejak[sisi], [x, y, z, k] = j as unknown as [number, number, number, number];
    for (let i = 1; i <= langkah; i++) { const f = i / langkah; j.copyWithin(4, 0, 31 * 4); j.set([x + (p.x - x) * f, y + (p.y - y) * f, z + (p.z - z) * f, k + (kuat - k) * f], 0); }
  }
  /** Warna semua garis, mengikuti udara di tempat itu. */
  set rona(w: number) { (this.mesh.material as THREE.ShaderMaterial).uniforms.rona!.value.set(w); }
  maju(dt: number, angin: readonly Sepoi[]) {
    const [P, A, S] = this.#a.map((a) => a.array as Float32Array) as [Float32Array, Float32Array, Float32Array]; let v = 0;
    const T = new Float32Array((RUAS + 1) * 4);
    const pasang = (tebal: number, runcing = false) => {
      for (let i = 0; i <= RUAS; i++) {
        const a = Math.max(0, i - 1) * 4, b = Math.min(RUAS, i + 1) * 4;
        for (const s of [-1, 1]) { for (let k = 0; k < 3; k++) { P[v + k] = T[i * 4 + k]!; A[v + k] = T[b + k]! - T[a + k]!; } S[v] = s; S[v + 1] = runcing ? tebal * (0.12 + 0.88 * Math.sin(Math.PI * (i / RUAS) ** 0.7) ** 1.5) : tebal; S[v + 2] = T[i * 4 + 3]!; v += 3; }
      }
    };
    for (let i = this.#pita.length - 1; i >= 0; i--) {
      const q = this.#pita[i]!; q.t += dt; if (q.t >= q.umur + q.ekor) { this.#pita.splice(i, 1); continue; }
      const terang = q.kuat * Math.min(1, q.t * 5);
      for (let k = 0; k <= RUAS; k++) {
        const u = k / RUAS, s = Math.max(0, q.t - u * q.ekor);
        T[k * 4] = q.x + q.vx * s; T[k * 4 + 1] = q.y + q.vy * s; T[k * 4 + 2] = -(q.z + q.vz * s);
        T[k * 4 + 3] = terang * Math.sin(Math.PI * Math.min(1, u * 0.96 + 0.04)) ** 0.8 * Math.max(0, Math.min(1, (q.umur + q.ekor - q.t) * 4));
      }
      pasang(q.tebal);
    }
    for (const q of angin) {
      if (q.t <= 0) continue;
      const depan = q.t / q.lama, pudar = Math.min(1, depan * 4) * Math.min(1, Math.max(0, 1 + q.ekor - depan) * 3.5);
      for (let k = 0; k <= RUAS; k++) {
        const u = k / RUAS, s = Math.max(0, Math.min(1, depan - u * q.ekor)) * RUAS_JALAN, i = Math.min(RUAS_JALAN - 1, Math.floor(s)), f = s - i, j = q.jalan;
        T[k * 4] = q.x + j[i * 2]! * (1 - f) + j[i * 2 + 2]! * f; T[k * 4 + 1] = q.y + j[i * 2 + 1]! * (1 - f) + j[i * 2 + 3]! * f; T[k * 4 + 2] = -q.z; T[k * 4 + 3] = q.kuat * pudar * Math.min(1, (1 - u) * 1.6) * Math.min(1, (RUAS_JALAN - s) * 0.14, s * 0.3);
      }
      pasang(q.tebal, true);
    }
    for (const j of this.#jejak) { // udara tertinggal di belakang sayap dengan laju kapal
      if (!j.some((n, i) => i % 4 === 3 && n > 0.01)) continue;
      for (let k = 0; k <= RUAS; k++) { const i = Math.min(31, Math.round(k * 1.4)) * 4; T[k * 4] = j[i]!; T[k * 4 + 1] = j[i + 1]!; T[k * 4 + 2] = j[i + 2]! + k * 1.4 * 0.75; T[k * 4 + 3] = j[i + 3]! * (1 - k / RUAS) ** 1.3 * Math.min(1, k * 0.7); }
      pasang(0.075);
    }
    this.#n = v / ((RUAS + 1) * 6); (this.mesh.geometry as THREE.BufferGeometry).setDrawRange(0, this.#n * RUAS * 6); this.mesh.visible = this.#n > 0;
    for (const a of this.#a) { a.clearUpdateRanges(); a.addUpdateRange(0, v); a.needsUpdate = true; }
  }
  kosongkan() { this.#pita.length = 0; for (const j of this.#jejak) j.fill(0); }
}
